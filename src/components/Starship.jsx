import { useRef, useLayoutEffect, forwardRef } from "react"
import { useFrame, useThree, extend } from "@react-three/fiber"
import { useGLTF } from "@react-three/drei"
import EngineFlameMaterial from "./shaders/EngineFlameMaterial"

extend({ EngineFlameMaterial })

const Starship = forwardRef(function Starship(props, ref) {
  const { scene } = useGLTF("/starship/scene.gltf")
  const gl = useThree((s) => s.gl)
  const flameMaterialRef = useRef()

  // Preserve the GLTF's authored PBR textures (baseColor, metallicRoughness, normal, emissive)
  // and enable anisotropic filtering so hull seams & tiles stay crisp at grazing angles.
  useLayoutEffect(() => {
    const maxAniso = Math.min(8, gl.capabilities.getMaxAnisotropy())
    scene.traverse((child) => {
      if (child.isMesh && child.material) {
        child.castShadow = true
        const m = child.material
        m.color.set("#ffffff")
        m.metalness = 1
        m.roughness = 1
        m.envMapIntensity = 0.85
        m.emissiveIntensity = 0.75
        ;[m.map, m.normalMap, m.roughnessMap, m.metalnessMap, m.emissiveMap].forEach((tex) => {
          if (tex) {
            tex.anisotropy = maxAniso
            tex.needsUpdate = true
          }
        })
      }
    })
  }, [scene, gl])

  // Animate flame shader
  useFrame((state) => {
    if (flameMaterialRef.current) {
      flameMaterialRef.current.uTime = state.clock.getElapsedTime()
    }
  })

  return (
    <group ref={ref} {...props}>
      {/* Starship model in a sleek 3/4 flight attitude */}
      <primitive object={scene} scale={0.008} rotation={[0.22, Math.PI * 0.28, -0.26]} />

      {/* Engine Flame */}
      <mesh
        position={[0,-52, 0]}
        rotation-x={Math.PI / 2}
        rotation-y={-Math.PI/2}
        rotation-z={-Math.PI/2}
        name="EngineFlame"
      >
        <coneGeometry args={[0.25, 1.6, 12]} />
        <engineFlameMaterial ref={flameMaterialRef} transparent />
      </mesh>
    </group>
  )
})

export default Starship
