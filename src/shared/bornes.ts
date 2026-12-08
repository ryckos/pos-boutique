/**
 * Valeurs plausibles d'un prix, d'un montant ou d'une quantité. ZONE PARTAGÉE (serveur et écrans).
 * Règle : REGLES_METIER § 1.5 (B-C1, validée par Dev B le 2026-12-08).
 *
 * Pourquoi : chez la cliente, la douchette a rempli un champ de prix avec un code-barres
 * (3 438 931 000 597 F). Une telle valeur, au-delà de 2^53, ne se relit plus depuis SQLite et faisait
 * tomber toute la liste des produits. Les plafonds sont larges pour ne jamais gêner une vraie saisie,
 * mais un code-barres (8 à 14 chiffres) les dépasse toujours.
 */
import { formaterFCFA, formaterQuantite } from './format'

/** Prix d'un article : prix de vente d'un conditionnement, prix ou coût d'achat, remise, promotion. */
export const PRIX_MAX = 10_000_000
/** Montant d'une opération : dépense, règlement, encaissement, fond ou comptage de caisse, plafond. */
export const MONTANT_MAX = 100_000_000
/** Quantité, en unités de base ou dans le conditionnement saisi. */
export const QUANTITE_MAX = 1_000_000

const CONSEIL_DOUCHETTE = 'si la douchette a rempli ce champ, effacez-le et saisissez la valeur au clavier'

/** Message si le prix dépasse le plafond, sinon null. `quoi` commence la phrase (« Prix de « Unité » »). */
export function problemePrix(valeur: number, quoi: string): string | null {
  return valeur > PRIX_MAX
    ? `${quoi} : ${formaterFCFA(valeur)} dépasse ${formaterFCFA(PRIX_MAX)} ; ${CONSEIL_DOUCHETTE}`
    : null
}

export function problemeMontant(valeur: number, quoi: string): string | null {
  return valeur > MONTANT_MAX
    ? `${quoi} : ${formaterFCFA(valeur)} dépasse ${formaterFCFA(MONTANT_MAX)} ; ${CONSEIL_DOUCHETTE}`
    : null
}

export function problemeQuantite(valeur: number, quoi: string): string | null {
  return valeur > QUANTITE_MAX
    ? `${quoi} : ${formaterQuantite(valeur)} dépasse ${formaterQuantite(QUANTITE_MAX)} ; ${CONSEIL_DOUCHETTE}`
    : null
}
