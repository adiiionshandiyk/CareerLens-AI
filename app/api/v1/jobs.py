
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services.job_service import analyze_job_description

router = APIRouter(prefix="/jobs", tags=["Jobs"])


class JobRequest(BaseModel):
    job_description: str


@router.post("/analyze")
def analyze_job(request: JobRequest):

    if not request.job_description.strip():
        raise HTTPException(
            status_code=400,
            detail="Job description cannot be empty"
        )

    result = analyze_job_description(request.job_description)

    return {
        "message": "Job description analyzed successfully",
        "job": result.model_dump()
    }
