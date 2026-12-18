// Briques communes des dessins : texte sur plusieurs lignes, apparition échelonnée, cadre SVG.
import type { ComponentChildren } from 'preact';
import type { DonneesSchema } from '../domaine/types.ts';

export type De<T extends DonneesSchema['type']> = Extract<DonneesSchema, { type: T }>;
export const plat = (s: string) => s.replace(/\|/g, ' ');

/** Texte centré en hauteur, sur une ligne par « | ». `dy` et non dominant-baseline, que WebKit n’applique pas aux tspan. */
export function Txt({ x, y, t, c, a = 'middle' }: { x: number; y: number; t: string; c?: string; a?: 'start' | 'middle' | 'end' }) {
  const lignes = t.split('|');
  return (
    <text x={x} y={y - (lignes.length - 1) * 8} text-anchor={a} class={c}>
      {lignes.map((l, i) => (
        <tspan key={i} x={x} dy={i ? 16 : '0.36em'}>
          {l}
        </tspan>
      ))}
    </text>
  );
}
/** Partie qui apparaît à son tour (i) dans le lecteur. */
export const Ap = ({ i, children }: { i: number; children: ComponentChildren }) => (
  <g class="ap" style={{ '--i': i }}>
    {children}
  </g>
);
export const Dessin = ({ h, titre, children }: { h: number; titre: string; children: ComponentChildren }) => (
  <svg class="sch" viewBox={`0 0 320 ${h}`} role="img" aria-label={titre}>
    {children}
  </svg>
);

