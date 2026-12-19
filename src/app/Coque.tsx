import { useEffect, useLayoutEffect, useRef } from 'preact/hooks';
import { Aujourdhui } from '../ecrans/Aujourdhui';
import { Carnet } from '../ecrans/Carnet';
import { Lecteur } from '../ecrans/Lecteur';
import { Fiche, Livres } from '../ecrans/Livres';
import { Progres } from '../ecrans/Progres';
import { Reglages } from '../ecrans/Reglages';
import { Reviser } from '../ecrans/Reviser';
import { BoutonInstaller, BoutonTheme, LienPerso } from './boutons';
import { annonce, cartesDues, route } from './etat';
import { Icone, SpriteIcones } from './icones';
import { BandeauMaj } from './MiseAJour';
import { ONGLETS, type Route } from './routage';

function Ecran({ r }: { r: Route }) {
  switch (r.ecran) {
    case 'aujourdhui':
      return <Aujourdhui />;
    case 'livres':
      return <Livres />;
    case 'livre':
      return <Fiche l={r.livre} />;
    case 'lire':
      return <Lecteur key={`${r.livre.id}/${r.pas}`} l={r.livre} pas={r.pas} />;
    case 'reviser':
      return <Reviser />;
    case 'carnet':
      return <Carnet />;
    case 'progres':
      return <Progres />;
    case 'reglages':
      return <Reglages />;
  }
}

function Entete({ r }: { r: Route }) {
  const actif = r.ecran === 'livre' ? 'livres' : r.ecran;
  const n = cartesDues.value.length;
  return (
    <>
      <a
        class="saut"
        href="#contenu"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('contenu')?.focus();
        }}
      >
        Aller au contenu
      </a>
      <header class="haut">
        <a class="ui-appbar__brand" href="#aujourdhui">
          <img class="ui-appbar__icon" src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" />
          Quintet
        </a>
        <div class="ui-appbar__actions">
          <BoutonInstaller />
          <a class="ui-btn ui-btn--ghost ui-btn--icon" href="#reglages" aria-label="Réglages" title="Réglages" aria-current={actif === 'reglages' ? 'page' : undefined}>
            <Icone nom="reglages" />
          </a>
          <BoutonTheme />
          <LienPerso />
        </div>
      </header>
      <nav class="nav" aria-label="Écrans">
        {ONGLETS.map((o) => (
          <a key={o.id} href={`#${o.id}`} aria-current={o.id === actif ? 'page' : undefined}>
            <Icone nom={o.icone} />
            <span>{o.nom}</span>
            {o.id === 'reviser' && n > 0 && (
              <span class="nb">
                {n}
                <span class="cache"> à revoir</span>
              </span>
            )}
          </a>
        ))}
      </nav>
      <BandeauMaj />
    </>
  );
}

/** Points, niveau, badges gagnés : message bref, jamais devant un bouton. Le détail reste dans Progrès. */
function Annonce() {
  const l = annonce.value;
  useEffect(() => {
    if (!l.length) return;
    const t = setTimeout(() => (annonce.value = []), 5000);
    return () => clearTimeout(t);
  }, [l]);
  return (
    <div class="annonce" role="status">
      {l.length > 0 && (
        <p>
          <Icone nom="medaille" />
          <span>{l.join('. ')}</span>
        </p>
      )}
    </div>
  );
}

/** Position de défilement de chaque écran, par ancre : la liste retrouve sa position au retour d’une de ses fiches. */
const positions = new Map<string, number>();
let indice = 0;
let ancre = '';
let ecranQuitte = '';
/** Écran de liste auquel appartient chaque fiche. */
const LISTE_DE: Record<string, string> = { livre: 'livres' };

function ancreActuelle(): string {
  return location.hash || '#';
}

function noterDefilement() {
  // Entre le changement d’ancre et l’effet qui le prend en compte, le défilement (page raccourcie, inertie)
  // appartient déjà au nouvel écran : ne jamais l’inscrire sous l’ancre de l’écran quitté.
  if (ancre && ancreActuelle() === ancre) positions.set(ancre, Math.round(scrollY));
}

export function Coque() {
  const r = route.value;
  const lecture = r.ecran === 'lire';
  const ecran = r.ecran + ('livre' in r ? `/${r.livre.id}` : '') + ('pas' in r ? `/${r.pas}` : '');
  const premier = useRef(true);

  useEffect(() => {
    // Quintet remet lui-même la position : le navigateur ne la restaure pas de son côté.
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    addEventListener('scroll', noterDefilement, { passive: true });
    return () => removeEventListener('scroll', noterDefilement);
  }, []);
  useLayoutEffect(() => {
    document.body.classList.toggle('lit', lecture);
  }, [lecture]);

  // Après un changement d’écran, avant l’affichage : haut de page, ou position gardée au retour sur une liste
  // (retour arrière ou lien depuis l’une de ses fiches), et focus sur le titre.
  useLayoutEffect(() => {
    const quitte = ecranQuitte;
    ancre = ancreActuelle();
    ecranQuitte = r.ecran;
    const h1 = document.querySelector<HTMLElement>('main h1');
    document.title = r.ecran === 'aujourdhui' ? 'Quintet' : `${h1?.textContent ?? ''} · Quintet`;
    const connu = (history.state as { indice?: number } | null)?.indice;
    const retour = connu !== undefined && connu < indice;
    if (connu === undefined) {
      indice = premier.current ? 0 : indice + 1;
      history.replaceState({ indice }, '');
    } else indice = connu;
    if (premier.current) {
      premier.current = false;
      return;
    }
    h1?.focus({ preventScroll: true });
    const versListe = LISTE_DE[quitte] === r.ecran;
    const garde = retour || versListe ? positions.get(ancre) : undefined;
    scrollTo(0, garde ?? 0);
    if (garde) {
      // Une seconde fois quand la page a fini de se dessiner.
      requestAnimationFrame(() => {
        if (ancreActuelle() === ancre) scrollTo(0, garde);
      });
    }
  }, [ecran]);

  return (
    <>
      <SpriteIcones />
      {!lecture && <Entete r={r} />}
      <main id="contenu" tabIndex={-1}>
        <Ecran r={r} />
      </main>
      <Annonce />
    </>
  );
}
