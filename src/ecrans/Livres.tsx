import { signal } from '@preact/signals';
import { Couverture, Tuile } from '../app/composants';
import { etat, maintenant } from '../app/etat';
import { Dialogue } from '../app/Dialogue';
import { Icone } from '../app/icones';
import { aLire, melanger, minutes, parties, simplifier, trouver, type Trouve } from '../domaine/lecture.ts';
import { pasEnRevision, prochaine, quand } from '../domaine/sauvegarde.ts';
import { FAMILLES, SUJETS, type Livre, type Sujet } from '../domaine/types.ts';
import { EXEMPLES } from '../donnees/exemples.ts';
import { LIVRES } from '../donnees/livres.ts';

// Gardés le temps de la visite : le retour depuis une fiche retrouve la même liste.
const recherche = signal('');
const sujet = signal('');
const feuille = signal(false);
const filtreSujets = signal('');

// Exemples tirés au hasard à chaque visite : deux en indication, trois en suggestions.
const tirage = melanger(EXEMPLES, Math.random);
const INDICATION = `Ex. : ${tirage[0]}, ${tirage[1]}`;
const ESSAIS = tirage.slice(2, 5);

const CLES = Object.keys(SUJETS) as Sujet[];
const COMPTE = Object.fromEntries(CLES.map((k) => [k, LIVRES.filter((l) => l.theme === k).length]));
const FILTRE_DES = 12;

const champ = () => document.getElementById('cherche')?.focus();
const nLivres = (n: number) => `${n} ${n > 1 ? 'livres' : 'livre'}`;

function Essais({ titre }: { titre: string }) {
  return (
    <div class="essayez">
      {titre}
      {ESSAIS.map((m) => (
        <button key={m} type="button" onClick={() => (recherche.value = m)}>
          {m}
        </button>
      ))}
    </div>
  );
}

function Etiquette({ texte, retirer, onRetirer }: { texte: string; retirer: string; onRetirer: () => void }) {
  return (
    <span class="etiquette">
      {texte}
      <button type="button" aria-label={retirer} onClick={onRetirer}>
        <Icone nom="croix" />
      </button>
    </span>
  );
}

function choisir(k: string) {
  sujet.value = k;
  feuille.value = false;
  // Le sujet choisi passe en tête : la ligne revient au début.
  requestAnimationFrame(() => document.querySelector('.rangee')?.scrollTo({ left: 0 }));
}

function FeuilleSujets() {
  const f = simplifier(filtreSujets.value.trim());
  const garde = (k: Sujet) => !f || simplifier(SUJETS[k]).includes(f);
  const ligne = (k: Sujet | '') => (
    <li key={k}>
      <button type="button" data-sujet={k || undefined} aria-pressed={sujet.value === k} onClick={() => choisir(k)}>
        {k && <i />}
        <span>{k ? SUJETS[k] : 'Tous les sujets'}</span>
        <small>{k ? COMPTE[k] : LIVRES.length}</small>
        {sujet.value === k ? <Icone nom="coche" /> : <b />}
      </button>
    </li>
  );
  return (
    <Dialogue id="titre-sujets" titre="Sujets" onFermer={() => (feuille.value = false)}>
      {CLES.length >= FILTRE_DES && (
        <input class="ui-input" type="search" aria-label="Filtrer les sujets" placeholder="Filtrer les sujets" value={filtreSujets.value} onInput={(e) => (filtreSujets.value = e.currentTarget.value)} />
      )}
      <ul class="liste-sujets">
        {!f && ligne('')}
        {FAMILLES.map(([nom, ks]) => {
          const vus = ks.filter(garde);
          return vus.length ? (
            <li key={nom}>
              <p class="groupe">{nom}</p>
              <ul class="liste-sujets">{vus.map(ligne)}</ul>
            </li>
          ) : null;
        })}
      </ul>
    </Dialogue>
  );
}

export function Livres() {
  const mot = recherche.value.trim();
  const { dans, ailleurs } = trouver(LIVRES, mot, sujet.value);
  const s = sujet.value as Sujet | '';
  const ordre: (Sujet | '')[] = s ? [s, '', ...CLES.filter((k) => k !== s)] : ['', ...CLES];
  const tuile = (x: Trouve) => <Tuile key={x.l.id} l={x.l} idee={x.idee} recherche={mot} />;
  return (
    <>
      <h1 tabIndex={-1}>Livres</h1>
      <div class="pile" role="search">
        <div class="champ">
          <Icone nom="loupe" />
          <input
            id="cherche"
            class="ui-input"
            type="search"
            enterKeyHint="search"
            autocomplete="off"
            aria-label="Chercher un titre, un auteur ou une idée"
            placeholder={INDICATION}
            value={recherche.value}
            onInput={(e) => (recherche.value = e.currentTarget.value)}
          />
          {recherche.value && (
            <button
              type="button"
              class="effacer"
              aria-label="Effacer la recherche"
              onClick={() => {
                recherche.value = '';
                champ();
              }}
            >
              <Icone nom="croix" />
            </button>
          )}
        </div>
        {!mot && <Essais titre="Essayez :" />}
        <div class="sujets">
          <div class="rangee" role="group" aria-label="Sujet">
            {ordre.map((k) => (
              <button key={k} type="button" class="filtre" data-sujet={k || undefined} aria-pressed={s === k} onClick={() => choisir(k)}>
                {k && <i />}
                {k ? SUJETS[k] : 'Tous'}
                <small aria-hidden="true">{k ? COMPTE[k] : LIVRES.length}</small>
              </button>
            ))}
          </div>
          <button type="button" class="filtre tous" aria-haspopup="dialog" onClick={() => (feuille.value = true)}>
            <Icone nom="filtres" />
            Sujets
          </button>
        </div>
      </div>
      <section class="pile" aria-label="Résultats">
        {dans.length > 0 ? (
          <div class="compte-livres">
            <b role="status">{nLivres(dans.length)}</b>
            {mot && (
              <>
                <span>pour</span>
                <Etiquette texte={`« ${mot} »`} retirer="Retirer le mot" onRetirer={() => (recherche.value = '')} />
              </>
            )}
            {s && (
              <>
                <span>dans</span>
                <Etiquette texte={SUJETS[s]} retirer="Retirer le sujet" onRetirer={() => choisir('')} />
              </>
            )}
          </div>
        ) : (
          <div class="vide">
            <p role="status">
              <b>
                Aucun livre sur « {mot} »{s ? ` en ${SUJETS[s]}` : ''}.
              </b>
            </p>
            {s && ailleurs.length > 0 ? (
              <>
                <p class="att">{nLivres(ailleurs.length)} en {ailleurs.length > 1 ? 'parlent' : 'parle'} dans d’autres sujets.</p>
                <button type="button" class="ui-btn" onClick={() => choisir('')}>
                  Chercher dans tous les sujets
                </button>
              </>
            ) : (
              <button
                type="button"
                class="ui-btn ui-btn--outline"
                onClick={() => {
                  recherche.value = '';
                  sujet.value = '';
                  champ();
                }}
              >
                Tout afficher
              </button>
            )}
            <Essais titre="Ou essayez :" />
          </div>
        )}
        <div class="grille">{dans.map(tuile)}</div>
        {mot && dans.length > 0 && ailleurs.length > 0 && (
          <>
            <h2 class="aussi">Aussi dans d’autres sujets</h2>
            <div class="grille">{ailleurs.map(tuile)}</div>
          </>
        )}
      </section>
      {feuille.value && <FeuilleSujets />}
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
