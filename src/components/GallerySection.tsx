"use client";

import React from "react";
import { motion } from "framer-motion";
import { ExternalLink, Instagram, Sparkles } from "lucide-react";
import { CLINIC_INFO } from "@/lib/clinic-config";
import { useClinic } from "@/components/ClinicProvider";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";

const IG_TILES = [
  { img: "/images/hero-clinic.jpg", caption: "Modern Operatory • Indore" },
  { img: "/images/service-braces.jpg", caption: "Clear Aligners & Braces" },
  { img: "/images/service-implant.jpg", caption: "Digital Implant Planning" },
  { img: "/images/service-crowns.jpg", caption: "Zirconia Aesthetic Crowns" },
];

export function GallerySection() {
  const { publicData } = useClinic();

  return (
    <section id="gallery" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CCFBF1] px-3.5 py-1 text-xs font-semibold text-[#0F766E]">
              <Sparkles className="h-3.5 w-3.5" />
              Smile Gallery &amp; Transformations
            </span>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Drag to Compare Real-Look Smile Results
            </h2>
            <p className="mt-2.5 text-base text-slate-600">
              Slide left and right to explore how conservative alignment,
              bonding, and brightening enhance natural smiles.
            </p>
          </div>

          <a
            href={CLINIC_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-xs transition hover:border-teal-300 hover:text-[#0F766E]"
          >
            <Instagram className="h-4 w-4 text-pink-600" />
            Follow {CLINIC_INFO.instagramHandle}
            <ExternalLink className="h-3.5 w-3.5 opacity-60" />
          </a>
        </div>

        {/* Interactive Sliders */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5 }}
          className="mt-10 grid gap-8 md:grid-cols-2"
        >
          {publicData.gallery.slice(0, 4).map((item) => (
            <BeforeAfterSlider
              key={item.id}
              beforeImage={item.beforeImage}
              afterImage={item.afterImage}
              title={item.title}
              treatment={item.treatment}
              description={item.description}
              duration={item.duration}
              isDemoPlaceholder={item.isDemoPlaceholder}
            />
          ))}
        </motion.div>

        {/* Instagram Preview Strip */}
        <div className="mt-14 rounded-3xl border border-teal-100 bg-gradient-to-br from-[#F0FDFA] to-white p-6 sm:p-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500 via-rose-500 to-amber-400 text-white shadow-sm">
                <Instagram className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {CLINIC_INFO.instagramHandle}
                </h3>
                <p className="text-xs text-slate-600">
                  Behind-the-scenes, dental tips &amp; real clinic updates from
                  DENT &apos;N&apos; GUM Indore
                </p>
              </div>
            </div>
            <a
              href={CLINIC_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0F766E]"
            >
              View on Instagram
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {IG_TILES.map((tile) => (
              <a
                key={tile.caption}
                href={CLINIC_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-square overflow-hidden rounded-2xl bg-slate-100"
              >
                <img
                  src={tile.img}
                  alt={tile.caption}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex items-end bg-gradient-to-t from-slate-900/65 via-transparent to-transparent p-3 opacity-90 transition group-hover:opacity-100">
                  <span className="text-[11px] font-medium text-white">
                    {tile.caption}
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
