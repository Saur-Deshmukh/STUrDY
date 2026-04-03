import uuid
from datetime import datetime
from extensions import db


class TestDiagnostic(db.Model):
    __tablename__ = "test_diagnostics"

    id = db.Column(db.UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    student_id = db.Column(
        db.UUID(as_uuid=True),
        db.ForeignKey("student_profiles.id", ondelete="CASCADE"),
        nullable=False
    )

    test_type = db.Column(db.String)

    reading_score = db.Column(db.Float)
    writing_score = db.Column(db.Float)
    speaking_score = db.Column(db.Float)
    listening_score = db.Column(db.Float)

    reading_data = db.Column(db.JSON)
    writing_data = db.Column(db.JSON)
    speaking_data = db.Column(db.JSON)
    listening_data = db.Column(db.JSON)

    status = db.Column(db.String, default="in_progress")

    created_at = db.Column(db.DateTime, default=datetime.utcnow)