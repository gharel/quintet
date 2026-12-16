import { BoutonGarder } from '../app/composants';
import { changer, etat } from '../app/etat';
import { nomCourt } from '../domaine/lecture.ts';
import { lireCle } from '../domaine/sauvegarde.ts';
import { livre } from '../donnees/livres.ts';

export function Carnet() {
  const { actions, garde } = etat.value;
  return (
    <>
      <h1 tabIndex={-1}>Carnet</h1>
      <section>
        <h2>À faire</h2>
        {actions.length === 0 && <p class="att">Chaque résumé se termine par une action à ajouter ici.</p>}
        <ul class="faire">
          {actions.map((a) => {
            const l = livre(a.id);
            if (!l) return null;
            return (
              <li key={a.id}>
                <label>
                  <input type="checkbox" checked={a.fait} onChange={(e) => changer({ actions: actions.map((x) => (x.id === a.id ? { ...x, fait: e.currentTarget.checked } : x)) })} />
                  <span>
                    <b>{l.action}</b>
                    <span class="pt att">{nomCourt(l)}</span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </section>
      <section>
        <h2>Idées gardées</h2>
        {garde.length === 0 && <p class="att">Touchez le signet d’une idée pour la garder.</p>}
        <ul>
          {garde.map((k) => {
            const { id, rang } = lireCle(k);
            const l = livre(id);
            const idee = l?.idees[rang];
            if (!l || !idee) return null;
            return (
              <li key={k} class="idee">
                <a href={`#lire/${id}/${rang + 1}`}>
                  <b>{idee.t}</b>
                  <span class="pt att">{nomCourt(l)}</span>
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
