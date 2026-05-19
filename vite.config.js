// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Allow large 3D model imports without warnings
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          three:  ['three'],
          r3f:    ['@react-three/fiber', '@react-three/drei'],
          zustand:['zustand'],
        },
      },
    },
    chunkSizeWarningLimit: 2000,
  },
  optimizeDeps: {
    include: ['three', '@react-three/fiber', '@react-three/drei'],
  },
  // Serve /public/models/*.glb files
  assetsInclude: ['**/*.glb', '**/*.gltf', '**/*.hdr'],
});
