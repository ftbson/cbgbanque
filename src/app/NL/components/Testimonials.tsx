"use client";

import React from "react";

interface Testimonial {
  id: string;
  quote: string;
  author: string;
  initial: string;
  avatarBg: string;
}

export default function Testimonials() {
  const testimonialsData: Testimonial[] = [
    {
      id: "1",
      quote: "Ik heb mijn rekening in slechts enkele minuten geopend. Nul kosten op mijn overschrijvingen en een vloeiende interface - simpelweg perfect voor het dagelijks beheren van mijn budget.",
      author: "Eric K.",
      initial: "E",
      avatarBg: "avatar-blue",
    },
    {
      id: "2",
      quote: "De spaarbooster-service is een echte parel. Dagelijkse rente betalingen geven me een optimale opbrengst zonder mijn kapitaal te blokkeren. 100% aanbevolen!",
      author: "Aisha M.",
      initial: "A",
      avatarBg: "avatar-green",
    },
    {
      id: "3",
      quote: "Een persoonlijke lening aanvragen was nog nooit zo simpel. Snel antwoord in minder dan 24u en ultra-concurrentieve tarieven. Een moderne bank die haar beloften nakomt.",
      author: "Steven B.",
      initial: "S",
      avatarBg: "avatar-purple",
    },
    {
      id: "4",
      quote: "De generatie van eenmalige virtuele kaarten heeft mijn online aankopen volledig beveiligd. Geen zorgen meer over fraude, een echt geruststellend gevoel.",
      author: "Chantal R.",
      initial: "C",
      avatarBg: "avatar-amber",
    },
    {
      id: "5",
      quote: "Omdat ik vaak buiten de eurozone reis, heeft de multi-valuta wisselkoers zonder verborgen kosten me een fortuin bespaard. Chapeau voor het hele team!",
      author: "Julian P.",
      initial: "J",
      avatarBg: "avatar-cyan",
    },
    {
      id: "6",
      quote: "Klantenservice is reactief, professioneel en luisterend. De beste neo-bank die ik tot nu toe heb gebruikt.",
      author: "Nathalie D.",
      initial: "N",
      avatarBg: "avatar-pink",
    },
  ];

  const duplicatedTestimonials = [...testimonialsData, ...testimonialsData];

  return (
    <section className="testimonials-section">
      <div className="testimonials-header">
        <span className="testimonials-tag">KLANTBEOORDELINGEN</span>
        <h2 className="testimonials-title">Wat Onze Klanten Zeggen</h2>
        <p className="testimonials-subtitle">
          Ontdek waarom duizenden gebruikers CBGBank vertrouwen voor hun dagelijkse bankzaken.
        </p>
      </div>

      <div className="marquee-container">
        <div className="marquee-track">
          {duplicatedTestimonials.map((item, index) => (
            <div key={`${item.id}-${index}`} className="testimonial-card">
              <div className="quote-icon">
                <i className="fa-solid fa-quote-left"></i>
              </div>
              <p className="testimonial-quote">"{item.quote}"</p>
              <div className="testimonial-author-box">
                <div className={`author-avatar ${item.avatarBg}`}>
                  {item.initial}
                </div>
                <span className="author-name">{item.author}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}