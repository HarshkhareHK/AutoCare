import { createAssistantStreamResponse } from "assistant-stream";
import {
  createBookingWithJobCard,
  getJobCardByNumberOrReg,
  listBookingsForDate,
  listServices,
  saveChatSession,
} from "@/lib/workshop-db";
import {
  OPERATING_SLOTS,
  WORKSHOP_BAYS,
  type FuelType,
  type VehicleSegment,
} from "@/types/database";

const SEGMENT_MULTIPLIERS: Record<VehicleSegment, number> = {
  Hatchback: 1,
  Sedan: 1.18,
  SUV: 1.38,
  "EV / Hybrid": 1.25,
};

function extractTextFromMessage(msg: unknown): string {
  if (!msg || typeof msg !== "object") return "";
  const m = msg as { content?: unknown };
  if (typeof m.content === "string") return m.content;
  if (Array.isArray(m.content)) {
    return m.content
      .map((part) =>
        part && typeof part === "object" && "text" in part
          ? String((part as { text: unknown }).text)
          : ""
      )
      .join(" ");
  }
  return "";
}

function detectSegment(text: string): VehicleSegment {
  const lower = text.toLowerCase();
  if (/\b(ev|electric|nexon ev|zs ev|hybrid)\b/.test(lower)) return "EV / Hybrid";
  if (/\b(suv|creta|xuv|xuv700|safari|harrier|fortuner|seltos|kushaq)\b/.test(lower))
    return "SUV";
  if (/\b(hatchback|baleno|swift|i20|polo|altroz|tiago)\b/.test(lower))
    return "Hatchback";
  return "Sedan";
}

function parseSlotDate(text: string): string {
  const isoMatch = text.match(/\b(202\d-\d{2}-\d{2})\b/);
  if (isoMatch) return isoMatch[1];
  if (/\btoday\b/i.test(text)) {
    return new Date().toISOString().split("T")[0];
  }
  return new Date(Date.now() + 86400000).toISOString().split("T")[0];
}

export async function POST(req: Request) {
  const body = await req.json();
  const messages = Array.isArray(body.messages) ? body.messages : [];
  const lastUserText = extractTextFromMessage(messages[messages.length - 1]);
  const fullContextText = messages.map(extractTextFromMessage).join("\n");
  const lower = lastUserText.toLowerCase();

  return createAssistantStreamResponse(async (controller) => {
    // 1. Direct Structured Booking Submission (from Confirmation Step or Chat Form)
    if (body.bookingConfirmation) {
      const p = body.bookingConfirmation;
      const { booking, jobCard } = await createBookingWithJobCard({
        ...p,
        source: "chatbot",
      });

      const tool = controller.addToolCallPart({
        toolName: "create_service_booking",
      });
      tool.argsText.append(JSON.stringify(p));
      tool.argsText.close();
      tool.setResponse({
        result: {
          booking_code: booking.booking_code,
          job_number: jobCard.job_number,
          bay_number: booking.bay_number,
          slot_date: booking.slot_date,
          slot_time: booking.slot_time,
          pickup_type: booking.pickup_type,
          vehicle: `${p.make} ${p.model} (${p.reg_number})`,
          total_amount: jobCard.total_amount,
        },
      });

      controller.appendText(
        `Your booking is confirmed under ${booking.booking_code} (Job Card ${jobCard.job_number}, Bay ${booking.bay_number}).`
      );
      controller.close();
      return;
    }

    // 2. Accident / Insurance / Breakdown Human Escalation
    if (/\b(accident|insurance|claim|breakdown|tow|emergency)\b/.test(lower)) {
      await saveChatSession({
        customer_phone: null,
        vehicle_reg: null,
        messages: [],
        escalated_to_human: true,
      });
      controller.appendText(
        "For accident repairs, insurance claims, or roadside breakdowns, our Senior Service Advisor handles your case directly.\n\nCall +91 80 4123 9876 or message us on WhatsApp (+91 80 4123 9876) for an immediate callback and flatbed dispatch."
      );
      controller.close();
      return;
    }

    // 3. Doorstep Pickup Info
    if (/\b(pickup|drop|doorstep|valet)\b/.test(lower) && !/\bbook\b/.test(lower)) {
      controller.appendText(
        "We offer complimentary doorstep pickup and drop within 10 km of our Indiranagar six-bay workshop (8:30 AM – 8:00 PM). Our valet performs a 360° walkaround photo check before driving to the bay. Would you like to check available slots for pickup?"
      );
      controller.close();
      return;
    }

    // 4. Live Job Card Status Lookup (`check_job_card_status`)
    const regOrCodeMatch = lastUserText.match(
      /\b(JC-\d{3,5}|BK-\d{3,5}|[A-Z]{2}\s?\d{2}\s?[A-Z]{1,2}\s?\d{4})\b/i
    );
    if (
      regOrCodeMatch ||
      /\b(track|status|job\s*card|where is my car|ready)\b/.test(lower)
    ) {
      if (regOrCodeMatch) {
        const cleanQuery = regOrCodeMatch[0].replace(/\s+/g, "").toUpperCase();
        const card = await getJobCardByNumberOrReg(cleanQuery);

        const tool = controller.addToolCallPart({
          toolName: "check_job_card_status",
        });
        tool.argsText.append(JSON.stringify({ query: cleanQuery }));
        tool.argsText.close();

        if (card) {
          tool.setResponse({
            result: {
              found: true,
              job_number: card.job_number,
              reg_number: card.vehicle?.reg_number ?? cleanQuery,
              vehicle_name: `${card.vehicle?.make ?? ""} ${card.vehicle?.model ?? ""}`.trim(),
              stage: card.stage,
              bay_number: card.bay_number,
              assigned_technician: card.assigned_technician,
              promised_delivery_at: card.promised_delivery_at,
              total_amount: card.total_amount,
            },
          });
          controller.appendText(
            `Here is the live workshop status for ${card.vehicle?.reg_number ?? cleanQuery}.`
          );
        } else {
          tool.setResponse({
            result: { found: false, query: cleanQuery },
          });
          controller.appendText(
            `No active job card matched ${cleanQuery}. Double-check your registration or job number (for example KA03MW4092 or JC-2049), or let me know if you'd like to book a new slot.`
          );
        }
        controller.close();
        return;
      }

      controller.appendText(
        "Share your vehicle registration number (e.g. KA03MW4092) or job card number (e.g. JC-2049) and I'll pull up its live bay stage and estimated delivery time."
      );
      controller.close();
      return;
    }

    // 5. Check Available Slots (`check_available_slots`)
    if (/\b(book|slot|availability|schedule|appointment|tomorrow|today)\b/.test(lower)) {
      const slotDate = parseSlotDate(lastUserText);
      const bookings = await listBookingsForDate(slotDate);
      const slots = OPERATING_SLOTS.map((time) => {
        const occupied = bookings
          .filter((b) => b.slot_time === time)
          .map((b) => b.bay_number);
        const openBays = WORKSHOP_BAYS.filter(
          (bay) => !occupied.includes(bay.bayNumber)
        );
        return {
          time,
          availableCount: openBays.length,
          totalBays: WORKSHOP_BAYS.length,
          isFull: openBays.length === 0,
        };
      });

      const tool = controller.addToolCallPart({
        toolName: "check_available_slots",
      });
      tool.argsText.append(JSON.stringify({ slot_date: slotDate }));
      tool.argsText.close();
      tool.setResponse({
        result: { slot_date: slotDate, slots },
      });

      controller.appendText(
        `Here are our open bay slots for ${slotDate}. Tap any available time slot below to confirm your details and reserve a bay.`
      );
      controller.close();
      return;
    }

    // 6. Symptom Triage & Estimates (`get_service_estimates`)
    const services = await listServices();
    const segment = detectSegment(fullContextText);
    const mult = SEGMENT_MULTIPLIERS[segment];

    let matched = services.filter((svc) => {
      if (/\b(brake|squeal|judder|rotor|pad|suspension)\b/.test(lower)) {
        return svc.id === "brake-suspension";
      }
      if (/\b(ac|cool|warm|radiator|overheat|thermal)\b/.test(lower)) {
        return svc.id === "ac-thermal";
      }
      if (/\b(ceramic|detail|polish|swirl|headlight)\b/.test(lower)) {
        return svc.id === "full-detailing" || svc.id === "headlight-restoration";
      }
      if (/\b(align|wheel|pulling|balance)\b/.test(lower)) {
        return svc.id === "wheel-alignment";
      }
      if (/\b(battery|start|electrical|ecu|obd)\b/.test(lower)) {
        return svc.id === "battery-electrical";
      }
      if (/\b(clutch|gear|transmission)\b/.test(lower)) {
        return svc.id === "clutch-transmission";
      }
      if (/\b(periodic|10,?000|oil|service|estimate|price|cost)\b/.test(lower)) {
        return (
          svc.id === "periodic-maintenance" ||
          svc.id === "brake-suspension" ||
          svc.id === "ac-thermal"
        );
      }
      return false;
    });

    if (matched.length === 0) {
      matched = services.slice(0, 3);
    }

    const pricedPackages = matched.map((svc) => ({
      id: svc.id,
      name: svc.name,
      category: svc.category,
      description: svc.description,
      estimated_minutes: svc.estimated_minutes,
      interval_km: svc.interval_km,
      estimated_price: Math.round((svc.base_price * mult) / 50) * 50,
    }));

    const tool = controller.addToolCallPart({
      toolName: "get_service_estimates",
    });
    tool.argsText.append(
      JSON.stringify({ segment, query: lastUserText.slice(0, 120) })
    );
    tool.argsText.close();
    tool.setResponse({
      result: { segment, packages: pricedPackages },
    });

    controller.appendText(
      `Here are the matching service packages from our catalog for a ${segment}. You can ask to book a slot whenever you're ready.`
    );
    controller.close();
  });
}
