from datetime import date, timedelta
from models.schedule_block import ScheduleBlock
from models.weekly_digest import WeeklyDigest
from models.target_preference import TargetPreference
from extensions import db
from services.llm_service import generate_text
import json


def generate_weekly_digest(profile):

    today = date.today()
    week_start = today - timedelta(days=7)

    recent_blocks = ScheduleBlock.query.filter(
        ScheduleBlock.student_id == profile.id,
        ScheduleBlock.block_date >= week_start
    ).all()

    total = len(recent_blocks)
    completed = sum(1 for b in recent_blocks if b.status == "completed")
    missed = sum(1 for b in recent_blocks if b.status == "missed")

    completion_rate = round((completed / total) * 100) if total > 0 else 0
    target = TargetPreference.query.filter_by(student_id=profile.id).first()
    months_to_intake = None
    if target:
        intake_month = 9 if profile.preferred_intake == "Fall" else 1
        intake_date = date(target.intake_year, intake_month, 1)
        delta_days = (intake_date - date.today()).days
        months_to_intake = round(delta_days / 30)
    prompt = f"""
You are an academic preparation advisor.
Tone: Professional, supportive, not exaggerated.
Return ONLY valid JSON.

Schema:
{{
  "insights": ["bullet1", "bullet2", "bullet3"],
  "motivation": "short motivational sentence"
}}

Student Stats:
Completion Rate: {completion_rate}%
Tasks Completed: {completed}
Tasks Missed: {missed}
Preferred Intake: {profile.preferred_intake}
CGPA: {profile.cgpa}/{profile.cgpa_scale}
Months Until Intake: {months_to_intake}
"""

    response = generate_text(prompt)
    cleaned = response.strip()

    if "```" in cleaned:
        cleaned = cleaned.split("```")[1]

    cleaned = cleaned.replace("json", "").strip()
    print("LLM Response for Weekly Digest:", cleaned)

    try:
        data = json.loads(cleaned)
    except:
        data = {
            "insights": [
                "Keep consistent with daily prep.",
                "Reduce missed sessions to improve momentum.",
                "You are building long-term discipline."
            ],
            "motivation": "Stay steady and focused."
        }

    digest = WeeklyDigest(
        student_id=profile.id,
        week_start=week_start,
        insights=data["insights"],
        motivational_line=data["motivation"]
    )

    db.session.add(digest)
    db.session.commit()

    return data