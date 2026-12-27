"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { MotionConfig, AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import type { PublicClinicData, SafeUser } from "@/lib/types";
import { BookingModal } from "@/components/BookingModal";

interface ToastItem {
  id: string;
  type: "success" | "error" | "info";
  message: string;
}

interface ClinicContextValue {
  publicData: PublicClinicData;
  refreshPublicData: () => Promise<void>;
  user: SafeUser | null;
  authLoading: boolean;
  refreshAuth: () => Promise<void>;
  logout: () => Promise<void>;
  bookingOpen: boolean;
  preselectedServiceId: string | undefined;
  openBooking: (serviceId?: string) => void;
  closeBooking: () => void;
  toast: (message: string, type?: "success" | "error" | "info") => void;
}

const ClinicContext = createContext<ClinicContextValue | null>(null);

export function ClinicProvider({
  initialData,
  children,
}: {
  initialData: PublicClinicData;
  children: React.ReactNode;
}) {
  const [publicData, setPublicData] = useState<PublicClinicData>(initialData);
  const [user, setUser] = useState<SafeUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [preselectedServiceId, setPreselectedServiceId] = useState<
    string | undefined
  >(undefined);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const toast = useCallback(
    (message: string, type: "success" | "error" | "info" = "success") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const refreshPublicData = useCallback(async () => {
    try {
      const res = await fetch("/api/bootstrap", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as PublicClinicData;
        setPublicData(data);
        try {
          window.localStorage.setItem("dng_public_cache", JSON.stringify(data));
        } catch {
          // ignore storage quota errors
        }
      }
    } catch {
      // keep existing state
    }
  }, []);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { user: SafeUser | null };
        setUser(data.user);
      }
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAuth();
    refreshPublicData();
  }, [refreshAuth, refreshPublicData]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    toast("You have been signed out.", "info");
  }, [toast]);

  const openBooking = useCallback((serviceId?: string) => {
    setPreselectedServiceId(serviceId);
    setBookingOpen(true);
  }, []);

  const closeBooking = useCallback(() => {
    setBookingOpen(false);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ClinicContext.Provider
        value={{
          publicData,
          refreshPublicData,
          user,
          authLoading,
          refreshAuth,
          logout,
          bookingOpen,
          preselectedServiceId,
          openBooking,
          closeBooking,
          toast,
        }}
      >
        {children}

        <BookingModal
          isOpen={bookingOpen}
          onClose={closeBooking}
          preselectedServiceId={preselectedServiceId}
        />

        {/* Global Toast Stack */}
        <div
          aria-live="polite"
          className="no-print pointer-events-none fixed bottom-24 left-1/2 z-[100] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 flex-col gap-2 sm:bottom-6 sm:left-6 sm:translate-x-0"
        >
          <AnimatePresence>
            {toasts.map((t) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                className={`pointer-events-auto flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg backdrop-blur-md ${
                  t.type === "success"
                    ? "border-teal-200 bg-white/95 text-slate-900"
                    : t.type === "error"
                    ? "border-rose-200 bg-rose-50/95 text-rose-900"
                    : "border-slate-200 bg-white/95 text-slate-800"
                }`}
              >
                {t.type === "success" && (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                )}
                {t.type === "error" && (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                )}
                {t.type === "info" && (
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                )}
                <span className="flex-1 leading-snug">{t.message}</span>
                <button
                  type="button"
                  aria-label="Dismiss notification"
                  onClick={() =>
                    setToasts((prev) => prev.filter((item) => item.id !== t.id))
                  }
                  className="text-slate-400 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </ClinicContext.Provider>
    </MotionConfig>
  );
}

export function useClinic() {
  const ctx = useContext(ClinicContext);
  if (!ctx) throw new Error("useClinic must be used within ClinicProvider");
  return ctx;
}
