import { NextResponse } from "next/server";
import { getJobCardByNumberOrReg, listJobCards, updateJobCardRecord } from "@/lib/workshop-db";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const all = await listJobCards();
  const found =
    all.find((j) => j.id === id) ?? (await getJobCardByNumberOrReg(id));

  if (!found) {
    return NextResponse.json({ error: "Job card not found" }, { status: 404 });
  }
  return NextResponse.json({ jobCard: found });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const updates = await request.json();
  const updated = await updateJobCardRecord(id, updates);

  if (!updated) {
    return NextResponse.json({ error: "Job card not found" }, { status: 404 });
  }
  return NextResponse.json({ jobCard: updated });
}

