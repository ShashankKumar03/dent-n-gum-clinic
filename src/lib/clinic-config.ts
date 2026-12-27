export const CLINIC_INFO = {
  brandName: "DENT 'N' GUM",
  fullName: "DENT 'N' GUM — Dr. Akshat Sharma's Dental Clinic",
  doctorName: "Dr. Akshat Sharma",
  shortAddress: "1st Floor, 344 A, Near Mahalaxmi Gate, Opposite Bombay Hospital, Indore",
  fullAddress:
    "1st Floor, 344 A, Near Mahalaxmi Gate, Opposite Bombay Hospital, Mahalaxmi Nagar, Vijay Nagar, Nipania, Indore, Madhya Pradesh",
  postalCode: "452010",
  city: "Indore",
  state: "Madhya Pradesh",
  country: "IN",
  phoneDisplay: "+91 98730 63208",
  phoneHref: "tel:+919873063208",
  whatsappNumber: "919873063208",
  instagramHandle: "@dent_n_gum",
  instagramUrl: "https://instagram.com/dent_n_gum",
  googleMapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Dent+N+Gum+Dr+Akshat+Sharma+344+A+Mahalaxmi+Nagar+Opposite+Bombay+Hospital+Indore",
  googleMapsEmbedUrl:
    "https://maps.google.com/maps?q=344+A,+Mahalaxmi+Nagar,+Opposite+Bombay+Hospital,+Vijay+Nagar,+Indore,+Madhya+Pradesh+452010&t=&z=15&ie=UTF8&iwloc=&output=embed",
  googleReviewUrl:
    "https://www.google.com/maps/search/?api=1&query=Dent+N+Gum+Dr+Akshat+Sharma+Indore+reviews",
  rating: 4.9,
  reviewCount: 364,
  hoursLabelWeekday: "Mon – Sat: 11:00 AM – 9:00 PM",
  hoursLabelSunday: "Sunday: 10:00 AM – 8:00 PM",
  coordinates: {
    lat: 22.7545,
    lng: 75.9035,
  },
} as const;

export const SERVICE_CATEGORIES = [
  "All",
  "General",
  "Restorative",
  "Cosmetic",
  "Orthodontics",
  "Implants",
] as const;

export const FAQ_ITEMS = [
  {
    q: "Is a Root Canal Treatment (RCT) painful?",
    a: "Modern root canal therapy at DENT 'N' GUM uses gentle local anesthesia, rotary endodontics, and digital X-rays so the procedure is comfortable and virtually painless. Most patients compare it to getting a routine filling and feel immediate relief from toothache.",
  },
  {
    q: "Are you open on Sundays for working professionals and families?",
    a: "Yes! Our clinic is open every Sunday from 10:00 AM to 8:00 PM, in addition to Monday – Saturday from 11:00 AM to 9:00 PM. We recommend booking ahead on weekends so we can reserve your preferred slot with minimal waiting.",
  },
  {
    q: "Do you offer flexible payment or EMI options for implants and braces?",
    a: "Yes. Because dental implants, braces, clear aligners, and smile makeovers happen in planned stages, we offer convenient milestone-based payments and can discuss flexible EMI options during your consultation.",
  },
  {
    q: "Where is the clinic located and is parking available near Bombay Hospital?",
    a: "We are located on the 1st Floor of 344 A, Near Mahalaxmi Gate, directly opposite Bombay Hospital in Mahalaxmi Nagar (Vijay Nagar / Nipania), Indore. Two-wheeler and car parking is easily accessible along the Mahalaxmi Gate main road.",
  },
  {
    q: "How does your clinic handle sterilization and hygiene?",
    a: "Every instrument follows a strict multi-step sterilization protocol using ultrasonic cleaning and medical-grade autoclave cycles with sealed sterilization pouches. Single-use disposables are opened fresh in front of each patient.",
  },
  {
    q: "Can I visit for a sudden toothache, broken tooth, or dental emergency?",
    a: "Yes. Please call or WhatsApp us directly at +91 98730 63208 for same-day priority emergency slots for severe tooth pain, swelling, knocked-out or chipped teeth, or dislodged crowns.",
  },
] as const;

export const DEMO_ACCOUNTS = {
  patient: {
    email: "patient@dentngum.demo",
    password: "Patient@2026",
    label: "Demo Patient",
  },
  admin: {
    email: "admin@dentngum.demo",
    password: "Admin@2026",
    label: "Dr. Akshat (Admin)",
  },
} as const;
