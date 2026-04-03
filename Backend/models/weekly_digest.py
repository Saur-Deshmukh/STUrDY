import uuid
from datetime import datetime
from extensions import db


class WeeklyDigest(db.Model):
    __tablename__ = "weekly_digests"

    id = db.Column(db.UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    student_id = db.Column(
        db.UUID(as_uuid=True),
        db.ForeignKey("student_profiles.id", ondelete="CASCADE"),
        nullable=False
    )

    week_start = db.Column(db.Date, nullable=False)

    insights = db.Column(db.JSON)
    motivational_line = db.Column(db.String)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)