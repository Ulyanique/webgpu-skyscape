import { defineConfig } from 'vite'

export default defineConfig({
  // Relative, so that the build works wherever it is served: under /webgpu-skyscape/ on GitHub
  // Pages, or at the root. The assets are loaded relative to the page (import.meta.env.BASE_URL).
  base: './',
  // Bind on all interfaces and allow proxied hosts so the dev/preview server works in remote and
  // containerized environments (the default localhost-only bind is unreachable from outside).
  server: {
    host: true,
    allowedHosts: true
  },
  preview: {
    host: true,
    allowedHosts: true
  }
})
