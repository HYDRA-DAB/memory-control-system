import { motion } from 'framer-motion'

export default function ExecutionTracker({ memoryMap, isLoading, executionLog }) {
  const addresses = memoryMap ? Object.keys(memoryMap).sort() : []
  const totalLoaded = addresses.length
  const startAddr = totalLoaded > 0 ? addresses[0] : '—'
  const endAddr = totalLoaded > 0 ? addresses[addresses.length - 1] : '—'
  const progress = isLoading ? 0 : totalLoaded > 0 ? 100 : 0
  const recentSteps = (executionLog || []).slice(-8)

  return (
    <div
      className="rounded-[20px] p-[24px] md:p-[32px] min-h-[260px] md:min-h-[300px] w-full h-full flex flex-col"
      style={{
        background: 'rgba(17, 24, 39, 0.45)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'rgba(0,212,255,0.1)' }}>
          <svg className="w-4 h-4" style={{ color: '#00D4FF' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <div>
          <h3 className="text-sm font-semibold" style={{ color: '#F1F5F9' }}>Execution Log</h3>
          <p className="text-[11px]" style={{ color: '#4A5568' }}>
            {totalLoaded > 0 ? `${totalLoaded} instructions` : 'Awaiting input'}
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="relative h-1.5 rounded-full overflow-hidden mb-5" style={{ background: 'rgba(255,255,255,0.04)' }}>
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          style={{
            background: 'linear-gradient(90deg, #00D4FF, #A855F7)',
            boxShadow: progress > 0 ? '0 0 10px rgba(0, 212, 255, 0.3)' : 'none',
          }}
        />
      </div>

      {/* Address Range */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        {[
          { label: 'Start', value: startAddr, color: '#22D3EE' },
          { label: 'End', value: endAddr, color: '#A855F7' },
        ].map((item) => (
          <div key={item.label} className="text-center p-2.5 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)' }}>
            <div className="text-sm font-mono font-bold" style={{ color: item.color }}>{item.value}</div>
            <div className="text-[9px] uppercase tracking-widest mt-0.5" style={{ color: '#4A5568' }}>{item.label}</div>
          </div>
        ))}
      </div>

      {/* Log Entries */}
      <div className="flex-1 space-y-1.5 overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
        {recentSteps.length > 0 ? (
          recentSteps.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-[11px] font-mono"
              style={{ background: 'rgba(255,255,255,0.015)' }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{
                  background: step.type === 'header' ? '#22D3EE' :
                    step.type === 'text' ? '#00D4FF' :
                    step.type === 'success' ? '#34D399' : '#A855F7'
                }}
              />
              <span style={{ color: '#94A3B8' }}>{step.message}</span>
            </motion.div>
          ))
        ) : (
          <div className="text-[11px] text-center py-8" style={{ color: '#4A5568' }}>
            Load a program to see execution log
          </div>
        )}
      </div>
    </div>
  )
}
