import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({
      plugins: [['babel-plugin-styled-components', {
        ssr: true,
        displayName: false,
        minify: true,
        pure: true,
      }]],
    }),
  ],
  ssr: {
    noExternal: ['styled-components'],
    resolve: {
      externalConditions: ['node', 'module-sync'],
    },
  },
  server: {
    host: '0.0.0.0',
    allowedHosts: true,
  },
})
