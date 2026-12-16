// Moteur de schémas : un type et des libellés donnent un dessin. Aucun dessin fait à la main pour un livre.
import type { ComponentChildren } from 'preact';
import { useId, useState } from 'preact/hooks';
import type { Colonne, DonneesSchema } from '../domaine/types.ts';

type De<T extends DonneesSchema['type']> = Extract<DonneesSchema, { type: T }>;
const plat = (s: string) => s.replace(/\|/g, ' ');

/** Texte centré en hauteur, sur une ligne par « | ». `dy` et non dominant-baseline, que WebKit n’applique pas aux tspan. */
function Txt({ x, y, t, c, a = 'middle' }: { x: number; y: number; t: string; c?: string; a?: 'start' | 'middle' | 'end' }) {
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
const Ap = ({ i, children }: { i: number; children: ComponentChildren }) => (
  <g class="ap" style={{ '--i': i }}>
    {children}
  </g>
);
const Dessin = ({ h, titre, children }: { h: number; titre: string; children: ComponentChildren }) => (
  <svg class="sch" viewBox={`0 0 320 ${h}`} role="img" aria-label={titre}>
    {children}
  </svg>
);

const Bloc = ({ c, fort, i }: { c: Colonne; fort: boolean; i: number }) => (
  <div class={fort ? 'ap fort' : 'ap'} style={{ '--i': i }}>
    <p class="titre-bloc">{c[0]}</p>
    <ul>
      {c.slice(1).map((l) => (
        <li key={l}>{l}</li>
      ))}
    </ul>
  </div>
);
const Versus = ({ s }: { s: De<'versus'> }) => (
  <div class="versus">
    <Bloc c={s.a} fort={false} i={0} />
    <Bloc c={s.b} fort i={2} />
  </div>
);
const Flux = ({ s }: { s: De<'flux'> }) => (
  <div class="flux">
    <p class="ap q" style={{ '--i': 0 }}>
      {s.q}
    </p>
    <Bloc c={s.a} fort={false} i={1} />
    <Bloc c={s.b} fort i={2} />
  </div>
);
const Etapes = ({ n }: { n: readonly string[] }) => (
  <ol class="etapes" style={{ '--n': n.length }}>
    {n.map((l, i) => (
      <li key={l} class="ap" style={{ '--i': i, '--k': i }}>
        <b aria-hidden="true">{i + 1}</b>
        <span>{l}</span>
      </li>
    ))}
  </ol>
);
const Rythmes = ({ s }: { s: De<'rythmes'> }) => (
  <div class="rythmes">
    {s.l.map(([nom, jours], i) => (
      <div key={nom} class="ap" style={{ '--i': i }}>
        <span>{nom}</span>
        <div aria-hidden="true">
          {[...jours].map((j, k) => (
            <i key={k} class={`j${j}`} />
          ))}
        </div>
      </div>
    ))}
    <p class="att pt">Deux semaines. Case pleine : la journée. Barre : une heure.</p>
  </div>
);

function Cercles({ s }: { s: De<'cercles'> }) {
  const rayons = s.c.length === 3 ? [112, 78, 44] : [112, 70];
  return (
    <Dessin h={232} titre={`Cercles, du plus grand au plus petit : ${s.c.map(plat).join(', ')}`}>
      {rayons.map((r, i) => {
        const cy = 228 - r;
        const suivant = rayons[i + 1];
        const y = suivant === undefined ? cy : 231 - r - suivant;
        return (
          <Ap key={r} i={i}>
            <circle cx={160} cy={cy} r={r} class={suivant === undefined ? 'plein' : `doux${i}`} />
            <Txt x={160} y={y} t={s.c[i] ?? ''} c={suivant === undefined ? 'inv' : ''} />
          </Ap>
        );
      })}
    </Dessin>
  );
}

function Cycle({ n }: { n: readonly string[] }) {
  const rx = n.length === 3 ? 84 : n.length > 5 ? 112 : 104;
  const ry = 88;
  const cy = 112;
  const point = (a: number): [number, number] => [160 + rx * Math.cos(a), cy + ry * Math.sin(a)];
  const angle = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / n.length;
  return (
    <Dessin h={226} titre={`Boucle : ${n.join(', puis ')}`}>
      <ellipse cx={160} cy={cy} rx={rx} ry={ry} class="rail" />
      {n.map((l, i) => {
        const a = angle(i + 0.5);
        const [x, y] = point(a);
        const sens = (Math.atan2(ry * Math.cos(a), -rx * Math.sin(a)) * 180) / Math.PI;
        return (
          <Ap key={l} i={i}>
            <path d="M-5 -6 L4 0 L-5 6" class="trait" transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${sens.toFixed(0)})`} />
          </Ap>
        );
      })}
      {n.map((l, i) => {
        const [x, y] = point(angle(i));
        const w = l.length * 7.1 + (n.length > 5 ? 15 : 24);
        return (
          <Ap key={l} i={i}>
            <rect x={x - w / 2} y={y - 15} width={w} height={30} rx={8} class={i ? 'boite' : 'plein'} />
            <Txt x={x} y={y} t={l} c={i ? '' : 'inv'} />
          </Ap>
        );
      })}
    </Dessin>
  );
}

const Matrice = ({ s }: { s: De<'matrice'> }) => (
  <Dessin h={226} titre={`Tableau à quatre cases. ${s.c.map((c, i) => `${s.y[i >> 1] ?? ''}, ${s.x[i % 2] ?? ''} : ${plat(c)}`).join('. ')}`}>
    {s.x.map((l, i) => (
      <Txt key={l} x={98 + i * 146} y={10} t={l} c="axe" />
    ))}
    {s.y.map((l, i) => (
      <g key={l} transform={`translate(12 ${72 + i * 102}) rotate(-90)`}>
        <Txt x={0} y={0} t={l} c="axe" />
      </g>
    ))}
    {s.c.map((l, i) => {
      const x = 26 + (i % 2) * 146;
      const y = 24 + (i >> 1) * 102;
      const fort = i === s.fort;
      return (
        <Ap key={l} i={fort ? 4 : i}>
          <rect x={x} y={y} width={142} height={98} rx={10} class={fort ? 'plein' : 'doux0'} />
          <Txt x={x + 71} y={y + 49} t={l} c={fort ? 'inv' : ''} />
        </Ap>
      );
    })}
  </Dessin>
);

/** Le premier libellé est au sommet ; la base est mise en avant. */
const Pyramide = ({ n }: { n: readonly string[] }) => (
  <Dessin h={n.length * 40 + 12} titre={`Pyramide, de la base au sommet : ${[...n].reverse().join(', ')}`}>
    {n.map((l, i) => {
      const y = 6 + i * 40;
      const a = i * 15;
      const b = a + 15;
      const base = i === n.length - 1;
      return (
        <Ap key={l} i={n.length - 1 - i}>
          <path d={`M${80 - a} ${y} L${80 + a} ${y} L${79 + b} ${y + 36} L${81 - b} ${y + 36} Z`} class={base ? 'plein' : 'doux1'} />
          <path d={`M${84 + (a + b) / 2} ${y + 18} H172`} class="rail" />
          <Txt x={178} y={y + 18} t={l} a="start" c={base ? 'gras' : ''} />
        </Ap>
      );
    })}
  </Dessin>
);

function Spectre({ s }: { s: De<'spectre'> }) {
  const x = 30 + s.v * 260;
  return (
    <Dessin h={176} titre={`Échelle de « ${plat(s.a)} » à « ${plat(s.b)} ». ${s.m} : ${s.ancre ? 'tirée vers la gauche' : 'au milieu'}`}>
      {!s.ancre && (
        <Ap i={1}>
          <path d="M60 112 C120 112 120 52 160 52 C200 52 200 112 260 112 Z" class="doux1" />
        </Ap>
      )}
      <path d="M30 112 H290" class="rail" />
      <Ap i={0}>
        <circle cx={30} cy={112} r={s.ancre ? 11 : 6} class={s.ancre ? 'trait plein2' : 'boite'} />
        <Txt x={44} y={146} t={s.a} />
        <circle cx={290} cy={112} r={6} class="boite" />
        <Txt x={272} y={146} t={s.b} />
      </Ap>
      {Boolean(s.ancre) && (
        <Ap i={1}>
          <path d={`M276 96 C240 66 190 66 ${x + 18} 92 M${x + 20} 78 L${x + 16} 93 L${x + 31} 91`} class="trait" />
        </Ap>
      )}
      <Ap i={2}>
        <circle cx={x} cy={112} r={10} class="plein" />
        <Txt x={s.ancre ? x + 10 : x} y={s.ancre ? 48 : 32} t={s.m} c="gras" />
      </Ap>
    </Dessin>
  );
}

const Courbes = ({ s }: { s: De<'courbes'> }) => (
  <Dessin h={216} titre={`${s.y} selon le temps : ${s.l.map((l) => l.n).join(' ; ')}`}>
    <g transform="translate(26 6)">
      <path d="M0 0 V172 H284" class="rail" />
      {s.l.map((l, i) => (
        <Ap key={l.n} i={i * 2}>
          <path d={l.d} class={l.fort ? 'trait epais' : 'trait gris'} />
          <Txt x={l.p[0]} y={l.p[1]} t={l.n} c={l.fort ? 'teinte' : 'axe'} />
        </Ap>
      ))}
      <Txt x={284} y={190} t={s.x} c="axe" a="end" />
    </g>
    <g transform="translate(12 92) rotate(-90)">
      <Txt x={0} y={0} t={s.y} c="axe" />
    </g>
  </Dessin>
);

const Perte = () => (
  <Dessin h={226} titre="Courbe de ressenti : perdre 100 € descend environ deux fois plus bas que gagner 100 € ne monte">
    <path d="M160 10 V216 M20 92 H300" class="rail" />
    <Ap i={0}>
      <path d="M160 92 C185 62 220 50 290 44" class="trait epais" />
      <circle cx={240} cy={50.5} r={6} class="plein" />
      <Txt x={246} y={28} t="Gagner 100 €" />
    </Ap>
    <Ap i={2}>
      <path d="M160 92 C135 150 100 168 30 182" class="trait epais rouge" />
      <circle cx={80} cy={170} r={6} class="rougep" />
      <Txt x={84} y={202} t="Perdre 100 €" c="gras" />
    </Ap>
    <Txt x={152} y={14} t="Plaisir" c="axe" a="end" />
    <Txt x={168} y={210} t="Douleur" c="axe" a="start" />
  </Dessin>
);

const Aires = () => (
  <Dessin h={208} titre="Deux rectangles de même surface : 4 heures distraites, 2 heures concentrées">
    <Txt x={160} y={20} t="Temps × concentration" c="gras" />
    <Ap i={0}>
      <rect x={10} y={102} width={160} height={50} rx={6} class="doux1" />
      <Txt x={90} y={127} t="Même travail" />
      <Txt x={90} y={172} t="4 h, distrait" />
    </Ap>
    <Ap i={2}>
      <rect x={216} y={52} width={80} height={100} rx={6} class="plein" />
      <Txt x={256} y={102} t="Même|travail" c="inv" />
      <Txt x={256} y={172} t="2 h, concentré" />
    </Ap>
    <Txt x={160} y={198} t="Largeur : temps. Hauteur : concentration." c="axe" />
  </Dessin>
);

const X = (jour: number) => 10 + (jour / 365) * 300;
const Y = (v: number) => 150 - (v / 38) * 138;
const courbe = (taux: number) => Array.from({ length: 74 }, (_, i) => `${i ? 'L' : 'M'}${X(i * 5).toFixed(1)} ${Y(taux ** (i * 5)).toFixed(1)}`).join('');
const [MONTE, DESCEND] = [courbe(1.01), courbe(0.99)];
const fois = (v: number) => `× ${v.toLocaleString('fr-FR', { maximumFractionDigits: v < 1 ? 2 : 1 })}`;

function Curseur() {
  const [jour, setJour] = useState(180);
  const id = useId();
  const haut = 1.01 ** jour;
  const bas = 0.99 ** jour;
  return (
    <div class="curseur">
      <Dessin h={160} titre="Deux courbes sur un an : +1 % par jour monte à 37,8 ; −1 % par jour descend presque à zéro">
        <path d="M10 150 H310" class="rail" />
        <path d={DESCEND} class="trait gris" />
        <path d={MONTE} class="trait epais" />
        <circle cx={X(jour)} cy={Y(bas)} r={5} class="grisp" />
        <circle cx={X(jour)} cy={Y(haut)} r={7} class="plein" />
      </Dessin>
      <div class="res">
        <p>
          <b>{fois(haut)}</b>
          <span>+1 % par jour</span>
        </p>
        <p>
          <b>{fois(bas)}</b>
          <span>−1 % par jour</span>
        </p>
      </div>
      <label for={id}>{`Après ${jour} ${jour > 1 ? 'jours' : 'jour'}`}</label>
      <input id={id} type="range" min={0} max={365} value={jour} aria-valuetext={`${jour} jours : ${fois(haut)} ou ${fois(bas)}`} onInput={(e) => setJour(Number(e.currentTarget.value))} />
    </div>
  );
}

function Contenu({ s }: { s: DonneesSchema }) {
  switch (s.type) {
    case 'versus':
      return <Versus s={s} />;
    case 'flux':
      return <Flux s={s} />;
    case 'etapes':
      return <Etapes n={s.n} />;
    case 'cycle':
      return <Cycle n={s.n} />;
    case 'pyramide':
      return <Pyramide n={s.n} />;
    case 'cercles':
      return <Cercles s={s} />;
    case 'matrice':
      return <Matrice s={s} />;
    case 'spectre':
      return <Spectre s={s} />;
    case 'rythmes':
      return <Rythmes s={s} />;
    case 'courbes':
      return <Courbes s={s} />;
    case 'perte':
      return <Perte />;
    case 'aires':
      return <Aires />;
    case 'curseur':
      return <Curseur />;
  }
}
export const Schema = ({ s }: { s: DonneesSchema }) => (
  <div class="schbox">
    <Contenu s={s} />
  </div>
);
