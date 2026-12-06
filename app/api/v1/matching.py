
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.schemas.match import MatchRequest, MatchResult
from app.services.matching_service import match_resume_with_job
from app.models.database import get_db
from app.models.analysis import AnalysisHistory

router = APIRouter(prefix="/matching", tags=["Matching"])


@router.post("/analyze", response_model=MatchResult)
def analyze_match(
    request: MatchRequest,
    db: Session = Depends(get_db)
):
    result = match_resume_with_job(
        request.resume,
        request.job
    )

    analysis = AnalysisHistory(
        resume_name=request.resume.name,
        job_title=request.job.job_title,
        resume_data=request.resume.model_dump(),
        job_data=request.job.model_dump(),
        match_result=result
    )

    db.add(analysis)
    db.commit()

    return result
