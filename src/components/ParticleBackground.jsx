import { useRef, useMemo, useCallback } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const PARTICLE_COUNT = 120

function Particles() {
  const meshRef = useRef()

  const { positions, velocities, opacities } = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3)
    const velocities = new Float32Array(PARTICLE_COUNT * 3)
    const opacities = new Float32Array(PARTICLE_COUNT)

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 30
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20
      positions[i * 3 + 2] = (Math.random() - 0.5) * 15 - 5
      velocities[i * 3] = (Math.random() - 0.5) * 0.01
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.008
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.005
      opacities[i] = Math.random() * 0.5 + 0.1
    }
    return { positions, velocities, opacities }
  }, [])

  useFrame((state) => {
    if (!meshRef.current) return
    const posArray = meshRef.current.geometry.attributes.position.array
    const t = state.clock.elapsedTime

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      posArray[i * 3] += velocities[i * 3] + Math.sin(t * 0.3 + i) * 0.002
      posArray[i * 3 + 1] += velocities[i * 3 + 1] + Math.cos(t * 0.2 + i) * 0.002
      posArray[i * 3 + 2] += velocities[i * 3 + 2]

      // Wrap around
      if (posArray[i * 3] > 15) posArray[i * 3] = -15
      if (posArray[i * 3] < -15) posArray[i * 3] = 15
      if (posArray[i * 3 + 1] > 10) posArray[i * 3 + 1] = -10
      if (posArray[i * 3 + 1] < -10) posArray[i * 3 + 1] = 10
    }
    meshRef.current.geometry.attributes.position.needsUpdate = true
  })

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={PARTICLE_COUNT}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.04}
        color="#00D4FF"
        transparent
        opacity={0.35}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  )
}

function GridLines() {
  const linesRef = useRef()

  const gridGeometry = useMemo(() => {
    const points = []
    const spacing = 2
    const count = 12
    const halfSize = (count * spacing) / 2

    // Horizontal lines
    for (let i = 0; i <= count; i++) {
      const y = i * spacing - halfSize
      points.push(new THREE.Vector3(-halfSize, y, 0))
      points.push(new THREE.Vector3(halfSize, y, 0))
    }

    // Vertical lines
    for (let i = 0; i <= count; i++) {
      const x = i * spacing - halfSize
      points.push(new THREE.Vector3(x, -halfSize, 0))
      points.push(new THREE.Vector3(x, halfSize, 0))
    }

    return new THREE.BufferGeometry().setFromPoints(points)
  }, [])

  useFrame((state) => {
    if (linesRef.current) {
      linesRef.current.position.z = -8
      linesRef.current.material.opacity = 0.04 + Math.sin(state.clock.elapsedTime * 0.5) * 0.01
    }
  })

  return (
    <lineSegments ref={linesRef} geometry={gridGeometry}>
      <lineBasicMaterial color="#00D4FF" transparent opacity={0.05} depthWrite={false} />
    </lineSegments>
  )
}

export default function ParticleBackground() {
  return (
    <div className="fixed inset-0 -z-10" style={{ pointerEvents: 'none' }}>
      <Canvas
        camera={{ position: [0, 0, 8], fov: 60 }}
        dpr={[1, 1.5]}
        gl={{ antialias: false, alpha: true }}
        style={{ background: 'transparent' }}
      >
        <Particles />
        <GridLines />
      </Canvas>

      {/* CSS gradient overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse at 20% 20%, rgba(0, 212, 255, 0.06) 0%, transparent 50%),
            radial-gradient(ellipse at 80% 80%, rgba(168, 85, 247, 0.05) 0%, transparent 50%),
            radial-gradient(ellipse at 50% 50%, rgba(34, 211, 238, 0.03) 0%, transparent 60%)
          `
        }}
      />
    </div>
  )
}
