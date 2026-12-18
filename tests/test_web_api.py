"""Tests for the WellCare FastAPI web bridge."""

from fastapi.testclient import TestClient
from src.wellcare.api import app

client = TestClient(app)


def test_web_api_health():
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["status"] == "healthy"


def test_web_api_dashboard_and_lists():
    assert client.get("/api/dashboard").status_code == 200
    assert client.get("/api/patients").status_code == 200
    assert client.get("/api/doctors").status_code == 200
    assert client.get("/api/appointments").status_code == 200
    assert client.get("/api/billing").status_code == 200
