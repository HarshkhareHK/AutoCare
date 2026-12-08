export type VehicleSegment = "Hatchback" | "Sedan" | "SUV" | "EV / Hybrid";
export type FuelType = "Petrol" | "Diesel" | "EV" | "Hybrid";

export type JobStage =
  | "Scheduled / Expected"
  | "Check-In & Walkaround"
  | "Inspection & Estimate"
  | "Customer Approval Pending"
  | "Work In Progress"
  | "Quality Check (QC)"
  | "Ready for Delivery / Invoiced";

export const JOB_STAGES: JobStage[] = [
  "Scheduled / Expected",
  "Check-In & Walkaround",
  "Inspection & Estimate",
  "Customer Approval Pending",
  "Work In Progress",
  "Quality Check (QC)",
  "Ready for Delivery / Invoiced",
];

export type StaffRole = "owner" | "advisor" | "technician";

export interface Customer {
  id: string;
  full_name: string;
  phone: string;
  email: string | null;
  address: string | null;
  notes: string | null;
  created_at: string;
}

export interface Vehicle {
  id: string;
  customer_id: string;
  reg_number: string;
  make: string;
  model: string;
  year: number;
  fuel_type: FuelType;
  segment: VehicleSegment;
  last_odometer: number;
  next_service_due_date: string | null;
}

export interface ServiceCatalogItem {
  id: string;
  name: string;
  category: string;
  description: string;
  base_price: number;
  estimated_minutes: number;
  interval_km: number;
}

export interface Booking {
  id: string;
  booking_code: string;
  customer_id: string;
  vehicle_id: string;
  slot_date: string;
  slot_time: string;
  bay_number: number;
  pickup_type: "pickup" | "dropoff";
  selected_services: string[];
  status: "pending" | "confirmed" | "in_progress" | "completed" | "cancelled";
  source: "website" | "chatbot" | "walk_in";
  created_at: string;
}

export interface InspectionCheckItem {
  id: string;
  label: string;
  status: "green" | "amber" | "red";
  note: string;
}

export interface JobLineItem {
  id: string;
  title: string;
  type: "part" | "labor" | "package";
  quantity: number;
  unit_price: number;
  gst_percent: number;
  approved: boolean | null; // null = pending customer decision
  recommended?: boolean;
}

export interface JobCard {
  id: string;
  job_number: string;
  booking_id: string | null;
  vehicle_id: string;
  customer_id: string;
  stage: JobStage;
  assigned_technician: string | null;
  bay_number: number | null;
  odometer_in: number;
  fuel_level: string;
  customer_complaints: string;
  walkaround_notes: string;
  inspection_checklist: InspectionCheckItem[];
  line_items: JobLineItem[];
  approval_status: "pending" | "approved" | "partial" | "declined";
  total_amount: number;
  payment_status: "unpaid" | "paid";
  payment_mode: "UPI" | "Card" | "Cash" | null;
  promised_delivery_at: string;
  created_at: string;
  // Joined convenience fields
  customer?: Customer;
  vehicle?: Vehicle;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
  actionType?: "booking_created" | "status_lookup" | "escalated" | "estimate";
}

export interface ChatSession {
  id: string;
  customer_phone: string | null;
  vehicle_reg: string | null;
  messages: ChatMessage[];
  escalated_to_human: boolean;
  created_at: string;
}

export interface WorkshopBayConfig {
  bayNumber: number;
  name: string;
  type: "General Service" | "Alignment & AC" | "Detailing";
}

export const WORKSHOP_BAYS: WorkshopBayConfig[] = [
  { bayNumber: 1, name: "Bay 1 — General Lift", type: "General Service" },
  { bayNumber: 2, name: "Bay 2 — General Lift", type: "General Service" },
  { bayNumber: 3, name: "Bay 3 — General Lift", type: "General Service" },
  { bayNumber: 4, name: "Bay 4 — General Lift", type: "General Service" },
  { bayNumber: 5, name: "Bay 5 — Laser Alignment & AC", type: "Alignment & AC" },
  { bayNumber: 6, name: "Bay 6 — Detailing & Ceramic", type: "Detailing" },
];

export const OPERATING_SLOTS = [
  "09:00 AM",
  "10:30 AM",
  "12:00 PM",
  "02:00 PM",
  "03:30 PM",
  "05:00 PM",
];
