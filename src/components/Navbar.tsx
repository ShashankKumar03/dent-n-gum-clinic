"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Shield,
  User,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useClinic } from "@/components/ClinicProvider";

const NAV_LINKS = [
  { label: "Home", href: "/#home" },
  { label: "About Doctor", href: "/#about" },
  { label: "Services & Fees", href: "/#services" },
  { label: "Gallery", href: "/#gallery" },
  { label: "Reviews", href: "/#reviews" },
  { label: "Contact", href: "/#contact" },
];

export function Navbar() {
  const { publicData, user, openBooking, logout } = useClinic();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setLoginOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const showAnnouncement =
    publicData.settings.announcementEnabled &&
    publicData.settings.announcementText.trim().length > 0;

  return (
    <header className="no-print sticky top-0 z-50 w-full">
      {showAnnouncement && (
        <div className="bg-[#0F766E] px-4 py-1.5 text-center text-xs font-medium text-teal-50">
          <span>{publicData.settings.announcementText}</span>
        </div>
      )}

      <nav
        aria-label="Primary navigation"
        className={`w-full border-b transition-all duration-200 ${
          scrolled
            ? "border-slate-200/80 bg-white/88 shadow-sm backdrop-blur-xl"
            : "border-slate-100/80 bg-white/80 backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
            aria-label="DENT 'N' GUM Home"
          >
            <BrandLogo />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-teal-50/70 hover:text-[#0F766E]"
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Desktop Actions */}
          <div className="hidden items-center gap-2.5 lg:flex">
            <div className="relative" ref={dropdownRef}>
              {user ? (
                <button
                  type="button"
                  onClick={() => setLoginOpen((o) => !o)}
                  className="inline-flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50/70 px-3.5 py-2 text-sm font-semibold text-[#0F766E] transition hover:bg-teal-100/70"
                >
                  {user.role === "admin" ? (
                    <Shield className="h-4 w-4" />
                  ) : (
                    <User className="h-4 w-4" />
                  )}
                  <span className="max-w-[110px] truncate">{user.name.split(" ")[0]}</span>
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setLoginOpen((o) => !o)}
                  aria-expanded={loginOpen}
                  aria-haspopup="menu"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:border-teal-300 hover:text-[#0F766E]"
                >
                  <User className="h-4 w-4" />
                  Login
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>
              )}

              <AnimatePresence>
                {loginOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.16 }}
                    role="menu"
                    className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-xl shadow-slate-900/10"
                  >
                    {user ? (
                      <>
                        <div className="border-b border-slate-100 px-3 py-2">
                          <p className="truncate text-xs font-semibold text-slate-900">
                            {user.name}
                          </p>
                          <p className="truncate text-[11px] text-slate-500">
                            {user.role === "admin" ? "Clinic Admin" : "Patient Account"}
                          </p>
                        </div>
                        <Link
                          href={user.role === "admin" ? "/admin" : "/patient"}
                          onClick={() => setLoginOpen(false)}
                          className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-teal-50 hover:text-[#0F766E]"
                        >
                          <LayoutDashboard className="h-4 w-4" />
                          {user.role === "admin" ? "Admin Dashboard" : "Patient Portal"}
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setLoginOpen(false);
                            logout();
                          }}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50"
                        >
                          <LogOut className="h-4 w-4" />
                          Sign Out
                        </button>
                      </>
                    ) : (
                      <>
                        <Link
                          href="/login?role=patient"
                          onClick={() => setLoginOpen(false)}
                          role="menuitem"
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-teal-50 hover:text-[#0F766E]"
                        >
                          <User className="h-4 w-4 text-[#0F766E]" />
                          <div>
                            <div className="font-semibold">Patient Login</div>
                            <div className="text-[11px] text-slate-500">
                              View bookings &amp; notes
                            </div>
                          </div>
                        </Link>
                        <Link
                          href="/login?role=admin"
                          onClick={() => setLoginOpen(false)}
                          role="menuitem"
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Shield className="h-4 w-4 text-slate-600" />
                          <div>
                            <div className="font-semibold">Admin Login</div>
                            <div className="text-[11px] text-slate-500">
                              Clinic dashboard
                            </div>
                          </div>
                        </Link>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() => openBooking()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#0F766E]/25 transition hover:bg-[#0b5a54] active:scale-[0.98]"
            >
              <Calendar className="h-4 w-4" />
              Book Appointment
            </button>
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => openBooking()}
              className="rounded-xl bg-[#0F766E] px-3 py-2 text-xs font-semibold text-white shadow-sm"
            >
              Book
            </button>
            <button
              type="button"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              onClick={() => setMobileOpen((o) => !o)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-t border-slate-100 bg-white lg:hidden"
            >
              <div className="space-y-1 px-4 py-4">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-teal-50 hover:text-[#0F766E]"
                  >
                    {item.label}
                  </Link>
                ))}
                <div className="my-2 border-t border-slate-100 pt-3">
                  {user ? (
                    <div className="flex flex-col gap-2">
                      <Link
                        href={user.role === "admin" ? "/admin" : "/patient"}
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center justify-center gap-2 rounded-xl border border-teal-200 bg-teal-50 py-2.5 text-sm font-semibold text-[#0F766E]"
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        {user.role === "admin" ? "Admin Dashboard" : "Patient Portal"}
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setMobileOpen(false);
                          logout();
                        }}
                        className="rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-rose-600"
                      >
                        Sign Out
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        href="/login?role=patient"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700"
                      >
                        <User className="h-4 w-4 text-[#0F766E]" />
                        Patient Login
                      </Link>
                      <Link
                        href="/login?role=admin"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700"
                      >
                        <Shield className="h-4 w-4 text-slate-600" />
                        Admin Login
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}
