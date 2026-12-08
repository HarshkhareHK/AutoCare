import { NextResponse } from "next/server";
import {
  createBookingWithJobCard,
  getJobCardByNumberOrReg,
  listServices,
  saveChatSession,
} from "@/lib/workshop-db";
import type { ChatMessage } from "@/types/database";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const message: string = (body.message ?? "").trim();
    const action: string | undefined = body.action;
    const history: ChatMessage[] = Array.isArray(body.history)
      ? body.history
      : [];

    if (!message && !action) {
      return NextResponse.json({ error: "Empty message" }, { status: 400 });
    }

    // 1. Direct Booking Submission from Conversational Flow
    if (action === "create_booking" && body.bookingPayload) {
      const { booking, jobCard } = await createBookingWithJobCard({
        ...body.bookingPayload,
        source: "chatbot",
      });

      const reply: ChatMessage = {
        id: `msg-${Date.now()}`,
        role: "assistant",
        actionType: "booking_created",
        timestamp: new Date().toISOString(),
        content: `Slot confirmed! Booking **${booking.booking_code}** & Job Card **${jobCard.job_number}** are scheduled for **${booking.slot_date} at ${booking.slot_time}** (Bay ${booking.bay_number}). Track live progress anytime at /track/${jobCard.job_number}.`,
      };

      await saveChatSession({
        customer_phone: body.bookingPayload.phone ?? null,
        vehicle_reg: body.bookingPayload.reg_number ?? null,
        messages: [...history, reply],
        escalated_to_human: false,
      });

      return NextResponse.json({ reply, booking, jobCard });
    }

    // 2. Human Advisor Escalation
    if (action === "escalate") {
      const reply: ChatMessage = {
        id: `msg-${Date.now()}`,
        role: "assistant",
        actionType: "escalated",
        timestamp: new Date().toISOString(),
        content:
          "I've escalated your chat transcript to our Senior Service Advisor queue. A specialist will call you back within 10 minutes (or call +91 80 4123 9876 for immediate roadside assistance).",
      };

      await saveChatSession({
        customer_phone: body.phone ?? null,
        vehicle_reg: body.vehicleReg ?? null,
        messages: [...history, reply],
        escalated_to_human: true,
      });

      return NextResponse.json({ reply, escalated: true });
    }

    // 3. Job Card / Vehicle Registration Status Lookup
    const regOrJobMatch = message.match(
      /\b(JC-\d{3,5}|BK-\d{3,5}|[A-Z]{2}\s?\d{2}\s?[A-Z]{1,2}\s?\d{4})\b/i
    );
    if (
      regOrJobMatch ||
      /status|track|job\s*card|where is my car|ready/i.test(message)
    ) {
      if (regOrJobMatch) {
        const cleanQuery = regOrJobMatch[0].replace(/\s+/g, "").toUpperCase();
        const card = await getJobCardByNumberOrReg(cleanQuery);
        if (card) {
          const reply: ChatMessage = {
            id: `msg-${Date.now()}`,
            role: "assistant",
            actionType: "status_lookup",
            timestamp: new Date().toISOString(),
            content: `**${card.vehicle?.make ?? ""} ${card.vehicle?.model ?? ""} (${card.vehicle?.reg_number ?? cleanQuery})** — Job Card **${card.job_number}** is currently in **${card.stage}** (Bay ${card.bay_number ?? "TBD"}, Tech: ${card.assigned_technician ?? "Assigned"}). Estimated delivery: **${card.promised_delivery_at}**. Total: ₹${card.total_amount.toLocaleString("en-IN")}. View/approve items at /track/${card.job_number}.`,
          };
          return NextResponse.json({ reply, jobCard: card });
        }
        return NextResponse.json({
          reply: {
            id: `msg-${Date.now()}`,
            role: "assistant",
            timestamp: new Date().toISOString(),
            content: `I couldn't find an active job card for **${cleanQuery}**. Please double-check the registration or job number (e.g. \`KA03MW4092\` or \`JC-2049\`), or I can help you book a new slot!`,
          },
        });
      }

      return NextResponse.json({
        reply: {
          id: `msg-${Date.now()}`,
          role: "assistant",
          timestamp: new Date().toISOString(),
          content:
            "Sure! Please share your **Vehicle Registration Number** (e.g. `KA03MW4092`) or **Job Card Number** (e.g. `JC-2049`) and I'll pull up your live bay status.",
        },
      });
    }

    // 4. Symptom Triage & Estimate Helper
    const services = await listServices();
    const lower = message.toLowerCase();

    if (/brake|squeal|grind|judder|vibration|rotor|pad|suspension|clunk/.test(lower)) {
      const pkg = services.find((s) => s.id === "brake-suspension") ?? services[1];
      return NextResponse.json({
        reply: {
          id: `msg-${Date.now()}`,
          role: "assistant",
          actionType: "estimate",
          timestamp: new Date().toISOString(),
          content: `Squealing or steering judder under braking usually indicates **worn brake pads (<3 mm)**, **glazed/warped brake rotors**, or **contaminated DOT 4 fluid**. I recommend our **${pkg.name}** (starting ₹${pkg.base_price.toLocaleString("en-IN")}, ~${pkg.estimated_minutes} mins). Would you like to book a bay slot for this?`,
        },
        suggestedServiceId: pkg.id,
      });
    }

    if (/ac|cool|warm air|refrigerant|overheat|radiator|temp/.test(lower)) {
      const pkg = services.find((s) => s.id === "ac-thermal") ?? services[2];
      return NextResponse.json({
        reply: {
          id: `msg-${Date.now()}`,
          role: "assistant",
          actionType: "estimate",
          timestamp: new Date().toISOString(),
          content: `Weak AC cooling or rising temperatures often point to **low refrigerant charge**, a **clogged condenser**, or **coolant pressure loss**. Our **${pkg.name}** (starting ₹${pkg.base_price.toLocaleString("en-IN")}) includes R134a/R1234yf recovery, condenser foam flush & pressure test. Want to reserve a slot?`,
        },
        suggestedServiceId: pkg.id,
      });
    }

    if (/ceramic|detail|polish|swirl|scratch|wash|headlight/.test(lower)) {
      const pkg = services.find((s) => s.id === "full-detailing") ?? services[3];
      return NextResponse.json({
        reply: {
          id: `msg-${Date.now()}`,
          role: "assistant",
          actionType: "estimate",
          timestamp: new Date().toISOString(),
          content: `For mirror-gloss restoration, we offer **${pkg.name}** (starting ₹${pkg.base_price.toLocaleString("en-IN")}) with 3-stage paint correction, 9H ceramic armor & 160°C dry-steam engine bay cleaning. Shall I open a detailing bay slot for you?`,
        },
        suggestedServiceId: pkg.id,
      });
    }

    if (/periodic|service|oil|filter|maintenance|creta|xuv|virtus|nexon|baleno/.test(lower)) {
      const pkg = services.find((s) => s.id === "periodic-maintenance") ?? services[0];
      return NextResponse.json({
        reply: {
          id: `msg-${Date.now()}`,
          role: "assistant",
          actionType: "estimate",
          timestamp: new Date().toISOString(),
          content: `Our **${pkg.name}** (starting ₹${pkg.base_price.toLocaleString("en-IN")}) includes OEM-spec synthetic oil, genuine filters, OBD-II ECU scan, and a photo-verified 50-point inspection. Tap **"Book via Chat"** below to reserve a bay in 30 seconds!`,
        },
        suggestedServiceId: pkg.id,
      });
    }

    if (/insurance|accident|breakdown|tow|emergency|claim/.test(lower)) {
      return NextResponse.json({
        reply: {
          id: `msg-${Date.now()}`,
          role: "assistant",
          timestamp: new Date().toISOString(),
          content:
            "For urgent breakdowns or insurance claims, I can connect you directly to our Senior Service Advisor with your chat transcript. Click **\"Escalate to Advisor\"** below or call **+91 80 4123 9876**.",
        },
      });
    }

    return NextResponse.json({
      reply: {
        id: `msg-${Date.now()}`,
        role: "assistant",
        timestamp: new Date().toISOString(),
        content:
          "I'm your **AUTOCare AI Service Advisor**. I can help you:\n• **Diagnose symptoms** & give ballpark OEM estimates (e.g. brake noise, AC cooling, periodic service)\n• **Book a bay slot** right here in chat\n• **Track live Job Card status** (just share a Reg No. like `KA03MW4092` or `JC-2049`)",
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Chat processing error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

