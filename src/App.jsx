import React, { lazy, Suspense } from "react";
import { getView } from "./view";
import Portfolio2D from "./components/two-d/Portfolio2D";

// The 3D view (three.js, Tailwind, GSAP) loads only when the visitor asks for it.
const Portfolio3D = lazy(() => import("./Portfolio3D"));

export default function App() {
  if (getView() === "3d") {
    return (
      <Suspense fallback={null}>
        <Portfolio3D />
      </Suspense>
    );
  }
  return <Portfolio2D />;
}
