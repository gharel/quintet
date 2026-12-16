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

/** Position de défilement de chaque entrée de l’historique, retrouvée au retour arrière. */
const positions = new Map<number, number>();
let indice = 0;

export function Coque() {
  const r = route.value;
  const lecture = r.ecran === 'lire';
  const ecran = r.ecran + ('livre' in r ? `/${r.livre.id}` : '') + ('pas' in r ? `/${r.pas}` : '');
  const premier = useRef(true);

  useEffect(() => {
    const noter = () => positions.set(indice, scrollY);
    addEventListener('scroll', noter, { passive: true });
    return () => removeEventListener('scroll', noter);
  }, []);
  useLayoutEffect(() => {
    document.body.classList.toggle('lit', lecture);
  }, [lecture]);

  // Après un changement d’écran : haut de page (ou position gardée) et focus sur le titre.
  useEffect(() => {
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
    scrollTo(0, retour ? (positions.get(indice) ?? 0) : 0);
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
