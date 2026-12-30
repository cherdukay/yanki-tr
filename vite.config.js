import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { readFileSync } from 'node:fs';
const font = { name: 'font-lisansi', transformIndexHtml: { order: 'post', handler: (h) => h.replace('</head>', `<!--\nGömülü yazı tipi: ${readFileSync('src/OFL.txt', 'utf8')}\n-->\n</head>`) } };
export default defineConfig({ base: './', plugins: [react(), viteSingleFile(), font], build: { assetsInlineLimit: 1e8 } });
