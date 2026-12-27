import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth";
import { mutateDb, readDb } from "@/lib/server-db";
import type { DentalService } from "@/lib/types";

const serviceSchema = z.object({
  name: z.string().trim().min(2),
  category: z.enum(["General", "Restorative", "Cosmetic", "Orthodontics", "Implants"]),
  shortDescription: z.string().trim().min(8),
  duration: z.string().trim().min(2),
  feeLabel: z.string().trim().min(2),
  minFee: z.number().min(0),
  maxFee: z.number().min(0).nullable().optional(),
  image: z.string().trim().optional(),
  iconName: z.string().trim().default("Stethoscope"),
  featured: z.boolean().default(false),
  active: z.boolean().default(true),
});

export async function GET() {
  const db = await readDb();
  const session = await getCurrentSession();
  const list =
    session?.role === "admin"
      ? [...db.services].sort((a, b) => a.order - b.order)
      : [...db.services].filter((s) => s.active).sort((a, b) => a.order - b.order);
  return NextResponse.json({ services: list });
}

export async function POST(req: Request) {
  const session = await getCurrentSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const body = await req.json();
  const parsed = serviceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid service data" },
      { status: 400 }
    );
  }

  const created = await mutateDb((db) => {
    const slug = parsed.data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const item: DentalService = {
      id: `srv-${crypto.randomUUID().slice(0, 8)}`,
      slug,
      name: parsed.data.name,
      category: parsed.data.category,
      shortDescription: parsed.data.shortDescription,
      duration: parsed.data.duration,
      feeLabel: parsed.data.feeLabel,
      minFee: parsed.data.minFee,
      maxFee: parsed.data.maxFee ?? null,
      image: parsed.data.image || "/images/service-cleaning.jpg",
      iconName: parsed.data.iconName,
      featured: parsed.data.featured,
      active: parsed.data.active,
      order: db.services.length + 1,
    };
    db.services.push(item);
    return item;
  });

  return NextResponse.json({ service: created }, { status: 201 });
}
