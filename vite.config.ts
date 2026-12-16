import { readFileSync } from 'node:fs';
import preact from '@preact/preset-vite';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// Publié sous https://gharel.github.io/quintet/ : même chemin pour le build et son aperçu (tests e2e).
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/quintet/' : '/',
  define: { __VERSION_QUINTET__: JSON.stringify((JSON.parse(readFileSync('package.json', 'utf8')) as { version: string }).version) },
  plugins: [
    preact(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      pwaAssets: { config: true, overrideManifestIcons: true, injectThemeColor: false },
      manifest: {
        name: 'Quintet',
        short_name: 'Quintet',
        description: 'L’essentiel d’un livre en quelques minutes : un schéma par idée, à lire et à réviser.',
        lang: 'fr',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#ffffff',
        shortcuts: [
          { name: 'Livres', url: './#livres' },
          { name: 'Réviser', url: './#reviser' },
          { name: 'Carnet', url: './#carnet' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        globIgnores: ['**/*vietnamese*', '**/*cyrillic*', '**/*greek*'],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
      },
    }),
  ],
}));
