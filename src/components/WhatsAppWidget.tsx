"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, Send, X } from "lucide-react";
import { CLINIC_INFO } from "@/lib/clinic-config";
import { buildClinicChatUrl } from "@/lib/whatsapp";

const PRESETS = [
  {
    label: "Book Appointment",
    text: "Hello DENT 'N' GUM! I would like to book a dental appointment. Please share available slots.",
  },
  {
    label: "Ask About Fees",
    text: "Hi! Could you share approximate consultation and treatment fee details?",
  },
  {
    label: "Tooth Pain Emergency",
    text: "Urgent: I am having severe tooth pain and would like to visit Dr. Akshat Sharma today.",
  },
];

export function WhatsAppWidget() {
  const [open, setOpen] = useState(false);

  return (
    <div className="no-print fixed right-5 bottom-5 z-40 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.94 }}
            transition={{ duration: 0.2 }}
            className="w-[310px] overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-2xl shadow-slate-900/18"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-[#0F766E] px-4 py-3.5 text-white">
              <div className="flex items-center gap-2.5">
                <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[#25D366]">
                  <MessageCircle className="h-5 w-5 text-white" />
                  <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-[#0F766E] bg-emerald-300" />
                </div>
                <div>
                  <p className="text-sm font-bold leading-tight">
                    DENT &apos;N&apos; GUM Desk
                  </p>
                  <p className="text-[11px] text-teal-100">
                    Replies quickly on WhatsApp
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close WhatsApp popup"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1 text-teal-100 hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="space-y-3 bg-[#F8FAFC] p-4">
              <div className="rounded-2xl rounded-tl-sm border border-slate-200/70 bg-white p-3 text-xs leading-relaxed text-slate-700 shadow-xs">
                Have a dental question? Chat with{" "}
                <strong>Dr. Akshat&apos;s team</strong> on WhatsApp (
                {CLINIC_INFO.phoneDisplay}).
              </div>

              <div className="space-y-2">
                {PRESETS.map((p) => (
                  <a
                    key={p.label}
                    href={buildClinicChatUrl(p.text)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 transition hover:border-[#25D366] hover:bg-emerald-50 hover:text-emerald-900"
                  >
                    <span>{p.label}</span>
                    <Send className="h-3.5 w-3.5 text-[#25D366]" />
                  </a>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close WhatsApp support chat" : "Open WhatsApp support chat"}
        className="wa-pulse-btn flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-[#25D366]/35 transition hover:scale-105 hover:bg-[#1da851] active:scale-95"
      >
        {open ? (
          <X className="h-6 w-6" />
        ) : (
          <MessageCircle className="h-7 w-7 fill-white/15" />
        )}
      </button>
    </div>
  );
}
