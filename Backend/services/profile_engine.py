import json
import re
from services.llm_service import generate_text

REQUIRED_FIELDS = [
    "institution_name",
    "branch",
    "current_year",
    "cgpa",
    "cgpa_scale",
    "career_goal",
    "preferred_intake"
]

PROFILE_FIELD_WEIGHTS = {
    "institution_name": 10,
    "branch": 10,
    "current_year": 10,
    "cgpa": 15,
    "cgpa_scale": 10,
    "career_goal": 15,
    "preferred_intake": 10,
    "monthly_family_income": 10,
    "willing_for_loan": 5,
    "savings_amount": 5
}

def calculate_profile_completion(profile):
    total_weight = sum(PROFILE_FIELD_WEIGHTS.values())
    achieved_weight = 0

    for field, weight in PROFILE_FIELD_WEIGHTS.items():
        if getattr(profile, field):
            achieved_weight += weight

    return round((achieved_weight / total_weight) * 100) if total_weight > 0 else 0

def get_missing_fields(profile):
    missing = []

    for field in REQUIRED_FIELDS:
        if not getattr(profile, field):
            missing.append(field)

    return missing

FOLLOW_UP_QUESTIONS = {
    "career_goal": "What specific career role or industry are you aiming for after your degree?",
    "cgpa_scale": "What is your CGPA scale? (For example, 10-point or 4-point scale)",
    "preferred_intake": "Which intake are you targeting? (Fall or Spring?)",
    "current_year": "Which academic year are you currently in?",
    "branch": "What is your major or branch of study?"
}

def extract_profile_from_text(user_input):

    prompt = f"""
You are an information extraction engine.

Return ONLY valid JSON.
Do not include markdown, explanations, or text outside JSON.

Schema:
{{
  "institution_name": string or null,
  "branch": string or null,
  "current_year": integer or null,
  "cgpa": float or null,
  "cgpa_scale": float or null,
  "preferred_intake": string or null,
  "target_country": string or null,
  "degree_level": string or null,
  "intake_year": integer or null,
  "income_amount": integer or null,
  "income_period": "monthly" or "yearly" or null,
  "savings_amount": integer or null,
  "willing_for_loan": boolean or null,
  "career_goal": string or null
}}

Input:
\"\"\"{user_input}\"\"\"
"""

    response_text = generate_text(prompt, provider="gemini")

    if not response_text:
        return None

    # Step 1: Remove markdown fences
    response_text = response_text.strip()
    response_text = re.sub(r"```json|```", "", response_text)

    # Step 2: Extract first JSON object
    match = re.search(r"\{.*\}", response_text, re.DOTALL)
    if not match:
        return None

    clean_json = match.group()

    try:
        return json.loads(clean_json)
    except json.JSONDecodeError:
        return None
    
def generate_contextual_question(profile, missing_field):
    context_summary = f"""
Student Profile Context:
Institution: {profile.institution_name}
Branch: {profile.branch}
Current Year: {profile.current_year}
CGPA: {profile.cgpa}/{profile.cgpa_scale}
Preferred Intake: {profile.preferred_intake}
Career Goal: {profile.career_goal}
"""

    prompt = f"""
You are assisting with student onboarding.

Based on the student profile context below, generate a short, natural follow-up question to collect information for this missing field:

Missing Field: {missing_field}

Rules:
- Ask only one clear question.
- Do not mention database or fields.
- Be concise and conversational.
- No extra explanation.

{context_summary}
"""

    try:
        question = generate_text(prompt, provider="gemini")
        return question.strip()
    except Exception as e:
        print("LLM ERROR:", e)
        return FOLLOW_UP_QUESTIONS.get(missing_field)