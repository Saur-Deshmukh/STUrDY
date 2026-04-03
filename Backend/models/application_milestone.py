import uuid
from datetime import datetime
from extensions import db


class ApplicationMilestone(db.Model):
    __tablename__ = "application_milestones"

    id = db.Column(db.UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    student_id = db.Column(
        db.UUID(as_uuid=True),
        db.ForeignKey("student_profiles.id", ondelete="CASCADE"),
        nullable=False
    )

    milestone_type = db.Column(db.String, nullable=False)

    due_date = db.Column(db.Date, nullable=False)

    is_hard_deadline = db.Column(db.Boolean, default=True)

    buffer_start_date = db.Column(db.Date)

    urgency_score = db.Column(db.Integer, default=0)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)