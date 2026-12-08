/**
 * Petits utilitaires d'accès aux données. ZONE PARTAGÉE.
 * Toujours des paramètres « ? » — jamais de concaténation de valeurs dans le SQL.
 */
import type { SQLInputValue, StatementSync } from 'node:sqlite'
import type { Db } from './connexion'
import { noterAuJournal } from '../core/journal'

export type Param = SQLInputValue

/**
 * Un entier au-delà de 2^53 (code-barres tapé dans un champ de prix, B-C1) ne se lit pas en nombre :
 * node:sqlite lève ERR_OUT_OF_RANGE et toute la liste tombait. On relit alors la requête en grands
 * entiers, convertis en nombres approchés : la valeur absurde reste visible et se corrige à l'écran.
 */
function horsLimites(e: unknown): boolean {
  return e instanceof RangeError && (e as RangeError & { code?: string }).code === 'ERR_OUT_OF_RANGE'
}

function versNombres<L>(ligne: L): L {
  if (ligne === undefined || ligne === null) return ligne
  const copie: Record<string, unknown> = {}
  for (const [cle, valeur] of Object.entries(ligne as Record<string, unknown>)) {
    copie[cle] = typeof valeur === 'bigint' ? Number(valeur) : valeur
  }
  return copie as L
}

function lireAvecRepli<R>(db: Db, sql: string, lire: (s: StatementSync) => R, convertir: (r: R) => R): R {
  try {
    return lire(db.prepare(sql))
  } catch (e) {
    if (!horsLimites(e)) throw e
    noterAuJournal(
      'ALERTE',
      `Valeur hors limites en base, relue approchée : ${sql.replace(/\s+/g, ' ').slice(0, 200)}`,
      e
    )
    const requete = db.prepare(sql)
    requete.setReadBigInts(true)
    return convertir(lire(requete))
  }
}

export function une<T>(db: Db, sql: string, ...params: Param[]): T | undefined {
  return lireAvecRepli(
    db,
    sql,
    (s) => s.get(...params) as unknown as T | undefined,
    (l) => versNombres(l)
  )
}

export function toutes<T>(db: Db, sql: string, ...params: Param[]): T[] {
  return lireAvecRepli(
    db,
    sql,
    (s) => s.all(...params) as unknown as T[],
    (lignes) => lignes.map(versNombres)
  )
}

export function executer(db: Db, sql: string, ...params: Param[]): { changements: number; id: number } {
  const r = db.prepare(sql).run(...params)
  return { changements: Number(r.changes), id: Number(r.lastInsertRowid) }
}

let compteurPointsDeSauvegarde = 0

/**
 * Exécute fn dans une transaction : tout est écrit, ou rien.
 * Imbrication autorisée (points de sauvegarde). fn doit être SYNCHRONE :
 * ne jamais imprimer, attendre un réseau ou un await à l'intérieur.
 */
export function avecTransaction<T>(db: Db, fn: () => T): T {
  const nom = `sp_${++compteurPointsDeSauvegarde}`
  db.exec(`SAVEPOINT ${nom}`)
  try {
    const resultat = fn()
    if (resultat instanceof Promise) {
      throw new Error('avecTransaction : la fonction doit être synchrone')
    }
    db.exec(`RELEASE ${nom}`)
    return resultat
  } catch (e) {
    db.exec(`ROLLBACK TO ${nom}`)
    db.exec(`RELEASE ${nom}`)
    throw e
  }
}
