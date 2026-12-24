import { resolve } from 'path';
const pages = ['index.html', 'services/msp-marketing/index.html', 'services/cybersecurity-marketing/index.html', 'services/web-design-gold-coast/index.html', 'services/seo-aeo-geo/index.html', 'resources/index.html', 'resources/why-msp-websites-sound-the-same/index.html', 'resources/aeo-seo-checklist-2027/index.html'];
export default { base: './', build: { outDir: 'dist', assetsInlineLimit: 0, chunkSizeWarningLimit: 900, rollupOptions: { input: Object.fromEntries(pages.map((p, i) => [`p${i}`, resolve(__dirname, p)])) } } };
