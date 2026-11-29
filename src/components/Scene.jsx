import { useRef } from "react"
import { Stars } from "@react-three/drei"
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing"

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
      {/* Lighting */}
      <ambientLight intensity={0.22} color="#9fb4ff" />
      <directionalLight
        position={[15, 20, -20]}
        intensity={3.0}
        color="#fff1dc"
        castShadow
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
      <EffectComposer multisampling={q(4, 0)}>
        <Bloom intensity={0.9} mipmapBlur luminanceThreshold={0.72} luminanceSmoothing={0.2} />
        <Vignette eskil={false} offset={0.3} darkness={0.65} />
      </EffectComposer>
    </>
  )
}
