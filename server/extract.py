from collections import Counter
import re
import sys
import pymupdf
import json


def detect_body_font_size(doc):
    """Finds the most common font size (rounded to 1 decimal) across the book."""
    size_counts = Counter()

    for page in doc:
        page_dict = page.get_text("dict")
        for block in page_dict["blocks"]:
            if block["type"] != 0:  # Skip images
                continue
            for line in block["lines"]:
                for span in line["spans"]:
                    text = span["text"].strip()
                    if text:
                        # Weight by character count so body paragraphs dominate over headings
                        size = round(span["size"], 1)
                        size_counts[size] += len(text)

    if not size_counts:
        return 12.0
    return size_counts.most_common(1)[0][0]


FRONT_MATTER_KEYWORDS = {
    "table of contents",
    "contents",
    "preface",
    "foreword",
    "acknowledgments",
    "acknowledgements",
    "dedication",
    "copyright",
    "about the author",
}

BACK_MATTER_KEYWORDS = {
    "references",
    "bibliography",
    "works cited",
    "index",
    "glossary",
    "appendix",
    "appendices",
    "notes",
    "endnotes",
    "further reading",
}

BODY_START_PATTERNS = [
    r"^(chapter|part|book)\s+(1|one|i)\b",
    r"^(introduction|prologue)\b",
]


def is_toc_or_index_page(text):
    """Detects pages dominated by lines ending in page numbers (e.g., 'Chapter 2 .... 45')."""
    lines = [line.strip() for line in text.splitlines() if len(line.strip()) > 3]
    if len(lines) < 5:
        return False

    # Count lines ending with a number (optionally preceded by dots/spaces)
    numbered_lines = sum(1 for line in lines if re.search(r"[\.\s]\d+$", line))
    return (numbered_lines / len(lines)) > 0.35


def get_page_headings(page, body_size):
    """Extracts short lines that are either larger than body text or uppercase."""
    headings = []
    page_dict = page.get_text("dict")
    for block in page_dict["blocks"]:
        if block["type"] != 0:
            continue
        for line in block["lines"]:
            spans = line["spans"]
            if not spans:
                continue
            text = "".join(s["text"] for s in spans).strip()
            max_size = max(round(s["size"], 1) for s in spans)

            # Headings are short (< 60 chars) and either larger font or ALL CAPS
            if 2 < len(text) < 60 and (max_size > body_size + 1.0 or text.isupper()):
                headings.append(text.lower())
    return headings


def find_body_page_range(doc, body_size):
    """Determines (start_page, end_page) indices for the main book content."""
    total_pages = len(doc)
    start_page = 0
    end_page = total_pages

    # 1. Scan the first 20% of pages to skip front matter
    front_scan_limit = max(15, int(total_pages * 0.20))
    for i in range(min(front_scan_limit, total_pages)):
        page = doc[i]
        raw_text = page.get_text("text")
        headings = get_page_headings(page, body_size)

        # If it's a known front-matter section or a TOC page, push start_page past it
        if any(h in FRONT_MATTER_KEYWORDS for h in headings) or is_toc_or_index_page(
            raw_text
        ):
            start_page = i + 1
            continue

        # If we hit an explicit "Chapter 1" or "Introduction", lock in start_page and stop scanning
        if any(re.match(pat, h) for h in headings for pat in BODY_START_PATTERNS):
            start_page = i
            break

    # 2. Scan the last 30% of pages to find where back matter begins
    back_scan_start = max(start_page + 1, int(total_pages * 0.70))
    for i in range(back_scan_start, total_pages):
        page = doc[i]
        raw_text = page.get_text("text")
        headings = get_page_headings(page, body_size)

        if any(h in BACK_MATTER_KEYWORDS for h in headings) or is_toc_or_index_page(
            raw_text
        ):
            end_page = i
            break

    return start_page, end_page


def extract_book_content(
    pdf_path,
    output_txt_path,
    top_margin_pct=0.1,
    bottom_margin_pct=0.08,
    max_font_diff=1.5,
):
    doc = pymupdf.open(pdf_path)
    body_size = detect_body_font_size(doc)
    max_allowed_size = body_size + max_font_diff

    # Detect main content boundaries
    start_page, end_page = find_body_page_range(doc, body_size)
    print(f"Extracting pages {start_page + 1} to {end_page} (of {len(doc)})")

    full_text = []

    for page_num in range(start_page, end_page):
        page = doc[page_num]
        page_height = page.rect.height
        top_cutoff = page_height * top_margin_pct
        bottom_cutoff = page_height * (1.0 - bottom_margin_pct)

        page_dict = page.get_text("dict")
        text_blocks = [b for b in page_dict["blocks"] if b["type"] == 0]
        text_blocks.sort(key=lambda b: (b["bbox"][1], b["bbox"][0]))

        page_paragraphs = []
        for block in text_blocks:
            x0, y0, x1, y1 = block["bbox"]
            if y1 < top_cutoff or y0 > bottom_cutoff:
                continue

            block_lines = []
            for line in block["lines"]:
                line_spans = [
                    span["text"]
                    for span in line["spans"]
                    if round(span["size"], 1) <= max_allowed_size
                ]
                line_text = "".join(line_spans).strip()
                if line_text:
                    block_lines.append(line_text)

            cleaned_block = " ".join(block_lines).strip()

            cleaned_block = re.sub(
                r"(?<=[а-яА-ЯёЁa-zA-Z])[-\u00ad\u2010-\u2014]\s+(?=[а-яА-ЯёЁa-zA-Z])",
                "",
                cleaned_block,
            )
            if not cleaned_block or re.fullmatch(r"\d+", cleaned_block):
                continue

            page_paragraphs.append(cleaned_block)

        full_text.append("\n\n".join(page_paragraphs))

    raw_book_text = "\n\n\n".join(full_text)
    # Matches any hyphen/soft-hyphen followed by 1+ spaces/newlines between letters
    cleaned_book_text = re.sub(
        r"(?<=[а-яА-ЯёЁa-zA-Z])[-\u00ad\u2010-\u2014]\s+(?=[а-яА-ЯёЁa-zA-Z])",
        "",
        raw_book_text,
    )
    with open("uploads/data.json", "w", encoding="utf-8") as f:
        json.dump(full_text, f, ensure_ascii=False, indent=2)

    with open(output_txt_path, "w", encoding="utf-8") as f:
        f.write(cleaned_book_text)


if __name__ == "__main__":
    # sys.argv[1] is the input PDF path passed from Node
    # sys.argv[2] is the output TXT path passed from Node
    input_pdf = sys.argv[1]
    output_txt = sys.argv[2]
    extract_book_content(input_pdf, output_txt)
