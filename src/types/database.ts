export type BookingStatus =
  | "pending"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled";

export type JobCardStatus =
  | "open"
  | "inspection"
  | "awaiting_parts"
  | "in_repair"
  | "quality_check"
  | "ready_for_delivery"
  | "closed";

export interface Customer {
  id: string;
  full_name: string;
  email: string | null;
  phone: string;
  address: string | null;
  notes: string | null;
  created_at: string;
}

export interface Vehicle {
  id: string;
  customer_id: string;
  make: string;
  model: string;
  year: number;
  registration_number: string;
  vin: string | null;
  fuel_type: string | null;
  created_at: string;
}

export interface ServiceBooking {
  id: string;
  customer_id: string;
  vehicle_id: string;
  service_type: string;
  slot_date: string;
  slot_time: string;
  status: BookingStatus;
  notes: string | null;
  created_at: string;
}

export interface JobCard {
  id: string;
  booking_id: string | null;
  customer_id: string;
  vehicle_id: string;
  job_number: string;
  odometer_km: number | null;
  reported_issues: string;
  assigned_technician: string | null;
  estimated_cost: number | null;
  final_cost: number | null;
  status: JobCardStatus;
  created_at: string;
  updated_at: string;
}

