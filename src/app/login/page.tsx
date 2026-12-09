"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type AuthMode = "signin" | "signup" | "reset";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const supabase = createClient();

      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        router.push("/account");
        router.refresh();
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
            data: {
              full_name: fullName,
              phone,
              role: "customer",
            },
          },
        });
        if (error) throw error;

        if (data.session) {
          router.push("/account");
          router.refresh();
        } else {
          setSuccessMsg(
            "Account created. Check your email inbox to confirm your address before signing in."
          );
          setMode("signin");
        }
      } else if (mode === "reset") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth/callback?next=/account`,
        });
        if (error) throw error;
        setSuccessMsg(
          "Password reset link sent. Check your email inbox to set a new password."
        );
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Authentication failed. Check your email and password and try again.";
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[var(--paper)] px-4 py-8 text-[var(--ink)] sm:px-6">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="text-lg font-bold tracking-tight">AUTOCare</span>
          <span className="text-xs text-[var(--muted)]">Customer portal</span>
        </Link>

        <Link
          href="/"
          className="rounded-md border border-[var(--rule)] bg-[var(--panel)] px-3.5 py-1.5 text-xs font-semibold hover:border-[var(--ink)]"
        >
          Back to workshop
        </Link>
      </div>

      <div className="mx-auto my-10 w-full max-w-md rounded-lg border border-[var(--rule)] bg-[var(--panel)] p-7 sm:p-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {mode === "signin"
              ? "Sign in to AUTOCare"
              : mode === "signup"
              ? "Create a customer account"
              : "Reset your password"}
          </h1>
          <p className="mt-1.5 text-sm text-[var(--muted)]">
            {mode === "signin"
              ? "View your service history, bay bookings, and inspection reports."
              : mode === "signup"
              ? "Register once to track all your vehicles and bay reservations."
              : "Enter your email address to receive a password reset link."}
          </p>
        </div>

        {mode !== "reset" && (
          <div className="mt-6 grid grid-cols-2 gap-1 rounded-md border border-[var(--rule)] bg-[var(--paper)] p-1">
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className={`rounded py-1.5 text-xs font-semibold transition-colors ${
                mode === "signin"
                  ? "bg-[var(--panel)] text-[var(--ink)] shadow-2xs"
                  : "text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className={`rounded py-1.5 text-xs font-semibold transition-colors ${
                mode === "signup"
                  ? "bg-[var(--panel)] text-[var(--ink)] shadow-2xs"
                  : "text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              Create account
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="mt-5 flex items-start gap-2 rounded-md border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mt-5 flex items-start gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === "signup" && (
            <>
              <div>
                <label className="text-xs font-medium text-[var(--muted)]">
                  Full name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Rohan Deshmukh"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[var(--rule)] bg-[var(--paper)] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[var(--muted)]">
                  Mobile or WhatsApp
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="font-mono-num mt-1 w-full rounded-md border border-[var(--rule)] bg-[var(--paper)] px-3 py-2 text-sm"
                />
              </div>
            </>
          )}

          <div>
            <label className="text-xs font-medium text-[var(--muted)]">
              Email address
            </label>
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-md border border-[var(--rule)] bg-[var(--paper)] px-3 py-2 text-sm"
            />
          </div>

          {mode !== "reset" && (
            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-[var(--muted)]">
                  Password
                </label>
                {mode === "signin" && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode("reset");
                      setErrorMsg(null);
                      setSuccessMsg(null);
                    }}
                    className="text-xs font-medium text-[var(--signal)] hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <input
                type="password"
                required
                minLength={6}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-md border border-[var(--rule)] bg-[var(--paper)] px-3 py-2 text-sm"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[var(--signal)] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--signal-hover)] disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>
              {loading
                ? "Working..."
                : mode === "signin"
                ? "Sign in"
                : mode === "signup"
                ? "Create account"
                : "Send reset link"}
            </span>
          </button>

          {mode === "reset" && (
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className="w-full text-center text-xs font-medium text-[var(--muted)] hover:text-[var(--ink)]"
            >
              Back to sign in
            </button>
          )}
        </form>
      </div>

      <div className="text-center text-xs text-[var(--muted)]">
        AUTOCare — Indiranagar Workshop
      </div>
    </div>
  );
}
