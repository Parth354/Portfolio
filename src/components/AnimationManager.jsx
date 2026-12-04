// src/components/AnimationManager.jsx
//
// Scene choreography as a small state machine.
// - Each section reports when it becomes active (ScrollTrigger onToggle).
// - A transition is built fresh from the objects' real current state, so the
//   scene can never drift out of sync with the scroll position.
// - Scrolling during a transition never drops the event: the running
//   transition speeds up, then the scene continues to the latest section.
// - Every transition ends with snap(), which writes the exact final state.
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { isPortrait } from "../utils/device";

gsap.registerPlugin(ScrollTrigger);

const ORDER = ["hero", "about", "projects", "skills", "contact"];

// Staging per screen shape. Wide screens use the full frame; on portrait
// phones everything must fit a narrow vertical slice, so the black hole
// moves to the centre (behind the content) and the ship shrinks.
const STAGING = {
  wide: {
    ship: {
      hero: { x: 0, y: -2.2, z: -10, scale: 1.45 },
      about: { x: -13, y: 4, z: 0, scale: 0.2 },
      projects: { x: -13, y: 4, z: 0, scale: 0.2 },
      skills: { x: -13, y: 4, z: 0, scale: 0.2 },
      contact: { x: -13, y: 4, z: 0, scale: 0.2 },
    },
    planet: { x: -10.5, y: 2.3, z: -3, scale: 0.085 }, // part of the hero scene only
    hole: { x: 16, y: 0, z: 0, scale: 1.8 },
  },
  portrait: {
    ship: {
      hero: { x: 0, y: 0.6, z: -10, scale: 0.85 },
      // parked off screen during the story, like on wide screens
      about: { x: -8, y: 6, z: -4, scale: 0.08 },
      projects: { x: -8, y: 6, z: -4, scale: 0.08 },
      skills: { x: -8, y: 6, z: -4, scale: 0.08 },
      contact: { x: -8, y: 6, z: -4, scale: 0.08 },
    },
    planet: { x: -2.4, y: 5.6, z: -6, scale: 0.06 },
    hole: { x: 0, y: 1.5, z: -14, scale: 1.3 },
  },
};
let SHIP, PLANET, BLACK_HOLE;
function applyStaging() {
  const s = isPortrait() ? STAGING.portrait : STAGING.wide;
  SHIP = s.ship;
  PLANET = s.planet;
  BLACK_HOLE = s.hole;
}
applyStaging();

export default function AnimationManager({
  starshipRef,
  hero3DRef,
  geodeRef,
  projectsRef,
  skillsRef,
  contactRef,
  blackHoleRef,
  ringedPlanetRef,
}) {
  useEffect(() => {
    const ship = starshipRef.current;
    const planet = ringedPlanetRef.current;
    const hole = blackHoleRef.current;
    const objs = {
      hero: hero3DRef.current,
      about: geodeRef.current,
      projects: projectsRef.current,
      skills: skillsRef.current,
      contact: contactRef.current,
    };
    if (!ship || !planet || !hole || Object.values(objs).some((o) => !o)) return;

    let current = "hero"; // section the scene shows (or is moving to)
    let target = "hero"; // section the visitor is on
    let active = null; // running transition timeline

    // Expose the settled section for debugging and automated checks
    const stateEl = document.getElementById("canvas-container");

    // Write the exact final state for a section. No tweening.
    function snap(section) {
      stateEl?.setAttribute("data-scene", section);
      ORDER.forEach((key) => {
        const o = objs[key];
        const on = key === section;
        o.visible = on;
        o.position.set(0, 0, 0);
        o.scale.setScalar(on ? 1 : 0.0001);
      });
      const s = SHIP[section];
      ship.visible = true;
      ship.position.set(s.x, s.y, s.z);
      ship.scale.setScalar(s.scale);

      const heroOn = section === "hero";
      planet.visible = heroOn;
      planet.position.set(PLANET.x, PLANET.y, PLANET.z);
      planet.scale.setScalar(heroOn ? PLANET.scale : 0.0001);

      hole.visible = false;
      hole.position.set(BLACK_HOLE.x, BLACK_HOLE.y, BLACK_HOLE.z);
      hole.scale.setScalar(0.0001);
    }

    // Black-hole transition: the current object is pulled in, the next one emerges.
    function transition(from, to) {
      const fromObj = objs[from];
      const toObj = objs[to];
      const backwards = ORDER.indexOf(to) < ORDER.indexOf(from);
      const s = SHIP[to];

      const tl = gsap.timeline({
        onComplete: () => {
          snap(to);
          active = null;
          next();
        },
      });

      tl.call(() => {
        hole.visible = true;
        toObj.visible = false;
      }, null, 0);

      // starship moves to its pose for the new section
      tl.to(ship.position, { x: s.x, y: s.y, z: s.z, duration: 1.2, ease: "power2.inOut" }, 0);
      tl.to(ship.scale, { x: s.scale, y: s.scale, z: s.scale, duration: 1.2, ease: "power2.inOut" }, 0);

      // black hole opens
      tl.fromTo(hole.scale, { x: 0.0001, y: 0.0001, z: 0.0001 },
        { x: BLACK_HOLE.scale, y: BLACK_HOLE.scale, z: BLACK_HOLE.scale, duration: 0.8, ease: "power2.out" }, 0.15);

      // current object (and the planet, when leaving the hero) is pulled in
      const pulled = from === "hero" ? [fromObj, planet] : [fromObj];
      pulled.forEach((o) => {
        tl.to(o.position, { x: BLACK_HOLE.x, y: BLACK_HOLE.y, z: BLACK_HOLE.z - 1, duration: 0.9, ease: "power2.in" }, 0.6);
        tl.to(o.scale, { x: 0.0001, y: 0.0001, z: 0.0001, duration: 0.9, ease: "power2.in" }, 0.6);
      });

      // black hole closes
      tl.to(hole.scale, { x: 0.0001, y: 0.0001, z: 0.0001, duration: 0.9, ease: "power2.inOut" }, 1.6);

      // next object emerges at the center
      tl.call(() => {
        fromObj.visible = false;
        toObj.position.set(0, 0, 0);
        toObj.scale.setScalar(0.0001);
        toObj.visible = true;
        if (to === "hero") {
          planet.visible = true;
          planet.position.set(PLANET.x, PLANET.y, PLANET.z);
          planet.scale.setScalar(0.0001);
        }
      }, null, 2.3);
      tl.to(toObj.scale, { x: 1, y: 1, z: 1, duration: 1.0, ease: "back.out(1.7)" }, 2.4);
      if (to === "hero") {
        tl.to(planet.scale, { x: PLANET.scale, y: PLANET.scale, z: PLANET.scale, duration: 1.0, ease: "power2.out" }, 2.4);
      }

      // Going back feels better a bit quicker
      tl.timeScale(backwards ? 1.4 : 1);
      return tl;
    }

    function next() {
      if (active || target === current) return;
      const from = current;
      current = target;
      stateEl?.setAttribute("data-scene", `moving:${target}`);
      active = transition(from, target);
    }

    function request(section) {
      target = section;
      if (active) {
        // Finish the running transition quickly, then continue to the latest target
        active.timeScale(3);
      } else {
        next();
      }
    }

    applyStaging();
    snap("hero");

    // Phone rotated or window resized across the portrait line: re-stage
    let wasPortrait = isPortrait();
    const onResize = () => {
      const now = isPortrait();
      if (now === wasPortrait) return;
      wasPortrait = now;
      applyStaging();
      if (!active) snap(current);
    };
    window.addEventListener("resize", onResize);

    const triggers = ORDER.map((section) =>
      ScrollTrigger.create({
        trigger: `#${section}-section`,
        scroller: "#content-container",
        start: "top center",
        end: "bottom center",
        onToggle: (self) => {
          if (self.isActive) request(section);
        },
      })
    );

    return () => {
      active?.kill();
      triggers.forEach((t) => t.kill());
      window.removeEventListener("resize", onResize);
    };
  }, [starshipRef, hero3DRef, geodeRef, projectsRef, skillsRef, contactRef, blackHoleRef, ringedPlanetRef]);

  return null;
}
