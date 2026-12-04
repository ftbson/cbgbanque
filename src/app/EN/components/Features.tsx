"use client";

import React from "react";

interface FeatureCard {
  id: string;
  icon: string;
  iconBg: string;
  glowColor: string;
  highlightColor?: string;
  title: string;
  highlight?: string;
  description: string;
}

export default function Features() {
  const featuresData: FeatureCard[] = [
    {
      id: "account",
      icon: "fa-regular fa-credit-card",
      iconBg: "gradient-blue",
      glowColor: "37, 99, 235",
      title: "Current Account",
      description: "Belgian IBAN, Visa card, instant payments. €0 fees.",
    },
    {
      id: "savings",
      icon: "fa-solid fa-dollar-sign",
      iconBg: "gradient-green",
      glowColor: "22, 163, 74",
      highlightColor: "#22c55e",
      title: "Savings",
      highlight: "3.25%",
      description: "Unlimited vaults, daily interest. Immediate availability.",
    },
    {
      id: "virtual-cards",
      icon: "fa-solid fa-clone",
      iconBg: "gradient-purple",
      glowColor: "147, 51, 234",
      title: "Virtual Cards",
      description: "Create a disposable card in 2 seconds. Maximum security online.",
    },
    {
      id: "loans",
      icon: "fa-solid fa-house",
      iconBg: "gradient-amber",
      glowColor: "234, 88, 12",
      highlightColor: "#f97316",
      title: "Loans From",
      highlight: "5.90%",
      description: "Response in 24h. Auto, home, personal. Up to €50,000 over 84 months.",
    },
    {
      id: "payments",
      icon: "fa-solid fa-arrow-right",
      iconBg: "gradient-cyan",
      glowColor: "8, 145, 178",
      title: "Payments",
      description: "Pay in-store and online, in one gesture, with your CBG card.",
    },
    {
      id: "exchange",
      icon: "fa-solid fa-globe",
      iconBg: "gradient-pink",
      glowColor: "225, 29, 72",
      title: "Exchange",
      description: "Pay and withdraw abroad with transparent exchange rates.",
    },
    {
      id: "transfers",
      icon: "fa-solid fa-arrows-up-down",
      iconBg: "gradient-indigo",
      glowColor: "37, 99, 235",
      title: "Transfers",
      description: "Send money fast, in Belgium and Europe, in seconds.",
    },
    {
      id: "travel",
      icon: "fa-solid fa-paper-plane",
      iconBg: "gradient-emerald",
      glowColor: "5, 150, 105",
      title: "Travel",
      description: "Keep control of your card wherever you are: instant blocking.",
    },
  ];

  return (
    <section className="features-section">
      <div className="features-bg-glow glow-features-1"></div>
      <div className="features-bg-glow glow-features-2"></div>

      <div className="features-container">
        <div className="features-header">
          <span className="features-tag">One App. All Your Finances.</span>
          <h2 className="features-title">
            Everything to Manage Your Money in One <span className="gradient-text">Place.</span>
          </h2>
          <p className="features-subtitle">
            A simplified, ultra-fast and secure banking experience designed for your daily life.
          </p>
        </div>

        <div className="features-grid">
          {featuresData.map((feature, index) => (
            <div
              key={feature.id}
              className="feature-card"
              style={
                {
                  "--card-glow": feature.glowColor,
                  "--card-highlight-color": feature.highlightColor || "#4ade80",
                  animationDelay: `${index * 0.08}s`,
                } as React.CSSProperties
              }
            >
              <div className="card-top-bar">
                <div className={`feature-icon-wrapper ${feature.iconBg}`}>
                  <i className={feature.icon}></i>
                </div>
              </div>

              <h3 className="card-title">
                {feature.title}{" "}
                {feature.highlight && (
                  <span className="card-highlight">{feature.highlight}</span>
                )}
              </h3>

              <p className="card-description">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}