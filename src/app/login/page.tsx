"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Lock,
  Shield,
  Sparkles,
  User,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { DEMO_ACCOUNTS } from "@/lib/clinic-config";
import { useClinic } from "@/components/ClinicProvider";

function LoginFormContent() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, refreshAuth, toast } = useClinic();

  const initialRole = params.get("role") === "admin" ? "admin" : "patient";
  const [role, setRole] = useState<"patient" | "admin">(initialRole);
  const [mode, setMode] = useState<"login" | "signup">("login");

  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setRole(params.get("role") === "admin" ? "admin" : "patient");
    setMode("login");
  }, [params]);

  useEffect(() => {
    if (user) {
      router.replace(user.role === "admin" ? "/admin" : "/patient");
    }
  }, [user, router]);

  function fillDemo(targetRole: "patient" | "admin") {
    const creds = DEMO_ACCOUNTS[targetRole];
    setRole(targetRole);
    setMode("login");
    setIdentifier(creds.email);
    setPassword(creds.password);
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint =
        mode === "signup" && role === "patient"
          ? "/api/auth/signup"
          : "/api/auth/login";
      const payload =
        mode === "signup" && role === "patient"
          ? { name, email: identifier, phone, password }
          : { identifier, password, expectedRole: role };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        return;
      }

      await refreshAuth();
      toast(
        mode === "signup"
          ? "Welcome! Your patient account is ready."
          : `Signed in as ${data.user.name}.`
      );
      router.push(data.user.role === "admin" ? "/admin" : "/patient");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-[#F0FDFA] via-[#F8FAFC] to-white px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/">
            <BrandLogo />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0F766E]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Site
          </Link>
        </div>

        <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xl shadow-teal-950/5">
          {/* Role Switcher */}
          <div className="grid grid-cols-2 border-b border-slate-100 bg-slate-50/70 p-1.5">
            <button
              type="button"
              onClick={() => {
                setRole("patient");
                setError("");
              }}
              className={`flex items-center justify-center gap-2 rounded-2xl py-2.5 text-sm font-bold transition ${
                role === "patient"
                  ? "bg-white text-[#0F766E] shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <User className="h-4 w-4" />
              Patient Login
            </button>
            <button
              type="button"
              onClick={() => {
                setRole("admin");
                setMode("login");
                setError("");
              }}
              className={`flex items-center justify-center gap-2 rounded-2xl py-2.5 text-sm font-bold transition ${
                role === "admin"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Shield className="h-4 w-4" />
              Admin Login
            </button>
          </div>

          <div className="p-6 sm:p-8">
            <h1 className="font-display text-2xl font-extrabold text-slate-900">
              {role === "admin"
                ? "Doctor / Admin Portal"
                : mode === "signup"
                ? "Create Patient Account"
                : "Patient Portal Sign In"}
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              {role === "admin"
                ? "Manage appointments, live fees, gallery, reviews, and clinic hours."
                : "Track your visits, reschedule, and download prescriptions or invoices."}
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {mode === "signup" && role === "patient" && (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Rohan Joshi"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-teal-500/20"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-teal-500/20"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  {role === "admin"
                    ? "Admin Email"
                    : mode === "signup"
                    ? "Email Address"
                    : "Email or Mobile Number"}
                </label>
                <input
                  type={mode === "signup" ? "email" : "text"}
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={
                    role === "admin"
                      ? DEMO_ACCOUNTS.admin.email
                      : "email@example.com or 98XXXXXXXX"
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-teal-500/20"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-teal-500/20"
                />
              </div>

              {error && (
                <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0b5a54] disabled:opacity-60"
              >
                <Lock className="h-4 w-4" />
                {loading
                  ? "Signing in..."
                  : mode === "signup" && role === "patient"
                  ? "Create Account"
                  : "Sign In"}
              </button>
            </form>

            {role === "patient" && (
              <p className="mt-4 text-center text-xs text-slate-600">
                {mode === "login" ? (
                  <>
                    New patient?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setMode("signup");
                        setError("");
                      }}
                      className="font-bold text-[#0F766E] hover:underline"
                    >
                      Create an account
                    </button>
                  </>
                ) : (
                  <>
                    Already registered?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setMode("login");
                        setError("");
                      }}
                      className="font-bold text-[#0F766E] hover:underline"
                    >
                      Sign in
                    </button>
                  </>
                )}
              </p>
            )}

            {/* Demo Preview Credentials */}
            <div className="mt-6 rounded-2xl border border-teal-100 bg-[#F0FDFA] p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-[#0F766E] uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                Demo Preview Credentials
              </p>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => fillDemo("patient")}
                  className="rounded-xl border border-teal-200 bg-white p-2.5 text-left text-[11px] transition hover:border-[#0F766E]"
                >
                  <span className="block font-bold text-slate-900">
                    Patient Demo
                  </span>
                  <span className="block truncate text-slate-500">
                    {DEMO_ACCOUNTS.patient.email}
                  </span>
                  <span className="block font-mono text-slate-700">
                    {DEMO_ACCOUNTS.patient.password}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo("admin")}
                  className="rounded-xl border border-slate-200 bg-white p-2.5 text-left text-[11px] transition hover:border-slate-400"
                >
                  <span className="block font-bold text-slate-900">
                    Admin Demo
                  </span>
                  <span className="block truncate text-slate-500">
                    {DEMO_ACCOUNTS.admin.email}
                  </span>
                  <span className="block font-mono text-slate-700">
                    {DEMO_ACCOUNTS.admin.password}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-sm text-slate-500">
          Loading login portal...
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
