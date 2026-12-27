import { NextResponse } from "next/server";
import { z } from "zod";
import { setSessionCookie, toSafeUser, verifyPassword } from "@/lib/auth";
import { readDb } from "@/lib/server-db";

const loginSchema = z.object({
  identifier: z.string().trim().min(3, "Enter your email or mobile number"),
  password: z.string().min(4, "Enter your password"),
  expectedRole: z.enum(["patient", "admin"]).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid login input" },
        { status: 400 }
      );
    }

    const { identifier, password, expectedRole } = parsed.data;
    const normalizedId = identifier.toLowerCase();
    const idDigits = identifier.replace(/\D/g, "");

    const db = await readDb();
    const user = db.users.find((u) => {
      const emailMatch = u.email.toLowerCase() === normalizedId;
      const phoneDigits = u.phone.replace(/\D/g, "");
      const phoneMatch =
        idDigits.length >= 10 &&
        phoneDigits.slice(-10) === idDigits.slice(-10);
      return emailMatch || phoneMatch;
    });

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid email/mobile number or password." },
        { status: 401 }
      );
    }

    if (expectedRole && user.role !== expectedRole) {
      return NextResponse.json(
        {
          error:
            expectedRole === "admin"
              ? "This account is not an administrator account. Use Patient Login instead."
              : "Please use the Admin Login tab for administrator access.",
        },
        { status: 403 }
      );
    }

    const safe = toSafeUser(user);
    await setSessionCookie(safe);
    return NextResponse.json({ user: safe });
  } catch {
    return NextResponse.json(
      { error: "Unable to process login right now." },
      { status: 500 }
    );
  }
}
