"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Quote,
  Star,
} from "lucide-react";
import { CLINIC_INFO } from "@/lib/clinic-config";
import { useClinic } from "@/components/ClinicProvider";

export function ReviewsSection() {
  const { publicData } = useClinic();
  const reviews = publicData.reviews;
  const [startIdx, setStartIdx] = useState(0);

  const count = reviews.length;
  const visibleCount = Math.min(3, count);

  const prev = () => {
    setStartIdx((i) => (i - 1 + count) % count);
  };
  const next = () => {
    setStartIdx((i) => (i + 1) % count);
  };

  const visible = Array.from({ length: visibleCount }, (_, offset) => {
    return reviews[(startIdx + offset) % count];
  }).filter(Boolean);

  return (
    <section
      id="reviews"
      className="border-t border-slate-100 bg-[#F8FAFC] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1 text-xs font-semibold text-amber-800">
              <span className="flex items-center gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                  />
                ))}
              </span>
              {CLINIC_INFO.rating} / 5 • {CLINIC_INFO.reviewCount}+ Google Reviews
            </div>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Trusted by Families Across Indore
            </h2>
            <p className="mt-2.5 max-w-xl text-base text-slate-600">
              Kind words reflecting our commitment to painless procedures,
              transparent advice, and spotless clinical care.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {count > 3 && (
              <>
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous reviews"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-[#0F766E] hover:text-[#0F766E]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next reviews"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-[#0F766E] hover:text-[#0F766E]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
            <a
              href={CLINIC_INFO.googleReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0b5a54]"
            >
              Read or Leave a Review
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {visible.map((rev, idx) => (
            <motion.article
              key={`${rev.id}-${startIdx}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.06 }}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star
                        key={i}
                        className="h-4 w-4 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>
                  <Quote className="h-5 w-5 text-teal-200" />
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-700">
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#CCFBF1] font-display text-sm font-bold text-[#0F766E]">
                    {rev.patientName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {rev.patientName}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {rev.treatment} • {rev.dateLabel}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                  {rev.source}
                </span>
              </div>
            </motion.article>
          ))}
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          Highlighted testimonials reflect recurring patient feedback themes.
          Visit our{" "}
          <a
            href={CLINIC_INFO.googleReviewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#0F766E] underline decoration-teal-300 underline-offset-2"
          >
            Google Maps listing
          </a>{" "}
          to browse all {CLINIC_INFO.reviewCount}+ verified reviews.
        </p>
      </div>
    </section>
  );
}
