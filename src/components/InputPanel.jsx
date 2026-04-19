import { useState } from 'react'

const SAMPLE_OBJECT_CODE = `H^COPY^001000^00107A
T^001000^1E^141033^482039^001036^281030^301015^482061^3C1003^00102A^0C1039^00102D
T^00101E^15^0C1036^482061^081044^4C0000^454F46^000003^000000
T^001033^1E^382064^4C0000^05^000014^000020^FFFFF0^E00014^E00024^E00030^E0003C
E^001000`

export default function InputPanel({ onLoad, onReset, isLoading }) {
  const [code, setCode] = useState('')

  const handleLoad = () => {
    if (code.trim()) onLoad(code.trim())
  }

  const handleSample = () => setCode(SAMPLE_OBJECT_CODE)

  const handleReset = () => {
    setCode('')
    onReset()
  }

  return (
    <div className="w-full h-full flex flex-col gap-4 md:gap-6 items-start">
      <div className="mb-12 md:mb-16 mt-2 md:mt-4 text-center md:text-left drop-shadow-[0_0_20px_rgba(168,85,247,0.25)] w-full">
        <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
          Object Code Input
        </h2>
        <p className="text-gray-400 text-sm md:text-base mt-2">
          Enter SIC/XE format object code
        </p>
      </div>

      {/* Main Container Wrapper for Glow */}
      <div className="relative w-full flex-1 flex flex-col">
        {/* Subtle Glow Background */}
        <div className="absolute inset-0 blur-3xl opacity-20 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-3xl pointer-events-none" />
        
        {/* Input Box (Main Part) */}
        <div className="relative w-full flex-1 bg-[#0B1220] border border-white/10 rounded-3xl p-8 md:p-10 lg:p-12 shadow-[0_0_40px_rgba(139,92,246,0.12)] backdrop-blur-xl text-left flex flex-col hover:scale-[1.01] transition-all duration-300">
          
          {/* Terminal Header */}
          <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-3">
            <div className="flex items-center gap-2 text-xs text-gray-400 uppercase tracking-widest font-semibold">
              <span className="text-[#00D4FF] animate-pulse">●</span> PROGRAM INPUT
            </div>
            <span className="text-xs text-gray-500 font-mono">
              {code.split('\n').filter(l => l.trim()).length} records
            </span>
          </div>

          {/* Textarea Style */}
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={`H^PROG^001000^00107A\nT^001000^1E^141033^482039...\nE^001000`}
            className="w-full flex-1 bg-transparent outline-none text-sm md:text-base text-gray-300 font-mono leading-relaxed resize-none min-h-[180px] custom-scrollbar"
            spellCheck="false"
          />

          {/* Buttons Bottom Bar */}
          <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/5">
            
            <button
              onClick={handleLoad}
              disabled={!code.trim() || isLoading}
              className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-cyan-500 to-purple-500 text-sm font-medium text-white hover:scale-105 transition-transform duration-300 disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(0,212,255,0.4)]"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4 animate-spin flex-shrink-0" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="31.416" strokeDashoffset="10" strokeLinecap="round" opacity="0.3"/>
                    <path d="M4 12a8 8 0 018-8v8l-8-8z" fill="currentColor" opacity="0.7"/>
                  </svg>
                  Loading...
                </span>
              ) : (
                'Load Program'
              )}
            </button>

            <div className="flex gap-4 md:gap-6 items-center">
              <button
                onClick={handleSample}
                className="text-sm font-medium text-cyan-400 hover:text-white transition-colors duration-200"
              >
                Use Sample
              </button>

              <button
                onClick={handleReset}
                className="text-sm font-medium text-gray-400 hover:text-red-400 transition-colors duration-200"
              >
                Reset
              </button>
            </div>
            
          </div>
        </div>
      </div>
    </div>
  )
}
