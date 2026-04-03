# services/test_module_engine.py

import json
from services.llm_service import generate_text


def generate_questions(test_type, section):

    if test_type == "GRE" and section == "quant":
        prompt = """
Generate 5 GRE Quant questions.

Return JSON:
{
  "questions": [
    {
      "question": "...",
      "options": ["A", "B", "C", "D"],
      "correct_answer": "A"
    }
  ]
}

Strict rules:
- Return ONLY valid JSON
- Follow EXACT structure above
- Do NOT change field names
- Give option letter as correct_answer, not text.
"""

    elif test_type == "GRE" and section == "verbal":
        prompt = """
Generate 5 GRE Verbal questions.

STRICT RULES:
- Return ONLY valid JSON
- Follow EXACT structure below
- Do NOT change field names
- Do NOT return array directly

FORMAT:

{
  "questions": [
    {
      "question": "...",
      "passage": "... or null",
      "options": [
        {"id": "A", "text": "..."},
        {"id": "B", "text": "..."},
        {"id": "C", "text": "..."},
        {"id": "D", "text": "..."}
      ],
      "correct_answer": "A",
      "explanation": "...",
      "type": "reading/vocabulary"
    }
  ]
}
"""

    elif test_type == "GRE" and section == "awa":
        prompt = """
Generate a GRE Analytical Writing prompt.

Return JSON:
{
  "prompt": "..."
}
"""
# ---------------- GMAT ---------------- #

    elif test_type == "GMAT" and section == "quant":
        prompt = """
Generate 5 GMAT Quant questions focusing on problem-solving and data sufficiency style.

Return JSON:
{
  "questions": [
    {
      "question": "...",
      "options": ["A", "B", "C", "D"],
      "correct_answer": "A"
    }
  ]
}
Strict rules:
- Return ONLY valid JSON
- Follow EXACT structure above
- Do NOT change field names
- Give option letter as correct_answer, not text.
"""

    elif test_type == "GMAT" and section == "verbal":
        prompt = """
Generate 5 GMAT Verbal questions.

STRICT RULES:
- Return ONLY valid JSON
- Follow EXACT structure below
- Do NOT change schema
- Always use options array with id + text

FORMAT:

{
  "questions": [
    {
      "question": "...",
      "passage": "... or null",
      "options": [
        {"id": "A", "text": "..."},
        {"id": "B", "text": "..."},
        {"id": "C", "text": "..."},
        {"id": "D", "text": "..."},
        {"id": "E", "text": "..."}
      ],
      "correct_answer": "A",
      "explanation": "...",
      "type": "sentence_correction/critical_reasoning"
    }
  ]
}
"""
    elif test_type == "GMAT" and section == "data_insights":
        prompt = """
Generate 5 GMAT Data Insights questions.

STRICT RULES:
- Return ONLY valid JSON
- Follow EXACT schema below
- Do NOT return array directly
- Always include context and data
- Use options as array (id + text)
- Do NOT use dictionary for options

FORMAT:

{
  "questions": [
    {
      "question": "...",
      "context": "...",
      "passage": null,
      "data": {
        "type": "table",
        "headers": [],
        "rows": []
      },
      "options": [
        {"id": "A", "text": "..."},
        {"id": "B", "text": "..."},
        {"id": "C", "text": "..."},
        {"id": "D", "text": "..."},
        {"id": "E", "text": "..."}
      ],
      "correct_answer": "A",
      "explanation": "...",
      "type": "data_insight"
    }
  ]
}
"""
        

    # ---------------- LSAT ---------------- #

    elif test_type == "LSAT" and section == "logical_reasoning":
        prompt = """
Generate 5 LSAT logical reasoning questions.

STRICT RULES:
- Include passage inside "passage"
- Use EXACT schema
- Return ONLY JSON

FORMAT:

{
  "questions": [
    {
      "question": "...",
      "passage": "...",
      "options": [
        {"id": "A", "text": "..."},
        {"id": "B", "text": "..."},
        {"id": "C", "text": "..."},
        {"id": "D", "text": "..."},
        {"id": "E", "text": "..."}
      ],
      "correct_answer": "A",
      "explanation": "...",
      "type": "logical_reasoning"
    }
  ]
}
"""

    elif test_type == "LSAT" and section == "reading_comprehension":
        prompt = """
Generate 1 LSAT reading comprehension passage with 3 questions.

STRICT RULES:
- Return ONLY valid JSON
- Follow EXACT schema below
- Do NOT return top-level passage
- Use options array format (id + text)
- Include explanation field

FORMAT:

{
  "passage": "...",
  "questions": [
    {
      "question": "...",
      "options": [
        {"id": "A", "text": "..."},
        {"id": "B", "text": "..."},
        {"id": "C", "text": "..."},
        {"id": "D", "text": "..."},
        {"id": "E", "text": "..."}
      ],
      "correct_answer": "A",
      "explanation": "...",
      "type": "reading_comprehension"
    }
  ]
}
"""

    else:
        return {"error": "Unsupported test type or section"}

    response = generate_text(prompt)

    cleaned = response.strip()

    if "```" in cleaned:
        cleaned = cleaned.split("```")[1]
        cleaned = cleaned.replace("json", "").strip()

    return json.loads(cleaned)