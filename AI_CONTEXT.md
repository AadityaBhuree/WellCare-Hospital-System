# AI_CONTEXT — WellCare Hospital System
- **Stack:** Desktop: CustomTkinter + SQLite + FPDF2 + bcrypt + HL7 FHIR R4 (`src/wellcare/`). Web: FastAPI (`src/wellcare/api.py`) + React 18/TS/Vite (`frontend/`).
- **Run Backend:** `.\.venv\Scripts\python.exe -m uvicorn src.wellcare.api:app --port 8001 --reload`
- **Run Web UI:** `cd frontend && npm run dev` (uses `@rollup/wasm-node` for Windows WDAC compatibility).
- **Run Desktop:** `.\.venv\Scripts\python.exe -m src.wellcare` (legacy: `main.py`).
- **Test/Build:** `.\.venv\Scripts\python.exe -m pytest -q` (183 pass) | `cd frontend && npm run build`.
- **Env:** `WELLCARE_ALLOWED_ORIGINS`, `WELLCARE_API_KEY` (enforced on write routes when set), `WELLCARE_REDUCED_MOTION`.
- **API:** `/api/{health,auth/login,dashboard,patients,doctors,appointments,billing,fhir/patient/{id}}`.
- **Interop:** Use `FHIRAdapter.export_patient_to_fhir(patient_id, db=db)`.
