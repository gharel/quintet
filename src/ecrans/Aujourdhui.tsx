import { BoutonGarder, Couverture, Tuile } from '../app/composants';
import { cartesDues, etat, maintenant } from '../app/etat';
import { Icone } from '../app/icones';
import { niveau, serie } from '../domaine/jeu.ts';
import { aLire, dernierPas, ideeDuJour, minutes, nomCourt } from '../domaine/lecture.ts';
import { cle } from '../domaine/sauvegarde.ts';
import type { Livre } from '../domaine/types.ts';
import { LIVRES } from '../donnees/livres.ts';
import { Schema } from '../schemas/Schema';

function Reprise({ l, pas }: { l: Livre; pas: number }) {
  const part = Math.round((pas / dernierPas(l)) * 100);
  return (
    <section class="reprise">
      <Couverture l={l} />
      <div class="pile">
        <div>
          <h2>{nomCourt(l)}</h2>
          <p class="pt att">{l.auteur}</p>
        </div>
        <div class="barre" role="progressbar" aria-label="Avancement" aria-valuemin={0} aria-valuemax={100} aria-valuenow={part}>
          <i style={{ width: `${part}%` }} />
        </div>
        <a class="ui-btn" href={`#lire/${l.id}/${pas}`}>
          Reprendre la lecture
        </a>
      </div>
    </section>
  );
}

/** Aucun livre en cours : un seul livre proposé, pour ne pas avoir à choisir. */
function Depart({ l, premier }: { l: Livre; premier: boolean }) {
  return (
    <section class="pile">
      {premier && <p class="these">L’essentiel d’un livre en quelques minutes, avec un schéma et un court texte par idée.</p>}
      <h2>{premier ? 'Pour commencer' : 'À lire ensuite'}</h2>
      <div class="reprise">
        <Couverture l={l} />
        <div class="pile">
          <div>
            <h3 class="grand">{nomCourt(l)}</h3>
            <p class="pt att">{`${l.auteur}. ${l.idees.length} idées, ${minutes(l)} min.`}</p>
          </div>
          <a class={`ui-btn${premier ? '' : ' ui-btn--outline'}`} href={premier ? `#lire/${l.id}/0` : `#livre/${l.id}`}>
            {premier ? 'Lire le résumé' : 'Voir le livre'}
          </a>
        </div>
      </div>
    </section>
  );
}

export function Aujourdhui() {
  const { pos, lus } = etat.value;
  // Le dernier livre ouvert est le dernier de la liste.
  const id = Object.keys(pos).at(-1);
  const enCours = LIVRES.find((l) => l.id === id);
  const n = cartesDues.value.length;
  const dernierLu = Object.entries(lus).sort(([, a], [, b]) => b - a)[0]?.[0];
  const nonLus = aLire(LIVRES, etat.value, LIVRES.find((l) => l.id === dernierLu)?.theme);
  const suivant = enCours ? undefined : nonLus[0];
  const reste = LIVRES.filter((l) => !lus[l.id] && l !== enCours && l !== suivant);
  const { livre, rang } = ideeDuJour(LIVRES, new Date(maintenant.value));
  const idee = livre.idees[rang];
  const jours = serie(etat.value, maintenant.value).actuelle;
  const niv = niveau(etat.value);
  return (
    <>
      <h1 tabIndex={-1}>Aujourd’hui</h1>
      {enCours && <Reprise l={enCours} pas={pos[enCours.id] ?? 1} />}
      {suivant && dernierLu === undefined && <Depart l={suivant} premier />}
      {n > 0 && (
        <section class="ligne entre">
          <div>
            <h2>{`${n} ${n > 1 ? 'idées' : 'idée'} à revoir`}</h2>
            <p class="pt att">{`Environ ${Math.ceil(n / 3)} min`}</p>
          </div>
          <a class="ui-btn ui-btn--outline" href="#reviser">
            Réviser
          </a>
        </section>
      )}
      {niv.points > 0 && (
        <a class="ligne entre bilan" href="#progres">
          <span>
            <b>{jours ? `Série de ${jours} ${jours > 1 ? 'jours' : 'jour'}` : 'Vos progrès'}</b>
            <span class="pt att">{`Niveau ${niv.rang}, ${niv.nom}. ${niv.points} ${niv.points > 1 ? 'points' : 'point'}.`}</span>
          </span>
          <Icone nom="droite" />
        </a>
      )}
      {suivant && dernierLu !== undefined && <Depart l={suivant} premier={false} />}
      {idee && (
        <section class="pile" data-sujet={livre.theme}>
          <h2>Une idée pour aujourd’hui</h2>
          <div class="jour">
            <Schema s={idee.s} />
            <div class="pile">
              <h3 class="grand">{idee.t}</h3>
              <p>{idee.x}</p>
              <p class="pt att">{`${nomCourt(livre)}, ${livre.auteur}`}</p>
              <div class="ligne">
                <a class="ui-btn ui-btn--outline" href={`#livre/${livre.id}`}>
                  Voir le livre
                </a>
                <BoutonGarder k={cle(livre, idee)} />
              </div>
            </div>
          </div>
        </section>
      )}
      {reste.length > 0 && (
        <section class="pile">
          <h2>Pas encore lus</h2>
          <div class="grille">
            {reste.slice(0, 4).map((l) => (
              <Tuile key={l.id} l={l} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
