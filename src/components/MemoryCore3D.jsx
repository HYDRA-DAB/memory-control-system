import { useRef, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Float, ContactShadows } from '@react-three/drei'
import * as THREE from 'three'

/* ─── Lerp utility for smooth transitions ─── */
function lerp(current, target, factor) {
  return current + (target - current) * factor
}

/* Individual floating cube with edge glow */
function GlowCube({ position, size = 1, speed = 1, color = '#00D4FF' }) {
  const meshRef = useRef()
  const edgesRef = useRef()
  const initialPos = useMemo(() => [...position], [])

  useFrame((state) => {
    const t = state.clock.elapsedTime * speed
    const mesh = meshRef.current
    if (!mesh) return

    // Smooth sinusoidal orbiting motion
    mesh.rotation.x = Math.sin(t * 0.5) * 0.3
    mesh.rotation.y += 0.005 * speed
    mesh.rotation.z = Math.cos(t * 0.3) * 0.2
    mesh.position.y = initialPos[1] + Math.sin(t * 0.8) * 0.15
    mesh.position.x = initialPos[0] + Math.cos(t * 0.4) * 0.08
    mesh.position.z = initialPos[2] + Math.sin(t * 0.6) * 0.06

    if (edgesRef.current) {
      edgesRef.current.rotation.copy(mesh.rotation)
      edgesRef.current.position.copy(mesh.position)
    }
  })

  const edgesGeometry = useMemo(() => {
    const geo = new THREE.BoxGeometry(size, size, size)
    return new THREE.EdgesGeometry(geo)
  }, [size])

  return (
    <group>
      <mesh ref={meshRef} position={position}>
        <boxGeometry args={[size, size, size]} />
        <meshPhysicalMaterial
          color={color}
          metalness={0.1}
          roughness={0.05}
          transmission={0.95}
          thickness={0.5}
          ior={1.5}
          chromaticAberration={0.03}
          transparent
          opacity={0.3}
        />
      </mesh>
      <lineSegments ref={edgesRef} position={position} geometry={edgesGeometry}>
        <lineBasicMaterial color={color} transparent opacity={0.6} linewidth={1} />
      </lineSegments>
    </group>
  )
}

/* ─── Camera Rig: subtle mouse-driven camera parallax ─── */
function CameraRig({ mouse }) {
  const { camera } = useThree()
  const targetPos = useRef({ x: 0, y: 0 })

  useFrame(() => {
    // Target camera offset based on mouse (very subtle — premium feel)
    const mx = (mouse.x || 0) * 0.35
    const my = (mouse.y || 0) * 0.25

    // Lerp camera position for buttery smooth movement
    targetPos.current.x = lerp(targetPos.current.x, mx, 0.03)
    targetPos.current.y = lerp(targetPos.current.y, -my, 0.03)

    camera.position.x = targetPos.current.x
    camera.position.y = targetPos.current.y
    camera.position.z = 5.5 // Keep z constant

    // Always look at center for stable framing
    camera.lookAt(0, 0, 0)
  })

  return null
}

/* ─── Reactive light that follows mouse ─── */
function ReactiveLight({ mouse }) {
  const lightRef = useRef()
  const smoothPos = useRef({ x: 3, y: 3 })

  useFrame(() => {
    const mx = (mouse.x || 0) * 4 + 3
    const my = (mouse.y || 0) * 3 + 3
    smoothPos.current.x = lerp(smoothPos.current.x, mx, 0.02)
    smoothPos.current.y = lerp(smoothPos.current.y, my, 0.02)

    if (lightRef.current) {
      lightRef.current.position.x = smoothPos.current.x
      lightRef.current.position.y = smoothPos.current.y
    }
  })

  return (
    <pointLight
      ref={lightRef}
      position={[3, 3, 4]}
      intensity={0.6}
      color="#00D4FF"
      distance={15}
    />
  )
}

/* Main Memory Core — central composite 3D object */
function MemoryCore({ mouse }) {
  const groupRef = useRef()
  const innerRef = useRef()
  const glowRef = useRef()
  const ringRef1 = useRef()
  const ringRef2 = useRef()
  const ringRef3 = useRef()
  const particlesRef = useRef()

  // Smoothed mouse values with lerp (stored in ref for 60fps)
  const smoothMouse = useRef({ x: 0, y: 0 })

  // Particle system for ambient effect
  const particleCount = 80
  const particlePositions = useMemo(() => {
    const positions = new Float32Array(particleCount * 3)
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 6
      positions[i * 3 + 1] = (Math.random() - 0.5) * 6
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6
    }
    return positions
  }, [])

  useFrame((state) => {
    const t = state.clock.elapsedTime

    /* ── Smooth mouse lerp (inertia/delay feel) ── */
    smoothMouse.current.x = lerp(smoothMouse.current.x, mouse.x || 0, 0.04)
    smoothMouse.current.y = lerp(smoothMouse.current.y, mouse.y || 0, 0.04)
    const mx = smoothMouse.current.x
    const my = smoothMouse.current.y

    /* ── Group: mouse-based tilt + subtle position offset ── */
    if (groupRef.current) {
      // Rotation: smooth tilt
      groupRef.current.rotation.x = lerp(groupRef.current.rotation.x, my * 0.25, 0.04)
      groupRef.current.rotation.y = lerp(groupRef.current.rotation.y, mx * 0.25, 0.04)

      // Position: slight translation for depth parallax
      groupRef.current.position.x = lerp(groupRef.current.position.x, mx * 0.15, 0.03)
      groupRef.current.position.y = lerp(groupRef.current.position.y, -my * 0.1, 0.03)
    }

    /* ── Inner core: continuous rotation + floating ── */
    if (innerRef.current) {
      innerRef.current.rotation.y += 0.006
      innerRef.current.rotation.x = Math.sin(t * 0.3) * 0.15
      innerRef.current.rotation.z = Math.cos(t * 0.2) * 0.08

      // Subtle scale breathing
      const breathe = 1 + Math.sin(t * 0.8) * 0.03
      innerRef.current.scale.setScalar(breathe)

      // Reactive emissive intensity based on mouse distance from center
      const mouseDist = Math.sqrt(mx * mx + my * my)
      const mat = innerRef.current.material
      if (mat) {
        mat.emissiveIntensity = lerp(mat.emissiveIntensity || 0.4, 0.3 + mouseDist * 0.4, 0.05)
      }
    }

    /* ── Inner glow sphere: pulsing ── */
    if (glowRef.current) {
      const pulse = 0.12 + Math.sin(t * 1.2) * 0.05
      glowRef.current.material.opacity = pulse
      const glowScale = 1 + Math.sin(t * 0.9) * 0.08
      glowRef.current.scale.setScalar(glowScale)
    }

    /* ── Orbital rings: independent rotation with depth ── */
    if (ringRef1.current) {
      ringRef1.current.rotation.z += 0.003
      ringRef1.current.rotation.x = Math.sin(t * 0.2) * 0.1 + 1.2
      // Subtle ring tilt following mouse
      ringRef1.current.rotation.y = lerp(ringRef1.current.rotation.y, mx * 0.1, 0.02)
    }
    if (ringRef2.current) {
      ringRef2.current.rotation.z -= 0.005
      ringRef2.current.rotation.y = Math.cos(t * 0.15) * 0.1 + 0.8
      ringRef2.current.rotation.x = lerp(ringRef2.current.rotation.x, my * 0.08 + 0.8, 0.02)
    }
    if (ringRef3.current) {
      ringRef3.current.rotation.x += 0.002
      ringRef3.current.rotation.z = Math.sin(t * 0.25) * 0.1 + 0.4
    }

    /* ── Particles: drift + mouse influence ── */
    if (particlesRef.current) {
      const positions = particlesRef.current.geometry.attributes.position.array
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3 + 1] += Math.sin(t + i) * 0.0015
        positions[i * 3] += Math.cos(t * 0.5 + i) * 0.0008
        // Subtle mouse attraction on particles
        positions[i * 3] += mx * 0.0003
        positions[i * 3 + 1] += my * 0.0002
      }
      particlesRef.current.geometry.attributes.position.needsUpdate = true
    }
  })

  return (
    <group ref={groupRef}>
      {/* Central core — glowing icosahedron */}
      <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.4}>
        <mesh ref={innerRef}>
          <icosahedronGeometry args={[0.9, 1]} />
          <meshPhysicalMaterial
            color="#00D4FF"
            emissive="#00D4FF"
            emissiveIntensity={0.4}
            metalness={0.2}
            roughness={0.1}
            transmission={0.9}
            thickness={0.5}
            transparent
            opacity={0.5}
          />
        </mesh>
        {/* Inner glow sphere */}
        <mesh ref={glowRef}>
          <sphereGeometry args={[0.5, 32, 32]} />
          <meshBasicMaterial color="#00D4FF" transparent opacity={0.15} />
        </mesh>
      </Float>

      {/* Orbital Ring 1 */}
      <mesh ref={ringRef1}>
        <torusGeometry args={[1.6, 0.015, 16, 100]} />
        <meshBasicMaterial color="#A855F7" transparent opacity={0.5} />
      </mesh>

      {/* Orbital Ring 2 */}
      <mesh ref={ringRef2}>
        <torusGeometry args={[2.0, 0.012, 16, 100]} />
        <meshBasicMaterial color="#22D3EE" transparent opacity={0.35} />
      </mesh>

      {/* Orbital Ring 3 */}
      <mesh ref={ringRef3}>
        <torusGeometry args={[2.4, 0.01, 16, 100]} />
        <meshBasicMaterial color="#00D4FF" transparent opacity={0.2} />
      </mesh>

      {/* Small orbiting cubes */}
      <GlowCube position={[1.8, 0.5, 0.3]} size={0.2} speed={1.2} color="#A855F7" />
      <GlowCube position={[-1.5, -0.3, 0.8]} size={0.15} speed={0.9} color="#22D3EE" />
      <GlowCube position={[0.5, 1.4, -0.5]} size={0.18} speed={1.5} color="#00D4FF" />
      <GlowCube position={[-0.8, -1.2, -0.3]} size={0.12} speed={1.1} color="#EC4899" />

      {/* Ambient Particles */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particleCount}
            array={particlePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.025}
          color="#00D4FF"
          transparent
          opacity={0.5}
          sizeAttenuation
        />
      </points>
    </group>
  )
}

/* Main exported component */
export default function MemoryCore3D({ mouse }) {
  return (
    <div className="w-full h-full">
      <Canvas
        camera={{ position: [0, 0, 6], fov: 42 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ background: 'transparent', width: '100%', height: '100%' }}
      >
        {/* Camera rig for subtle mouse-driven parallax */}
        <CameraRig mouse={mouse || { x: 0, y: 0 }} />

        <ambientLight intensity={0.3} />
        {/* Reactive light that subtly follows cursor */}
        <ReactiveLight mouse={mouse || { x: 0, y: 0 }} />
        <pointLight position={[-5, -3, 3]} intensity={0.4} color="#A855F7" />
        <pointLight position={[0, 3, -5]} intensity={0.3} color="#22D3EE" />

        <MemoryCore mouse={mouse || { x: 0, y: 0 }} />

        <ContactShadows
          position={[0, -2.5, 0]}
          opacity={0.2}
          scale={8}
          blur={2}
          color="#00D4FF"
        />
      </Canvas>
    </div>
  )
}
