
from fastapi import APIRouter
from app.schemas.match import MatchRequest
from app.services.interview_service import generate_interview_questions

router = APIRouter(prefix="/interview", tags=["Interview"])


@router.post("/generate")
def generate_questions(request: MatchRequest):

    return generate_interview_questions(
        request.resume,
        request.job
    )
