import { defineConfig } from 'vite'
// Prism Shift uses a direct browser entry path; no framework plugin is required.
export default defineConfig({
  server: {
    port: 3000,
    open: false
  }
})
