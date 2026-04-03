import os
from google import genai
from groq import Groq


# Initialize clients lazily (safer for testing)
def get_gemini_client():
    return genai.Client(api_key=os.getenv("GEMINI_API_KEY"))


def get_groq_client():
    return Groq(api_key=os.getenv("GROQ_API_KEY"))


def call_gemini(prompt: str) -> str:
    try:
        client = get_gemini_client()

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
        )

        return response.text

    except Exception as e:
        print("Gemini Error:", str(e))
        return None


def call_groq(prompt: str) -> str:
    try:
        client = get_groq_client()

        completion = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {
                    "role": "system",
                    "content": "You are a strict JSON extraction engine. Return only valid JSON."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ]
        )

        return completion.choices[0].message.content

    except Exception as e:
        print("Groq Error:", str(e))
        return None


def generate_text(prompt: str, provider="gemini") -> str:
    """
    Unified LLM interface.
    Always returns plain text or None.
    """

    if provider == "groq":
        return call_groq(prompt)

    # Default to Gemini
    return call_gemini(prompt)