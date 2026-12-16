import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { BoutonGarder, Couverture } from '../app/composants';
import { changer, etat } from '../app/etat';
import { Icone } from '../app/icones';
import { dernierPas, etapeDe, nomCourt, parties } from '../domaine/lecture.ts';
import { cle, finir, PAR_JOUR } from '../domaine/sauvegarde.ts';
import type { Livre, Question } from '../domaine/types.ts';
import { Schema } from '../schemas/Schema';

/** Change de pas sans remplir l’historique : le bouton retour sort de la lecture. */
function aller(l: Livre, pas: number): void {
  if (pas < 0) return;
  location.replace(pas > dernierPas(l) ? `#livre/${l.id}` : `#lire/${l.id}/${pas}`);
}

type Choix = number | null;

function Quiz({ q, rang, total, choix, setChoix }: { q: Question; rang: number; total: number; choix: Choix; setChoix: (c: Choix) => void }) {
  return (
    <div class="carte revue">
      <p class="sujet">{`Question ${rang + 1} sur ${total}`}</p>
      <h1 tabIndex={-1}>{q.q}</h1>
      <div class="choix">
        {q.r.map((r, i) => {
          const bon = choix !== null && i === q.ok;
          const faux = choix === i && i !== q.ok;
          return (
            <button key={r} type="button" class={bon ? 'bon' : faux ? 'faux' : ''} aria-disabled={choix !== null} aria-pressed={choix === i} onClick={() => choix === null && setChoix(i)}>
              <span>{r}</span>
              {bon && <Icone nom="coche" />}
              {faux && <Icone nom="croix" />}
            </button>
          );
        })}
      </div>
      <p class="corps" role="status">
        {choix !== null && `${choix === q.ok ? 'Oui.' : `Non, c’est « ${q.r[q.ok] ?? ''} ».`} ${q.p}`}
      </p>
    </div>
  );
}

function Action({ l }: { l: Livre }) {
  const pris = etat.value.actions.some((a) => a.id === l.id);
  return (
    <div class="carte revue">
      <p class="sujet">À faire</p>
      <h1 tabIndex={-1}>{l.action}</h1>
      <p class="corps att">{`Les ${l.idees.length} idées du livre reviennent dans Réviser dès le lendemain de la lecture${l.idees.length > PAR_JOUR ? `, ${PAR_JOUR} par jour au plus` : ''}.`}</p>
      <button type="button" class="ui-btn ui-btn--outline auto" aria-pressed={pris} onClick={() => changer({ actions: pris ? etat.value.actions.filter((a) => a.id !== l.id) : [...etat.value.actions, { id: l.id, fait: false }] })}>
        <Icone nom={pris ? 'coche' : 'plus'} />
        {pris ? 'Dans votre carnet' : 'Ajouter à mon carnet'}
      </button>
    </div>
  );
}

function Pas({ l, pas, choix, setChoix }: { l: Livre; pas: number; choix: Choix; setChoix: (c: Choix) => void }) {
  const e = etapeDe(l, pas);
  if (e.genre === 'idee') {
    const i = l.idees[e.rang];
    const partie = parties(l).findLast((p) => (p.idees[0]?.rang ?? 0) <= e.rang)?.nom;
    if (!i) return null;
    return (
      <div class="carte deux">
        <Schema s={i.s} />
        <div class="pile">
          <p class="sujet">{`${partie ? `${partie}. ` : ''}Idée ${e.rang + 1} sur ${l.idees.length}`}</p>
          <h1 tabIndex={-1}>{i.t}</h1>
          <p class="corps">{i.x}</p>
        </div>
      </div>
    );
  }
  if (e.genre === 'question') {
    const q = l.quiz[e.rang];
    return q ? <Quiz q={q} rang={e.rang} total={l.quiz.length} choix={choix} setChoix={setChoix} /> : null;
  }
  if (e.genre === 'limites')
    return (
      <div class="carte revue">
        <p class="sujet">À prendre avec recul</p>
        <h1 tabIndex={-1}>Les limites du livre</h1>
        <p class="corps">{l.limites}</p>
      </div>
    );
  if (e.genre === 'action') return <Action l={l} />;
  return (
    <div class="carte deux">
      <Couverture l={l} />
      <div class="pile">
        <p class="sujet">En une phrase</p>
        <h1 tabIndex={-1}>{l.these}</h1>
        <p class="att">{`${nomCourt(l)}, ${l.auteur}`}</p>
      </div>
    </div>
  );
}

const SUITE = { phrase: 'Commencer', idee: 'Suivant', limites: 'Passer au quiz', question: 'Suivant', action: 'Terminer' };

export function Lecteur({ l, pas }: { l: Livre; pas: number }) {
  const depart = useRef<[number, number] | null>(null);
  const e = etapeDe(l, pas);
  const dernier = dernierPas(l);
  const idee = e.genre === 'idee' ? l.idees[e.rang] : undefined;
  const [choix, setChoix] = useState<Choix>(null);
  const sansReponse = e.genre === 'question' && choix === null;

  // Avant l’affichage : quitter aussitôt la carte ne doit pas perdre le pas atteint.
  useLayoutEffect(() => {
    if (pas === dernier) changer(finir(etat.value, l, Date.now()));
    else if (pas > 0 && !etat.value.lus[l.id]) {
      // Remis en fin de liste : « Reprendre » propose le dernier livre ouvert.
      const reste = Object.entries(etat.value.pos).filter(([k]) => k !== l.id);
      changer({ pos: Object.fromEntries([...reste, [l.id, pas]]) });
    }
    const clavier = (ev: KeyboardEvent) => {
      if (ev.altKey || ev.ctrlKey || ev.metaKey || ev.target instanceof HTMLInputElement) return;
      if (ev.key === 'ArrowRight' && pas < dernier) aller(l, pas + 1);
      else if (ev.key === 'ArrowLeft') aller(l, pas - 1);
      else if (ev.key === 'Escape') aller(l, dernier + 1);
    };
    addEventListener('keydown', clavier);
    return () => removeEventListener('keydown', clavier);
  }, []);

  return (
    <div
      class="lecteur"
      data-sujet={l.theme}
      onTouchStart={(ev) => {
        const t = ev.touches[0];
        depart.current = t && ev.touches.length === 1 && !(ev.target instanceof HTMLInputElement) ? [t.clientX, t.clientY] : null;
      }}
      onTouchEnd={(ev) => {
        const t = ev.changedTouches[0];
        if (!t || !depart.current) return;
        const x = t.clientX - depart.current[0];
        const y = t.clientY - depart.current[1];
        depart.current = null;
        if (Math.abs(x) > 60 && Math.abs(x) > 2 * Math.abs(y) && (x > 0 || pas < dernier)) aller(l, pas + (x < 0 ? 1 : -1));
      }}
    >
      <div class="lentete">
        <div class="lhaut">
          <button type="button" class="ui-btn ui-btn--ghost ui-btn--icon" aria-label="Fermer la lecture" title="Fermer la lecture" onClick={() => aller(l, dernier + 1)}>
            <Icone nom="croix" />
          </button>
          <p>{nomCourt(l)}</p>
          {idee && <BoutonGarder k={cle(l, idee)} />}
        </div>
        <div class={dernier > 15 ? 'segs serre' : 'segs'} role="progressbar" aria-label="Avancement" aria-valuemin={1} aria-valuemax={dernier + 1} aria-valuenow={pas + 1}>
          {Array.from({ length: dernier + 1 }, (_, i) => (
            <i key={i} class={i <= pas ? 'ok' : ''} />
          ))}
        </div>
      </div>
      <Pas l={l} pas={pas} choix={choix} setChoix={setChoix} />
      <div class="lbas">
        {pas > 0 && (
          <button type="button" class="ui-btn ui-btn--outline ui-btn--lg" onClick={() => aller(l, pas - 1)}>
            Précédent
          </button>
        )}
        <button type="button" class={`ui-btn ui-btn--lg${sansReponse ? ' ui-btn--outline' : ''}`} onClick={() => aller(l, pas + 1)}>
          {sansReponse ? 'Passer' : SUITE[e.genre]}
        </button>
      </div>
    </div>
  );
}
