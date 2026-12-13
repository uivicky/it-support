import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(({ isSsrBuild }) => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
      dedupe: ['react', 'react-dom', 'react-router', 'react-router-dom'],
    },
    build: {
      chunkSizeWarningLimit: 650,
      rollupOptions: isSsrBuild
        ? undefined
        : {
            output: {
              manualChunks(id) {
                if (id.includes('node_modules/three')) {
                  return 'three-vendor';
                }
                if (id.includes('node_modules/lucide-react')) {
                  return 'icons-vendor';
                }
                if (
                  id.includes('node_modules/react-dom') ||
                  id.includes('node_modules/react-router') ||
                  id.includes('node_modules/react/')
                ) {
                  return 'react-vendor';
                }
                if (
                  id.includes('/src/data/issuesPart1') ||
                  id.includes('/src/data/issuesPart2') ||
                  id.includes('/src/data/issuesPart3')
                ) {
                  return 'kb-runbooks-a';
                }
                if (
                  id.includes('/src/data/issuesPart4') ||
                  id.includes('/src/data/issuesPart5') ||
                  id.includes('/src/data/issuesPart6')
                ) {
                  return 'kb-runbooks-b';
                }
                if (
                  id.includes('/src/data/beginnerLessonsData') ||
                  id.includes('/src/data/learningLabData') ||
                  id.includes('/src/data/simulatorData') ||
                  id.includes('/src/data/quizzesData')
                ) {
                  return 'learning-content';
                }
                return undefined;
              },
            },
          },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
