import { minutes, nomCourt, surligner } from '../domaine/lecture.ts';
import { basculer } from '../domaine/sauvegarde.ts';
import { SUJETS, type Idee, type Livre } from '../domaine/types.ts';
import { changer, etat } from './etat';
import { Icone } from './icones';

/** Motifs de couverture : formes simples dessinées pour l’appli, jamais la couverture de l’éditeur. */
const MOTIFS = {
  marches: <path d="M8 92V76h21V60h21V42h21V20h21v72Z" />,
  cible: (
    <>
      <path fill-rule="evenodd" d="M50 8a42 42 0 1 1 0 84 42 42 0 0 1 0-84Zm0 12a30 30 0 1 0 0 60 30 30 0 0 0 0-60Z" />
      <circle cx="50" cy="50" r="15" />
    </>
  ),
  boite: <path d="M10 56h22l6 12h24l6-12h22v28a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8ZM44 8h12v24h14L50 52 30 32h14Z" />,
  ondes: (
    <>
      <path d="M8 26c14-14 28-14 42 0s28 14 42 0v12c-14 14-28 14-42 0s-28-14-42 0Z" opacity=".45" />
      <path d="M8 48c14-14 28-14 42 0s28 14 42 0v12c-14 14-28 14-42 0s-28-14-42 0Z" opacity=".7" />
      <path d="M8 70c14-14 28-14 42 0s28 14 42 0v22H8Z" />
    </>
  ),
  pyramide: (
    <>
      <path d="M50 8 62 32H38ZM20 68h60l12 24H8Z" />
      <path d="M35 38h30l12 24H23Z" opacity=".7" />
    </>
  ),
  bulles: (
    <>
      <path d="M16 10h44a8 8 0 0 1 8 8v22a8 8 0 0 1-8 8H32L18 60V48h-2a8 8 0 0 1-8-8V18a8 8 0 0 1 8-8Z" />
      <path d="M76 42h8a8 8 0 0 1 8 8v22a8 8 0 0 1-8 8h-2v12L68 80H44a8 8 0 0 1-8-8v-9l5-7h19a16 16 0 0 0 16-14Z" opacity=".65" />
    </>
  ),
  deux: (
    <>
      <path d="M46 8v84A42 42 0 0 1 46 8Z" />
      <path d="M54 8a42 42 0 0 1 0 84V76a26 26 0 0 0 0-52Z" opacity=".65" />
      <circle cx="60" cy="50" r="12" />
    </>
  ),
  duo: (
    <>
      <circle cx="36" cy="56" r="28" opacity=".6" />
      <circle cx="64" cy="44" r="28" />
    </>
  ),
  courbe: (
    <>
      <path d="M8 92V82c22 0 34-14 46-32S76 18 92 14v78Z" opacity=".65" />
      <circle cx="92" cy="14" r="8" />
    </>
  ),
  puce: <path fill-rule="evenodd" d="M30 22h40a8 8 0 0 1 8 8v40a8 8 0 0 1-8 8H30a8 8 0 0 1-8-8V30a8 8 0 0 1 8-8Zm6 14v28h28V36ZM34 8h8v10h-8Zm24 0h8v10h-8ZM34 82h8v10h-8Zm24 0h8v10h-8ZM8 34h10v8H8Zm0 24h10v8H8Zm74-24h10v8H82Zm0 24h10v8H82Z" />,
  rouages: <path fill-rule="evenodd" d=" M52 40a12 12 0 1 0 0 24 12 12 0 0 0 0-24Z" />,
  loupe: <path fill-rule="evenodd" d="M42 8a34 34 0 1 1 0 68 34 34 0 0 1 0-68Zm0 12a22 22 0 1 0 0 44 22 22 0 0 0 0-44ZM64 72l8-8 22 22-8 8Z" />,
  cerveau: (
    <>
      <path d="M47 14C28 14 12 28 12 48c0 10 4 18 10 24 2 10 12 16 25 14Z" />
      <path d="M53 14c19 0 35 14 35 34 0 10-4 18-10 24-2 10-12 16-25 14Z" opacity=".65" />
    </>
  ),
  repetition: <path d="M8 92V30h10v62Zm18 0V50h10v42Zm26 0V40h10v52Zm36 0V22h10v70Z" />,
  neurone: <path d="M50 8 57 37 86 28 64 50 86 72 57 63 50 92 43 63 14 72 36 50 14 28 43 37Z" />,
  livre: (
    <>
      <path d="M8 22c16-6 30-6 40 4v64c-10-10-24-10-40-4Z" />
      <path d="M92 22c-16-6-30-6-40 4v64c10-10 24-10 40-4Z" opacity=".65" />
    </>
  ),
  crayon: <path d="M68 8 92 32 40 84 12 92 20 64Z" />,
  fenetre: <path fill-rule="evenodd" d="M18 8h64a8 8 0 0 1 8 8v68a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8V16a8 8 0 0 1 8-8Zm4 12v26h22V20Zm34 0v26h22V20ZM22 56v24h22V56Zm34 0v24h22V56Z" />,
};

/** Couverture. `lue` : son texte compte pour les lecteurs d’écran (dans la grille, il n’est écrit que là). */
export function Couverture({ l, lue = false }: { l: Livre; lue?: boolean }) {
  return (
    <div class="couv" data-sujet={l.theme} aria-hidden={lue ? undefined : 'true'}>
      <b>{nomCourt(l)}</b>
      <small>{l.auteur}</small>
      <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        {MOTIFS[l.motif]}
      </svg>
    </div>
  );
}

/** Réponses au choix : après un choix, la bonne et l’erreur éventuelle sont marquées. Partagé par le quiz et la révision. */
export function Choix({ reponses, ok, choix, setChoix }: { reponses: readonly string[]; ok: number; choix: number | null; setChoix: (c: number) => void }) {
  return (
    <div class="choix">
      {reponses.map((r, i) => {
        const bon = choix !== null && i === ok;
        const faux = choix === i && i !== ok;
        return (
          <button key={r} type="button" class={bon ? 'bon' : faux ? 'faux' : ''} aria-disabled={choix !== null} aria-pressed={choix === i} onClick={() => choix === null && setChoix(i)}>
            <span>{r}</span>
            {bon && <Icone nom="coche" />}
            {faux && <Icone nom="croix" />}
          </button>
        );
      })}
    </div>
  );
}

/** Texte dont les mots cherchés sont surlignés. */
export function Surligne({ t, recherche }: { t: string; recherche: string }) {
  return (
    <>
      {surligner(t, recherche).map((p, i) => (p.m ? <mark key={i}>{p.t}</mark> : p.t))}
    </>
  );
}

export function Tuile({ l, idee, recherche = '' }: { l: Livre; idee?: Idee | undefined; recherche?: string }) {
  return (
    <a class="livre" href={`#livre/${l.id}`}>
      <Couverture l={l} lue />
      <span class="pt att">
        <span>{SUJETS[l.theme]}</span>
        {etat.value.lus[l.id] ? (
          <span class="lu">
            <Icone nom="coche" />
            Lu
          </span>
        ) : (
          <span>{etat.value.pos[l.id] ? 'En cours' : `${l.idees.length} idées, ${minutes(l)} min`}</span>
        )}
      </span>
      {idee && (
        <span class="trouve" data-sujet={l.theme}>
          <span>Idée : </span>
          <Surligne t={idee.t} recherche={recherche} />
        </span>
      )}
    </a>
  );
}

export function BoutonGarder({ k }: { k: string }) {
  return (
    <button
      type="button"
      class="ui-btn ui-btn--ghost ui-btn--icon garde"
      aria-pressed={etat.value.garde.includes(k)}
      aria-label="Garder cette idée"
      title="Garder cette idée"
      onClick={() => changer({ garde: basculer(etat.value.garde, k) })}
    >
      <Icone nom="signet" />
    </button>
  );
}
