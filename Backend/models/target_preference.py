import uuid
from extensions import db


class TargetPreference(db.Model):
    __tablename__ = "target_preferences"

    id = db.Column(db.UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    student_id = db.Column(
        db.UUID(as_uuid=True),
        db.ForeignKey("student_profiles.id", ondelete="CASCADE"),
        nullable=False
    )

    country = db.Column(db.String)
    degree_level = db.Column(db.String)
    intake_year = db.Column(db.Integer)