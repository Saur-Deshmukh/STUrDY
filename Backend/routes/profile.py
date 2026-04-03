from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models.student_profile import StudentProfile
from models.target_preference import TargetPreference
from models.profile_intake_log import ProfileIntakeLog
from services.profile_engine import extract_profile_from_text, generate_contextual_question, calculate_profile_completion
from services.profile_engine import get_missing_fields, FOLLOW_UP_QUESTIONS
import uuid

profile_bp = Blueprint("profile", __name__)

@profile_bp.route("/", methods=["POST"])
@jwt_required()
def create_or_update_profile():
    user_id = get_jwt_identity()
    data = request.json

    profile = StudentProfile.query.filter_by(user_id=user_id).first()

    if not profile:
        profile = StudentProfile(user_id=user_id)
        db.session.add(profile)

    profile.institution_name = data.get("institution_name")
    profile.branch = data.get("branch")
    profile.current_year = data.get("current_year")
    profile.cgpa = data.get("cgpa")
    profile.cgpa_scale = data.get("cgpa_scale")
    profile.monthly_family_income = data.get("monthly_family_income")
    profile.savings_amount = data.get("savings_amount")
    profile.willing_for_loan = data.get("willing_for_loan")
    profile.career_goal = data.get("career_goal")
    profile.preferred_intake = data.get("preferred_intake")

    db.session.commit()

    return jsonify({"message": "Profile saved successfully"})

@profile_bp.route("/", methods=["GET"])
@jwt_required()
def get_profile():
    user_id = get_jwt_identity()
    profile = StudentProfile.query.filter_by(user_id=user_id).first()

    if not profile:
        return jsonify({"error": "Profile not found"}), 404

    return jsonify({
        "institution_name": profile.institution_name,
        "branch": profile.branch,
        "current_year": profile.current_year,
        "cgpa": float(profile.cgpa) if profile.cgpa else None,
        "cgpa_scale": float(profile.cgpa_scale) if profile.cgpa_scale else None,
        "monthly_family_income": profile.monthly_family_income,
        "savings_amount": profile.savings_amount,
        "willing_for_loan": profile.willing_for_loan,
        "career_goal": profile.career_goal,
        "preferred_intake": profile.preferred_intake
    })

@profile_bp.route("/targets", methods=["POST"])
@jwt_required()
def add_target_preference():
    user_id = get_jwt_identity()
    profile = StudentProfile.query.filter_by(user_id=user_id).first()

    if not profile:
        return jsonify({"error": "Create profile first"}), 400

    data = request.json

    target = TargetPreference(
        student_id=profile.id,
        country=data.get("country"),
        degree_level=data.get("degree_level"),
        intake_year=data.get("intake_year")
    )

    db.session.add(target)
    db.session.commit()

    return jsonify({"message": "Target added"})

@profile_bp.route("/intake", methods=["POST"])
@jwt_required()
def conversational_intake():
    user_id = get_jwt_identity()
    data = request.json
    user_input = data.get("text")

    if not user_input:
        return jsonify({"error": "No input provided"}), 400

    extracted = extract_profile_from_text(user_input)

    if not extracted:
        return jsonify({"error": "Failed to extract profile data"}), 500

    profile = StudentProfile.query.filter_by(user_id=user_id).first()

    if not profile:
        profile = StudentProfile(user_id=user_id)
        db.session.add(profile)
        db.session.flush()

    # -------------------------
    # VALIDATION FIRST
    # -------------------------

    if extracted.get("cgpa") and extracted.get("cgpa_scale"):
        if float(extracted["cgpa"]) > float(extracted["cgpa_scale"]):
            return jsonify({"error": "Invalid CGPA value"}), 400

    if extracted.get("intake_year"):
        if extracted["intake_year"] < 2024 or extracted["intake_year"] > 2035:
            return jsonify({"error": "Invalid intake year"}), 400

    # -------------------------
    # NORMALIZATION
    # -------------------------

    income_amount = extracted.get("income_amount")
    income_period = extracted.get("income_period")

    if income_amount:
        if income_period == "yearly":
            profile.monthly_family_income = int(income_amount / 12)
        elif income_period == "monthly":
            profile.monthly_family_income = income_amount

    # -------------------------
    # FIELD UPDATE
    # -------------------------

    for field in [
        "institution_name", "branch", "current_year",
        "cgpa", "cgpa_scale", "preferred_intake",
        "savings_amount", "willing_for_loan", "career_goal"
    ]:
        if extracted.get(field) is not None:
            setattr(profile, field, extracted[field])

    # Auto-infer CGPA scale
    if profile.cgpa and not profile.cgpa_scale:
        if profile.institution_name and "IIT" in profile.institution_name.upper():
            profile.cgpa_scale = 10

    # -------------------------
    # TARGET PREFERENCE
    # -------------------------

    if extracted.get("target_country") and extracted.get("degree_level"):
        target = TargetPreference(
            student_id=profile.id,
            country=extracted.get("target_country"),
            degree_level=extracted.get("degree_level"),
            intake_year=extracted.get("intake_year")
        )
        db.session.add(target)

    # -------------------------
    # LOGGING
    # -------------------------

    log = ProfileIntakeLog(
        student_id=profile.id,
        raw_text=user_input,
        extracted_json=extracted
    )
    db.session.add(log)

    # -------------------------
    # SINGLE COMMIT
    # -------------------------

    db.session.commit()
    missing_fields = get_missing_fields(profile)
    completion_score = calculate_profile_completion(profile)
    next_question = None

    for field in missing_fields:
        if field in FOLLOW_UP_QUESTIONS:
            next_question = generate_contextual_question(profile, field)
            break

    response = {
        "message": "Profile updated from conversation",
        "extracted_data": extracted,
        "missing_fields": missing_fields,
        "completion_score": completion_score
    }

    if next_question:
        response["next_question"] = next_question

    return jsonify(response)
    