import { NextResponse } from "next/server";
import {
  addCustomerVehicle,
  getAccountPortalData,
  updateBookingRecord,
  updateCustomerProfile,
} from "@/lib/workshop-db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const email = searchParams.get("email");
  const phone = searchParams.get("phone");
  const fullName = searchParams.get("name");

  const data = await getAccountPortalData({ email, phone, fullName });
  return NextResponse.json(data);
}

export async function PATCH(request: Request) {
  const body = await request.json();

  if (body.action === "update_profile" && body.customerId) {
    const updated = await updateCustomerProfile(body.customerId, body.updates);
    return NextResponse.json({ customer: updated });
  }

  if (body.action === "update_booking" && body.bookingId) {
    const updated = await updateBookingRecord(body.bookingId, body.updates);
    return NextResponse.json({ booking: updated });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}

export async function POST(request: Request) {
  const body = await request.json();
  if (body.action === "add_vehicle" && body.vehicle) {
    const vehicle = await addCustomerVehicle(body.vehicle);
    return NextResponse.json({ vehicle }, { status: 201 });
  }
  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}

