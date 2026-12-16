import { signal } from '@preact/signals';
import { Couverture, Tuile } from '../app/composants';
import { etat, maintenant } from '../app/etat';
import { Icone } from '../app/icones';
import { aLire, chercher, minutes, parties } from '../domaine/lecture.ts';
import { pasEnRevision, prochaine, quand } from '../domaine/sauvegarde.ts';
import { SUJETS, type Livre } from '../domaine/types.ts';
import { LIVRES } from '../donnees/livres.ts';

// Gardés le temps de la visite : le retour depuis une fiche retrouve la même liste.
const recherche = signal('');
const sujet = signal('');

export function Livres() {
  const l = chercher(LIVRES, recherche.value, sujet.value);
  return (
    <>
      <h1 tabIndex={-1}>Livres</h1>
      <div class="pile">
        <label class="ui-label" for="cherche">
          Chercher un titre, un auteur ou une idée
        </label>
        <input id="cherche" class="ui-input" type="search" autocomplete="off" value={recherche.value} onInput={(e) => (recherche.value = e.currentTarget.value)} />
        <div class="filtres" role="group" aria-label="Sujet">
          {[['', 'Tous'] as const, ...Object.entries(SUJETS)].map(([k, nom]) => (
            <button key={k} type="button" class="filtre" aria-pressed={sujet.value === k} onClick={() => (sujet.value = k)}>
              {nom}
            </button>
          ))}
        </div>
      </div>
      <section class="pile" aria-label="Résultats">
        <p class="pt att" role="status">
          {l.length ? `${l.length} ${l.length > 1 ? 'livres' : 'livre'}` : 'Aucun livre trouvé. Essayez un autre mot ou un autre sujet.'}
        </p>
        {l.length === 0 && (
          <button
            type="button"
            class="ui-btn ui-btn--outline auto"
            onClick={() => {
              recherche.value = '';
              sujet.value = '';
              document.getElementById('cherche')?.focus();
            }}
          >
            Tout afficher
          </button>
        )}
        <div class="grille">
          {l.map((x) => (
            <Tuile key={x.id} l={x} />
          ))}
        </div>
      </section>
    </>
  );
}

export function Fiche({ l }: { l: Livre }) {
  const lu = Boolean(etat.value.lus[l.id]);
  const pas = lu ? 0 : (etat.value.pos[l.id] ?? 0);
  const date = prochaine(etat.value, l.id);
  const ajoutees = lu ? pasEnRevision(etat.value, l).length : 0;
  const suite = lu ? aLire(LIVRES, etat.value, l.theme).slice(0, 3) : [];
  return (
    <>
      <a class="ui-btn ui-btn--ghost ui-btn--sm retour" href="#livres">
        <Icone nom="gauche" />
        Livres
      </a>
      <article class="fiche" data-sujet={l.theme}>
        <Couverture l={l} />
        <div class="pile fiche-tete">
          <p class="sujet">{SUJETS[l.theme]}</p>
          <h1 tabIndex={-1}>{l.titre}</h1>
          <p class="att">{`${l.auteur}, ${l.annee}. ${l.idees.length} idées, ${minutes(l)} min de lecture.`}</p>
        </div>
        <div class="pile large fiche-corps">
          {lu && (
            <div class="fini">
              <Icone nom="coche" />
              <p>
                <b>Résumé lu.</b>{' '}
                {date !== null && (date <= maintenant.value ? <a href="#reviser">Ses idées sont à revoir.</a> : `Ses idées reviennent dans Réviser ${quand(date, maintenant.value)}.`)}
                {ajoutees > 0 && ` Depuis, ${ajoutees} ${ajoutees > 1 ? 'idées ont été ajoutées' : 'idée a été ajoutée'} : relisez le résumé pour ${ajoutees > 1 ? 'les' : 'la'} réviser.`}
              </p>
            </div>
          )}
          <p class="these">{l.these}</p>
          <a class={`ui-btn ui-btn--lg auto${lu ? ' ui-btn--outline' : ''}`} href={`#lire/${l.id}/${pas}`}>
            {pas ? 'Reprendre la lecture' : lu ? 'Relire le résumé' : 'Lire le résumé'}
          </a>
          <div>
            <h2>Pour vous si</h2>
            <p>{l.pour}</p>
          </div>
          <div>
            <h2>{`Les ${l.idees.length} idées`}</h2>
            {parties(l).map((p) => (
              <div key={p.nom} class="partie">
                {p.nom && <h3>{p.nom}</h3>}
                <ol class="plan">
                  {p.idees.map(({ i, rang }) => (
                    <li key={i.k}>
                      <a href={`#lire/${l.id}/${rang + 1}`}>
                        <b>{rang + 1}</b>
                        <span>{i.t}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
          <p class="pt att">
            Résumé original, sans lien avec l’auteur ni l’éditeur. Il ne remplace pas le livre.
            {!l.relu && ' Rédigé avec une IA, pas encore relu par une personne qui connaît le livre.'}
          </p>
        </div>
      </article>
      {suite.length > 0 && (
        <section class="pile">
          <h2>À lire ensuite</h2>
          <div class="grille">
            {suite.map((x) => (
              <Tuile key={x.id} l={x} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
