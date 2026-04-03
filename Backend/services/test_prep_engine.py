import json
from services.llm_service import generate_text


def calculate_skill_gap(skill_profile):

    target = skill_profile.target_score

    gaps = {
        "reading": max(0, target - skill_profile.reading_score),
        "writing": max(0, target - skill_profile.writing_score),
        "speaking": max(0, target - skill_profile.speaking_score),
        "listening": max(0, target - skill_profile.listening_score),
    }

    return gaps

def estimate_weeks_to_target(gaps):

    velocity_per_week = 0.125  # 0.5 band per 4 weeks

    weeks_needed = {}

    for skill, gap in gaps.items():
        weeks_needed[skill] = round(gap / velocity_per_week, 1)

    return weeks_needed

def generate_dynamic_weights(gaps):

    total_gap = sum(gaps.values())

    if total_gap == 0:
        return {
            "reading": 0.25,
            "writing": 0.25,
            "speaking": 0.25,
            "listening": 0.25
        }

    weights = {}

    for skill, gap in gaps.items():
        weights[skill] = gap / total_gap

    return weights

def generate_diagnostic_questions():

    prompt = """
Generate a short IELTS diagnostic test.

Return ONLY valid JSON:

{
  "reading": {
    "passage": "...",
    "questions": [
      {
        "question": "...",
        "options": ["A", "B", "C", "D"],
        "correct_answer": "A"
      }
    ]
  },
  "listening": {
    "audio_script": "...",
    "questions": [
      {
        "type": "mcq",
        "question": "...",
        "options": ["A", "B", "C", "D"],
        "correct_answer": "B"
      },
      {
        "type": "fill_blank",
        "question": "The meeting starts at ____.",
        "correct_answer": "10 AM"
      }
    ]
  },
  "speaking": {
    "cue_card": "..."
  }
}
Rules:
- Reading: 3–4 MCQs
- Listening: 4–5 questions (mix MCQ + fill blanks)
- Speaking: cue card style
- Do NOT include explanations or extra text. ONLY return the JSON structure as specified.
"""

    response = generate_text(prompt)

    cleaned = response.strip()
    if "```" in cleaned:
        cleaned = cleaned.split("```")[1]
        cleaned = cleaned.replace("json", "").strip()

    return json.loads(cleaned)