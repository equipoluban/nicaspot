import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: "./",
  
  server: {
    open: true,
    historyApiFallback: true,
    proxy: {
      '/api': 'http://127.0.0.1:5000',
    }
  },
  
  build: {
    assetsDir: 'assets',
    manifest: true,
    
    // Minify with esbuild (default, very fast) — no extra deps needed
    minify: 'esbuild',
    
    // Generate source maps only in development
    sourcemap: false,
    
    // Chunk size warning threshold (2MB before warnings)
    chunkSizeWarningLimit: 2000
  }
});