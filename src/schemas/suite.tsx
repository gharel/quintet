// Vingt dessins de la spec 007, mêmes règles que ceux de Schema.tsx : un type et des libellés, aucun dessin propre à un livre.
import { useId } from 'preact/hooks';
import type { DonneesSchema } from '../domaine/types.ts';
import { Ap, Dessin, Txt, plat, type De } from './base.tsx';

const r1 = (v: number) => v.toFixed(1);
/** Pointe de flèche en (x, y), tournée de `a` degrés (0 : vers la droite). */
const Pointe = ({ x, y, a }: { x: number; y: number; a: number }) => <path d="M-5 -5 L1 0 L-5 5" class="trait" transform={`translate(${r1(x)} ${r1(y)}) rotate(${a})`} />;

function Arbre({ s }: { s: De<'arbre'> }) {
  const pas = 66;
  const bas = 6 + s.n.length * pas;
  return (
    <Dessin h={bas + 46} titre={`Arbre de décision. ${s.n.map(([q, non]) => `${plat(q)} Si non : ${plat(non)}.`).join(' ')} Si oui à tout : ${plat(s.fin)}.`}>
      {s.n.map(([q, non], i) => {
        const y = 6 + i * pas;
        return (
          <Ap key={q} i={i}>
            <rect x={6} y={y} width={186} height={44} rx={8} class="doux0" />
            <Txt x={99} y={y + 22} t={q} />
            <path d={`M192 ${y + 22} H220`} class="trait" />
            <Pointe x={222} y={y + 22} a={0} />
            <Txt x={206} y={y + 10} t="non" c="axe" />
            <rect x={226} y={y + 2} width={90} height={40} rx={8} class="boite" />
            <Txt x={271} y={y + 22} t={non} c="petit" />
            <path d={`M99 ${y + 44} V${y + pas - 4}`} class="trait" />
            <Pointe x={99} y={y + pas - 2} a={90} />
            <Txt x={108} y={y + 55} t="oui" c="axe" a="start" />
          </Ap>
        );
      })}
      <Ap i={s.n.length}>
        <rect x={6} y={bas} width={186} height={40} rx={8} class="plein" />
        <Txt x={99} y={bas + 20} t={s.fin} c="inv" />
      </Ap>
    </Dessin>
  );
}

function Venn({ s }: { s: De<'venn'> }) {
  const id = useId();
  const trois = s.e.length > 2;
  const c = trois
    ? ([[124, 92, 78], [196, 92, 78], [160, 152, 78]] as const)
    : ([[112, 100, 90], [208, 100, 90]] as const);
  const libelles = trois
    ? ([[82, 64], [238, 64], [160, 208]] as const)
    : ([[66, 100], [254, 100]] as const);
  const [m0, m1] = trois ? [160, 114] : [160, 100];
  return (
    <Dessin h={trois ? 234 : 200} titre={`Ensembles qui se recoupent : ${s.e.map(plat).join(', ')}. Zone commune : ${plat(s.m)}`}>
      <defs>
        {c.slice(1).map(([x, y, r], i) => (
          <clipPath key={i} id={`${id}-${i}`}>
            <circle cx={x} cy={y} r={r} />
          </clipPath>
        ))}
      </defs>
      {c.map(([x, y, r], i) => (
        <Ap key={i} i={i}>
          <circle cx={x} cy={y} r={r} class={`doux${i % 2} voile`} />
          <circle cx={x} cy={y} r={r} class="rail" />
          <Txt x={libelles[i]?.[0] ?? 0} y={libelles[i]?.[1] ?? 0} t={s.e[i] ?? ''} c="gras" />
        </Ap>
      ))}
      <Ap i={c.length}>
        <g clip-path={`url(#${id}-0)`}>
          <g clip-path={trois ? `url(#${id}-1)` : undefined}>
            <circle cx={c[0][0]} cy={c[0][1]} r={c[0][2]} class="plein" />
          </g>
        </g>
        <Txt x={m0} y={m1} t={s.m} c="inv" />
      </Ap>
    </Dessin>
  );
}

function Chemin({ s }: { s: De<'chemin'> }) {
  const pas = 62;
  const y = (i: number) => 22 + i * pas;
  const d = s.n.map((_, i) => `C6 ${y(i) + 24} 50 ${y(i + 1) - 24} 28 ${y(i + 1)}`).join(' ');
  return (
    <Dessin h={y(s.n.length) + 24} titre={`Chemin. ${s.n.map(([o, p]) => `Obstacle : ${plat(o)}. Parade : ${plat(p)}.`).join(' ')} Arrivée : ${plat(s.fin)}.`}>
      <path d={`M28 4 L28 ${y(0)} ${d}`} class="rail epais" />
      {s.n.map(([o, p], i) => (
        <Ap key={o} i={i}>
          <circle cx={28} cy={y(i)} r={9} class="boite" />
          <Txt x={50} y={y(i) - 10} t={o} a="start" c="gras" />
          <Txt x={50} y={y(i) + 11} t={`→ ${p}`} a="start" c="teinte" />
        </Ap>
      ))}
      <Ap i={s.n.length}>
        <circle cx={28} cy={y(s.n.length)} r={13} class="plein" />
        <Txt x={50} y={y(s.n.length)} t={s.fin} a="start" c="gras" />
      </Ap>
    </Dessin>
  );
}

const Levier = ({ s }: { s: De<'levier'> }) => (
  <Dessin h={190} titre={`Levier. ${plat(s.effort)}, appuyé sur ${plat(s.appui)}, soulève ${plat(s.charge)}. ${plat(s.m)}`}>
    <path d="M10 126 H310" class="rail" />
    <path d="M230 92 L212 126 H248 Z" class="doux1" />
    <Txt x={230} y={142} t={s.appui} c="axe" />
    <Ap i={0}>
      <g transform="translate(230 92) rotate(-12)">
        <path d="M-172 0 H76" class="trait epais" />
        <rect x={14} y={-52} width={62} height={48} rx={6} class="plein" />
      </g>
      <path d="M58 70 V104" class="trait" />
      <Pointe x={58} y={108} a={90} />
      <Txt x={58} y={52} t={s.effort} />
    </Ap>
    <Ap i={1}>
      <Txt x={316} y={s.charge.includes("|") ? 18 : 12} t={s.charge} a="end" c="gras" />
    </Ap>
    <Ap i={2}>
      <Txt x={130} y={174} t={s.m} c="axe" />
    </Ap>
  </Dessin>
);

function Goulot({ s }: { s: De<'goulot'> }) {
  const w = 300 / s.n.length;
  return (
    <Dessin h={186} titre={`Chaîne d’étapes : ${s.n.map(plat).join(', ')}. L’étape « ${plat(s.n[s.lent] ?? '')} » est la plus étroite et limite tout. ${plat(s.m)}`}>
      <path d="M4 64 H316" class="rail" />
      <Pointe x={316} y={64} a={0} />
      {s.n.map((l, i) => {
        const lent = i === s.lent;
        const h = lent ? 22 : 64;
        const x = 10 + i * w;
        return (
          <Ap key={l} i={lent ? s.n.length : i}>
            <rect x={x + 1} y={64 - h / 2} width={w - 2} height={h} rx={6} class={lent ? 'plein' : 'doux0'} />
            <Txt x={x + w / 2} y={122} t={l} c={lent ? 'gras' : ''} />
          </Ap>
        );
      })}
      <Txt x={160} y={168} t={s.m} c="axe" />
    </Dessin>
  );
}

function Pareto({ s }: { s: De<'pareto'> }) {
  const pas = 46;
  return (
    <Dessin h={s.l.length * pas + 40} titre={`Barres classées : ${s.l.map(([n]) => plat(n)).join(', puis ')}. ${plat(s.m)}`}>
      <path d={`M128 2 V${s.l.length * pas}`} class="rail" />
      {s.l.map(([nom, v], i) => {
        const y = 6 + i * pas;
        const fort = i < s.fort;
        return (
          <Ap key={nom} i={i}>
            <Txt x={120} y={y + 17} t={nom} a="end" c={fort ? 'gras' : ''} />
            <rect x={128} y={y} width={Math.max(8, v * 184)} height={34} rx={4} class={fort ? 'plein' : 'doux1'} />
          </Ap>
        );
      })}
      <Txt x={160} y={s.l.length * pas + 24} t={s.m} c="axe" />
    </Dessin>
  );
}

function Radar({ s }: { s: De<'radar'> }) {
  const [cx, cy, R] = [160, 118, 76];
  const k = s.axes.length;
  const pt = (i: number, v: number): [number, number] => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / k;
    return [cx + R * v * Math.cos(a), cy + R * v * Math.sin(a)];
  };
  const poly = (vals: readonly number[]) => vals.map((v, i) => pt(i, v).map(r1).join(' ')).join(' ');
  const desc = (vals: readonly number[]) => s.axes.map((a, i) => `${plat(a)} ${(vals[i] ?? 0) >= 0.7 ? 'fort' : (vals[i] ?? 0) >= 0.45 ? 'moyen' : 'faible'}`).join(', ');
  return (
    <Dessin h={252} titre={`Toile sur ${k} axes. ${s.noms[0]} : ${desc(s.v)}. ${s.noms[1]} : ${desc(s.w)}.`}>
      {[1 / 3, 2 / 3, 1].map((f) => (
        <polygon key={f} points={poly(s.axes.map(() => f))} class="rail" />
      ))}
      {s.axes.map((a, i) => {
        const [x, y] = pt(i, 1);
        const [lx, ly] = pt(i, 1.2);
        const c = Math.cos(-Math.PI / 2 + (i * 2 * Math.PI) / k);
        return (
          <g key={a}>
            <path d={`M${cx} ${cy} L${r1(x)} ${r1(y)}`} class="rail" />
            <Txt x={lx} y={ly} t={a} a={c > 0.3 ? 'start' : c < -0.3 ? 'end' : 'middle'} c="petit" />
          </g>
        );
      })}
      <Ap i={0}>
        <polygon points={poly(s.w)} class="trait gris tiret" />
      </Ap>
      <Ap i={2}>
        <polygon points={poly(s.v)} class="doux1 voile" />
        <polygon points={poly(s.v)} class="trait" />
        {s.v.map((v, i) => {
          const [x, y] = pt(i, v);
          return <circle key={i} cx={x} cy={y} r={4} class="plein" />;
        })}
      </Ap>
      <path d="M36 238 H60" class="trait" />
      <Txt x={66} y={238} t={s.noms[0]} a="start" c="petit" />
      <path d="M180 238 H204" class="trait gris tiret" />
      <Txt x={210} y={238} t={s.noms[1]} a="start" c="petit" />
    </Dessin>
  );
}

const TEINTES = ['plein', 'doux1', 'doux0', 'plein2'];
function Cadran({ s }: { s: De<'cadran'> }) {
  const [cx, cy, R, r] = [86, 92, 74, 42];
  const total = s.l.reduce((t, [, v]) => t + v, 0) || 1;
  const xy = (a: number, rr: number) => `${r1(cx + rr * Math.cos(a))} ${r1(cy + rr * Math.sin(a))}`;
  let a0 = -Math.PI / 2;
  return (
    <Dessin h={200} titre={`Anneau en ${s.l.length} parts, de la plus grande à la plus petite : ${s.l.map(([n]) => plat(n)).join(', ')}. ${plat(s.m)}`}>
      {s.l.map(([nom, v], i) => {
        const a1 = a0 + (v / total) * 2 * Math.PI;
        const grand = a1 - a0 > Math.PI ? 1 : 0;
        const d = `M${xy(a0, R)} A${R} ${R} 0 ${grand} 1 ${xy(a1, R)} L${xy(a1, r)} A${r} ${r} 0 ${grand} 0 ${xy(a0, r)} Z`;
        a0 = a1;
        const y = 92 + (i - (s.l.length - 1) / 2) * 46;
        return (
          <Ap key={nom} i={i}>
            <path d={d} class={`${TEINTES[i % 4] ?? 'plein'} ecart`} />
            <rect x={182} y={y - 8} width={16} height={16} rx={4} class={TEINTES[i % 4]} />
            <Txt x={206} y={y} t={nom} a="start" c={i ? '' : 'gras'} />
          </Ap>
        );
      })}
      <Txt x={160} y={186} t={s.m} c="axe" />
    </Dessin>
  );
}

const Seuil = ({ s }: { s: De<'seuil'> }) => (
  <Dessin h={214} titre={`Courbe en S : ${plat(s.avant)}, puis, passé un seuil, ${plat(s.apres)}. ${plat(s.m)}`}>
    <g transform="translate(26 6)">
      <path d="M0 0 V160 H284" class="rail" />
      <path d="M142 2 V160" class="rail tiret" />
      <Ap i={0}>
        <path d="M0 150 C90 148 118 140 142 82" class="trait gris" />
        <Txt x={66} y={124} t={s.avant} />
      </Ap>
      <Ap i={2}>
        <path d="M142 82 C164 26 200 14 284 12" class="trait epais" />
        <circle cx={142} cy={82} r={7} class="plein" />
        <Txt x={222} y={44} t={s.apres} c="gras" />
      </Ap>
      <Txt x={142} y={176} t={s.m} c="teinte" />
      <Txt x={284} y={196} t={s.x} c="axe" a="end" />
    </g>
    <g transform="translate(12 86) rotate(-90)">
      <Txt x={0} y={0} t={s.y} c="axe" />
    </g>
  </Dessin>
);

function Pont({ s }: { s: De<'pont'> }) {
  const xs = s.n.map((_, i) => 56 + ((i + 1) * 208) / (s.n.length + 1));
  const pont = (x: number) => {
    const t = (x - 56) / 208;
    return 100 - 144 * t * (1 - t);
  };
  return (
    <Dessin h={222} titre={`Pont de « ${plat(s.a)} » à « ${plat(s.b)} », porté par : ${s.n.map(plat).join(', ')}`}>
      <path d="M56 160 Q90 152 124 160 T192 160 T264 160" class="rail" />
      <Ap i={0}>
        <rect x={0} y={100} width={56} height={80} rx={4} class="doux1" />
        <Txt x={2} y={74} t={s.a} a="start" />
      </Ap>
      <Ap i={s.n.length + 1}>
        <rect x={264} y={100} width={56} height={80} rx={4} class="plein" />
        <Txt x={318} y={74} t={s.b} a="end" c="gras" />
        <path d="M56 100 Q160 28 264 100" class="trait epais" />
      </Ap>
      {s.n.map((l, i) => {
        const x = xs[i] ?? 0;
        return (
          <Ap key={l} i={i + 1}>
            <rect x={x - 6} y={pont(x)} width={12} height={160 - pont(x)} rx={2} class="doux0" />
            <rect x={x - 6} y={pont(x)} width={12} height={160 - pont(x)} rx={2} class="rail" />
            <Txt x={x} y={i % 2 ? 206 : 176} t={l} c="petit" />
          </Ap>
        );
      })}
    </Dessin>
  );
}

/** Roue dentée de rayon `r`, `z` dents. */
function roue(r: number, z: number, phase: number): string {
  const pts: string[] = [];
  for (let j = 0; j < z; j++) {
    const a = phase + (j * 2 * Math.PI) / z;
    const p = Math.PI / z;
    for (const [da, rr] of [[-0.5, r - 7], [-0.28, r + 3], [0.28, r + 3], [0.5, r - 7]] as const) pts.push(`${r1(rr * Math.cos(a + da * p * 2))} ${r1(rr * Math.sin(a + da * p * 2))}`);
  }
  return `M${pts.join(' L')} Z`;
}
function Engrenages({ s }: { s: De<'engrenages'> }) {
  const w = 320 / s.n.length;
  const r = Math.min(48, w / 2 - 3);
  return (
    <Dessin h={196} titre={`Engrenages qui s’entraînent : ${s.n.map(plat).join(', puis ')}. ${plat(s.m)}`}>
      {s.n.map((l, i) => {
        const x = w * i + w / 2;
        return (
          <Ap key={l} i={i}>
            <g transform={`translate(${r1(x)} 66)`}>
              <path d={roue(r, 10, i % 2 ? Math.PI / 10 : 0)} class={i ? 'doux1' : 'plein'} />
              <circle r={r / 3.2} class="boite" />
            </g>
            <Txt x={x} y={140} t={l} c={i ? '' : 'gras'} />
          </Ap>
        );
      })}
      <Txt x={160} y={180} t={s.m} c="axe" />
    </Dessin>
  );
}

const Pile = ({ n }: { n: readonly string[] }) => (
  <Dessin h={n.length * 46 + 6} titre={`Couches empilées, de la base au sommet : ${[...n].reverse().map(plat).join(', ')}`}>
    {n.map((l, i) => {
      const base = i === n.length - 1;
      return (
        <Ap key={l} i={n.length - 1 - i}>
          <rect x={24} y={4 + i * 46} width={272} height={40} rx={6} class={base ? 'plein' : i % 2 ? 'doux1' : 'doux0'} />
          <Txt x={160} y={24 + i * 46} t={l} c={base ? 'inv' : ''} />
        </Ap>
      );
    })}
  </Dessin>
);

function Boucle({ cx, titre, n, plus, i }: { cx: number; titre: string; n: readonly string[]; plus: boolean; i: number }) {
  const cy = 88;
  const R = 50;
  const at = (deg: number): [number, number] => [cx + R * Math.cos((deg * Math.PI) / 180), cy + R * Math.sin((deg * Math.PI) / 180)];
  return (
    <Ap i={i}>
      <circle cx={cx} cy={cy} r={R} class={plus ? 'trait' : 'trait gris'} />
      {[-30, 90, 210].map((d) => {
        const [x, y] = at(d);
        return <Pointe key={d} x={x} y={y} a={d + 90} />;
      })}
      <text x={cx} y={cy} dy="0.36em" text-anchor="middle" class={plus ? 'grand teinte' : 'grand axe'}>
        {plus ? '+' : '−'}
      </text>
      {n.map((l, k) => {
        const [x, y] = at([-90, 30, 150][k] ?? 0);
        const lignes = l.split('|');
        const w = Math.max(...lignes.map((m) => m.length)) * 6.7 + 12;
        const h = lignes.length * 16 + 8;
        return (
          <g key={l}>
            <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={6} class={plus && k === 0 ? 'plein' : 'boite'} />
            <Txt x={x} y={y} t={l} c={plus && k === 0 ? 'inv petit' : 'petit'} />
          </g>
        );
      })}
      <Txt x={cx} y={176} t={titre} c={plus ? 'gras' : ''} />
    </Ap>
  );
}
const Boucles = ({ s }: { s: De<'boucles'> }) => (
  <Dessin h={192} titre={`Deux boucles. ${plat(s.a[0])}, qui s’emballe : ${s.a[1].map(plat).join(', puis ')}. ${plat(s.b[0])}, qui se freine : ${s.b[1].map(plat).join(', puis ')}.`}>
    <Boucle cx={80} titre={s.a[0]} n={s.a[1]} plus i={0} />
    <Boucle cx={240} titre={s.b[0]} n={s.b[1]} plus={false} i={2} />
  </Dessin>
);

function Nuage({ s }: { s: De<'nuage'> }) {
  const X = (v: number) => 10 + v * 264;
  const Y = (v: number) => 152 - v * 142;
  return (
    <Dessin h={222} titre={`Points sur deux axes, ${plat(s.x)} et ${plat(s.y)}. ${s.p.map(([n, x, y]) => `${plat(n)} : ${x > 0.5 ? 'fort' : 'faible'} en ${plat(s.x)}, ${y > 0.5 ? 'fort' : 'faible'} en ${plat(s.y)}`).join('. ')}. ${plat(s.m)}`}>
      <g transform="translate(26 6)">
        <path d="M0 0 V164 H284" class="rail" />
        {s.p.map(([nom, x, y, fort], i) => (
          <Ap key={nom} i={i}>
            <circle cx={X(x)} cy={Y(y)} r={7} class={fort ? 'plein' : 'doux1'} />
            <Txt x={x > 0.6 ? X(x) - 12 : X(x) + 12} y={Y(y)} t={nom} a={x > 0.6 ? 'end' : 'start'} c={fort ? 'petit gras' : 'petit'} />
          </Ap>
        ))}
        <Txt x={284} y={178} t={s.x} c="axe" a="end" />
      </g>
      <g transform="translate(12 88) rotate(-90)">
        <Txt x={0} y={0} t={s.y} c="axe" />
      </g>
      <Txt x={26} y={210} t={s.m} c="axe" a="start" />
    </Dessin>
  );
}

const Diamant = ({ s }: { s: De<'diamant'> }) => (
  <Dessin h={180} titre={`Double losange. ${plat(s.m[0])} : ${plat(s.n[0])}, puis ${plat(s.n[1])}. ${plat(s.m[1])} : ${plat(s.n[2])}, puis ${plat(s.n[3])}.`}>
    {([[84, 0], [236, 2]] as const).map(([cx, k], j) => (
      <g key={cx}>
        <Ap i={k}>
          <path d={`M${cx - 76} 86 L${cx} 30 V142 Z`} class="doux0" />
          <path d={`M${cx - 76} 86 L${cx} 46 M${cx - 76} 86 H${cx} M${cx - 76} 86 L${cx} 126`} class="rail" />
          <Txt x={cx - 38} y={166} t={s.n[k] ?? ''} c="petit" />
          <Txt x={cx} y={12} t={s.m[j] ?? ''} c="gras" />
        </Ap>
        <Ap i={k + 1}>
          <path d={`M${cx} 30 L${cx + 76} 86 L${cx} 142 Z`} class={j ? 'plein' : 'doux1'} />
          <path d={`M${cx} 46 L${cx + 76} 86 M${cx} 86 H${cx + 76} M${cx} 126 L${cx + 76} 86`} class={j ? 'rail inv-trait' : 'rail'} />
          <Txt x={cx + 38} y={166} t={s.n[k + 1] ?? ''} c={j ? 'petit gras' : 'petit'} />
        </Ap>
      </g>
    ))}
  </Dessin>
);

const TIRS_A = [[26, -26], [32, -20], [22, -18], [30, -30], [36, -26]] as const;
const TIRS_B = [[0, 0], [6, -4], [-5, 5], [-4, -6], [5, 6]] as const;
const Cible = ({ s }: { s: De<'cible'> }) => (
  <Dessin h={214} titre={`Deux cibles. ${plat(s.a)} : tirs groupés, loin du centre. ${plat(s.b)} : tirs au centre. ${plat(s.m)}`}>
    {([[84, TIRS_A, s.a], [236, TIRS_B, s.b]] as const).map(([cx, tirs, nom], j) => (
      <Ap key={cx} i={j * 2}>
        <circle cx={cx} cy={80} r={62} class="boite" />
        <circle cx={cx} cy={80} r={42} class="rail" />
        <circle cx={cx} cy={80} r={20} class="doux1" />
        {tirs.map(([x, y]) => (
          <circle key={`${x}${y}`} cx={cx + x} cy={80 + y} r={4.5} class={j ? 'plein ecart' : 'grisp ecart'} />
        ))}
        <Txt x={cx} y={166} t={nom} c={j ? 'gras' : ''} />
      </Ap>
    ))}
    <Txt x={160} y={202} t={s.m} c="axe" />
  </Dessin>
);

function Maturite({ n }: { n: readonly string[] }) {
  const w = 300 / n.length;
  const haut = (i: number) => 34 + (i * 96) / Math.max(1, n.length - 1);
  return (
    <Dessin h={194} titre={`Niveaux, du plus simple au plus avancé : ${n.map(plat).join(', puis ')}`}>
      <path d="M6 186 H314" class="rail" />
      {n.map((l, i) => {
        const x = 10 + i * w;
        const fin = i === n.length - 1;
        return (
          <Ap key={l} i={i}>
            <rect x={x + 1} y={186 - haut(i)} width={w - 2} height={haut(i)} rx={4} class={fin ? 'plein' : i % 2 ? 'doux1' : 'doux0'} />
            <Txt x={x + w / 2} y={186 - haut(i) + 16} t={String(i + 1)} c={fin ? 'inv' : 'teinte'} />
            <Txt x={x + w / 2} y={186 - haut(i) - 22} t={l} c={fin ? 'gras' : ''} />
          </Ap>
        );
      })}
    </Dessin>
  );
}

function GardeFous({ s }: { s: De<'gardefous'> }) {
  const w = s.m.length * 7.4 + 24;
  const poteaux = (l: readonly string[], haut: boolean, i0: number) =>
    l.map((t, j) => {
      const x = (320 / l.length) * (j + 0.5);
      return (
        <Ap key={t} i={i0 + j}>
          <path d={haut ? `M${x} 50 V66` : `M${x} 134 V150`} class="trait" />
          <Txt x={x} y={haut ? 28 : 172} t={t} />
        </Ap>
      );
    });
  return (
    <Dessin h={196} titre={`Route bordée de garde-fous. En haut : ${s.h.map(plat).join(', ')}. En bas : ${s.b.map(plat).join(', ')}. Au milieu : ${plat(s.m)}`}>
      <rect x={0} y={70} width={320} height={60} class="doux0" />
      <path d="M4 66 H316 M4 134 H316" class="trait epais" />
      <path d="M8 100 H312" class="rail tiret" />
      <Ap i={0}>
        <rect x={160 - w / 2} y={86} width={w} height={28} rx={8} class="plein" />
        <Txt x={160} y={100} t={s.m} c="inv" />
        <Pointe x={160 + w / 2 + 16} y={100} a={0} />
      </Ap>
      {poteaux(s.h, true, 1)}
      {poteaux(s.b, false, 1 + s.h.length)}
    </Dessin>
  );
}

const BoiteNoire = ({ s }: { s: De<'boitenoire'> }) => (
  <Dessin h={194} titre={`Boîte noire. Entrée : ${plat(s.e)}. ${plat(s.b)}, dont on ignore l’intérieur. Sortie : ${plat(s.s)}. ${plat(s.m)} la sortie, puis corriger l’entrée.`}>
    <Ap i={0}>
      <rect x={20} y={4} width={170} height={42} rx={8} class="boite" />
      <Txt x={105} y={25} t={s.e} />
      <path d="M105 46 V58" class="trait" />
      <Pointe x={105} y={61} a={90} />
    </Ap>
    <Ap i={1}>
      <rect x={20} y={66} width={170} height={58} rx={8} class="plein" />
      <Txt x={105} y={95} t={s.b} c="inv" />
      <path d="M105 124 V136" class="trait" />
      <Pointe x={105} y={139} a={90} />
    </Ap>
    <Ap i={2}>
      <rect x={20} y={144} width={170} height={42} rx={8} class="doux1" />
      <Txt x={105} y={165} t={s.s} c="gras" />
    </Ap>
    <Ap i={3}>
      <path d="M190 165 H210 V25 H196" class="trait tiret" />
      <Pointe x={194} y={25} a={180} />
      <Txt x={218} y={95} t={s.m} a="start" c="teinte" />
    </Ap>
  </Dessin>
);

function Dominos({ n }: { n: readonly string[] }) {
  const w = 300 / n.length;
  return (
    <Dessin h={176} titre={`Réaction en chaîne : ${n.map(plat).join(', puis ')}`}>
      <path d="M20 14 H300" class="rail" />
      <Pointe x={302} y={14} a={0} />
      <path d="M6 120 H314" class="rail" />
      {n.map((l, i) => {
        const x = 10 + i * w + w / 2;
        const pente = [30, 14][i] ?? 0;
        return (
          <Ap key={l} i={i}>
            <rect x={x - 9} y={46} width={18} height={74} rx={3} class={i ? 'doux1' : 'plein'} transform={pente ? `rotate(${pente} ${x + 9} 120)` : undefined} />
            <Txt x={x} y={146} t={l} c={i === n.length - 1 ? 'petit gras' : 'petit'} />
          </Ap>
        );
      })}
    </Dessin>
  );
}

export function Suite({ s }: { s: DonneesSchema }) {
  switch (s.type) {
    case 'arbre':
      return <Arbre s={s} />;
    case 'venn':
      return <Venn s={s} />;
    case 'chemin':
      return <Chemin s={s} />;
    case 'levier':
      return <Levier s={s} />;
    case 'goulot':
      return <Goulot s={s} />;
    case 'pareto':
      return <Pareto s={s} />;
    case 'radar':
      return <Radar s={s} />;
    case 'cadran':
      return <Cadran s={s} />;
    case 'seuil':
      return <Seuil s={s} />;
    case 'pont':
      return <Pont s={s} />;
    case 'engrenages':
      return <Engrenages s={s} />;
    case 'pile':
      return <Pile n={s.n} />;
    case 'boucles':
      return <Boucles s={s} />;
    case 'nuage':
      return <Nuage s={s} />;
    case 'diamant':
      return <Diamant s={s} />;
    case 'cible':
      return <Cible s={s} />;
    case 'maturite':
      return <Maturite n={s.n} />;
    case 'gardefous':
      return <GardeFous s={s} />;
    case 'boitenoire':
      return <BoiteNoire s={s} />;
    case 'dominos':
      return <Dominos n={s.n} />;
    default:
      return null;
  }
}
