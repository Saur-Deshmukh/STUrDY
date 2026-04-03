from flask import Blueprint, request, jsonify
from models.test_diagnostic import TestDiagnostic
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models.student_profile import StudentProfile
from models.speaking_session import SpeakingSession

import uuid
import os
from services.speaking_engine import estimate_speaking_band
from models.test_skill_profile import TestSkillProfile
from services.schedule_engine import regenerate_exam_phase
from services.whisper_service import run_whisper
from services.acoustic_service import run_acoustic_analysis
from services.ai_feedback_service import generate_ai_feedback

speaking_bp = Blueprint("speaking", __name__)


@speaking_bp.route("/session", methods=["POST"])
@jwt_required()
def create_speaking_session():
    user_id = get_jwt_identity()
    print(f"User {user_id} is creating a speaking session.")
    if not user_id:
        return jsonify({"error": "User not authenticated"}), 401

    audio_file = request.files.get("audio")
    if not audio_file:
        return jsonify({"error": "Audio file required"}), 400

    temp_filename = f"temp_{uuid.uuid4()}.wav"
    audio_file.save(temp_filename)

    # 1️⃣ Transcription
    transcript = run_whisper(temp_filename)

    # 2️⃣ Acoustic metrics
    metrics = run_acoustic_analysis(temp_filename, transcript)

    # 3️⃣ AI Feedback
    feedback = generate_ai_feedback(transcript, metrics)

    # 4️⃣ Delete audio
    os.remove(temp_filename)

    # 5️⃣ Save only metrics + feedback
    session = SpeakingSession(
        user_id=user_id,
        duration_seconds=metrics.get("duration_seconds"),
        speech_rate_wpm=metrics.get("speech_rate_wpm"),
        average_pause=metrics.get("average_pause"),
        long_pauses=metrics.get("long_pauses"),
        filler_density=metrics.get("filler_density"),
        pitch_mean=metrics.get("pitch_mean"),
        pitch_variance=metrics.get("pitch_variance"),
        vocab_diversity=metrics.get("vocab_diversity"),
        complex_sentence_ratio=metrics.get("complex_sentence_ratio"),
        feedback=feedback
    )

    db.session.add(session)

    profile = StudentProfile.query.filter_by(user_id=user_id).first()
    skill_profile = None
    diagnostic_id = request.form.get("diagnostic_id")

    band_score = estimate_speaking_band(metrics)

    if profile:
        skill_profile = TestSkillProfile.query.filter_by(
            student_id=profile.id
        ).first()

        if diagnostic_id:
            diagnostic = TestDiagnostic.query.get(diagnostic_id)
            if diagnostic:
                diagnostic.speaking_score = band_score
                diagnostic.speaking_data = feedback
        else:
            if skill_profile:
                skill_profile.speaking_score = (
                    (skill_profile.speaking_score + band_score) / 2
                )

    db.session.commit()

    if profile and skill_profile and not diagnostic_id:
        regenerate_exam_phase(profile.id)

    return jsonify({
        "transcript_preview": transcript,
        "metrics": metrics,
        "feedback": feedback
    })