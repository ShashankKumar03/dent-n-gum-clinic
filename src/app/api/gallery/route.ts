import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth";
import { mutateDb, readDb } from "@/lib/server-db";

const createGallerySchema = z.object({
  title: z.string().trim().min(2),
  treatment: z.string().trim().min(2),
  category: z.string().trim().min(2),
  description: z.string().trim().min(6),
  beforeImage: z.string().trim().min(1),
  afterImage: z.string().trim().min(1),
  duration: z.string().trim().default("1–2 visits"),
  isDemoPlaceholder: z.boolean().default(false),
  featured: z.boolean().default(false),
});

export async function GET() {
  const db = await readDb();
  return NextResponse.json({ gallery: db.gallery });
}

export async function POST(req: Request) {
  const session = await getCurrentSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const body = await req.json();
  const parsed = createGallerySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid gallery details" }, { status: 400 });
  }
  const item = await mutateDb((db) => {
    const entry = {
      id: `gal-${crypto.randomUUID().slice(0, 8)}`,
      ...parsed.data,
    };
    db.gallery.unshift(entry);
    return entry;
  });
  return NextResponse.json({ item }, { status: 201 });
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
  const removed = await mutateDb((db) => {
    const before = db.gallery.length;
    db.gallery = db.gallery.filter((g) => g.id !== id);
    return db.gallery.length < before;
  });
  if (!removed) {
    return NextResponse.json({ error: "Item not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
