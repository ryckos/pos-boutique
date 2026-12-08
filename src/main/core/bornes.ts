/**
 * Refus des valeurs hors plafond dans les services (REGLES_METIER § 1.5). ZONE PARTAGÉE.
 * À appeler après le contrôle habituel (entier, positif) : ces fonctions ne vérifient que le plafond.
 */
import { problemeMontant, problemePrix, problemeQuantite } from '@shared/bornes'
import { ErreurMetier } from './erreurs'

function exiger(message: string | null): void {
  if (message !== null) throw new ErreurMetier(message)
}

export function plafonnerPrix(valeur: number, quoi: string): number {
  exiger(problemePrix(valeur, quoi))
  return valeur
}

export function plafonnerMontant(valeur: number, quoi: string): number {
  exiger(problemeMontant(valeur, quoi))
  return valeur
}

export function plafonnerQuantite(valeur: number, quoi: string): number {
  exiger(problemeQuantite(valeur, quoi))
  return valeur
}
