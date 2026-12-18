# UPGRADE_PLAN.md — Clinic_Project_complete (WellCare)

**Reviewed by:** PM (Claude) · **Executor:** Google Antigravity
**Read first:** `../UI_UPGRADE_DIRECTIVE.md` · `../PROJECT_RULES.md`

---

## 0. Architecture Review (verified)

| Layer | What exists | Verdict |
|---|---|---|
| Desktop app | CustomTkinter package `src/wellcare/`: `app.py`, `__main__.py`, `frames/{dashboard, home, login, patient_entry, appointments, billing, doctors, medical_records, search, about}`, `ui/{theme, widgets, animations}`, `utils/{async_tasks, auth, backup, exporter, fhir_adapter, image_loader, pdf, validators}`, `database.py`, `models.py`, `cache.py`, `config.py`, `api.py`, `logger.py`; `main.py` legacy entry | Good modular desktop architecture; FHIR R4 adapter is a differentiator |
| Web API | `src/wellcare/api.py` FastAPI (v2.0.0): `/api/health, auth/login, dashboard, patients (GET/POST), doctors, appointments (GET/POST), billing` | Functional REST bridge |
| Web UI | `frontend/` Vite + React 18 + TS + lucide-react, 5 files (`App.tsx`, `api.ts`, `types.ts`, `theme.css`, `main.tsx`), tabs dashboard/patients/appointments/doctors/billing, light/dark via `data-theme` | Thin but real; check if build passes |
| Data | SQLite `clinic.db`, bcrypt auth, async worker threads, backups | OK |
| Tests | 21 test files (180 tests) incl. frames, auth, backup, fhir, web_api | Strong |
| UI debt | Desktop: hardcoded colors may bypass `Theme`; React: verify no gradient/slop, complete states | Moderate |

---

## Phase 1 — React Frontend Completion (P1, current)
- Verify `npm run build` in `frontend/`; fix TS errors.
- Ensure token-based `theme.css` (no gradients, 5-step ramp, one accent), loading/empty/error states per tab, table density with `tabular-nums`.
- Auth: login form calling `/api/auth/login` if token flow exists; otherwise document read-only demo mode in README.
- **Accept:** build output + screenshots light/dark of each tab.

## Phase 2 — Desktop Theme Consistency
- Audit hardcoded hex in `frames/*` → use `Theme` tokens only.
- Single primary action per screen; 8px spacing grid; table row height 36.
- Disable `animations.py` under reduced-motion / make optional.
- **Accept:** pytest (180) pass; screenshots of dashboard, appointments, billing.

## Phase 3 — API & Security Review
- Check `api.py` CORS + auth on write endpoints; document in README.
- **Accept:** tests + curl evidence.

## Phase 4 — Docs
- README: clarify `python -m src.wellcare` vs `main.py`, React frontend status, FHIR adapter usage.
- **Accept:** README updated.
