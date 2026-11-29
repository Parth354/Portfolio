// Deep-sky backdrop in an astrophotography palette:
// blue reflection dust, faint H-alpha red and OIII teal emission,
// and a Milky Way band. Kept below the bloom threshold, so it never glows.
//
// Performance: the nebula has no fine detail, so the noise runs per VERTEX
// (about 13k vertices) instead of per pixel (millions). The GPU blends the
// colors between vertices. Same look, a small fraction of the cost.
import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { q } from "../utils/device"

const vertexShader = /* glsl */ `
  uniform float uTime;
  varying vec3 vColor;

  float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x) {
    vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.02; a *= 0.5; } return v; }

  void main() {
    vec3 d = normalize(position);
    vec3 p = d * 2.4 + vec3(uTime * 0.003, 0.0, 0.0);

    float bandY = d.y + 0.25 * d.x - 0.1;
    float band = exp(-bandY * bandY * 9.0);
    float lanes = smoothstep(0.45, 0.75, fbm(p * 3.0 + 7.0));
    float gas = fbm(p + fbm(p * 1.6));

    vec3 dust   = vec3(0.10, 0.17, 0.36);  // blue reflection nebula
    vec3 halpha = vec3(0.50, 0.10, 0.20);  // hydrogen emission
    vec3 oiii   = vec3(0.06, 0.34, 0.38);  // oxygen emission
    vec3 core   = vec3(0.55, 0.48, 0.40);  // warm galactic core light

    vec3 col = dust * smoothstep(0.5, 0.9, gas);
    col += halpha * smoothstep(0.58, 0.85, fbm(p * 1.8 + 3.0)) * 0.9;
    col += oiii * smoothstep(0.6, 0.9, fbm(p * 2.2 - 5.0)) * 0.7;
    col += core * band * smoothstep(0.3, 0.8, gas) * (1.0 - lanes * 0.9) * 0.7;
    vColor = col * 0.3;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  void main() { gl_FragColor = vec4(vColor, 1.0); }
`

export default function Nebula() {
  const matRef = useRef()
  useFrame((_, delta) => {
    if (matRef.current) matRef.current.uniforms.uTime.value += delta
  })
  return (
    <mesh renderOrder={-2} frustumCulled={false}>
      <sphereGeometry args={[450, q(160, 96), q(80, 48)]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={{ uTime: { value: 0 } }}
        side={THREE.BackSide}
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  )
}
