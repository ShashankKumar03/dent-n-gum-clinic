"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Award,
  CheckCircle2,
  Microscope,
  ShieldCheck,
  Sparkles,
  Calendar,
} from "lucide-react";
import { CLINIC_INFO } from "@/lib/clinic-config";
import { useClinic } from "@/components/ClinicProvider";

const PROTOCOLS = [
  {
    icon: ShieldCheck,
    title: "Multi-Step Autoclave Sterilization",
    desc: "Instruments undergo ultrasonic cleaning and sealed medical-grade sterilization cycles before every visit.",
  },
  {
    icon: Microscope,
    title: "Digital X-Ray & Precision Tech",
    desc: "Low-radiation digital imaging and rotary endodontics for accurate diagnosis and faster, gentler visits.",
  },
  {
    icon: Sparkles,
    title: "Painless Anesthesia Comfort",
    desc: "Topical numbing gels and calm chairside communication help even anxious patients relax completely.",
  },
];

export function AboutSection() {
  const { openBooking } = useClinic();

  return (
    <section id="about" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Portrait Column */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-5"
          >
            <div className="relative mx-auto max-w-md">
              <div className="absolute -inset-3 rounded-[32px] bg-gradient-to-br from-[#CCFBF1] via-teal-50 to-slate-100 opacity-80" />
              <div className="relative overflow-hidden rounded-[26px] border border-teal-100 bg-white shadow-xl shadow-teal-950/8">
                <img
                  src="/images/doctor-portrait.jpg"
                  alt="Illustrative dentist portrait placeholder for Dr. Akshat Sharma"
                  className="aspect-[3/4] w-full object-cover object-top"
                />
                <div className="absolute top-3 left-3 right-3 flex justify-center">
                  <span className="rounded-full bg-slate-900/72 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                    Placeholder portrait — swap with Dr. Akshat&apos;s real photo
                  </span>
                </div>
                <div className="border-t border-slate-100 bg-white p-5">
                  <p className="font-display text-lg font-bold text-slate-900">
                    {CLINIC_INFO.doctorName}
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-[#0F766E]">
                    Lead Dentist &amp; Founder, DENT &apos;N&apos; GUM
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    BDS / MDS Credentials &amp; Registration No.:{" "}
                    <span className="font-medium italic text-slate-600">
                      To be confirmed by clinic
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Content Column */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-7"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CCFBF1]/70 px-3.5 py-1 text-xs font-semibold text-[#0F766E]">
              <Award className="h-3.5 w-3.5" />
              Meet Your Dentist
            </span>

            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Ethical, Gentle Dentistry Built Around{" "}
              <span className="text-[#0F766E]">Your Comfort</span>
            </h2>

            <p className="mt-5 text-base leading-relaxed text-slate-600">
              At <strong>{CLINIC_INFO.fullName}</strong>, our philosophy is
              simple: treat every patient with honesty, unhurried care, and
              modern clinical precision. Whether you are visiting for a routine
              checkup, a painless root canal, dental implants, or a full smile
              makeover, Dr. Akshat Sharma walks you through every option and
              cost upfront before beginning treatment.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                "Clear diagnosis with zero unnecessary procedures",
                "Sunday & evening slots for busy families",
                "Modern digital X-ray & rotary equipment",
                "Dedicated follow-up care via WhatsApp",
              ].map((point) => (
                <div
                  key={point}
                  className="flex items-start gap-2.5 rounded-xl bg-[#F8FAFC] p-3 text-sm text-slate-700"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                  <span>{point}</span>
                </div>
              ))}
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {PROTOCOLS.map(({ icon: Icon, title, desc }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition hover:border-teal-200 hover:shadow-md"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#CCFBF1]/80 text-[#0F766E]">
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <h3 className="mt-3 font-display text-sm font-bold text-slate-900">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => openBooking("srv-consultation")}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F766E] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0b5a54]"
              >
                <Calendar className="h-4 w-4" />
                Book a Consultation (₹300)
              </button>
              <span className="text-xs text-slate-500">
                Credentials placeholder editable in clinic profile.
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
