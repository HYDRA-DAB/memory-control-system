import { useState, useRef, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ParticleBackground from './components/ParticleBackground'
import HeroSection from './components/HeroSection'
import InputPanel from './components/InputPanel'
import MemoryGrid from './components/MemoryGrid'
import ExecutionTracker from './components/ExecutionTracker'
import StatsPanel from './components/StatsPanel'
import { loadProgram } from './lib/absoluteLoader'

/* ─── Fade-in wrapper for each section ─── */
const Section = ({ children, id, className = '' }) => (
  <motion.section
    id={id}
    initial={{ opacity: 0, y: 40 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.15 }}
    transition={{ duration: 0.7, ease: 'easeOut' }}
    className={`min-h-screen flex items-center justify-center px-6 py-20 ${className}`}
  >
    <div className="w-full max-w-6xl mx-auto text-center">
      {children}
    </div>
  </motion.section>
)

export default function App() {
  const [memoryMap, setMemoryMap] = useState(null)
  const [executionLog, setExecutionLog] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [mouse, setMouse] = useState({ x: 0, y: 0 })
  const [activeModal, setActiveModal] = useState(null)

  const aboutCards = [
    { emoji: "💪🏻", title: "Objective",         subtitle: "What we set out to build"       },
    { emoji: "📄",  title: "PRD",               subtitle: "Project Requirement Document"   },
    { emoji: "🎨",  title: "Architecture Flow", subtitle: "System design & data flow"      },
    { emoji: "💎",  title: "Team Diamonds",     subtitle: "The people behind MCS 😋"       },
  ]

  // Track mouse position for parallax / 3D interaction
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMouse({
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      })
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  const handleLaunch = useCallback(() => {
    document.getElementById('input-panel')?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  const handleLoad = useCallback(async (objectCode) => {
    setIsLoading(true)
    setMemoryMap(null)
    setExecutionLog([])

    await new Promise(r => setTimeout(r, 400))

    try {
      let result
      try {
        const response = await fetch('/api/load', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ objectCode }),
        })
        if (response.ok) {
          result = await response.json()
        } else {
          throw new Error('Backend unavailable')
        }
      } catch {
        result = loadProgram(objectCode)
      }

      setMemoryMap(result.memoryMap)
      setExecutionLog(result.log || [])
    } catch (err) {
      console.error('Load error:', err)
      setExecutionLog([{ type: 'error', message: `Error: ${err.message}` }])
    } finally {
      setIsLoading(false)
    }
  }, [])

  const handleReset = useCallback(() => {
    setMemoryMap(null)
    setExecutionLog([])
    setIsLoading(false)
  }, [])

  return (
    <div className="relative min-h-screen" style={{ background: '#0B0F1A' }}>
      {/* Animated Background */}
      <ParticleBackground />

      {/* ─── Full-Width Navbar ─── */}
      <nav className="fixed top-0 left-0 right-0 z-50">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid grid-cols-3 items-center w-full"
          style={{
            padding: "18px 48px",
            background: 'rgba(11, 15, 26, 0.7)',
            backdropFilter: 'blur(30px)',
            WebkitBackdropFilter: 'blur(30px)',
            borderBottom: '1px solid rgba(255,255,255,0.04)',
          }}
        >
          {/* Left — Logo */}
          <div className="flex items-center gap-3">
            <span style={{
              fontSize: "1.6rem",
              marginRight: "10px",
              lineHeight: 1,
            }}>💎</span>
            <span style={{ color: '#F1F5F9', fontSize: '1.3rem', fontWeight: 600, letterSpacing: '1px' }}>
              MCS
            </span>
          </div>

          {/* Center — Navigation Links */}
          <div className="hidden md:flex items-center justify-center gap-10">
            {[
              { label: 'Home', href: '#hero' },
              { label: 'How It Works', href: '#how' },
              { label: 'Simulate', href: '#simulate' },
              { label: 'Stats', href: '#stats' },
              { label: 'About', href: '#about' },
            ].map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="font-medium uppercase transition-colors duration-300 hover:text-[#00D4FF]"
                style={{ color: '#64748B', fontSize: '0.95rem', letterSpacing: '0.8px' }}
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Right — Status */}
          <div className="flex items-center justify-end gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-medium" style={{ color: '#64748B' }}>Online</span>
          </div>
        </motion.div>
        {/* Bottom glow line */}
        <div
          className="h-px w-full"
          style={{ background: 'linear-gradient(90deg, transparent 5%, rgba(0,212,255,0.12) 30%, rgba(168,85,247,0.1) 70%, transparent 95%)' }}
        />
      </nav>

      {/* ─── Hero Section (Fullscreen cinematic) ─── */}
      <HeroSection onLaunch={handleLaunch} mouse={mouse} />

      {/* ─── How It Works Section ─── */}
      {/* ─── How It Works Section ─── */}
      <section id="how" style={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        paddingTop: "140px",
        paddingBottom: "120px",
        paddingLeft: "24px",
        paddingRight: "24px",
        boxSizing: "border-box",
      }}>
        {/* Section Heading Block */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "10px",
            marginBottom: "96px",
          }}
          className="md:mb-[96px] mb-[56px]"
        >
          <h2 style={{
            fontSize: "clamp(2rem, 5vw, 3.2rem)",
            fontWeight: 800,
            textAlign: "center",
            background: "linear-gradient(90deg, #00d4ff, #9b59b6)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            margin: 0,
          }}>
            How It Works
          </h2>
          <p style={{
            fontSize: "0.78rem",
            letterSpacing: "3.5px",
            textTransform: "uppercase",
            opacity: 0.5,
            margin: 0,
          }}>
            UNDER THE HOOD
          </p>
        </motion.div>

        {/* Steps Container */}
        <div style={{
          display: "flex",
          flexDirection: "column",
          gap: "100px",
          width: "100%",
          maxWidth: "1100px",
          margin: "0 auto",
        }} className="md:gap-[100px] gap-[64px]">
          
          {/* STEP 1: PARSE */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 items-center w-full">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              style={{ display: "flex", flexDirection: "column", gap: "20px" }}
            >
              <span style={{ fontSize: "0.75rem", letterSpacing: "3px", textTransform: "uppercase", color: "#00d4ff", opacity: 0.8, fontWeight: 600 }}>01</span>
              <h3 style={{ fontSize: "clamp(1.5rem, 3vw, 2rem)", fontWeight: 700, color: "#ffffff", margin: 0 }}>Parse</h3>
              <div style={{ width: "48px", height: "3px", borderRadius: "2px", background: "linear-gradient(90deg, #00d4ff, #9b59b6)" }} />
              <p style={{ fontSize: "0.95rem", lineHeight: 1.9, opacity: 0.75, margin: 0 }}>
                The parser reads your object code and breaks it down into structured H, T, and E records. Each record type carries specific information — the Header defines the program name and length, Text records contain the actual instructions and their memory addresses, and the End record marks the execution start point.
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              style={{ width: "100%", borderRadius: "16px", overflow: "hidden", border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.02)" }}
            >
              <img src="/images/parse.png" alt="Parse stage diagram" style={{ width: "100%", height: "auto", display: "block", borderRadius: "16px" }} />
            </motion.div>
          </div>

          {/* STEP 2: LOAD */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 items-center w-full">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              style={{ width: "100%", borderRadius: "16px", overflow: "hidden", border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.02)" }}
              className="md:order-1 order-1"
            >
              <img src="/images/load.png" alt="Load stage diagram" style={{ width: "100%", height: "auto", display: "block", borderRadius: "16px" }} />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              style={{ display: "flex", flexDirection: "column", gap: "20px" }}
              className="md:order-2 order-2"
            >
              <span style={{ fontSize: "0.75rem", letterSpacing: "3px", textTransform: "uppercase", color: "#9b59b6", opacity: 0.8, fontWeight: 600 }}>02</span>
              <h3 style={{ fontSize: "clamp(1.5rem, 3vw, 2rem)", fontWeight: 700, color: "#ffffff", margin: 0 }}>Load</h3>
              <div style={{ width: "48px", height: "3px", borderRadius: "2px", background: "linear-gradient(90deg, #00d4ff, #9b59b6)" }} />
              <p style={{ fontSize: "0.95rem", lineHeight: 1.9, opacity: 0.75, margin: 0 }}>
                Once parsed, the memory engine takes the structured records and allocates each instruction to its designated fixed memory address. The memory grid updates in real-time — cells shift from Empty to Loaded as each instruction finds its place in the address space.
              </p>
            </motion.div>
          </div>

          {/* STEP 3: EXECUTE */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 items-center w-full">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              style={{ display: "flex", flexDirection: "column", gap: "20px" }}
            >
              <span style={{ fontSize: "0.75rem", letterSpacing: "3px", textTransform: "uppercase", color: "#00d4ff", opacity: 0.8, fontWeight: 600 }}>03</span>
              <h3 style={{ fontSize: "clamp(1.5rem, 3vw, 2rem)", fontWeight: 700, color: "#ffffff", margin: 0 }}>Execute</h3>
              <div style={{ width: "48px", height: "3px", borderRadius: "2px", background: "linear-gradient(90deg, #00d4ff, #9b59b6)" }} />
              <p style={{ fontSize: "0.95rem", lineHeight: 1.9, opacity: 0.75, margin: 0 }}>
                The execution engine steps through each loaded instruction in sequence, simulating exactly how an early OS would hand control to the program. Every step is logged in real-time — the execution log tracks the flow from start address to end, while the stats panel updates memory utilization live.
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              style={{ width: "100%", borderRadius: "16px", overflow: "hidden", border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.02)" }}
            >
              <img src="/images/execute.png" alt="Execute stage diagram" style={{ width: "100%", height: "auto", display: "block", borderRadius: "16px" }} />
            </motion.div>
          </div>

        </div>
      </section>

      {/* ─── Dashboard Transition Spacer ─── */}
      <div className="h-[120px] md:h-[160px] w-full"></div>

      {/* ─── Dashboard Section ─── */}
      <section id="simulate" style={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        paddingTop: "120px",
        paddingBottom: "100px",
      }}>
        <div style={{
          width: "100%",
          maxWidth: "1100px",
          margin: "0 auto",
          padding: "0 24px",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "40px",
        }}>

          {/* Simulation Header */}
          <div style={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            marginBottom: "48px",
          }}>
            <h2 style={{
              fontSize: "clamp(2rem, 5vw, 3.2rem)",
              fontWeight: 800,
              textAlign: "center",
              background: "linear-gradient(90deg, #00d4ff, #9b59b6)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              margin: 0,
              marginBottom: "10px",
            }}>
              Simulation C++
            </h2>
            <p style={{
              fontSize: "0.78rem",
              letterSpacing: "3.5px",
              textTransform: "uppercase",
              textAlign: "center",
              opacity: 0.5,
              margin: 0,
            }}>
              LOAD · PARSE · EXECUTE
            </p>
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "32px",
            width: "100%",
          }}>
            <InputPanel
              onLoad={handleLoad}
              onReset={handleReset}
              isLoading={isLoading}
            />
            <MemoryGrid
              memoryMap={memoryMap}
              isLoading={isLoading}
            />
          </div>
        </div>
      </section>

      {/* ─── Execution + Stats (clean 2-column) ─── */}
      <section id="stats" style={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        paddingTop: "120px",
        paddingBottom: "100px",
      }}>
        <div style={{
          width: "100%",
          maxWidth: "1100px",
          margin: "0 auto",
          padding: "0 24px",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "40px",
        }}>
          
          {/* Section Header */}
          <div style={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            marginBottom: "0px",
          }}>
            <h2 style={{
              fontSize: "clamp(2rem, 5vw, 3rem)",
              fontWeight: 800,
              background: "linear-gradient(90deg, #00d4ff, #9b59b6)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              marginBottom: "8px",
            }}>
              Execution & Stats
            </h2>
            <p style={{
              fontSize: "0.78rem",
              letterSpacing: "3.5px",
              textTransform: "uppercase",
              opacity: 0.5,
            }}>
              Monitor Simulation Progress
            </p>
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "32px",
            width: "100%",
          }}>
            <ExecutionTracker
              memoryMap={memoryMap}
              isLoading={isLoading}
              executionLog={executionLog}
            />
            <StatsPanel memoryMap={memoryMap} />
          </div>
        </div>
      </section>

      {/* ─── About Section ─── */}
      <section id="about" style={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        paddingTop: "120px",
        paddingBottom: "100px",
      }}>
        {/* Inner Content Wrapper */}
        <div style={{
          width: "100%",
          maxWidth: "1100px",
          margin: "0 auto",
          padding: "0 24px",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "40px",
        }}>
          
          {/* Heading Block */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              width: "100%",
              gap: "10px"
            }}
          >
            <h2 style={{
              fontSize: "clamp(2rem, 5vw, 3.2rem)",
              fontWeight: 800,
              textAlign: "center",
              background: "linear-gradient(90deg, #00d4ff, #9b59b6)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              margin: 0
            }}>
              About
            </h2>
            <p style={{
              fontSize: "0.78rem",
              letterSpacing: "3.5px",
              textTransform: "uppercase",
              textAlign: "center",
              opacity: 0.55,
              margin: 0
            }}>
              PROJECT DETAILS
            </p>
          </motion.div>

          {/* Two-Column Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-[40px] md:gap-[56px] w-full" style={{
            width: "100%",
            alignItems: "start"
          }}>
            {/* Left Column */}
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.15 }}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "20px",
                paddingTop: "8px"
              }}
              className="order-1 md:order-none"
            >
              <p style={{
                fontSize: "0.97rem",
                lineHeight: 1.9,
                opacity: 0.82,
                textAlign: "left",
                margin: 0,
                color: "#e0e0e0"
              }}>
                The Memory Control System is an interactive visualization of the Absolute Loader algorithm. By directly bridging a native C++ simulation engine with a modern web interface, it provides deep insight into how early operating systems managed object code and instruction memory.
              </p>
              
              {/* Metadata Row */}
              <div style={{
                display: "flex",
                flexDirection: "column",
                gap: "12px",
                marginTop: "28px",
                paddingTop: "24px",
                borderTop: "1px solid rgba(255,255,255,0.07)"
              }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  <span style={{ fontSize: "0.7rem", letterSpacing: "2px", opacity: 0.45, textTransform: "uppercase" }}>
                    Architecture
                  </span>
                  <span style={{ fontSize: "0.9rem", opacity: 0.8, fontWeight: 500 }}>
                    React + Node.js + C++
                  </span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  <span style={{ fontSize: "0.7rem", letterSpacing: "2px", opacity: 0.45, textTransform: "uppercase" }}>
                    Graphics
                  </span>
                  <span style={{ fontSize: "0.9rem", opacity: 0.8, fontWeight: 500 }}>
                    Framer Motion + Three.js
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Right Column (Cards) */}
            <div style={{
              display: "flex",
              flexDirection: "column",
              gap: "14px"
            }} className="order-2 md:order-none">
              {aboutCards.map((card, idx) => (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, x: 24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  className="group relative"
                  onClick={() => setActiveModal(card.title)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "18px",
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: "14px",
                    padding: "20px 22px",
                    cursor: "pointer",
                    transition: "all 0.22s ease",
                    width: "100%",
                    boxSizing: "border-box"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.border = "1px solid rgba(0,212,255,0.35)"
                    e.currentTarget.style.transform = "scale(1.02)"
                    e.currentTarget.style.background = "rgba(255,255,255,0.07)"
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.border = "1px solid rgba(255,255,255,0.08)"
                    e.currentTarget.style.transform = "scale(1)"
                    e.currentTarget.style.background = "rgba(255,255,255,0.04)"
                  }}
                >
                  {/* Emoji box */}
                  <div style={{
                    fontSize: "26px",
                    background: "rgba(255,255,255,0.06)",
                    borderRadius: "10px",
                    padding: "10px 12px",
                    minWidth: "50px",
                    textAlign: "center",
                    flexShrink: 0
                  }}>
                    {card.emoji}
                  </div>
                  
                  {/* Text block */}
                  <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                    <h4 style={{ fontSize: "0.97rem", fontWeight: 650, color: "#ffffff", margin: 0 }}>
                      {card.title}
                    </h4>
                    <p style={{ fontSize: "0.78rem", opacity: 0.45, margin: 0 }}>
                      {card.subtitle}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Modal Popup */}
      <AnimatePresence>
        {activeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setActiveModal(null)}
            className="p-[28px] md:p-[24px]"
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.72)",
              backdropFilter: "blur(7px)",
              zIndex: 1000,
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                background: "#0d1117",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "18px",
                padding: "40px 44px",
                paddingRight: "6px",
                maxWidth: activeModal === "PRD" ? "680px" : activeModal === "Architecture Flow" ? "720px" : activeModal === "Team Diamonds" ? "600px" : "620px",
                width: "100%",
                position: "relative",
                maxHeight: activeModal === "Architecture Flow" ? "85vh" : activeModal === "Team Diamonds" ? "80vh" : "78vh",
                overflowY: "auto",
                boxSizing: "border-box",
                scrollbarWidth: "thin",
                scrollbarColor: "rgba(0,212,255,0.3) transparent"
              }}
            >
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "28px"
              }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  <h3 style={{
                    fontSize: "1.4rem",
                    fontWeight: 700,
                    margin: 0,
                    background: "linear-gradient(90deg, #00d4ff, #9b59b6)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    display: "flex",
                    alignItems: "center",
                    gap: "10px"
                  }}>
                    <span style={{ WebkitTextFillColor: "initial", WebkitBackgroundClip: "initial", background: "none" }}>
                      {aboutCards.find(c => c.title === activeModal)?.emoji}
                    </span>
                    <span>{activeModal}</span>
                  </h3>
                  <p style={{ margin: 0, fontSize: "0.85rem", opacity: 0.5, letterSpacing: "1px" }}>
                    {aboutCards.find(c => c.title === activeModal)?.subtitle}
                  </p>
                </div>
                <button
                  onClick={() => setActiveModal(null)}
                  style={{
                    position: "absolute",
                    top: "18px",
                    right: "20px",
                    fontSize: "1.1rem",
                    opacity: 0.5,
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "white"
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
                  onMouseLeave={(e) => e.currentTarget.style.opacity = 0.5}
                >
                  ✕
                </button>
              </div>

              <div style={{ textAlign: "left", lineHeight: 1.85, fontSize: "0.94rem", opacity: 0.82 }}>
                {activeModal === "Objective" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

                    {/* Intro paragraphs */}
                    <p style={{ margin: 0 }}>
                      The Memory Control System (MCS) was built to make one of the most abstract 
                      and overlooked concepts in Operating Systems — the <strong>Absolute Loader</strong> — 
                      actually <em>visible</em> and <em>understandable</em>.
                    </p>

                    <p style={{ margin: 0 }}>
                      Most students read about how early OS loaders worked in textbooks, but never 
                      get to see it happen in real time. MCS bridges that gap.
                    </p>

                    {/* What it sets out to do */}
                    <div>
                      <p style={{ margin: "0 0 12px 0", fontWeight: 600, opacity: 1, color: "#fff" }}>
                        What it sets out to do:
                      </p>
                      <ul style={{
                        margin: 0,
                        paddingLeft: "20px",
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px",
                      }}>
                        <li>Simulate how an Absolute Loader reads object code and loads instructions 
                            into fixed memory addresses — exactly as early operating systems did</li>
                        <li>Visualize memory allocation in real time, showing which addresses are 
                            loaded, active, or empty</li>
                        <li>Bridge a native <strong>C++ simulation engine</strong> (for accuracy and 
                            low-level control) with a modern <strong>React web interface</strong> 
                            (for accessibility and interactivity)</li>
                        <li>Give users the ability to load custom programs or use samples, then watch 
                            execution unfold step by step with live stats</li>
                        <li>Serve as an <strong>educational tool</strong> for OS internals — useful for 
                            anyone studying systems programming, compiler design, or OS architecture</li>
                      </ul>
                    </div>

                    {/* Core problem block */}
                    <div style={{
                      background: "rgba(0, 212, 255, 0.06)",
                      border: "1px solid rgba(0, 212, 255, 0.2)",
                      borderRadius: "10px",
                      padding: "18px 22px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "10px",
                    }}>
                      <p style={{ margin: 0, fontWeight: 600, opacity: 1, color: "#fff" }}>
                        The core problem it solves:
                      </p>
                      <p style={{
                        margin: 0,
                        fontStyle: "italic",
                        opacity: 0.9,
                        fontSize: "0.97rem",
                        lineHeight: 1.7,
                      }}>
                        "How do instructions actually get from a compiled object file into memory 
                        before the CPU executes them?"
                      </p>
                      <p style={{ margin: 0 }}>
                        MCS answers that question visually, interactively, and in real time — 
                        not just theoretically.
                      </p>
                    </div>

                  </div>
                )}
                {activeModal === "PRD" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "28px", paddingRight: "30px" }}>

                    {/* Overview */}
                    <div>
                      <h4 style={{ margin: "0 0 10px 0", fontSize: "0.85rem", letterSpacing: "2px", textTransform: "uppercase", opacity: 0.5 }}>
                        01 — Overview
                      </h4>
                      <p style={{ margin: 0 }}>
                        The <strong>Memory Control System (MCS)</strong> is an interactive web-based 
                        visualization platform that demonstrates how the <strong>Absolute Loader 
                        algorithm</strong> works in early operating systems — bridging a native 
                        <strong> C++ simulation engine</strong> with a modern <strong>React-based UI</strong>.
                      </p>
                    </div>

                    {/* Objectives */}
                    <div>
                      <h4 style={{ margin: "0 0 10px 0", fontSize: "0.85rem", letterSpacing: "2px", textTransform: "uppercase", opacity: 0.5 }}>
                        02 — Objectives
                      </h4>
                      <ul style={{ margin: 0, paddingLeft: "20px", display: "flex", flexDirection: "column", gap: "8px" }}>
                        <li>Visualize how object code is loaded into memory</li>
                        <li>Simulate execution step-by-step</li>
                        <li>Provide real-time memory mapping</li>
                        <li>Show execution logs and statistics</li>
                        <li>Make low-level OS concepts visually intuitive</li>
                      </ul>
                    </div>

                    {/* Target Users */}
                    <div>
                      <h4 style={{ margin: "0 0 10px 0", fontSize: "0.85rem", letterSpacing: "2px", textTransform: "uppercase", opacity: 0.5 }}>
                        03 — Target Users
                      </h4>
                      <ul style={{ margin: 0, paddingLeft: "20px", display: "flex", flexDirection: "column", gap: "8px" }}>
                        <li>CS students studying OS / Systems Programming</li>
                        <li>Developers learning low-level concepts</li>
                        <li>Hackathon / demo projects</li>
                        <li>Educators teaching OS internals</li>
                      </ul>
                    </div>

                    {/* Tech Stack */}
                    <div>
                      <h4 style={{ margin: "0 0 12px 0", fontSize: "0.85rem", letterSpacing: "2px", textTransform: "uppercase", opacity: 0.5 }}>
                        04 — Tech Stack
                      </h4>
                      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>

                        {/* Frontend */}
                        <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: "10px", padding: "14px 18px" }}>
                          <p style={{ margin: "0 0 8px 0", fontWeight: 600, fontSize: "0.88rem", color: "#00d4ff" }}>Frontend</p>
                          <p style={{ margin: 0, opacity: 0.75, fontSize: "0.88rem" }}>
                            React.js · Tailwind CSS · Framer Motion · Three.js
                          </p>
                        </div>

                        {/* Core Logic */}
                        <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: "10px", padding: "14px 18px" }}>
                          <p style={{ margin: "0 0 8px 0", fontWeight: 600, fontSize: "0.88rem", color: "#9b59b6" }}>Core Logic</p>
                          <p style={{ margin: 0, opacity: 0.75, fontSize: "0.88rem" }}>
                            C++ Simulation Engine · Absolute Loader · Memory Allocator
                          </p>
                        </div>

                        {/* Integration */}
                        <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: "10px", padding: "14px 18px" }}>
                          <p style={{ margin: "0 0 8px 0", fontWeight: 600, fontSize: "0.88rem", color: "#00ffaa" }}>Integration</p>
                          <p style={{ margin: 0, opacity: 0.75, fontSize: "0.88rem" }}>
                            WASM / Node.js Bridge / API Layer
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Data Flow */}
                    <div>
                      <h4 style={{ margin: "0 0 12px 0", fontSize: "0.85rem", letterSpacing: "2px", textTransform: "uppercase", opacity: 0.5 }}>
                        05 — Data Flow
                      </h4>
                      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                        {[
                          "① User inputs object code",
                          "② Parser extracts H / T / E records",
                          "③ Memory is allocated at fixed addresses",
                          "④ Instructions loaded into memory grid",
                          "⑤ Execution engine runs instructions",
                          "⑥ Logs + stats update in real-time",
                        ].map((step, i) => (
                          <div key={i} style={{
                            display: "flex", alignItems: "center", gap: "12px",
                            background: "rgba(0,212,255,0.04)",
                            border: "1px solid rgba(0,212,255,0.1)",
                            borderRadius: "8px", padding: "10px 16px",
                            fontSize: "0.88rem", opacity: 0.85,
                          }}>
                            {step}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Core Features */}
                    <div>
                      <h4 style={{ margin: "0 0 10px 0", fontSize: "0.85rem", letterSpacing: "2px", textTransform: "uppercase", opacity: 0.5 }}>
                        06 — Core Features
                      </h4>
                      <ul style={{ margin: 0, paddingLeft: "20px", display: "flex", flexDirection: "column", gap: "8px" }}>
                        <li>Object code input with Load / Sample / Reset controls</li>
                        <li>Grid-based memory visualization (Empty / Loaded / Active states)</li>
                        <li>Step-by-step execution log (Start → End flow)</li>
                        <li>Statistics panel — Memory Used, Start Addr, End Addr, Utilization %</li>
                        <li>How It Works section — parsing, loading, execution explained visually</li>
                      </ul>
                    </div>

                    {/* Future Enhancements */}
                    <div>
                      <h4 style={{ margin: "0 0 10px 0", fontSize: "0.85rem", letterSpacing: "2px", textTransform: "uppercase", opacity: 0.5 }}>
                        07 — Future Enhancements
                      </h4>
                      <ul style={{ margin: 0, paddingLeft: "20px", display: "flex", flexDirection: "column", gap: "8px" }}>
                        <li>Step-by-step play / pause execution controls</li>
                        <li>Instruction highlighting in memory grid</li>
                        <li>Support for multiple loader algorithms</li>
                        <li>Export execution logs</li>
                        <li>Interactive debugging mode</li>
                      </ul>
                    </div>

                    {/* Key Insight callout */}
                    <div style={{
                      background: "rgba(155,89,182,0.08)",
                      border: "1px solid rgba(155,89,182,0.25)",
                      borderRadius: "10px", padding: "18px 22px",
                      display: "flex", flexDirection: "column", gap: "8px",
                    }}>
                      <p style={{ margin: 0, fontWeight: 700, fontSize: "0.88rem", color: "#9b59b6", letterSpacing: "1px" }}>
                        💡 KEY INSIGHT
                      </p>
                      <p style={{ margin: 0, lineHeight: 1.75 }}>
                        MCS is <strong>not just a UI project</strong> — it is a visual abstraction 
                        of real low-level OS behavior, powered by a C++ engine and rendered through 
                        a modern React frontend.
                      </p>
                    </div>

                  </div>
                )}
                {activeModal === "Architecture Flow" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>

                    {/* Subtext */}
                    <p style={{ margin: 0, lineHeight: 1.8 }}>
                      The Memory Control System follows a modular architecture that connects a 
                      <strong> C++ simulation engine</strong> with a <strong>React-based frontend</strong>. 
                      It visually demonstrates how object code is parsed, loaded into memory, and 
                      executed step-by-step.
                    </p>

                    {/* Architecture Diagram Image */}
                    <div style={{
                      width: "100%",
                      borderRadius: "14px",
                      overflow: "hidden",
                      border: "1px solid rgba(255,255,255,0.08)",
                    }}>
                      <img
                        src="/arch-diagram.png"
                        alt="MCS Architecture Diagram"
                        style={{ width: "100%", display: "block", borderRadius: "14px" }}
                      />
                    </div>

                    {/* Three Stage Flow */}
                    <div>
                      <h4 style={{ margin: "0 0 14px 0", fontSize: "0.85rem", letterSpacing: "2px", textTransform: "uppercase", opacity: 0.5 }}>System Flow — 3 Stages</h4>
                      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>

                        {/* Stage 1 */}
                        <div style={{
                          background: "rgba(0,212,255,0.05)",
                          border: "1px solid rgba(0,212,255,0.15)",
                          borderRadius: "12px", padding: "16px 20px",
                        }}>
                          <p style={{ margin: "0 0 8px 0", fontWeight: 700, color: "#00d4ff", fontSize: "0.9rem" }}>① Input & Frontend</p>
                          <p style={{ margin: 0, opacity: 0.8, lineHeight: 1.75, fontSize: "0.88rem" }}>
                            User interacts with the UI and provides object code input.
                            React manages state and controls the entire data flow.
                          </p>
                        </div>

                        {/* Stage 2 */}
                        <div style={{
                          background: "rgba(155,89,182,0.06)",
                          border: "1px solid rgba(155,89,182,0.2)",
                          borderRadius: "12px", padding: "16px 20px",
                        }}>
                          <p style={{ margin: "0 0 10px 0", fontWeight: 700, color: "#9b59b6", fontSize: "0.9rem" }}>② Core Processing Engines</p>
                          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                            {[
                              { label: "Parser Engine",    desc: "Converts object code into structured H / T / E records" },
                              { label: "Memory Engine",    desc: "Builds and updates memory representation" },
                              { label: "Execution Engine", desc: "Simulates execution and generates logs" },
                            ].map((item, i) => (
                              <div key={i} style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "0.88rem" }}>
                                <span style={{ color: "#9b59b6", fontWeight: 600, minWidth: "130px", opacity: 0.9 }}>{item.label}</span>
                                <span style={{ opacity: 0.7 }}>→ {item.desc}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Stage 3 */}
                        <div style={{
                          background: "rgba(0,255,170,0.04)",
                          border: "1px solid rgba(0,255,170,0.15)",
                          borderRadius: "12px", padding: "16px 20px",
                        }}>
                          <p style={{ margin: "0 0 10px 0", fontWeight: 700, color: "#00ffaa", fontSize: "0.9rem" }}>③ Visualization Layer</p>
                          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                            {["Memory Grid", "Execution Logs", "Statistics"].map((item, i) => (
                              <span key={i} style={{
                                background: "rgba(0,255,170,0.08)",
                                border: "1px solid rgba(0,255,170,0.2)",
                                borderRadius: "6px", padding: "5px 12px",
                                fontSize: "0.82rem", color: "#00ffaa", opacity: 0.85,
                              }}>{item}</span>
                            ))}
                          </div>
                        </div>

                      </div>
                    </div>

                    {/* ASCII Flow Diagram */}
                    <div>
                      <h4 style={{ margin: "0 0 12px 0", fontSize: "0.85rem", letterSpacing: "2px", textTransform: "uppercase", opacity: 0.5 }}>Data Flow Diagram</h4>
                      <pre style={{
                        background: "rgba(255,255,255,0.03)",
                        border: "1px solid rgba(255,255,255,0.07)",
                        borderRadius: "12px",
                        padding: "20px",
                        fontSize: "0.72rem",
                        lineHeight: 1.7,
                        overflowX: "auto",
                        color: "rgba(255,255,255,0.7)",
                        fontFamily: "'Courier New', monospace",
                        margin: 0,
                      }}>
{`          ┌───────────────────────────┐
          │        User (UI)          │
          │   (Input + Interaction)   │
          └────────────┬──────────────┘
                       │
                       ▼
          ┌───────────────────────────┐
          │      React Frontend       │
          │   (Components + State)    │
          └────────────┬──────────────┘
                       │
       ┌───────────────┼───────────────┐
       ▼               ▼               ▼
┌────────────┐  ┌────────────┐  ┌────────────┐
│   Parser   │  │   Memory   │  │ Execution  │
│   Engine   │  │   Engine   │  │   Engine   │
└─────┬──────┘  └─────┬──────┘  └─────┬──────┘
      │               │               │
      ▼               ▼               ▼
┌────────────┐  ┌────────────┐  ┌────────────┐
│ H/T/E Rec. │  │ Mem State  │  │ Exec Logs  │
│  (Parsed)  │  │ (Grid Data)│  │  + Stats   │
└─────┬──────┘  └─────┬──────┘  └─────┬──────┘
      │               │               │
      └───────────────┼───────────────┘
                      ▼
          ┌───────────────────────────┐
          │      UI Rendering Layer   │
          │  Memory Grid + Logs + Stats│
          └───────────────────────────┘`}
                      </pre>
                    </div>

                    {/* Key Idea Pills */}
                    <div>
                      <h4 style={{ margin: "0 0 12px 0", fontSize: "0.85rem", letterSpacing: "2px", textTransform: "uppercase", opacity: 0.5 }}>Key Idea</h4>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                        {[
                          { label: "C++",     desc: "Handles all core logic",         color: "#00d4ff" },
                          { label: "React",   desc: "Handles visualization",          color: "#9b59b6" },
                          { label: "Engines", desc: "Handle parallel processing",     color: "#00ffaa" },
                          { label: "UI",      desc: "Shows everything in real-time",  color: "#f39c12" },
                        ].map((item, i) => (
                          <div key={i} style={{
                            background: "rgba(255,255,255,0.03)",
                            border: `1px solid ${item.color}30`,
                            borderRadius: "10px", padding: "12px 16px",
                          }}>
                            <p style={{ margin: "0 0 4px 0", fontWeight: 700, color: item.color, fontSize: "0.88rem" }}>{item.label}</p>
                            <p style={{ margin: 0, opacity: 0.65, fontSize: "0.8rem" }}>{item.desc}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                )}
                {activeModal === "Team Diamonds" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>

                    {/* Subtitle */}
                    <p style={{ margin: 0, opacity: 0.65, lineHeight: 1.8, fontSize: "0.92rem" }}>
                      The people who built, designed, and debugged MCS from scratch. 💎
                    </p>

                    {/* Team Members */}
                    {[
                      {
                        name: "Harsh Swaroop",
                        initials: "HS",
                        roles: ["Coder", "Architecture"],
                        color: "#00d4ff",
                        desc: "Core development, system architecture, and frontend implementation.",
                      },
                      {
                        name: "Nishita Sinha",
                        initials: "NS",
                        roles: ["Architecture", "Analysis"],
                        color: "#9b59b6",
                        desc: "System design, flow analysis, and architectural decision-making.",
                      },
                      {
                        name: "Rijul Rawal",
                        initials: "RR",
                        roles: ["C++ Engine", "Node.js Bridge"],
                        color: "#00ffaa",
                        desc: "C++ simulation logic and Node.js integration layer.",
                      },
                    ].map((member, i) => (
                      <div key={i} style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "18px",
                        background: "rgba(255,255,255,0.03)",
                        border: `1px solid ${member.color}25`,
                        borderRadius: "14px",
                        padding: "20px 22px",
                      }}>

                        {/* Avatar */}
                        <div style={{
                          width: "48px",
                          height: "48px",
                          borderRadius: "50%",
                          background: `${member.color}18`,
                          border: `2px solid ${member.color}50`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "0.85rem",
                          fontWeight: 700,
                          color: member.color,
                          flexShrink: 0,
                          letterSpacing: "1px",
                        }}>
                          {member.initials}
                        </div>

                        {/* Info */}
                        <div style={{ display: "flex", flexDirection: "column", gap: "8px", flex: 1 }}>

                          {/* Name */}
                          <p style={{ margin: 0, fontWeight: 700, fontSize: "1rem", color: "#fff" }}>
                            {member.name}
                          </p>

                          {/* Role Pills */}
                          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                            {member.roles.map((role, j) => (
                              <span key={j} style={{
                                background: `${member.color}12`,
                                border: `1px solid ${member.color}35`,
                                borderRadius: "6px",
                                padding: "3px 10px",
                                fontSize: "0.75rem",
                                color: member.color,
                                fontWeight: 500,
                                letterSpacing: "0.5px",
                              }}>
                                {role}
                              </span>
                            ))}
                          </div>

                          {/* Description */}
                          <p style={{ margin: 0, opacity: 0.6, fontSize: "0.85rem", lineHeight: 1.7 }}>
                            {member.desc}
                          </p>

                        </div>
                      </div>
                    ))}



                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>


    </div>
  )
}
