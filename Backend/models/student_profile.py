import uuid
from datetime import datetime
from extensions import db


class StudentProfile(db.Model):
    __tablename__ = "student_profiles"

    id = db.Column(db.UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = db.Column(
        db.UUID(as_uuid=True),
        db.ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        nullable=False
    )

    institution_name = db.Column(db.String)
    branch = db.Column(db.String)
    current_year = db.Column(db.Integer)
    cgpa = db.Column(db.Numeric(4, 2))
    cgpa_scale = db.Column(db.Numeric(3, 1))

    monthly_family_income = db.Column(db.Integer)
    savings_amount = db.Column(db.Integer)
    willing_for_loan = db.Column(db.Boolean)

    career_goal = db.Column(db.Text)
    preferred_intake = db.Column(db.String)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)