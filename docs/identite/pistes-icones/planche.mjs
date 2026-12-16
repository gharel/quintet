/* node planche.mjs : écrit les 10 pistes en SVG et la planche PNG. Emprunte Playwright à ../fonte. */
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(new URL('../../../../fonte/package.json', import.meta.url))('@playwright/test');
const V = '#3f7031', ici = n => fileURLToPath(new URL(n, import.meta.url));
const petales = Array.from({ length: 5 }, (_, i) => `<path transform="rotate(${i * 72} 32 33)" d="M32 28C24 23 24 14 32 9C40 14 40 23 32 28Z"/>`).join('');
const P = [
  ['marque-page', 'Livre à marque-page', '<path fill-rule="evenodd" d="M21 12h24a4 4 0 0 1 4 4v32a4 4 0 0 1-4 4H21a6 6 0 0 1-6-6V18a6 6 0 0 1 6-6Zm10 0v20l5.5-4.5L42 32V12Z"/>'],
  ['etincelle', 'Livre ouvert, étincelle', '<path d="M30 53C24 48 17 46 9 46V24c8 0 15 2 21 7ZM34 53c6-5 13-7 21-7V24c-8 0-15 2-21 7Z"/><path d="M32 7c1.2 6 3 7.800 9 9-6 1.200-7.800 3-9 9-1.200-6-3-7.800-9-9 6-1.200 7.800-3 9-9Z"/>'],
  ['etagere', 'Cinq livres, un penché', '<rect x="9" y="16" width="7" height="36" rx="2"/><rect x="18.500" y="22" width="7" height="30" rx="2"/><rect x="28" y="12" width="7" height="40" rx="2"/><rect x="37.500" y="20" width="7" height="32" rx="2"/><rect x="47" y="15.500" width="7" height="36" rx="2" transform="rotate(-9 50.500 52) translate(3 0)"/>'],
  ['page-cornee', 'Page cornée', `<path d="M19 10h17l14 14v26a4 4 0 0 1-4 4H19a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4Z"/><path fill="${V}" d="M35 10v11a4 4 0 0 0 4 4h11v-3H39a1 1 0 0 1-1-1V10Z"/>`],
  ['goutte', 'Goutte à marque-page', `<path d="M32 7C40 18 50 27 50 38a18 18 0 0 1-36 0C14 27 24 18 32 7Z"/><path fill="${V}" d="M26 29h12v19l-6-5-6 5Z"/>`],
  ['ampoule', 'Ampoule posée sur un livre', '<path d="M32 7a15 15 0 0 1 8.500 27.400c-1.600 1.200-2.500 2.600-2.500 4.600H26c0-2-.9-3.400-2.500-4.600A15 15 0 0 1 32 7Z"/><path d="M30.500 56C25 52 18 50.500 10 50.500V43c8 0 15 1.500 20.500 5.500ZM33.500 56C39 52 46 50.500 54 50.500V43c-8 0-15 1.500-20.500 5.500Z"/>'],
  ['petales', 'Cinq pétales, cinq idées', petales],
  ['guillemets', 'Guillemets', '<path d="M27 15h9L23 32l13 17h-9L14 32ZM43 15h9L39 32l13 17h-9L30 32Z"/>'],
  ['pepite', 'Pépite taillée', '<path d="M20 13h10L23 26H9ZM34 13h10l11 13H41ZM32 14.500 37.500 26h-11ZM9.500 29.500H23l6 21ZM26.500 29.500h11L32 51ZM41 29.500h13.500L35 50.500Z"/>'],
  ['pousse', 'Pousse sur un livre', '<path d="M30.500 56C25 51 18 49 9 49V36c9 0 16 2 21.500 7ZM33.500 56C39 51 46 49 55 49V36c-9 0-16 2-21.500 7Z"/><path d="M30.500 39V25C22 25 16 20 15 11c9 0 15 4 17 11 2-5 7-8.500 15-8.500-.5 8-5.500 12.500-13.500 12.500v13Z"/>'],
];
const svg = d => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${V}"/><g fill="#fff">${d}</g></svg>`;
P.forEach(([n, , d], i) => writeFileSync(ici(`${i + 1}-${n}.svg`), svg(d) + '\n'));
const b = await chromium.launch({ args: ['--mute-audio'] }), p = await b.newPage({ viewport: { width: 780, height: 400 }, deviceScaleFactor: 2 });
await p.setContent(`<style>body{margin:0;padding:28px;font:500 19px Inter,system-ui;display:grid;grid-template-columns:1fr 1fr;gap:26px 20px;background:#fff}div{display:grid;grid-template-columns:112px 32px 1fr;gap:14px;align-items:center}.g svg{width:112px;display:block}.p svg{width:32px;display:block}b{font-size:24px;display:block}</style>${P.map(([, t, d], i) => `<div><span class="g">${svg(d)}</span><span class="p">${svg(d)}</span><span><b>${i + 1}</b>${t}</span></div>`).join('')}`);
await p.screenshot({ path: ici('planche.png'), fullPage: true });
await b.close();
