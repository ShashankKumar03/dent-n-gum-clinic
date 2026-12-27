import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth";
import { mutateDb, readDb } from "@/lib/server-db";

const createReviewSchema = z.object({
  patientName: z.string().trim().min(2),
  rating: z.number().min(1).max(5).default(5),
  treatment: z.string().trim().min(2),
  comment: z.string().trim().min(8),
  dateLabel: z.string().trim().default("Recently"),
  source: z.enum(["Google", "Clinic"]).default("Google"),
  featured: z.boolean().default(true),
});

export async function GET() {
  const db = await readDb();
  return NextResponse.json({ reviews: db.reviews });
}

export async function POST(req: Request) {
  const session = await getCurrentSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const body = await req.json();
  const parsed = createReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid review data" }, { status: 400 });
  }
  const review = await mutateDb((db) => {
    const entry = {
      id: `rev-${crypto.randomUUID().slice(0, 8)}`,
      ...parsed.data,
    };
    db.reviews.unshift(entry);
    return entry;
  });
  return NextResponse.json({ review }, { status: 201 });
}

export async function DELETE(req: Request) {
  const session = await getCurrentSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }
  await mutateDb((db) => {
    db.reviews = db.reviews.filter((r) => r.id !== id);
  });
  return NextResponse.json({ ok: true });
}
