import React, { useEffect, useRef, useState } from "react";
import { useJourney } from "./store";

const STOPS = [
  { id: "hero-section", label: "Start" },
  { id: "about-section", label: "About" },
  { id: "projects-section", label: "Projects" },
  { id: "skills-section", label: "Skills" },
  { id: "contact-section", label: "Contact" },
];

/**
 * A chapter made of story beats. The stage stays pinned (sticky) while the
 * visitor scrolls through one 100vh snap per beat. Each beat is a short
 * line of narration; the 3D world on screen changes with it.
 */
export function JourneySection({ id, steps, label }) {
  const [step, setStep] = useState(0);
  const snapRefs = useRef([]);
  const setBeat = useJourney((s) => s.setBeat);

  useEffect(() => {
    const root = document.getElementById("content-container");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const n = Number(e.target.dataset.step);
          setStep(n);
          setBeat(id, n);
        });
      },
      { root, threshold: 0.55 }
    );
    snapRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [id, steps.length, setBeat]);

  return (
    <section id={id} className="journey" style={{ height: `${steps.length * 100}vh` }} aria-label={label}>
      <div className="journey-stage">
        {steps.map((render, i) => {
          const state = i === step ? "is-active" : i < step ? "is-past" : "is-next";
          return (
            <div key={i} className={`journey-step ${state}`} aria-hidden={i !== step} inert={i !== step ? "" : undefined}>
              {render()}
            </div>
          );
        })}
        {steps.length > 1 && (
          <ol className="journey-dots" aria-label={`${label}: beat ${step + 1} of ${steps.length}`}>
            {steps.map((_, i) => (
              <li key={i} className={i === step ? "on" : i < step ? "done" : ""} />
            ))}
          </ol>
        )}
      </div>
      {steps.map((_, i) => (
        <div
          key={i}
          ref={(el) => (snapRefs.current[i] = el)}
          data-step={i}
          className="journey-snap"
          style={{ top: `${i * 100}vh` }}
          aria-hidden="true"
        />
      ))}
    </section>
  );
}

/**
 * One story beat: a short chapter line, a big title, one or two sentences.
 * Lines arrive one after another, like subtitles.
 */
export function Narration({ media, kicker, title, hue = "gold", children, actions, align = "left" }) {
  return (
    <div className={`narration narration--${align}`} style={{ "--hue": `var(--${hue})` }}>
      {media}
      {kicker && <p className="n-kicker">{kicker}</p>}
      <h2 className="n-title">{title}</h2>
      {children && <div className="n-body">{children}</div>}
      {actions && <div className="n-actions">{actions}</div>}
    </div>
  );
}

/** Route rail: where the visitor is on the trip. Click a stop to fly there. */
export function RouteRail() {
  const active = useJourney((s) => s.section);
  const activeIndex = Math.max(0, STOPS.findIndex((s) => s.id === active));

  // The hero has no story beats, so mark it from scroll position
  const setBeat = useJourney((s) => s.setBeat);
  useEffect(() => {
    const root = document.getElementById("content-container");
    const hero = document.getElementById("hero-section");
    if (!hero) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setBeat("hero-section", 0), { root, threshold: 0.6 });
    io.observe(hero);
    return () => io.disconnect();
  }, [setBeat]);

  return (
    <nav className="route-rail" aria-label="Journey">
      <ol>
        {STOPS.map((s, i) => (
          <li key={s.id} className={i === activeIndex ? "on" : i < activeIndex ? "done" : ""}>
            <button
              type="button"
              onClick={() => document.getElementById(s.id)?.scrollIntoView({ behavior: "smooth" })}
              aria-current={i === activeIndex ? "step" : undefined}
            >
              <span className="route-node" aria-hidden="true" />
              <span className="route-label">{s.label}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}

const LOG_NAMES = {
  "hero-section": "On the launch pad",
  "about-section": "Crew file",
  "projects-section": "Mission archive",
  "skills-section": "Star chart",
  "contact-section": "Landing",
};

/** Top-left HUD: a flight log with a mission clock counting from launch. */
export function FlightLog() {
  const section = useJourney((s) => s.section);
  const clockRef = useRef(null);

  useEffect(() => {
    const start = performance.now();
    const tick = () => {
      const t = Math.floor((performance.now() - start) / 1000);
      const mm = String(Math.floor(t / 60)).padStart(2, "0");
      const ss = String(t % 60).padStart(2, "0");
      if (clockRef.current) clockRef.current.textContent = `T+${mm}:${ss}`;
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flight-log" aria-hidden="true">
      <p className="fl-title">Flight log of Parth Bajaj</p>
      <p className="fl-row">
        <span ref={clockRef} className="fl-clock">T+00:00</span>
        <span className="fl-now">{LOG_NAMES[section]}</span>
      </p>
    </div>
  );
}
