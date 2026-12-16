// Navigation par ancre : #livres, #livre/deep, #lire/deep/3.
import { dernierPas } from '../domaine/lecture.ts';
import type { Livre } from '../domaine/types.ts';
import { livre } from '../donnees/livres.ts';

export type Route =
  | { ecran: 'aujourdhui' | 'livres' | 'reviser' | 'carnet' | 'progres' | 'reglages' }
  | { ecran: 'livre'; livre: Livre }
  | { ecran: 'lire'; livre: Livre; pas: number };

export const ONGLETS = [
  { id: 'aujourdhui', nom: 'Aujourd’hui', icone: 'maison' },
  { id: 'livres', nom: 'Livres', icone: 'livres' },
  { id: 'reviser', nom: 'Réviser', icone: 'revoir' },
  { id: 'carnet', nom: 'Carnet', icone: 'signet' },
  { id: 'progres', nom: 'Progrès', icone: 'progres' },
] as const;

/** Adresse inconnue : accueil. Livre inconnu : bibliothèque. */
export function lireAncre(hash: string): Route {
  const [ecran = '', id = '', pas = ''] = hash.replace(/^#/, '').split('/');
  switch (ecran) {
    case 'livres':
    case 'reviser':
    case 'carnet':
    case 'progres':
    case 'reglages':
      return { ecran };
    case 'livre':
    case 'lire': {
      const l = livre(id);
      if (!l) return { ecran: 'livres' };
      return ecran === 'livre' ? { ecran, livre: l } : { ecran, livre: l, pas: Math.min(dernierPas(l), Math.max(0, Math.trunc(Number(pas)) || 0)) };
    }
    default:
      return { ecran: 'aujourdhui' };
  }
}
