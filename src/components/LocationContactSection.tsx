"use client";

import React, { useState } from "react";
import {
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  CheckCircle2,
} from "lucide-react";
import { CLINIC_INFO } from "@/lib/clinic-config";
import { buildClinicChatUrl } from "@/lib/whatsapp";
import { useClinic } from "@/components/ClinicProvider";

export function LocationContactSection() {
  const { toast } = useClinic();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (phone.replace(/\D/g, "").length < 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (message.trim().length < 6) {
      setError("Please write a short message.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, email, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not send message.");
        toast(data.error || "Could not send message.", "error");
        return;
      }
      setSent(true);
      setName("");
      setPhone("");
      setEmail("");
      setMessage("");
      toast("Message received! Our clinic team will reach out shortly.");
    } catch {
      setError("Network error. Please call or WhatsApp us directly.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="contact"
      className="border-t border-slate-100 bg-[#F8FAFC] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CCFBF1] px-3.5 py-1 text-xs font-semibold text-[#0F766E]">
            <MapPin className="h-3.5 w-3.5" />
            Visit Us in Indore
          </span>
          <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Location &amp; Contact
          </h2>
          <p className="mt-2.5 text-base text-slate-600">
            Conveniently located opposite Bombay Hospital, Mahalaxmi Nagar —
            easily accessible from Vijay Nagar &amp; Nipania.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Map + Info Cards */}
          <div className="flex flex-col gap-5 lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
              <div className="aspect-[16/10] w-full bg-slate-100">
                <iframe
                  title="DENT 'N' GUM Dental Clinic location map opposite Bombay Hospital Indore"
                  src={CLINIC_INFO.googleMapsEmbedUrl}
                  className="h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3.5">
                <p className="text-xs font-medium text-slate-600">
                  {CLINIC_INFO.fullAddress}
                </p>
                <a
                  href={CLINIC_INFO.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#0F766E] hover:underline"
                >
                  Open in Google Maps
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <a
                href={CLINIC_INFO.phoneHref}
                className="flex flex-col gap-1.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:border-teal-300"
              >
                <Phone className="h-5 w-5 text-[#0F766E]" />
                <span className="text-xs font-semibold text-slate-500">
                  Call Clinic
                </span>
                <span className="font-display text-sm font-bold text-slate-900">
                  {CLINIC_INFO.phoneDisplay}
                </span>
              </a>

              <a
                href={buildClinicChatUrl(
                  "Hello DENT 'N' GUM! I have a question regarding dental treatment."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col gap-1.5 rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-4 shadow-xs transition hover:border-[#25D366]"
              >
                <MessageCircle className="h-5 w-5 text-[#25D366]" />
                <span className="text-xs font-semibold text-emerald-700">
                  WhatsApp Chat
                </span>
                <span className="font-display text-sm font-bold text-slate-900">
                  Quick Reply Desk
                </span>
              </a>

              <div className="flex flex-col gap-1.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
                <Clock className="h-5 w-5 text-[#0F766E]" />
                <span className="text-xs font-semibold text-slate-500">
                  Timings
                </span>
                <span className="text-xs font-semibold text-slate-900">
                  Mon–Sat: 11 AM – 9 PM
                </span>
                <span className="text-xs text-slate-600">Sun: 10 AM – 8 PM</span>
              </div>
            </div>
          </div>

          {/* Quick Contact Form */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
              <h3 className="font-display text-xl font-bold text-slate-900">
                Send a Quick Message
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Have a question about treatment, fees, or a second opinion?
                Write to Dr. Akshat&apos;s team.
              </p>

              {sent ? (
                <div className="mt-6 rounded-2xl border border-teal-200 bg-[#F0FDFA] p-5 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-[#0F766E]" />
                  <h4 className="mt-3 font-display text-base font-bold text-slate-900">
                    Thank you! Message sent.
                  </h4>
                  <p className="mt-1 text-xs text-slate-600">
                    Our reception desk will call or WhatsApp you during clinic
                    hours.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="mt-4 rounded-xl border border-teal-200 bg-white px-4 py-2 text-xs font-semibold text-[#0F766E]"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Full Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Priya Sharma"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#0F766E] focus:ring-2 focus:ring-teal-500/20"
                      required
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="mb-1.5 block text-xs font-semibold text-slate-700"
                      >
                        Mobile Number *
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98XXX XXXXX"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#0F766E] focus:ring-2 focus:ring-teal-500/20"
                        required
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="mb-1.5 block text-xs font-semibold text-slate-700"
                      >
                        Email (Optional)
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#0F766E] focus:ring-2 focus:ring-teal-500/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      How can we help? *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Ask about tooth pain, root canal cost, aligner consultation, or Sunday slot availability..."
                      className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#0F766E] focus:ring-2 focus:ring-teal-500/20"
                      required
                    />
                  </div>

                  {error && (
                    <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0b5a54] disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" />
                    {submitting ? "Sending..." : "Send Message"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
