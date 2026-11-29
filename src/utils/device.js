// Device tier, computed once at startup.
// "low" = phones, tablets and weak laptops. They keep every animation,
// but with fewer particles, lighter geometry and a lower pixel ratio.
const nav = typeof navigator !== "undefined" ? navigator : {};
const win = typeof window !== "undefined" ? window : null;

const coarsePointer = !!win?.matchMedia?.("(pointer: coarse)").matches;
const smallScreen = !!win && Math.min(win.innerWidth, win.innerHeight) < 768;
const fewCores = (nav.hardwareConcurrency || 8) <= 4;
const lowMemory = (nav.deviceMemory || 8) <= 4;

export const IS_LOW_END = coarsePointer || smallScreen || fewCores || lowMemory;

// Pick the value for the current tier: q(desktop, mobile)
export const q = (high, low) => (IS_LOW_END ? low : high);

// Portrait screens (phones held upright) get their own 3D staging.
// Keep the 0.85 threshold in sync with the portrait media query in journey.css.
export const isPortrait = () => (win ? win.innerWidth / win.innerHeight < 0.85 : false);
