import uuid
from datetime import datetime
from extensions import db


class WritingSubmission(db.Model):
    __tablename__ = "writing_submissions"

    id = db.Column(db.UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    student_id = db.Column(
        db.UUID(as_uuid=True),
        db.ForeignKey("student_profiles.id", ondelete="CASCADE"),
        nullable=False
    )

    task_type = db.Column(db.String)  # Task 1 / Task 2
    prompt = db.Column(db.Text)
    response_text = db.Column(db.Text)

    band_score = db.Column(db.Float)
    feedback_json = db.Column(db.JSON)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)