import { useState, useEffect, useRef, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const TOTAL_CELLS = 256
const CELLS_PER_ROW = 16

export default function MemoryGrid({ memoryMap, isLoading }) {
  const [hoveredCell, setHoveredCell] = useState(null)
  const [animatedCells, setAnimatedCells] = useState(new Set())
  const [activeCell, setActiveCell] = useState(null)

  const loadedAddresses = useMemo(() => {
    if (!memoryMap) return new Set()
    return new Set(Object.keys(memoryMap))
  }, [memoryMap])

  // Animate cells sequentially when memoryMap changes
  useEffect(() => {
    if (!memoryMap || Object.keys(memoryMap).length === 0) {
      setAnimatedCells(new Set())
      setActiveCell(null)
      return
    }

    const addresses = Object.keys(memoryMap).sort()
    let i = 0
    setAnimatedCells(new Set())

    const interval = setInterval(() => {
      if (i < addresses.length) {
        setAnimatedCells(prev => new Set([...prev, addresses[i]]))
        setActiveCell(addresses[i])
        i++
      } else {
        setActiveCell(null)
        clearInterval(interval)
      }
    }, 30)

    return () => clearInterval(interval)
  }, [memoryMap])

  const cells = useMemo(() => {
    const result = []
    const startAddr = memoryMap ? Math.min(...Object.keys(memoryMap).map(Number)) : 0x1000
    const baseAddr = Math.floor(startAddr / TOTAL_CELLS) * TOTAL_CELLS

    for (let i = 0; i < TOTAL_CELLS; i++) {
      const addr = baseAddr + i
      const addrHex = addr.toString(16).toUpperCase().padStart(4, '0')
      const value = memoryMap?.[addr] || memoryMap?.[addrHex] || memoryMap?.[`0x${addrHex}`] || null
      const isLoaded = loadedAddresses.has(String(addr)) || loadedAddresses.has(addrHex) || loadedAddresses.has(`0x${addrHex}`)
      const isAnimated = animatedCells.has(String(addr)) || animatedCells.has(addrHex) || animatedCells.has(`0x${addrHex}`)
      const isActive = activeCell === String(addr) || activeCell === addrHex || activeCell === `0x${addrHex}`

      result.push({ index: i, addr, addrHex, value, isLoaded, isAnimated, isActive })
    }
    return result
  }, [memoryMap, loadedAddresses, animatedCells, activeCell])

  const hasData = memoryMap && Object.keys(memoryMap).length > 0

  return (
    <div className="w-full h-full flex flex-col gap-4 md:gap-6 items-start">
      <div className="mb-12 md:mb-16 mt-2 md:mt-4 text-center md:text-left drop-shadow-[0_0_20px_rgba(168,85,247,0.25)] w-full">
        <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
          Memory Visualization
        </h2>
        <p className="text-gray-400 text-sm md:text-base mt-2">
          {hasData ? `${Object.keys(memoryMap).length} cells loaded` : 'Real-time memory mapping'}
        </p>
      </div>

      <div className="w-full flex-1 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 md:p-10 lg:p-12 shadow-[0_0_40px_rgba(139,92,246,0.12)] flex flex-col relative overflow-hidden hover:scale-[1.01] transition-all duration-300">
        <div className="max-h-[500px] overflow-auto custom-scrollbar flex-1 relative z-10 w-full pr-2">
          {/* Column Headers */}
        <div className="flex items-center mb-3">
          <div className="w-12" />
          <div className="flex-1 grid gap-0.5" style={{ gridTemplateColumns: `repeat(${CELLS_PER_ROW}, 1fr)` }}>
            {Array.from({ length: CELLS_PER_ROW }, (_, i) => (
              <div key={i} className="text-center text-[9px] font-mono" style={{ color: '#4A5568' }}>
                +{i.toString(16).toUpperCase()}
              </div>
            ))}
          </div>
        </div>

        {/* Grid Rows */}
        <div className="space-y-0.5">
          {Array.from({ length: TOTAL_CELLS / CELLS_PER_ROW }, (_, rowIdx) => {
            const rowStart = rowIdx * CELLS_PER_ROW
            const rowCells = cells.slice(rowStart, rowStart + CELLS_PER_ROW)
            const baseAddrHex = rowCells[0]?.addrHex?.slice(0, -1) + '0'

            return (
              <div key={rowIdx} className="flex items-center gap-0.5">
                <div className="w-12 text-[9px] font-mono text-right pr-2 shrink-0" style={{ color: '#4A5568' }}>
                  {baseAddrHex}
                </div>
                <div className="flex-1 grid gap-0.5" style={{ gridTemplateColumns: `repeat(${CELLS_PER_ROW}, 1fr)` }}>
                  {rowCells.map((cell) => (
                    <div
                      key={cell.index}
                      className="relative aspect-square rounded flex items-center justify-center cursor-pointer transition-all duration-200"
                      style={{
                        background: cell.isActive
                          ? 'rgba(0, 212, 255, 0.45)'
                          : cell.isAnimated && cell.isLoaded
                          ? 'rgba(0, 212, 255, 0.18)'
                          : cell.isLoaded
                          ? 'rgba(0, 212, 255, 0.08)'
                          : 'rgba(255, 255, 255, 0.015)',
                        border: `1px solid ${
                          cell.isActive
                            ? 'rgba(0, 212, 255, 0.5)'
                            : cell.isLoaded
                            ? 'rgba(0, 212, 255, 0.1)'
                            : 'rgba(255, 255, 255, 0.03)'
                        }`,
                        boxShadow: cell.isActive
                          ? '0 0 12px rgba(0, 212, 255, 0.35)'
                          : 'none',
                        animation: cell.isAnimated && cell.isLoaded ? 'cellLoad 0.3s ease-out' : 'none',
                        transform: hoveredCell === cell.index ? 'scale(1.25)' : 'scale(1)',
                        zIndex: hoveredCell === cell.index ? 10 : 1,
                      }}
                      onMouseEnter={() => setHoveredCell(cell.index)}
                      onMouseLeave={() => setHoveredCell(null)}
                    >
                      <span
                        className="text-[7px] md:text-[8px] font-mono"
                        style={{ color: cell.isLoaded ? '#00D4FF' : 'rgba(255,255,255,0.06)' }}
                      >
                        {cell.isLoaded && cell.value ? cell.value.toString(16).toUpperCase().slice(0, 2) : '··'}
                      </span>

                      {/* Tooltip */}
                      <AnimatePresence>
                        {hoveredCell === cell.index && (
                          <motion.div
                            initial={{ opacity: 0, y: 4, scale: 0.9 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 4, scale: 0.9 }}
                            transition={{ duration: 0.12 }}
                            className="absolute -top-12 left-1/2 -translate-x-1/2 z-50 px-3 py-1.5 rounded-lg whitespace-nowrap"
                            style={{
                              background: 'rgba(0, 0, 0, 0.92)',
                              border: '1px solid rgba(0, 212, 255, 0.2)',
                            }}
                          >
                            <div className="text-[9px] font-mono text-center">
                              <span style={{ color: '#64748B' }}>0x{cell.addrHex}</span>
                              <span className="mx-1.5" style={{ color: '#333' }}>|</span>
                              <span style={{ color: '#00D4FF', fontWeight: 600 }}>
                                {cell.isLoaded && cell.value != null
                                  ? `0x${cell.value.toString(16).toUpperCase().padStart(2, '0')}`
                                  : 'Empty'}
                              </span>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
        </div>

        {/* Legend — minimal */}
        <div className="flex items-center justify-center gap-6 mt-5 pt-4 shrink-0" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
          {[
            { label: 'Loaded', bg: 'rgba(0,212,255,0.15)', border: 'rgba(0,212,255,0.25)' },
            { label: 'Active', bg: 'rgba(0,212,255,0.45)', border: 'rgba(0,212,255,0.5)' },
            { label: 'Empty', bg: 'rgba(255,255,255,0.015)', border: 'rgba(255,255,255,0.03)' },
          ].map((l) => (
            <div key={l.label} className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-sm" style={{ background: l.bg, border: `1px solid ${l.border}` }} />
              <span className="text-[10px]" style={{ color: '#64748B' }}>{l.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
