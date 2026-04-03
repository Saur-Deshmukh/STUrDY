from services.llm_service import generate_text
import json

def generate_cold_email_content(data):

    prompt = f"""
You are helping a student draft a targeted research cold email.

Professor: {data["professor_name"]}
University: {data["university"]}

Professor's Paper Abstract:
{data["paper_abstract"]}

Student Background:
{data["student_background"]}

Relevant Project:
{data["relevant_project"]}

Intended Duration: {data["intended_duration"]}

STRICT RULES:
- No generic phrases
- No "I am passionate"
- No "I believe I am a great fit"
- Be concise
- 4 structured paragraphs:
    1. Introduction
    2. Specific research connection
    3. Student contribution
    4. Polite ask
- Return ONLY JSON

Return:

{{
  "email_subject": "...",
  "email_body": "...",
  "overlap_points": [],
  "response_probability_score": 0-100
}}
"""

    response = generate_text(prompt)

    cleaned = response.strip()
    if "```" in cleaned:
        cleaned = cleaned.split("```")[1]
        cleaned = cleaned.replace("json", "").strip()
    return json.loads(cleaned)