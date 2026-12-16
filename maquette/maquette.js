const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const IC = {
  maison: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  livres: '<path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/>',
  revoir: '<path d="M3 12a9 9 0 0 1 9-9 9.750 9.750 0 0 1 6.740 2.740L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.750 9.750 0 0 1-6.740-2.740L3 16"/><path d="M8 16H3v5"/>',
  signet: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
  croix: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>', coche: '<path d="M20 6 9 17l-5-5"/>',
  gauche: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>', droite: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  auto: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>',
  soleil: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.930 4.930l1.410 1.410M17.660 17.660l1.410 1.410M2 12h2M20 12h2M6.340 17.660l-1.410 1.410M19.070 4.930l-1.410 1.410"/>',
  lune: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const livre = id => LIVRES.find(b => b.id === id);
const nom = b => b.court || b.titre;
const mots = b => [b.these, ...b.idees.flatMap(i => [i.t, i.x]), b.limites, b.action].join(' ').split(/\s+/).length;
const min = b => Math.ceil(mots(b) / 180) + 1; /* 180 mots par minute, plus le temps de regarder les schémas */

/* État : sur l’appareil. La maquette démarre avec des données d’essai. */
const CLE = 'quintet:maquette', JOUR = 864e5, PALIERS = [1, 3, 7, 21, 60];
const essai = () => ({ lus: { habitudes: 1, candor: 1 }, pos: { deep: 3 }, garde: ['habitudes:2', 'candor:0', 'deep:2'], actions: [{ id: 'habitudes', fait: true }, { id: 'candor', fait: false }],
  cartes: Object.fromEntries(['habitudes', 'candor'].flatMap(id => livre(id).idees.map((_, i) => [`${id}:${i}`, { n: 0, du: i < 2 ? 0 : Date.now() + (i - 1) * JOUR }]))) });
const vide = () => ({ lus: {}, pos: {}, garde: [], actions: [], cartes: {} });
let E; try { E = JSON.parse(localStorage.getItem(CLE)) || essai(); } catch { E = essai(); }
const sauve = () => { try { localStorage.setItem(CLE, JSON.stringify(E)); } catch { /* stockage refusé */ } };
const dues = () => Object.keys(E.cartes).filter(k => E.cartes[k].du <= Date.now());
const carteDe = k => { const [id, i] = k.split(':'); return { b: livre(id), i: +i, idee: livre(id).idees[i] }; };

const couv = (b, lue) => `<div class="couv" data-sujet="${b.theme}" ${lue ? '' : 'aria-hidden="true"'}><b>${ech(nom(b))}</b><small>${ech(b.auteur)}</small><svg viewBox="0 0 100 100" aria-hidden="true">${MOTIFS[b.motif]}</svg></div>`;
const tuile = b => `<a class="livre" href="#livre/${b.id}">${couv(b, true)}<span class="pt att"><span>${THEMES[b.theme]}</span>${E.lus[b.id] ? `<span class="lu">${ic('coche')}Lu</span>` : `<span>${min(b)}&nbsp;min</span>`}</span></a>`;
const boite = s => `<div class="schbox">${schema(s)}</div>`;
const btGarde = k => `<button class="ui-btn ui-btn--ghost ui-btn--icon garde" type="button" data-garde="${k}" aria-pressed="${E.garde.includes(k)}" aria-label="Garder cette idée">${ic('signet')}</button>`;

/* Écrans */
const VUES = {
  aujourdhui() {
    const enCours = LIVRES.find(b => E.pos[b.id] && !E.lus[b.id]), n = dues().length, reste = LIVRES.filter(b => !E.lus[b.id] && b !== enCours);
    const toutes = LIVRES.flatMap(b => b.idees.map((idee, i) => ({ b, idee, i }))).filter(o => o.idee.s.type !== 'curseur');
    const { b, idee, i } = toutes[Math.floor(Date.now() / JOUR) * 7 % toutes.length];
    return `<h1 tabindex="-1">Aujourd’hui</h1>
    ${enCours ? `<section class="reprise" data-sujet="${enCours.theme}">${couv(enCours)}<div class="pile"><div><h2>${ech(nom(enCours))}</h2><p class="pt att">${ech(enCours.auteur)}</p></div><div class="barre" role="progressbar" aria-label="Avancement" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${E.pos[enCours.id] * 10}"><i style="width:${E.pos[enCours.id] * 10}%"></i></div><a class="ui-btn" href="#lire/${enCours.id}/${E.pos[enCours.id]}">Reprendre la lecture</a></div></section>` : ''}
    ${n ? `<section class="ligne entre"><div><h2>${n} idée${n > 1 ? 's' : ''} à revoir</h2><p class="pt att">Environ ${Math.ceil(n / 3)}&nbsp;min</p></div><a class="ui-btn ui-btn--outline" href="#reviser">Réviser</a></section>` : ''}
    <section class="pile" data-sujet="${b.theme}"><h2>Une idée pour aujourd’hui</h2><div class="jour">${boite(idee.s)}<div class="pile"><h3 style="font-size:20px">${ech(idee.t)}</h3><p>${ech(idee.x)}</p><p class="pt att">${ech(nom(b))}, ${ech(b.auteur)}</p><div class="ligne"><a class="ui-btn ui-btn--outline" href="#livre/${b.id}">Voir le livre</a>${btGarde(b.id + ':' + i)}</div></div></div></section>
    ${reste.length ? `<section class="pile"><h2>Pas encore lus</h2><div class="grille">${reste.slice(0, 4).map(tuile).join('')}</div></section>` : ''}`;
  },
  livres() {
    return `<h1 tabindex="-1">Livres</h1><div class="pile"><label class="ui-label" for="cherche">Chercher un titre, un auteur ou une idée</label><input class="ui-input" id="cherche" type="search" autocomplete="off">
    <div class="filtres" role="group" aria-label="Sujet"><button class="filtre" type="button" data-f="" aria-pressed="true">Tous</button>${Object.entries(THEMES).map(([k, v]) => `<button class="filtre" type="button" data-f="${k}" aria-pressed="false">${v}</button>`).join('')}</div></div>
    <p class="pt att" id="compte" role="status"></p><div class="grille" id="grille"></div>`;
  },
  livre(id) {
    const b = livre(id), p = E.pos[id] && !E.lus[id] ? E.pos[id] : 0;
    return `<a class="ui-btn ui-btn--ghost ui-btn--sm" style="justify-self:start;margin-left:-12px" href="#livres">${ic('gauche')}Livres</a>
    <article class="fiche" data-sujet="${b.theme}">${couv(b)}<div class="pile" style="gap:24px"><div class="pile"><p class="sujet">${THEMES[b.theme]}</p><h1 tabindex="-1">${ech(b.titre)}</h1><p class="att">${ech(b.auteur)}, ${b.annee}. ${min(b)}&nbsp;min de lecture.</p></div>
    <p class="these">${ech(b.these)}</p><a class="ui-btn ui-btn--lg" style="justify-self:start" href="#lire/${id}/${p}">${p ? 'Reprendre la lecture' : E.lus[id] ? 'Relire le résumé' : 'Lire le résumé'}</a>
    <div class="pile" style="gap:4px"><h2>Pour vous si</h2><p>${ech(b.pour)}</p></div>
    <div><h2>Les 5 idées</h2><ol class="plan">${b.idees.map((i, k) => `<li><a href="#lire/${id}/${k + 1}"><b>${k + 1}</b><span>${ech(i.t)}</span></a></li>`).join('')}</ol></div>
    <p class="pt att">Résumé original, sans lien avec l’auteur ni l’éditeur. Il ne remplace pas le livre.</p></div></article>`;
  },
  lire(id, pas) {
    const b = livre(id), n = +pas || 0; let c, suite = 'Suivant', k = n >= 1 && n <= 5 ? `${id}:${n - 1}` : '';
    if (n === 0) c = `<div class="carte deux">${couv(b)}<div class="pile"><p class="sujet">En une phrase</p><h1 tabindex="-1">${ech(b.these)}</h1><p class="att">${ech(nom(b))}, ${ech(b.auteur)}</p></div></div>`, suite = 'Voir les 5 idées';
    else if (n <= 5) { const i = b.idees[n - 1]; c = `<div class="carte deux">${boite(i.s)}<div class="pile"><p class="sujet">Idée ${n} sur 5</p><h1 tabindex="-1">${ech(i.t)}</h1><p class="corps">${ech(i.x)}</p></div></div>`; }
    else if (n === 6) c = `<div class="carte revue"><p class="sujet">À prendre avec recul</p><h1 tabindex="-1">Les limites du livre</h1><p class="corps">${ech(b.limites)}</p></div>`, suite = 'Passer au quiz';
    else if (n <= 8) { const q = b.quiz[n - 7]; c = `<div class="carte revue"><p class="sujet">Question ${n - 6} sur 2</p><h1 tabindex="-1">${ech(q.q)}</h1><div class="choix">${q.r.map((r, j) => `<button type="button" data-rep="${j}"><span>${ech(r)}</span></button>`).join('')}</div><p class="corps" id="expl" role="status"></p></div>`; }
    else {
      if (!E.lus[id]) { E.lus[id] = Date.now(); b.idees.forEach((_, i) => { E.cartes[`${id}:${i}`] ??= { n: 0, du: Date.now() + JOUR }; }); }
      const pris = E.actions.some(a => a.id === id);
      c = `<div class="carte revue"><p class="sujet">À faire</p><h1 tabindex="-1">${ech(b.action)}</h1><p class="corps att">Les 5 idées reviendront en révision à partir de demain.</p><button class="ui-btn ui-btn--outline" style="justify-self:start" type="button" id="prendre" ${pris ? 'disabled' : ''}>${pris ? 'Dans votre carnet' : 'Ajouter à mon carnet'}</button></div>`, suite = 'Terminer';
    }
    if (n < 9) E.pos[id] = n; else delete E.pos[id];
    sauve();
    return `<div class="lecteur" data-sujet="${b.theme}"><div><div class="lhaut"><a class="ui-btn ui-btn--ghost ui-btn--icon" href="#livre/${id}" aria-label="Fermer la lecture">${ic('croix')}</a><p>${ech(nom(b))}</p>${k ? btGarde(k) : ''}</div><div class="segs" role="progressbar" aria-label="Avancement" aria-valuemin="1" aria-valuemax="10" aria-valuenow="${n + 1}">${Array.from({ length: 10 }, (_, i) => `<i class="${i <= n ? 'ok' : ''}"></i>`).join('')}</div></div>${c}
    <div class="lbas">${n ? `<button class="ui-btn ui-btn--outline ui-btn--lg" type="button" data-va="${n - 1}">Précédent</button>` : ''}<button class="ui-btn ui-btn--lg" type="button" data-va="${n + 1}">${suite}</button></div></div>`;
  },
  reviser() {
    const l = dues();
    if (!l.length) { const p = Object.values(E.cartes).map(c => c.du).sort((a, b) => a - b)[0];
      return `<h1 tabindex="-1">Réviser</h1><div class="pile"><p>${p ? `Rien à revoir aujourd’hui. Prochaine idée ${new Date(p).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}.` : 'Les idées d’un livre arrivent ici le lendemain de sa lecture.'}</p><a class="ui-btn ui-btn--outline" style="justify-self:start" href="#livres">Choisir un livre</a></div>`; }
    const k = l[0], { b, idee } = carteDe(k);
    return `<div class="revue pile" style="gap:20px" data-sujet="${b.theme}"><div class="ligne entre"><h1 tabindex="-1">Réviser</h1><p class="att">${l.length} restante${l.length > 1 ? 's' : ''}</p></div>
    <section class="ui-card"><p class="sujet">${ech(nom(b))}</p><h2 style="font-size:20px">${ech(idee.q)}</h2><div id="reponse" hidden class="pile">${boite(idee.s)}<h3>${ech(idee.t)}</h3><p>${ech(idee.x)}</p></div></section>
    <button class="ui-btn ui-btn--lg" type="button" id="montrer">Voir la réponse</button>
    <div class="duo" id="juger" hidden><button class="ui-btn ui-btn--outline ui-btn--lg" type="button" data-juge="0" data-k="${k}">À revoir</button><button class="ui-btn ui-btn--lg" type="button" data-juge="1" data-k="${k}">Je savais</button></div></div>`;
  },
  carnet() {
    return `<h1 tabindex="-1">Carnet</h1>
    <section><h2>À faire</h2>${E.actions.length ? `<ul class="faire">${E.actions.map((a, i) => `<li><label><input type="checkbox" data-fait="${i}" ${a.fait ? 'checked' : ''}><span><b>${ech(livre(a.id).action)}</b><span class="pt att">${ech(nom(livre(a.id)))}</span></span></label></li>`).join('')}</ul>` : '<p class="att">Chaque résumé se termine par une action à ajouter ici.</p>'}</section>
    <section><h2>Idées gardées</h2>${E.garde.length ? `<ul>${E.garde.map(k => { const { b, i, idee } = carteDe(k); return `<li class="idee"><a href="#lire/${b.id}/${i + 1}"><b>${ech(idee.t)}</b><span class="pt att">${ech(nom(b))}</span></a>${btGarde(k)}</li>`; }).join('')}</ul>` : '<p class="att">Touchez le signet d’une idée pour la garder.</p>'}</section>
    <div class="pile"><p class="pt att">Vos données restent sur cet appareil.</p><div class="ligne"><button class="ui-btn ui-btn--outline ui-btn--sm" type="button" data-raz="vide">Voir l’appli vide</button><button class="ui-btn ui-btn--outline ui-btn--sm" type="button" data-raz="essai">Remettre les données d’essai</button></div></div>`;
  },
};

/* Routage */
const ONGLETS = [['aujourdhui', 'Aujourd’hui', 'maison'], ['livres', 'Livres', 'livres'], ['reviser', 'Réviser', 'revoir'], ['carnet', 'Carnet', 'signet']];
function rendre(premier) {
  let [v, ...a] = location.hash.slice(1).split('/');
  if (!Object.hasOwn(VUES, v) || (['livre', 'lire'].includes(v) && !livre(a[0]))) v = 'aujourdhui';
  if (v === 'lire') a[1] = Math.min(9, Math.max(0, +a[1] || 0));
  document.body.classList.toggle('lit', v === 'lire');
  $('#contenu').innerHTML = VUES[v](...a);
  const n = dues().length, actif = v === 'livre' ? 'livres' : v;
  $('.nav').innerHTML = ONGLETS.map(([h, t, i]) => `<a href="#${h}" ${h === actif ? 'aria-current="page"' : ''}>${ic(i)}<span>${t}</span>${h === 'reviser' && n ? `<span class="nb" aria-label="${n} à revoir">${n}</span>` : ''}</a>`).join('');
  if (v === 'livres') filtrer();
  brancherCurseur();
  scrollTo(0, 0);
  document.title = ($('h1')?.textContent || '') + ' | Quintet';
  if (premier !== true) $('h1')?.focus({ preventScroll: true });
}
const sansAccent = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/’/g, "'");
function filtrer() {
  const q = sansAccent($('#cherche').value.trim()), f = $('.filtre[aria-pressed=true]').dataset.f;
  const l = LIVRES.filter(b => (!f || b.theme === f) && sansAccent([b.titre, b.auteur, ...b.idees.map(i => i.t)].join(' ')).includes(q));
  $('#grille').innerHTML = l.map(tuile).join('');
  $('#compte').textContent = l.length ? `${l.length} livre${l.length > 1 ? 's' : ''}` : 'Aucun livre trouvé. Essayez un autre mot ou un autre sujet.';
}
const va = n => { const id = location.hash.split('/')[1]; if (n > 9) location.hash = '#livre/' + id; else if (n >= 0) location.replace(`#lire/${id}/${n}`); };

addEventListener('hashchange', rendre);
document.addEventListener('input', e => { if (e.target.id === 'cherche') filtrer(); });
document.addEventListener('change', e => { const i = e.target.dataset.fait; if (i !== undefined) { E.actions[i].fait = e.target.checked; sauve(); } });
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.va) va(+d.va);
  else if (d.f !== undefined) { $$('.filtre').forEach(x => x.setAttribute('aria-pressed', x === b)); filtrer(); }
  else if (d.garde) { const i = E.garde.indexOf(d.garde); i < 0 ? E.garde.push(d.garde) : E.garde.splice(i, 1); sauve(); b.setAttribute('aria-pressed', i < 0); }
  else if (d.rep) {
    const [, id, n] = location.hash.split('/'), q = livre(id).quiz[n - 7];
    $$('[data-rep]').forEach((x, j) => { x.disabled = true; if (j === q.ok) { x.classList.add('bon'); x.insertAdjacentHTML('beforeend', ic('coche')); } else if (x === b) { x.classList.add('faux'); x.insertAdjacentHTML('beforeend', ic('croix')); } });
    $('#expl').textContent = typo((+d.rep === q.ok ? 'Oui. ' : 'Non. ') + q.p);
  }
  else if (b.id === 'prendre') { E.actions.push({ id: location.hash.split('/')[1], fait: false }); sauve(); b.disabled = true; b.textContent = 'Dans votre carnet'; }
  else if (b.id === 'montrer') { b.hidden = true; $('#reponse').hidden = $('#juger').hidden = false; $('#juger button').focus({ preventScroll: true }); }
  else if (d.juge) { const c = E.cartes[d.k]; c.n = +d.juge ? Math.min(c.n + 1, PALIERS.length - 1) : 0; c.du = Date.now() + PALIERS[c.n] * JOUR; sauve(); rendre(); }
  else if (d.raz) { E = d.raz === 'vide' ? vide() : essai(); sauve(); location.hash = '#aujourdhui'; }
});
/* Lecture : flèches du clavier et balayage */
const pas = () => document.body.classList.contains('lit') ? +(location.hash.split('/')[2] || 0) : null;
addEventListener('keydown', e => {
  if (pas() === null || e.target.matches('input')) return;
  if (e.key === 'ArrowRight' && pas() < 9) va(pas() + 1); if (e.key === 'ArrowLeft') va(pas() - 1); if (e.key === 'Escape') location.hash = '#livre/' + location.hash.split('/')[1];
});
let t0 = null;
addEventListener('touchstart', e => { t0 = pas() !== null && e.touches.length === 1 && !e.target.closest('input') ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
addEventListener('touchend', e => {
  if (!t0) return; const x = e.changedTouches[0].clientX - t0[0], y = e.changedTouches[0].clientY - t0[1]; t0 = null;
  if (Math.abs(x) > 60 && Math.abs(x) > 2 * Math.abs(y) && (x > 0 || pas() < 9)) va(pas() + (x < 0 ? 1 : -1));
});

/* Thème commun aux outils */
const racine = document.documentElement, bt = $('#bouton-theme');
const majTheme = () => {
  const t = racine.dataset.theme || '';
  bt.innerHTML = ic({ '': 'auto', light: 'soleil', dark: 'lune' }[t]);
  bt.setAttribute('aria-label', `Thème : ${{ '': 'celui du système', light: 'clair', dark: 'sombre' }[t]}. Changer de thème`);
  $('[name=theme-color]').content = getComputedStyle(racine).getPropertyValue('--theme-color').trim();
};
bt.onclick = () => {
  const l = ['', 'light', 'dark'], t = l[(l.indexOf(racine.dataset.theme || '') + 1) % 3];
  if (t) racine.dataset.theme = t; else delete racine.dataset.theme;
  try { t ? localStorage.setItem('skazy-outils:theme', t) : localStorage.removeItem('skazy-outils:theme'); } catch { /* stockage refusé */ }
  majTheme();
};
majTheme();
rendre(true);
