
from fastapi import APIRouter, UploadFile, File, HTTPException

from app.services.pdf_service import extract_text_from_pdf
from app.services.llm_service import extract_resume_data
from app.schemas.resume import ResumeData

router = APIRouter(prefix="/resume", tags=["Resume"])


@router.post("/upload", response_model=dict)
async def upload_resume(file: UploadFile = File(...)):

    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed"
        )

    content = await file.read()

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty"
        )

    try:
        extracted_text = extract_text_from_pdf(content)

        resume_data = extract_resume_data(extracted_text)

        # Convert structured project objects into strings
        projects = resume_data.get("projects", [])

        resume_data["projects"] = [
            (
                f"{project.get('name', '')} - "
                f"{project.get('description', '')} "
                f"Technologies: {', '.join(project.get('technologies', []))}"
            ).strip()
            if isinstance(project, dict)
            else str(project)
            for project in projects
        ]

        validated_data = ResumeData.model_validate(resume_data)

        return {
            "message": "Resume analyzed successfully",
            "filename": file.filename,
            "resume": validated_data.model_dump()
        }

    finally:
        await file.close()
