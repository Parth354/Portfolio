// src/components/RingedPlanet.jsx
// A realistic gas giant: latitude cloud bands, soft day/night terminator,
// a thin atmosphere rim (Fresnel), and banded rings with a Cassini-style gap.
import { forwardRef, useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { q } from "../utils/device"

// Light comes from the distant sun (upper right, behind the scene)
const SUN_DIR = new THREE.Vector3(0.75, 0.45, 0.35).normalize()

const planetVertex = /* glsl */ `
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

const planetFragment = /* glsl */ `
  uniform vec3 uSun;
  uniform float uTime;
  varying vec3 vObjN;
  varying vec3 vWorldN;
  varying vec3 vWorldPos;

  float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x) {
    vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }

  void main() {
    vec3 n = normalize(vObjN);
    // bands follow latitude, with turbulence that drifts slowly
    float turb = noise(n * 6.0 + vec3(uTime * 0.02, 0.0, 0.0)) * 0.5 + noise(n * 14.0) * 0.25;
    float band = sin((n.y + turb * 0.08) * 26.0) * 0.5 + 0.5;
    float fine = sin((n.y + turb * 0.05) * 70.0) * 0.5 + 0.5;

    vec3 cream = vec3(0.93, 0.84, 0.68);
    vec3 tan   = vec3(0.78, 0.58, 0.38);
    vec3 rust  = vec3(0.60, 0.33, 0.20);
    vec3 col = mix(tan, cream, band);
    col = mix(col, rust, smoothstep(0.65, 1.0, fine) * 0.45);
    col *= 0.9 + turb * 0.25;

    // soft terminator
    vec3 N = normalize(vWorldN);
    float diff = smoothstep(-0.15, 0.6, dot(N, uSun));
    vec3 lit = col * (0.04 + diff * 1.15);

    // atmosphere rim on the lit side
    vec3 V = normalize(cameraPosition - vWorldPos);
    float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    lit += vec3(0.35, 0.6, 1.0) * rim * (0.25 + diff) * 0.9;

    gl_FragColor = vec4(lit, 1.0);
  }
`

const atmoFragment = /* glsl */ `
  uniform vec3 uSun;
  varying vec3 vObjN;
  varying vec3 vWorldN;
  varying vec3 vWorldPos;
  void main() {
    vec3 N = normalize(vWorldN);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float rim = pow(1.0 - abs(dot(N, V)), 4.0);
    float day = smoothstep(-0.3, 0.7, dot(N, uSun));
    vec3 col = vec3(0.4, 0.65, 1.0) * rim * day * 1.6;
    gl_FragColor = vec4(col, rim * day);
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
  uniform float uInner;
  uniform float uOuter;
  varying vec2 vPos;
  varying vec3 vWorldN;
  float hash(float x) { return fract(sin(x * 12.9898) * 43758.5453); }
  float noise(float x) { float i = floor(x), f = fract(x); return mix(hash(i), hash(i + 1.0), f * f * (3.0 - 2.0 * f)); }
  void main() {
    float t = (length(vPos) - uInner) / (uOuter - uInner);
    if (t < 0.0 || t > 1.0) discard;
    float fw = max(fwidth(t), 0.002);
    float bands = noise(t * 90.0) * 0.6 + noise(t * 260.0) * 0.4;
    float gap = smoothstep(0.52 - fw, 0.55 + fw, t) * (1.0 - smoothstep(0.58 - fw, 0.61 + fw, t)); // Cassini division
    float edge = smoothstep(0.0, 0.03 + fw, t) * (1.0 - smoothstep(0.95 - fw, 1.0, t));
    float alpha = (0.25 + bands * 0.6) * edge * (1.0 - gap * 0.9);
    vec3 col = mix(vec3(0.75, 0.66, 0.52), vec3(0.95, 0.88, 0.74), bands);
    float light = 0.35 + 0.65 * abs(dot(normalize(vWorldN), uSun));
    gl_FragColor = vec4(col * light, alpha * 0.85);
  }
`

const RingedPlanet = forwardRef((props, ref) => {
  const planetMat = useRef()
  const seg = q(96, 48)

  const planetUniforms = useMemo(() => ({ uSun: { value: SUN_DIR }, uTime: { value: 0 } }), [])
  const atmoUniforms = useMemo(() => ({ uSun: { value: SUN_DIR } }), [])
  const ringUniforms = useMemo(() => ({ uSun: { value: SUN_DIR }, uInner: { value: 9 }, uOuter: { value: 19 } }), [])

  useFrame((state) => {
    if (planetMat.current) planetMat.current.uniforms.uTime.value = state.clock.elapsedTime
  })

  return (
    <group ref={ref} {...props}>
      <group rotation={[0.35, 0, 0.25]}>
        <mesh>
          <sphereGeometry args={[7, seg, seg]} />
          <shaderMaterial ref={planetMat} vertexShader={planetVertex} fragmentShader={planetFragment} uniforms={planetUniforms} />
        </mesh>

        <mesh scale={1.06}>
          <sphereGeometry args={[7, 48, 32]} />
          <shaderMaterial
            vertexShader={planetVertex}
            fragmentShader={atmoFragment}
            uniforms={atmoUniforms}
            transparent
            depthWrite={false}
            side={THREE.BackSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[9, 19, q(160, 96), 1]} />
          <shaderMaterial
            vertexShader={ringVertex}
            fragmentShader={ringFragment}
            uniforms={ringUniforms}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  )
})

RingedPlanet.displayName = "RingedPlanet"
export default RingedPlanet
