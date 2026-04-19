import { useRef } from 'react'
import { motion, useScroll, useTransform, useSpring } from 'framer-motion'
import MemoryCore3D from './MemoryCore3D'

/* ─── Smooth spring parallax per layer ─── */
function useSmoothParallax(mouse, factor = 1, damping = 20, stiffness = 80) {
  const rawX = (mouse?.x || 0) * factor
  const rawY = (mouse?.y || 0) * factor
  const x = useSpring(rawX, { damping, stiffness, mass: 0.5 })
  const y = useSpring(rawY, { damping, stiffness, mass: 0.5 })
  return { x, y }
}

export default function HeroSection({ onLaunch, mouse }) {
  const sectionRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start']
  })

  const yContent = useTransform(scrollYProgress, [0, 1], [0, -120])
  const opacityContent = useTransform(scrollYProgress, [0, 0.4], [1, 0])
  const scale3D = useTransform(scrollYProgress, [0, 0.6], [1, 1.15])
  const opacity3D = useTransform(scrollYProgress, [0, 0.5], [1, 0.3])

  /* ─── Layered parallax depths ─── */
  const textParallax = useSmoothParallax(mouse, 6, 28, 55)
  const bgGlow1 = useSmoothParallax(mouse, 4, 35, 40)
  const bgGlow2 = useSmoothParallax(mouse, 8, 30, 45)
  const ring1 = useSmoothParallax(mouse, 12, 25, 50)
  const ring2 = useSmoothParallax(mouse, 18, 22, 45)
  const ring3 = useSmoothParallax(mouse, 25, 20, 40)

  const handleLaunchSimulation = () => {
    const section = document.getElementById("simulate")
                 || document.querySelector(".simulate-section")
                 || document.querySelector("[data-section='simulate']");
    if (section) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative h-screen flex items-center justify-center overflow-hidden"
    >
      {/* ═══ LAYER 1: Deep gradient background ═══ */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse 80% 60% at 50% 40%, rgba(0,212,255,0.08) 0%, transparent 60%),
            radial-gradient(ellipse 60% 50% at 30% 70%, rgba(168,85,247,0.06) 0%, transparent 50%),
            radial-gradient(ellipse 50% 40% at 70% 30%, rgba(34,211,238,0.04) 0%, transparent 50%)
          `,
        }}
      />

      {/* ═══ LAYER 2: Floating glow blobs (slowest parallax) ═══ */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{ x: bgGlow1.x, y: bgGlow1.y }}
      >
        <div
          className="absolute rounded-full"
          style={{
            width: '500px', height: '500px',
            top: '15%', left: '50%', transform: 'translateX(-50%)',
            background: 'radial-gradient(circle, rgba(0,212,255,0.07) 0%, transparent 70%)',
            filter: 'blur(80px)',
          }}
        />
      </motion.div>
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{ x: bgGlow2.x, y: bgGlow2.y }}
      >
        <div
          className="absolute rounded-full"
          style={{
            width: '400px', height: '400px',
            bottom: '10%', left: '50%', transform: 'translateX(-50%)',
            background: 'radial-gradient(circle, rgba(168,85,247,0.05) 0%, transparent 70%)',
            filter: 'blur(60px)',
          }}
        />
      </motion.div>

      {/* ═══ LAYER 3: Fullscreen 3D object (center, interactive) ═══ */}
      <motion.div
        className="absolute inset-0 pointer-events-auto"
        style={{ scale: scale3D, opacity: opacity3D }}
      >
        <MemoryCore3D mouse={mouse} />
      </motion.div>

      {/* ═══ LAYER 3.5: Decorative parallax rings ═══ */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
        <motion.div
          className="absolute rounded-full"
          style={{
            width: '450px', height: '450px',
            border: '1px solid rgba(0,212,255,0.06)',
            x: ring1.x, y: ring1.y,
          }}
        />
        <motion.div
          className="absolute rounded-full"
          style={{
            width: '600px', height: '600px',
            border: '1px solid rgba(168,85,247,0.04)',
            x: ring2.x, y: ring2.y,
          }}
        />
        <motion.div
          className="absolute rounded-full"
          style={{
            width: '780px', height: '780px',
            border: '1px solid rgba(34,211,238,0.025)',
            x: ring3.x, y: ring3.y,
          }}
        />
      </div>

      {/* ═══ LAYER 4: Centered text content (topmost) ═══ */}
      <motion.div
        style={{ y: yContent, opacity: opacityContent, x: textParallax.x }}
        className="relative z-30 flex flex-col items-center justify-center text-center max-w-2xl mx-auto px-6 h-full"
      >
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="mb-8"
        >
          <span
            className="inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full text-[11px] font-semibold tracking-[0.15em] uppercase glass"
            style={{ color: '#00D4FF', borderColor: 'rgba(0,212,255,0.2)' }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#00D4FF] animate-pulse" />
            Absolute Loader Simulation
          </span>
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="text-6xl md:text-7xl lg:text-[5.5rem] font-bold leading-[1.05] tracking-tight mb-8"
        >
          <span className="block text-white">Memory</span>
          <span className="block gradient-text mt-2">Control System</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.6 }}
          className="text-lg md:text-xl font-light tracking-[0.35em] mb-6"
          style={{ color: '#94A3B8' }}
        >
          Load{' '}
          <span style={{ color: '#00D4FF' }}>•</span>{' '}
          Visualize{' '}
          <span style={{ color: '#A855F7' }}>•</span>{' '}
          Execute
        </motion.p>

        {/* Description */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.85, duration: 0.6 }}
          className="text-base md:text-lg max-w-lg mx-auto leading-relaxed mb-12 text-center"
          style={{ color: 'rgba(255, 255, 255, 0.85)' }}
        >
          Visualize how an Absolute Loader processes object code, mapping instructions directly into memory at fixed addresses.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.6 }}
          className="flex flex-row items-center justify-center gap-4 mt-6 flex-wrap"
          style={{
            display: "flex",
            gap: "16px",
            alignItems: "center",
            justifyContent: "center",
            flexWrap: "wrap"
          }}
        >
          <motion.button
            id="launch-btn"
            onClick={handleLaunchSimulation}
            whileHover={{ scale: 1.05, boxShadow: '0 0 50px rgba(0,212,255,0.4)' }}
            whileTap={{ scale: 0.98 }}
            className="group relative transition-all duration-300 cursor-pointer"
            style={{
              padding: "14px 32px",
              fontSize: "0.97rem",
              fontWeight: 600,
              borderRadius: "10px",
              letterSpacing: "0.5px",
              background: 'linear-gradient(135deg, #00D4FF, #A855F7)',
              color: '#0B0F1A',
              boxShadow: '0 0 30px rgba(0,212,255,0.3)',
              border: 'none',
              outline: 'none'
            }}
          >
            <span className="relative z-10 flex items-center gap-3">
              Launch Simulation
              <svg className="w-5 h-5 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </span>
          </motion.button>

          <a
            href="#how"
            className="glass transition-all duration-300 flex items-center gap-2 hover:bg-white/5"
            style={{
              padding: "13px 30px",
              fontSize: "0.95rem",
              fontWeight: 500,
              borderRadius: "10px",
              letterSpacing: "0.5px",
              color: '#E2E8F0',
              border: '1px solid rgba(255,255,255,0.1)',
              textDecoration: 'none'
            }}
          >
            How It Works
          </a>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.2 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2"
      >
        <span className="text-[10px] tracking-[0.2em] uppercase" style={{ color: '#4A5568' }}>Scroll</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
          className="w-5 h-8 rounded-full flex items-start justify-center pt-1.5"
          style={{ border: '1px solid rgba(0,212,255,0.2)' }}
        >
          <div className="w-1 h-2 rounded-full" style={{ background: 'rgba(0,212,255,0.6)' }} />
        </motion.div>
      </motion.div>
    </section>
  )
}
