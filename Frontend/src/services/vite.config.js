import { defineConfig } from 'vite';

export default defineConfig({
    resolve: {
        alias: {
            '@assets': '/src/assets',
            '@components': '/src/components',
            '@pages': '/src/pages',
            '@contexts': '/src/contexts',
            '@hooks': '/src/hooks',
            '@services': '/src/services',
            '@utils': '/src/utils',
        },
    },
    server: {
        hmr: true, // Enable Hot Module Replacement
    },
    define: {
        'process.env': {},  // Polyfill process.env for the browser
        'global': 'window',  // Set global to window to avoid errors
    },
});
