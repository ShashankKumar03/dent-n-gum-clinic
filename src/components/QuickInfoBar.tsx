import React from "react";
import { Clock, MapPin, PhoneCall, ExternalLink } from "lucide-react";
import { CLINIC_INFO } from "@/lib/clinic-config";

export function QuickInfoBar() {
  return (
    <section
      aria-label="Clinic quick details"
      className="relative z-10 border-y border-teal-100/80 bg-[#F8FAFC]"
    >
      <div className="mx-auto grid max-w-7xl divide-y divide-slate-200/80 px-4 sm:px-6 md:grid-cols-3 md:divide-x md:divide-y-0 lg:px-8">
        {/* Address */}
        <a
          href={CLINIC_INFO.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-start gap-3.5 py-5 transition md:pr-6"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#CCFBF1] text-[#0F766E]">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#0F766E] uppercase">
              Clinic Location
              <ExternalLink className="h-3 w-3 opacity-60 transition group-hover:opacity-100" />
            </p>
            <p className="mt-1 text-sm font-medium leading-snug text-slate-800 group-hover:text-[#0F766E]">
              1st Floor, 344 A, Near Mahalaxmi Gate, Opposite Bombay Hospital, Indore
            </p>
          </div>
        </a>

        {/* Opening Hours */}
        <div className="flex items-start gap-3.5 py-5 md:px-6">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#CCFBF1] text-[#0F766E]">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#0F766E] uppercase">
              Opening Hours
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              {CLINIC_INFO.hoursLabelWeekday}
            </p>
            <p className="text-sm text-slate-600">
              {CLINIC_INFO.hoursLabelSunday}
            </p>
          </div>
        </div>

        {/* Emergency Call */}
        <div className="flex items-center justify-between gap-4 py-5 md:pl-6">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <PhoneCall className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold tracking-wider text-amber-700 uppercase">
                Call / Emergency
              </p>
              <a
                href={CLINIC_INFO.phoneHref}
                className="mt-0.5 block font-display text-lg font-bold text-slate-900 hover:text-[#0F766E]"
              >
                {CLINIC_INFO.phoneDisplay}
              </a>
            </div>
          </div>
          <a
            href={CLINIC_INFO.phoneHref}
            className="shrink-0 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#0F766E]"
          >
            Call Now
          </a>
        </div>
      </div>
    </section>
  );
}
