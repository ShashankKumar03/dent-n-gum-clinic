import fs from "fs/promises";
import path from "path";
import { createSeedDatabase } from "@/lib/seed-data";
import type { ClinicDatabase, PublicClinicData } from "@/lib/types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "clinic-db.json");

let writeQueue: Promise<void> = Promise.resolve();

async function ensureDbFile(): Promise<ClinicDatabase> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as ClinicDatabase;
    if (!parsed || !Array.isArray(parsed.services) || !Array.isArray(parsed.users)) {
      throw new Error("Invalid DB shape");
    }
    return parsed;
  } catch {
    const seed = createSeedDatabase();
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DB_PATH, JSON.stringify(seed, null, 2), "utf8");
    return seed;
  }
}

/**
 * Reads the current database snapshot.
 * Repository boundary: replace these functions with Supabase/Prisma calls
 * when deploying with a hosted PostgreSQL backend.
 */
export async function readDb(): Promise<ClinicDatabase> {
  return ensureDbFile();
}

export async function mutateDb<T>(
  updater: (db: ClinicDatabase) => T | Promise<T>
): Promise<T> {
  let result!: T;
  const run = async () => {
    const db = await ensureDbFile();
    result = await updater(db);
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmpPath = `${DB_PATH}.${Date.now()}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(db, null, 2), "utf8");
    await fs.rename(tmpPath, DB_PATH);
  };
  writeQueue = writeQueue.then(run, run);
  await writeQueue;
  return result;
}

export function extractPublicData(db: ClinicDatabase): PublicClinicData {
  return {
    services: [...db.services]
      .filter((s) => s.active)
      .sort((a, b) => a.order - b.order),
    gallery: db.gallery,
    reviews: db.reviews.filter((r) => r.featured),
    settings: db.settings,
    bookedSlots: db.appointments
      .filter((a) => a.status === "Confirmed" || a.status === "Pending")
      .map((a) => ({ date: a.date, timeSlot: a.timeSlot })),
  };
}

export function generateBookingId(existingCount: number): string {
  const year = new Date().getFullYear();
  const seq = 1045 + existingCount + Math.floor(Math.random() * 7);
  return `DNG-${year}-${seq}`;
}
