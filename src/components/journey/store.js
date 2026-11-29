import { create } from "zustand";

// The story beat on screen: which section, and which step inside it.
// Narration (HTML) writes it; the 3D worlds read it and fly to match.
export const useJourney = create((set) => ({
  section: "hero-section",
  step: 0,
  setBeat: (section, step) => set({ section, step }),
}));
