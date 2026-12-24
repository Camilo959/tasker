import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode, command }) => {
  if (command === 'build' && !loadEnv(mode, import.meta.dirname).VITE_API_URL) {
    throw new Error('Falta la variable de entorno VITE_API_URL (ver .env.example)')
  }

  return {
    plugins: [react()],
  }
})
