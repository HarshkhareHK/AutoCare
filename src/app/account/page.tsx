import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Wrench,
  CalendarClock,
  ClipboardList,
  LogOut,
  User,
  ArrowLeft,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const fullName =
    (user.user_metadata?.full_name as string | undefined) || "Valued Customer";
  const phone =
    (user.user_metadata?.phone as string | undefined) || "Not provided";

  async function signOut() {
    "use server";
    const serverSupabase = await createClient();
    await serverSupabase.auth.signOut();
    redirect("/login");
  }

  return (
    <div className="bg-hud-grid min-h-screen bg-[#F8FAFC] px-4 py-8 text-slate-900 dark:bg-[#090B0E] dark:text-white sm:px-6">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6 dark:border-white/10">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#00D2FF]/40 bg-[#00D2FF]/15 text-[#0099CC] dark:text-[#00D2FF]">
              <Wrench className="h-5 w-5" />
            </div>
            <div>
              <span className="font-mono-num text-[11px] font-semibold uppercase tracking-widest text-[#0099CC] dark:text-[#00D2FF]">
                AUTOCare Customer Portal
              </span>
              <h1 className="font-display text-2xl font-bold">
                Welcome, {fullName}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-[#00D2FF]/50 dark:border-white/10 dark:bg-[#11151C] dark:text-slate-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Website</span>
            </Link>
            <form action={signOut}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-500/20 dark:text-rose-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </form>
          </div>
        </div>

        {/* Profile & Quick Actions */}
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#11151C]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0099CC] dark:text-[#00D2FF]">
              <User className="h-4 w-4" />
              <span>Profile Details</span>
            </div>
            <div className="mt-4 space-y-2.5 text-sm">
              <div>
                <span className="block text-xs text-slate-500 dark:text-slate-400">
                  Name
                </span>
                <span className="font-semibold">{fullName}</span>
              </div>
              <div>
                <span className="block text-xs text-slate-500 dark:text-slate-400">
                  Email
                </span>
                <span className="font-mono-num text-xs">{user.email}</span>
              </div>
              <div>
                <span className="block text-xs text-slate-500 dark:text-slate-400">
                  Phone
                </span>
                <span className="font-mono-num text-xs">{phone}</span>
              </div>
            </div>
          </div>

          <Link
            href="/book"
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-[#00D2FF]/50 dark:border-white/10 dark:bg-[#11151C]"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#00D2FF]/15 text-[#0099CC] dark:text-[#00D2FF]">
                <CalendarClock className="h-5 w-5" />
              </div>
              <h2 className="font-display mt-4 text-lg font-bold">
                Service Slot Bookings
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Schedule a new bay slot or manage upcoming doorstep pickups.
              </p>
            </div>
            <span className="mt-4 text-xs font-semibold text-[#0099CC] dark:text-[#00D2FF]">
              Open Bookings →
            </span>
          </Link>

          <Link
            href="/job-cards"
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-[#00D2FF]/50 dark:border-white/10 dark:bg-[#11151C]"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-[#F59E0B]">
                <ClipboardList className="h-5 w-5" />
              </div>
              <h2 className="font-display mt-4 text-lg font-bold">
                Active Job Cards
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                View 50-point inspection photos, technician notes &amp; invoices.
              </p>
            </div>
            <span className="mt-4 text-xs font-semibold text-[#0099CC] dark:text-[#00D2FF]">
              View Job Cards →
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}

