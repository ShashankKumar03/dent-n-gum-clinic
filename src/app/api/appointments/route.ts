import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth";
import { generateBookingId, mutateDb, readDb } from "@/lib/server-db";
import { generateDailyTimeSlots, normalizeSlotLabel } from "@/lib/whatsapp";
import { dispatchDualWhatsAppNotification } from "@/lib/whatsapp-server";
import type { Appointment } from "@/lib/types";

const createBookingSchema = z.object({
  serviceId: z.string().min(1, "Please select a treatment"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Select a valid date"),
  timeSlot: z.string().min(4, "Select an available time slot"),
  patientName: z.string().trim().min(2, "Full name is required"),
  patientPhone: z
    .string()
    .trim()
    .refine(
      (v) => v.replace(/\D/g, "").length >= 10,
      "Enter a valid 10-digit mobile number"
    ),
  patientEmail: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
  age: z.string().trim().max(4).optional(),
  gender: z.string().trim().max(20).optional(),
  notes: z.string().trim().max(500).optional(),
});

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  const db = await readDb();
  if (session.role === "admin") {
    return NextResponse.json({
      appointments: [...db.appointments].sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt)
      ),
      careReminders: db.careReminders,
      messages: db.messages,
    });
  }

  const userDigits = session.phone.replace(/\D/g, "").slice(-10);
  const mine = db.appointments
    .filter((a) => {
      if (a.patientId === session.userId) return true;
      if (a.patientEmail && a.patientEmail.toLowerCase() === session.email.toLowerCase())
        return true;
      const aptDigits = a.patientPhone.replace(/\D/g, "").slice(-10);
      return userDigits.length === 10 && aptDigits === userDigits;
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  const reminders = db.careReminders.filter(
    (r) => !r.patientId || r.patientId === session.userId
  );

  return NextResponse.json({ appointments: mine, careReminders: reminders });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid booking details" },
        { status: 400 }
      );
    }

    const session = await getCurrentSession();
    const data = parsed.data;

    const outcome = await mutateDb((db) => {
      const service = db.services.find((s) => s.id === data.serviceId);
      if (!service) {
        return { error: "Selected treatment was not found.", status: 404 as const };
      }

      if (db.settings.closedDates.includes(data.date)) {
        return {
          error: "The clinic is closed on the selected date. Please choose another day.",
          status: 400 as const,
        };
      }

      const normalizedSlot = normalizeSlotLabel(data.timeSlot);
      const validSlots = generateDailyTimeSlots(data.date, db.settings);
      if (!validSlots.includes(normalizedSlot)) {
        return {
          error: "Selected time slot is outside clinic hours for that day.",
          status: 400 as const,
        };
      }

      const conflict = db.appointments.some(
        (a) =>
          a.date === data.date &&
          normalizeSlotLabel(a.timeSlot) === normalizedSlot &&
          (a.status === "Confirmed" || a.status === "Pending")
      );
      if (conflict) {
        return {
          error: "This slot was just reserved. Please pick another available time.",
          status: 409 as const,
        };
      }

      const now = new Date().toISOString();
      const appointment: Appointment = {
        id: `apt-${crypto.randomUUID().slice(0, 8)}`,
        bookingId: generateBookingId(db.appointments.length),
        patientId: session?.role === "patient" ? session.userId : undefined,
        patientName: data.patientName,
        patientPhone: data.patientPhone,
        patientEmail: data.patientEmail || undefined,
        age: data.age || undefined,
        gender: data.gender || undefined,
        serviceId: service.id,
        serviceName: service.name,
        estimatedFee: service.feeLabel,
        date: data.date,
        timeSlot: normalizedSlot,
        status: "Pending",
        notes: data.notes || undefined,
        invoiceAmount: service.minFee,
        createdAt: now,
        updatedAt: now,
      };

      db.appointments.unshift(appointment);
      return { appointment, settings: db.settings };
    });

    if ("error" in outcome) {
      return NextResponse.json({ error: outcome.error }, { status: outcome.status });
    }

    const whatsapp = await dispatchDualWhatsAppNotification(
      outcome.appointment,
      outcome.settings
    );

    await mutateDb((db) => {
      const target = db.appointments.find((a) => a.id === outcome.appointment.id);
      if (target) {
        target.whatsappDispatched = {
          provider: whatsapp.provider,
          clinicStatus: whatsapp.clinicStatus,
          patientStatus: whatsapp.patientStatus,
          lastAttemptAt: new Date().toISOString(),
        };
      }
    });

    return NextResponse.json(
      {
        appointment: {
          ...outcome.appointment,
          whatsappDispatched: {
            provider: whatsapp.provider,
            clinicStatus: whatsapp.clinicStatus,
            patientStatus: whatsapp.patientStatus,
            lastAttemptAt: new Date().toISOString(),
          },
        },
        whatsapp,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Could not complete booking right now. Please try again." },
      { status: 500 }
    );
  }
}
