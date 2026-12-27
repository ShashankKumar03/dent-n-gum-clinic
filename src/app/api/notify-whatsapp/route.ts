import { NextResponse } from "next/server";
import { z } from "zod";
import { readDb } from "@/lib/server-db";
import { dispatchDualWhatsAppNotification } from "@/lib/whatsapp-server";

const notifySchema = z.object({
  bookingId: z.string().min(3),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = notifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "bookingId is required" }, { status: 400 });
    }

    const db = await readDb();
    const appointment = db.appointments.find(
      (a) => a.bookingId === parsed.data.bookingId || a.id === parsed.data.bookingId
    );
    if (!appointment) {
      return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
    }

    const dispatch = await dispatchDualWhatsAppNotification(
      appointment,
      db.settings
    );
    return NextResponse.json(dispatch);
  } catch {
    return NextResponse.json(
      { error: "Unable to dispatch WhatsApp notification." },
      { status: 500 }
    );
  }
}
