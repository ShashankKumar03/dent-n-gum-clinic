"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  Calendar,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileText,
  LogOut,
  MessageCircle,
  Printer,
  RefreshCw,
  X,
  XCircle,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useClinic } from "@/components/ClinicProvider";
import { CLINIC_INFO } from "@/lib/clinic-config";
import { buildClinicChatUrl, generateDailyTimeSlots } from "@/lib/whatsapp";
import type { Appointment, CareReminder } from "@/lib/types";

const STATUS_BADGE: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-800",
  Confirmed: "bg-teal-100 text-[#0F766E]",
  Completed: "bg-emerald-100 text-emerald-800",
  Cancelled: "bg-rose-100 text-rose-700",
};

export default function PatientPortalPage() {
  const router = useRouter();
  const { user, authLoading, logout, openBooking, publicData, refreshPublicData, toast } =
    useClinic();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [reminders, setReminders] = useState<CareReminder[]>([]);
  const [loading, setLoading] = useState(true);

  const [rescheduleTarget, setRescheduleTarget] = useState<Appointment | null>(null);
  const [newDate, setNewDate] = useState("");
  const [newSlot, setNewSlot] = useState("");
  const [docTarget, setDocTarget] = useState<Appointment | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/appointments", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setAppointments(data.appointments || []);
        setReminders(data.careReminders || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.replace("/login?role=patient");
      } else {
        loadData();
      }
    }
  }, [authLoading, user, router, loadData]);

  const upcoming = useMemo(
    () =>
      appointments.filter(
        (a) => a.status === "Pending" || a.status === "Confirmed"
      ),
    [appointments]
  );

  const past = useMemo(
    () =>
      appointments.filter(
        (a) => a.status === "Completed" || a.status === "Cancelled"
      ),
    [appointments]
  );

  const rescheduleSlots = useMemo(
    () => (newDate ? generateDailyTimeSlots(newDate, publicData.settings) : []),
    [newDate, publicData.settings]
  );

  async function handleCancel(apt: Appointment) {
    const res = await fetch(`/api/appointments/${apt.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "Cancelled" }),
    });
    if (res.ok) {
      toast(`Appointment ${apt.bookingId} cancelled.`, "info");
      await Promise.all([loadData(), refreshPublicData()]);
    } else {
      const d = await res.json();
      toast(d.error || "Could not cancel appointment.", "error");
    }
  }

  async function handleReschedule(e: React.FormEvent) {
    e.preventDefault();
    if (!rescheduleTarget || !newDate || !newSlot) return;
    const res = await fetch(`/api/appointments/${rescheduleTarget.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: newDate, timeSlot: newSlot }),
    });
    const d = await res.json();
    if (res.ok) {
      toast(`Rescheduled ${rescheduleTarget.bookingId} to ${newDate} at ${newSlot}.`);
      setRescheduleTarget(null);
      await Promise.all([loadData(), refreshPublicData()]);
    } else {
      toast(d.error || "Could not reschedule.", "error");
    }
  }

  if (authLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-sm text-slate-500">
        Loading your patient portal...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Portal Header */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/">
            <BrandLogo compact />
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs font-medium text-slate-600 sm:inline">
              Signed in as <strong className="text-slate-900">{user.name}</strong>
            </span>
            <button
              type="button"
              onClick={() => openBooking()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0b5a54]"
            >
              <Calendar className="h-3.5 w-3.5" />
              New Booking
            </button>
            <button
              type="button"
              onClick={async () => {
                await logout();
                router.push("/");
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Welcome Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-[#0F766E] to-[#14B8A6] p-6 text-white shadow-lg shadow-teal-900/15 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold tracking-wider text-teal-100 uppercase">
                Patient Portal
              </p>
              <h1 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">
                Hello, {user.name.split(" ")[0]}
              </h1>
              <p className="mt-1 text-sm text-teal-50">
                Manage upcoming visits, view prescriptions/invoices, and stay on
                top of your dental care reminders.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <a
                href={buildClinicChatUrl(
                  `Hello DENT 'N' GUM! This is ${user.name}. I have a question about my dental appointment.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#1da851]"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Support
              </a>
              <button
                type="button"
                onClick={loadData}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2.5 text-xs font-semibold text-white ring-1 ring-white/25 hover:bg-white/25"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Refresh
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Appointments List */}
          <div className="space-y-6 lg:col-span-8">
            <section>
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                <CalendarClock className="h-5 w-5 text-[#0F766E]" />
                Upcoming Appointments ({upcoming.length})
              </h2>

              {loading ? (
                <div className="mt-3 h-28 animate-pulse rounded-2xl bg-slate-200/70" />
              ) : upcoming.length === 0 ? (
                <div className="mt-3 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                  <p className="text-sm font-medium text-slate-600">
                    No upcoming appointments scheduled yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => openBooking()}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white"
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    Book Appointment
                  </button>
                </div>
              ) : (
                <div className="mt-3 space-y-3">
                  {upcoming.map((apt) => (
                    <div
                      key={apt.id}
                      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[#0F766E]">
                              {apt.bookingId}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                STATUS_BADGE[apt.status] || "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {apt.status}
                            </span>
                          </div>
                          <h3 className="mt-1.5 font-display text-base font-bold text-slate-900">
                            {apt.serviceName}
                          </h3>
                          <p className="mt-1 flex items-center gap-3 text-xs text-slate-600">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5 text-[#0F766E]" />
                              {apt.date}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5 text-[#0F766E]" />
                              {apt.timeSlot}
                            </span>
                          </p>
                          {apt.treatmentNotes && (
                            <p className="mt-2 rounded-xl bg-[#F0FDFA] px-3 py-2 text-xs text-slate-700">
                              <strong className="text-[#0F766E]">
                                Clinic Note:
                              </strong>{" "}
                              {apt.treatmentNotes}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setRescheduleTarget(apt);
                              setNewDate(apt.date);
                              setNewSlot("");
                            }}
                            className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0F766E] hover:text-[#0F766E]"
                          >
                            Reschedule
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCancel(apt)}
                            className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Cancel
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Past Visits & Notes */}
            <section>
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                Past Visits &amp; Records ({past.length})
              </h2>

              <div className="mt-3 space-y-3">
                {past.length === 0 ? (
                  <p className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-500">
                    Completed and past visits will appear here.
                  </p>
                ) : (
                  past.map((apt) => (
                    <div
                      key={apt.id}
                      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-slate-500">
                              {apt.bookingId}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                STATUS_BADGE[apt.status] || "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {apt.status}
                            </span>
                          </div>
                          <h3 className="mt-1 font-display text-base font-bold text-slate-900">
                            {apt.serviceName}
                          </h3>
                          <p className="text-xs text-slate-500">
                            {apt.date} • {apt.timeSlot}
                          </p>
                          {apt.prescriptionSummary && (
                            <p className="mt-2 text-xs leading-relaxed text-slate-600">
                              <strong>Rx / Care:</strong> {apt.prescriptionSummary}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setDocTarget(apt)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-[#F0FDFA] px-3 py-1.5 text-xs font-semibold text-[#0F766E] hover:bg-[#CCFBF1]"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            Prescription / Invoice
                          </button>
                          <button
                            type="button"
                            onClick={() => openBooking(apt.serviceId)}
                            className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            Book Again
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>

          {/* Care Reminders Sidebar */}
          <aside className="space-y-4 lg:col-span-4">
            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
                <Bell className="h-4.5 w-4.5 text-[#0F766E]" />
                Dental Care Reminders
              </h2>
              <div className="mt-4 space-y-3">
                {reminders.map((r) => (
                  <div
                    key={r.id}
                    className={`rounded-2xl border p-3.5 ${
                      r.priority === "followup"
                        ? "border-amber-200 bg-amber-50/60"
                        : "border-teal-100 bg-[#F0FDFA]/70"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-slate-900">
                        {r.title}
                      </p>
                      <span className="text-[10px] font-semibold text-slate-500">
                        {r.dueLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {r.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 text-xs text-slate-600 shadow-xs">
              <p className="font-display text-sm font-bold text-slate-900">
                Clinic Address
              </p>
              <p className="mt-1.5 leading-relaxed">{CLINIC_INFO.fullAddress}</p>
              <p className="mt-3 font-semibold text-slate-900">
                {CLINIC_INFO.hoursLabelWeekday}
              </p>
              <p>{CLINIC_INFO.hoursLabelSunday}</p>
              <a
                href={CLINIC_INFO.phoneHref}
                className="mt-3 inline-block font-bold text-[#0F766E] hover:underline"
              >
                Emergency: {CLINIC_INFO.phoneDisplay}
              </a>
            </div>
          </aside>
        </div>
      </main>

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleReschedule}
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Reschedule {rescheduleTarget.bookingId}
              </h3>
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {rescheduleTarget.serviceName}
            </p>
            <div className="mt-4">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                New Date
              </label>
              <input
                type="date"
                required
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Select Time Slot
              </label>
              <div className="grid max-h-44 grid-cols-3 gap-2 overflow-y-auto">
                {rescheduleSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setNewSlot(slot)}
                    className={`rounded-lg border py-2 text-xs font-semibold ${
                      newSlot === slot
                        ? "border-[#0F766E] bg-[#0F766E] text-white"
                        : "border-slate-200 bg-white text-slate-700 hover:border-teal-300"
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!newSlot}
                className="rounded-xl bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
              >
                Confirm New Slot
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Printable Prescription / Invoice Preview */}
      {docTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-display text-lg font-extrabold text-[#0F766E]">
                  {CLINIC_INFO.brandName}
                </h3>
                <p className="text-xs text-slate-500">
                  {CLINIC_INFO.doctorName} • {CLINIC_INFO.phoneDisplay}
                </p>
                <p className="text-[11px] text-slate-400">
                  {CLINIC_INFO.shortAddress}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDocTarget(null)}
                className="no-print rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between rounded-xl bg-slate-50 p-3">
                <div>
                  <p className="text-slate-500">Patient</p>
                  <p className="font-bold text-slate-900">
                    {docTarget.patientName}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-slate-500">Booking ID</p>
                  <p className="font-mono font-bold text-[#0F766E]">
                    {docTarget.bookingId}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-3">
                <p className="font-bold text-slate-900">
                  Treatment: {docTarget.serviceName}
                </p>
                <p className="mt-0.5 text-slate-500">
                  Date: {docTarget.date} • {docTarget.timeSlot}
                </p>
                {docTarget.treatmentNotes && (
                  <p className="mt-2 text-slate-700">
                    <strong>Clinical Notes:</strong> {docTarget.treatmentNotes}
                  </p>
                )}
                {docTarget.prescriptionSummary && (
                  <p className="mt-2 text-slate-700">
                    <strong>Prescription / Post-Care:</strong>{" "}
                    {docTarget.prescriptionSummary}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="font-semibold text-slate-600">
                  Estimated / Billed Amount
                </span>
                <span className="font-display text-lg font-extrabold text-slate-900">
                  ₹
                  {(docTarget.invoiceAmount ?? 0).toLocaleString("en-IN")}
                </span>
              </div>
              <p className="text-[10px] italic text-slate-400">
                Sample clinic summary preview generated from portal records.
              </p>
            </div>

            <div className="no-print mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white"
              >
                <Printer className="h-3.5 w-3.5" />
                Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
