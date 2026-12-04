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
      quote: "I opened my account in just a few minutes. Zero fees on my transfers and a smooth interface - simply perfect for managing my daily budget.",
      author: "Eric K.",
      initial: "E",
      avatarBg: "avatar-blue",
    },
    {
      id: "2",
      quote: "The savings booster service is a real gem. Daily interest payments give me optimal returns without locking up my capital. 100% recommended!",
      author: "Aisha M.",
      initial: "A",
      avatarBg: "avatar-green",
    },
    {
      id: "3",
      quote: "Getting a personal loan has never been this simple. Quick response in under 24h and ultra-competitive rates. A modern bank that delivers on its promises.",
      author: "Stephen B.",
      initial: "S",
      avatarBg: "avatar-purple",
    },
    {
      id: "4",
      quote: "The disposable virtual card generation has completely secured my online purchases. Zero fraud concerns - real peace of mind.",
      author: "Chantal R.",
      initial: "C",
      avatarBg: "avatar-amber",
    },
    {
      id: "5",
      quote: "Traveling often outside the eurozone, the multi-currency exchange with no hidden fees saved me a fortune. Kudos to the whole team!",
      author: "Julian P.",
      initial: "J",
      avatarBg: "avatar-cyan",
    },
    {
      id: "6",
      quote: "Customer support is responsive, professional and attentive. The best neo-bank I've had the chance to use so far.",
      author: "Natalie D.",
      initial: "N",
      avatarBg: "avatar-pink",
    },
  ];

  const duplicatedTestimonials = [...testimonialsData, ...testimonialsData];

  return (
    <section className="testimonials-section">
      <div className="testimonials-header">
        <span className="testimonials-tag">CUSTOMER REVIEWS</span>
        <h2 className="testimonials-title">What Our Customers Say</h2>
        <p className="testimonials-subtitle">
          Discover why thousands of users trust CBGBank for their daily banking.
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