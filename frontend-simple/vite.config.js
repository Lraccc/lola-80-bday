import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Fixed and distinct from frontend/'s default (5173) so running both dev
  // servers at once doesn't leave one of them on a port the backend's
  // FRONTEND_ORIGIN doesn't know about.
  server: { port: 5174, strictPort: true },
  preview: { port: 5174, strictPort: true },
});
