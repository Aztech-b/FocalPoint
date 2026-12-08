import sys
from extract import BookExtractor
import json
from rules import (
    drop_all_caps,
    drop_keyword_pages,
    drop_large_fonts,
    drop_margins,
    drop_standalone_numbers,
    drop_toc_or_index_pages,
    fix_hyphen_breaks,
    normalize_whitespace,
)

if __name__ == "__main__":
    # sys.argv[1] is the input PDF path passed from Node
    # sys.argv[2] is the output TXT path passed from Node
    input_pdf = sys.argv[1]
    output_txt = sys.argv[2]

    extractor = BookExtractor(
        page_rules=[
            drop_toc_or_index_pages(max_numbered_ratio=0.35),
            drop_keyword_pages(
                {"contents", "table of contents", "references", "index"}
            ),
        ],
        block_rules=[
            drop_margins(top_pct=0.08, bottom_pct=0.08),
        ],
        line_rules=[
            drop_large_fonts(max_diff=1.5),
            drop_standalone_numbers,
            drop_all_caps,  # Comment out this single line to turn it off temporarily
        ],
        text_cleaners=[
            fix_hyphen_breaks,
            normalize_whitespace,
        ],
    )

    clean_text = extractor.extract(input_pdf)
    with open(output_txt, "w") as f:
        f.write(clean_text)
