
import json
from groq import Groq
from app.core.config import settings
from app.schemas.job import JobDescription

client = Groq(api_key=settings.GROQ_API_KEY)


def analyze_job_description(text: str) -> JobDescription:

    prompt = f"""
    Analyze this job description.

    Extract:
    - job_title
    - company
    - required_skills
    - preferred_skills
    - responsibilities
    - experience_required
    - education_required

    Do not invent information.
    Return valid JSON only.

    Job Description:
    {text}
    """

    response = client.chat.completions.create(
        model="openai/gpt-oss-120b",
        messages=[
            {
                "role": "system",
                "content": "You are an expert job description analyzer. Return valid JSON only."
            },
            {"role": "user", "content": prompt}
        ],
        temperature=0
    )

    result = response.choices[0].message.content

    data = json.loads(result)
    data["job_description"] = text

    return JobDescription.model_validate(data)
