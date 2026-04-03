import json
from services.llm_service import generate_text


def generate_resources(skill_profile, gaps):

    weakest_skill = max(gaps, key=gaps.get)

    prompt = f"""
You are an IELTS preparation mentor.

Student skill scores:
Reading: {skill_profile.reading_score}
Writing: {skill_profile.writing_score}
Speaking: {skill_profile.speaking_score}
Listening: {skill_profile.listening_score}

Skill gaps:
{gaps}

The weakest skill is: {weakest_skill}

Return ONLY valid JSON:

{{
  "skill_focus": "{weakest_skill}",
  "recommendations": [
    {{
      "type": "YouTube",
      "title": "...",
      "reason": "why this helps"
    }},
    {{
      "type": "Exercise",
      "title": "...",
      "description": "..."
    }},
    {{
      "type": "Strategy",
      "tip": "..."
    }}
  ]
}}

Be specific and actionable.
Do not include markdown.
"""

    response = generate_text(prompt)

    cleaned = response.strip()

    if "```" in cleaned:
        cleaned = cleaned.split("```")[1]
        cleaned = cleaned.replace("json", "").strip()

    return json.loads(cleaned)