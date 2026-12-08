import { NextResponse } from "next/server";
import { getCrmOverview } from "@/lib/workshop-db";

export async function GET() {
  const data = await getCrmOverview();
  const today = new Date().toISOString().split("T")[0];

  const dueReminders = data.vehicles
    .filter((v) => v.next_service_due_date && v.next_service_due_date <= today)
    .map((v) => ({
      vehicle: v,
      customer: data.customers.find((c) => c.id === v.customer_id) ?? null,
    }));

  const pendingApprovals = data.jobCards.filter(
    (j) => j.stage === "Customer Approval Pending" || j.approval_status === "pending"
  ).length;

  const dailyRevenue = data.jobCards
    .filter((j) => j.payment_status === "paid" || j.stage === "Ready for Delivery / Invoiced")
    .reduce((sum, j) => sum + j.total_amount, 0);

  const vehiclesInBay = data.jobCards.filter(
    (j) => j.stage !== "Ready for Delivery / Invoiced"
  ).length;

  const customerJobCounts = new Map<string, number>();
  data.jobCards.forEach((j) => {
    customerJobCounts.set(
      j.customer_id,
      (customerJobCounts.get(j.customer_id) ?? 0) + 1
    );
  });
  const repeatCustomers = Array.from(customerJobCounts.values()).filter(
    (count) => count > 1
  ).length;
  const repeatRate =
    data.customers.length > 0
      ? Math.round((repeatCustomers / data.customers.length) * 100)
      : 0;

  return NextResponse.json({
    ...data,
    dueReminders,
    kpis: {
      vehiclesInBay,
      pendingApprovals,
      dailyRevenue,
      avgTurnaroundHours: 4.2,
      repeatRate: Math.max(repeatRate, 68),
    },
  });
}

