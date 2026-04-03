from flask import Blueprint, request, jsonify
from services.resource_engine import generate_resources
from models.test_diagnostic import TestDiagnostic
from services.test_prep_engine import generate_diagnostic_questions
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.student_profile import StudentProfile
from models.test_skill_profile import TestSkillProfile
from models.writing_submission import WritingSubmission
from models.writing_question import WritingQuestion
import random
from services.writing_engine import generate_writing_question
from services.writing_engine import score_writing
from services.schedule_engine import regenerate_exam_phase
from services.test_prep_engine import calculate_skill_gap
from services.speaking_engine import generate_speaking_question
from extensions import db

test_prep_bp = Blueprint("test_prep", __name__)

@test_prep_bp.route("/skill-profile", methods=["POST"])
@jwt_required()
def ingest_skill_profile():

    user_id = get_jwt_identity()
    data = request.json

    profile = StudentProfile.query.filter_by(user_id=user_id).first()

    if not profile:
        return jsonify({"error": "Profile not found"}), 404

    required_fields = ["test_type", "reading", "writing", "speaking", "listening", "target_score"]

    for field in required_fields:
        if field not in data:
            return jsonify({"error": f"Missing field: {field}"}), 400

    # Basic validation
    for skill in ["reading", "writing", "speaking", "listening"]:
        if not isinstance(data[skill], (int, float)):
            return jsonify({"error": f"{skill} must be numeric"}), 400

    # Upsert logic
    skill_profile = TestSkillProfile.query.filter_by(
        student_id=profile.id
    ).first()

    if not skill_profile:
        skill_profile = TestSkillProfile(student_id=profile.id)
        db.session.add(skill_profile)

    skill_profile.test_type = data["test_type"]
    skill_profile.reading_score = data["reading"]
    skill_profile.writing_score = data["writing"]
    skill_profile.speaking_score = data["speaking"]
    skill_profile.listening_score = data["listening"]
    skill_profile.target_score = data["target_score"]

    db.session.commit()
    regenerate_exam_phase(profile.id)

    return jsonify({"message": "Skill profile updated"})

@test_prep_bp.route("/skill-profile", methods=["GET"])
@jwt_required()
def get_skill_profile():

    user_id = get_jwt_identity()

    profile = StudentProfile.query.filter_by(user_id=user_id).first()
    if not profile:
        return jsonify({"error": "Profile not found"}), 404

    skill_profile = TestSkillProfile.query.filter_by(
        student_id=profile.id
    ).first()

    if not skill_profile:
        return jsonify({"error": "Skill profile not found"}), 404

    # Optional: calculate gaps
    gaps = calculate_skill_gap(skill_profile)

    weakest_skill = max(gaps, key=gaps.get)

    return jsonify({
        "test_type": skill_profile.test_type,
        "target_score": skill_profile.target_score,
        "scores": {
            "reading": skill_profile.reading_score,
            "writing": skill_profile.writing_score,
            "speaking": skill_profile.speaking_score,
            "listening": skill_profile.listening_score
        },
        "gaps": gaps,
        "weakest_skill": weakest_skill
    })

@test_prep_bp.route("/writing-question", methods=["POST"])
@jwt_required()
def create_writing_question():

    data = request.json

    task_type = data.get("task_type", "Task 2")
    difficulty = data.get("difficulty", "medium")

    prompt_text = generate_writing_question(task_type, difficulty)

    if not prompt_text:
        return jsonify({"error": "Failed to generate question"}), 500

    question = WritingQuestion(
        task_type=task_type,
        difficulty=difficulty,
        prompt_text=prompt_text
    )

    db.session.add(question)
    db.session.commit()

    return jsonify({
        "question_id": str(question.id),
        "prompt": prompt_text
    })

@test_prep_bp.route("/writing-submit", methods=["POST"])
@jwt_required()
def submit_writing():

    user_id = get_jwt_identity()
    data = request.json

    profile = StudentProfile.query.filter_by(user_id=user_id).first()

    if not profile:
        return jsonify({"error": "Profile not found"}), 404

    required = ["question_id", "response_text"]

    for field in required:
        if field not in data:
            return jsonify({"error": f"Missing {field}"}), 400

    question = WritingQuestion.query.get(data["question_id"])

    if not question:
        return jsonify({"error": "Invalid question"}), 400

    scoring = score_writing(question.prompt_text, data["response_text"])

    if not scoring:
        return jsonify({"error": "Scoring failed"}), 500

    submission = WritingSubmission(
        student_id=profile.id,
        task_type="Task 2",
        prompt=question.prompt_text,
        response_text=data["response_text"],
        band_score=scoring["overall_band"],
        feedback_json=scoring
    )

    db.session.add(submission)

    skill_profile = TestSkillProfile.query.filter_by(
        student_id=profile.id
    ).first()

    diagnostic_id = data.get("diagnostic_id")

    if diagnostic_id:
        diagnostic = TestDiagnostic.query.get(diagnostic_id)
        if diagnostic:
            diagnostic.writing_score = scoring["overall_band"]
            diagnostic.writing_data = scoring

    else:
        if skill_profile:
            skill_profile.writing_score = (
                (skill_profile.writing_score + scoring["overall_band"]) / 2
            )

    db.session.commit()

    if not diagnostic_id:
        regenerate_exam_phase(profile.id)

    return jsonify(scoring)

@test_prep_bp.route("/speaking-question", methods=["POST"])
@jwt_required()
def get_speaking_question():

    data = request.json or {}

    part = data.get("part", "Part 2")
    difficulty = data.get("difficulty", "medium")

    question = generate_speaking_question(part, difficulty)

    if not question:
        return jsonify({"error": "Failed to generate speaking question"}), 500

    return jsonify(question)

@test_prep_bp.route("/diagnostic/start", methods=["POST"])
@jwt_required()
def start_diagnostic():

    user_id = get_jwt_identity()
    profile = StudentProfile.query.filter_by(user_id=user_id).first()

    diagnostic = TestDiagnostic(student_id=profile.id)
    db.session.add(diagnostic)
    db.session.commit()

    questions = generate_diagnostic_questions()

    return jsonify({
        "diagnostic_id": str(diagnostic.id),
        "questions": questions
    })

@test_prep_bp.route("/diagnostic/reading-submit", methods=["POST"])
@jwt_required()
def submit_reading():

    data = request.json
    diagnostic_id = data.get("diagnostic_id")
    answers = data.get("answers")
    questions = data.get("questions")

    diagnostic = TestDiagnostic.query.get(diagnostic_id)

    correct = 0
    for i, q in enumerate(questions):
        if answers[i] == q["correct_answer"]:
            correct += 1

    score = round((correct / len(questions)) * 9, 1)

    diagnostic.reading_score = score
    diagnostic.reading_data = {
        "correct": correct,
        "total": len(questions)
    }

    db.session.commit()

    return jsonify({"reading_band": score})

@test_prep_bp.route("/diagnostic/listening-submit", methods=["POST"])
@jwt_required()
def submit_listening():

    data = request.json
    diagnostic_id = data.get("diagnostic_id")
    answers = data.get("answers")
    questions = data.get("questions")

    diagnostic = TestDiagnostic.query.get(diagnostic_id)

    if not diagnostic:
        return jsonify({"error": "Invalid diagnostic"}), 400

    correct = 0

    for i, q in enumerate(questions):
        user_ans = answers[i]

        if q["type"] == "mcq":
            if user_ans == q["correct_answer"]:
                correct += 1

        elif q["type"] == "fill_blank":
            if user_ans.strip().lower() == q["correct_answer"].strip().lower() or q["correct_answer"].strip().lower() in user_ans.strip().lower():
                correct += 1

    score = round((correct / len(questions)) * 9, 1)

    diagnostic.listening_score = score
    diagnostic.listening_data = {
        "correct": correct,
        "total": len(questions)
    }

    db.session.commit()

    return jsonify({"listening_band": score})

@test_prep_bp.route("/diagnostic/finalize", methods=["POST"])
@jwt_required()
def finalize_diagnostic():

    user_id = get_jwt_identity()
    data = request.json
    diagnostic_id = data.get("diagnostic_id")

    diagnostic = TestDiagnostic.query.get(diagnostic_id)
    profile = StudentProfile.query.filter_by(user_id=user_id).first()
    skill_profile = TestSkillProfile.query.filter_by(student_id=profile.id).first()

    if not all([
        diagnostic.reading_score,
        diagnostic.writing_score,
        diagnostic.speaking_score,
        diagnostic.listening_score
    ]):
        return jsonify({"error": "Diagnostic incomplete"}), 400

    # Update skill profile ONCE
    skill_profile.reading_score = diagnostic.reading_score
    skill_profile.writing_score = diagnostic.writing_score
    skill_profile.speaking_score = diagnostic.speaking_score
    skill_profile.listening_score = diagnostic.listening_score

    db.session.commit()

    regenerate_exam_phase(profile.id)

    diagnostic.status = "completed"
    db.session.commit()

    summary = {
        "reading": diagnostic.reading_score,
        "writing": diagnostic.writing_score,
        "speaking": diagnostic.speaking_score,
        "listening": diagnostic.listening_score,
        "average_band": round(
            (diagnostic.reading_score +
             diagnostic.writing_score +
             diagnostic.speaking_score +
             diagnostic.listening_score) / 4, 1
        ),
        "writing_feedback": diagnostic.writing_data,
        "speaking_feedback": diagnostic.speaking_data,
        "listening_feedback": diagnostic.listening_data,
    }

    return jsonify(summary)

@test_prep_bp.route("/recommendations", methods=["GET"])
@jwt_required()
def get_recommendations():

    user_id = get_jwt_identity()
    profile = StudentProfile.query.filter_by(user_id=user_id).first()
    skill_profile = TestSkillProfile.query.filter_by(student_id=profile.id).first()

    gaps = calculate_skill_gap(skill_profile)

    resources = generate_resources(skill_profile, gaps)

    return jsonify(resources)