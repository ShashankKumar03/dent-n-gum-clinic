export type ServiceCategory =
  | "General"
  | "Restorative"
  | "Cosmetic"
  | "Orthodontics"
  | "Implants";

export type AppointmentStatus =
  | "Pending"
  | "Confirmed"
  | "Completed"
  | "Cancelled";

export type UserRole = "patient" | "admin";

export interface DentalService {
  id: string;
  slug: string;
  name: string;
  category: ServiceCategory;
  shortDescription: string;
  duration: string;
  feeLabel: string;
  minFee: number;
  maxFee: number | null;
  image?: string;
  iconName: string;
  featured: boolean;
  active: boolean;
  order: number;
}

export interface Appointment {
  id: string;
  bookingId: string;
  patientId?: string;
  patientName: string;
  patientPhone: string;
  patientEmail?: string;
  age?: string;
  gender?: string;
  serviceId: string;
  serviceName: string;
  estimatedFee: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g., "11:30 AM"
  status: AppointmentStatus;
  notes?: string;
  treatmentNotes?: string;
  prescriptionSummary?: string;
  invoiceAmount?: number;
  createdAt: string;
  updatedAt: string;
  whatsappDispatched?: {
    provider: string;
    clinicStatus: "sent" | "queued" | "fallback";
    patientStatus: "sent" | "queued" | "fallback";
    lastAttemptAt: string;
  };
}

export interface GalleryItem {
  id: string;
  title: string;
  treatment: string;
  category: string;
  description: string;
  beforeImage: string;
  afterImage: string;
  duration: string;
  isDemoPlaceholder: boolean;
  featured: boolean;
}

export interface PatientReview {
  id: string;
  patientName: string;
  rating: number;
  treatment: string;
  comment: string;
  dateLabel: string;
  source: "Google" | "Clinic";
  featured: boolean;
}

export interface ClinicSettings {
  clinicName: string;
  announcementEnabled: boolean;
  announcementText: string;
  weekdayOpen: string; // "11:00"
  weekdayClose: string; // "21:00"
  sundayOpen: string; // "10:00"
  sundayClose: string; // "20:00"
  slotIntervalMinutes: number;
  closedDates: string[]; // YYYY-MM-DD holiday/emergency closure dates
  emergencyPhone: string;
  whatsappNumber: string;
  whatsappProvider: "none" | "meta_cloud" | "twilio" | "webhook";
  autoNotifyPatient: boolean;
  autoNotifyClinic: boolean;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  passwordHash: string;
  createdAt: string;
}

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  email?: string;
  message: string;
  createdAt: string;
}

export interface CareReminder {
  id: string;
  patientId?: string;
  title: string;
  description: string;
  dueLabel: string;
  priority: "routine" | "followup";
}

export interface ClinicDatabase {
  users: UserAccount[];
  services: DentalService[];
  appointments: Appointment[];
  gallery: GalleryItem[];
  reviews: PatientReview[];
  settings: ClinicSettings;
  messages: ContactMessage[];
  careReminders: CareReminder[];
}

export interface PublicClinicData {
  services: DentalService[];
  gallery: GalleryItem[];
  reviews: PatientReview[];
  settings: ClinicSettings;
  bookedSlots: { date: string; timeSlot: string }[];
}
