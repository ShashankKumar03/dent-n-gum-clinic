import { CLINIC_INFO } from "@/lib/clinic-config";
import {
  buildBookingClinicMessage,
  buildPatientConfirmationMessage,
  buildWhatsAppUrl,
  normalizeIndianPhone,
} from "@/lib/whatsapp";
import type { Appointment, ClinicSettings } from "@/lib/types";

export interface DispatchResult {
  provider: string;
  mode: "live" | "fallback";
  clinicStatus: "sent" | "queued" | "fallback";
  patientStatus: "sent" | "queued" | "fallback";
  clinicWhatsAppUrl: string;
  patientWhatsAppUrl: string;
  detail: string;
}

async function sendViaMetaCloud(to: string, body: string): Promise<boolean> {
  const token = process.env.WHATSAPP_CLOUD_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const version = process.env.WHATSAPP_GRAPH_VERSION || "v21.0";
  if (!token || !phoneNumberId) return false;

  const res = await fetch(
    `https://graph.facebook.com/${version}/${phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: normalizeIndianPhone(to),
        type: "text",
        text: { body },
      }),
    }
  );
  return res.ok;
}

async function sendViaTwilio(to: string, body: string): Promise<boolean> {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_WHATSAPP_FROM;
  if (!sid || !token || !from) return false;

  const params = new URLSearchParams({
    From: from,
    To: `whatsapp:+${normalizeIndianPhone(to)}`,
    Body: body,
  });

  const auth = Buffer.from(`${sid}:${token}`).toString("base64");
  const res = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    }
  );
  return res.ok;
}

async function sendViaWebhook(payload: Record<string, unknown>): Promise<boolean> {
  const url = process.env.WHATSAPP_WEBHOOK_URL;
  if (!url) return false;
  const secret = process.env.WHATSAPP_WEBHOOK_SECRET;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(secret ? { "X-Webhook-Secret": secret } : {}),
    },
    body: JSON.stringify(payload),
  });
  return res.ok;
}

export async function dispatchDualWhatsAppNotification(
  booking: Appointment,
  settings?: Partial<ClinicSettings>
): Promise<DispatchResult> {
  const clinicNumber =
    settings?.whatsappNumber ||
    process.env.CLINIC_WHATSAPP_NUMBER ||
    CLINIC_INFO.whatsappNumber;
  const provider = (
    process.env.WHATSAPP_PROVIDER ||
    settings?.whatsappProvider ||
    "none"
  ).toLowerCase();

  const clinicMessage = buildBookingClinicMessage(booking);
  const patientMessage = buildPatientConfirmationMessage(booking);
  const clinicWhatsAppUrl = buildWhatsAppUrl(clinicNumber, clinicMessage);
  const patientWhatsAppUrl = buildWhatsAppUrl(booking.patientPhone, patientMessage);

  if (provider === "none") {
    return {
      provider: "wa.me-fallback",
      mode: "fallback",
      clinicStatus: "fallback",
      patientStatus: "fallback",
      clinicWhatsAppUrl,
      patientWhatsAppUrl,
      detail:
        "API keys not configured in .env yet — instant one-click WhatsApp links generated for both clinic and patient.",
    };
  }

  let clinicOk = false;
  let patientOk = false;

  try {
    if (provider === "meta_cloud") {
      [clinicOk, patientOk] = await Promise.all([
        sendViaMetaCloud(clinicNumber, clinicMessage),
        sendViaMetaCloud(booking.patientPhone, patientMessage),
      ]);
    } else if (provider === "twilio") {
      [clinicOk, patientOk] = await Promise.all([
        sendViaTwilio(clinicNumber, clinicMessage),
        sendViaTwilio(booking.patientPhone, patientMessage),
      ]);
    } else if (provider === "webhook") {
      const ok = await sendViaWebhook({
        event: "appointment.created",
        booking,
        clinicRecipient: normalizeIndianPhone(clinicNumber),
        patientRecipient: normalizeIndianPhone(booking.patientPhone),
        clinicMessage,
        patientMessage,
      });
      clinicOk = ok;
      patientOk = ok;
    }
  } catch (err) {
    console.error("[WhatsApp Dispatch Error]", err);
  }

  return {
    provider,
    mode: clinicOk || patientOk ? "live" : "fallback",
    clinicStatus: clinicOk ? "sent" : "fallback",
    patientStatus: patientOk ? "sent" : "fallback",
    clinicWhatsAppUrl,
    patientWhatsAppUrl,
    detail:
      clinicOk && patientOk
        ? `Automated confirmation sent via ${provider} to both clinic and patient.`
        : `Provider ${provider} unavailable or missing credentials — fallback wa.me links ready.`,
  };
}
