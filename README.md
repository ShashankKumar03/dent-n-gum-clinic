# DENT 'N' GUM — Dr. Akshat Sharma's Dental Clinic Web Application

A modern, responsive, production-ready web application for **DENT 'N' GUM (Dr. Akshat Sharma's Dental Clinic)** located opposite Bombay Hospital in Mahalaxmi Nagar / Vijay Nagar / Nipania, Indore, Madhya Pradesh.

## Verified Clinic Details
- **Clinic Name:** DENT 'N' GUM — Dr. Akshat Sharma's Dental Clinic
- **Lead Doctor:** Dr. Akshat Sharma
- **Address:** 1st Floor, 344 A, Near Mahalaxmi Gate, Opposite Bombay Hospital, Mahalaxmi Nagar, Vijay Nagar, Nipania, Indore, Madhya Pradesh 452010
- **Phone / WhatsApp:** `+91 98730 63208` (`https://wa.me/919873063208`)
- **Instagram:** `@dent_n_gum` (`https://instagram.com/dent_n_gum`)
- **Rating:** 4.9 / 5 stars (364+ verified Google reviews)
- **Hours:** Mon – Sat: 11:00 AM – 9:00 PM | Sunday: 10:00 AM – 8:00 PM

## Key Features
1. **Public Website (`/`):** Sticky glassmorphic navbar, hero section with floating rating badge and dual CTAs, quick info bar, About Dr. Akshat Sharma & sterilization protocols, interactive Services & Transparent INR Fee Guide, draggable Before & After comparison sliders + Instagram preview strip, Patient Reviews carousel, FAQ accordion, embedded interactive Google Map + contact form, footer, and floating pulsing WhatsApp widget with quick preset prompts.
2. **Multi-Step Appointment Booking (Modal + `/book`):** Treatment selection (pre-fillable from service cards), date & time slot picker respecting clinic hours, holiday closures, and double-booking conflict prevention, patient details, receipt printing, `.ics` calendar download, and **dual WhatsApp notifications** (one-click `wa.me` links for clinic + patient, plus `/api/notify-whatsapp` server handler ready for Meta Cloud API, Twilio, or Interakt webhook credentials).
3. **Patient Portal (`/patient`):** Email/mobile sign-in & sign-up, upcoming/past appointments, reschedule & cancel flows, printable prescription/invoice preview, dental care reminders, and quick WhatsApp support.
4. **Admin / Doctor Dashboard (`/admin`):** Overview KPIs + Recharts revenue chart, searchable/filterable Appointment Manager with `Confirm`, `Done`, `Notes/Rx`, `Cancel`, and `Send WhatsApp Reminder` actions, live Services & Fees CRUD editor, Gallery & Reviews manager, and Clinic Hours / Holiday Closures / Announcement Banner / WhatsApp API settings.
5. **SEO & Accessibility:** Semantic HTML, OpenGraph metadata, `Dentist` / `LocalBusiness` JSON-LD schema, `prefers-reduced-motion` support, and keyboard-accessible interactive controls.

## Demo Login Credentials
| Role | Email | Password |
|------|-------|----------|
| **Patient Demo** | `patient@dentngum.demo` | `Patient@2026` |
| **Admin Demo** | `admin@dentngum.demo` | `Admin@2026` |

## Getting Started
```bash
npm install
cp .env.example .env.local
npm run dev
```
For production:
```bash
npm run build
npm run start
```

## Replacing Placeholders & Connecting Live Services
- **Doctor Portrait:** Replace `public/images/doctor-portrait.jpg` with Dr. Akshat Sharma's real photo (same filename).
- **Before & After Photos:** Replace images in `public/images/` or add real cases from `/admin` -> Gallery & Reviews.
- **Credentials:** Update the BDS/MDS & registration placeholder line inside `src/components/AboutSection.tsx`.
- **Automated Dual WhatsApp API:** Set `WHATSAPP_PROVIDER` (`meta_cloud`, `twilio`, or `webhook`) and corresponding credentials inside `.env.local` (see `.env.example`).
- **Database Swap:** Current persistence uses a concurrency-safe JSON repository (`src/lib/server-db.ts` -> `data/clinic-db.json`). Swap `readDb` / `mutateDb` with Supabase or Prisma calls to connect PostgreSQL.
