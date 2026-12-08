/**
 * Journal technique de l'application : `journal.log`, à côté de la base. ZONE PARTAGÉE.
 *
 * Pourquoi : chez la cliente, une « Erreur interne » ne laissait aucune trace (console seulement).
 * Ce fichier se lit après coup (DEPLOIEMENT § 7.4). Ce n'est pas le journal d'audit (`journal_audit`,
 * actions des utilisateurs) : ici, seulement les erreurs et les anomalies techniques.
 *
 * - N'empêche jamais l'application de tourner : toute erreur d'écriture est ignorée.
 * - Écriture différée (`setImmediate`) : un appel depuis une transaction n'y fait aucun accès fichier.
 * - Rotation simple : au-delà de TAILLE_MAX_JOURNAL, le fichier devient `journal.1.log` (l'ancien est
 *   remplacé). Pas de dépendance.
 */
import { appendFileSync, existsSync, renameSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'

export const TAILLE_MAX_JOURNAL = 1_000_000

let fichier: string | null = null
let enAttente: string[] = []
let programme = false

/** Fichier du journal pour une base donnée : même dossier. */
export function cheminJournal(cheminBase: string): string {
  return join(dirname(cheminBase), 'journal.log')
}

/** À appeler une fois au démarrage. `null` : rien n'est écrit (tests, base en mémoire). */
export function configurerJournal(chemin: string | null): void {
  fichier = chemin
}

function horodatage(): string {
  const d = new Date()
  const deux = (n: number): string => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())} ${deux(d.getHours())}:${deux(d.getMinutes())}:${deux(d.getSeconds())}`
}

function detailDe(e: unknown): string {
  if (e === undefined) return ''
  if (e instanceof Error) return `\n  ${(e.stack ?? `${e.name}: ${e.message}`).replace(/\n/g, '\n  ')}`
  return `\n  ${String(e)}`
}

/** Note une ligne au journal (et à la console). Ne lève jamais d'erreur. */
export function noterAuJournal(niveau: 'ERREUR' | 'ALERTE', message: string, detail?: unknown): void {
  console.error(`[${niveau}] ${message}`, detail ?? '')
  if (fichier === null) return
  enAttente.push(`${horodatage()} ${niveau} ${message}${detailDe(detail)}\n`)
  if (!programme) {
    programme = true
    setImmediate(viderJournal)
  }
}

/** Écrit tout de suite ce qui attend (appelé seul après chaque note ; utile aussi à la fermeture). */
export function viderJournal(): void {
  programme = false
  if (fichier === null || enAttente.length === 0) return
  const lignes = enAttente.join('')
  enAttente = []
  try {
    if (existsSync(fichier) && statSync(fichier).size + lignes.length > TAILLE_MAX_JOURNAL) {
      renameSync(fichier, fichier.replace(/\.log$/, '.1.log'))
    }
    appendFileSync(fichier, lignes, 'utf8')
  } catch {
    // Disque plein, dossier en lecture seule… : le journal ne doit jamais bloquer la boutique.
  }
}
