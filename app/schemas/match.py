
from pydantic import BaseModel, Field
from app.schemas.resume import ResumeData
from app.schemas.job import JobDescription


class MatchRequest(BaseModel):
    resume: ResumeData
    job: JobDescription


class MatchResult(BaseModel):
    overall_score: float
    semantic_similarity: float
    skill_match_percentage: float
    matched_skills: list[str] = Field(default_factory=list)
    missing_skills: list[str] = Field(default_factory=list)
    recommendations: list[str] = Field(default_factory=list)
