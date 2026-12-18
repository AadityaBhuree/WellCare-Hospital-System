import { FormEvent, useCallback, useEffect, useState } from "react";
import { Activity, Calendar, CreditCard, FileJson, LogIn, LogOut, Moon, Plus, Stethoscope, Sun, Users } from "lucide-react";
import { wellcareApi } from "./api";
import type { AppointmentItem, BillItem, DashboardPayload, Doctor, Patient } from "./types";

type Tab = "dashboard" | "patients" | "appointments" | "doctors" | "billing";

export default function App() {
  const [tab, setTab] = useState<Tab>("dashboard");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [user, setUser] = useState<{ uid: string; role: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [bills, setBills] = useState<BillItem[]>([]);
  const [query, setQuery] = useState("");
  const [fhirJson, setFhirJson] = useState<string | null>(null);

  const [showLogin, setShowLogin] = useState(false);
  const [loginUid, setLoginUid] = useState("admin");
  const [loginPwd, setLoginPwd] = useState("");

  const [showNewPatient, setShowNewPatient] = useState(false);
  const [pFirst, setPFirst] = useState("");
  const [pLast, setPLast] = useState("");
  const [pAge, setPAge] = useState("30");
  const [pGender, setPGender] = useState("Male");
  const [pBlood, setPBlood] = useState("O+");
  const [pMobile, setPMobile] = useState("");

  const [showNewAppt, setShowNewAppt] = useState(false);
  const [aPatientId, setAPatientId] = useState("1");
  const [aDoctor, setADoctor] = useState("");
  const [aDept, setADept] = useState("General Medicine");
  const [aDate, setADate] = useState(new Date().toISOString().slice(0, 10));
  const [aSlot, setASlot] = useState("09:00-09:30");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const loadTabData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (tab === "dashboard") {
        setDashboard(await wellcareApi.getDashboard());
      } else if (tab === "patients") {
        setPatients(await wellcareApi.getPatients(query));
      } else if (tab === "doctors") {
        setDoctors(await wellcareApi.getDoctors());
      } else if (tab === "appointments") {
        setAppointments(await wellcareApi.getAppointments());
      } else if (tab === "billing") {
        const res = await wellcareApi.getBilling();
        setBills(res.bills);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load data");
    } finally {
      setLoading(false);
    }
  }, [tab, query]);

  useEffect(() => {
    void loadTabData();
  }, [loadTabData]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await wellcareApi.login(loginUid, loginPwd);
      setUser(res);
      setShowLogin(false);
      setLoginPwd("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    }
  };

  const handleCreatePatient = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await wellcareApi.createPatient({
        first_name: pFirst,
        last_name: pLast,
        age: Number(pAge) || 0,
        gender: pGender,
        blood_group: pBlood,
        mobile: pMobile,
      });
      setShowNewPatient(false);
      setPFirst("");
      setPLast("");
      setPMobile("");
      await loadTabData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to register patient");
    }
  };

  const handleCreateAppointment = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await wellcareApi.createAppointment({
        patient_id: Number(aPatientId) || 1,
        doctor_name: aDoctor,
        department: aDept,
        date: aDate,
        time_slot: aSlot,
      });
      setShowNewAppt(false);
      setADoctor("");
      await loadTabData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to schedule appointment");
    }
  };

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
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            {user ? (
              <button type="button" className="btn" onClick={() => setUser(null)}>
                <LogOut size={14} /> {user.uid} ({user.role})
              </button>
            ) : (
              <button type="button" className="btn" onClick={() => setShowLogin(true)}>
                <LogIn size={14} /> Sign In
              </button>
            )}
            <button
              type="button"
              className="btn"
              onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
              aria-label="Toggle Light or Dark Theme"
            >
              {theme === "light" ? <Moon size={14} /> : <Sun size={14} />}{" "}
              {theme === "light" ? "Dark Mode" : "Light Mode"}
            </button>
          </div>
        </header>

        {error && (
          <div className="card" role="alert" style={{ marginBottom: 16, borderColor: "var(--status-danger)" }}>
            {error}
          </div>
        )}

        {loading && <div className="loading-bar" aria-live="polite">Loading clinical records…</div>}

        {!loading && tab === "dashboard" && (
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

        {!loading && tab === "patients" && (
          <>
            <div style={{ marginBottom: 16, display: "flex", gap: 10, justifyContent: "space-between", flexWrap: "wrap" }}>
              <input
                className="input"
                placeholder="Search patients by name or phone..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search patients"
              />
              <button type="button" className="btn btn-primary" onClick={() => setShowNewPatient(true)}>
                <Plus size={14} /> Register Patient
              </button>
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

        {!loading && tab === "appointments" && (
          <>
            <div style={{ marginBottom: 16, display: "flex", justifyContent: "flex-end" }}>
              <button type="button" className="btn btn-primary" onClick={() => setShowNewAppt(true)}>
                <Plus size={14} /> Schedule Appointment
              </button>
            </div>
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
          </>
        )}

        {!loading && tab === "doctors" && (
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

        {!loading && tab === "billing" && (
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

      {showLogin && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Sign In">
          <form className="modal-card" onSubmit={handleLogin}>
            <h3>Staff Sign In</h3>
            <input className="input" placeholder="User ID (e.g. admin)" value={loginUid} onChange={(e) => setLoginUid(e.target.value)} required />
            <input className="input" type="password" placeholder="Password" value={loginPwd} onChange={(e) => setLoginPwd(e.target.value)} required />
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button type="button" className="btn" onClick={() => setShowLogin(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Sign In</button>
            </div>
          </form>
        </div>
      )}

      {showNewPatient && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Register Patient">
          <form className="modal-card" onSubmit={handleCreatePatient}>
            <h3>Register Patient</h3>
            <div className="form-grid">
              <input className="input" placeholder="First Name" value={pFirst} onChange={(e) => setPFirst(e.target.value)} required />
              <input className="input" placeholder="Last Name" value={pLast} onChange={(e) => setPLast(e.target.value)} required />
              <input className="input" type="number" placeholder="Age" value={pAge} onChange={(e) => setPAge(e.target.value)} required />
              <select className="input" value={pGender} onChange={(e) => setPGender(e.target.value)}>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
              <input className="input" placeholder="Blood Group" value={pBlood} onChange={(e) => setPBlood(e.target.value)} />
              <input className="input" placeholder="Mobile" value={pMobile} onChange={(e) => setPMobile(e.target.value)} required />
            </div>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button type="button" className="btn" onClick={() => setShowNewPatient(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save Patient</button>
            </div>
          </form>
        </div>
      )}

      {showNewAppt && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Schedule Appointment">
          <form className="modal-card" onSubmit={handleCreateAppointment}>
            <h3>Schedule Appointment</h3>
            <input className="input" type="number" placeholder="Patient ID" value={aPatientId} onChange={(e) => setAPatientId(e.target.value)} required />
            <input className="input" placeholder="Doctor Name" value={aDoctor} onChange={(e) => setADoctor(e.target.value)} required />
            <input className="input" placeholder="Department" value={aDept} onChange={(e) => setADept(e.target.value)} required />
            <div className="form-grid">
              <input className="input" type="date" value={aDate} onChange={(e) => setADate(e.target.value)} required />
              <input className="input" placeholder="Time Slot (09:00-09:30)" value={aSlot} onChange={(e) => setASlot(e.target.value)} required />
            </div>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button type="button" className="btn" onClick={() => setShowNewAppt(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Schedule</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
