import json
from services.llm_service import generate_text


def analyze_sop_text(sop_text, university, program, career_goal=None):

    prompt = f"""
You are an admissions committee evaluator.

Evaluate this Statement of Purpose.
Sop_text: {sop_text}
Target University: {university}
Program: {program}
Career Goal: {career_goal}

Return ONLY valid JSON:

{{
  "rubric_scores": {{
    "career_clarity": 0-10,
    "narrative_coherence": 0-10,
    "experience_specificity": 0-10,
    "program_fit": 0-10,
    "writing_quality": 0-10,
    "authenticity": 0-10
  }},
  "generic_phrases_detected": [],
  "missing_elements": [],
  "improvement_suggestions": [],
  "line_level_feedback": []
}}

Do NOT rewrite entire SOP.
Give precise, actionable suggestions.
Do NOT use markdown.
"""

    response = generate_text(prompt)

    cleaned = response.strip()
    if "```" in cleaned:
        cleaned = cleaned.split("```")[1]
        cleaned = cleaned.replace("json", "").strip()
    return json.loads(cleaned)