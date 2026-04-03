import json
from services.llm_service import generate_text
from flask import Blueprint, request, jsonify

def generate_lor_text(data):

    prompt = f"""
You are drafting a professional Letter of Recommendation.

Recommender Type: {data["recommender_type"]}
Relationship Duration: {data["relationship_duration"]}
Student Strengths: {data["student_strengths"]}
Key Projects: {data["projects"]}
Target University: {data["target_university"]}
Program: {data["program_name"]}

STRICT RULES:
- Professional tone
- 4–5 structured paragraphs
- Specific examples
- Avoid clichés
- No generic filler
- No markdown

Return JSON:

{{
  "lor_draft": "full letter text",
  "highlighted_examples": []
}}
"""

    response = generate_text(prompt)

    cleaned = response.strip()
    if "```" in cleaned:
        cleaned = cleaned.split("```")[1]
        cleaned = cleaned.replace("json", "").strip()
    return json.loads(cleaned)