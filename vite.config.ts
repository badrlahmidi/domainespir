import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react()],

    define: {
      // Use import.meta.env for Vite environment variables
      'import.meta.env.VITE_GEMINI_API_KEY': JSON.stringify(
        env.VITE_GEMINI_API_KEY
      ),
    },

    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
        '@/components': path.resolve(__dirname, './components'),
        '@/context': path.resolve(__dirname, './context'),
        '@/hooks': path.resolve(__dirname, './hooks'),
        '@/pages': path.resolve(__dirname, './pages'),
        '@/types': path.resolve(__dirname, './types'),
        '@/utils': path.resolve(__dirname, './utils'),
        '@/providers': path.resolve(__dirname, './providers'),
      },
    },

    build: {
      // Optimize bundle splitting
      rollupOptions: {
        output: {
          manualChunks: {
            // Core React
            'vendor-react': ['react', 'react-dom', 'react-router-dom'],
            // Supabase
            'vendor-supabase': ['@supabase/supabase-js'],
            // Charts
            'vendor-charts': ['recharts'],
            // Maps
            'vendor-maps': [
              '@vis.gl/react-google-maps',
              '@googlemaps/markerclusterer',
            ],
            // Maps (Leaflet/OpenStreetMap - carte des visites)
            'vendor-leaflet': [
              'leaflet',
              'react-leaflet',
              'leaflet.markercluster',
            ],
            // PDF/Export
            'vendor-export': ['jspdf', 'html2canvas', 'exceljs'],
            // Icons
            'vendor-icons': ['lucide-react'],
          },
        },
      },
      chunkSizeWarningLimit: 1000,
      sourcemap: mode === 'development',
    },

    server: {
      port: 5173,
      open: true,
    },

    preview: {
      port: 4173,
    },
  };
});
