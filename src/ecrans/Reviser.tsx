import { useEffect, useRef, useState } from 'preact/hooks';
import { cartesDues, changer, etat, maintenant } from '../app/etat';
import { nomCourt } from '../domaine/lecture.ts';
import { delai, juger, lireCle, prochaine, quand } from '../domaine/sauvegarde.ts';
import { livre } from '../donnees/livres.ts';
import { Schema } from '../schemas/Schema';

const dans = (j: number) => (j === 1 ? 'Demain' : `Dans ${j} jours`);

function Carte({ k, restantes, focus, noter }: { k: string; restantes: number; focus: boolean; noter: () => void }) {
  const [vue, setVue] = useState(false);
  const question = useRef<HTMLHeadingElement>(null);
  const reponse = useRef<HTMLHeadingElement>(null);
  const { id, rang } = lireCle(k);
  const l = livre(id);
  const idee = l?.idees[rang];
  const carte = etat.value.cartes[k];
  useEffect(() => {
    if (focus) question.current?.focus({ preventScroll: true });
    if (focus) scrollTo(0, 0);
  }, []);
  useEffect(() => {
    if (vue) reponse.current?.focus({ preventScroll: true });
  }, [vue]);
  if (!l || !idee || !carte) return null;
  const repondre = (su: boolean) => {
    noter();
    changer({ cartes: { ...etat.value.cartes, [k]: juger(carte, su, Date.now()) } });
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
        {vue && (
          <div class="pile">
            <Schema s={idee.s} />
            <h3 tabIndex={-1} ref={reponse}>
              {idee.t}
            </h3>
            <p>{idee.x}</p>
          </div>
        )}
      </section>
      {vue ? (
        <div class="duo fixe">
          <button type="button" class="ui-btn ui-btn--outline ui-btn--lg" onClick={() => repondre(false)}>
            <span>À revoir</span>
            <small>{dans(delai(carte, false))}</small>
          </button>
          <button type="button" class="ui-btn ui-btn--lg" onClick={() => repondre(true)}>
            <span>Je savais</span>
            <small>{dans(delai(carte, true))}</small>
          </button>
        </div>
      ) : (
        <div class="fixe">
          <button type="button" class="ui-btn ui-btn--lg" onClick={() => setVue(true)}>
            Voir la réponse
          </button>
        </div>
      )}
    </div>
  );
}

export function Reviser() {
  const premiere = useRef(cartesDues.value[0]);
  const vues = useRef(0);
  const titre = useRef<HTMLHeadingElement>(null);
  const k = cartesDues.value[0];
  useEffect(() => {
    if (!k && premiere.current) titre.current?.focus({ preventScroll: true });
  }, [k]);
  if (k) return <Carte key={k} k={k} restantes={cartesDues.value.length} focus={k !== premiere.current} noter={() => (vues.current += 1)} />;

  const date = prochaine(etat.value);
  return (
    <>
      <h1 tabIndex={-1} ref={titre}>
        Réviser
      </h1>
      <div class="pile">
        <p role="status">
          {date === null
            ? 'Les idées d’un livre arrivent ici le lendemain de sa lecture.'
            : `${vues.current ? `${vues.current} ${vues.current > 1 ? 'idées revues' : 'idée revue'}.` : 'Rien à revoir aujourd’hui.'} Prochaine idée ${quand(date, maintenant.value)}.`}
        </p>
        <a class="ui-btn ui-btn--outline auto" href="#livres">
          Choisir un livre
        </a>
      </div>
    </>
  );
}
