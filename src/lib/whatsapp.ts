import { CLINIC_INFO } from "@/lib/clinic-config";
import type { Appointment } from "@/lib/types";

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return digits;
  if (digits.length === 11 && digits.startsWith("0")) return `91${digits.slice(1)}`;
  return digits || CLINIC_INFO.whatsappNumber;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const normalized = normalizeIndianPhone(phone);
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function buildClinicChatUrl(message: string): string {
  return buildWhatsAppUrl(CLINIC_INFO.whatsappNumber, message);
}

export function buildBookingClinicMessage(booking: Pick<
  Appointment,
  "bookingId" | "patientName" | "patientPhone" | "serviceName" | "date" | "timeSlot" | "notes"
>): string {
  const lines = [
    `Hello DENT 'N' GUM Team,`,
    `I have booked an appointment through the website:`,
    ``,
    `Booking ID: ${booking.bookingId}`,
    `Patient: ${booking.patientName}`,
    `Phone: ${booking.patientPhone}`,
    `Treatment: ${booking.serviceName}`,
    `Preferred Date: ${booking.date}`,
    `Time Slot: ${booking.timeSlot}`,
  ];
  if (booking.notes?.trim()) {
    lines.push(`Notes: ${booking.notes.trim()}`);
  }
  lines.push(``, `Please confirm my appointment. Thank you!`);
  return lines.join("\n");
}

export function buildPatientConfirmationMessage(booking: Pick<
  Appointment,
  "bookingId" | "patientName" | "serviceName" | "date" | "timeSlot" | "status"
>): string {
  return [
    `Namaste ${booking.patientName} 🙏`,
    ``,
    `Your dental appointment at *DENT 'N' GUM — Dr. Akshat Sharma's Dental Clinic* is *${booking.status}*.`,
    ``,
    `• Booking ID: ${booking.bookingId}`,
    `• Treatment: ${booking.serviceName}`,
    `• Date: ${booking.date}`,
    `• Time: ${booking.timeSlot}`,
    `• Location: ${CLINIC_INFO.shortAddress}`,
    ``,
    `Need to reschedule? Call or reply on ${CLINIC_INFO.phoneDisplay}.`,
    `Maps: ${CLINIC_INFO.googleMapsUrl}`,
  ].join("\n");
}

export function buildPatientReminderMessage(booking: Pick<
  Appointment,
  "bookingId" | "patientName" | "serviceName" | "date" | "timeSlot"
>): string {
  return [
    `Hello ${booking.patientName},`,
    `This is a friendly reminder for your upcoming visit at *DENT 'N' GUM* (Opposite Bombay Hospital, Indore).`,
    ``,
    `• Booking ID: ${booking.bookingId}`,
    `• Treatment: ${booking.serviceName}`,
    `• Date & Time: ${booking.date} at ${booking.timeSlot}`,
    ``,
    `Please reply to confirm or let us know if you need to reschedule. See you soon!`,
  ].join("\n");
}

export function formatTimeTo24(slot: string): { hour: number; minute: number } {
  const match = slot.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return { hour: 11, minute: 0 };
  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const period = match[3].toUpperCase();
  if (period === "PM" && hour !== 12) hour += 12;
  if (period === "AM" && hour === 12) hour = 0;
  return { hour, minute };
}

export function formatMinutesTo12Hour(totalMinutes: number): string {
  const hour24 = Math.floor(totalMinutes / 60);
  const minute = totalMinutes % 60;
  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${String(minute).padStart(2, "0")} ${period}`;
}

export function normalizeSlotLabel(slot: string): string {
  const trimmed = slot.trim().toUpperCase().replace(/\s+/g, " ");
  return trimmed.replace(/^0(\d:)/, "$1");
}

export function parseTimeHHMM(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (Number.isFinite(h) ? h : 11) * 60 + (Number.isFinite(m) ? m : 0);
}

export function generateDailyTimeSlots(
  dateStr: string,
  settings: {
    weekdayOpen: string;
    weekdayClose: string;
    sundayOpen: string;
    sundayClose: string;
    slotIntervalMinutes: number;
    closedDates: string[];
  }
): string[] {
  if (!dateStr || settings.closedDates.includes(dateStr)) return [];
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return [];
  const isSunday = parsed.getDay() === 0;
  const start = parseTimeHHMM(isSunday ? settings.sundayOpen : settings.weekdayOpen);
  const end = parseTimeHHMM(isSunday ? settings.sundayClose : settings.weekdayClose);
  const step = Math.max(15, settings.slotIntervalMinutes || 30);

  const slots: string[] = [];
  // Last bookable slot starts at least one interval before closing
  for (let m = start; m <= end - step; m += step) {
    slots.push(formatMinutesTo12Hour(m));
  }
  return slots;
}

export function buildIcsDownloadContent(booking: Appointment): string {
  const { hour, minute } = formatTimeTo24(booking.timeSlot);
  const [year, month, day] = booking.date.split("-").map(Number);
  const start = new Date(year, month - 1, day, hour, minute, 0);
  const end = new Date(start.getTime() + 45 * 60 * 1000);

  const fmt = (d: Date) =>
    `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(
      d.getDate()
    ).padStart(2, "0")}T${String(d.getHours()).padStart(2, "0")}${String(
      d.getMinutes()
    ).padStart(2, "0")}00`;

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//DENT N GUM Indore//Appointment Booking//EN",
    "BEGIN:VEVENT",
    `UID:${booking.bookingId}@dentngum.in`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${booking.serviceName} — DENT 'N' GUM`,
    `DESCRIPTION:Booking ID: ${booking.bookingId}\\nDoctor: ${CLINIC_INFO.doctorName}\\nPhone: ${CLINIC_INFO.phoneDisplay}`,
    `LOCATION:${CLINIC_INFO.fullAddress}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
