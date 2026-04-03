from faster_whisper import WhisperModel

# Load once at startup
model = WhisperModel(
    "medium",
    device="cuda",
    compute_type="float16"
)

def run_whisper(audio_path: str) -> str:
    """
    Transcribe audio file using Whisper medium model.
    Returns cleaned transcript string.
    """

    segments, info = model.transcribe(
        audio_path,
        beam_size=5,
        vad_filter=True,
        condition_on_previous_text=False
    )

    transcript = ""
    for segment in segments:
        transcript += segment.text.strip() + " "

    # Basic cleanup
    transcript = transcript.strip()
    transcript = " ".join(transcript.split())  # normalize whitespace

    return transcript