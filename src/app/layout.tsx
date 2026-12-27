import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CLINIC_INFO } from "@/lib/clinic-config";
import { extractPublicData, readDb } from "@/lib/server-db";
import { ClinicProvider } from "@/components/ClinicProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title:
    "DENT 'N' GUM — Dr. Akshat Sharma's Dental Clinic | Best Dentist in Vijay Nagar, Indore",
  description:
    "Modern, painless dental care opposite Bombay Hospital, Mahalaxmi Nagar, Vijay Nagar, Nipania, Indore. Rated 4.9/5 (364+ Google reviews). RCT, Implants, Braces, Clear Aligners, Crowns & Smile Makeovers. Open Sundays.",
  keywords: [
    "Best Dentist in Vijay Nagar Indore",
    "Dental Clinic opposite Bombay Hospital Indore",
    "Dent N Gum Dr Akshat Sharma",
    "Root Canal Treatment Indore",
    "Dental Implants Mahalaxmi Nagar Indore",
    "Clear Aligners Vijay Nagar Indore",
    "Sunday Dentist Indore",
  ],
  openGraph: {
    title: "DENT 'N' GUM — Dr. Akshat Sharma's Dental Clinic, Indore",
    description:
      "4.9/5 Rated • 364+ Google Reviews. Painless RCT, Dental Implants, Braces, Clear Aligners & Smile Makeovers opposite Bombay Hospital, Indore.",
    type: "website",
    locale: "en_IN",
    siteName: "DENT 'N' GUM Dental Clinic",
    images: [{ url: "/images/hero-clinic.jpg", width: 1280, height: 720 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "DENT 'N' GUM — Dr. Akshat Sharma's Dental Clinic",
    description:
      "Gentle, modern dental care in Vijay Nagar / Mahalaxmi Nagar, Indore. Call or WhatsApp +91 98730 63208.",
    images: ["/images/hero-clinic.jpg"],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const db = await readDb();
  const initialPublicData = extractPublicData(db);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Dentist",
    name: CLINIC_INFO.fullName,
    alternateName: ["Dent N Gum Indore", "Dr. Akshat Sharma Dental Clinic"],
    image: "/images/hero-clinic.jpg",
    telephone: "+919873063208",
    priceRange: "₹₹",
    address: {
      "@type": "PostalAddress",
      streetAddress:
        "1st Floor, 344 A, Near Mahalaxmi Gate, Opposite Bombay Hospital, Mahalaxmi Nagar, Vijay Nagar, Nipania",
      addressLocality: "Indore",
      addressRegion: "Madhya Pradesh",
      postalCode: "452010",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: CLINIC_INFO.coordinates.lat,
      longitude: CLINIC_INFO.coordinates.lng,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ],
        opens: "11:00",
        closes: "21:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Sunday",
        opens: "10:00",
        closes: "20:00",
      },
    ],
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: CLINIC_INFO.rating,
      reviewCount: CLINIC_INFO.reviewCount,
    },
    sameAs: [CLINIC_INFO.instagramUrl, CLINIC_INFO.googleMapsUrl],
    medicalSpecialty: [
      "Endodontics",
      "Implantology",
      "Orthodontics",
      "Cosmetic Dentistry",
      "Pediatric Dentistry",
    ],
  };

  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-white text-slate-900 antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ClinicProvider initialData={initialPublicData}>
          {children}
        </ClinicProvider>
      </body>
    </html>
  );
}
