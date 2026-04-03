import json
from services.llm_service import generate_text


def evaluate_gre_awa(prompt_text, response_text):

    prompt = f"""
You are a GRE Analytical Writing evaluator.

Evaluate the student's response based on:

- Argument clarity
- Logical reasoning
- Use of examples
- Structure
- Language quality

Prompt:
{prompt_text}

Student Response:
{response_text}

Return ONLY JSON:

{{
  "scores": {{
    "argument_clarity": 0-6,
    "logical_reasoning": 0-6,
    "examples_support": 0-6,
    "structure": 0-6,
    "language_quality": 0-6
  }},
  "overall_score": 0-6,
  "feedback": [],
  "improvement_tips": []
}}
"""

    response = generate_text(prompt)

    cleaned = response.strip()
    if "```" in cleaned:
        cleaned = cleaned.split("```")[1]
        cleaned = cleaned.replace("json", "").strip()

    return json.loads(cleaned)