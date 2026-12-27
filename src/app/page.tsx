import React from "react";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { QuickInfoBar } from "@/components/QuickInfoBar";
import { AboutSection } from "@/components/AboutSection";
import { ServicesSection } from "@/components/ServicesSection";
import { GallerySection } from "@/components/GallerySection";
import { ReviewsSection } from "@/components/ReviewsSection";
import { FaqSection } from "@/components/FaqSection";
import { LocationContactSection } from "@/components/LocationContactSection";
import { Footer } from "@/components/Footer";
import { WhatsAppWidget } from "@/components/WhatsAppWidget";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main>
        <HeroSection />
        <QuickInfoBar />
        <AboutSection />
        <ServicesSection />
        <GallerySection />
        <ReviewsSection />
        <FaqSection />
        <LocationContactSection />
      </main>
      <Footer />
      <WhatsAppWidget />
    </div>
  );
}
