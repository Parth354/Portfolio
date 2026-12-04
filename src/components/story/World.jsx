// One procedural planet shader with several surface types, so every story
// beat gets its own world without any texture downloads.
//   mode 0: gas giant bands      mode 1: earth (oceans, land, clouds, city lights)
//   mode 2: ice moon with cracks mode 3: map world (geospatial graticule + data points)
import { useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { q } from "../../utils/device"

const SUN_DIR = new THREE.Vector3(0.75, 0.45, 0.35).normalize()

const vertex = /* glsl */ `
  varying vec3 vObjN;
  varying vec3 vWorldN;
  varying vec3 vWorldPos;
  void main() {
    vObjN = normal;
    vWorldN = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

const fragment = /* glsl */ `
  uniform vec3 uSun;
  uniform float uTime;
  uniform int uMode;
  uniform vec3 uC1;
  uniform vec3 uC2;
  uniform vec3 uC3;
  uniform vec3 uRim;
  uniform float uBands;
  varying vec3 vObjN;
  varying vec3 vWorldN;
  varying vec3 vWorldPos;

  float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x) {
    vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }

  void main() {
    vec3 n = normalize(vObjN);
    vec3 N = normalize(vWorldN);
    float ndl = dot(N, uSun);
    float day = smoothstep(-0.12, 0.55, ndl);
    vec3 col;
    vec3 glow = vec3(0.0);   // self-lit details (city lights, data points), visible at night

    if (uMode == 0) {
      float turb = fbm(n * 5.0 + vec3(uTime * 0.02, 0.0, 0.0));
      float band = sin((n.y + turb * 0.1) * uBands) * 0.5 + 0.5;
      float fine = sin((n.y + turb * 0.06) * uBands * 2.7) * 0.5 + 0.5;
      col = mix(uC2, uC1, band);
      col = mix(col, uC3, smoothstep(0.7, 1.0, fine) * 0.5);
      col *= 0.85 + turb * 0.35;
    } else if (uMode == 1) {
      float land = fbm(n * 2.2 + 3.0);
      float isLand = smoothstep(0.5, 0.53, land);
      vec3 ocean = mix(vec3(0.02, 0.08, 0.22), vec3(0.04, 0.18, 0.38), fbm(n * 6.0));
      vec3 ground = mix(vec3(0.16, 0.30, 0.12), vec3(0.45, 0.38, 0.24), smoothstep(0.55, 0.7, land));
      ground = mix(ground, vec3(0.92), smoothstep(0.8, 0.95, abs(n.y))); // ice caps
      col = mix(ocean, ground, isLand);
      float clouds = smoothstep(0.55, 0.8, fbm(n * 4.0 + vec3(uTime * 0.01, 0.0, 0.0)));
      col = mix(col, vec3(0.95), clouds * 0.75);
      // city lights clustered in urban regions on the night side
      float urban = smoothstep(0.52, 0.70, fbm(n * 8.0));
      float cities = step(0.84, hash(floor(n * 110.0))) * urban * isLand * (1.0 - clouds);
      glow += vec3(1.0, 0.72, 0.35) * cities * (1.0 - day) * 1.8;
      // ocean sun glint
      vec3 V = normalize(cameraPosition - vWorldPos);
      vec3 H = normalize(uSun + V);
      col += vec3(1.0, 0.9, 0.75) * pow(max(dot(N, H), 0.0), 60.0) * (1.0 - isLand) * 0.8;
    } else if (uMode == 2) {
      float f = fbm(n * 4.0);
      col = mix(uC2, uC1, f);
      float cracks = 1.0 - smoothstep(0.0, 0.035, abs(noise(n * 9.0) - 0.5));
      col = mix(col, uC3, cracks * 0.8);
      glow += uC3 * cracks * 0.35;
    } else {
      float f = fbm(n * 3.0);
      col = mix(uC2, uC1, f);
      float lat = asin(clamp(n.y, -1.0, 1.0));
      float lon = atan(n.z, n.x);
      // thin graticule lines every 15 degrees, anti-aliased with fwidth
      float latCoord = abs(fract(lat * 3.82) - 0.5) * 2.0;
      float lonCoord = abs(fract(lon * 3.82) - 0.5) * 2.0;
      float fwLat = max(fwidth(latCoord), 0.015);
      float fwLon = max(fwidth(lonCoord), 0.015);
      float gLat = smoothstep(0.95 - fwLat, 0.985 + fwLat, latCoord);
      float gLon = smoothstep(0.95 - fwLon, 0.985 + fwLon, lonCoord);
      float grid = max(gLat, gLon);
      col = mix(col, uC3 * 0.5, grid * 0.6);
      glow += uC3 * grid * 0.55;
      // a few glowing data points (round, pulsing)
      vec3 cell = n * 26.0;
      float h = hash(floor(cell));
      float d = length(fract(cell) - 0.5);
      float pts = step(0.965, h) * smoothstep(0.22, 0.08, d);
      glow += vec3(1.0, 0.82, 0.38) * pts * (0.7 + 0.3 * sin(uTime * 2.0 + h * 6.28)) * 2.4;
    }

    vec3 V = normalize(cameraPosition - vWorldPos);
    float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    vec3 lit = col * (0.035 + day * 1.1) + glow;
    lit += uRim * rim * (0.2 + day) * 0.9;
    gl_FragColor = vec4(lit, 1.0);
  }
`

const atmoFragment = /* glsl */ `
  uniform vec3 uSun;
  uniform vec3 uRim;
  varying vec3 vObjN;
  varying vec3 vWorldN;
  varying vec3 vWorldPos;
  void main() {
    vec3 N = normalize(vWorldN);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float rim = pow(1.0 - abs(dot(N, V)), 5.0);
    float day = smoothstep(-0.35, 0.7, dot(N, uSun));
    gl_FragColor = vec4(uRim * rim * day * 1.1, rim * day * 0.85);
  }
`

const ringVertex = /* glsl */ `
  varying vec2 vPos;
  varying vec3 vWorldN;
  void main() {
    vPos = position.xy;
    vWorldN = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const ringFragment = /* glsl */ `
  uniform vec3 uSun;
  uniform vec3 uColor;
  uniform float uInner;
  uniform float uOuter;
  varying vec2 vPos;
  varying vec3 vWorldN;
  float hash(float x) { return fract(sin(x * 12.9898) * 43758.5453); }
  float noise(float x) { float i = floor(x), f = fract(x); return mix(hash(i), hash(i + 1.0), f * f * (3.0 - 2.0 * f)); }
  void main() {
    float t = (length(vPos) - uInner) / (uOuter - uInner);
    if (t < 0.0 || t > 1.0) discard;
    float bands = noise(t * 80.0) * 0.6 + noise(t * 240.0) * 0.4;
    float gap = smoothstep(0.52, 0.55, t) * (1.0 - smoothstep(0.58, 0.61, t));
    float edge = smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.9, 1.0, t));
    float alpha = (0.25 + bands * 0.6) * edge * (1.0 - gap * 0.9);
    float light = 0.35 + 0.65 * abs(dot(normalize(vWorldN), uSun));
    gl_FragColor = vec4(uColor * (0.7 + bands * 0.5) * light, alpha * 0.85);
  }
`

const c = (hex) => new THREE.Color(hex)

/**
 * <World mode={0..3} colors={[c1, c2, c3]} rim="#hex" radius={2.4} rings={{ color, inner, outer, tilt }} />
 */
export default function World({ mode = 0, colors = ["#e8d3b0", "#c49a6c", "#9a5b3a"], rim = "#66a3ff", bands = 22, radius = 2.4, rings, tilt = [0.3, 0, 0.2], spin = 0.05 }) {
  const surface = useRef()
  const mat = useRef()
  const seg = q(96, 48)

  const uniforms = useMemo(
    () => ({
      uSun: { value: SUN_DIR },
      uTime: { value: 0 },
      uMode: { value: mode },
      uC1: { value: c(colors[0]) },
      uC2: { value: c(colors[1]) },
      uC3: { value: c(colors[2]) },
      uRim: { value: c(rim) },
      uBands: { value: bands },
    }),
    // depend on the color values, not the array identity
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mode, colors.join(), rim, bands]
  )
  const atmoUniforms = useMemo(() => ({ uSun: { value: SUN_DIR }, uRim: { value: c(rim) } }), [rim])
  const ringUniforms = useMemo(
    () => rings && { uSun: { value: SUN_DIR }, uColor: { value: c(rings.color) }, uInner: { value: radius * rings.inner }, uOuter: { value: radius * rings.outer } },
    [rings, radius]
  )

  useFrame((state, delta) => {
    if (mat.current) mat.current.uniforms.uTime.value = state.clock.elapsedTime
    if (surface.current) surface.current.rotation.y += delta * spin
  })

  return (
    <group rotation={tilt}>
      <mesh ref={surface}>
        <sphereGeometry args={[radius, seg, seg]} />
        <shaderMaterial ref={mat} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} />
      </mesh>
      <mesh scale={1.035}>
        <sphereGeometry args={[radius, 48, 32]} />
        <shaderMaterial vertexShader={vertex} fragmentShader={atmoFragment} uniforms={atmoUniforms} transparent depthWrite={false} side={THREE.BackSide} blending={THREE.AdditiveBlending} />
      </mesh>
      {rings && (
        <mesh rotation={[Math.PI / 2 + (rings.tilt || 0), 0, 0]}>
          <ringGeometry args={[radius * rings.inner, radius * rings.outer, q(160, 96), 1]} />
          <shaderMaterial vertexShader={ringVertex} fragmentShader={ringFragment} uniforms={ringUniforms} transparent depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  )
}
