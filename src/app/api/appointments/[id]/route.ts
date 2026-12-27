import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth";
import { mutateDb } from "@/lib/server-db";
import { generateDailyTimeSlots, normalizeSlotLabel } from "@/lib/whatsapp";

const patchSchema = z.object({
  status: z.enum(["Pending", "Confirmed", "Completed", "Cancelled"]).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  timeSlot: z.string().min(4).optional(),
  treatmentNotes: z.string().max(1500).optional(),
  prescriptionSummary: z.string().max(1500).optional(),
  invoiceAmount: z.number().min(0).optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  const { id } = await context.params;
  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  const updates = parsed.data;
  const result = await mutateDb((db) => {
    const apt = db.appointments.find((a) => a.id === id);
    if (!apt) return { error: "Appointment not found", status: 404 as const };

    const isOwner =
      apt.patientId === session.userId ||
      (apt.patientEmail &&
        apt.patientEmail.toLowerCase() === session.email.toLowerCase()) ||
      apt.patientPhone.replace(/\D/g, "").slice(-10) ===
        session.phone.replace(/\D/g, "").slice(-10);

    if (session.role !== "admin" && !isOwner) {
      return { error: "Forbidden", status: 403 as const };
    }

    if (session.role !== "admin") {
      if (updates.status && updates.status !== "Cancelled") {
        return {
          error: "Patients can only cancel or reschedule their appointments.",
          status: 403 as const,
        };
      }
      if (
        updates.treatmentNotes !== undefined ||
        updates.prescriptionSummary !== undefined ||
        updates.invoiceAmount !== undefined
      ) {
        return { error: "Forbidden", status: 403 as const };
      }
    }

    const nextDate = updates.date ?? apt.date;
    const nextSlot = normalizeSlotLabel(updates.timeSlot ?? apt.timeSlot);
    if (updates.date || updates.timeSlot) {
      const validSlots = generateDailyTimeSlots(nextDate, db.settings);
      if (!validSlots.includes(nextSlot)) {
        return {
          error: "Selected slot is unavailable or outside clinic hours.",
          status: 400 as const,
        };
      }
      const conflict = db.appointments.some(
        (other) =>
          other.id !== apt.id &&
          other.date === nextDate &&
          normalizeSlotLabel(other.timeSlot) === nextSlot &&
          (other.status === "Confirmed" || other.status === "Pending")
      );
      if (conflict) {
        return {
          error: "Another booking already holds that date and time.",
          status: 409 as const,
        };
      }
      apt.date = nextDate;
      apt.timeSlot = nextSlot;
      if (session.role !== "admin") apt.status = "Pending";
    }

    if (updates.status) apt.status = updates.status;
    if (updates.treatmentNotes !== undefined)
      apt.treatmentNotes = updates.treatmentNotes;
    if (updates.prescriptionSummary !== undefined)
      apt.prescriptionSummary = updates.prescriptionSummary;
    if (updates.invoiceAmount !== undefined)
      apt.invoiceAmount = updates.invoiceAmount;

    apt.updatedAt = new Date().toISOString();
    return { appointment: apt };
  });

  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json(result);
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const { id } = await context.params;
  const removed = await mutateDb((db) => {
    const before = db.appointments.length;
    db.appointments = db.appointments.filter((a) => a.id !== id);
    return db.appointments.length < before;
  });
  if (!removed) {
    return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
