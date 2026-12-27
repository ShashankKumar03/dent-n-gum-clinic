import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth";
import { mutateDb, readDb } from "@/lib/server-db";

const settingsSchema = z.object({
  announcementEnabled: z.boolean().optional(),
  announcementText: z.string().trim().max(240).optional(),
  weekdayOpen: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  weekdayClose: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  sundayOpen: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  sundayClose: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  slotIntervalMinutes: z.number().min(15).max(90).optional(),
  closedDates: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional(),
  emergencyPhone: z.string().trim().min(8).optional(),
  whatsappNumber: z.string().trim().min(10).optional(),
  whatsappProvider: z.enum(["none", "meta_cloud", "twilio", "webhook"]).optional(),
  autoNotifyPatient: z.boolean().optional(),
  autoNotifyClinic: z.boolean().optional(),
});

export async function GET() {
  const db = await readDb();
  return NextResponse.json({ settings: db.settings });
}

export async function PATCH(req: Request) {
  const session = await getCurrentSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const body = await req.json();
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid settings values" }, { status: 400 });
  }
  const updated = await mutateDb((db) => {
    Object.assign(db.settings, parsed.data);
    return db.settings;
  });
  return NextResponse.json({ settings: updated });
}
