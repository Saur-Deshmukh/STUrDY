import librosa
import numpy as np
import parselmouth
import re


FILLER_PATTERNS = [
    r"\bum\b",
    r"\buh\b",
    r"\byou know\b",
    r"\bi mean\b",
    r"\bso yeah\b",
    r"(?:^|\.\s+)like\b"
]


def run_acoustic_analysis(audio_path: str, transcript: str) -> dict:

    # ----------------------------
    # Load audio
    # ----------------------------
    y, sr = librosa.load(audio_path)
    duration = librosa.get_duration(y=y, sr=sr)

    # ----------------------------
    # Silence / Pause Detection
    # ----------------------------
    intervals = librosa.effects.split(y, top_db=35)

    pause_durations = []
    prev_end = 0

    for start, end in intervals:
        pause = (start / sr) - prev_end
        if pause > 0:
            pause_durations.append(pause)
        prev_end = end / sr

    long_pauses = [p for p in pause_durations if p > 2]
    avg_pause = np.mean(pause_durations) if pause_durations else 0

    # ----------------------------
    # Pitch Analysis
    # ----------------------------
    snd = parselmouth.Sound(audio_path)
    pitch = snd.to_pitch()

    pitch_values = pitch.selected_array['frequency']
    pitch_values = pitch_values[pitch_values > 0]

    pitch_mean = float(np.mean(pitch_values)) if len(pitch_values) else 0
    pitch_variance = float(np.std(pitch_values)) if len(pitch_values) else 0

    # ----------------------------
    # Transcript Metrics
    # ----------------------------
    text = transcript.lower()
    words = re.findall(r"\b\w+\b", text)

    total_words = len(words)
    unique_words = len(set(words))

    speech_rate = (total_words / duration) * 60 if duration else 0
    vocab_diversity = unique_words / total_words if total_words else 0

    # Filler detection
    filler_count = 0
    for pattern in FILLER_PATTERNS:
        matches = re.findall(pattern, text)
        filler_count += len(matches)

    filler_density = (filler_count / total_words) * 100 if total_words else 0

    # Simple complex sentence heuristic (comma + conjunction presence)
    complex_sentences = len(re.findall(r",|\balthough\b|\bhowever\b|\bbecause\b", text))
    complex_sentence_ratio = complex_sentences / total_words if total_words else 0

    return {
        "duration_seconds": round(duration, 2),
        "speech_rate_wpm": round(speech_rate, 2),
        "average_pause": round(float(avg_pause), 2),
        "long_pauses": len(long_pauses),
        "filler_density": round(filler_density, 2),
        "pitch_mean": round(pitch_mean, 2),
        "pitch_variance": round(pitch_variance, 2),
        "vocab_diversity": round(vocab_diversity, 2),
        "complex_sentence_ratio": round(complex_sentence_ratio, 3)
    }