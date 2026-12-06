from groq import Groq
from app.core.config import settings
import json

client = Groq(api_key=settings.GROQ_API_KEY)


def extract_resume_data(resume_text: str):

    prompt = f"""
    Extract information from this resume.

    Return ONLY valid JSON with these fields:
    name, email, phone, skills, education, experience,
    certifications, projects.

    Do not invent information.
    Use empty lists for missing list fields.
    Use null for missing personal information.

    Resume:
    {resume_text}
    """

    response = client.chat.completions.create(
        model="openai/gpt-oss-120b",
        messages=[
            {"role": "system", "content": "You are an expert resume parser. Return valid JSON only."},
            {"role": "user", "content": prompt}
        ],
        temperature=0
    )

    result = response.choices[0].message.content

    return json.loads(result)