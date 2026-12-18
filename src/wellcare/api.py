"""FastAPI REST API bridge for WellCare Hospital Management System."""

from typing import Any
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from src.wellcare.database import Database
from src.wellcare.models import Appointment
from src.wellcare.utils.auth import authenticate_user
from src.wellcare.utils.fhir_adapter import FHIRAdapter

app = FastAPI(title="WellCare Hospital System API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class LoginRequest(BaseModel):
    uid: str
    password: str


class PatientCreate(BaseModel):
    first_name: str
    last_name: str
    age: int
    gender: str
    blood_group: str = "O+"
    weight: float = 70.0
    mobile: str
    email: str = ""
    address: str = ""
    pincode: str = ""
    symptoms: str = ""


class AppointmentCreate(BaseModel):
    patient_id: int
    doctor_name: str
    department: str
    date: str
    time_slot: str
    notes: str = ""


@app.get("/api/health")
def health_check() -> dict[str, str]:
    return {"status": "healthy", "service": "wellcare-api"}


@app.post("/api/auth/login")
def login(payload: LoginRequest) -> dict[str, str]:
    role = authenticate_user(payload.uid, payload.password)
    if not role:
        raise HTTPException(status_code=401, detail="Invalid credentials or rate limited")
    return {"uid": payload.uid, "role": role}


@app.get("/api/dashboard")
def get_dashboard() -> dict[str, Any]:
    with Database() as db:
        stats = db.get_dashboard_stats()
        billing = db.get_billing_stats()
        return {"stats": stats, "billing": billing}


@app.get("/api/patients")
def list_patients(q: str = "") -> list[dict[str, Any]]:
    with Database() as db:
        if q.strip():
            rows = db.search_patient(q.strip())
            return [
                {
                    "id": r[0],
                    "first_name": r[1],
                    "last_name": r[2],
                    "age": r[3],
                    "gender": r[4],
                    "blood_group": r[5],
                    "mobile": r[6],
                    "symptoms": r[7] if len(r) > 7 else "",
                }
                for r in rows
            ]
        return [p.to_dict() for p in db.get_all_patients()]


@app.post("/api/patients", status_code=201)
def create_patient(payload: PatientCreate) -> dict[str, str]:
    with Database() as db:
        ok = db.add_patient(
            (
                payload.first_name,
                payload.last_name,
                str(payload.age),
                payload.gender,
                payload.blood_group,
                str(payload.weight),
                payload.mobile,
                payload.email,
                payload.address,
                payload.pincode,
                payload.symptoms,
            )
        )
        if not ok:
            raise HTTPException(status_code=400, detail="Failed to register patient")
        return {"status": "created"}


@app.get("/api/doctors")
def list_doctors() -> list[dict[str, Any]]:
    with Database() as db:
        rows = db.get_all_doctors(active_only=False)
        return [
            {
                "id": r[0],
                "name": r[1],
                "specialization": r[2],
                "phone": r[3],
                "email": r[4],
                "available_days": r[5],
                "consultation_fee": r[6],
                "is_active": bool(r[7]),
            }
            for r in rows
        ]


@app.get("/api/appointments")
def list_appointments(date: str = "") -> list[dict[str, Any]]:
    with Database() as db:
        rows = db.get_appointments(date_filter=date)
        return [
            {
                "id": r[0],
                "patient_id": r[1],
                "patient_name": r[2],
                "doctor_name": r[3],
                "department": r[4],
                "date": r[5],
                "time_slot": r[6],
                "status": r[7],
                "notes": r[8] if len(r) > 8 else "",
            }
            for r in rows
        ]


@app.post("/api/appointments", status_code=201)
def create_appointment(payload: AppointmentCreate) -> dict[str, str]:
    with Database() as db:
        if db.check_appointment_conflict(payload.doctor_name, payload.date, payload.time_slot):
            raise HTTPException(status_code=409, detail="Doctor already booked for this time slot")
        appt = Appointment(
            patient_id=payload.patient_id,
            doctor_name=payload.doctor_name,
            department=payload.department,
            date=payload.date,
            time_slot=payload.time_slot,
            notes=payload.notes,
        )
        if not db.add_appointment(appt):
            raise HTTPException(status_code=400, detail="Failed to schedule appointment")
        return {"status": "scheduled"}


@app.get("/api/billing")
def list_bills() -> dict[str, Any]:
    with Database() as db:
        rows = db.get_bills()
        bills = [
            {
                "id": r[0],
                "patient_id": r[1],
                "patient_name": r[2],
                "total_amount": r[3],
                "payment_status": r[4],
                "created_at": str(r[5]),
            }
            for r in rows
        ]
        return {"bills": bills, "stats": db.get_billing_stats()}


@app.get("/api/fhir/patient/{patient_id}")
def get_patient_fhir(patient_id: int) -> dict[str, Any]:
    with Database() as db:
        bundle = FHIRAdapter.export_patient_to_fhir(patient_id, db=db)
        if not bundle:
            raise HTTPException(status_code=404, detail="Patient not found")
        return bundle
