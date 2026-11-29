// The 3D side of the story. Each chapter is a group that AnimationManager
// moves in and out with the black hole. Inside a chapter, BeatTrack lines
// the worlds up and flies past them as the narration advances.
import { forwardRef, useMemo, useRef } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import * as THREE from "three"
import World from "./World"
import Gem from "./Gem"
import { useJourney } from "../journey/store"
import { dotTexture } from "../shaders/textures"
import { SKILLS } from "../../data/profile"

const damp = THREE.MathUtils.damp
const SPACING = 15

/** Where worlds sit on screen: right of the narration on wide screens, above it on phones. */
function useAnchor() {
  const { viewport } = useThree()
  if (viewport.aspect < 0.85) {
    // Narrow screens: scale with the width so ringed worlds are never cropped
    const scale = THREE.MathUtils.clamp(0.5 * (viewport.aspect / 0.46), 0.42, 0.62)
    return { pos: [0, 2.6, 0], scale }
  }
  return { pos: [4.6, 0.1, 0], scale: 1 }
}

/** Lines worlds up along x and flies to the one for the current beat. */
function BeatTrack({ section, children }) {
  const step = useJourney((s) => (s.section === section ? s.step : null))
  const current = useRef(0)
  if (step !== null) current.current = step
  const refs = useRef([])
  const anchor = useAnchor()
  const items = Array.isArray(children) ? children : [children]

  useFrame((_, dt) => {
    const a = current.current
    refs.current.forEach((g, i) => {
      if (!g) return
      const d = i - a
      const tx = d < 0 ? d * 32 : d * SPACING // past worlds leave the screen, the next one waits on the right
      g.position.x = damp(g.position.x, tx, 2.4, dt)
      g.position.z = damp(g.position.z, d === 0 ? 0 : -10, 2.4, dt)
      g.scale.setScalar(damp(g.scale.x, d === 0 ? 1 : 0.45, 2.4, dt))
      g.visible = g.position.x > -30 && g.position.x < SPACING * 1.6
    })
  })

  return (
    <group position={anchor.pos} scale={anchor.scale}>
      {items.map((child, i) => (
        <group key={i} ref={(el) => (refs.current[i] = el)} position={[i * SPACING, 0, -i * 8]}>
          {child}
        </group>
      ))}
    </group>
  )
}

/* ---------- small set pieces ---------- */

// Satellites in orbit, with blinking navigation lights
function Satellites({ count = 3, radius = 4, color = "#f4c24f" }) {
  const g = useRef()
  const lights = useRef([])
  useFrame((state, dt) => {
    if (g.current) g.current.rotation.y += dt * 0.35
    lights.current.forEach((m, i) => {
      if (m) m.material.opacity = 0.4 + 0.6 * (Math.sin(state.clock.elapsedTime * 3 + i * 2) > 0.6 ? 1 : 0)
    })
  })
  return (
    <group ref={g} rotation={[0.35, 0, 0.15]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius - 0.01, radius + 0.01, 128]} />
        <meshBasicMaterial color={color} transparent opacity={0.25} side={THREE.DoubleSide} />
      </mesh>
      {Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2
        return (
          <group key={i} position={[Math.cos(a) * radius, 0, Math.sin(a) * radius]} rotation={[0, -a, 0]}>
            <mesh>
              <boxGeometry args={[0.22, 0.16, 0.16]} />
              <meshStandardMaterial color="#d8d4e6" metalness={0.6} roughness={0.35} />
            </mesh>
            <mesh position={[0.32, 0, 0]}>
              <boxGeometry args={[0.38, 0.02, 0.22]} />
              <meshStandardMaterial color="#2b3a7a" metalness={0.3} roughness={0.4} emissive="#1a2a6a" emissiveIntensity={0.4} />
            </mesh>
            <mesh position={[-0.32, 0, 0]}>
              <boxGeometry args={[0.38, 0.02, 0.22]} />
              <meshStandardMaterial color="#2b3a7a" metalness={0.3} roughness={0.4} emissive="#1a2a6a" emissiveIntensity={0.4} />
            </mesh>
            <mesh ref={(m) => (lights.current[i] = m)} position={[0, 0.12, 0]}>
              <sphereGeometry args={[0.035, 8, 8]} />
              <meshBasicMaterial color={new THREE.Color(3, 2.2, 0.8)} transparent toneMapped={false} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

// A few small moons in orbit: "and a few more" projects
function MoonCluster() {
  const g = useRef()
  useFrame((_, dt) => g.current && (g.current.rotation.y += dt * 0.25))
  const moons = [
    { r: 2.6, a: 0.2, size: 0.55, mode: 2, colors: ["#d9f7f5", "#7fbfc2", "#3fd3cf"], rim: "#7fe8e4" },
    { r: 3.4, a: 1.9, size: 0.7, mode: 0, colors: ["#f2d9a8", "#b98a4c", "#7a4a20"], rim: "#ffcf80" },
    { r: 2.9, a: 3.6, size: 0.5, mode: 0, colors: ["#f2b8d4", "#9c4a78", "#5a1c40"], rim: "#ff9cc8" },
    { r: 3.8, a: 5.0, size: 0.6, mode: 3, colors: ["#1c3a4a", "#0d1c26", "#3fd3cf"], rim: "#3fd3cf" },
  ]
  return (
    <group ref={g} rotation={[0.3, 0, 0.1]}>
      {moons.map((m, i) => (
        <group key={i} position={[Math.cos(m.a) * m.r, Math.sin(i) * 0.6, Math.sin(m.a) * m.r]}>
          <World mode={m.mode} colors={m.colors} rim={m.rim} radius={m.size} bands={14} />
        </group>
      ))}
    </group>
  )
}

// Signal beacon around the home planet: pulses travel outward
function Beacon() {
  const rings = useRef([])
  useFrame((state) => {
    rings.current.forEach((m, i) => {
      if (!m) return
      const t = (state.clock.elapsedTime * 0.45 + i / 3) % 1
      m.scale.setScalar(1 + t * 2.2)
      m.material.opacity = (1 - t) * 0.7
    })
  })
  return (
    <group rotation={[Math.PI / 2 - 0.35, 0, 0.2]}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} ref={(m) => (rings.current[i] = m)}>
          <ringGeometry args={[2.75, 2.85, 128]} />
          <meshBasicMaterial color={new THREE.Color(0.5, 2.2, 2.1)} transparent opacity={0.6} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

const HOME = { mode: 1, colors: ["#fff", "#fff", "#fff"], rim: "#5aa8ff", radius: 2.3, tilt: [0.4, 0, 0.25], spin: 0.06 }

/* ---------- chapters ---------- */

// About: home planet, then one world per job in time order
export const AboutChapter = forwardRef((props, ref) => (
  <group ref={ref} visible={false}>
    <BeatTrack section="about-section">
      <World {...HOME} />
      <World mode={2} colors={["#e6fbfa", "#8cc9cc", "#3fd3cf"]} rim="#7fe8e4" radius={1.5} spin={0.08} />
      <World mode={0} colors={["#f2b8d4", "#9c4a78", "#4a1236"]} rim="#ff8cc0" bands={30} radius={2.0} rings={{ color: "#f6c6dc", inner: 1.35, outer: 2.1, tilt: 0.25 }} />
      <group>
        <World mode={0} colors={["#f7e2b0", "#d19a3e", "#8a4e14"]} rim="#ffcf80" bands={24} radius={2.6} rings={{ color: "#f4dcae", inner: 1.3, outer: 2.2, tilt: 0.2 }} />
        <Satellites count={2} radius={6.2} />
      </group>
    </BeatTrack>
  </group>
))
AboutChapter.displayName = "AboutChapter"

// Projects: map world, gold world with satellites, the gem, then a moon cluster
export const ProjectsChapter = forwardRef((props, ref) => (
  <group ref={ref} visible={false}>
    <BeatTrack section="projects-section">
      <World mode={3} colors={["#1d4652", "#0b1d24", "#3fd3cf"]} rim="#3fd3cf" radius={2.4} spin={0.07} />
      <group>
        <World mode={0} colors={["#f7e2b0", "#c98a12", "#6a3c08"]} rim="#ffcf80" bands={18} radius={2.2} />
        <Satellites count={3} radius={3.8} />
      </group>
      <Gem />
      <MoonCluster />
    </BeatTrack>
  </group>
))
ProjectsChapter.displayName = "ProjectsChapter"

// Skills: one constellation per skill group. Each beat shows only its three
// groups, spread in a triangle so they never overlap. No 3D text: each
// constellation's colour matches its group heading in the narration.
const HUES = ["#3fd3cf", "#f4c24f", "#ea6aa4"]
const SLOTS = [
  [-2.9, 1.5, 0],  // top left
  [2.6, 1.0, -0.5], // top right
  [-0.2, -2.0, 0.4], // bottom
]

function Constellation({ stars, color, tex }) {
  const pos = useMemo(() => new Float32Array(stars.flatMap((v) => [v.x, v.y, v.z])), [stars])
  const line = useMemo(
    () => new Float32Array(stars.flatMap((v, i) => (i ? [stars[i - 1].x, stars[i - 1].y, stars[i - 1].z, v.x, v.y, v.z] : []))),
    [stars]
  )
  const bright = useMemo(() => new THREE.Color(color).multiplyScalar(2.2), [color])
  return (
    <group>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[pos, 3]} />
        </bufferGeometry>
        <pointsMaterial map={tex} size={0.5} color={bright} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </points>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[line, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={bright} transparent opacity={0.5} toneMapped={false} />
      </lineSegments>
    </group>
  )
}

export const SkillsChapter = forwardRef((props, ref) => {
  const step = useJourney((s) => (s.section === "skills-section" ? s.step : null))
  const active = useRef(0)
  if (step !== null) active.current = step
  const anchor = useAnchor()
  const tex = useMemo(() => dotTexture(), [])
  const beats = useRef([])

  // A small, readable star pattern per group: one star per skill, on a loose loop
  const sets = useMemo(
    () =>
      [SKILLS.slice(0, 3), SKILLS.slice(3)].map((groups) =>
        groups.map((g, k) => {
          const n = g.items.length
          const stars = g.items.map((_, i) => {
            const a = (i / n) * Math.PI * 2 + k
            const r = 0.85 + ((i * 37) % 5) * 0.09
            return new THREE.Vector3(Math.cos(a) * r * 1.25, Math.sin(a) * r * 0.8, ((i * 13) % 3) * 0.15)
          })
          return { stars, color: HUES[k], slot: SLOTS[k] }
        })
      ),
    []
  )

  useFrame((state, dt) => {
    beats.current.forEach((g, i) => {
      if (!g) return
      const on = i === active.current
      const s = damp(g.scale.x, on ? 1 : 0.0001, 3, dt)
      g.scale.setScalar(s)
      g.visible = s > 0.01
      g.rotation.z = Math.sin(state.clock.elapsedTime * 0.15 + i) * 0.04 // slow drift
    })
  })

  return (
    <group ref={ref} visible={false}>
      <group position={anchor.pos} scale={anchor.scale}>
        {sets.map((set, i) => (
          <group key={i} ref={(el) => (beats.current[i] = el)}>
            {set.map((c, k) => (
              <group key={k} position={c.slot}>
                <Constellation stars={c.stars} color={c.color} tex={tex} />
              </group>
            ))}
          </group>
        ))}
      </group>
    </group>
  )
})
SkillsChapter.displayName = "SkillsChapter"

// Contact: back to the home planet, with a signal beacon
export const ContactChapter = forwardRef((props, ref) => {
  const anchor = useAnchor()
  return (
    <group ref={ref} visible={false}>
      <group position={anchor.pos} scale={anchor.scale}>
        <World {...HOME} />
        <Beacon />
      </group>
    </group>
  )
})
ContactChapter.displayName = "ContactChapter"

