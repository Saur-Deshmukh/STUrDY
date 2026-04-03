import json
from services.llm_service import generate_text

def estimate_speaking_band(metrics: dict) -> float:

    score = 0

    if 120 <= metrics["speech_rate_wpm"] <= 170:
        score += 1

    if metrics["filler_density"] < 4:
        score += 1

    if metrics["long_pauses"] < 3:
        score += 1

    if metrics["vocab_diversity"] > 0.42:
        score += 1

    if metrics["complex_sentence_ratio"] > 0.02:
        score += 1

    # Optional prosody bonus
    if metrics["pitch_variance"] > 20:
        score += 0.5

    return min(9.0, round(4.0 + score, 1))

import json
from services.llm_service import generate_text


def generate_speaking_question(part="Part 2", difficulty="medium"):

    prompt = f"""
You are an IELTS speaking examiner.

Generate one IELTS Speaking {part} question.

Difficulty level: {difficulty}

Return ONLY valid JSON:

{{
  "part": "{part}",
  "cue_card": "...",
  "follow_up_questions": ["...", "...", "..."]
}}

No explanations.
No markdown.
Make it realistic.
"""

    response = generate_text(prompt)

    cleaned = response.strip()

    if "```" in cleaned:
        cleaned = cleaned.split("```")[1]
        cleaned = cleaned.replace("json", "").strip()

    return json.loads(cleaned)