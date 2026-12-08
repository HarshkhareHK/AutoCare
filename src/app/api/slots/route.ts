import { NextResponse } from "next/server";
import { listBookingsForDate } from "@/lib/workshop-db";
import { OPERATING_SLOTS, WORKSHOP_BAYS } from "@/types/database";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date =
    searchParams.get("date") ?? new Date().toISOString().split("T")[0];

  const bookings = await listBookingsForDate(date);

  const slots = OPERATING_SLOTS.map((time) => {
    const bookedBays = bookings
      .filter((b) => b.slot_time === time)
      .map((b) => b.bay_number);
    const availableBays = WORKSHOP_BAYS.filter(
      (bay) => !bookedBays.includes(bay.bayNumber)
    );
    return {
      time,
      availableCount: availableBays.length,
      totalBays: WORKSHOP_BAYS.length,
      availableBays,
      isFull: availableBays.length === 0,
    };
  });

  return NextResponse.json({ date, slots });
}

