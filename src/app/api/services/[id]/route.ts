import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth";
import { mutateDb } from "@/lib/server-db";

const updateSchema = z.object({
  name: z.string().trim().min(2).optional(),
  category: z
    .enum(["General", "Restorative", "Cosmetic", "Orthodontics", "Implants"])
    .optional(),
  shortDescription: z.string().trim().min(8).optional(),
  duration: z.string().trim().min(2).optional(),
  feeLabel: z.string().trim().min(2).optional(),
  minFee: z.number().min(0).optional(),
  maxFee: z.number().min(0).nullable().optional(),
  image: z.string().trim().optional(),
  iconName: z.string().trim().optional(),
  featured: z.boolean().optional(),
  active: z.boolean().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const { id } = await context.params;
  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid service fields" }, { status: 400 });
  }

  const updated = await mutateDb((db) => {
    const srv = db.services.find((s) => s.id === id);
    if (!srv) return null;
    Object.assign(srv, parsed.data);
    return srv;
  });

  if (!updated) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }
  return NextResponse.json({ service: updated });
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
    const before = db.services.length;
    db.services = db.services.filter((s) => s.id !== id);
    return db.services.length < before;
  });
  if (!removed) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
