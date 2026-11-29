// A brilliant-cut gem for the Cosmic Jewels project.
// - Shape: a gem profile (table, crown, girdle, pavilion) spun into 16 facets.
// - Material: physical gem (ior 2.4, clearcoat, iridescence for "fire").
// - Reflections: a studio environment generated once in code (no download),
//   used by the gem only, so the rest of the scene keeps its own lighting.
import { useEffect, useMemo, useRef } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import * as THREE from "three"
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js"
import { glareTexture } from "../shaders/textures"

const FACETS = 16

// Side profile of a round brilliant, from the table down to the culet
const PROFILE = [
  [0.0, 0.62],   // table center
  [0.56, 0.62],  // table edge
  [0.86, 0.38],  // upper crown
  [1.0, 0.16],   // girdle top
  [1.0, 0.08],   // girdle bottom
  [0.62, -0.42], // upper pavilion
  [0.0, -1.18],  // culet
].map(([x, y]) => new THREE.Vector2(x, y))

function useGemGeometry(scale = 1) {
  return useMemo(() => {
    const g = new THREE.LatheGeometry(PROFILE, FACETS).toNonIndexed()
    g.scale(scale, scale, scale)
    g.computeVertexNormals() // non-indexed + flat shading = crisp facets
    return g
  }, [scale])
}

export default function Gem() {
  const gl = useThree((s) => s.gl)
  const group = useRef()
  const glints = useRef([])
  const glare = useMemo(() => glareTexture(), [])
  const outer = useGemGeometry(1.75)
  const inner = useGemGeometry(1.2)

  // Studio reflections, built once on the GPU
  const envMap = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const tex = pmrem.fromScene(new RoomEnvironment(), 0.03).texture
    pmrem.dispose()
    return tex
  }, [gl])
  useEffect(() => () => envMap.dispose(), [envMap])

  // Glints sit on crown facet corners and twinkle out of phase
  const glintSpots = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2 + 0.3
        const onTable = i % 3 === 0
        const r = (onTable ? 0.5 : 0.92) * 1.75
        const y = (onTable ? 0.62 : 0.3) * 1.75
        return { pos: [Math.cos(a) * r, y, Math.sin(a) * r], phase: i * 1.7 }
      }),
    []
  )

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    if (group.current) {
      group.current.rotation.y += dt * 0.35
      group.current.rotation.x = 0.32 + Math.sin(t * 0.5) * 0.06 // tilt so the table catches light
    }
    glints.current.forEach((s, i) => {
      if (!s) return
      const k = Math.max(0, Math.sin(t * 1.6 + glintSpots[i].phase))
      const size = 0.08 + Math.pow(k, 8) * 0.5
      s.scale.set(size, size, 1)
    })
  })

  return (
    <group>
      {/* soft halo behind the stone */}
      <sprite scale={[7, 7, 1]} position={[0, 0, -1.5]}>
        <spriteMaterial map={glare} color={new THREE.Color(0.8, 0.3, 0.55)} opacity={0.14} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>

      <group ref={group}>
        <mesh geometry={outer}>
          <meshPhysicalMaterial
            color="#d9558f"
            envMap={envMap}
            envMapIntensity={0.55}
            metalness={0}
            roughness={0.02}
            ior={2.4}
            specularIntensity={1}
            specularColor="#ffffff"
            clearcoat={0.5}
            clearcoatRoughness={0}
            iridescence={0.45}
            iridescenceIOR={1.6}
            sheen={0.15}
            sheenColor="#ffd1e6"
            flatShading
            transparent
            opacity={0.94}
          />
        </mesh>
        {/* inner core: the deep colour you see through the facets */}
        <mesh geometry={inner}>
          <meshBasicMaterial color={new THREE.Color(0.7, 0.12, 0.38)} transparent opacity={0.25} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
        {glintSpots.map((g, i) => (
          <sprite key={i} ref={(s) => (glints.current[i] = s)} position={g.pos}>
            <spriteMaterial map={glare} color={new THREE.Color(1.5, 1.4, 1.5)} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
          </sprite>
        ))}
      </group>

      {/* key lights in the brand colours give each facet a different tint */}
      <pointLight color="#3fd3cf" intensity={14} distance={10} position={[-3, 2, 3]} />
      <pointLight color="#f4c24f" intensity={10} distance={10} position={[3, -1, 2.5]} />
      <pointLight color="#ffffff" intensity={12} distance={10} position={[0, 4, 2]} />
    </group>
  )
}
