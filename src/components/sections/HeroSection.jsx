import React from "react";

export default function HeroSection() {
  return (
    <section id="hero-section" className="scroll-section hero-section" aria-label="Start">
      {/* The 3D name and starship are the hero. */}
      <div className="scroll-cue" aria-hidden="true">
        <span />
        Scroll to start the journey
      </div>
    </section>
  );
}
