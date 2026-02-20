import { defineConfig, externalizeDeps } from 'electron-vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'
import compression from 'vite-plugin-compression'

export default defineConfig({
  main: {
    plugins: [
      externalizeDeps(),
      compression({ algorithm: 'gzip', ext: '.gz' })
    ],
    build: {
      outDir: 'out/main',
      lib: {
        entry: 'src/main/index.ts'
      }
    }
  },
  preload: {
    plugins: [externalizeDeps()],
    build: {
      outDir: 'out/preload',
      lib: {
        entry: 'src/preload/index.ts'
      }
    }
  },
  renderer: {
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src/renderer')
      }
    },
    plugins: [
      react(),
      compression({ algorithm: 'gzip', ext: '.gz' })
    ],
    build: {
      outDir: 'out/renderer'
    }
  }
})
