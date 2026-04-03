import uuid
from datetime import datetime
from extensions import db


class ScheduleBlock(db.Model):
    __tablename__ = "schedule_blocks"

    id = db.Column(db.UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    student_id = db.Column(
        db.UUID(as_uuid=True),
        db.ForeignKey("student_profiles.id", ondelete="CASCADE"),
        nullable=False
    )

    block_date = db.Column(db.Date)
    block_type = db.Column(db.String)
    title = db.Column(db.String)
    description = db.Column(db.Text)
    duration_minutes = db.Column(db.Integer)

    status = db.Column(db.String, default="pending")
    priority = db.Column(db.String)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)