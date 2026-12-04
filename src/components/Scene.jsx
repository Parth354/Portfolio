import { useEffect, useRef } from "react"
import { useThree } from "@react-three/fiber"
import { Stars } from "@react-three/drei"
import { EffectComposer, Bloom, Vignette, ToneMapping } from "@react-three/postprocessing"
import { ToneMappingMode } from "postprocessing"
import * as THREE from "three"
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js"

import Starship from "./Starship"
import Asteroids from "./Asteroids"
import ShootingStars from "./ShootingStars"
import BlackHole from "./BlackHole"

import HeroScene from "./HeroScene"
import { AboutChapter, ProjectsChapter, SkillsChapter, ContactChapter } from "./story/StoryChapters"
import RingedPlanet from "./RingedPlanet"
import Nebula from "./Nebula"
import SunFlare from "./SunFlare"

import AnimationManager from "./AnimationManager"
import CameraManager from "./CameraManager"
import { q } from "../utils/device"

// Procedural studio reflections generated once on the GPU (zero downloads),
// giving metallic surfaces (starship, 3D title, satellites) crisp highlights.
function SceneEnvironment() {
  const { gl, scene } = useThree()
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const env = new RoomEnvironment()
    const tex = pmrem.fromScene(env, 0.04).texture
    env.dispose()
    pmrem.dispose()

    const prevEnv = scene.environment
    const prevIntensity = scene.environmentIntensity
    scene.environment = tex
    scene.environmentIntensity = 0.28

    return () => {
      scene.environment = prevEnv
      scene.environmentIntensity = prevIntensity
      tex.dispose()
    }
  }, [gl, scene])
  return null
}

export default function Scene() {
  const starshipRef = useRef()
  const heroRef = useRef()
  const aboutRef = useRef()
  const projectsRef = useRef()
  const skillsRef = useRef()
  const contactRef = useRef()
  const blackHoleRef = useRef()
  const asteroidsRef = useRef()
  const ringedPlanetRef = useRef()

  return (
    <>
      {/* Procedural reflections + Lighting */}
      <SceneEnvironment />
      <ambientLight intensity={0.07} color="#8aa4ff" />
      <directionalLight
        position={[15, 20, -20]}
        intensity={3.6}
        color="#fff1dc"
        castShadow
      />
      {/* Front-left rim/key light so the 3D title & ship nose read with crisp HDR depth */}
      <directionalLight
        position={[-10, 6, 14]}
        intensity={1.15}
        color="#dff2ff"
      />

      {/* Deep-space backdrop: nebula, distant sun, two star layers for parallax */}
      <Nebula />
      <SunFlare />
      <Stars radius={200} depth={60} count={q(5000, 2200)} factor={4} saturation={0.45} fade speed={0.6} />
      <Stars radius={120} depth={30} count={q(900, 350)} factor={2.5} saturation={0.6} fade speed={0.3} />

      {/* Floating elements */}
      <ShootingStars />
      <Asteroids ref={asteroidsRef} />
      <Starship ref={starshipRef} />
      <HeroScene ref={heroRef} />
      <AboutChapter ref={aboutRef} />
      <ProjectsChapter ref={projectsRef} />
      <SkillsChapter ref={skillsRef} />
      <ContactChapter ref={contactRef} />
      <BlackHole ref={blackHoleRef} visible={false} />
      <RingedPlanet ref={ringedPlanetRef} position={[0, -10, -30]} />

      {/* Animations */}
      <AnimationManager
        starshipRef={starshipRef}
        hero3DRef={heroRef}
        geodeRef={aboutRef}
        projectsRef={projectsRef}
        skillsRef={skillsRef}
        contactRef={contactRef}
        blackHoleRef={blackHoleRef}
        ringedPlanetRef={ringedPlanetRef}
      />
      <CameraManager />

      {/* Postprocessing */}
      <EffectComposer multisampling={q(4, 2)}>
        <Bloom intensity={0.7} radius={0.42} mipmapBlur luminanceThreshold={0.92} luminanceSmoothing={0.12} />
        <Vignette eskil={false} offset={0.28} darkness={0.72} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </>
  )
}
