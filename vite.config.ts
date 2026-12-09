import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import submissions from './api/submissions.js';

export default defineConfig(({ mode }) => ({
  plugins: [react(), {
    name: 'submissions-api',
    configureServer(server) {
      process.env.DATABASE_URL ||= loadEnv(mode, process.cwd(), '').DATABASE_URL;
      server.middlewares.use('/api/submissions', submissions);
    },
  }],
  server: {
    allowedHosts: ['sb-53t3s0tcyqwq.vercel.run', 'sb-7hs31k3erool.vercel.run']
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true
  }
}));
