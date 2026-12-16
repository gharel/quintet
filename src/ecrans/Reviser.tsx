import { useEffect, useRef, useState } from 'preact/hooks';
import { Choix } from '../app/composants';
import { cartesDues, changer, etat, maintenant } from '../app/etat';
import { serie } from '../domaine/jeu.ts';
import { melanger, nomCourt } from '../domaine/lecture.ts';
import { delai, prochaine, quand, reviser, trouver } from '../domaine/sauvegarde.ts';
import { LIVRES } from '../donnees/livres.ts';
import { Schema } from '../schemas/Schema';

const dans = (j: number) => (j === 1 ? 'Demain' : `Dans ${j} jours`);
/** « Je ne sais pas » : aucune proposition choisie, la bonne est montrée. */
const PASSE = -1;

function Carte({ k, restantes, focus, noter }: { k: string; restantes: number; focus: boolean; noter: (juste: boolean) => void }) {
  // La bonne réponse est la première des données : l’ordre affiché est tiré au hasard, une fois par carte.
  const [ordre] = useState(() => melanger([0, 1, 2, 3], Math.random));
  const [choix, setChoix] = useState<number | null>(null);
  const question = useRef<HTMLHeadingElement>(null);
  const verdict = useRef<HTMLParagraphElement>(null);
  const { l, idee } = trouver(k, LIVRES) ?? {};
  const carte = etat.value.cartes[k];
  useEffect(() => {
    if (focus) question.current?.focus({ preventScroll: true });
    if (focus) scrollTo(0, 0);
  }, []);
  useEffect(() => {
    if (choix === null) return;
    verdict.current?.focus({ preventScroll: true });
    verdict.current?.scrollIntoView({ block: 'center' });
  }, [choix]);
  if (!l || !idee || !carte) return null;
  const ok = ordre.indexOf(0);
  const juste = choix === ok;
  const repondre = (su: boolean) => {
    noter(su);
    changer(reviser(etat.value, k, su, Date.now()));
  };
  return (
    <div class="revue pile large" data-sujet={l.theme}>
      <div class="ligne entre">
        <h1 tabIndex={-1}>Réviser</h1>
        <p class="att">{`${restantes} ${restantes > 1 ? 'restantes' : 'restante'}`}</p>
      </div>
      <section class="ui-card">
        <p class="sujet">{nomCourt(l)}</p>
        <h2 class="grand" tabIndex={-1} ref={question}>
          {idee.q}
        </h2>
        <Choix reponses={ordre.map((i) => idee.r[i] ?? '')} ok={ok} choix={choix} setChoix={setChoix} />
        {choix !== null && (
          <div class="pile">
            <p class="verdict" tabIndex={-1} ref={verdict}>
              <b>{juste ? 'Oui.' : choix === PASSE ? `La réponse : « ${idee.r[0]} ».` : `Non, c’est « ${idee.r[0]} ».`}</b>
            </p>
            <Schema s={idee.s} />
            <h3>{idee.t}</h3>
            <p>{idee.x}</p>
          </div>
        )}
      </section>
      {choix === null ? (
        <div class="seul">
          <button type="button" class="ui-btn ui-btn--outline" onClick={() => setChoix(PASSE)}>
            Je ne sais pas
          </button>
        </div>
      ) : (
        <div class={juste ? 'duo fixe' : 'seul fixe'}>
          {juste && (
            <button type="button" class="ui-btn ui-btn--outline ui-btn--lg" onClick={() => repondre(false)}>
              <span>J’ai deviné</span>
              <small>{dans(delai(carte, false))}</small>
            </button>
          )}
          <button type="button" class="ui-btn ui-btn--lg" onClick={() => repondre(juste)}>
            <span>Continuer</span>
            <small>{dans(delai(carte, juste))}</small>
          </button>
        </div>
      )}
    </div>
  );
}

export function Reviser() {
  const premiere = useRef(cartesDues.value[0]);
  const bilan = useRef({ vues: 0, justes: 0 });
  const titre = useRef<HTMLHeadingElement>(null);
  const k = cartesDues.value[0];
  useEffect(() => {
    if (!k && premiere.current) titre.current?.focus({ preventScroll: true });
  }, [k]);
  const noter = (juste: boolean) => {
    bilan.current.vues++;
    if (juste) bilan.current.justes++;
  };
  if (k) return <Carte key={k} k={k} restantes={cartesDues.value.length} focus={k !== premiere.current} noter={noter} />;

  const date = prochaine(etat.value);
  const { vues, justes } = bilan.current;
  const jours = serie(etat.value, maintenant.value).actuelle;
  return (
    <>
      <h1 tabIndex={-1} ref={titre}>
        Réviser
      </h1>
      <div class="pile">
        {vues > 0 && <p class="these">{`${justes} sur ${vues}. ${jours > 1 ? `Série de ${jours} jours.` : 'Premier jour de votre série.'}`}</p>}
        <p role="status">
          {date === null
            ? 'Les idées d’un livre arrivent ici le lendemain de sa lecture.'
            : `${vues ? `${vues} ${vues > 1 ? 'idées revues' : 'idée revue'}.` : 'Rien à revoir aujourd’hui.'} Prochaine idée ${quand(date, maintenant.value)}.`}
        </p>
        <a class="ui-btn ui-btn--outline auto" href={vues ? '#progres' : '#livres'}>
          {vues ? 'Voir mes progrès' : 'Choisir un livre'}
        </a>
      </div>
    </>
  );
}
