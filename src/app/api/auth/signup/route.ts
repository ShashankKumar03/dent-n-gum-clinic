import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword, setSessionCookie, toSafeUser } from "@/lib/auth";
import { mutateDb } from "@/lib/server-db";

const signupSchema = z.object({
  name: z.string().trim().min(2, "Full name is required"),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z
    .string()
    .trim()
    .refine(
      (v) => v.replace(/\D/g, "").length >= 10,
      "Enter a valid 10-digit mobile number"
    ),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid signup details" },
        { status: 400 }
      );
    }

    const { name, email, phone, password } = parsed.data;
    const normalizedEmail = email.toLowerCase();

    const created = await mutateDb((db) => {
      const exists = db.users.some(
        (u) => u.email.toLowerCase() === normalizedEmail
      );
      if (exists) return null;

      const user = {
        id: `usr-${crypto.randomUUID().slice(0, 8)}`,
        name,
        email: normalizedEmail,
        phone,
        role: "patient" as const,
        passwordHash: hashPassword(password),
        createdAt: new Date().toISOString(),
      };
      db.users.push(user);
      return user;
    });

    if (!created) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const safe = toSafeUser(created);
    await setSessionCookie(safe);
    return NextResponse.json({ user: safe }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to create account right now." },
      { status: 500 }
    );
  }
}
