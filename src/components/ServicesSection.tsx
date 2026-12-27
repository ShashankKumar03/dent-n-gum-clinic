"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Clock, IndianRupee, Info } from "lucide-react";
import { SERVICE_CATEGORIES } from "@/lib/clinic-config";
import { ServiceIcon } from "@/components/ServiceIcon";
import { useClinic } from "@/components/ClinicProvider";

export function ServicesSection() {
  const { publicData, openBooking } = useClinic();
  const [activeCategory, setActiveCategory] = useState<string>("All");

  const filtered = useMemo(() => {
    if (activeCategory === "All") return publicData.services;
    return publicData.services.filter((s) => s.category === activeCategory);
  }, [activeCategory, publicData.services]);

  return (
    <section
      id="services"
      className="border-t border-slate-100 bg-[#F8FAFC] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CCFBF1] px-3.5 py-1 text-xs font-semibold text-[#0F766E]">
            <IndianRupee className="h-3.5 w-3.5" />
            Services &amp; Transparent Fee Guide
          </span>
          <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Modern Treatments, Honest Pricing
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Explore our core dental services with indicative starting ranges in
            INR. Final treatment fees are shared clearly after your clinical
            examination.
          </p>
        </div>

        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="Filter treatments by category"
          className="mt-10 flex flex-wrap justify-center gap-2"
        >
          {SERVICE_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                role="tab"
                aria-selected={isActive}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`relative rounded-full px-4 py-2 text-sm font-semibold transition ${
                  isActive
                    ? "text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-teal-300 hover:text-[#0F766E]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="serviceTabIndicator"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#0F766E] shadow-sm shadow-[#0F766E]/25"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>

        {/* Service Cards */}
        <motion.div
          layout
          className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((srv) => (
              <motion.article
                key={srv.id}
                layout
                initial={{ opacity: 0, y: 18, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.25 }}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition hover:-translate-y-1 hover:border-teal-200 hover:shadow-xl hover:shadow-teal-950/5"
              >
                {/* Thumbnail */}
                <div className="relative h-44 w-full overflow-hidden bg-teal-50">
                  <img
                    src={srv.image || "/images/service-cleaning.jpg"}
                    alt={srv.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/45 via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 rounded-full bg-white/92 px-2.5 py-1 text-[11px] font-semibold text-[#0F766E] backdrop-blur">
                    {srv.category}
                  </span>
                  <div className="absolute bottom-3 left-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/95 text-[#0F766E] shadow-sm">
                    <ServiceIcon name={srv.iconName} className="h-4.5 w-4.5" />
                  </div>
                </div>

                {/* Body */}
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-lg font-bold text-slate-900 group-hover:text-[#0F766E]">
                    {srv.name}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                    {srv.shortDescription}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <div>
                      <p className="text-[11px] font-medium tracking-wide text-slate-500 uppercase">
                        Starting Fee
                      </p>
                      <p className="font-display text-lg font-extrabold text-slate-900">
                        {srv.feeLabel}
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                      <Clock className="h-3.5 w-3.5 text-[#0F766E]" />
                      {srv.duration}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openBooking(srv.id)}
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F0FDFA] px-4 py-2.5 text-sm font-semibold text-[#0F766E] ring-1 ring-teal-200/80 transition hover:bg-[#0F766E] hover:text-white hover:ring-[#0F766E]"
                  >
                    Book This Treatment
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Disclaimer Note */}
        <div className="mt-8 flex items-start justify-center gap-2 rounded-2xl border border-teal-100 bg-white px-5 py-3.5 text-center text-xs text-slate-600 shadow-xs sm:text-left">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
          <p>
            All fee ranges shown above are approximate indicative estimates in
            INR (₹). Exact pricing depends on your clinical examination, tooth
            condition, material selection (e.g., PFM vs. Zirconia), and X-ray
            findings. EMI / staged options are available for implants and
            orthodontics.
          </p>
        </div>
      </div>
    </section>
  );
}
