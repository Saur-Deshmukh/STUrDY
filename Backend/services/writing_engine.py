import json
from services.llm_service import generate_text


def score_writing(prompt_text, response_text):

    scoring_prompt = f"""
You are an IELTS Writing examiner.

Score the response using official IELTS band descriptors.

Return ONLY valid JSON with this schema:

{{
  "overall_band": float,
  "task_response": float,
  "coherence_cohesion": float,
  "lexical_resource": float,
  "grammar_range_accuracy": float,
  "feedback": [
      "bullet feedback 1",
      "bullet feedback 2",
      "bullet feedback 3"
  ],
  "improvement_suggestions": [
      "specific suggestion 1",
      "specific suggestion 2"
  ]
}}

Writing Prompt:
{prompt_text}

Student Response:
{response_text}
"""

    response = generate_text(scoring_prompt)

    cleaned = response.strip()

    if "```" in cleaned:
        cleaned = cleaned.split("```")[1]
        cleaned = cleaned.replace("json", "").strip()

    try:
        return json.loads(cleaned)
    except:
        return None
    
def generate_writing_question(task_type="Task 2", difficulty="medium"):

    prompt = f"""
You are an IELTS exam question setter.

Generate one {task_type} IELTS writing question.

Difficulty level: {difficulty}

Return ONLY valid JSON:

{{
  "prompt": "question text here"
}}

The question must be realistic and similar to official IELTS questions.
Do not include explanation.
"""

    response = generate_text(prompt)

    cleaned = response.strip()

    if "```" in cleaned:
        cleaned = cleaned.split("```")[1]
        cleaned = cleaned.replace("json", "").strip()

    try:
        return json.loads(cleaned)["prompt"]
    except:
        return None