"""Tests for the WellCare FastAPI web bridge and security hardening."""

from fastapi.testclient import TestClient
from src.wellcare.api import app

client = TestClient(app)


def test_web_api_health_and_security_headers():
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["status"] == "healthy"
    assert res.headers.get("x-content-type-options") == "nosniff"
    assert res.headers.get("x-frame-options") == "DENY"


def test_web_api_dashboard_and_lists():
    assert client.get("/api/dashboard").status_code == 200
    assert client.get("/api/patients").status_code == 200
    assert client.get("/api/doctors").status_code == 200
    assert client.get("/api/appointments").status_code == 200
    assert client.get("/api/billing").status_code == 200


def test_web_api_write_requires_api_key_when_configured(monkeypatch):
    monkeypatch.setenv("WELLCARE_API_KEY", "test-secret-key-2026")
    payload = {
        "first_name": "Test",
        "last_name": "Patient",
        "age": 30,
        "gender": "Male",
        "mobile": "9999999999",
    }
    res_missing = client.post("/api/patients", json=payload)
    assert res_missing.status_code == 401

    res_wrong = client.post("/api/patients", json=payload, headers={"X-API-Key": "wrong"})
    assert res_wrong.status_code == 401
