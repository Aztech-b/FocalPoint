import re
from extract import BlockData, LineData, PageData


# --- PAGE RULES ---
def drop_toc_or_index_pages(max_numbered_ratio: float = 0.35):
    def _rule(page: PageData) -> bool:
        lines = [l.strip() for l in page.raw_text.splitlines() if len(l.strip()) > 3]
        if len(lines) < 5:
            return True
        numbered = sum(1 for l in lines if re.search(r"[\.\s]\d+$", l))
        return (numbered / len(lines)) <= max_numbered_ratio

    return _rule


def drop_keyword_pages(keywords: set[str], edge_pct: float = 0.25):
    """Drops pages in the first/last edge_pct of the book matching section keywords."""

    normalized_keywords = {kw.lower().strip() for kw in keywords}

    def _rule(page: PageData) -> bool:
        in_front = page.index < int(page.total_pages * edge_pct)
        in_back = page.index > int(page.total_pages * (1.0 - edge_pct))
        if not (in_front or in_back):
            return True

        page_text_lower = page.raw_text.lower()
        return not any(kw in page_text_lower for kw in normalized_keywords)

    return _rule


# --- BLOCK RULES ---
def drop_margins(top_pct: float = 0.08, bottom_pct: float = 0.08):
    def _rule(block: BlockData) -> bool:
        top_cut = block.page_height * top_pct
        bottom_cut = block.page_height * (1.0 - bottom_pct)
        return not (block.y1 < top_cut or block.y0 > bottom_cut)

    return _rule


def drop_standalone_numbers(block: LineData) -> bool:
    return not bool(re.fullmatch(r"\d+", block.text.strip()))


# --- LINE RULES ---
def drop_large_fonts(max_diff: float = 1.5):
    def _rule(line: LineData) -> bool:
        return line.max_font_size <= (line.body_font_size + max_diff)

    return _rule


def drop_all_caps(line: LineData) -> bool:
    letters = [c for c in line.text if c.isalpha()]
    if len(letters) <= 1:
        return True
    return not all(c.isupper() for c in letters)


# --- TEXT CLEANERS ---
def fix_hyphen_breaks(text: str) -> str:
    text = text.replace("\u00ad", "")
    return re.sub(r"(?<=[^\W\d_])[-\u2010-\u2014]\s+(?=[^\W\d_])", "", text)


def normalize_whitespace(text: str) -> str:
    text = re.sub(r"[ \t]+", " ", text)
    return re.sub(r"\n{3,}", "\n\n", text).strip()
