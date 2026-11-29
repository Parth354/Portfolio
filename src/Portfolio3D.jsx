import React, { useState, useEffect, lazy, Suspense } from "react";
import "./index.css";
import { RouteRail, FlightLog } from "./components/journey/Journey";

// The boot loader lives in index.html, so it paints before any JS loads.
// Everything heavy (three.js, the 3D scene) loads in lazy chunks.
const CanvasBackground = lazy(() => import("./components/CanvasBackground"));
const HeroSection = lazy(() => import("./components/sections/HeroSection"));
const AboutSection = lazy(() => import("./components/sections/AboutSection"));
const ProjectsSection = lazy(() => import("./components/sections/ProjectsSection"));
const SkillsSection = lazy(() => import("./components/sections/SkillsSection"));
const ContactSection = lazy(() => import("./components/sections/ContactSection"));

export default function Portfolio3D() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isLoading) window.__boot?.done();
  }, [isLoading]);

  return (
    <Suspense fallback={null}>
      <CanvasBackground isLoading={isLoading} setIsLoading={setIsLoading} />

      {!isLoading && (
        <>
          <RouteRail />
          <FlightLog />
        </>
      )}

      <main id="content-container" aria-live="polite">
        <HeroSection />
        <AboutSection />
        <ProjectsSection />
        <SkillsSection />
        <ContactSection />
      </main>
    </Suspense>
  );
}
