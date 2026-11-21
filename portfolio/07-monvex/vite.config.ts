import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { host: true, port: 5179 },
  preview: { port: 4179 },
  build: {
    target: 'es2022',
    rolldownOptions: {
      output: {
        // Long-lived vendor chunks, so a copy change does not re-download the libraries.
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 3 },
            { name: 'motion', test: /node_modules[\\/](gsap|framer-motion|motion-dom|motion-utils)[\\/]/, priority: 2 },
            // the chart library is only needed by the dashboard and the analytics preview
            { name: 'charts', test: /node_modules[\\/](recharts|d3-[a-z-]+|victory-vendor|internmap|decimal\.js-light|es-toolkit|eventemitter3|immer|redux|redux-thunk|reselect|react-redux|@reduxjs|use-sync-external-store|tiny-invariant|clsx)[\\/]/, priority: 1 },
          ],
        },
      },
    },
  },
});
