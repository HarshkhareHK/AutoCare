import { NextResponse } from "next/server";
import { createBookingWithJobCard } from "@/lib/workshop-db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.full_name || !body.phone || !body.reg_number || !body.slot_date || !body.slot_time) {
      return NextResponse.json(
        { error: "Missing required booking fields." },
        { status: 400 }
      );
    }

    const result = await createBookingWithJobCard(body);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create booking";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

