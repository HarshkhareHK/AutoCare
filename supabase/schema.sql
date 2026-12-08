-- AUTOCare Single-Vendor Car Service Centre Schema (Supabase / PostgreSQL)
-- Run this in your Supabase SQL Editor to create all tables and seed sample data.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Customers
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  address TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Vehicles
CREATE TABLE IF NOT EXISTS vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  reg_number TEXT NOT NULL UNIQUE,
  make TEXT NOT NULL,
  model TEXT NOT NULL,
  year INTEGER NOT NULL,
  fuel_type TEXT NOT NULL CHECK (fuel_type IN ('Petrol', 'Diesel', 'EV', 'Hybrid')),
  segment TEXT NOT NULL CHECK (segment IN ('Hatchback', 'Sedan', 'SUV', 'EV / Hybrid')),
  last_odometer INTEGER NOT NULL DEFAULT 0,
  next_service_due_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Services Catalog
CREATE TABLE IF NOT EXISTS services_catalog (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  base_price INTEGER NOT NULL,
  estimated_minutes INTEGER NOT NULL,
  interval_km INTEGER NOT NULL DEFAULT 10000
);

-- 4. Bookings
CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_code TEXT NOT NULL UNIQUE,
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  vehicle_id UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  slot_date DATE NOT NULL,
  slot_time TEXT NOT NULL,
  bay_number INTEGER NOT NULL,
  pickup_type TEXT NOT NULL CHECK (pickup_type IN ('pickup', 'dropoff')),
  selected_services JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('pending', 'confirmed', 'in_progress', 'completed', 'cancelled')),
  source TEXT NOT NULL DEFAULT 'website' CHECK (source IN ('website', 'chatbot', 'walk_in')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Job Cards
CREATE TABLE IF NOT EXISTS job_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_number TEXT NOT NULL UNIQUE,
  booking_id UUID REFERENCES bookings(id) ON DELETE SET NULL,
  vehicle_id UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  stage TEXT NOT NULL DEFAULT 'Scheduled / Expected' CHECK (
    stage IN (
      'Scheduled / Expected',
      'Check-In & Walkaround',
      'Inspection & Estimate',
      'Customer Approval Pending',
      'Work In Progress',
      'Quality Check (QC)',
      'Ready for Delivery / Invoiced'
    )
  ),
  assigned_technician TEXT,
  bay_number INTEGER,
  odometer_in INTEGER NOT NULL DEFAULT 0,
  fuel_level TEXT DEFAULT '50%',
  customer_complaints TEXT,
  walkaround_notes TEXT,
  inspection_checklist JSONB NOT NULL DEFAULT '[]'::jsonb,
  line_items JSONB NOT NULL DEFAULT '[]'::jsonb,
  approval_status TEXT NOT NULL DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'partial', 'declined')),
  total_amount INTEGER NOT NULL DEFAULT 0,
  payment_status TEXT NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'paid')),
  payment_mode TEXT CHECK (payment_mode IN ('UPI', 'Card', 'Cash')),
  promised_delivery_at TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Chat Sessions
CREATE TABLE IF NOT EXISTS chat_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_phone TEXT,
  vehicle_reg TEXT,
  messages JSONB NOT NULL DEFAULT '[]'::jsonb,
  escalated_to_human BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Realtime on job_cards and bookings
ALTER PUBLICATION supabase_realtime ADD TABLE job_cards;
ALTER PUBLICATION supabase_realtime ADD TABLE bookings;

-- Seed Services Catalog (8 Packages)
INSERT INTO services_catalog (id, name, category, description, base_price, estimated_minutes, interval_km) VALUES
  ('periodic-maintenance', 'Periodic Maintenance', 'General Service', 'OEM-spec synthetic oil, filters & 50-point digital health check', 3999, 150, 10000),
  ('brake-suspension', 'Brake & Suspension Overhaul', 'Brakes & Chassis', 'Rotor/pad micrometer check, DOT 4 flush & strut inspection', 4499, 210, 20000),
  ('ac-thermal', 'AC & Thermal Care', 'AC & Cooling', 'Refrigerant recovery/recharge, condenser & radiator pressure test', 2799, 120, 15000),
  ('full-detailing', 'Full Detailing & Ceramic', 'Detailing', '3-stage paint correction, 9H ceramic armor & 160C steam bay clean', 7999, 360, 30000),
  ('wheel-alignment', 'Laser Wheel Alignment & Balancing', 'Alignment', '4-wheel laser geometry alignment and road-force balancing', 1499, 60, 10000),
  ('battery-electrical', '12V Battery & ECU Diagnostics', 'Electrical', 'AGM/EFB load test, alternator ripple & full OBD-II fault scan', 1199, 45, 10000),
  ('clutch-transmission', 'Clutch & Transmission Service', 'Powertrain', 'Transmission fluid flush, clutch hydraulic bleed & mount check', 5499, 240, 40000),
  ('headlight-restoration', 'UV Headlight Restoration', 'Detailing', 'Multi-grit wet sanding, optical polish & UV clearcoat seal', 1799, 75, 25000)
ON CONFLICT (id) DO NOTHING;

