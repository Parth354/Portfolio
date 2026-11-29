import React, { Suspense, lazy, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { useProgress } from "@react-three/drei";
import { IS_LOW_END } from "../utils/device";
const Scene = lazy(() => import("./Scene"));

// Sends real asset-load progress to the boot loader in index.html.
function ProgressReporter() {
  const { progress } = useProgress();
  useEffect(() => {
    window.__boot?.set(progress);
  }, [progress]);
  return null;
}

// Mounts only after every suspended asset in the scene has resolved.
// Wait two frames so shaders compile before the loader fades out.
function ReadySignal({ setIsLoading }) {
  useEffect(() => {
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(() => setIsLoading(false));
    });
    return () => cancelAnimationFrame(id);
  }, [setIsLoading]);
  return null;
}

export default function CanvasBackground({ isLoading, setIsLoading }) {
  return (
    <div
      id="canvas-container"
      style={{
        opacity: isLoading ? 0 : 1,
        transition: "opacity 1.2s ease-out",
      }}
    >
      <ProgressReporter />
      <Canvas
        dpr={IS_LOW_END ? [1, 1.25] : [1, 1.5]}
        gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }}
      >
        <color attach="background" args={["#03020a"]} />
        <Suspense fallback={null}>
          <Scene />
          <ReadySignal setIsLoading={setIsLoading} />
        </Suspense>
      </Canvas>
    </div>
  );
}
