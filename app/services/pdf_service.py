import fitz
from fastapi import HTTPException


def extract_text_from_pdf(file_bytes: bytes) -> str:
    try:
        document = fitz.open(stream=file_bytes, filetype="pdf")

        text = ""

        for page in document:
            text += page.get_text() + "\n"

        document.close()

        if not text.strip():
            raise HTTPException(
                status_code=422,
                detail="No readable text found in PDF"
            )

        return text.strip()

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Unable to process PDF"
        )