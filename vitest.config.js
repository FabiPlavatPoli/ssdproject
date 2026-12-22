import { defineConfig } from 'vitest/config'

// Emulated functions need a few seconds to start the first time.
export default defineConfig({ test: { testTimeout: 30000, hookTimeout: 30000 } })
