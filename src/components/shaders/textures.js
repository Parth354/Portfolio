import * as THREE from "three";

// Small canvas-generated textures, made once and shared. No downloads.
const cache = {};

function radial(key, size, stops) {
  if (cache[key]) return cache[key];
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([at, color]) => g.addColorStop(at, color));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache[key] = tex;
  return tex;
}

// Soft round dot for point particles (avoids square point sprites)
export const dotTexture = () =>
  radial("dot", 128, [
    [0, "rgba(255,255,255,1)"],
    [0.22, "rgba(255,255,255,0.85)"],
    [0.55, "rgba(255,255,255,0.22)"],
    [1, "rgba(255,255,255,0)"],
  ]);

// Star glare: hot core with a wide, fast falloff
export const glareTexture = () =>
  radial("glare", 256, [
    [0, "rgba(255,255,255,1)"],
    [0.08, "rgba(255,246,230,0.95)"],
    [0.25, "rgba(255,214,160,0.35)"],
    [0.6, "rgba(255,170,110,0.08)"],
    [1, "rgba(255,150,90,0)"],
  ]);
