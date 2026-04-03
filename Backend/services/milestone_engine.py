from datetime import date, timedelta
from models.application_milestone import ApplicationMilestone
from extensions import db


def generate_application_milestones(profile, target):

    intake_month = 9 if profile.preferred_intake == "Fall" else 1
    intake_date = date(target.intake_year, intake_month, 1)

    # Generic assumptions (can be refined later)
    application_deadline = intake_date - timedelta(days=270)
    sop_start = application_deadline - timedelta(days=90)
    lor_request = application_deadline - timedelta(days=120)
    wes_dispatch = application_deadline - timedelta(days=150)
    exam_target = application_deadline - timedelta(days=180)

    milestones = [
        ("exam_deadline", exam_target),
        ("wes_dispatch", wes_dispatch),
        ("lor_request", lor_request),
        ("sop_start", sop_start),
        ("application_deadline", application_deadline),
    ]

    for m_type, due in milestones:

        buffer_start = due - timedelta(days=14)

        milestone = ApplicationMilestone(
            student_id=profile.id,
            milestone_type=m_type,
            due_date=due,
            buffer_start_date=buffer_start
        )

        db.session.add(milestone)

    db.session.commit()

def update_urgency_scores(student_id):

    from datetime import date

    today = date.today()

    milestones = ApplicationMilestone.query.filter_by(
        student_id=student_id
    ).all()

    for m in milestones:
        days_left = (m.due_date - today).days

        if days_left < 30:
            m.urgency_score = 3  # red
        elif days_left < 90:
            m.urgency_score = 2  # yellow
        else:
            m.urgency_score = 1  # green

    db.session.commit()