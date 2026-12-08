import { NextResponse } from "next/server";
import { getJobCardByNumberOrReg, listJobCards } from "@/lib/workshop-db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q");

  if (q) {
    const match = await getJobCardByNumberOrReg(q);
    return NextResponse.json({ jobCard: match });
  }

  const jobCards = await listJobCards();
  return NextResponse.json({ jobCards });
}

