"use client";

import React, { useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";

interface BeforeAfterSliderProps {
  beforeImage: string;
  afterImage: string;
  title: string;
  treatment: string;
  description: string;
  duration: string;
  isDemoPlaceholder?: boolean;
}

export function BeforeAfterSlider({
  beforeImage,
  afterImage,
  title,
  treatment,
  description,
  duration,
  isDemoPlaceholder,
}: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(4, Math.min(96, pct)));
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
      <div
        ref={containerRef}
        className="relative aspect-[4/3] w-full cursor-ew-resize select-none overflow-hidden bg-slate-100 touch-none"
        onPointerDown={(e) => {
          draggingRef.current = true;
          (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          updateFromClientX(e.clientX);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
      >
        {/* After image (base layer) */}
        <img
          src={afterImage}
          alt={`${title} — after treatment`}
          draggable={false}
          className="pointer-events-none h-full w-full object-cover"
        />

        {/* Before image (clipped left overlay) */}
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <img
            src={beforeImage}
            alt={`${title} — before treatment`}
            draggable={false}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Labels */}
        <span className="pointer-events-none absolute top-3.5 left-3.5 rounded-full bg-slate-900/75 px-3 py-1 text-[11px] font-semibold tracking-wider text-white uppercase backdrop-blur">
          Before
        </span>
        <span className="pointer-events-none absolute top-3.5 right-3.5 rounded-full bg-[#0F766E]/90 px-3 py-1 text-[11px] font-semibold tracking-wider text-white uppercase backdrop-blur">
          After
        </span>

        {/* Divider line + handle */}
        <div
          className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_10px_rgba(15,23,42,0.45)]"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#0F766E] text-white shadow-lg">
            <MoveHorizontal className="h-5 w-5" />
          </div>
        </div>

        {/* Keyboard-accessible range control */}
        <input
          type="range"
          min={4}
          max={96}
          value={Math.round(position)}
          aria-label={`Compare before and after for ${title}`}
          onChange={(e) => setPosition(Number(e.target.value))}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>

      <div className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-[#CCFBF1]/80 px-2.5 py-0.5 text-[11px] font-semibold text-[#0F766E]">
            {treatment}
          </span>
          <span className="text-xs font-medium text-slate-500">
            Timeline: {duration}
          </span>
        </div>
        <h3 className="mt-2.5 font-display text-lg font-bold text-slate-900">
          {title}
        </h3>
        <p className="mt-1 text-sm text-slate-600">{description}</p>
        {isDemoPlaceholder && (
          <p className="mt-2.5 text-[11px] font-medium text-amber-700">
            Illustrative preview — replace with clinic case photos from the Admin
            Dashboard.
          </p>
        )}
      </div>
    </div>
  );
}
