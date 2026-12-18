import type { AppointmentItem, BillItem, DashboardPayload, Doctor, Patient } from "./types";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "Request failed");
  }
  return res.json() as Promise<T>;
}

export const wellcareApi = {
  getDashboard: () => request<DashboardPayload>("/api/dashboard"),
  getPatients: (q = "") => request<Patient[]>(`/api/patients${q ? `?q=${encodeURIComponent(q)}` : ""}`),
  createPatient: (payload: Omit<Patient, "id">) =>
    request<{ status: string }>("/api/patients", { method: "POST", body: JSON.stringify(payload) }),
  getDoctors: () => request<Doctor[]>("/api/doctors"),
  getAppointments: () => request<AppointmentItem[]>("/api/appointments"),
  getBilling: () => request<{ bills: BillItem[]; stats: DashboardPayload["billing"] }>("/api/billing"),
  getPatientFhir: (id: number) => request<Record<string, unknown>>(`/api/fhir/patient/${id}`),
};
