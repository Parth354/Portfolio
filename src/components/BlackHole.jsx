// Black hole with a physically-inspired look:
// - pure black event horizon
// - accretion disk: white-hot inside, orange, then deep red outside,
//   with Doppler beaming (the side moving toward us is brighter)
// - lensed halo: disk light bent over the top of the horizon
// - thin photon ring right at the edge
// Colors above 1.0 feed the bloom pass, so only the hot gas glows.
import { useRef, forwardRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard } from "@react-three/drei";
import * as THREE from "three";
import { q } from "../utils/device";
import { dotTexture } from "./shaders/textures";

const diskVertex = /* glsl */ `
  varying vec2 vPos;
  void main() {
    vPos = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// inner/outer: ring radii. uBoost: overall brightness.
const diskFragment = /* glsl */ `
  uniform float uTime;
  uniform float uInner;
  uniform float uOuter;
  uniform float uBoost;
  uniform float uDoppler;
  varying vec2 vPos;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }

  void main() {
    float r = length(vPos);
    float t = clamp((r - uInner) / (uOuter - uInner), 0.0, 1.0); // 0 inner .. 1 outer
    float a = atan(vPos.y, vPos.x);

    // gas streaks orbit faster near the center (Keplerian shear)
    float swirl = a * 3.0 + uTime * (1.6 / (0.3 + t * 2.0));
    float streak = noise(vec2(swirl, t * 18.0)) * 0.6 + noise(vec2(swirl * 2.3, t * 40.0)) * 0.4;

    // temperature: white-hot -> orange -> deep red
    vec3 hot = vec3(1.0, 0.94, 0.86);
    vec3 warm = vec3(1.0, 0.55, 0.18);
    vec3 cool = vec3(0.55, 0.12, 0.05);
    vec3 col = mix(hot, warm, smoothstep(0.0, 0.35, t));
    col = mix(col, cool, smoothstep(0.35, 1.0, t));

    float falloff = pow(1.0 - t, 1.6) * smoothstep(0.0, 0.04, t);
    float doppler = 1.0 + uDoppler * cos(a);      // approaching side is brighter
    float intensity = falloff * (0.55 + 0.75 * streak) * doppler * uBoost;

    gl_FragColor = vec4(col * intensity, intensity);
  }
`;

const ringFragment = /* glsl */ `
  uniform float uInner;
  uniform float uOuter;
  varying vec2 vPos;
  void main() {
    float r = length(vPos);
    float t = clamp((r - uInner) / (uOuter - uInner), 0.0, 1.0);
    float glow = exp(-pow((t - 0.25) * 6.0, 2.0));   // thin bright band
    vec3 col = vec3(1.0, 0.86, 0.66) * glow * 3.0;
    gl_FragColor = vec4(col, glow);
  }
`;

function DiskMaterial({ inner, outer, boost = 2.4, doppler = 0.65, matRef }) {
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uInner: { value: inner },
      uOuter: { value: outer },
      uBoost: { value: boost },
      uDoppler: { value: doppler },
    }),
    [inner, outer, boost, doppler]
  );
  return (
    <shaderMaterial
      ref={matRef}
      vertexShader={diskVertex}
      fragmentShader={diskFragment}
      uniforms={uniforms}
      transparent
      depthWrite={false}
      side={THREE.DoubleSide}
      blending={THREE.AdditiveBlending}
    />
  );
}

const BlackHole = forwardRef(({ visible = true, ...props }, ref) => {
  const diskMat = useRef();
  const haloMat = useRef();
  const dustRef = useRef();
  const dotTex = useMemo(() => dotTexture(), []);

  const ringUniforms = useMemo(() => ({ uInner: { value: 2.05 }, uOuter: { value: 2.6 } }), []);

  // Dust orbiting in the disk plane
  const dustGeometry = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    const count = q(2500, 900);
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = THREE.MathUtils.randFloat(9, 30);
      const theta = Math.random() * Math.PI * 2;
      positions.set([r * Math.cos(theta), THREE.MathUtils.randFloatSpread(1.2), r * Math.sin(theta)], i * 3);
    }
    geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geom;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (diskMat.current) diskMat.current.uniforms.uTime.value = t;
    if (haloMat.current) haloMat.current.uniforms.uTime.value = t;
    if (dustRef.current) dustRef.current.rotation.y += delta * 0.03;
  });

  return (
    <group ref={ref} visible={visible} {...props}>
      {/* Accretion disk, seen almost edge-on */}
      <mesh rotation={[-Math.PI / 2 + 0.22, 0, 0.12]}>
        <ringGeometry args={[2.6, 9, q(160, 96), 1]} />
        <DiskMaterial matRef={diskMat} inner={2.6} outer={9} />
      </mesh>

      {/* Lensed halo and photon ring always face the camera */}
      <Billboard>
        <mesh renderOrder={-1}>
          <ringGeometry args={[2.3, 4.6, q(128, 72), 1]} />
          <DiskMaterial matRef={haloMat} inner={2.3} outer={4.6} boost={1.5} doppler={0.35} />
        </mesh>
        <mesh>
          <ringGeometry args={[2.05, 2.6, q(128, 72), 1]} />
          <shaderMaterial
            vertexShader={diskVertex}
            fragmentShader={ringFragment}
            uniforms={ringUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </Billboard>

      {/* Event horizon: absorbs all light, drawn after the halo so it cuts the center out */}
      <mesh renderOrder={1}>
        <sphereGeometry args={[2, 64, 48]} />
        <meshBasicMaterial color="black" />
      </mesh>

      {/* Warm dust, soft round particles */}
      <points ref={dustRef} geometry={dustGeometry} rotation={[0.22, 0, 0.12]}>
        <pointsMaterial
          map={dotTex}
          color="#ffb27a"
          size={0.14}
          sizeAttenuation
          transparent
          opacity={0.55}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
});

BlackHole.displayName = "BlackHole";
export default BlackHole;
