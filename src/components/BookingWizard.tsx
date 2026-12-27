"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  MessageCircle,
  Printer,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import {
  buildIcsDownloadContent,
  generateDailyTimeSlots,
} from "@/lib/whatsapp";
import type { Appointment } from "@/lib/types";
import { useClinic } from "@/components/ClinicProvider";
import { ServiceIcon } from "@/components/ServiceIcon";
import { CLINIC_INFO } from "@/lib/clinic-config";

interface WhatsAppResponse {
  provider: string;
  mode: "live" | "fallback";
  clinicStatus: "sent" | "queued" | "fallback";
  patientStatus: "sent" | "queued" | "fallback";
  clinicWhatsAppUrl: string;
  patientWhatsAppUrl: string;
  detail: string;
}

interface BookingWizardProps {
  preselectedServiceId?: string;
  onClose?: () => void;
  embedded?: boolean;
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function BookingWizard({
  preselectedServiceId,
  onClose,
  embedded = false,
}: BookingWizardProps) {
  const { publicData, refreshPublicData, user, toast } = useClinic();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [serviceId, setServiceId] = useState<string>(
    preselectedServiceId || publicData.services[0]?.id || ""
  );
  const [date, setDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;
  });
  const [timeSlot, setTimeSlot] = useState<string>("");
  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [notes, setNotes] = useState("");

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<{
    appointment: Appointment;
    whatsapp: WhatsAppResponse;
  } | null>(null);

  useEffect(() => {
    if (preselectedServiceId) {
      setServiceId(preselectedServiceId);
    } else if (!serviceId && publicData.services[0]) {
      setServiceId(publicData.services[0].id);
    }
  }, [preselectedServiceId, publicData.services, serviceId]);

  useEffect(() => {
    if (user && !patientName) {
      setPatientName(user.name);
      setPatientPhone(user.phone);
      setPatientEmail(user.email);
    }
  }, [user, patientName]);

  const selectedService = useMemo(
    () => publicData.services.find((s) => s.id === serviceId),
    [publicData.services, serviceId]
  );

  const isClosedDay = publicData.settings.closedDates.includes(date);
  const isSunday = useMemo(() => {
    const d = new Date(`${date}T00:00:00`);
    return !Number.isNaN(d.getTime()) && d.getDay() === 0;
  }, [date]);

  const availableSlots = useMemo(
    () => generateDailyTimeSlots(date, publicData.settings),
    [date, publicData.settings]
  );

  const bookedSet = useMemo(() => {
    const set = new Set<string>();
    for (const b of publicData.bookedSlots) {
      if (b.date === date) set.add(b.timeSlot);
    }
    return set;
  }, [publicData.bookedSlots, date]);

  useEffect(() => {
    if (timeSlot && (bookedSet.has(timeSlot) || !availableSlots.includes(timeSlot))) {
      setTimeSlot("");
    }
  }, [bookedSet, availableSlots, timeSlot]);

  function nextFromStep1() {
    if (!serviceId) {
      setError("Please select a treatment to continue.");
      return;
    }
    setError("");
    setStep(2);
  }

  function nextFromStep2() {
    if (!date || isClosedDay) {
      setError("Please choose an open clinic date.");
      return;
    }
    if (!timeSlot) {
      setError("Please pick an available time slot.");
      return;
    }
    setError("");
    setStep(3);
  }

  async function submitBooking(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (patientName.trim().length < 2) {
      setError("Please enter the patient's full name.");
      return;
    }
    if (patientPhone.replace(/\D/g, "").length < 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId,
          date,
          timeSlot,
          patientName,
          patientPhone,
          patientEmail,
          age,
          gender,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not complete your booking.");
        toast(data.error || "Booking failed", "error");
        return;
      }

      setConfirmed({ appointment: data.appointment, whatsapp: data.whatsapp });
      setStep(4);
      refreshPublicData();
      toast(`Appointment requested! ID: ${data.appointment.bookingId}`);
    } catch {
      setError("Network error. Please call +91 98730 63208 to book directly.");
    } finally {
      setSubmitting(false);
    }
  }

  function downloadCalendar() {
    if (!confirmed) return;
    const ics = buildIcsDownloadContent(confirmed.appointment);
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${confirmed.appointment.bookingId}.ics`;
    a.click();
    URL.revokeObjectURL(url);
    toast("Calendar invite downloaded.", "info");
  }

  const stepsMeta = [
    { num: 1, label: "Treatment" },
    { num: 2, label: "Date & Time" },
    { num: 3, label: "Details" },
    { num: 4, label: "Confirmed" },
  ];

  return (
    <div className={embedded ? "mx-auto max-w-3xl" : ""}>
      {/* Stepper Header */}
      <div className="no-print mb-6">
        <div className="grid grid-cols-4 gap-2">
          {stepsMeta.map((s) => {
            const active = step === s.num;
            const done = step > s.num;
            return (
              <div key={s.num} className="flex flex-col items-center gap-1.5">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition ${
                    done
                      ? "bg-[#0F766E] text-white"
                      : active
                      ? "bg-[#CCFBF1] text-[#0F766E] ring-2 ring-[#0F766E]"
                      : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {done ? <CheckCircle2 className="h-4 w-4" /> : s.num}
                </div>
                <span
                  className={`text-[11px] font-semibold ${
                    active || done ? "text-slate-900" : "text-slate-400"
                  }`}
                >
                  {s.label}
                </span>
              </div>
            );
          })}
        </div>
        <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-[#0F766E] transition-all duration-300"
            style={{ width: `${((step - 1) / 3) * 100}%` }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {/* STEP 1: TREATMENT */}
        {step === 1 && (
          <motion.div
            key="step-1"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.2 }}
          >
            <h3 className="font-display text-lg font-bold text-slate-900">
              Choose Treatment or Consultation
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Not sure what you need? Select Dental Consultation &amp; Checkup.
            </p>

            <div className="mt-4 grid max-h-[340px] gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
              {publicData.services.map((srv) => {
                const selected = srv.id === serviceId;
                return (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => setServiceId(srv.id)}
                    className={`flex items-start gap-3 rounded-2xl border p-3.5 text-left transition ${
                      selected
                        ? "border-[#0F766E] bg-[#F0FDFA] ring-1 ring-[#0F766E]"
                        : "border-slate-200 bg-white hover:border-teal-200"
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        selected
                          ? "bg-[#0F766E] text-white"
                          : "bg-slate-100 text-[#0F766E]"
                      }`}
                    >
                      <ServiceIcon name={srv.iconName} className="h-4.5 w-4.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {srv.name}
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-[#0F766E]">
                        {srv.feeLabel}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {srv.duration}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {error && (
              <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {error}
              </p>
            )}

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={nextFromStep1}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0b5a54]"
              >
                Select Date &amp; Time
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 2: DATE & TIME */}
        {step === 2 && (
          <motion.div
            key="step-2"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Pick Date &amp; Available Slot
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  {selectedService?.name} • {selectedService?.feeLabel}
                </p>
              </div>
              <span className="rounded-full bg-[#CCFBF1]/80 px-3 py-1 text-[11px] font-semibold text-[#0F766E]">
                {isSunday
                  ? `Sun Hours: ${publicData.settings.sundayOpen} – ${publicData.settings.sundayClose}`
                  : `Mon–Sat: ${publicData.settings.weekdayOpen} – ${publicData.settings.weekdayClose}`}
              </span>
            </div>

            <div className="mt-4">
              <label
                htmlFor="booking-date"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700"
              >
                <Calendar className="h-3.5 w-3.5 text-[#0F766E]" />
                Preferred Date
              </label>
              <input
                id="booking-date"
                type="date"
                min={getTodayIso()}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div className="mt-5">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <Clock className="h-3.5 w-3.5 text-[#0F766E]" />
                Available Time Slots
              </p>

              {isClosedDay ? (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-center text-xs font-medium text-amber-800">
                  The clinic is marked closed on this date. Please select another
                  day or call {CLINIC_INFO.phoneDisplay} for emergencies.
                </div>
              ) : (
                <div className="grid max-h-[230px] grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-4">
                  {availableSlots.map((slot) => {
                    const booked = bookedSet.has(slot);
                    const selected = timeSlot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={booked}
                        onClick={() => setTimeSlot(slot)}
                        className={`rounded-xl border px-2 py-2.5 text-xs font-semibold transition ${
                          booked
                            ? "cursor-not-allowed border-slate-100 bg-slate-100 text-slate-400 line-through"
                            : selected
                            ? "border-[#0F766E] bg-[#0F766E] text-white shadow-sm"
                            : "border-slate-200 bg-white text-slate-700 hover:border-teal-300 hover:bg-teal-50/60"
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {error && (
              <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {error}
              </p>
            )}

            <div className="mt-6 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setStep(1);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
              <button
                type="button"
                onClick={nextFromStep2}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0b5a54]"
              >
                Patient Details
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 3: PATIENT DETAILS */}
        {step === 3 && (
          <motion.form
            key="step-3"
            onSubmit={submitBooking}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.2 }}
          >
            <div className="rounded-2xl border border-teal-100 bg-[#F0FDFA] px-4 py-3 text-xs text-slate-700">
              <span className="font-bold text-[#0F766E]">
                {selectedService?.name}
              </span>{" "}
              • {date} at <strong>{timeSlot}</strong> ({selectedService?.feeLabel})
            </div>

            <h3 className="mt-4 flex items-center gap-2 font-display text-lg font-bold text-slate-900">
              <User className="h-4.5 w-4.5 text-[#0F766E]" />
              Patient Details
            </h3>

            <div className="mt-3 grid gap-3.5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="Enter patient's full name"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-teal-500/20"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  WhatsApp / Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={patientPhone}
                  onChange={(e) => setPatientPhone(e.target.value)}
                  placeholder="+91 98XXX XXXXX"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-teal-500/20"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={patientEmail}
                  onChange={(e) => setPatientEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-teal-500/20"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Age (Optional)
                </label>
                <input
                  type="number"
                  min={1}
                  max={110}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="e.g., 30"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-teal-500/20"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Gender (Optional)
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-teal-500/20"
                >
                  <option value="">Prefer not to say</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Symptoms / Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., sensitivity in lower molar, aligner consultation, toothache since 2 days..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-teal-500/20"
                />
              </div>
            </div>

            {error && (
              <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {error}
              </p>
            )}

            <div className="mt-6 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setStep(2);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F766E] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0b5a54] disabled:opacity-60"
              >
                <ShieldCheck className="h-4 w-4" />
                {submitting ? "Confirming..." : "Confirm Booking"}
              </button>
            </div>
          </motion.form>
        )}

        {/* STEP 4: CONFIRMATION + DUAL WHATSAPP */}
        {step === 4 && confirmed && (
          <motion.div
            key="step-4"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="text-center"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#CCFBF1] text-[#0F766E]">
              <Sparkles className="h-7 w-7" />
            </div>
            <h3 className="mt-3 font-display text-2xl font-extrabold text-slate-900">
              Booking Request Received!
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Your slot has been reserved with status{" "}
              <span className="inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
                Pending Confirmation
              </span>
            </p>

            {/* Summary Receipt Card */}
            <div className="mt-5 rounded-2xl border border-teal-200/80 bg-[#F0FDFA]/70 p-4 text-left text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-teal-100 pb-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase text-slate-500">
                    Booking ID
                  </p>
                  <p className="font-display text-lg font-extrabold text-[#0F766E]">
                    {confirmed.appointment.bookingId}
                  </p>
                </div>
                <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-xs">
                  {confirmed.appointment.date} • {confirmed.appointment.timeSlot}
                </span>
              </div>
              <dl className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-slate-500">Patient</dt>
                  <dd className="font-semibold text-slate-900">
                    {confirmed.appointment.patientName} (
                    {confirmed.appointment.patientPhone})
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Treatment</dt>
                  <dd className="font-semibold text-slate-900">
                    {confirmed.appointment.serviceName}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-slate-500">Location</dt>
                  <dd className="font-medium text-slate-800">
                    {CLINIC_INFO.shortAddress}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Dual WhatsApp Notification CTA */}
            <div className="no-print mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-left">
              <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                <MessageCircle className="h-4 w-4 text-[#25D366]" />
                Instant WhatsApp Notification (Clinic + Patient)
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-emerald-800/90">
                {confirmed.whatsapp.detail}
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <a
                  href={confirmed.whatsapp.clinicWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#1da851]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Send Booking to Clinic
                </a>
                <a
                  href={confirmed.whatsapp.patientWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-white px-4 py-2.5 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-100/60"
                >
                  Save Copy on My WhatsApp
                </a>
              </div>
            </div>

            {/* Print / Calendar */}
            <div className="no-print mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Receipt
              </button>
              <button
                type="button"
                onClick={downloadCalendar}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <CalendarPlus className="h-3.5 w-3.5" />
                Add to Calendar
              </button>
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F766E]"
                >
                  Done
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
