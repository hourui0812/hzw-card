import {defineConfig} from 'vite';
export default defineConfig({build:{rollupOptions:{output:{manualChunks(id){
 if(id.includes('node_modules/three'))return 'summon-engine';
 if(id.includes('catalogue.json'))return 'archive';
 if(id.includes('node_modules/react')||id.includes('node_modules/scheduler'))return 'react-vendor';
}}}}});
