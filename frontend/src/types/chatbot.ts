export interface ChatContext {
  active_doctor_name?: string;
  active_doctor_department?: string;
  last_discussed_doctor?: string;
  current_booking_intent?: boolean;
  booking_step?:
    | 'idle'
    | 'confirm_doctor'
    | 'collect_details'
    | 'confirm_summary'
    | 'confirmed';
  selected_chamber_date?: string;
  selected_chamber_time?: string;
  patient_name?: string;
  patient_age?: string;
  patient_phone?: string;
  booking_status?: string;
  human_handover?: boolean;
  last_booking_fingerprint?: string;
}
