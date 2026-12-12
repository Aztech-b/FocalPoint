from docling.document_converter import DocumentConverter
from docling_core.types.doc.labels import DocItemLabel
import sys
from docling_core.types.io import DocumentStream

from pathlib import Path
from docling.datamodel.base_models import InputFormat
from docling.datamodel.pipeline_options import PdfPipelineOptions
from docling.document_converter import DocumentConverter, PdfFormatOption

# Resolve to an absolute path so it works from any working directory
models_dir = str(Path("./models").resolve())

pipeline_options = PdfPipelineOptions(
    artifacts_path=models_dir, do_ocr=False, do_table_structure=False
)

if __name__ == "__main__":
    # sys.argv[1] is the input PDF path passed from Node
    # sys.argv[2] is the output TXT path passed from Node
    input_pdf = sys.argv[1]
    output_txt = sys.argv[2]

    converter = DocumentConverter(
        format_options={
            InputFormat.PDF: PdfFormatOption(pipeline_options=pipeline_options)
        }
    )

    result = converter.convert(input_pdf)
    doc = result.document

    # Option A: Filter via export_to_markdown (Docling natively excludes page headers/footers by default,
    # or you can explicitly pass allowed labels)
    body_labels = {
        DocItemLabel.TEXT,
        DocItemLabel.SECTION_HEADER,
        DocItemLabel.LIST_ITEM,
        DocItemLabel.CODE,
        DocItemLabel.FORMULA,
        # Add DocItemLabel.TABLE or DocItemLabel.CAPTION if you want them kept
    }

    clean_md = doc.export_to_markdown()

    with open(output_txt, "w") as f:
        f.write(clean_md)
