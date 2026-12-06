
from pydantic import BaseModel, Field


class InterviewQuestion(BaseModel):
    question: str
    category: str
    difficulty: str = "Medium"
    sample_answer: str = ""


class InterviewResponse(BaseModel):
    questions: list[InterviewQuestion] = Field(default_factory=list)
    category: str = "Technical Interview"
