import uuid
from extensions import db


class WritingQuestion(db.Model):
    __tablename__ = "writing_questions"

    id = db.Column(db.UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    task_type = db.Column(db.String)  # Task 1 / Task 2
    difficulty = db.Column(db.String)  # easy / medium / hard
    prompt_text = db.Column(db.Text)

    is_active = db.Column(db.Boolean, default=True)