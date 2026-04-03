from flask import Blueprint, jsonify, request
from services.schedule_insight_engine import generate_weekly_digest
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.student_profile import StudentProfile
from models.target_preference import TargetPreference
from models.schedule_block import ScheduleBlock
from services.schedule_engine import generate_initial_schedule
from models.weekly_digest import WeeklyDigest
from services.milestone_engine import generate_application_milestones, update_urgency_scores
from models.application_milestone import ApplicationMilestone
from datetime import date, timedelta
from services.schedule_engine import generate_phase_schedule
from extensions import db


schedule_bp = Blueprint("schedule", __name__)


@schedule_bp.route("/generate", methods=["POST"])
@jwt_required()
def generate_schedule():
    user_id = get_jwt_identity()

    profile = StudentProfile.query.filter_by(user_id=user_id).first()

    if not profile:
        return jsonify({"error": "Profile not found"}), 404

    target = TargetPreference.query.filter_by(student_id=profile.id).first()

    if not target or not target.intake_year:
        return jsonify({"error": "Intake details missing"}), 400
    existing_blocks = ScheduleBlock.query.filter_by(student_id=profile.id).first()

    if existing_blocks:
        return jsonify({"message": "Schedule already exists"}), 200
    generate_phase_schedule(profile, target)

    return jsonify({"message": "Initial 30-day schedule generated"})

@schedule_bp.route("/", methods=["GET"])
@jwt_required()
def get_schedule():
    user_id = get_jwt_identity()

    profile = StudentProfile.query.filter_by(user_id=user_id).first()

    if not profile:
        return jsonify({"error": "Profile not found"}), 404

    blocks = ScheduleBlock.query.filter_by(student_id=profile.id).all()

    return jsonify([
        {
            "id": str(block.id),
            "date": block.block_date.isoformat(),
            "type": block.block_type,
            "title": block.title,
            "duration": block.duration_minutes,
            "status": block.status,
            "priority": block.priority
        }
        for block in blocks
    ])

@schedule_bp.route("/update-status", methods=["POST"])
@jwt_required()
def update_task_status():
    from models.schedule_block import ScheduleBlock
    from services.schedule_engine import rebalance_schedule

    user_id = get_jwt_identity()
    data = request.json
    block_id = data.get("block_id")
    new_status = data.get("status")

    block = ScheduleBlock.query.get(block_id)

    if not block:
        return jsonify({"error": "Block not found"}), 404

    block.status = new_status
    db.session.commit()

    if new_status == "missed":
        rebalance_schedule(block.student_id)

    return jsonify({"message": "Status updated and schedule rebalanced"})

@schedule_bp.route("/weekly-digest", methods=["GET"])
@jwt_required()
def weekly_digest():

    user_id = get_jwt_identity()
    profile = StudentProfile.query.filter_by(user_id=user_id).first()

    if not profile:
        return jsonify({"error": "Profile not found"}), 404

    week_start = date.today() - timedelta(days=7)

    existing = WeeklyDigest.query.filter_by(
        student_id=profile.id,
        week_start=week_start
    ).first()

    if existing:
        return jsonify({
            "insights": existing.insights,
            "motivation": existing.motivational_line,
            "cached": True
        })

    digest = generate_weekly_digest(profile)

    return jsonify({
        "insights": digest["insights"],
        "motivation": digest["motivation"],
        "cached": False
    })

@schedule_bp.route("/generate-milestones", methods=["POST"])
@jwt_required()
def generate_milestones():

    user_id = get_jwt_identity()

    profile = StudentProfile.query.filter_by(user_id=user_id).first()
    target = TargetPreference.query.filter_by(student_id=profile.id).first()

    if not profile or not target:
        return jsonify({"error": "Missing intake info"}), 400

    generate_application_milestones(profile, target)
    update_urgency_scores(profile.id)

    return jsonify({"message": "Milestones generated"})