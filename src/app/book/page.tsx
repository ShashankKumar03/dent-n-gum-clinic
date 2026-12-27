import React from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppWidget } from "@/components/WhatsAppWidget";
import { BookingWizard } from "@/components/BookingWizard";
import { CLINIC_INFO } from "@/lib/clinic-config";

export default function BookPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <span className="rounded-full bg-[#CCFBF1] px-3.5 py-1 text-xs font-semibold text-[#0F766E]">
            Online Appointment Scheduler
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl">
            Book Your Visit at DENT &apos;N&apos; GUM
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {CLINIC_INFO.hoursLabelWeekday} • {CLINIC_INFO.hoursLabelSunday}
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
          <BookingWizard embedded />
        </div>
      </main>
      <Footer />
      <WhatsAppWidget />
    </div>
  );
}
