# routes/test_module.py

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.student_profile import StudentProfile
from models.test_session import TestSession
from extensions import db
from services.test_module_engine import generate_questions
from services.gre_awa_engine import evaluate_gre_awa

test_module_bp = Blueprint("test_module", __name__)


@test_module_bp.route("/start", methods=["POST"])
@jwt_required()
def start_test():

    data = request.json

    test_type = data.get("test_type")
    section = data.get("section")

    questions = generate_questions(test_type, section)

    return jsonify(questions)

@test_module_bp.route("/submit", methods=["POST"])
@jwt_required()
def submit_test():

    user_id = get_jwt_identity()
    data = request.json

    profile = StudentProfile.query.filter_by(user_id=user_id).first()

    questions = data.get("questions")
    answers = data.get("answers")

    if not questions or not answers:
        return jsonify({"error": "Invalid submission"}), 400

    if len(answers) != len(questions):
        return jsonify({"error": "Mismatch in answers and questions"}), 400

    correct = 0

    for i, q in enumerate(questions):
        user_ans = str(answers[i]).strip().upper()
        correct_ans = str(q["correct_answer"]).strip().upper()

        if user_ans == correct_ans:
            correct += 1

    total = len(questions)
    score = round((correct / total) * 100, 2) if total > 0 else 0

    session = TestSession(
        student_id=profile.id,
        test_type=data["test_type"],
        section=data["section"],
        score=score,
        correct_answers=correct,
        total_questions=total,
        response_data=data
    )

    db.session.add(session)
    db.session.commit()

    return jsonify({
        "score": score,
        "correct": correct,
        "total": total
    })

@test_module_bp.route("/submit-awa", methods=["POST"])
@jwt_required()
def submit_gre_awa():

    user_id = get_jwt_identity()
    data = request.json

    prompt_text = data.get("prompt")
    response_text = data.get("response")

    if not prompt_text or not response_text:
        return jsonify({"error": "Missing prompt or response"}), 400

    profile = StudentProfile.query.filter_by(user_id=user_id).first()

    result = evaluate_gre_awa(prompt_text, response_text)

    session = TestSession(
        student_id=profile.id,
        test_type="GRE",
        section="awa",
        score=result["overall_score"],
        response_data=result
    )

    db.session.add(session)
    db.session.commit()

    return jsonify(result)

@test_module_bp.route("/analytics", methods=["GET"])
@jwt_required()
def get_test_analytics():

    user_id = get_jwt_identity()

    profile = StudentProfile.query.filter_by(user_id=user_id).first()

    if not profile:
        return jsonify({"error": "Profile not found"}), 404

    test_type_filter = request.args.get("test_type")

    query = TestSession.query.filter_by(student_id=profile.id)

    if test_type_filter:
        query = query.filter_by(test_type=test_type_filter)

    sessions = query.order_by(TestSession.created_at.asc()).all()

    if not sessions:
        return jsonify({"message": "No test data found"}), 200

    analytics = {}

    for s in sessions:

        test_type = s.test_type
        section = s.section

        if test_type not in analytics:
            analytics[test_type] = {}

        if section not in analytics[test_type]:
            analytics[test_type][section] = {
                "scores": [],
                "attempts": 0
            }

        analytics[test_type][section]["scores"].append(s.score)
        analytics[test_type][section]["attempts"] += 1

    # Final aggregation
    result = {}

    for test_type, sections in analytics.items():

        result[test_type] = {}

        for section, data in sections.items():

            scores = data["scores"]

            latest = scores[-1]
            avg = round(sum(scores) / len(scores), 2)
            best = max(scores)
            attempts = data["attempts"]
            improvement = round(latest - scores[0], 2)

            # Optional label
            if avg >= 80:
                label = "Strong"
            elif avg >= 60:
                label = "Moderate"
            else:
                label = "Needs Improvement"

            result[test_type][section] = {
                "latest_score": latest,
                "average_score": avg,
                "best_score": best,
                "attempts": attempts,
                "improvement": improvement,
                "performance_label": label
            }

    return jsonify(result)