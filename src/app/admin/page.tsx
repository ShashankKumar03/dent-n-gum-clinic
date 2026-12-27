"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Image as ImageIcon,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Star,
  Stethoscope,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { AdminRevenueChart } from "@/components/AdminCharts";
import { useClinic } from "@/components/ClinicProvider";
import {
  buildPatientReminderMessage,
  buildWhatsAppUrl,
} from "@/lib/whatsapp";
import type {
  Appointment,
  ClinicSettings,
  DentalService,
  GalleryItem,
  PatientReview,
  ServiceCategory,
} from "@/lib/types";

type AdminTab = "overview" | "appointments" | "services" | "gallery" | "settings";

const STATUS_BADGE: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-800",
  Confirmed: "bg-teal-100 text-[#0F766E]",
  Completed: "bg-emerald-100 text-emerald-800",
  Cancelled: "bg-rose-100 text-rose-700",
};

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, authLoading, logout, refreshPublicData, toast } = useClinic();

  const [tab, setTab] = useState<AdminTab>("overview");
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<DentalService[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [reviews, setReviews] = useState<PatientReview[]>([]);
  const [settings, setSettings] = useState<ClinicSettings | null>(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [editApt, setEditApt] = useState<Appointment | null>(null);
  const [aptNotes, setAptNotes] = useState("");
  const [aptRx, setAptRx] = useState("");
  const [aptFee, setAptFee] = useState("");

  // Service Form State
  const [showSrvForm, setShowSrvForm] = useState(false);
  const [srvForm, setSrvForm] = useState<Partial<DentalService>>({
    name: "",
    category: "General",
    shortDescription: "",
    duration: "30 mins",
    feeLabel: "₹1,000",
    minFee: 1000,
    maxFee: null,
    image: "/images/service-cleaning.jpg",
    iconName: "Stethoscope",
    active: true,
  });

  // Review / Gallery Quick Forms
  const [revName, setRevName] = useState("");
  const [revTreatment, setRevTreatment] = useState("");
  const [revComment, setRevComment] = useState("");
  const [galTitle, setGalTitle] = useState("");
  const [galTreatment, setGalTreatment] = useState("");
  const [newClosedDate, setNewClosedDate] = useState("");

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [aptRes, srvRes, galRes, revRes, setRes] = await Promise.all([
        fetch("/api/appointments", { cache: "no-store" }),
        fetch("/api/services", { cache: "no-store" }),
        fetch("/api/gallery", { cache: "no-store" }),
        fetch("/api/reviews", { cache: "no-store" }),
        fetch("/api/settings", { cache: "no-store" }),
      ]);
      if (aptRes.ok) {
        const d = await aptRes.json();
        setAppointments(d.appointments || []);
      }
      if (srvRes.ok) {
        const d = await srvRes.json();
        setServices(d.services || []);
      }
      if (galRes.ok) {
        const d = await galRes.json();
        setGallery(d.gallery || []);
      }
      if (revRes.ok) {
        const d = await revRes.json();
        setReviews(d.reviews || []);
      }
      if (setRes.ok) {
        const d = await setRes.json();
        setSettings(d.settings || null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading) {
      if (!user || user.role !== "admin") {
        router.replace("/login?role=admin");
      } else {
        loadAll();
      }
    }
  }, [authLoading, user, router, loadAll]);

  const todayIso = new Date().toISOString().slice(0, 10);

  const kpis = useMemo(() => {
    const todayCount = appointments.filter((a) => a.date === todayIso).length;
    const pendingCount = appointments.filter((a) => a.status === "Pending").length;
    const uniquePatients = new Set(
      appointments.map((a) => a.patientPhone.replace(/\D/g, "").slice(-10))
    ).size;
    const revenue = appointments
      .filter((a) => a.status !== "Cancelled")
      .reduce((acc, a) => acc + (a.invoiceAmount || 0), 0);
    return { todayCount, pendingCount, uniquePatients, revenue };
  }, [appointments, todayIso]);

  const chartData = useMemo(() => {
    const map = new Map<string, { revenue: number; count: number }>();
    for (const a of appointments) {
      if (a.status === "Cancelled") continue;
      const key = a.serviceName.split(" ")[0] || "Care";
      const cur = map.get(key) || { revenue: 0, count: 0 };
      cur.revenue += a.invoiceAmount || 0;
      cur.count += 1;
      map.set(key, cur);
    }
    return Array.from(map.entries()).map(([name, val]) => ({
      name,
      revenue: val.revenue,
      count: val.count,
    }));
  }, [appointments]);

  const filteredAppointments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return appointments.filter((a) => {
      const matchStatus = statusFilter === "All" || a.status === statusFilter;
      const matchQuery =
        !q ||
        a.patientName.toLowerCase().includes(q) ||
        a.bookingId.toLowerCase().includes(q) ||
        a.serviceName.toLowerCase().includes(q) ||
        a.patientPhone.includes(q);
      return matchStatus && matchQuery;
    });
  }, [appointments, search, statusFilter]);

  async function updateAppointmentStatus(
    id: string,
    status: Appointment["status"]
  ) {
    const res = await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      toast(`Marked appointment as ${status}.`);
      await Promise.all([loadAll(), refreshPublicData()]);
    } else {
      toast("Failed to update status.", "error");
    }
  }

  async function saveAppointmentNotes(e: React.FormEvent) {
    e.preventDefault();
    if (!editApt) return;
    const res = await fetch(`/api/appointments/${editApt.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        treatmentNotes: aptNotes,
        prescriptionSummary: aptRx,
        invoiceAmount: Number(aptFee) || 0,
      }),
    });
    if (res.ok) {
      toast("Treatment notes & invoice updated.");
      setEditApt(null);
      await loadAll();
    }
  }

  async function handleSaveService(e: React.FormEvent) {
    e.preventDefault();
    const isEdit = Boolean(srvForm.id);
    const url = isEdit ? `/api/services/${srvForm.id}` : "/api/services";
    const method = isEdit ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: srvForm.name,
        category: srvForm.category,
        shortDescription: srvForm.shortDescription,
        duration: srvForm.duration,
        feeLabel: srvForm.feeLabel,
        minFee: Number(srvForm.minFee) || 0,
        maxFee: srvForm.maxFee ? Number(srvForm.maxFee) : null,
        image: srvForm.image || "/images/service-cleaning.jpg",
        iconName: srvForm.iconName || "Stethoscope",
        active: srvForm.active ?? true,
      }),
    });
    if (res.ok) {
      toast(isEdit ? "Service updated live!" : "New service published live!");
      setShowSrvForm(false);
      await Promise.all([loadAll(), refreshPublicData()]);
    } else {
      const d = await res.json();
      toast(d.error || "Could not save service.", "error");
    }
  }

  async function handleDeleteService(id: string) {
    const res = await fetch(`/api/services/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast("Service deleted.", "info");
      await Promise.all([loadAll(), refreshPublicData()]);
    }
  }

  async function handleAddReview(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        patientName: revName,
        treatment: revTreatment || "Dental Care",
        comment: revComment,
        rating: 5,
        source: "Google",
        dateLabel: "Just added",
        featured: true,
      }),
    });
    if (res.ok) {
      setRevName("");
      setRevTreatment("");
      setRevComment("");
      toast("Review published to public site.");
      await Promise.all([loadAll(), refreshPublicData()]);
    }
  }

  async function handleAddGallery(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/gallery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: galTitle,
        treatment: galTreatment || "Cosmetic Dentistry",
        category: "Cosmetic",
        description: "Added from clinic Admin Dashboard.",
        beforeImage: "/images/gallery-before-aligners.jpg",
        afterImage: "/images/gallery-after-aligners.jpg",
        duration: "2 visits",
        isDemoPlaceholder: true,
        featured: true,
      }),
    });
    if (res.ok) {
      setGalTitle("");
      setGalTreatment("");
      toast("Gallery item added.");
      await Promise.all([loadAll(), refreshPublicData()]);
    }
  }

  async function handleSaveSettings(next?: ClinicSettings) {
    const payload = next || settings;
    if (!payload) return;
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      toast("Clinic settings saved live!");
      await Promise.all([loadAll(), refreshPublicData()]);
    } else {
      toast("Failed to save settings.", "error");
    }
  }

  if (authLoading || !user || user.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-sm text-slate-500">
        Verifying admin access...
      </div>
    );
  }

  const TABS: { id: AdminTab; label: string; icon: React.ElementType }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "appointments", label: "Appointments", icon: Calendar },
    { id: "services", label: "Services & Fees", icon: Stethoscope },
    { id: "gallery", label: "Gallery & Reviews", icon: ImageIcon },
    { id: "settings", label: "Hours & Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link href="/">
              <BrandLogo compact />
            </Link>
            <span className="hidden rounded-full bg-slate-900 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white sm:inline">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="hidden items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:inline-flex"
            >
              View Live Site
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={loadAll}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100"
              aria-label="Refresh dashboard"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <button
              type="button"
              onClick={async () => {
                await logout();
                router.push("/");
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Tabs */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                tab === id
                  ? "bg-[#0F766E] text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-teal-300 hover:text-[#0F766E]"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {tab === "overview" && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  label: "Today's Appointments",
                  value: kpis.todayCount,
                  icon: Calendar,
                  color: "bg-[#CCFBF1] text-[#0F766E]",
                },
                {
                  label: "Pending Confirmations",
                  value: kpis.pendingCount,
                  icon: Clock,
                  color: "bg-amber-100 text-amber-700",
                },
                {
                  label: "Unique Patients",
                  value: kpis.uniquePatients,
                  icon: Users,
                  color: "bg-sky-100 text-sky-700",
                },
                {
                  label: "Estimated Pipeline",
                  value: `₹${kpis.revenue.toLocaleString("en-IN")}`,
                  icon: IndianRupee,
                  color: "bg-emerald-100 text-emerald-700",
                },
              ].map(({ label, value, icon: Icon, color }) => (
                <div
                  key={label}
                  className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">
                      {label}
                    </span>
                    <span className={`rounded-xl p-2 ${color}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 font-display text-2xl font-extrabold text-slate-900">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs lg:col-span-7">
                <h2 className="font-display text-base font-bold text-slate-900">
                  Estimated Revenue by Treatment Group
                </h2>
                <p className="text-xs text-slate-500">
                  Excludes cancelled appointments
                </p>
                <div className="mt-4">
                  <AdminRevenueChart data={chartData} />
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs lg:col-span-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-slate-900">
                    Recent Bookings
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab("appointments")}
                    className="text-xs font-semibold text-[#0F766E] hover:underline"
                  >
                    Manage All
                  </button>
                </div>
                <div className="mt-4 space-y-3">
                  {appointments.slice(0, 5).map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-slate-900">
                          {a.patientName}
                        </p>
                        <p className="truncate text-[11px] text-slate-500">
                          {a.serviceName} • {a.date} {a.timeSlot}
                        </p>
                      </div>
                      <span
                        className={`ml-2 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          STATUS_BADGE[a.status]
                        }`}
                      >
                        {a.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* APPOINTMENTS MANAGER */}
        {tab === "appointments" && (
          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1 max-w-sm">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search patient, ID, phone, or treatment..."
                  className="w-full rounded-xl border border-slate-200 py-2 pr-3 pl-9 text-xs outline-none focus:border-[#0F766E]"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {["All", "Pending", "Confirmed", "Completed", "Cancelled"].map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`rounded-lg px-3 py-1.5 text-[11px] font-bold ${
                        statusFilter === st
                          ? "bg-slate-900 text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {st}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-xs">
                <thead className="border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                  <tr>
                    <th className="py-3 pr-3">Booking</th>
                    <th className="py-3 pr-3">Patient</th>
                    <th className="py-3 pr-3">Treatment</th>
                    <th className="py-3 pr-3">Date &amp; Slot</th>
                    <th className="py-3 pr-3">Status</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAppointments.map((apt) => (
                    <tr key={apt.id} className="hover:bg-slate-50/60">
                      <td className="py-3.5 pr-3 font-mono font-bold text-[#0F766E]">
                        {apt.bookingId}
                      </td>
                      <td className="py-3.5 pr-3">
                        <p className="font-bold text-slate-900">
                          {apt.patientName}
                        </p>
                        <p className="text-slate-500">{apt.patientPhone}</p>
                      </td>
                      <td className="py-3.5 pr-3">
                        <p className="font-medium text-slate-800">
                          {apt.serviceName}
                        </p>
                        <p className="text-slate-500">
                          Est. ₹{(apt.invoiceAmount || 0).toLocaleString("en-IN")}
                        </p>
                      </td>
                      <td className="py-3.5 pr-3 whitespace-nowrap">
                        <p className="font-semibold text-slate-800">{apt.date}</p>
                        <p className="text-slate-500">{apt.timeSlot}</p>
                      </td>
                      <td className="py-3.5 pr-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            STATUS_BADGE[apt.status]
                          }`}
                        >
                          {apt.status}
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="inline-flex flex-wrap justify-end gap-1.5">
                          {apt.status === "Pending" && (
                            <button
                              type="button"
                              onClick={() =>
                                updateAppointmentStatus(apt.id, "Confirmed")
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-[#0F766E] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#0b5a54]"
                            >
                              <Check className="h-3 w-3" />
                              Confirm
                            </button>
                          )}
                          {(apt.status === "Pending" ||
                            apt.status === "Confirmed") && (
                            <button
                              type="button"
                              onClick={() =>
                                updateAppointmentStatus(apt.id, "Completed")
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              Done
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setEditApt(apt);
                              setAptNotes(apt.treatmentNotes || "");
                              setAptRx(apt.prescriptionSummary || "");
                              setAptFee(String(apt.invoiceAmount || 0));
                            }}
                            className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            Notes
                          </button>
                          <a
                            href={buildWhatsAppUrl(
                              apt.patientPhone,
                              buildPatientReminderMessage(apt)
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg bg-[#25D366] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#1da851]"
                          >
                            <MessageCircle className="h-3 w-3" />
                            Remind
                          </a>
                          {apt.status !== "Cancelled" && (
                            <button
                              type="button"
                              onClick={() =>
                                updateAppointmentStatus(apt.id, "Cancelled")
                              }
                              className="rounded-lg border border-rose-200 px-2 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SERVICES & FEES CRUD */}
        {tab === "services" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Live Services &amp; INR Fee Guide
                </h2>
                <p className="text-xs text-slate-500">
                  Changes sync immediately to the public website &amp; booking
                  wizard.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSrvForm({
                    name: "",
                    category: "General",
                    shortDescription: "",
                    duration: "30 mins",
                    feeLabel: "₹1,000",
                    minFee: 1000,
                    maxFee: null,
                    image: "/images/service-cleaning.jpg",
                    iconName: "Stethoscope",
                    active: true,
                  });
                  setShowSrvForm(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] px-4 py-2.5 text-xs font-semibold text-white"
              >
                <Plus className="h-4 w-4" />
                Add Treatment
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {services.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-[#CCFBF1] px-2.5 py-0.5 text-[10px] font-bold text-[#0F766E]">
                        {s.category}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {s.duration}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-sm font-bold text-slate-900">
                      {s.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                      {s.shortDescription}
                    </p>
                    <p className="mt-2 font-display text-base font-extrabold text-[#0F766E]">
                      {s.feeLabel}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSrvForm(s);
                        setShowSrvForm(true);
                      }}
                      className="text-xs font-bold text-[#0F766E] hover:underline"
                    >
                      Edit Service
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteService(s.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* GALLERY & REVIEWS */}
        {tab === "gallery" && (
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Gallery Manager */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Before &amp; After Gallery ({gallery.length})
              </h2>
              <form onSubmit={handleAddGallery} className="mt-4 space-y-2.5">
                <input
                  type="text"
                  required
                  value={galTitle}
                  onChange={(e) => setGalTitle(e.target.value)}
                  placeholder="Case title (e.g., Zirconia Smile Restoration)"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={galTreatment}
                    onChange={(e) => setGalTreatment(e.target.value)}
                    placeholder="Treatment (e.g., Porcelain Veneers)"
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white"
                  >
                    Add
                  </button>
                </div>
              </form>
              <div className="mt-4 space-y-2.5">
                {gallery.map((g) => (
                  <div
                    key={g.id}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900">{g.title}</p>
                      <p className="text-[11px] text-slate-500">
                        {g.treatment} • {g.duration}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/gallery?id=${g.id}`, { method: "DELETE" });
                        toast("Gallery item removed.", "info");
                        await Promise.all([loadAll(), refreshPublicData()]);
                      }}
                      className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Reviews Manager */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Featured Reviews ({reviews.length})
              </h2>
              <form onSubmit={handleAddReview} className="mt-4 space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={revName}
                    onChange={(e) => setRevName(e.target.value)}
                    placeholder="Patient name"
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    value={revTreatment}
                    onChange={(e) => setRevTreatment(e.target.value)}
                    placeholder="Treatment"
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  placeholder="Patient testimonial text..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white"
                >
                  <Star className="h-3.5 w-3.5" />
                  Add Featured Review
                </button>
              </form>
              <div className="mt-4 max-h-72 space-y-2.5 overflow-y-auto">
                {reviews.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-start justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {r.patientName}{" "}
                        <span className="font-normal text-slate-500">
                          • {r.treatment}
                        </span>
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-600">
                        {r.comment}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/reviews?id=${r.id}`, { method: "DELETE" });
                        toast("Review removed.", "info");
                        await Promise.all([loadAll(), refreshPublicData()]);
                      }}
                      className="rounded-lg p-1 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* CLINIC HOURS & SETTINGS */}
        {tab === "settings" && settings && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Announcement Banner &amp; Clinic Hours
              </h2>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={settings.announcementEnabled}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      announcementEnabled: e.target.checked,
                    })
                  }
                />
                Show top announcement banner on public website
              </label>
              <input
                type="text"
                value={settings.announcementText}
                onChange={(e) =>
                  setSettings({ ...settings, announcementText: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                    Mon–Sat Open
                  </label>
                  <input
                    type="time"
                    value={settings.weekdayOpen}
                    onChange={(e) =>
                      setSettings({ ...settings, weekdayOpen: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                    Mon–Sat Close
                  </label>
                  <input
                    type="time"
                    value={settings.weekdayClose}
                    onChange={(e) =>
                      setSettings({ ...settings, weekdayClose: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                    Sunday Open
                  </label>
                  <input
                    type="time"
                    value={settings.sundayOpen}
                    onChange={(e) =>
                      setSettings({ ...settings, sundayOpen: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                    Sunday Close
                  </label>
                  <input
                    type="time"
                    value={settings.sundayClose}
                    onChange={(e) =>
                      setSettings({ ...settings, sundayClose: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleSaveSettings()}
                className="rounded-xl bg-[#0F766E] px-5 py-2.5 text-xs font-semibold text-white"
              >
                Save Clinic Settings
              </button>
            </div>

            <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Holiday Closures &amp; WhatsApp API
              </h2>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Block a Closure / Holiday Date
                </label>
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={newClosedDate}
                    onChange={(e) => setNewClosedDate(e.target.value)}
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newClosedDate) return;
                      if (settings.closedDates.includes(newClosedDate)) return;
                      const updated = {
                        ...settings,
                        closedDates: [...settings.closedDates, newClosedDate].sort(),
                      };
                      setSettings(updated);
                      setNewClosedDate("");
                      handleSaveSettings(updated);
                    }}
                    className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
                  >
                    Block Date
                  </button>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {settings.closedDates.length === 0 ? (
                    <span className="text-[11px] text-slate-400">
                      No emergency or holiday closures scheduled.
                    </span>
                  ) : (
                    settings.closedDates.map((d) => (
                      <span
                        key={d}
                        className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-800"
                      >
                        {d}
                        <button
                          type="button"
                          onClick={() => {
                            const updated = {
                              ...settings,
                              closedDates: settings.closedDates.filter(
                                (item) => item !== d
                              ),
                            };
                            setSettings(updated);
                            handleSaveSettings(updated);
                          }}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  WhatsApp Notification Provider
                </label>
                <select
                  value={settings.whatsappProvider}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      whatsappProvider: e.target
                        .value as ClinicSettings["whatsappProvider"],
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                >
                  <option value="none">
                    One-Click wa.me Fallback (No API keys needed)
                  </option>
                  <option value="meta_cloud">
                    Meta WhatsApp Business Cloud API (.env)
                  </option>
                  <option value="twilio">Twilio WhatsApp API (.env)</option>
                  <option value="webhook">
                    Interakt / Wati Custom Webhook (.env)
                  </option>
                </select>
                <p className="mt-1.5 text-[11px] text-slate-500">
                  Configure credentials in <code>.env.local</code> (see{" "}
                  <code>.env.example</code>) for automated dual delivery to both
                  patient and <strong>+{settings.whatsappNumber}</strong>.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Edit Notes Modal */}
      {editApt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <form
            onSubmit={saveAppointmentNotes}
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-slate-900">
                Clinical Notes — {editApt.bookingId}
              </h3>
              <button
                type="button"
                onClick={() => setEditApt(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Treatment Notes
                </label>
                <textarea
                  rows={3}
                  value={aptNotes}
                  onChange={(e) => setAptNotes(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Prescription / Post-Care Summary
                </label>
                <textarea
                  rows={3}
                  value={aptRx}
                  onChange={(e) => setAptRx(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Invoice Amount (INR ₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={aptFee}
                  onChange={(e) => setAptFee(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditApt(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white"
              >
                Save Notes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add/Edit Service Modal */}
      {showSrvForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSaveService}
            className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-slate-900">
                {srvForm.id ? "Edit Treatment" : "Add New Treatment"}
              </h3>
              <button
                type="button"
                onClick={() => setShowSrvForm(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block font-semibold">Treatment Name</label>
                <input
                  type="text"
                  required
                  value={srvForm.name || ""}
                  onChange={(e) => setSrvForm({ ...srvForm, name: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">Category</label>
                <select
                  value={srvForm.category || "General"}
                  onChange={(e) =>
                    setSrvForm({
                      ...srvForm,
                      category: e.target.value as ServiceCategory,
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2"
                >
                  {["General", "Restorative", "Cosmetic", "Orthodontics", "Implants"].map(
                    (c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    )
                  )}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-semibold">Duration</label>
                <input
                  type="text"
                  required
                  value={srvForm.duration || ""}
                  onChange={(e) =>
                    setSrvForm({ ...srvForm, duration: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">
                  Display Fee Label (INR)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., ₹3,500 – ₹6,000"
                  value={srvForm.feeLabel || ""}
                  onChange={(e) =>
                    setSrvForm({ ...srvForm, feeLabel: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">
                  Starting Amount (Numeric)
                </label>
                <input
                  type="number"
                  required
                  value={srvForm.minFee ?? 0}
                  onChange={(e) =>
                    setSrvForm({ ...srvForm, minFee: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block font-semibold">Description</label>
                <textarea
                  rows={3}
                  required
                  value={srvForm.shortDescription || ""}
                  onChange={(e) =>
                    setSrvForm({ ...srvForm, shortDescription: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowSrvForm(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white"
              >
                Save Treatment
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
