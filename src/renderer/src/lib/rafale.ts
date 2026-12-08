/**
 * Refus d'une lecture de douchette dans un champ de prix ou de quantité. ZONE PARTAGÉE.
 * Règle : REGLES_METIER § 1.5 ; écran : UI_UX § 4.3 (B-C1).
 *
 * Pourquoi : chez la cliente, un code-barres scanné alors que le curseur était dans le champ « Prix »
 * a été enregistré comme prix (3 438 931 000 597 F). La douchette tape ses chiffres à quelques
 * millisecondes d'intervalle : aucune main ne tape 4 touches de suite aussi vite. Dès la 4e touche
 * rapide, le champ retrouve sa valeur d'avant la rafale, le reste de la rafale (Entrée comprise, pour
 * ne pas valider le formulaire) est avalé et un message s'affiche. Les champs `data-scan` (faits pour
 * la douchette) ne sont pas concernés ; une touche maintenue (répétition) non plus.
 */

/** Écart maximal entre deux touches d'une rafale, en ms (douchette : moins de 10 ms). */
export const ECART_RAFALE_MS = 35
/** Nombre de touches rapides de suite qui signent une douchette. */
export const TOUCHES_RAFALE = 4
/** Silence après lequel une rafale est terminée (douchette réglée sans Entrée final). */
export const FIN_RAFALE_MS = 300

export const MESSAGE_RAFALE =
  'Ce champ attend un montant ou une quantité, pas un code-barres : saisissez la valeur au clavier.'

export interface EtatRafale {
  /** Valeur du champ avant la première touche de la série rapide en cours. */
  valeurAvant: string
  derniere: number
  rapides: number
  enRafale: boolean
}

export const ETAT_INITIAL: EtatRafale = { valeurAvant: '', derniere: -Infinity, rapides: 0, enRafale: false }

export interface Frappe {
  temps: number
  /** Touche maintenue (KeyboardEvent.repeat). */
  repete: boolean
  entree: boolean
  /** Valeur du champ avant cette touche. */
  valeur: string
}

/**
 * laisser : frappe normale ; rafale : douchette reconnue (remettre `valeurAvant`, avaler, prévenir) ;
 * avaler : suite de la rafale, à ignorer.
 */
export type Decision = 'laisser' | 'rafale' | 'avaler'

export function suivreFrappe(etat: EtatRafale, f: Frappe): { etat: EtatRafale; decision: Decision } {
  if (f.repete) return { etat, decision: 'laisser' }
  const ecart = f.temps - etat.derniere

  if (etat.enRafale) {
    if (ecart <= FIN_RAFALE_MS) {
      // Entrée termine la lecture : avalée, et la suivante repart de zéro.
      const suite = f.entree ? { ...ETAT_INITIAL } : { ...etat, derniere: f.temps }
      return { etat: suite, decision: 'avaler' }
    }
    etat = { ...ETAT_INITIAL }
  }

  if (f.entree) return { etat: { ...ETAT_INITIAL }, decision: 'laisser' }

  const suite: EtatRafale =
    ecart <= ECART_RAFALE_MS
      ? { ...etat, derniere: f.temps, rapides: etat.rapides + 1 }
      : { valeurAvant: f.valeur, derniere: f.temps, rapides: 1, enRafale: false }
  if (suite.rapides >= TOUCHES_RAFALE) return { etat: { ...suite, enRafale: true }, decision: 'rafale' }
  return { etat: suite, decision: 'laisser' }
}

/** Champ concerné : nombre (prix, quantité, montant) qui n'est pas fait pour la douchette. */
function estChampNombre(cible: EventTarget | null): cible is HTMLInputElement {
  if (!(cible instanceof HTMLInputElement) || cible.dataset.scan !== undefined) return false
  return cible.type === 'number' || cible.inputMode === 'numeric' || cible.inputMode === 'decimal'
}

/** Change la valeur d'un champ contrôlé par React (le setter natif, puis l'événement input). */
function remettreValeur(champ: HTMLInputElement, valeur: string): void {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
  setter?.call(champ, valeur)
  champ.dispatchEvent(new Event('input', { bubbles: true }))
}

/** À installer une fois au démarrage de l'interface, comme `installerChiffresDouchette`. */
export function installerRefusRafale(): void {
  const etats = new WeakMap<HTMLInputElement, EtatRafale>()
  window.addEventListener(
    'keydown',
    (e) => {
      const champ = e.target
      if (!estChampNombre(champ)) return
      const { etat, decision } = suivreFrappe(etats.get(champ) ?? ETAT_INITIAL, {
        temps: performance.now(),
        repete: e.repeat,
        entree: e.key === 'Enter',
        valeur: champ.value
      })
      etats.set(champ, etat)
      if (decision === 'laisser') {
        if (champ.validationMessage === MESSAGE_RAFALE) champ.setCustomValidity('')
        return
      }
      // Ni le champ, ni la page (Entrée = valider), ni la caisse ne doivent voir ces touches.
      e.preventDefault()
      e.stopImmediatePropagation()
      if (decision === 'rafale') {
        remettreValeur(champ, etat.valeurAvant)
        champ.setCustomValidity(MESSAGE_RAFALE)
        champ.reportValidity()
      }
    },
    // En capture : avant le champ et avant les raccourcis des pages.
    true
  )
  // Le message disparaît dès que l'on quitte le champ.
  window.addEventListener(
    'blur',
    (e) => {
      if (estChampNombre(e.target) && e.target.validationMessage === MESSAGE_RAFALE)
        e.target.setCustomValidity('')
    },
    true
  )
}
