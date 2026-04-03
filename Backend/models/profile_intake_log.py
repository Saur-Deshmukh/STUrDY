import uuid
from datetime import datetime
from extensions import db

class ProfileIntakeLog(db.Model):
    __tablename__ = "profile_intake_logs"

    id = db.Column(db.UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    student_id = db.Column(
        db.UUID(as_uuid=True),
        db.ForeignKey("student_profiles.id", ondelete="CASCADE"),
        nullable=False
    )

    raw_text = db.Column(db.Text)
    extracted_json = db.Column(db.JSON)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)