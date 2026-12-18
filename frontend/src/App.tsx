import { useEffect, useState } from "react";
import { Activity, Calendar, CreditCard, FileJson, Moon, Stethoscope, Sun, Users } from "lucide-react";
import { wellcareApi } from "./api";
import type { AppointmentItem, BillItem, DashboardPayload, Doctor, Patient } from "./types";

type Tab = "dashboard" | "patients" | "appointments" | "doctors" | "billing";

export default function App() {
  const [tab, setTab] = useState<Tab>("dashboard");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [bills, setBills] = useState<BillItem[]>([]);
  const [query, setQuery] = useState("");
  const [fhirJson, setFhirJson] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    setError(null);
    if (tab === "dashboard") {
      wellcareApi.getDashboard().then(setDashboard).catch((e) => setError(e.message));
    } else if (tab === "patients") {
      wellcareApi.getPatients(query).then(setPatients).catch((e) => setError(e.message));
    } else if (tab === "doctors") {
      wellcareApi.getDoctors().then(setDoctors).catch((e) => setError(e.message));
    } else if (tab === "appointments") {
      wellcareApi.getAppointments().then(setAppointments).catch((e) => setError(e.message));
    } else if (tab === "billing") {
      wellcareApi.getBilling().then((res) => setBills(res.bills)).catch((e) => setError(e.message));
    }
  }, [tab, query]);

  const handleViewFhir = async (patientId: number) => {
    try {
      const bundle = await wellcareApi.getPatientFhir(patientId);
      setFhirJson(JSON.stringify(bundle, null, 2));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load FHIR bundle");
    }
  };

  return (
    <div className="layout">
      <aside className="sidebar" aria-label="Primary Navigation">
        <div className="brand-title">WellCare Clinical</div>
        <button className={`nav-btn ${tab === "dashboard" ? "active" : ""}`} onClick={() => setTab("dashboard")}>
          <Activity size={16} /> Dashboard
        </button>
        <button className={`nav-btn ${tab === "patients" ? "active" : ""}`} onClick={() => setTab("patients")}>
          <Users size={16} /> Patients
        </button>
        <button className={`nav-btn ${tab === "appointments" ? "active" : ""}`} onClick={() => setTab("appointments")}>
          <Calendar size={16} /> Appointments
        </button>
        <button className={`nav-btn ${tab === "doctors" ? "active" : ""}`} onClick={() => setTab("doctors")}>
          <Stethoscope size={16} /> Doctors
        </button>
        <button className={`nav-btn ${tab === "billing" ? "active" : ""}`} onClick={() => setTab("billing")}>
          <CreditCard size={16} /> Billing
        </button>
      </aside>

      <main className="main-area">
        <header className="top-bar">
          <div>
            <h1>
              {tab === "dashboard" && "Clinical Overview"}
              {tab === "patients" && "Patient Registry"}
              {tab === "appointments" && "Appointment Schedule"}
              {tab === "doctors" && "Medical Directory"}
              {tab === "billing" && "Billing & Invoices"}
            </h1>
          </div>
          <button
            type="button"
            className="btn"
            onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
            aria-label="Toggle Light or Dark Theme"
          >
            {theme === "light" ? <Moon size={14} /> : <Sun size={14} />}{" "}
            {theme === "light" ? "Dark Mode" : "Light Mode"}
          </button>
        </header>

        {error && (
          <div className="card" style={{ marginBottom: 16, borderColor: "var(--status-danger)" }}>
            {error}
          </div>
        )}

        {tab === "dashboard" && (
          <>
            <div className="kpi-grid">
              <div className="card">
                <div className="kpi-label">Registered Patients</div>
                <div className="kpi-value">{String(dashboard?.stats?.total_patients ?? 0)}</div>
              </div>
              <div className="card">
                <div className="kpi-label">Total Appointments</div>
                <div className="kpi-value">{String(dashboard?.stats?.total_appointments ?? 0)}</div>
              </div>
              <div className="card">
                <div className="kpi-label">Active Doctors</div>
                <div className="kpi-value">{String(dashboard?.stats?.active_doctors ?? 0)}</div>
              </div>
              <div className="card">
                <div className="kpi-label">Collected Revenue</div>
                <div className="kpi-value">₹{String(dashboard?.billing?.total_revenue ?? 0)}</div>
              </div>
            </div>
            <div className="card">
              <h3>HL7 FHIR R4 Interoperability Ready</h3>
              <p style={{ color: "var(--text-secondary)", marginBottom: 0 }}>
                Select any patient in the Patients tab to inspect or export their live FHIR R4 transaction bundle.
              </p>
            </div>
          </>
        )}

        {tab === "patients" && (
          <>
            <div style={{ marginBottom: 16, display: "flex", gap: 10 }}>
              <input
                className="input"
                placeholder="Search patients by name or phone..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search patients"
              />
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Patient</th>
                    <th>Age / Gender</th>
                    <th>Blood</th>
                    <th>Mobile</th>
                    <th>FHIR R4</th>
                  </tr>
                </thead>
                <tbody>
                  {patients.map((p) => (
                    <tr key={p.id}>
                      <td>#{p.id}</td>
                      <td>{p.first_name} {p.last_name}</td>
                      <td>{p.age} / {p.gender}</td>
                      <td><span className="badge">{p.blood_group || "N/A"}</span></td>
                      <td>{p.mobile}</td>
                      <td>
                        <button className="btn" onClick={() => handleViewFhir(p.id)}>
                          <FileJson size={13} /> Export
                        </button>
                      </td>
                    </tr>
                  ))}
                  {patients.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ color: "var(--text-secondary)" }}>No patients found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {fhirJson && (
              <div className="card" style={{ marginTop: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <strong>FHIR R4 Bundle</strong>
                  <button className="btn" onClick={() => setFhirJson(null)}>Close</button>
                </div>
                <pre style={{ overflowX: "auto", fontSize: "0.75rem", margin: 0 }}>{fhirJson}</pre>
              </div>
            )}
          </>
        )}

        {tab === "appointments" && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Department</th>
                  <th>Date &amp; Slot</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((a) => (
                  <tr key={a.id}>
                    <td>#{a.id}</td>
                    <td>{a.patient_name}</td>
                    <td>{a.doctor_name}</td>
                    <td>{a.department}</td>
                    <td>{a.date} · {a.time_slot}</td>
                    <td><span className="badge">{a.status}</span></td>
                  </tr>
                ))}
                {appointments.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ color: "var(--text-secondary)" }}>No appointments scheduled.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab === "doctors" && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Doctor</th>
                  <th>Specialization</th>
                  <th>Available Days</th>
                  <th>Fee</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map((d) => (
                  <tr key={d.id}>
                    <td>{d.name}</td>
                    <td>{d.specialization}</td>
                    <td>{d.available_days}</td>
                    <td>₹{d.consultation_fee}</td>
                    <td><span className="badge">{d.is_active ? "Active" : "Inactive"}</span></td>
                  </tr>
                ))}
                {doctors.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ color: "var(--text-secondary)" }}>No doctors found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab === "billing" && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Patient</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {bills.map((b) => (
                  <tr key={b.id}>
                    <td>INV-{b.id}</td>
                    <td>{b.patient_name}</td>
                    <td>₹{b.total_amount}</td>
                    <td><span className="badge">{b.payment_status}</span></td>
                    <td>{b.created_at}</td>
                  </tr>
                ))}
                {bills.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ color: "var(--text-secondary)" }}>No invoices recorded.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
