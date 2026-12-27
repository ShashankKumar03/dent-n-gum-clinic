import React from "react";
import Link from "next/link";
import { Instagram, MapPin, Phone, Shield, Clock } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { CLINIC_INFO } from "@/lib/clinic-config";

export function Footer() {
  return (
    <footer className="no-print bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="lg:col-span-1">
            <BrandLogo tone="light" />
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              Modern, gentle &amp; transparent dental care led by{" "}
              {CLINIC_INFO.doctorName} in Mahalaxmi Nagar / Vijay Nagar, Indore.
            </p>
            <div className="mt-5 flex items-center gap-2.5">
              <a
                href={CLINIC_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="DENT 'N' GUM on Instagram"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-[#0F766E]"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href={CLINIC_INFO.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="DENT 'N' GUM on Google Maps"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-[#0F766E]"
              >
                <MapPin className="h-4 w-4" />
              </a>
              <a
                href={CLINIC_INFO.phoneHref}
                aria-label="Call DENT 'N' GUM"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-[#0F766E]"
              >
                <Phone className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display text-sm font-bold text-white">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { label: "About Dr. Akshat Sharma", href: "/#about" },
                { label: "Services & Fee Guide", href: "/#services" },
                { label: "Before & After Gallery", href: "/#gallery" },
                { label: "Patient Reviews", href: "/#reviews" },
                { label: "Book Appointment", href: "/book" },
                { label: "Patient Portal", href: "/patient" },
              ].map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-slate-400 transition hover:text-[#5EEAD4]"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Hours */}
          <div>
            <h3 className="font-display text-sm font-bold text-white">
              Clinic Hours
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#2DD4BF]" />
                <div>
                  <p className="font-medium text-white">Monday – Saturday</p>
                  <p>11:00 AM – 9:00 PM</p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#2DD4BF]" />
                <div>
                  <p className="font-medium text-white">Sunday</p>
                  <p>10:00 AM – 8:00 PM</p>
                </div>
              </li>
            </ul>
          </div>

          {/* Address */}
          <div>
            <h3 className="font-display text-sm font-bold text-white">
              Find Us
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              {CLINIC_INFO.fullAddress}
            </p>
            <a
              href={CLINIC_INFO.phoneHref}
              className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#5EEAD4] hover:underline"
            >
              <Phone className="h-4 w-4" />
              {CLINIC_INFO.phoneDisplay}
            </a>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {CLINIC_INFO.fullName}. All rights
            reserved.
          </p>
          <div className="flex items-center gap-4">
            <a
              href={CLINIC_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-300"
            >
              {CLINIC_INFO.instagramHandle}
            </a>
            <span className="h-3 w-px bg-white/15" />
            <Link
              href="/login?role=admin"
              className="inline-flex items-center gap-1 text-slate-400 transition hover:text-[#5EEAD4]"
            >
              <Shield className="h-3.5 w-3.5" />
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
