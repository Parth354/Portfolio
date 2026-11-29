// A distant star that lights the scene. Its colors go above 1.0, so
// only it (and other hot objects) pass the bloom threshold.
import { useMemo } from "react"
import * as THREE from "three"
import { glareTexture } from "./shaders/textures"

export default function SunFlare({ position = [180, 110, -320] }) {
  const tex = useMemo(() => glareTexture(), [])
  return (
    <group position={position}>
      {/* wide warm halo */}
      <sprite scale={[260, 260, 1]}>
        <spriteMaterial map={tex} color={new THREE.Color(1.0, 0.75, 0.5)} opacity={0.35} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
      {/* hot core */}
      <sprite scale={[70, 70, 1]}>
        <spriteMaterial map={tex} color={new THREE.Color(3.2, 2.9, 2.5)} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
    </group>
  )
}
