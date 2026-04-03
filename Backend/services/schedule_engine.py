from datetime import date, timedelta
from models.schedule_block import ScheduleBlock
from models.application_milestone import ApplicationMilestone
from models.test_skill_profile import TestSkillProfile
from services.test_prep_engine import calculate_skill_gap, generate_dynamic_weights
from extensions import db

def generate_phase_schedule(profile, target):
    today = date.today()
    ScheduleBlock.query.filter(
        ScheduleBlock.student_id == profile.id,
        ScheduleBlock.block_date >= today
    ).delete()

    db.session.commit()


    milestones = ApplicationMilestone.query.filter_by(
        student_id=profile.id
    ).all()

    milestone_map = {m.milestone_type: m for m in milestones}

    exam_deadline = milestone_map["exam_deadline"].due_date
    sop_start = milestone_map["sop_start"].due_date
    application_deadline = milestone_map["application_deadline"].due_date

    current_date = today
    horizon_days = 60  # rolling window
    skill_profile = TestSkillProfile.query.filter_by(
        student_id=profile.id
    ).first()

    allocation = None
    

    for i in range(horizon_days):

        block_date = current_date + timedelta(days=i)
        if skill_profile:
            total_minutes = calculate_exam_intensity(block_date, exam_deadline)
            allocation = allocate_exam_time(skill_profile, total_minutes)

        if block_date <= exam_deadline:
            if allocation:
                for skill, times in allocation.items():
                    if times["concept"] >= 10:
    
                        # 🔹 Concept Learning Block
                        concept_block = ScheduleBlock(
                            student_id=profile.id,
                            block_date=block_date,
                            block_type="concept_learning",
                            title=f"{skill.capitalize()} Concept Learning",
                            description=f"Learn concepts using roadmap & YouTube resources.",
                            duration_minutes=times["concept"],
                            priority="green"
                        )
                        db.session.add(concept_block)

                    # 🔹 Practice Block
                    practice_block = ScheduleBlock(
                        student_id=profile.id,
                        block_date=block_date,
                        block_type="exam_prep",
                        title=f"{skill.capitalize()} Practice",
                        description=f"Apply concepts with exercises and test practice.",
                        duration_minutes=times["practice"],
                        priority="green"
                    )
                    db.session.add(practice_block)

                continue

            else:
                block_type = "exam_prep"
                title = "Exam Preparation"
                description = "Focused test preparation session."
                duration = 90

        elif block_date <= sop_start:
            block_type = "document_prep"
            title = "WES / LOR Preparation"
            description = "Prepare academic documents and contact recommenders."
            duration = 60

        elif block_date <= application_deadline:
            block_type = "application_work"
            title = "SOP / Application Submission"
            description = "Work on application materials."
            duration = 75

        else:
            continue

        # Check buffer zone
        for m in milestones:
            if m.buffer_start_date <= block_date <= m.due_date:
                block_type = "buffer"
                title = f"Buffer for {m.milestone_type}"
                description = "Reserved time for contingencies."
                duration = 45

        block = ScheduleBlock(
            student_id=profile.id,
            block_date=block_date,
            block_type=block_type,
            title=title,
            description=description,
            duration_minutes=duration,
            priority="green"
        )

        db.session.add(block)

    db.session.commit()

def generate_initial_schedule(profile,target):

    today = date.today()

    # Determine intake start month
    if profile.preferred_intake == "Fall":
        intake_month = 9
    elif profile.preferred_intake == "Spring":
        intake_month = 1
    else:
        intake_month = 9

    intake_date = date(target.intake_year, intake_month, 1)

    # Application deadlines assumed 9 months before intake
    application_deadline = intake_date - timedelta(days=270)

    # Start prep 6 months before deadline
    prep_start = application_deadline - timedelta(days=180)

    current_date = max(today, prep_start)
    

    # Generate 30 days of tasks for now
    for i in range(30):
        block_date = current_date + timedelta(days=i)
        if block_date < application_deadline - timedelta(days=60):
            block_type = "exam_prep"
            title = "GRE/IELTS Practice"
            description = "Complete 1 practice set and review mistakes."
            duration = 90
        else:
            block_type = "application"
            title = "SOP Drafting"
            description = "Work on statement of purpose draft."
            duration = 60
        block = ScheduleBlock(
            student_id=profile.id,
            block_date=block_date,
            block_type=block_type,
            title=title,
            description=description,
            duration_minutes=duration,
            priority="green"
        )

        db.session.add(block)

    db.session.commit()

def rebalance_schedule(student_id):

    today = date.today()

    # Get all missed blocks
    missed_blocks = ScheduleBlock.query.filter_by(
        student_id=student_id,
        status="missed"
    ).all()

    if not missed_blocks:
        return

    # Total missed minutes
    total_missed_minutes = sum(block.duration_minutes for block in missed_blocks)
     # Only rebalance within next 10 days
    cutoff_date = today + timedelta(days=10)
    # Get all future pending blocks
    future_blocks = ScheduleBlock.query.filter(
        ScheduleBlock.student_id == student_id,
        ScheduleBlock.block_date > today,
        ScheduleBlock.block_date <= cutoff_date,
        ScheduleBlock.status == "pending",
        ScheduleBlock.block_type == missed_blocks[0].block_type
    ).all()

    if not future_blocks:
        return

    # Ensure minimum meaningful redistribution
    extra_per_day = max(10, int(total_missed_minutes / len(future_blocks)))

    for block in future_blocks:
        block.duration_minutes += extra_per_day

    # Reset missed blocks so they don't double count
    for block in missed_blocks:
        block.status = "rescheduled"

    db.session.commit()

def allocate_exam_time(skill_profile, total_minutes=90):

    gaps = calculate_skill_gap(skill_profile)
    weights = generate_dynamic_weights(gaps)

    allocation = {}

    for skill, weight in weights.items():
        total = int(total_minutes * weight)

        concept_time = int(total * 0.3)
        practice_time = total - concept_time

        allocation[skill] = {
            "concept": concept_time,
            "practice": practice_time
        }

    return allocation

def regenerate_exam_phase(student_id):

    today = date.today()

    skill_profile = TestSkillProfile.query.filter_by(
        student_id=student_id
    ).first()

    if not skill_profile:
        return

    milestone = ApplicationMilestone.query.filter_by(
        student_id=student_id,
        milestone_type="exam_deadline"
    ).first()

    if not milestone:
        return

    # Delete future exam blocks only
    ScheduleBlock.query.filter(
        ScheduleBlock.student_id == student_id,
        ScheduleBlock.block_type == "exam_prep",
        ScheduleBlock.block_date >= today
    ).delete()

    db.session.commit()

    # Recreate weighted exam blocks
    current_date = today
    milestones = ApplicationMilestone.query.filter_by(
        student_id=student_id
    ).all()
    while current_date <= milestone.due_date:

        total_minutes = calculate_exam_intensity(current_date, milestone.due_date)
        allocation = allocate_exam_time(skill_profile, total_minutes)

        for skill, times in allocation.items():
            if times["concept"] >= 10:
    
                # Concept Block
                concept_block = ScheduleBlock(
                    student_id=student_id,
                    block_date=current_date,
                    block_type="concept_learning",
                    title=f"{skill.capitalize()} Concept Learning",
                    description="Follow lesson plan & learning roadmap.",
                    duration_minutes=times["concept"],
                    priority=determine_priority(current_date, milestones)
                )
                db.session.add(concept_block)

            # Practice Block
            practice_block = ScheduleBlock(
                student_id=student_id,
                block_date=current_date,
                block_type="exam_prep",
                title=f"{skill.capitalize()} Practice",
                description="Practice questions and evaluate mistakes.",
                duration_minutes=times["practice"],
                priority=determine_priority(current_date, milestones)
            )
            db.session.add(practice_block)

        current_date += timedelta(days=1)

    db.session.commit()

def calculate_exam_intensity(current_date, exam_deadline):

    days_left = (exam_deadline - current_date).days

    if days_left > 180:
        return 60
    elif days_left > 90:
        return 90
    elif days_left > 30:
        return 120
    else:
        return 150
    
def determine_priority(block_date, milestones):

    from datetime import date

    today = date.today()

    for m in milestones:
        if m.buffer_start_date <= block_date <= m.due_date:
            return "red"

    # general urgency
    closest_deadline = min(
        [(m.due_date - block_date).days for m in milestones if m.due_date >= block_date],
        default=999
    )

    if closest_deadline < 30:
        return "red"
    elif closest_deadline < 90:
        return "yellow"
    else:
        return "green"