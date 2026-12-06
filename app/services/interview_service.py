
import json
from groq import Groq
from app.core.config import settings

client = Groq(api_key=settings.GROQ_API_KEY)


def generate_interview_questions(resume, job):

    prompt = f"""
    Generate 5 personalized interview questions based on this resume
    and job description.

    Resume:
    {resume.model_dump_json()}

    Job Description:
    {job.job_description}

    Return JSON only in this format:
    {{
        "questions": [
            {{
                "question": "Question here",
                "category": "Technical"
            }}
        ]
    }}
    """

    response = client.chat.completions.create(
        model="openai/gpt-oss-120b",
        messages=[
            {
                "role": "system",
                "content": "You are an expert technical interviewer. Return valid JSON only."
            },
            {"role": "user", "content": prompt}
        ],
        response_format={"type": "json_object"},
        temperature=0.5
    )

    return json.loads(response.choices[0].message.content)
