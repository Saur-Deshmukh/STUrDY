# services/ai_feedback_service.py

import os
import json
import re
from groq import Groq


def get_groq_client():
    return Groq(api_key=os.getenv("GROQ_API_KEY"))


def clean_json_response(content: str) -> str:
    """
    Removes markdown code fences and extracts raw JSON.
    """

    # Remove ```json or ``` wrappers
    content = re.sub(r"```json", "", content, flags=re.IGNORECASE)
    content = re.sub(r"```", "", content)

    # Trim whitespace
    content = content.strip()

    return content


def generate_ai_feedback(transcript: str, metrics: dict) -> dict:

    client = get_groq_client()

    prompt = f"""
You are a friendly AI speaking coach.

STRICT RULES:
- Use ONLY the transcript and metrics provided.
- Do NOT invent issues not supported by data.
- Be supportive and constructive.
- Provide specific and actionable advice.
- Return ONLY valid JSON.
- Do NOT wrap the JSON in markdown or backticks.

Transcript:
{transcript}

Metrics:
{json.dumps(metrics, indent=2)}

Return JSON in EXACT format:

{{
  "strengths": [],
  "areas_to_improve": [],
  "detailed_feedback": "",
  "practice_exercises": []
}}
"""

    try:
        completion = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {
                    "role": "system",
                    "content": "Return ONLY raw JSON. No markdown. No backticks."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.2
        )

        content = completion.choices[0].message.content.strip()

        # 🔥 Clean markdown fences
        cleaned = clean_json_response(content)

        return json.loads(cleaned)

    except json.JSONDecodeError:
        return {
            "strengths": [],
            "areas_to_improve": ["AI formatting issue."],
            "detailed_feedback": content if 'content' in locals() else "Invalid AI response.",
            "practice_exercises": []
        }

    except Exception as e:
        print("Groq Error:", str(e))
        return {
            "strengths": [],
            "areas_to_improve": ["AI service unavailable."],
            "detailed_feedback": "There was an issue generating feedback.",
            "practice_exercises": []
        }