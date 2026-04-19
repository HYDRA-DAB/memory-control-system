import { motion } from 'framer-motion'

export default function StatsPanel({ memoryMap }) {
  const addresses = memoryMap ? Object.keys(memoryMap).map(Number).filter(n => !isNaN(n)).sort((a, b) => a - b) : []
  const totalUsed = addresses.length
  const startAddr = totalUsed > 0 ? `0x${addresses[0].toString(16).toUpperCase().padStart(4, '0')}` : '—'
  const endAddr = totalUsed > 0 ? `0x${addresses[addresses.length - 1].toString(16).toUpperCase().padStart(4, '0')}` : '—'
  const memRange = totalUsed > 0 ? addresses[addresses.length - 1] - addresses[0] + 1 : 0
  const utilization = memRange > 0 ? ((totalUsed / memRange) * 100).toFixed(1) : 0

  const stats = [
    { label: 'Memory Used', value: totalUsed > 0 ? `${totalUsed}` : '—', unit: totalUsed > 0 ? 'bytes' : '', color: '#00D4FF' },
    { label: 'Start Addr', value: startAddr, unit: '', color: '#22D3EE' },
    { label: 'End Addr', value: endAddr, unit: '', color: '#A855F7' },
    { label: 'Utilization', value: totalUsed > 0 ? `${utilization}` : '—', unit: totalUsed > 0 ? '%' : '', color: '#EC4899' },
  ]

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
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'rgba(168,85,247,0.1)' }}>
          <svg className="w-4 h-4" style={{ color: '#A855F7' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <div>
          <h3 className="text-sm font-semibold" style={{ color: '#F1F5F9' }}>Statistics</h3>
          <p className="text-[11px]" style={{ color: '#4A5568' }}>Memory allocation overview</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 flex-1">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08, duration: 0.4 }}
            className="rounded-xl p-4 flex flex-col items-center justify-center text-center"
            style={{ background: 'rgba(255,255,255,0.02)' }}
          >
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-bold font-mono" style={{ color: stat.color }}>
                {stat.value}
              </span>
              {stat.unit && (
                <span className="text-[10px] font-medium" style={{ color: '#4A5568' }}>{stat.unit}</span>
              )}
            </div>
            <span className="text-[9px] uppercase tracking-widest mt-1.5" style={{ color: '#4A5568' }}>
              {stat.label}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
