// Deep-sky backdrop in an astrophotography palette:
// blue reflection dust, faint H-alpha red and OIII teal emission,
// and a Milky Way band. Kept below the bloom threshold, so it never glows.
//
// Computed per-pixel with 4-octave FBM + 8-bit dithering so clouds stay crisp
// and free of vertex-interpolation blur or dark-sky color banding.
import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"

const vertexShader = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform float uTime;
  varying vec3 vDir;

  float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x) {
    vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }

  void main() {
    vec3 d = normalize(vDir);
    vec3 p = d * 2.4 + vec3(uTime * 0.003, 0.0, 0.0);

    float bandY = d.y + 0.25 * d.x - 0.1;
    float band = exp(-bandY * bandY * 14.0);
    float lanes = smoothstep(0.42, 0.72, fbm(p * 3.2 + 7.0));
    float gas = fbm(p + fbm(p * 1.6));
    float wisp = pow(smoothstep(0.46, 0.92, gas), 2.0);

    vec3 dust   = vec3(0.06, 0.14, 0.42);  // deep blue reflection nebula
    vec3 halpha = vec3(0.45, 0.06, 0.18);  // hydrogen emission
    vec3 oiii   = vec3(0.03, 0.28, 0.34);  // oxygen emission
    vec3 core   = vec3(0.28, 0.22, 0.18);  // subtle warm galactic core

    vec3 col = dust * wisp;
    col += halpha * pow(smoothstep(0.58, 0.90, fbm(p * 1.9 + 3.0)), 2.0) * 0.85;
    col += oiii * pow(smoothstep(0.60, 0.92, fbm(p * 2.3 - 5.0)), 2.0) * 0.7;
    col += core * band * wisp * (1.0 - lanes * 0.92) * 0.55;

    // Keep space deep black; subtle dither prevents 8-bit banding
    float dither = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
    gl_FragColor = vec4(max(col * 0.085 + dither, 0.0), 1.0);
  }
`

export default function Nebula() {
  const matRef = useRef()
  useFrame((_, delta) => {
    if (matRef.current) matRef.current.uniforms.uTime.value += delta
  })
  return (
    <mesh renderOrder={-2} frustumCulled={false}>
      <sphereGeometry args={[450, 48, 24]} />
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
