import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { mutateDb } from "@/lib/server-db";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  phone: z
    .string()
    .trim()
    .refine(
      (v) => v.replace(/\D/g, "").length >= 10,
      "Enter a valid mobile number"
    ),
  email: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
  message: z.string().trim().min(6, "Please write a brief message").max(1000),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid message details" },
        { status: 400 }
      );
    }

    const msg = await mutateDb((db) => {
      const entry = {
        id: `msg-${crypto.randomUUID().slice(0, 8)}`,
        name: parsed.data.name,
        phone: parsed.data.phone,
        email: parsed.data.email || undefined,
        message: parsed.data.message,
        createdAt: new Date().toISOString(),
      };
      db.messages.unshift(entry);
      return entry;
    });

    return NextResponse.json({ message: msg }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to send your message right now." },
      { status: 500 }
    );
  }
}
