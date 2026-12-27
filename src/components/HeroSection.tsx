"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  MessageCircle,
  ShieldCheck,
  Star,
  Clock,
  ArrowRight,
} from "lucide-react";
import { CLINIC_INFO } from "@/lib/clinic-config";
import { buildClinicChatUrl } from "@/lib/whatsapp";
import { useClinic } from "@/components/ClinicProvider";

export function HeroSection() {
  const { openBooking } = useClinic();
  const waHref = buildClinicChatUrl(
    "Hello DENT 'N' GUM! I would like to ask about dental consultation and available slots."
  );

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-b from-[#F0FDFA] via-white to-white"
    >
      {/* Subtle clinical grid & ambient glow */}
      <div className="clinical-grid-bg pointer-events-none absolute inset-0 opacity-70" />
      <div className="pointer-events-none absolute -top-24 right-0 h-[460px] w-[460px] rounded-full bg-[#CCFBF1]/60 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-[-120px] h-[340px] w-[340px] rounded-full bg-teal-100/40 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pt-12 pb-16 sm:px-6 md:pt-16 md:pb-24 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Left Copy */}
        <div className="lg:col-span-6">
          <motion.a
            href={CLINIC_INFO.googleReviewUrl}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center gap-2 rounded-full border border-teal-200/80 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-slate-800 shadow-sm backdrop-blur transition hover:border-[#0F766E]/40"
          >
            <span className="inline-flex items-center gap-0.5 text-amber-500">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {CLINIC_INFO.rating}/5
            </span>
            <span className="h-3 w-px bg-slate-200" />
            <span>Rated • {CLINIC_INFO.reviewCount}+ Google Reviews</span>
          </motion.a>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="mt-6 font-display text-4xl leading-[1.12] font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[54px]"
          >
            Gentle, Painless Dental Care in{" "}
            <span className="text-[#0F766E]">Vijay Nagar, Indore</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16 }}
            className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg"
          >
            Welcome to <strong>DENT &apos;N&apos; GUM</strong> by{" "}
            <strong>{CLINIC_INFO.doctorName}</strong> — opposite Bombay Hospital.
            Modern digital diagnostics, strict sterilization, and transparent
            treatment plans for lasting, confident smiles.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.24 }}
            className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <button
              type="button"
              onClick={() => openBooking()}
              className="group inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[#0F766E] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#0F766E]/25 transition hover:bg-[#0b5a54] active:scale-[0.98]"
            >
              <Calendar className="h-4 w-4" />
              Book Appointment
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>

            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[#25D366] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#25D366]/20 transition hover:bg-[#1da851] active:scale-[0.98]"
            >
              <MessageCircle className="h-4 w-4 fill-white/15" />
              Chat on WhatsApp
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.34 }}
            className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-medium text-slate-600"
          >
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#0F766E]" />
              Autoclave Sterilization
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-[#0F766E]" />
              Open Sundays 10 AM – 8 PM
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Star className="h-4 w-4 text-[#0F766E]" />
              Transparent INR Pricing
            </span>
          </motion.div>
        </div>

        {/* Right Hero Visual */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.12 }}
          className="relative lg:col-span-6"
        >
          <div className="relative overflow-hidden rounded-[28px] border border-teal-100 bg-white p-2 shadow-2xl shadow-teal-950/10">
            <div className="relative aspect-[16/10] overflow-hidden rounded-[22px] bg-teal-50">
              <img
                src="/images/hero-clinic.jpg"
                alt="Bright modern dental clinic interior at DENT 'N' GUM Indore with smiling patient"
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/35 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                <div className="rounded-xl bg-white/92 px-3.5 py-2 backdrop-blur-md">
                  <p className="text-[11px] font-semibold tracking-wide text-[#0F766E] uppercase">
                    Opposite Bombay Hospital
                  </p>
                  <p className="text-xs font-medium text-slate-700">
                    Mahalaxmi Nagar • Vijay Nagar • Indore
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Floating Trust Card 1 */}
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="mt-4 flex items-center gap-3 rounded-2xl border border-teal-100 bg-white/95 px-4 py-3 shadow-lg shadow-slate-900/8 backdrop-blur sm:absolute sm:-left-6 sm:top-8 sm:mt-0"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#CCFBF1] text-[#0F766E]">
              <Star className="h-5 w-5 fill-[#0F766E]" />
            </div>
            <div>
              <p className="font-display text-sm font-bold text-slate-900">
                4.9 / 5 Stars
              </p>
              <p className="text-[11px] text-slate-500">
                364+ verified Google reviews
              </p>
            </div>
          </motion.div>

          {/* Floating Card 2 */}
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 5.8, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
            className="mt-3 flex items-center gap-3 rounded-2xl border border-teal-100 bg-white/95 px-4 py-3 shadow-lg shadow-slate-900/8 backdrop-blur sm:absolute sm:-right-4 sm:-bottom-5 sm:mt-0"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#25D366]">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900">
                Instant WhatsApp Confirm
              </p>
              <p className="text-[11px] text-slate-500">
                Same-day emergency slots
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
