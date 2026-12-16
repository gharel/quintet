// État de l’application : progression gardée sur l’appareil, écran affiché, heure courante.
import { computed, signal } from '@preact/signals';
import { aRevoir, ETAT_INITIAL, lireEtat, type Etat } from '../domaine/sauvegarde.ts';
import { LIVRES } from '../donnees/livres.ts';
import { lireAncre, type Route } from './routage';

const CLE = 'quintet:etat';

function relire(): Etat {
  try {
    return lireEtat(JSON.parse(localStorage.getItem(CLE) ?? 'null'), LIVRES);
  } catch {
    return ETAT_INITIAL;
  }
}

export const etat = signal<Etat>(relire());
export const route = signal<Route>(lireAncre(location.hash));
export const maintenant = signal(Date.now());
export const cartesDues = computed(() => aRevoir(etat.value, maintenant.value));

export function changer(p: Partial<Etat>): void {
  etat.value = { ...etat.value, ...p };
  try {
    localStorage.setItem(CLE, JSON.stringify(etat.value));
  } catch {
    // Stockage bloqué : la progression vaut pour cette visite.
  }
}

export function effacer(): void {
  etat.value = ETAT_INITIAL;
  try {
    localStorage.removeItem(CLE);
  } catch {
    // Rien n’était gardé.
  }
}

/** Appli laissée ouverte la nuit : les révisions du jour apparaissent au retour. Deux onglets restent d’accord. */
export function suivreLeTemps(): void {
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) maintenant.value = Date.now();
  });
  addEventListener('storage', (e) => {
    if (e.key === CLE || e.key === null) etat.value = relire();
  });
}
