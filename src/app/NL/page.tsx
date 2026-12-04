"use client";

import Link from "next/link";
import Hero from "@/app/NL/components/Hero";
import Features from "@/app/NL/components/Features";
import CtaSection from "@/app/NL/components/CtaSection";
import Testimonials from "@/app/NL/components/Testimonials";


export default function Home() {
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <main>
      {/* 1. Hero Section */}
      <Hero />

      {/* 2. Features / Bank Ecosystem */}
      <Features />

       <CtaSection />
       <Testimonials />


      {/* Scroll to Top Button */}
      <section className="scroll-top-section">
        <button
          onClick={scrollToTop}
          className="scroll-top-btn-fixed"
          aria-label="Terug naar boven"
        >
          <i className="fa-solid fa-arrow-up"></i>
        </button>
      </section>
    </main>
  );
}