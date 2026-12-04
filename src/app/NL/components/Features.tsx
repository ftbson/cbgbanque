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
      title: "Betaalrekening",
      description: "Belgisch IBAN, Visa-kaart, directe betalingen. €0 kosten.",
    },
    {
      id: "savings",
      icon: "fa-solid fa-dollar-sign",
      iconBg: "gradient-green",
      glowColor: "22, 163, 74",
      highlightColor: "#22c55e",
      title: "Sparen",
      highlight: "3,25%",
      description: "Onbeperkte spaardoelen, dagelijkse rente. Direct beschikbaar.",
    },
    {
      id: "virtual-cards",
      icon: "fa-solid fa-clone",
      iconBg: "gradient-purple",
      glowColor: "147, 51, 234",
      title: "Virtuele Kaarten",
      description: "Maak in 2 seconden een eenmalige kaart. Maximale beveiliging online.",
    },
    {
      id: "loans",
      icon: "fa-solid fa-house",
      iconBg: "gradient-amber",
      glowColor: "234, 88, 12",
      highlightColor: "#f97316",
      title: "Leningen Vanaf",
      highlight: "5,90%",
      description: "Antwoord in 24u. Auto, woning, perso. Tot €50.000 over 84 maanden.",
    },
    {
      id: "payments",
      icon: "fa-solid fa-arrow-right",
      iconBg: "gradient-cyan",
      glowColor: "8, 145, 178",
      title: "Betalingen",
      description: "Betaal in winkels en online, in één gebaar, met uw CBG-kaart.",
    },
    {
      id: "exchange",
      icon: "fa-solid fa-globe",
      iconBg: "gradient-pink",
      glowColor: "225, 29, 72",
      title: "Valutawissel",
      description: "Betaal en pin in het buitenland met transparante wisselkoersen.",
    },
    {
      id: "transfers",
      icon: "fa-solid fa-arrows-up-down",
      iconBg: "gradient-indigo",
      glowColor: "37, 99, 235",
      title: "Overschrijvingen",
      description: "Stuur geld snel, in België en Europa, in enkele seconden.",
    },
    {
      id: "travel",
      icon: "fa-solid fa-paper-plane",
      iconBg: "gradient-emerald",
      glowColor: "5, 150, 105",
      title: "Reizen",
      description: "Blijf de controle over uw kaart, waar u ook bent: direct blokkeren.",
    },
  ];

  return (
    <section className="features-section">
      <div className="features-bg-glow glow-features-1"></div>
      <div className="features-bg-glow glow-features-2"></div>

      <div className="features-container">
        <div className="features-header">
          <span className="features-tag">Eén App. Al Uw Financiën.</span>
          <h2 className="features-title">
            Alles Om Uw Geld Te Beheren Op Één <span className="gradient-text">Plaats.</span>
          </h2>
          <p className="features-subtitle">
            Een vereenvoudigde, ultrasnelle en veilige bankervaring ontworpen voor uw dagelijks leven.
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