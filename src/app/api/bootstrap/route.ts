import { NextResponse } from "next/server";
import { extractPublicData, readDb } from "@/lib/server-db";

export async function GET() {
  const db = await readDb();
  return NextResponse.json(extractPublicData(db));
}
