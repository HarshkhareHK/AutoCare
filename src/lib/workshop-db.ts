import { createAdminClient } from "@/lib/supabase/admin";
import type {
  Booking,
  ChatSession,
  Customer,
  JobCard,
  JobLineItem,
  ServiceCatalogItem,
  Vehicle,
  FuelType,
  VehicleSegment,
} from "@/types/database";

// ============================================================================
// Seed Data (5 customers, 6 vehicles, 8 services, 6 job cards across stages)
// ============================================================================

const todayStr = () => new Date().toISOString().split("T")[0];
const pastDate = (daysAgo: number) =>
  new Date(Date.now() - daysAgo * 86400000).toISOString().split("T")[0];

export const SEED_SERVICES: ServiceCatalogItem[] = [
  {
    id: "periodic-maintenance",
    name: "Periodic Maintenance",
    category: "General Service",
    description: "OEM-spec synthetic oil, filters & 50-point digital health check",
    base_price: 3999,
    estimated_minutes: 150,
    interval_km: 10000,
  },
  {
    id: "brake-suspension",
    name: "Brake & Suspension Overhaul",
    category: "Brakes & Chassis",
    description: "Rotor/pad micrometer check, DOT 4 flush & strut inspection",
    base_price: 4499,
    estimated_minutes: 210,
    interval_km: 20000,
  },
  {
    id: "ac-thermal",
    name: "AC & Thermal Care",
    category: "AC & Cooling",
    description: "Refrigerant recovery/recharge, condenser & radiator pressure test",
    base_price: 2799,
    estimated_minutes: 120,
    interval_km: 15000,
  },
  {
    id: "full-detailing",
    name: "Full Detailing & Ceramic",
    category: "Detailing",
    description: "3-stage paint correction, 9H ceramic armor & 160C steam bay clean",
    base_price: 7999,
    estimated_minutes: 360,
    interval_km: 30000,
  },
  {
    id: "wheel-alignment",
    name: "Laser Wheel Alignment & Balancing",
    category: "Alignment",
    description: "4-wheel laser geometry alignment and road-force balancing",
    base_price: 1499,
    estimated_minutes: 60,
    interval_km: 10000,
  },
  {
    id: "battery-electrical",
    name: "12V Battery & ECU Diagnostics",
    category: "Electrical",
    description: "AGM/EFB load test, alternator ripple & full OBD-II fault scan",
    base_price: 1199,
    estimated_minutes: 45,
    interval_km: 10000,
  },
  {
    id: "clutch-transmission",
    name: "Clutch & Transmission Service",
    category: "Powertrain",
    description: "Transmission fluid flush, clutch hydraulic bleed & mount check",
    base_price: 5499,
    estimated_minutes: 240,
    interval_km: 40000,
  },
  {
    id: "headlight-restoration",
    name: "UV Headlight Restoration",
    category: "Detailing",
    description: "Multi-grit wet sanding, optical polish & UV clearcoat seal",
    base_price: 1799,
    estimated_minutes: 75,
    interval_km: 25000,
  },
];

const SEED_CUSTOMERS: Customer[] = [
  {
    id: "cust-1",
    full_name: "Rohan Deshmukh",
    phone: "+91 98450 11223",
    email: "rohan.deshmukh@example.com",
    address: "12th Main, Indiranagar, Bengaluru",
    notes: "Prefers WhatsApp photo updates before approving extra parts.",
    created_at: new Date(Date.now() - 86400000 * 120).toISOString(),
  },
  {
    id: "cust-2",
    full_name: "Ananya Iyer",
    phone: "+91 99001 44556",
    email: "ananya.iyer@example.com",
    address: "Koramangala 4th Block, Bengaluru",
    notes: "Regular 6-month service customer.",
    created_at: new Date(Date.now() - 86400000 * 90).toISOString(),
  },
  {
    id: "cust-3",
    full_name: "Vikramaditya Nair",
    phone: "+91 98802 77889",
    email: "vikram.nair@example.com",
    address: "Domlur Layout, Bengaluru",
    notes: "EV & SUV fleet owner (2 vehicles).",
    created_at: new Date(Date.now() - 86400000 * 200).toISOString(),
  },
  {
    id: "cust-4",
    full_name: "Meera Krishnan",
    phone: "+91 97412 33445",
    email: "meera.k@example.com",
    address: "HSR Layout Sector 2, Bengaluru",
    notes: "Requested doorstep pickup.",
    created_at: new Date(Date.now() - 86400000 * 45).toISOString(),
  },
  {
    id: "cust-5",
    full_name: "Arjun Malhotra",
    phone: "+91 96111 99002",
    email: "arjun.m@example.com",
    address: "Ulsoor Lake Road, Bengaluru",
    notes: "Enthusiast — uses synthetic 5W-40.",
    created_at: new Date(Date.now() - 86400000 * 190).toISOString(),
  },
];

const SEED_VEHICLES: Vehicle[] = [
  {
    id: "veh-1",
    customer_id: "cust-1",
    reg_number: "KA03MW4092",
    make: "Volkswagen",
    model: "Virtus GT",
    year: 2022,
    fuel_type: "Petrol",
    segment: "Sedan",
    last_odometer: 42310,
    next_service_due_date: pastDate(-25),
  },
  {
    id: "veh-2",
    customer_id: "cust-2",
    reg_number: "KA01AB7721",
    make: "Hyundai",
    model: "Creta SX(O)",
    year: 2021,
    fuel_type: "Diesel",
    segment: "SUV",
    last_odometer: 58400,
    next_service_due_date: pastDate(12), // Due now!
  },
  {
    id: "veh-3",
    customer_id: "cust-3",
    reg_number: "KA05EV9011",
    make: "Tata",
    model: "Nexon EV Max",
    year: 2023,
    fuel_type: "EV",
    segment: "EV / Hybrid",
    last_odometer: 24100,
    next_service_due_date: pastDate(-60),
  },
  {
    id: "veh-4",
    customer_id: "cust-3",
    reg_number: "KA05MH5500",
    make: "Mahindra",
    model: "XUV700 AX7L",
    year: 2023,
    fuel_type: "Diesel",
    segment: "SUV",
    last_odometer: 31200,
    next_service_due_date: pastDate(5), // Due now!
  },
  {
    id: "veh-5",
    customer_id: "cust-4",
    reg_number: "KA04NC1188",
    make: "Maruti Suzuki",
    model: "Baleno Alpha",
    year: 2020,
    fuel_type: "Petrol",
    segment: "Hatchback",
    last_odometer: 49800,
    next_service_due_date: pastDate(18), // Due now!
  },
  {
    id: "veh-6",
    customer_id: "cust-5",
    reg_number: "KA02ZZ8008",
    make: "Skoda",
    model: "Kushaq Monte Carlo",
    year: 2022,
    fuel_type: "Petrol",
    segment: "SUV",
    last_odometer: 36900,
    next_service_due_date: pastDate(-45),
  },
];

const SEED_BOOKINGS: Booking[] = [
  {
    id: "book-1",
    booking_code: "BK-8401",
    customer_id: "cust-1",
    vehicle_id: "veh-1",
    slot_date: todayStr(),
    slot_time: "09:00 AM",
    bay_number: 1,
    pickup_type: "dropoff",
    selected_services: ["brake-suspension"],
    status: "in_progress",
    source: "website",
    created_at: new Date(Date.now() - 3600000 * 6).toISOString(),
  },
  {
    id: "book-2",
    booking_code: "BK-8402",
    customer_id: "cust-2",
    vehicle_id: "veh-2",
    slot_date: todayStr(),
    slot_time: "10:30 AM",
    bay_number: 5,
    pickup_type: "pickup",
    selected_services: ["ac-thermal", "periodic-maintenance"],
    status: "in_progress",
    source: "chatbot",
    created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    id: "book-3",
    booking_code: "BK-8403",
    customer_id: "cust-4",
    vehicle_id: "veh-5",
    slot_date: todayStr(),
    slot_time: "02:00 PM",
    bay_number: 2,
    pickup_type: "pickup",
    selected_services: ["periodic-maintenance"],
    status: "confirmed",
    source: "website",
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
];

const SEED_JOB_CARDS: JobCard[] = [
  {
    id: "job-1",
    job_number: "JC-2051",
    booking_id: "book-3",
    vehicle_id: "veh-5",
    customer_id: "cust-4",
    stage: "Scheduled / Expected",
    assigned_technician: "Karthik Rao",
    bay_number: 2,
    odometer_in: 49800,
    fuel_level: "60%",
    customer_complaints: "Periodic 50,000 km service + minor wiper blade judder.",
    walkaround_notes: "Awaiting doorstep pickup arrival.",
    inspection_checklist: [],
    line_items: [
      {
        id: "li-1",
        title: "Periodic Maintenance Package",
        type: "package",
        quantity: 1,
        unit_price: 3999,
        gst_percent: 18,
        approved: true,
      },
    ],
    approval_status: "approved",
    total_amount: 4719,
    payment_status: "unpaid",
    payment_mode: null,
    promised_delivery_at: "06:00 PM Today",
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: "job-2",
    job_number: "JC-2050",
    booking_id: null,
    vehicle_id: "veh-3",
    customer_id: "cust-3",
    stage: "Check-In & Walkaround",
    assigned_technician: "Suresh Babu",
    bay_number: 3,
    odometer_in: 24100,
    fuel_level: "78% SoC",
    customer_complaints: "HEPA cabin filter replacement & 12V aux battery check.",
    walkaround_notes: "Minor scuff on rear left bumper noted on intake photo.",
    inspection_checklist: [
      { id: "c1", label: "HV Battery SoH", status: "green", note: "97% SoH" },
    ],
    line_items: [
      {
        id: "li-2",
        title: "12V Battery & ECU Diagnostics",
        type: "package",
        quantity: 1,
        unit_price: 1199,
        gst_percent: 18,
        approved: true,
      },
    ],
    approval_status: "approved",
    total_amount: 1415,
    payment_status: "unpaid",
    payment_mode: null,
    promised_delivery_at: "04:30 PM Today",
    created_at: new Date(Date.now() - 3600000 * 3).toISOString(),
  },
  {
    id: "job-3",
    job_number: "JC-2049",
    booking_id: "book-1",
    vehicle_id: "veh-1",
    customer_id: "cust-1",
    stage: "Customer Approval Pending",
    assigned_technician: "Manoj Verma",
    bay_number: 1,
    odometer_in: 42310,
    fuel_level: "50%",
    customer_complaints: "Steering judder when braking above 80 km/h.",
    walkaround_notes: "All alloys clean, zero body dents.",
    inspection_checklist: [
      {
        id: "c2",
        label: "Front Brake Pads",
        status: "red",
        note: "2.1 mm remaining — near wear indicator",
      },
      {
        id: "c3",
        label: "Front Ventilated Rotors",
        status: "red",
        note: "0.18 mm lateral runout — warped",
      },
      {
        id: "c4",
        label: "Rear Brake Pads",
        status: "green",
        note: "6.5 mm remaining",
      },
    ],
    line_items: [
      {
        id: "li-3",
        title: "Brake & Suspension Overhaul",
        type: "package",
        quantity: 1,
        unit_price: 5300,
        gst_percent: 18,
        approved: true,
      },
      {
        id: "li-4",
        title: "OEM Front Vented Brake Rotors (Pair)",
        type: "part",
        quantity: 1,
        unit_price: 4200,
        gst_percent: 18,
        approved: null,
        recommended: true,
      },
      {
        id: "li-5",
        title: "DOT 4 LV Brake Fluid Pressure Flush",
        type: "labor",
        quantity: 1,
        unit_price: 950,
        gst_percent: 18,
        approved: null,
        recommended: true,
      },
    ],
    approval_status: "pending",
    total_amount: 12331,
    payment_status: "unpaid",
    payment_mode: null,
    promised_delivery_at: "05:30 PM Today",
    created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
  },
  {
    id: "job-4",
    job_number: "JC-2048",
    booking_id: "book-2",
    vehicle_id: "veh-2",
    customer_id: "cust-2",
    stage: "Work In Progress",
    assigned_technician: "Imran Khan",
    bay_number: 5,
    odometer_in: 58400,
    fuel_level: "45%",
    customer_complaints: "AC cooling weak in afternoon traffic + 60k service.",
    walkaround_notes: "Clean exterior.",
    inspection_checklist: [
      {
        id: "c5",
        label: "AC Refrigerant Pressure",
        status: "amber",
        note: "Low R134a charge (310g vs 480g spec)",
      },
      {
        id: "c6",
        label: "Condenser Fins",
        status: "amber",
        note: "Clogged with road dust — foam flush in progress",
      },
    ],
    line_items: [
      {
        id: "li-6",
        title: "AC & Thermal Care",
        type: "package",
        quantity: 1,
        unit_price: 4450,
        gst_percent: 18,
        approved: true,
      },
      {
        id: "li-7",
        title: "Periodic Maintenance (Diesel SUV)",
        type: "package",
        quantity: 1,
        unit_price: 6350,
        gst_percent: 18,
        approved: true,
      },
    ],
    approval_status: "approved",
    total_amount: 12744,
    payment_status: "unpaid",
    payment_mode: null,
    promised_delivery_at: "05:00 PM Today",
    created_at: new Date(Date.now() - 3600000 * 6).toISOString(),
  },
  {
    id: "job-5",
    job_number: "JC-2047",
    booking_id: null,
    vehicle_id: "veh-4",
    customer_id: "cust-3",
    stage: "Quality Check (QC)",
    assigned_technician: "Manoj Verma",
    bay_number: 4,
    odometer_in: 31200,
    fuel_level: "80%",
    customer_complaints: "Pulling slightly to left on highway + ceramic top-up.",
    walkaround_notes: "Road test 6 km completed, steering centered.",
    inspection_checklist: [
      {
        id: "c7",
        label: "4-Wheel Laser Alignment",
        status: "green",
        note: "Front toe & camber within 0.02° OEM spec",
      },
    ],
    line_items: [
      {
        id: "li-8",
        title: "Laser Wheel Alignment & Balancing",
        type: "package",
        quantity: 1,
        unit_price: 2050,
        gst_percent: 18,
        approved: true,
      },
    ],
    approval_status: "approved",
    total_amount: 2419,
    payment_status: "unpaid",
    payment_mode: null,
    promised_delivery_at: "03:45 PM Today",
    created_at: new Date(Date.now() - 3600000 * 7).toISOString(),
  },
  {
    id: "job-6",
    job_number: "JC-2046",
    booking_id: null,
    vehicle_id: "veh-6",
    customer_id: "cust-5",
    stage: "Ready for Delivery / Invoiced",
    assigned_technician: "Karthik Rao",
    bay_number: 6,
    odometer_in: 36900,
    fuel_level: "75%",
    customer_complaints: "Full 9H ceramic coating & engine bay steam clean.",
    walkaround_notes: "98 GU gloss meter verified. Ready for customer handover.",
    inspection_checklist: [
      {
        id: "c8",
        label: "Paint Gloss Meter",
        status: "green",
        note: "98 GU across hood & fenders",
      },
    ],
    line_items: [
      {
        id: "li-9",
        title: "Full Detailing & Ceramic (SUV)",
        type: "package",
        quantity: 1,
        unit_price: 11050,
        gst_percent: 18,
        approved: true,
      },
    ],
    approval_status: "approved",
    total_amount: 13039,
    payment_status: "paid",
    payment_mode: "UPI",
    promised_delivery_at: "Delivered / Ready",
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
];

// ============================================================================
// In-Memory Fallback Store (persists across hot-reloads in dev)
// ============================================================================

interface MemoryStore {
  customers: Customer[];
  vehicles: Vehicle[];
  services: ServiceCatalogItem[];
  bookings: Booking[];
  jobCards: JobCard[];
  chatSessions: ChatSession[];
}

const globalForDb = globalThis as unknown as { __autocareMemDb?: MemoryStore };

function getMemoryStore(): MemoryStore {
  if (!globalForDb.__autocareMemDb) {
    globalForDb.__autocareMemDb = {
      customers: structuredClone(SEED_CUSTOMERS),
      vehicles: structuredClone(SEED_VEHICLES),
      services: structuredClone(SEED_SERVICES),
      bookings: structuredClone(SEED_BOOKINGS),
      jobCards: structuredClone(SEED_JOB_CARDS),
      chatSessions: [],
    };
  }
  return globalForDb.__autocareMemDb;
}

function computeLineItemsTotal(items: JobLineItem[]): number {
  return Math.round(
    items
      .filter((item) => item.approved !== false)
      .reduce(
        (sum, item) =>
          sum +
          item.quantity * item.unit_price * (1 + (item.gst_percent || 0) / 100),
        0
      )
  );
}

async function trySupabaseAdmin() {
  try {
    return createAdminClient();
  } catch {
    return null;
  }
}

// ============================================================================
// Unified Repository Functions (Supabase-first, graceful fallback)
// ============================================================================

export async function listServices(): Promise<ServiceCatalogItem[]> {
  const sb = await trySupabaseAdmin();
  if (sb) {
    const { data, error } = await sb.from("services_catalog").select("*");
    if (!error && data && data.length > 0) {
      return data as ServiceCatalogItem[];
    }
  }
  return getMemoryStore().services;
}

export async function listBookingsForDate(date: string): Promise<Booking[]> {
  const sb = await trySupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("bookings")
      .select("*")
      .eq("slot_date", date)
      .neq("status", "cancelled");
    if (!error && data) {
      return data as Booking[];
    }
  }
  return getMemoryStore().bookings.filter(
    (b) => b.slot_date === date && b.status !== "cancelled"
  );
}

export async function listJobCards(): Promise<JobCard[]> {
  const sb = await trySupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("job_cards")
      .select("*, customer:customers(*), vehicle:vehicles(*)")
      .order("created_at", { ascending: false });
    if (!error && data && data.length > 0) {
      return data as JobCard[];
    }
  }

  const store = getMemoryStore();
  return store.jobCards
    .map((jc) => ({
      ...jc,
      customer: store.customers.find((c) => c.id === jc.customer_id),
      vehicle: store.vehicles.find((v) => v.id === jc.vehicle_id),
    }))
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
}

export async function getJobCardByNumberOrReg(
  query: string
): Promise<JobCard | null> {
  const clean = query.trim().toUpperCase();
  const cards = await listJobCards();
  return (
    cards.find(
      (c) =>
        c.job_number.toUpperCase() === clean ||
        c.vehicle?.reg_number.toUpperCase() === clean
    ) ?? null
  );
}

export interface CreateBookingPayload {
  full_name: string;
  phone: string;
  email?: string;
  address?: string;
  reg_number: string;
  make: string;
  model: string;
  year?: number;
  fuel_type: FuelType;
  segment: VehicleSegment;
  odometer?: number;
  slot_date: string;
  slot_time: string;
  bay_number?: number;
  pickup_type: "pickup" | "dropoff";
  selected_services: string[];
  complaints?: string;
  source?: "website" | "chatbot" | "walk_in";
}

export async function createBookingWithJobCard(
  payload: CreateBookingPayload
): Promise<{ booking: Booking; jobCard: JobCard }> {
  const regUpper = payload.reg_number.trim().toUpperCase();
  const services = await listServices();
  const chosenServices = services.filter((s) =>
    payload.selected_services.includes(s.id)
  );

  // Determine appropriate bay if not provided
  const existing = await listBookingsForDate(payload.slot_date);
  const occupiedBays = existing
    .filter((b) => b.slot_time === payload.slot_time)
    .map((b) => b.bay_number);

  let assignedBay = payload.bay_number;
  if (!assignedBay || occupiedBays.includes(assignedBay)) {
    const preferred = payload.selected_services.includes("full-detailing")
      ? [6, 1, 2, 3, 4]
      : payload.selected_services.includes("ac-thermal") ||
        payload.selected_services.includes("wheel-alignment")
      ? [5, 1, 2, 3, 4]
      : [1, 2, 3, 4, 5, 6];
    assignedBay = preferred.find((b) => !occupiedBays.includes(b)) ?? 1;
  }

  const lineItems: JobLineItem[] = (
    chosenServices.length > 0 ? chosenServices : [services[0]]
  ).map((svc, idx) => ({
    id: `li-${Date.now()}-${idx}`,
    title: svc.name,
    type: "package",
    quantity: 1,
    unit_price: svc.base_price,
    gst_percent: 18,
    approved: true,
  }));

  const totalAmount = computeLineItemsTotal(lineItems);
  const bookingCode = `BK-${Math.floor(1000 + Math.random() * 9000)}`;
  const jobNumber = `JC-${Math.floor(2100 + Math.random() * 7800)}`;

  // Attempt Supabase persistence first
  const sb = await trySupabaseAdmin();
  if (sb) {
    try {
      // 1. Find or create customer
      const { data: existingCust } = await sb
        .from("customers")
        .select("*")
        .eq("phone", payload.phone)
        .maybeSingle();

      let customerId = existingCust?.id as string | undefined;
      if (!customerId) {
        const { data: newCust, error: custErr } = await sb
          .from("customers")
          .insert({
            full_name: payload.full_name,
            phone: payload.phone,
            email: payload.email ?? null,
            address: payload.address ?? null,
          })
          .select()
          .single();
        if (!custErr && newCust) customerId = newCust.id;
      }

      if (customerId) {
        // 2. Find or upsert vehicle
        const { data: existingVeh } = await sb
          .from("vehicles")
          .select("*")
          .eq("reg_number", regUpper)
          .maybeSingle();

        let vehicleId = existingVeh?.id as string | undefined;
        if (!vehicleId) {
          const { data: newVeh, error: vehErr } = await sb
            .from("vehicles")
            .insert({
              customer_id: customerId,
              reg_number: regUpper,
              make: payload.make,
              model: payload.model,
              year: payload.year ?? 2022,
              fuel_type: payload.fuel_type,
              segment: payload.segment,
              last_odometer: payload.odometer ?? 15000,
              next_service_due_date: new Date(
                Date.now() + 180 * 86400000
              )
                .toISOString()
                .split("T")[0],
            })
            .select()
            .single();
          if (!vehErr && newVeh) vehicleId = newVeh.id;
        }

        if (vehicleId) {
          // 3. Create Booking
          const { data: newBooking, error: bookErr } = await sb
            .from("bookings")
            .insert({
              booking_code: bookingCode,
              customer_id: customerId,
              vehicle_id: vehicleId,
              slot_date: payload.slot_date,
              slot_time: payload.slot_time,
              bay_number: assignedBay,
              pickup_type: payload.pickup_type,
              selected_services: payload.selected_services,
              status: "confirmed",
              source: payload.source ?? "website",
            })
            .select()
            .single();

          if (!bookErr && newBooking) {
            // 4. Create Scheduled Job Card
            const { data: newJob, error: jobErr } = await sb
              .from("job_cards")
              .insert({
                job_number: jobNumber,
                booking_id: newBooking.id,
                vehicle_id: vehicleId,
                customer_id: customerId,
                stage: "Scheduled / Expected",
                bay_number: assignedBay,
                odometer_in: payload.odometer ?? 15000,
                fuel_level: "50%",
                customer_complaints:
                  payload.complaints || "Scheduled service booking",
                walkaround_notes: "",
                inspection_checklist: [],
                line_items: lineItems,
                approval_status: "approved",
                total_amount: totalAmount,
                payment_status: "unpaid",
                promised_delivery_at: "06:00 PM",
              })
              .select("*, customer:customers(*), vehicle:vehicles(*)")
              .single();

            if (!jobErr && newJob) {
              return {
                booking: newBooking as Booking,
                jobCard: newJob as JobCard,
              };
            }
          }
        }
      }
    } catch {
      // Fall through to memory store if Supabase tables are not initialized yet
    }
  }

  // Fallback Memory Store
  const store = getMemoryStore();
  let customer = store.customers.find((c) => c.phone === payload.phone);
  if (!customer) {
    customer = {
      id: `cust-${Date.now()}`,
      full_name: payload.full_name,
      phone: payload.phone,
      email: payload.email ?? null,
      address: payload.address ?? null,
      notes: null,
      created_at: new Date().toISOString(),
    };
    store.customers.unshift(customer);
  }

  let vehicle = store.vehicles.find((v) => v.reg_number === regUpper);
  if (!vehicle) {
    vehicle = {
      id: `veh-${Date.now()}`,
      customer_id: customer.id,
      reg_number: regUpper,
      make: payload.make,
      model: payload.model,
      year: payload.year ?? 2022,
      fuel_type: payload.fuel_type,
      segment: payload.segment,
      last_odometer: payload.odometer ?? 15000,
      next_service_due_date: new Date(Date.now() + 180 * 86400000)
        .toISOString()
        .split("T")[0],
    };
    store.vehicles.unshift(vehicle);
  }

  const booking: Booking = {
    id: `book-${Date.now()}`,
    booking_code: bookingCode,
    customer_id: customer.id,
    vehicle_id: vehicle.id,
    slot_date: payload.slot_date,
    slot_time: payload.slot_time,
    bay_number: assignedBay,
    pickup_type: payload.pickup_type,
    selected_services: payload.selected_services,
    status: "confirmed",
    source: payload.source ?? "website",
    created_at: new Date().toISOString(),
  };
  store.bookings.unshift(booking);

  const jobCard: JobCard = {
    id: `job-${Date.now()}`,
    job_number: jobNumber,
    booking_id: booking.id,
    vehicle_id: vehicle.id,
    customer_id: customer.id,
    stage: "Scheduled / Expected",
    assigned_technician: "Karthik Rao",
    bay_number: assignedBay,
    odometer_in: payload.odometer ?? vehicle.last_odometer,
    fuel_level: "50%",
    customer_complaints: payload.complaints || "Scheduled service booking",
    walkaround_notes: "",
    inspection_checklist: [],
    line_items: lineItems,
    approval_status: "approved",
    total_amount: totalAmount,
    payment_status: "unpaid",
    payment_mode: null,
    promised_delivery_at: "06:00 PM",
    created_at: new Date().toISOString(),
    customer,
    vehicle,
  };
  store.jobCards.unshift(jobCard);

  return { booking, jobCard };
}

export async function updateJobCardRecord(
  idOrNumber: string,
  updates: Partial<JobCard>
): Promise<JobCard | null> {
  const nextUpdates = { ...updates };
  if (nextUpdates.line_items) {
    nextUpdates.total_amount = computeLineItemsTotal(nextUpdates.line_items);
    const pendingCount = nextUpdates.line_items.filter(
      (i) => i.approved === null
    ).length;
    const approvedCount = nextUpdates.line_items.filter(
      (i) => i.approved === true
    ).length;
    if (pendingCount === 0 && approvedCount > 0) {
      nextUpdates.approval_status = "approved";
    } else if (pendingCount > 0 && approvedCount > 0) {
      nextUpdates.approval_status = "partial";
    }
  }

  const sb = await trySupabaseAdmin();
  if (sb) {
    const cleanPayload = { ...nextUpdates };
    delete cleanPayload.customer;
    delete cleanPayload.vehicle;
    const { data, error } = await sb
      .from("job_cards")
      .update(cleanPayload)
      .or(`id.eq.${idOrNumber},job_number.eq.${idOrNumber}`)
      .select("*, customer:customers(*), vehicle:vehicles(*)")
      .maybeSingle();
    if (!error && data) return data as JobCard;
  }

  const store = getMemoryStore();
  const idx = store.jobCards.findIndex(
    (j) => j.id === idOrNumber || j.job_number === idOrNumber
  );
  if (idx === -1) return null;

  store.jobCards[idx] = { ...store.jobCards[idx], ...nextUpdates };
  const jc = store.jobCards[idx];
  return {
    ...jc,
    customer: store.customers.find((c) => c.id === jc.customer_id),
    vehicle: store.vehicles.find((v) => v.id === jc.vehicle_id),
  };
}

export async function getCrmOverview() {
  const sb = await trySupabaseAdmin();
  if (sb) {
    const [{ data: custs }, { data: vehs }, { data: jobs }] = await Promise.all([
      sb.from("customers").select("*").order("created_at", { ascending: false }),
      sb.from("vehicles").select("*"),
      sb
        .from("job_cards")
        .select("*, customer:customers(*), vehicle:vehicles(*)")
        .order("created_at", { ascending: false }),
    ]);

    if (custs && custs.length > 0 && vehs && jobs) {
      return {
        customers: custs as Customer[],
        vehicles: vehs as Vehicle[],
        jobCards: jobs as JobCard[],
      };
    }
  }

  const store = getMemoryStore();
  return {
    customers: store.customers,
    vehicles: store.vehicles,
    jobCards: await listJobCards(),
  };
}

export async function saveChatSession(
  session: Omit<ChatSession, "id" | "created_at">
): Promise<ChatSession> {
  const sb = await trySupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("chat_sessions")
      .insert(session)
      .select()
      .single();
    if (!error && data) return data as ChatSession;
  }

  const store = getMemoryStore();
  const created: ChatSession = {
    ...session,
    id: `chat-${Date.now()}`,
    created_at: new Date().toISOString(),
  };
  store.chatSessions.unshift(created);
  return created;
}

export async function getAccountPortalData(params: {
  email?: string | null;
  phone?: string | null;
  fullName?: string | null;
}) {
  const emailLower = params.email?.trim().toLowerCase() || "";
  const phoneClean = params.phone?.trim() || "";
  const sb = await trySupabaseAdmin();

  if (sb) {
    let customer: Customer | null = null;
    if (emailLower) {
      const { data } = await sb
        .from("customers")
        .select("*")
        .ilike("email", emailLower)
        .maybeSingle();
      if (data) customer = data as Customer;
    }
    if (!customer && phoneClean) {
      const { data } = await sb
        .from("customers")
        .select("*")
        .eq("phone", phoneClean)
        .maybeSingle();
      if (data) customer = data as Customer;
    }

    if (customer) {
      const [{ data: vehs }, { data: bks }, { data: jobs }] = await Promise.all([
        sb.from("vehicles").select("*").eq("customer_id", customer.id),
        sb
          .from("bookings")
          .select("*")
          .eq("customer_id", customer.id)
          .order("created_at", { ascending: false }),
        sb
          .from("job_cards")
          .select("*, customer:customers(*), vehicle:vehicles(*)")
          .eq("customer_id", customer.id)
          .order("created_at", { ascending: false }),
      ]);

      return {
        customer,
        vehicles: (vehs ?? []) as Vehicle[],
        bookings: (bks ?? []) as Booking[],
        jobCards: (jobs ?? []) as JobCard[],
      };
    }
  }

  const store = getMemoryStore();
  let customer = store.customers.find(
    (c) =>
      (emailLower && c.email?.toLowerCase() === emailLower) ||
      (phoneClean && c.phone === phoneClean)
  );

  if (!customer) {
    customer = {
      id: `cust-${Date.now()}`,
      full_name: params.fullName || "AUTOCare Member",
      phone: phoneClean || "Not set",
      email: params.email ?? null,
      address: "Bengaluru",
      notes: null,
      created_at: new Date().toISOString(),
    };
    store.customers.unshift(customer);
  }

  const vehicles = store.vehicles.filter((v) => v.customer_id === customer!.id);
  const bookings = store.bookings.filter((b) => b.customer_id === customer!.id);
  const jobCards = store.jobCards
    .filter((j) => j.customer_id === customer!.id)
    .map((j) => ({
      ...j,
      customer,
      vehicle: vehicles.find((v) => v.id === j.vehicle_id),
    }));

  return { customer, vehicles, bookings, jobCards };
}

export async function updateCustomerProfile(
  customerId: string,
  updates: { full_name?: string; phone?: string; address?: string }
): Promise<Customer | null> {
  const sb = await trySupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("customers")
      .update(updates)
      .eq("id", customerId)
      .select()
      .maybeSingle();
    if (!error && data) return data as Customer;
  }

  const store = getMemoryStore();
  const idx = store.customers.findIndex((c) => c.id === customerId);
  if (idx === -1) return null;
  store.customers[idx] = { ...store.customers[idx], ...updates };
  return store.customers[idx];
}

export async function addCustomerVehicle(payload: {
  customer_id: string;
  reg_number: string;
  make: string;
  model: string;
  year: number;
  fuel_type: FuelType;
  segment: VehicleSegment;
  last_odometer: number;
}): Promise<Vehicle> {
  const regUpper = payload.reg_number.trim().toUpperCase();
  const nextDue = new Date(Date.now() + 180 * 86400000)
    .toISOString()
    .split("T")[0];

  const sb = await trySupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("vehicles")
      .insert({
        ...payload,
        reg_number: regUpper,
        next_service_due_date: nextDue,
      })
      .select()
      .single();
    if (!error && data) return data as Vehicle;
  }

  const store = getMemoryStore();
  const vehicle: Vehicle = {
    id: `veh-${Date.now()}`,
    ...payload,
    reg_number: regUpper,
    next_service_due_date: nextDue,
  };
  store.vehicles.unshift(vehicle);
  return vehicle;
}

export async function updateBookingRecord(
  bookingId: string,
  updates: Partial<Booking>
): Promise<Booking | null> {
  const sb = await trySupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("bookings")
      .update(updates)
      .eq("id", bookingId)
      .select()
      .maybeSingle();
    if (!error && data) return data as Booking;
  }

  const store = getMemoryStore();
  const idx = store.bookings.findIndex((b) => b.id === bookingId);
  if (idx === -1) return null;
  store.bookings[idx] = { ...store.bookings[idx], ...updates };
  return store.bookings[idx];
}

