import { useState } from 'preact/hooks';
import { BoutonGarder } from '../app/composants';
import { changer, etat } from '../app/etat';
import { Icone } from '../app/icones';
import { nomCourt } from '../domaine/lecture.ts';
import { lireCle } from '../domaine/sauvegarde.ts';
import { livre } from '../donnees/livres.ts';

function Action({ id }: { id: string }) {
  const { actions } = etat.value;
  const l = livre(id);
  const a = actions.find((x) => x.id === id);
  // Gardé pour annuler : une action cochée revient cochée.
  const [fait, setFait] = useState(a?.fait ?? false);
  if (!l) return null;
  const basculer = () => changer({ actions: a ? actions.filter((x) => x.id !== id) : [...actions, { id, fait }] });
  const cocher = (v: boolean) => {
    setFait(v);
    changer({ actions: actions.map((x) => (x.id === id ? { ...x, fait: v } : x)) });
  };
  return (
    <li class={a ? '' : 'retire'}>
      <label>
        <input type="checkbox" checked={fait} disabled={!a} onChange={(e) => cocher(e.currentTarget.checked)} />
        <span>
          <b>{l.action}</b>
          <span class="pt att">{a ? nomCourt(l) : 'Retirée du carnet'}</span>
        </span>
      </label>
      <button type="button" class="ui-btn ui-btn--ghost ui-btn--icon" aria-label={a ? 'Retirer cette action' : 'Remettre cette action'} title={a ? 'Retirer cette action' : 'Remettre cette action'} onClick={basculer}>
        <Icone nom={a ? 'croix' : 'revoir'} />
      </button>
    </li>
  );
}

export function Carnet() {
  const { actions, garde } = etat.value;
  // Ce qui est retiré reste affiché le temps de la visite : un second appui annule. Les actions faites viennent après les autres.
  const [vues] = useState(() => ({ actions: [...actions].sort((x, y) => Number(x.fait) - Number(y.fait)).map((a) => a.id), garde }));
  return (
    <>
      <h1 tabIndex={-1}>Carnet</h1>
      <section>
        <h2>À faire</h2>
        {vues.actions.length === 0 && <p class="att">Chaque résumé se termine par une action à ajouter ici.</p>}
        <ul class="faire">
          {vues.actions.map((id) => (
            <Action key={id} id={id} />
          ))}
        </ul>
      </section>
      <section>
        <h2>Idées gardées</h2>
        {vues.garde.length === 0 && <p class="att">Touchez le signet d’une idée pour la garder.</p>}
        <ul>
          {vues.garde.map((k) => {
            const { id, rang } = lireCle(k);
            const l = livre(id);
            const idee = l?.idees[rang];
            if (!l || !idee) return null;
            const la = garde.includes(k);
            return (
              <li key={k} class={`idee${la ? '' : ' retire'}`}>
                <a href={`#lire/${id}/${rang + 1}`}>
                  <b>{idee.t}</b>
                  <span class="pt att">{la ? nomCourt(l) : 'Retirée du carnet'}</span>
                </a>
                <BoutonGarder k={k} />
              </li>
            );
          })}
        </ul>
      </section>
      <p class="pt att">Vos données restent sur cet appareil.</p>
    </>
  );
}
