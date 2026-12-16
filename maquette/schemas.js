/* Schémas paramétrés : un type + des libellés = un dessin. Aucun dessin fait main par livre. « | » = retour à la ligne. */
const typo = s => String(s).replace(/ ([:;!?»%€])/g, ' $1').replace(/« /g, '« ').replace(/(\d) (h|min)\b/g, '$1 $2');
const ech = s => typo(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const plat = s => s.replace(/\|/g, ' ');

const txt = (x, y, s, { c = '', a = 'middle' } = {}) => {
  const l = s.split('|'), y0 = y - (l.length - 1) * 8;
  return `<text x="${x}" y="${y0}" text-anchor="${a}" dominant-baseline="central" class="${c}">${l.map((m, i) => `<tspan x="${x}" dy="${i ? 16 : 0}">${ech(m)}</tspan>`).join('')}</text>`;
};
const ap = (i, s) => `<g class="ap" style="--i:${i}">${s}</g>`;
const svg = (h, titre, s) => `<svg class="sch" viewBox="0 0 320 ${h}" role="img" aria-label="${ech(titre)}">${s}</svg>`;

const SCHEMAS = {
  versus: s => `<div class="versus">${[s.a, s.b].map((c, k) => `<div class="ap ${k ? 'fort' : ''}" style="--i:${k * 2}"><h3>${ech(c[0])}</h3><ul>${c.slice(1).map(l => `<li>${ech(l)}</li>`).join('')}</ul></div>`).join('')}</div>`,

  etapes: s => `<ol class="etapes" style="--n:${s.n.length}">${s.n.map((l, i) => `<li class="ap" style="--i:${i};--k:${i}"><b>${i + 1}</b><span>${ech(l)}</span></li>`).join('')}</ol>`,

  flux: s => `<div class="flux"><p class="ap q" style="--i:0">${ech(s.q)}</p>${[s.a, s.b].map((c, k) => `<div class="ap ${k ? 'fort' : ''}" style="--i:${k + 1}"><h3>${ech(c[0])}</h3><ul>${c.slice(1).map(l => `<li>${ech(l)}</li>`).join('')}</ul></div>`).join('')}</div>`,

  rythmes: s => `<div class="rythmes">${s.l.map(([n, j], i) => `<div class="ap" style="--i:${i}"><span>${ech(n)}</span><div aria-hidden="true">${[...j].map(c => `<i class="j${c}"></i>`).join('')}</div></div>`).join('')}<p class="att pt">Deux semaines. Case pleine : la journée. Barre : une heure.</p></div>`,

  cercles: s => {
    const n = s.c.length, R = n === 3 ? [112, 78, 44] : [112, 70];
    return svg(232, 'Cercles, du plus grand au plus petit : ' + s.c.map(plat).join(', '), R.map((r, i) => {
      const cy = 228 - r, der = i === n - 1;
      const y = der ? cy : (228 - 2 * r + 228 - 2 * R[i + 1]) / 2 + 3;
      return ap(i, `<circle cx="160" cy="${cy}" r="${r}" class="${der ? 'plein' : 'doux' + i}"/>${txt(160, y, s.c[i], { c: der ? 'inv' : '' })}`);
    }).join(''));
  },

  cycle: s => {
    const n = s.n.length, rx = n === 3 ? 84 : n > 5 ? 112 : 104, cy = 112, ry = 88, p = a => [160 + rx * Math.cos(a), cy + ry * Math.sin(a)];
    const ang = i => -Math.PI / 2 + i * 2 * Math.PI / n;
    const fl = s.n.map((_, i) => {
      const a = ang(i + .5), [x, y] = p(a), d = Math.atan2(ry * Math.cos(a), -rx * Math.sin(a)) * 180 / Math.PI;
      return ap(i, `<path d="M-5 -6 L4 0 L-5 6" class="trait" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${d.toFixed(0)})"/>`);
    }).join('');
    return svg(226, 'Boucle : ' + s.n.join(', puis '), `<ellipse cx="160" cy="${cy}" rx="${rx}" ry="${ry}" class="rail"/>${fl}` + s.n.map((l, i) => {
      const [x, y] = p(ang(i)), w = l.length * 7.1 + (n > 5 ? 15 : 24);
      return ap(i, `<rect x="${x - w / 2}" y="${y - 15}" width="${w}" height="30" rx="8" class="${i ? 'boite' : 'plein'}"/>${txt(x, y, l, { c: i ? '' : 'inv' })}`);
    }).join(''));
  },

  matrice: s => svg(226, `Tableau à quatre cases. ${s.c.map((c, i) => `${s.y[i >> 1]}, ${s.x[i % 2]} : ${plat(c)}`).join('. ')}`,
    s.x.map((l, i) => txt(98 + i * 146, 10, l, { c: 'axe' })).join('') +
    s.y.map((l, i) => `<g transform="translate(10 ${72 + i * 102}) rotate(-90)">${txt(0, 0, l, { c: 'axe' })}</g>`).join('') +
    s.c.map((l, i) => {
      const x = 26 + (i % 2) * 146, y = 24 + (i >> 1) * 102, f = i === s.fort;
      return ap(f ? 4 : i, `<rect x="${x}" y="${y}" width="142" height="98" rx="10" class="${f ? 'plein' : 'doux0'}"/>${txt(x + 71, y + 49, l, { c: f ? 'inv' : '' })}`);
    }).join('')),

  pyramide: s => {
    const n = s.n.length, h = 40;
    return svg(n * h + 12, 'Pyramide, de la base au sommet : ' + [...s.n].reverse().join(', '), s.n.map((l, i) => {
      const y = 6 + i * h, a = i * 15, b = (i + 1) * 15, der = i === n - 1;
      return ap(n - 1 - i, `<path d="M${80 - a} ${y} L${80 + a} ${y} L${80 + b - 1} ${y + h - 4} L${80 - b + 1} ${y + h - 4} Z" class="${der ? 'plein' : 'doux1'}"/><path d="M${80 + (a + b) / 2 + 4} ${y + 18} H172" class="rail"/>${txt(178, y + 18, l, { a: 'start', c: der ? 'gras' : '' })}`);
    }).join(''));
  },

  spectre: s => {
    const x = 30 + s.v * 260;
    return svg(176, `Échelle de « ${plat(s.a)} » à « ${plat(s.b)} ». ${s.m} : ${s.ancre ? 'plus près du premier chiffre' : 'au milieu'}`,
      (s.ancre ? '' : ap(1, '<path d="M60 112 C120 112 120 52 160 52 C200 52 200 112 260 112 Z" class="doux1"/>')) +
      `<path d="M30 112 H290" class="rail"/>` +
      ap(0, `<circle cx="30" cy="112" r="${s.ancre ? 11 : 6}" class="${s.ancre ? 'trait plein2' : 'boite'}"/>${txt(44, 146, s.a)}`) +
      ap(0, `<circle cx="290" cy="112" r="6" class="boite"/>${txt(272, 146, s.b)}`) +
      (s.ancre ? ap(1, `<path d="M276 96 C240 66 190 66 ${x + 18} 92 M${x + 20} 78 L${x + 16} 93 L${x + 31} 91" class="trait"/>`) : '') +
      ap(2, `<circle cx="${x}" cy="112" r="10" class="plein"/>${txt(s.ancre ? x + 10 : x, s.ancre ? 48 : 32, s.m, { c: 'gras' })}`));
  },

  courbes: s => svg(216, `${s.y} selon le temps : ${s.l.map(l => l.n).join(' ; ')}`,
    `<g transform="translate(26 6)"><path d="M0 0 V172 H284" class="rail"/>${s.l.map((l, i) => ap(i * 2, `<path d="${l.d}" class="${l.fort ? 'trait epais' : 'trait gris'}"/>${txt(...l.p, l.n, { c: l.fort ? 'teinte' : 'axe' })}`)).join('')}${txt(284, 190, s.x, { c: 'axe', a: 'end' })}</g><g transform="translate(10 92) rotate(-90)">${txt(0, 0, s.y, { c: 'axe' })}</g>`),

  perte: () => svg(226, 'Courbe de ressenti : une perte de 100 euros descend environ deux fois plus bas qu’un gain de 100 euros ne monte',
    `<path d="M160 10 V216 M20 92 H300" class="rail"/>` +
    ap(0, `<path d="M160 92 C185 62 220 50 290 44" class="trait epais"/><circle cx="240" cy="50.500" r="6" class="plein"/>${txt(246, 28, 'Gagner 100 €')}`) +
    ap(2, `<path d="M160 92 C135 150 100 168 30 182" class="trait epais rouge"/><circle cx="80" cy="170" r="6" class="rougep"/>${txt(84, 202, 'Perdre 100 €', { c: 'gras' })}`) +
    txt(152, 14, 'Plaisir', { c: 'axe', a: 'end' }) + txt(168, 210, 'Douleur', { c: 'axe', a: 'start' })),

  aires: () => svg(208, 'Deux rectangles de même surface : 4 heures distraites, 2 heures concentrées',
    ap(0, `<rect x="10" y="102" width="160" height="50" rx="6" class="doux1"/>${txt(90, 127, 'Même travail')}${txt(90, 172, '4 h, distrait')}`) +
    ap(2, `<rect x="216" y="52" width="80" height="100" rx="6" class="plein"/>${txt(256, 102, 'Même|travail', { c: 'inv' })}${txt(256, 172, '2 h, concentré')}`) +
    txt(160, 198, 'Largeur : temps. Hauteur : concentration.', { c: 'axe' }) + txt(160, 20, 'Temps × concentration', { c: 'gras' })),

  curseur: () => {
    const X = d => 10 + d / 365 * 300, Y = v => 150 - v / 38 * 138;
    const c = r => Array.from({ length: 74 }, (_, i) => `${i ? 'L' : 'M'}${X(i * 5).toFixed(1)} ${Y(r ** (i * 5)).toFixed(1)}`).join('');
    return `<div class="curseur">${svg(160, 'Deux courbes sur un an : plus 1 % par jour monte à 37,8 ; moins 1 % par jour descend presque à zéro',
      `<path d="M10 150 H310" class="rail"/><path d="${c(.99)}" class="trait gris"/><path d="${c(1.01)}" class="trait epais"/><circle id="pt-haut" r="7" class="plein"/><circle id="pt-bas" r="5" class="grisp"/>`)}
      <div class="res"><p><b id="v-haut"></b><span>+1 % par jour</span></p><p><b id="v-bas"></b><span>−1 % par jour</span></p></div>
      <label for="jours">Après <output id="v-jours" for="jours"></output></label><input type="range" id="jours" min="0" max="365" value="180"></div>`;
  },
};
function brancherCurseur() {
  const r = document.getElementById('jours'); if (!r) return;
  const f = v => v.toLocaleString('fr-FR', { maximumFractionDigits: v < 1 ? 2 : 1 });
  const maj = () => {
    const d = +r.value, a = 1.01 ** d, b = .99 ** d, x = 10 + d / 365 * 300;
    for (const [id, v] of [['pt-haut', a], ['pt-bas', b]]) { const p = document.getElementById(id); p.setAttribute('cx', x); p.setAttribute('cy', 150 - v / 38 * 138); }
    document.getElementById('v-haut').textContent = '× ' + f(a);
    document.getElementById('v-bas').textContent = '× ' + f(b);
    document.getElementById('v-jours').textContent = d + (d > 1 ? ' jours' : ' jour');
  };
  r.oninput = maj; maj();
}
const schema = s => SCHEMAS[s.type](s);

/* Motifs de couverture : formes blanches simples, jamais la couverture de l’éditeur. */
const MOTIFS = {
  marches: '<path d="M8 92V76h21V60h21V42h21V20h21v72Z"/>',
  cible: '<path fill-rule="evenodd" d="M50 8a42 42 0 1 1 0 84 42 42 0 0 1 0-84Zm0 12a30 30 0 1 0 0 60 30 30 0 0 0 0-60Z"/><circle cx="50" cy="50" r="15"/>',
  boite: '<path d="M10 56h22l6 12h24l6-12h22v28a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8Z"/><path d="M44 8h12v24h14L50 52 30 32h14Z"/>',
  ondes: '<path d="M8 26c14-14 28-14 42 0s28 14 42 0v12c-14 14-28 14-42 0s-28-14-42 0Z" opacity=".45"/><path d="M8 48c14-14 28-14 42 0s28 14 42 0v12c-14 14-28 14-42 0s-28-14-42 0Z" opacity=".7"/><path d="M8 70c14-14 28-14 42 0s28 14 42 0v22H8Z"/>',
  pyramide: '<path d="M50 8 62 32H38Z"/><path d="M35 38h30l12 24H23Z" opacity=".7"/><path d="M20 68h60l12 24H8Z"/>',
  bulles: '<path d="M16 10h44a8 8 0 0 1 8 8v22a8 8 0 0 1-8 8H32L18 60V48h-2a8 8 0 0 1-8-8V18a8 8 0 0 1 8-8Z"/><path d="M76 42h8a8 8 0 0 1 8 8v22a8 8 0 0 1-8 8h-2v12L68 80H44a8 8 0 0 1-8-8v-9l5-7h19a16 16 0 0 0 16-14Z" opacity=".65"/>',
  deux: '<path d="M46 8v84A42 42 0 0 1 46 8Z"/><path d="M54 8a42 42 0 0 1 0 84V76a26 26 0 0 0 0-52Z" opacity=".65"/><circle cx="60" cy="50" r="12"/>',
  fenetre: '<path fill-rule="evenodd" d="M18 8h64a8 8 0 0 1 8 8v68a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8V16a8 8 0 0 1 8-8Zm4 12v26h22V20Zm34 0v26h22V20ZM22 56v24h22V56Zm34 0v24h22V56Z"/>',
};
