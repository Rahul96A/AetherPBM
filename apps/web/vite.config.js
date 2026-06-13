import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
// https://vitejs.dev/config/
export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
            '@aether/shared': path.resolve(__dirname, '../../packages/shared/src'),
            '@aether/ui': path.resolve(__dirname, '../../packages/ui/src'),
        },
    },
    server: {
        port: 5173,
        host: true,
        proxy: {
            '/api': {
                target: 'http://localhost:4000',
                changeOrigin: true,
            },
        },
    },
    build: {
        target: 'esnext',
        sourcemap: true,
        rollupOptions: {
            output: {
                manualChunks: {
                    'vendor-mui': ['@mui/material', '@mui/icons-material'],
                    'vendor-charts': ['recharts', 'd3'],
                    'vendor-data': ['@tanstack/react-query', '@reduxjs/toolkit'],
                },
            },
        },
    },
});
