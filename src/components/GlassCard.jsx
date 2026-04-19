import { motion } from 'framer-motion'

export default function GlassCard({ children, className = '', glow = 'blue', animate = true, ...props }) {
  const glowColors = {
    blue: 'rgba(0, 212, 255, 0.12)',
    purple: 'rgba(168, 85, 247, 0.12)',
    cyan: 'rgba(34, 211, 238, 0.12)',
  }

  const borderColors = {
    blue: 'rgba(0, 212, 255, 0.15)',
    purple: 'rgba(168, 85, 247, 0.15)',
    cyan: 'rgba(34, 211, 238, 0.15)',
  }

  const Wrapper = animate ? motion.div : 'div'

  const animationProps = animate
    ? {
        initial: { opacity: 0, y: 30 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.2 },
        transition: { duration: 0.6, ease: 'easeOut' },
        whileHover: {
          y: -4,
          boxShadow: `0 0 30px ${glowColors[glow]}, 0 20px 60px rgba(0,0,0,0.3)`,
        },
      }
    : {}

  return (
    <Wrapper
      className={`relative rounded-2xl p-6 ${className}`}
      style={{
        background: 'rgba(17, 24, 39, 0.55)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: `1px solid rgba(255, 255, 255, 0.08)`,
        boxShadow: `0 0 20px ${glowColors[glow]}, 0 8px 32px rgba(0,0,0,0.2)`,
        transition: 'all 0.3s ease',
      }}
      {...animationProps}
      {...props}
    >
      {/* Top accent line */}
      <div
        className="absolute top-0 left-6 right-6 h-px"
        style={{
          background: `linear-gradient(90deg, transparent, ${borderColors[glow]}, transparent)`,
        }}
      />
      {children}
    </Wrapper>
  )
}
