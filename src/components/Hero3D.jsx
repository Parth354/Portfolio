// src/components/Hero3D.jsx
// The 3D title: name + a rotating role line, both centred on the starship's axis.
// - One Text3D per line (real kerning), centred with <Center>.
// - Scaled to fit about 80% of the visible width, so it fits phones and desktops.
// - Roles change with a short vertical "flip", so the centred line never jitters.
import { forwardRef, useEffect, useRef, useState } from "react"
import { Text3D, Center, useFont } from "@react-three/drei"
import { useThree } from "@react-three/fiber"
import * as THREE from "three"
import gsap from "gsap"
import { isPortrait } from "../utils/device"

const FONT_URL = "/fonts/inter-bold-subset.json"
useFont.preload(FONT_URL)

const ROLES = [
  "Forward Deployment Engineer",
  "AI Automation at Exotel",
  "Full Stack Developer",
  "React | Next.js | FastAPI",
]

const NAME_SIZE = 1.6
const ROLE_SIZE = 0.5
const CAMERA_Z = 10 // hero camera distance (CameraManager)

const Hero3D = forwardRef(function Hero3D(props, ref) {
  const { size, camera } = useThree()
  const nameFit = useRef()
  const roleFit = useRef()
  const roleFlip = useRef()
  const intro = useRef()
  const [roleIndex, setRoleIndex] = useState(0)
  const widths = useRef({ name: 1, role: 1 })

  // Visible width at the title's depth, from the camera's real field of view
  const visibleWidth = () => {
    const fov = THREE.MathUtils.degToRad(camera.fov || 75)
    return 2 * Math.tan(fov / 2) * CAMERA_Z * (size.width / size.height)
  }

  // Fit both lines to the screen; the role line never grows past the name's scale
  const fit = () => {
    // phones: use more of the narrow width so the role line stays readable
    const target = visibleWidth() * (isPortrait() ? 0.92 : 0.8)
    const nameScale = Math.min(1, target / widths.current.name)
    if (nameFit.current) nameFit.current.scale.setScalar(nameScale)
    if (roleFit.current) {
      const roleScale = Math.min(nameScale, (target * 0.92) / widths.current.role)
      roleFit.current.scale.setScalar(roleScale)
      roleFit.current.position.y = -NAME_SIZE * 0.95 * nameScale
    }
  }
  useEffect(fit) // re-fit after every render (resize, role change)

  // Entrance: the title rises and scales in once
  useEffect(() => {
    if (!intro.current) return
    gsap.fromTo(intro.current.scale, { x: 0.6, y: 0.6, z: 0.6 }, { x: 1, y: 1, z: 1, duration: 1.2, ease: "back.out(1.6)", delay: 0.2 })
    // phones: the title sits in the dark sky above the ship's nose;
    // desktop: sit slightly above center so the starship frames below it cleanly
    const restY = isPortrait() ? 2.4 : 1.15
    gsap.fromTo(intro.current.position, { y: restY - 1.5 }, { y: restY, duration: 1.2, ease: "power3.out", delay: 0.2 })
  }, [])

  // Role flip: squash to zero height, swap the text, open back up
  useEffect(() => {
    const id = setInterval(() => {
      const g = roleFlip.current
      if (!g) return
      gsap.to(g.scale, {
        y: 0.001,
        duration: 0.22,
        ease: "power2.in",
        onComplete: () => {
          setRoleIndex((i) => (i + 1) % ROLES.length)
          gsap.to(g.scale, { y: 1, duration: 0.3, ease: "power2.out", delay: 0.05 })
        },
      })
    }, 2800)
    return () => clearInterval(id)
  }, [])

  return (
    <group ref={ref} {...props}>
      <group ref={intro}>
        <group ref={nameFit}>
          <Center onCentered={({ width }) => { widths.current.name = width; fit() }}>
            <Text3D
              font={FONT_URL}
              size={NAME_SIZE}
              height={NAME_SIZE * 0.12}
              curveSegments={12}
              letterSpacing={0.04}
              bevelEnabled
              bevelThickness={NAME_SIZE * 0.05}
              bevelSize={NAME_SIZE * 0.025}
              bevelSegments={4}
            >
              PARTH BAJAJ
              <meshStandardMaterial color="#f2efe9" emissive="#1a1d24" emissiveIntensity={0.12} metalness={0.35} roughness={0.34} />
            </Text3D>
          </Center>
        </group>

        <group ref={roleFit} position={[0, -NAME_SIZE * 0.95, 0.3]}>
          <group ref={roleFlip}>
            <Center onCentered={({ width }) => { widths.current.role = width; fit() }}>
              <Text3D font={FONT_URL} size={ROLE_SIZE} height={ROLE_SIZE * 0.2} curveSegments={10}>
                {ROLES[roleIndex]}
                <meshStandardMaterial color="#f5c451" emissive="#d98a16" emissiveIntensity={0.42} metalness={0.25} roughness={0.32} />
              </Text3D>
            </Center>
          </group>
        </group>
      </group>
    </group>
  )
})

export default Hero3D
