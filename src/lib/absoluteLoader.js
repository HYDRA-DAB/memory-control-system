/**
 * Absolute Loader — Client-side simulation
 * Parses SIC/XE format object code and loads instructions into memory.
 * This mirrors the C++ backend logic for offline/instant use.
 */

/**
 * Parse object code text and return a memory map + execution log.
 * @param {string} objectCode - The SIC/XE format object code
 * @returns {{ memoryMap: Object, log: Array, header: Object }}
 */
export function loadProgram(objectCode) {
  const lines = objectCode.trim().split('\n').map(l => l.trim()).filter(Boolean)
  const memoryMap = {}
  const log = []
  let header = null

  for (const line of lines) {
    const parts = line.split('^')
    const recordType = parts[0]

    switch (recordType) {
      case 'H': {
        // Header Record: H^name^startAddr^length
        const name = parts[1] || 'UNKNOWN'
        const startAddr = parseInt(parts[2], 16)
        const length = parseInt(parts[3], 16)
        header = { name, startAddr, length }
        log.push({
          type: 'header',
          message: `Header: ${name} | Start: 0x${startAddr.toString(16).toUpperCase()} | Length: 0x${length.toString(16).toUpperCase()}`
        })
        break
      }

      case 'T': {
        // Text Record: T^startAddr^length^data1^data2^...
        const startAddr = parseInt(parts[1], 16)
        const recordLength = parseInt(parts[2], 16)
        log.push({
          type: 'text',
          message: `Text Record @ 0x${startAddr.toString(16).toUpperCase()} | ${recordLength} bytes`
        })

        // Load each data field as bytes into memory
        let currentAddr = startAddr
        for (let i = 3; i < parts.length; i++) {
          const dataHex = parts[i]
          // Each pair of hex chars = 1 byte
          for (let j = 0; j < dataHex.length; j += 2) {
            const byteHex = dataHex.substring(j, j + 2)
            if (byteHex.length === 2) {
              const value = parseInt(byteHex, 16)
              memoryMap[currentAddr] = value
              currentAddr++
            }
          }
        }

        log.push({
          type: 'info',
          message: `Loaded ${currentAddr - startAddr} bytes (0x${startAddr.toString(16).toUpperCase()} — 0x${(currentAddr - 1).toString(16).toUpperCase()})`
        })
        break
      }

      case 'E': {
        // End Record: E^execAddr
        const execAddr = parts[1] ? parseInt(parts[1], 16) : (header?.startAddr || 0)
        log.push({
          type: 'end',
          message: `End Record | Execution starts at 0x${execAddr.toString(16).toUpperCase()}`
        })
        break
      }

      case 'M': {
        // Modification record — not used in absolute loader
        log.push({
          type: 'warning',
          message: `Modification record skipped (absolute loader — no relocation)`
        })
        break
      }

      default: {
        log.push({
          type: 'warning',
          message: `Unknown record type: ${recordType}`
        })
      }
    }
  }

  log.push({
    type: 'success',
    message: `✓ Loading complete — ${Object.keys(memoryMap).length} memory cells written`
  })

  return { memoryMap, log, header }
}
