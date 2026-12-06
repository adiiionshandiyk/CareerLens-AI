
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity

model = SentenceTransformer("all-MiniLM-L6-v2")


def match_resume_with_job(resume, job):

    resume_skills = {
        skill.strip().lower(): skill
        for skill in resume.skills
    }

    required_skills = job.required_skills

    matched = [
        skill for skill in required_skills
        if skill.strip().lower() in resume_skills
    ]

    missing = [
        skill for skill in required_skills
        if skill.strip().lower() not in resume_skills
    ]

    skill_score = (
        len(matched) / len(required_skills) * 100
        if required_skills else 0
    )

    resume_text = " ".join([
        " ".join(resume.skills),
        " ".join(
            f"{e.degree or ''} {e.institution or ''}"
            for e in resume.education
        ),
        " ".join(
            f"{e.role or ''} {e.description or ''}"
            for e in resume.experience
        ),
        " ".join(resume.projects)
    ])

    job_text = job.job_description

    embeddings = model.encode([resume_text, job_text])

    similarity = cosine_similarity(
        [embeddings[0]],
        [embeddings[1]]
    )[0][0]

    semantic_score = max(0, float(similarity)) * 100

    overall_score = (
        semantic_score * 0.70 +
        skill_score * 0.30
    )

    recommendations = [
        f"Consider learning {skill}"
        for skill in missing
    ]

    return {
        "overall_score": round(overall_score, 2),
        "semantic_similarity": round(semantic_score, 2),
        "skill_match_percentage": round(skill_score, 2),
        "matched_skills": matched,
        "missing_skills": missing,
        "recommendations": recommendations
    }
