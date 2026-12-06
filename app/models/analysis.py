
from sqlalchemy import Column, Integer, String, DateTime, JSON
from sqlalchemy.sql import func

from app.models.database import Base


class AnalysisHistory(Base):
    __tablename__ = "analysis_history"

    id = Column(Integer, primary_key=True, index=True)
    resume_name = Column(String(255), nullable=True)
    job_title = Column(String(255), nullable=True)

    resume_data = Column(JSON, nullable=False)
    job_data = Column(JSON, nullable=False)
    match_result = Column(JSON, nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
