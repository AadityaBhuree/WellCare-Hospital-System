export interface Patient {
  id: number;
  first_name: string;
  last_name: string;
  age: number;
  gender: string;
  blood_group: string;
  mobile: string;
  symptoms?: string;
}

export interface Doctor {
  id: number;
  name: string;
  specialization: string;
  phone: string;
  email: string;
  available_days: string;
  consultation_fee: number;
  is_active: boolean;
}

export interface AppointmentItem {
  id: number;
  patient_id: number;
  patient_name: string;
  doctor_name: string;
  department: string;
  date: string;
  time_slot: string;
  status: string;
  notes?: string;
}

export interface BillItem {
  id: number;
  patient_id: number;
  patient_name: string;
  total_amount: number;
  payment_status: string;
  created_at: string;
}

export interface DashboardPayload {
  stats: {
    total_patients?: number;
    total_appointments?: number;
    active_doctors?: number;
    [key: string]: unknown;
  };
  billing: {
    total_revenue?: number;
    pending_amount?: number;
    [key: string]: unknown;
  };
}
