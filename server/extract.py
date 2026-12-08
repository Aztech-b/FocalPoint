from collections import Counter
from dataclasses import dataclass, field
from typing import Callable
import pymupdf


# ==========================================
# 1. GENERIC DATA MODELS
# ==========================================
@dataclass
class LineData:
    text: str
    max_font_size: float
    body_font_size: float


@dataclass
class BlockData:
    lines: list[LineData]
    x0: float
    y0: float
    x1: float
    y1: float
    page_height: float
    body_font_size: float

    @property
    def text(self) -> str:
        return "\n".join(line.text for line in self.lines)


@dataclass
class PageData:
    index: int  # 0-based page number
    total_pages: int
    height: float
    raw_text: str
    blocks: list[BlockData]
    body_font_size: float


# Type aliases for each pipeline stage
PageRule = Callable[[PageData], bool]  # True = KEEP page
BlockRule = Callable[[BlockData], bool]  # True = KEEP block
LineRule = Callable[[LineData], bool]  # True = KEEP line
TextCleaner = Callable[[str], str]  # Transforms final text


# ==========================================
# 2. THE PURE EXTRACTOR ENGINE (Zero hardcoded rules)
# ==========================================
class BookExtractor:

    def __init__(
        self,
        page_rules: list[PageRule] | None = None,
        block_rules: list[BlockRule] | None = None,
        line_rules: list[LineRule] | None = None,
        text_cleaners: list[TextCleaner] | None = None,
    ):
        self.page_rules = page_rules or []
        self.block_rules = block_rules or []
        self.line_rules = line_rules or []
        self.text_cleaners = text_cleaners or []

    def extract(self, pdf_path: str) -> str:
        doc = pymupdf.open(pdf_path)
        body_size = self._detect_body_font_size(doc)
        pages = self._parse_document(doc, body_size)

        extracted_pages: list[str] = []

        for page in pages:
            # Stage 1: Page-level rules
            if not all(rule(page) for rule in self.page_rules):
                continue

            valid_blocks: list[str] = []
            for block in page.blocks:
                # Stage 2: Block-level rules
                if not all(rule(block) for rule in self.block_rules):
                    continue

                # Stage 3: Line-level rules
                valid_lines = [
                    line.text
                    for line in block.lines
                    if all(rule(line) for rule in self.line_rules)
                ]

                if valid_lines:
                    valid_blocks.append("\n".join(valid_lines))

            if valid_blocks:
                extracted_pages.append("\n\n".join(valid_blocks))

        # Stage 4: Post-processing text cleaners
        result = "\n\n\n".join(extracted_pages)
        # final_result = []
        for cleaner in self.text_cleaners:
            for page in extracted_pages:
                result = cleaner(result)
                # final_result.append(cleaner(page))

        return result

    def _detect_body_font_size(self, doc: pymupdf.Document) -> float:
        counts: Counter[float] = Counter()
        for page in doc:
            for block in page.get_text("dict")["blocks"]:
                if block["type"] != 0:
                    continue
                for line in block["lines"]:
                    for span in line["spans"]:
                        text = span["text"].strip()
                        if text:
                            counts[round(span["size"], 1)] += len(text)
        return counts.most_common(1)[0][0] if counts else 12.0

    def _parse_document(
        self, doc: pymupdf.Document, body_size: float
    ) -> list[PageData]:
        total = len(doc)
        parsed_pages: list[PageData] = []

        for idx, page in enumerate(doc):
            raw_blocks = [b for b in page.get_text("dict")["blocks"] if b["type"] == 0]
            raw_blocks.sort(key=lambda b: (b["bbox"][1], b["bbox"][0]))

            blocks: list[BlockData] = []
            for b in raw_blocks:
                lines: list[LineData] = []
                for line in b["lines"]:
                    spans = line["spans"]
                    if not spans:
                        continue
                    text = "".join(s["text"] for s in spans).strip()
                    if not text:
                        continue
                    max_size = max(round(s["size"], 1) for s in spans)
                    lines.append(LineData(text, max_size, body_size))

                if lines:
                    blocks.append(
                        BlockData(
                            lines=lines,
                            x0=b["bbox"][0],
                            y0=b["bbox"][1],
                            x1=b["bbox"][2],
                            y1=b["bbox"][3],
                            page_height=page.rect.height,
                            body_font_size=body_size,
                        )
                    )

            parsed_pages.append(
                PageData(
                    index=idx,
                    total_pages=total,
                    height=page.rect.height,
                    raw_text=page.get_text("text"),
                    blocks=blocks,
                    body_font_size=body_size,
                )
            )

        return parsed_pages
