import re
import sys  # Added to read arguments from Node.js
import pymupdf


def extract_book_content(
    pdf_path, output_txt_path, top_margin_pct=0.08, bottom_margin_pct=0.08
):
    doc = pymupdf.open(pdf_path)
    full_text = []

    for page_num in range(len(doc)):
        page = doc[page_num]
        page_height = page.rect.height
        top_cutoff = page_height * top_margin_pct
        bottom_cutoff = page_height * (1.0 - bottom_margin_pct)

        blocks = page.get_text("blocks")
        blocks.sort(key=lambda b: (b[1], b[0]))

        page_lines = []
        for b in blocks:
            x0, y0, x1, y1, text, block_no, block_type = b
            # skips image pages and texts if it is outside of the margin
            if block_type != 0 or y1 < top_cutoff or y0 > bottom_cutoff:
                continue

            cleaned_block = text.strip()

            # skips if the text contains only numbers(in this case used to skip page numbers)
            # "43" -> true; "Chapter 32" -> false; "In 1812, ..." -> false
            if re.fullmatch(r"\d+", cleaned_block):
                continue

            page_lines.append(cleaned_block)

        full_text.append("\n\n".join(page_lines))

    raw_book_text = "\n\n".join(full_text)
    cleaned_book_text = re.sub(r"-\s*\n\s*", "", raw_book_text)

    with open(output_txt_path, "w", encoding="utf-8") as f:
        f.write(cleaned_book_text)


if __name__ == "__main__":
    # sys.argv[1] is the input PDF path passed from Node
    # sys.argv[2] is the output TXT path passed from Node
    input_pdf = sys.argv[1]
    output_txt = sys.argv[2]
    extract_book_content(input_pdf, output_txt)
