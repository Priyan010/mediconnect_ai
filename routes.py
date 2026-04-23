from fastapi import APIRouter
from database import SessionLocal
from models import Interaction
from agent.agent import graph

router = APIRouter()


@router.post("/add-interaction")
def add_interaction(doctor_name: str, notes: str):
    db = SessionLocal()

    new_data = Interaction(
        doctor_name=doctor_name,
        notes=notes
    )

    db.add(new_data)
    db.commit()
    db.close()

    return {"message": "Interaction Saved"}


@router.post("/chat")
def chat(input_text: str):
    db = SessionLocal()

    try:
        result = graph.invoke({"input": input_text})
    except:
        result = {}

    doctor_name = result.get("doctor_name")
    notes = result.get("notes")

    if not doctor_name:
        words = input_text.split()
        doctor_name = " ".join(words[:3]) if len(words) >= 3 else "Unknown"

    if not notes:
        notes = input_text

    new_data = Interaction(
        doctor_name=doctor_name,
        notes=notes
    )

    db.add(new_data)
    db.commit()
    db.close()

    return {
        "doctor_name": doctor_name,
        "notes": notes
    }


@router.get("/get-all")
def get_all():
    db = SessionLocal()
    data = db.query(Interaction).all()
    db.close()

    return [
        {
            "id": i.id,
            "doctor_name": i.doctor_name,
            "notes": i.notes
        } for i in data
    ]


@router.delete("/delete/{id}")
def delete(id: int):
    db = SessionLocal()
    item = db.query(Interaction).filter(Interaction.id == id).first()

    if not item:
        db.close()
        return {"error": "Not found"}

    db.delete(item)
    db.commit()
    db.close()

    return {"message": "Deleted successfully"}


@router.put("/update/{id}")
def update(id: int, doctor_name: str = "", notes: str = ""):
    db = SessionLocal()
    item = db.query(Interaction).filter(Interaction.id == id).first()

    if not item:
        db.close()
        return {"error": "Not found"}

    if doctor_name.strip():
        item.doctor_name = doctor_name

    if notes.strip():
        item.notes = notes

    db.commit()
    db.close()

    return {"message": "Updated successfully"}


@router.get("/summary")
def summary():
    db = SessionLocal()
    data = db.query(Interaction).all()

    text = " ".join([i.notes for i in data])
    count = len(data)

    db.close()

    return {
        "summary": f"Total interactions: {count}. Notes summary: {text[:150]}"
    }


@router.get("/search")
def search(q: str):
    db = SessionLocal()
    data = db.query(Interaction).all()

    result = [
        {
            "id": i.id,
            "doctor_name": i.doctor_name,
            "notes": i.notes
        }
        for i in data if q.lower() in i.doctor_name.lower() or q.lower() in i.notes.lower()
    ]

    db.close()
    return result


@router.get("/classify")
def classify():
    db = SessionLocal()
    data = db.query(Interaction).all()

    result = []

    for i in data:
        note = i.notes.lower()

        if "test" in note:
            tag = "Test"
        elif "emergency" in note:
            tag = "Emergency"
        elif "follow" in note:
            tag = "Follow-up"
        else:
            tag = "General"

        result.append({
            "doctor": i.doctor_name,
            "notes": i.notes,
            "tag": tag
        })

    db.close()
    return result


@router.get("/insights")
def insights():
    db = SessionLocal()
    data = db.query(Interaction).all()

    total = len(data)
    doctors = list(set([i.doctor_name for i in data]))

    db.close()

    return {
        "total_interactions": total,
        "unique_doctors": doctors
    }


@router.get("/suggestion")
def suggestion():
    return {
        "suggestion": "Follow-up with patient or schedule next appointment"
    }