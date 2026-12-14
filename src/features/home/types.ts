export interface Doctor {
  doctor_id: string;
  register_id: string;
  doctors_name: string;
  degrees: string;
  working_hospital: string;
  is_available?: boolean;
  available_until?: string | null;
}

export interface QueueStatus {
  has_appointment: boolean;
  appointment?: {
    id: number;
    my_token: string;
    my_token_number: number;
    doctor_name: string;
    doctor_id: string;
    hospital_name: string;
    appointment_date: string;
    session_start_time: string;
    current_serving_token: string;
    patients_ahead: number;
    estimated_wait_minutes: number;
    status: string;
    estimated_time: string;
  };
}

export interface Availability {
  checked: boolean;
  doctorId?: string;
  date?: string;
  available: boolean;
  doctor_name?: string;
  start_time?: string;
  end_time?: string;
  next_token?: string;
  message?: string;
}
