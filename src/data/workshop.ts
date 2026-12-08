export type VehicleSegment = "Hatchback" | "Sedan" | "SUV" | "EV / Hybrid";
export type FuelType = "Petrol" | "Diesel" | "EV";

export interface SubsystemSpec {
  id: string;
  name: string;
  stageLabel: string;
  stageProgress: number;
  hotspotPosition: [number, number, number];
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  partFunction: string;
  wearSymptoms: string;
  serviceInterval: string;
  torqueSpec: string;
  startingPrice: number;
  thermalZone: "high" | "medium" | "low";
  servicePackageId: string;
}

export const SUBSYSTEM_SPECS: SubsystemSpec[] = [
  {
    id: "engine",
    name: "Powertrain & Engine Block",
    stageLabel: "Engine Bay",
    stageProgress: 0.65,
    hotspotPosition: [1.45, 0.72, 0],
    cameraPosition: [3.2, 1.85, 2.2],
    cameraTarget: [1.35, 0.55, 0],
    partFunction:
      "Direct-injection 4-cylinder assembly converting fuel & air into rotational torque under high thermal load.",
    wearSymptoms:
      "Rough cold-start idle, oil sludge buildup, timing chain rattle, or elevated coolant temperature.",
    serviceInterval: "Every 10,000 km / 12 months",
    torqueSpec: "Cylinder Head: 65 Nm + 90°",
    startingPrice: 4499,
    thermalZone: "high",
    servicePackageId: "periodic-maintenance",
  },
  {
    id: "radiator",
    name: "Radiator & Thermal Intercooler",
    stageLabel: "Body & Cooling",
    stageProgress: 0.42,
    hotspotPosition: [2.15, 0.52, 0],
    cameraPosition: [4.0, 1.35, 1.9],
    cameraTarget: [2.05, 0.48, 0],
    partFunction:
      "Cross-flow aluminum heat exchanger regulating engine coolant and turbo charge-air temperatures.",
    wearSymptoms:
      "AC blowing warm in traffic, sweet coolant odor, fin corrosion, or pressure drop.",
    serviceInterval: "Every 30,000 km / 24 months",
    torqueSpec: "Drain Plug: 18 Nm | Clamp: 4.5 Nm",
    startingPrice: 2899,
    thermalZone: "high",
    servicePackageId: "ac-thermal",
  },
  {
    id: "battery",
    name: "12V AGM & Charging Module",
    stageLabel: "Engine Bay",
    stageProgress: 0.65,
    hotspotPosition: [1.15, 0.68, 0.58],
    cameraPosition: [2.4, 1.7, 2.6],
    cameraTarget: [1.1, 0.58, 0.55],
    partFunction:
      "Stabilizes ECU voltage, powers start-stop cycles, and supports ADAS & cabin electronics.",
    wearSymptoms:
      "Slow cranking, flickering HUD/infotainment, or start-stop system disabled warning.",
    serviceInterval: "Load test every 6 months",
    torqueSpec: "Terminal Clamp: 12 Nm",
    startingPrice: 1199,
    thermalZone: "low",
    servicePackageId: "periodic-maintenance",
  },
  {
    id: "brakes",
    name: "Ventilated Brake Rotors & Calipers",
    stageLabel: "Brakes & Suspension",
    stageProgress: 0.92,
    hotspotPosition: [1.55, 0.25, 1.15],
    cameraPosition: [2.9, 0.95, 3.1],
    cameraTarget: [1.45, 0.25, 1.05],
    partFunction:
      "High-carbon vented discs and multi-piston calipers dissipating kinetic energy as controlled friction heat.",
    wearSymptoms:
      "Steering wheel judder under braking, metallic squeal, spongy pedal, or lipped rotor edge.",
    serviceInterval: "Inspect every 10,000 km | Pads ~30,000 km",
    torqueSpec: "Caliper Bracket: 115 Nm | Lug: 120 Nm",
    startingPrice: 3499,
    thermalZone: "high",
    servicePackageId: "brake-suspension",
  },
  {
    id: "suspension",
    name: "Coilover Struts & Control Arms",
    stageLabel: "Brakes & Suspension",
    stageProgress: 0.92,
    hotspotPosition: [-1.45, 0.42, 0.95],
    cameraPosition: [-2.8, 1.25, 2.85],
    cameraTarget: [-1.35, 0.38, 0.85],
    partFunction:
      "Gas-pressurized dampers and progressive springs maintaining tire contact patch and ride geometry.",
    wearSymptoms:
      "Clunking over speed breakers, nose-dive on braking, uneven inner tire wear, or oil weeping.",
    serviceInterval: "Alignment every 10,000 km",
    torqueSpec: "Top Mount: 48 Nm | Pinch Bolt: 95 Nm",
    startingPrice: 3999,
    thermalZone: "medium",
    servicePackageId: "brake-suspension",
  },
  {
    id: "exhaust",
    name: "Stainless Exhaust & Catalytic Flow",
    stageLabel: "Brakes & Suspension",
    stageProgress: 0.92,
    hotspotPosition: [-1.65, 0.14, 0],
    cameraPosition: [-3.7, 1.0, 2.2],
    cameraTarget: [-1.5, 0.14, 0],
    partFunction:
      "Dual-chamber acoustic muffler and O2-monitored catalytic assembly for clean, low-backpressure flow.",
    wearSymptoms:
      "Rattling heat shield, check-engine P0420 code, or booming cabin resonance.",
    serviceInterval: "Inspect every 20,000 km",
    torqueSpec: "Flange Bolts: 42 Nm",
    startingPrice: 2199,
    thermalZone: "high",
    servicePackageId: "periodic-maintenance",
  },
];

export interface ComparisonTab {
  id: string;
  label: string;
  subtitle: string;
  beforeTitle: string;
  beforeNotes: string[];
  afterTitle: string;
  afterNotes: string[];
  beforeGradient: string;
  afterGradient: string;
  afterImage?: string;
  beforeFilter?: string;
  metricBadge: string;
}

export const COMPARISON_TABS: ComparisonTab[] = [
  {
    id: "paint",
    label: "Paint Correction & Ceramic",
    subtitle: "Swirled & oxidized clearcoat vs. 3-stage mirror-gloss 9H ceramic shield",
    beforeTitle: "Before: Wash Swirls & Clearcoat Haze",
    beforeNotes: [
      "Micro-marring & spiderwebbing under LED inspection",
      "UV oxidation dulling metallic flake depth",
      "Zero water beading — contaminants bond to paint",
    ],
    afterTitle: "After: 3-Stage Correction + 9H Ceramic",
    afterNotes: [
      "95%+ swirl & defect removal measured by gloss meter",
      "115° hydrophobic contact angle for effortless rinsing",
      "3-Year UV, bird-dropping & acid-rain barrier",
    ],
    beforeGradient:
      "linear-gradient(135deg, #2a2d34 0%, #3d414a 45%, #23262c 100%)",
    afterGradient:
      "linear-gradient(135deg, #091526 0%, #0f2942 45%, #00668c 100%)",
    metricBadge: "98 GU Gloss Rating",
  },
  {
    id: "engine",
    label: "Engine Bay Steam & Dress",
    subtitle: "Oil-stained, dust-caked bay vs. dry-steam degreased OEM factory finish",
    beforeTitle: "Before: Baked Grease & Belt Dust",
    beforeNotes: [
      "Oil mist & road grime trapping excess under-hood heat",
      "Dry, chalky plastics and oxidized aluminum brackets",
      "Hidden fluid leaks masked by dirt buildup",
    ],
    afterTitle: "After: Precision Steam + Satin Dressing",
    afterNotes: [
      "Sensor-safe 160°C dry-vapor degreasing (zero water ingress)",
      "Non-greasy anti-static OEM matte polymer finish",
      "Clean surfaces for instant leak & hose inspection",
    ],
    beforeGradient:
      "linear-gradient(135deg, #29231d 0%, #3a3228 50%, #1c1916 100%)",
    afterGradient:
      "linear-gradient(135deg, #101820 0%, #1b2838 50%, #0b131b 100%)",
    afterImage: "/images/detailing/engine-after.jpg",
    beforeFilter: "sepia(0.45) brightness(0.62) contrast(1.18) saturate(0.55) blur(0.6px)",
    metricBadge: "Sensor-Safe 160°C Steam",
  },
  {
    id: "headlight",
    label: "UV Headlight Restoration",
    subtitle: "Yellowed, pitted polycarbonate vs. wet-sanded & UV-clearcoated optics",
    beforeTitle: "Before: Yellowed & Cloudy Lens",
    beforeNotes: [
      "Up to 60% reduction in nighttime lumen projection",
      "Chalky UV clearcoat peeling & micro-pitting",
      "Scattered glare blinding oncoming traffic",
    ],
    afterTitle: "After: Multi-Grit Polish + UV Seal",
    afterNotes: [
      "800-to-3000 grit precision leveling & optical polish",
      "Permanent UV-cured clearcoat prevents re-yellowing",
      "Crisp cutoff beam restored to factory lux output",
    ],
    beforeGradient:
      "linear-gradient(135deg, #423920 0%, #5c4f2b 50%, #2d2718 100%)",
    afterGradient:
      "linear-gradient(135deg, #0b1d2e 0%, #113a5c 50%, #071422 100%)",
    afterImage: "/images/detailing/headlight-after.jpg",
    beforeFilter: "sepia(0.92) saturate(2.1) contrast(0.78) brightness(0.86) blur(2px)",
    metricBadge: "+140% Lux Output",
  },
];

export interface ServicePackage {
  id: string;
  name: string;
  tagline: string;
  duration: string;
  warranty: string;
  basePrice: number;
  badge?: string;
  highlights: Record<FuelType, string[]>;
}

export const VEHICLE_MULTIPLIERS: Record<VehicleSegment, number> = {
  Hatchback: 1,
  Sedan: 1.18,
  SUV: 1.38,
  "EV / Hybrid": 1.25,
};

export const FUEL_MODIFIERS: Record<FuelType, number> = {
  Petrol: 1,
  Diesel: 1.15,
  EV: 0.85,
};

export const SERVICE_PACKAGES: ServicePackage[] = [
  {
    id: "periodic-maintenance",
    name: "Periodic Maintenance",
    tagline: "OEM-spec fluids, filters & 50-point digital health check",
    duration: "2.5 hrs",
    warranty: "12 Mo / 15,000 km",
    basePrice: 3999,
    badge: "Most Popular",
    highlights: {
      Petrol: [
        "Fully Synthetic 5W-30 / 0W-20 Engine Oil",
        "OEM Oil, Air & Cabin Filter Replacement",
        "Spark Plug & Throttle Body Inspection",
        "OBD-II Full ECU Fault Scan + Fluid Top-up",
      ],
      Diesel: [
        "ACEA C3 Low-SAPS Synthetic Diesel Oil",
        "OEM Oil, Fuel/Water Separator & Air Filters",
        "EGR & DPF Soot Load Diagnostic Scan",
        "Glow Plug & Injector Balance Check",
      ],
      EV: [
        "HV Battery SoH & Cell Balance Diagnostic",
        "Reduction Gearbox Oil & Coolant Loop Check",
        "HEPA Cabin Filter & Thermal Pump Inspection",
        "12V Auxiliary Battery Load & Brake Slide Lube",
      ],
    },
  },
  {
    id: "brake-suspension",
    name: "Brake & Suspension Overhaul",
    tagline: "Zero-judder stopping power & laser-aligned ride geometry",
    duration: "3.5 hrs",
    warranty: "12 Mo / 15,000 km",
    basePrice: 4499,
    highlights: {
      Petrol: [
        "Front & Rear Brake Pad / Rotor Micrometer Check",
        "DOT 4 LV Brake Fluid Pressure Flush",
        "Caliper Slide Pin & Dust Boot Service",
        "Strut, Lower Arm Bush & 4-Wheel Alignment",
      ],
      Diesel: [
        "Heavy-Duty Ceramic Pad & Ventilated Rotor Check",
        "Vacuum Booster & DOT 4 Fluid Flush",
        "Ball Joint, Tie-Rod & Subframe Torque Check",
        "4-Wheel Laser Alignment & Road-Force Balance",
      ],
      EV: [
        "Regenerative-Safe Low-Drag Brake Service",
        "Anti-Corrosion Caliper & Rotor Resurfacing",
        "DOT 4 LV Moisture & Boiling Point Flush",
        "Heavy-Load EV Suspension & Alignment Spec",
      ],
    },
  },
  {
    id: "ac-thermal",
    name: "AC & Thermal Care",
    tagline: "Sub-zero cabin cooling & pressurized cooling-loop protection",
    duration: "2.0 hrs",
    warranty: "6 Mo / 10,000 km",
    basePrice: 2799,
    highlights: {
      Petrol: [
        "R134a / R1234yf Refrigerant Recovery & Recharge",
        "Condenser & Evaporator Foam Coil Cleaning",
        "Radiator Pressure Test & Coolant Flush",
        "Blower Motor & Cabin Vent Disinfection",
      ],
      Diesel: [
        "Dual-Zone Refrigerant Precision Recharge",
        "Intercooler & Radiator Fin Steam Cleaning",
        "Thermostat & Viscous/Electric Fan Test",
        "Antibacterial Evaporator Mist Treatment",
      ],
      EV: [
        "Heat-Pump & Chiller Valve Diagnostics",
        "Battery Thermal Coolant Conductivity Check",
        "R1234yf Precision Weight Recharge",
        "Activated Carbon Cabin Filter Replacement",
      ],
    },
  },
  {
    id: "full-detailing",
    name: "Full Detailing & Ceramic",
    tagline: "Showroom gloss correction with hydrophobic 9H armor",
    duration: "6.0 hrs",
    warranty: "36 Mo Gloss Warranty",
    basePrice: 7999,
    badge: "Studio Spec",
    highlights: {
      Petrol: [
        "3-Stage Rotary & DA Paint Correction",
        "9H Ceramic Coating (Paint, Trim & Glass)",
        "160°C Dry-Steam Engine Bay & Interior",
        "Wheel Barrel Decontamination & Caliper Seal",
      ],
      Diesel: [
        "3-Stage Paint Correction & Iron Fallout Wash",
        "9H Ceramic Coating with UV Clearcoat Shield",
        "Deep Leather Conditioning & Ozone Sanitization",
        "Exhaust Tip Metal Polish & Undercarriage Rinse",
      ],
      EV: [
        "3-Stage Paint Correction (Zero-Swirl Finish)",
        "9H Ceramic Armor + Charge-Port Trim Seal",
        "Vegan Leather / Alcantara Deep Matte Clean",
        "Acoustic Glass Hydrophobic Rain Repellent",
      ],
    },
  },
];

export interface WorkflowStep {
  step: string;
  title: string;
  subtitle: string;
  detail: string;
  eta: string;
}

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    step: "01",
    title: "Book Slot",
    subtitle: "Lock your dedicated bay",
    detail:
      "Pick your vehicle segment, select transparent packages, and reserve a real-time bay window in under 60 seconds.",
    eta: "Instant Confirmation",
  },
  {
    step: "02",
    title: "Doorstep Pickup / Bay Check-In",
    subtitle: "Insured flatbed or valet",
    detail:
      "Complimentary doorstep pickup within 10 km with 360° walkaround photos and sealed key-tag tracking.",
    eta: "Within 45 Mins",
  },
  {
    step: "03",
    title: "Digital Photo & Video Inspection",
    subtitle: "Approve every rupee first",
    detail:
      "Receive a live 50-point inspection link with Green/Amber/Red health tags, part photos, and itemized OEM quotes before any extra work begins.",
    eta: "Live WhatsApp / Web Link",
  },
  {
    step: "04",
    title: "Road Test & Delivery",
    subtitle: "Torque-verified & sanitized",
    detail:
      "Master technician QC road test, OBD fault clearance, digital invoice with 12-month warranty, and doorstep drop-off.",
    eta: "Same-Day Turnaround",
  },
];

export interface InspectionItem {
  id: string;
  component: string;
  measurement: string;
  status: "green" | "amber" | "red";
  statusLabel: string;
  note: string;
  estimatedCost?: number;
}

export const SAMPLE_INSPECTION_ITEMS: InspectionItem[] = [
  {
    id: "insp-1",
    component: "12V AGM Battery Health",
    measurement: "12.7V | 92% SoH",
    status: "green",
    statusLabel: "Healthy",
    note: "Load test passed. Alternator ripple within OEM 14.1V spec.",
  },
  {
    id: "insp-2",
    component: "Rear Tire Tread Depth",
    measurement: "3.4 mm remaining",
    status: "amber",
    statusLabel: "Monitor Soon",
    note: "Safe for ~6,000 km. Recommend rotation & alignment at next visit.",
    estimatedCost: 1200,
  },
  {
    id: "insp-3",
    component: "Front Brake Pads & Rotor Lip",
    measurement: "2.1 mm pad | 1.4 mm lip",
    status: "red",
    statusLabel: "Needs Replacement",
    note: "Wear indicator close to contact. Photo attached for immediate approval.",
    estimatedCost: 3499,
  },
  {
    id: "insp-4",
    component: "Engine Coolant Freeze/Boil Point",
    measurement: "-35°C / 128°C",
    status: "green",
    statusLabel: "Healthy",
    note: "Clean OAT coolant, zero pressure loss at 1.4 bar.",
  },
];

export interface CustomerReview {
  id: string;
  customer: string;
  vehicle: string;
  repairTag: string;
  rating: number;
  quote: string;
  date: string;
}

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: "rev-1",
    customer: "Rohan Deshmukh",
    vehicle: "2021 Volkswagen Virtus GT",
    repairTag: "Brake Noise & Rotor Overhaul",
    rating: 5,
    quote:
      "They sent a video showing my warped front rotor runout on a dial gauge before touching anything. Zero steering vibration since.",
    date: "2 days ago",
  },
  {
    id: "rev-2",
    customer: "Ananya Iyer",
    vehicle: "2020 Hyundai Creta SX(O)",
    repairTag: "AC Cooling & Condenser Flush",
    rating: 5,
    quote:
      "Dealer wanted to replace the whole compressor. AUTOCare diagnosed a clogged expansion valve & recharged R134a for a third of the cost.",
    date: "1 week ago",
  },
  {
    id: "rev-3",
    customer: "Vikramaditya Nair",
    vehicle: "2022 Tata Nexon EV Max",
    repairTag: "30,000 km Periodic Service",
    rating: 5,
    quote:
      "Doorstep pickup was punctual, the digital 50-point report was crystal clear, and my car came back cleaner than delivery day.",
    date: "2 weeks ago",
  },
];

