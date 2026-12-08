/**
 * Propriétaire : Dev A.
 *
 * Enregistrement d'une vente (règle 6.3) — le modèle de transaction du projet, lu par Dev B.
 *
 * Tout se fait dans UNE transaction : la vente, ses lignes, ses mouvements de stock et ses
 * paiements existent ensemble ou pas du tout. L'écran n'envoie que des identifiants, des
 * quantités et des paiements : prix, coûts et TVA sont relus en base. L'impression et le tiroir
 * viennent APRÈS, hors transaction (tâche A3).
 *
 * Remises (règle 6.6, A5) : montants contrôlés ici, plafond de la caissière relu dans les
 * paramètres, chaque remise journalisée dans la même transaction que la vente.
 *
 * FEFO (règle 5.1, A9) : un produit suivi en péremption sort de ses lots, la date la plus proche
 * d'abord (`allouerFefo` de Dev B), un mouvement par lot ; le reste sort sans lot, jamais bloquant.
 *
 * Crédit (règle 7, A11) : la part `credit` exige un client actif dont le plafond tient ; la créance
 * naît dans la même transaction que la vente.
 *
 * Avoir en boutique (règle 7.2, A11) : la part `avoir` exige un client actif et ne dépasse pas son solde
 * (relu dans la transaction) ; elle se prend sur les avoirs les plus anciens d'abord.
 */
import { randomUUID } from 'node:crypto'
import type {
  AccordRemiseDonne,
  ModePaiementVente,
  RequeteAccordRemise,
  RequeteVente,
  VenteEnregistree
} from '@shared/ipc/caisse'
import type { Role } from '@shared/types'
import { ajouterJours, DELAI_CREDIT_JOURS } from '@shared/clients'
import { formaterFCFA } from '@shared/format'
import type { Db } from '../../db/connexion'
import { avecTransaction, executer, toutes, une } from '../../db/requetes'
import { enregistrerMouvement, stockProduit } from '../../core/mouvements'
import { prochainNumero } from '../../core/numerotation'
import { journaliser } from '../../core/audit'
import { ErreurMetier } from '../../core/erreurs'
import { plafonnerMontant, plafonnerQuantite } from '../../core/bornes'
import { verifierCodeCompte } from '../auth/service'
import { lireParametres } from '../parametres/service'
import { allouerFefo } from '../stock/fefo'
import { encoursClient } from '../clients/service'
import { depenserAvoirs, soldeAvoirs } from '../clients/service-avoir'
import { ventilerTva } from './calculs'
import { meilleurePromotion } from '../promotions/service'
import { sessionOuverte } from './service-session'

const MODES: Record<ModePaiementVente, string> = {
  especes: 'Espèces',
  tmoney: 'TMoney',
  flooz: 'Flooz',
  credit: 'Crédit',
  avoir: 'Avoir'
}
const MOBILE_MONEY: ModePaiementVente[] = ['tmoney', 'flooz']
const DATE_ISO = /^\d{4}-\d{2}-\d{2}$/

/** Un conditionnement tel que la base le connaît au moment de la vente. */
interface ConditionnementEnBase {
  conditionnementId: number
  produitId: number
  designation: string
  quantiteBase: number
  prixVente: number
  tauxTva: number
  /** CUMP par unité de base. */
  cump: number
  /** 1 = produit suivi par lots avec date de péremption : il sort en FEFO (A9). */
  suiviPeremption: number
}

/** Une ligne préparée, prête à être photocopiée dans lignes_vente. */
export interface LignePreparee extends ConditionnementEnBase {
  /**
   * Promotion appliquée (A16, règle 5.2) : `prixVente` est alors le prix PROMOTIONNEL, c'est celui que le
   * client paie et que la ligne photocopie ; `prixNormal` garde le prix du catalogue. null sans promotion.
   */
  prixNormal: number | null
  promotion: { id: number; nom: string } | null
  quantite: number
  remise: number
  /** Quantité × prix − remise. */
  totalLigne: number
  quantiteBaseTotale: number
}

const estMontant = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 0

function lireConditionnement(db: Db, conditionnementId: number): ConditionnementEnBase {
  const c = une<ConditionnementEnBase>(
    db,
    `SELECT v.conditionnement_id AS conditionnementId, v.produit_id AS produitId, v.designation,
            v.quantite_base AS quantiteBase, v.prix_vente AS prixVente, v.taux_tva AS tauxTva,
            p.cout_moyen_pondere AS cump, v.suivi_peremption AS suiviPeremption
     FROM v_catalogue_vente v JOIN produits p ON p.id = v.produit_id
     WHERE v.conditionnement_id = ?`,
    conditionnementId
  )
  if (!c) {
    throw new ErreurMetier(
      'Un article du ticket n’est plus en vente (désactivé ou supprimé du catalogue). Retirez-le du ticket.'
    )
  }
  return c
}

/** Lignes relues en base et contrôlées (quantités, remises) : sert aussi à la proforma (A10). */
export function preparerLignes(db: Db, lignes: RequeteVente['lignes']): LignePreparee[] {
  if (!Array.isArray(lignes) || lignes.length === 0) {
    throw new ErreurMetier('Le ticket est vide : scannez un article avant d’encaisser.')
  }
  return lignes.map(({ conditionnementId, quantite, remise = 0 }) => {
    if (!Number.isInteger(quantite) || quantite < 1) {
      throw new ErreurMetier('Quantité invalide sur une ligne : saisissez un nombre entier d’au moins 1.')
    }
    const c = lireConditionnement(db, conditionnementId)
    plafonnerQuantite(quantite, `Quantité de « ${c.designation} »`)
    if (!estMontant(remise)) {
      throw new ErreurMetier(
        `Remise invalide sur « ${c.designation} » : saisissez un montant en francs, sans virgule.`
      )
    }
    // Promotion du jour (A16) : le prix est relu et calculé ici, jamais envoyé par l'écran.
    const promo = meilleurePromotion(db, c.produitId, c.quantiteBase, c.prixVente)
    const prix = promo?.prix ?? c.prixVente
    const brut = quantite * prix
    if (remise > brut) {
      throw new ErreurMetier(
        `La remise sur « ${c.designation} » (${formaterFCFA(remise)}) dépasse le montant de la ligne (${formaterFCFA(brut)}).`
      )
    }
    return {
      ...c,
      prixVente: prix,
      prixNormal: promo ? c.prixVente : null,
      promotion: promo ? { id: promo.id, nom: promo.nom } : null,
      quantite,
      remise,
      totalLigne: brut - remise,
      quantiteBaseTotale: quantite * c.quantiteBase
    }
  })
}

/** Remise sur le ticket : entière, au plus le total des lignes (règle 6.6). */
export function controlerRemiseGlobale(remiseGlobale: unknown, totalLignes: number): number {
  if (remiseGlobale === undefined) return 0
  if (!estMontant(remiseGlobale)) {
    throw new ErreurMetier('Remise sur le ticket invalide : saisissez un montant en francs, sans virgule.')
  }
  if (remiseGlobale > totalLignes) {
    throw new ErreurMetier(
      `La remise sur le ticket (${formaterFCFA(remiseGlobale)}) dépasse le total des articles (${formaterFCFA(totalLignes)}).`
    )
  }
  return remiseGlobale
}

const roleDe = (db: Db, utilisateurId: number): Role | undefined =>
  une<{ role: Role }>(db, 'SELECT role FROM utilisateurs WHERE id = ? AND actif = 1', utilisateurId)?.role

const estGerant = (role: Role | undefined): boolean => role === 'gerant' || role === 'admin'

/**
 * Accord du gérant pour dépasser le plafond (règle 6.6) : le gérant tape son code sur la caisse, le
 * principal vérifie le code tout de suite et remet un jeton à usage unique. L'écran ne garde que le
 * jeton, jamais le code. L'accord vaut pour CETTE caissière et jusqu'à CE montant de remises : au-delà,
 * il faut un nouvel accord. Gardé en mémoire : un redémarrage de l'application le fait redemander.
 */
interface AccordRemise {
  gerantId: number
  caissierId: number
  montantMax: number
}

const accords = new Map<string, AccordRemise>()

/** Comptes qui peuvent autoriser une remise : gérants et admins actifs, par ordre alphabétique. */
export function gerantsActifs(db: Db): { id: number; nom: string }[] {
  return toutes<{ id: number; nom: string }>(
    db,
    "SELECT id, nom FROM utilisateurs WHERE actif = 1 AND role IN ('gerant', 'admin') ORDER BY nom"
  )
}

/**
 * Vérifie le code du gérant (même verrouillage que la connexion) et renvoie le jeton de l'accord.
 * Hors de toute transaction de vente : un code faux reste compté.
 */
export function autoriserRemise(db: Db, caissierId: number, demande: RequeteAccordRemise): AccordRemiseDonne {
  if (!Number.isInteger(demande.montant) || demande.montant < 1) {
    throw new ErreurMetier('Montant de remise invalide : saisissez un montant en francs, sans virgule.')
  }
  plafonnerMontant(demande.montant, 'Montant de remise')
  if (!Number.isInteger(demande.utilisateurId) || !estGerant(roleDe(db, demande.utilisateurId))) {
    throw new ErreurMetier('Seul un gérant peut autoriser cette remise : choisissez un compte de gérant.')
  }
  const gerant = verifierCodeCompte(db, demande.utilisateurId, String(demande.code ?? ''))
  const jeton = randomUUID()
  accords.set(jeton, { gerantId: gerant.id, caissierId, montantMax: demande.montant })
  return { jeton, gerant: gerant.nom, montantMax: demande.montant }
}

/**
 * Plafond de la caissière (règle 6.6) : il porte sur le total des remises du ticket. Non renseigné
 * (D-A3 en attente) = aucune remise sans gérant. Renvoie le gérant qui a autorisé, quand il en a
 * fallu un. Sert aussi à la proforma (A10), qui ne consomme pas l'accord.
 */
export function controlerPlafond(
  db: Db,
  utilisateurId: number,
  totalRemises: number,
  jeton: string | undefined
): number | undefined {
  if (totalRemises === 0 || estGerant(roleDe(db, utilisateurId))) return undefined
  const plafond = lireParametres(db).plafondRemiseCaissier ?? 0
  if (totalRemises <= plafond) return undefined
  const accord = jeton === undefined ? undefined : accords.get(jeton)
  if (accord && accord.caissierId === utilisateurId && estGerant(roleDe(db, accord.gerantId))) {
    if (totalRemises <= accord.montantMax) return accord.gerantId
    throw new ErreurMetier(
      `Remise de ${formaterFCFA(totalRemises)} au-delà de l’accord du gérant (${formaterFCFA(accord.montantMax)}) : faites-lui taper son code à nouveau.`
    )
  }
  throw new ErreurMetier(
    plafond === 0
      ? `Une remise de ${formaterFCFA(totalRemises)} demande l’accord du gérant : faites-lui taper son code.`
      : `Remise de ${formaterFCFA(totalRemises)} au-delà de votre plafond (${formaterFCFA(plafond)}) : faites taper le code du gérant.`
  )
}

/** Contrôle des paiements (règle 6.5). Renvoie les espèces reçues et la monnaie à rendre. */
function controlerPaiements(
  requete: RequeteVente,
  totalTtc: number
): { montantRecu: number; monnaieRendue: number } {
  const paiements = requete.paiements ?? []
  if (paiements.length === 0) throw new ErreurMetier('Choisissez un mode de paiement avant d’encaisser.')

  for (const p of paiements) {
    // hasOwn et non « in » : un mode forgé comme 'constructor' ne doit pas passer.
    if (!Object.hasOwn(MODES, p.mode)) throw new ErreurMetier('Mode de paiement non accepté à la caisse.')
    if (!estMontant(p.montant) || p.montant === 0) {
      throw new ErreurMetier(
        `Montant ${MODES[p.mode]} invalide : saisissez un montant en francs, sans virgule.`
      )
    }
    plafonnerMontant(p.montant, `Montant ${MODES[p.mode]}`)
    if (MOBILE_MONEY.includes(p.mode) && !p.reference?.trim()) {
      throw new ErreurMetier(`Saisissez la référence de la transaction ${MODES[p.mode]}.`)
    }
  }

  const paye = paiements.reduce((s, p) => s + p.montant, 0)
  if (paye < totalTtc)
    throw new ErreurMetier(`Paiement incomplet : il manque ${formaterFCFA(totalTtc - paye)}.`)
  if (paye > totalTtc) {
    throw new ErreurMetier(
      `Paiement supérieur au total de ${formaterFCFA(paye - totalTtc)} : corrigez les montants.`
    )
  }

  const especes = paiements.filter((p) => p.mode === 'especes').reduce((s, p) => s + p.montant, 0)
  if (especes === 0) return { montantRecu: 0, monnaieRendue: 0 }
  const montantRecu = requete.montantRecu ?? especes
  if (!estMontant(montantRecu)) {
    throw new ErreurMetier('Montant reçu invalide : saisissez un montant en francs, sans virgule.')
  }
  plafonnerMontant(montantRecu, 'Montant reçu')
  if (montantRecu < especes) {
    throw new ErreurMetier(`Espèces reçues insuffisantes : il manque ${formaterFCFA(especes - montantRecu)}.`)
  }
  return { montantRecu, monnaieRendue: montantRecu - especes }
}

interface AvoirControle {
  clientId: number
  client: string
  montant: number
}

/**
 * Part payée par avoir (REGLES_METIER § 7.2) : un seul paiement `avoir`, au nom d'un client actif, dans la
 * limite de son solde. Les cumuls sont relus ici, dans la transaction de la vente.
 */
function controlerAvoir(db: Db, requete: RequeteVente): AvoirControle | null {
  const parts = requete.paiements.filter((p) => p.mode === 'avoir')
  if (parts.length === 0) return null
  if (parts.length > 1) throw new ErreurMetier('Une seule part payée par avoir par ticket : additionnez-les.')
  if (requete.clientId === undefined) throw new ErreurMetier('Choisissez le client avant de payer par avoir.')
  const c = une<{ nom: string; actif: number }>(
    db,
    'SELECT nom, actif FROM clients WHERE id = ?',
    requete.clientId
  )
  if (!c) throw new ErreurMetier('Client introuvable : choisissez-le à nouveau.')
  if (!c.actif) throw new ErreurMetier(`« ${c.nom} » est désactivé : choisissez un autre client.`)
  const solde = soldeAvoirs(db, requete.clientId)
  if (parts[0].montant > solde) {
    throw new ErreurMetier(
      `L’avoir de « ${c.nom} » est de ${formaterFCFA(solde)} : impossible d’en dépenser ${formaterFCFA(parts[0].montant)}.`
    )
  }
  return { clientId: requete.clientId, client: c.nom, montant: parts[0].montant }
}

interface CreditControle {
  clientId: number
  client: string
  montant: number
  echeance: string
  encoursApres: number
}

/**
 * Part à crédit (REGLES_METIER § 7 et 7.1, A11) : client actif obligatoire, plafond strict (pas de code
 * du gérant : il relève d'abord le plafond dans la fiche), échéance à 30 jours par défaut. Relu dans
 * la transaction de la vente : deux ventes à crédit simultanées ne dépassent pas le plafond à elles deux.
 */
function controlerCredit(db: Db, requete: RequeteVente): CreditControle | null {
  const credits = requete.paiements.filter((p) => p.mode === 'credit')
  if (credits.length === 0) return null
  if (credits.length > 1) throw new ErreurMetier('Une seule part à crédit par ticket : additionnez-les.')
  if (requete.clientId === undefined) throw new ErreurMetier('Choisissez le client avant de vendre à crédit.')
  const c = une<{ nom: string; plafond: number; actif: number }>(
    db,
    'SELECT nom, plafond_credit AS plafond, actif FROM clients WHERE id = ?',
    requete.clientId
  )
  if (!c) throw new ErreurMetier('Client introuvable : choisissez-le à nouveau.')
  if (!c.actif) throw new ErreurMetier(`« ${c.nom} » est désactivé : pas de vente à crédit.`)
  if (c.plafond === 0) {
    throw new ErreurMetier(
      `« ${c.nom} » n’a pas de crédit autorisé : le gérant fixe son plafond dans sa fiche.`
    )
  }
  const montant = credits[0].montant
  const encoursApres = encoursClient(db, requete.clientId) + montant
  if (encoursApres > c.plafond) {
    const reste = Math.max(0, c.plafond - (encoursApres - montant))
    throw new ErreurMetier(
      `Plafond de crédit de « ${c.nom} » dépassé : il lui reste ${formaterFCFA(reste)} sur ${formaterFCFA(c.plafond)}. ` +
        'Faites payer la différence, ou demandez au gérant de relever le plafond.'
    )
  }
  const aujourdhui = une<{ j: string }>(db, "SELECT date('now','localtime') AS j")!.j
  const echeance = requete.echeance?.trim() || ajouterJours(aujourdhui, DELAI_CREDIT_JOURS)
  const dateValide =
    DATE_ISO.test(echeance) && new Date(`${echeance}T00:00:00Z`).toISOString().startsWith(echeance)
  if (!dateValide) throw new ErreurMetier('Date d’échéance invalide : choisissez-la dans le calendrier.')
  if (echeance < aujourdhui) throw new ErreurMetier('L’échéance du crédit ne peut pas être dans le passé.')
  return { clientId: requete.clientId, client: c.nom, montant, echeance, encoursApres }
}

/** Numéros des lots périmés du produit qui ont encore du stock, le plus ancien d'abord. */
function lotsPerimesEnStock(db: Db, produitId: number): string[] {
  return toutes<{ numero: string }>(
    db,
    `SELECT COALESCE(l.numero_lot, 'sans numéro') AS numero
     FROM lots l JOIN mouvements_stock m ON m.lot_id = l.id
     WHERE l.produit_id = ? AND l.date_peremption < date('now','localtime')
     GROUP BY l.id HAVING SUM(m.quantite) > 0
     ORDER BY l.date_peremption, l.id`,
    produitId
  ).map((l) => l.numero)
}

export function enregistrerVente(db: Db, utilisateurId: number, requete: RequeteVente): VenteEnregistree {
  const vente = avecTransaction(db, () => {
    const session = sessionOuverte(db, utilisateurId)
    if (!session) throw new ErreurMetier('Ouvrez la caisse (fond de caisse) avant d’encaisser.')

    const lignes = preparerLignes(db, requete.lignes)
    const remiseGlobale = controlerRemiseGlobale(
      requete.remiseGlobale,
      lignes.reduce((s, l) => s + l.totalLigne, 0)
    )
    const totaux = ventilerTva(
      lignes.map((l) => ({ totalTtc: l.totalLigne, tauxTva: l.tauxTva })),
      remiseGlobale
    )
    if (totaux.totalTtc === 0) {
      throw new ErreurMetier('Un ticket ne peut pas être gratuit : pour un don, faites une sortie de stock.')
    }
    const totalRemises = remiseGlobale + lignes.reduce((s, l) => s + l.remise, 0)
    const autorisePar = controlerPlafond(db, utilisateurId, totalRemises, requete.jetonRemise)
    const { montantRecu, monnaieRendue } = controlerPaiements(requete, totaux.totalTtc)
    const credit = controlerCredit(db, requete)
    const avoir = controlerAvoir(db, requete)
    // Un client sans crédit (pour la facture, plus tard) doit au moins exister.
    if (!credit && !avoir && requete.clientId !== undefined) {
      if (!une(db, 'SELECT id FROM clients WHERE id = ? AND actif = 1', requete.clientId)) {
        throw new ErreurMetier('Client introuvable ou désactivé : choisissez-le à nouveau.')
      }
    }

    // Le numéro n'est pris qu'une fois tout contrôlé ; en cas d'échec plus loin, le rollback le rend.
    const numeroTicket = prochainNumero(db, 'T')
    const venteId = executer(
      db,
      `INSERT INTO ventes (numero_ticket, session_caisse_id, utilisateur_id, client_id, est_credit,
                           total_ht, total_tva, total_ttc, remise_globale, montant_recu, monnaie_rendue)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      numeroTicket,
      session.id,
      utilisateurId,
      requete.clientId ?? null,
      credit ? 1 : 0,
      totaux.totalHt,
      totaux.totalTva,
      totaux.totalTtc,
      remiseGlobale,
      montantRecu,
      monnaieRendue
    ).id

    // Produits suivis dont une part est sortie sans lot : à vérifier contre leurs lots périmés.
    const sansLot = new Set<number>()
    for (const l of lignes) {
      // FEFO (A9, règle 5.1) : un mouvement par lot servi, date la plus proche d'abord. Calculé ligne
      // après ligne dans la transaction : deux lignes du même produit se suivent sans se chevaucher.
      const parts = l.suiviPeremption
        ? allouerFefo(db, l.produitId, l.quantiteBaseTotale)
        : [{ lotId: null, quantite: l.quantiteBaseTotale }]
      // Une seule colonne lot sur la ligne : renseignée si un seul lot la sert entièrement. Le détail
      // exact est dans les mouvements de la vente (validé par Dev A, 2026-10-12).
      const lotUnique = parts.length === 1 ? parts[0].lotId : null

      // Photocopie au moment T : l'historique ne bouge plus si le catalogue change.
      executer(
        db,
        `INSERT INTO lignes_vente (vente_id, produit_id, conditionnement_id, lot_id, designation, quantite,
                                   prix_unitaire, remise_ligne, taux_tva, cout_unitaire, quantite_base_totale,
                                   total_ligne, prix_normal, promotion_id, promotion_nom)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        venteId,
        l.produitId,
        l.conditionnementId,
        lotUnique,
        l.designation,
        l.quantite,
        l.prixVente,
        l.remise,
        l.tauxTva,
        l.cump * l.quantiteBase,
        l.quantiteBaseTotale,
        l.totalLigne,
        l.prixNormal,
        l.promotion?.id ?? null,
        l.promotion?.nom ?? null
      )
      for (const part of parts) {
        if (part.lotId === null && l.suiviPeremption) sansLot.add(l.produitId)
        enregistrerMouvement(db, {
          produitId: l.produitId,
          lotId: part.lotId,
          type: 'vente',
          quantite: -part.quantite,
          coutUnitaire: l.cump,
          documentType: 'vente',
          documentId: venteId,
          utilisateurId
        })
      }
    }

    for (const p of requete.paiements) {
      executer(
        db,
        'INSERT INTO paiements (vente_id, mode, montant, reference) VALUES (?, ?, ?, ?)',
        venteId,
        p.mode,
        p.montant,
        p.reference?.trim() || null
      )
    }

    // L'avoir est dépensé avec la vente, dans la même transaction (REGLES_METIER § 7.2).
    let soldeAvoirApres = 0
    if (avoir) {
      const detail = depenserAvoirs(db, {
        clientId: avoir.clientId,
        venteId,
        montant: avoir.montant,
        utilisateurId
      })
      soldeAvoirApres = soldeAvoirs(db, avoir.clientId)
      journaliser(db, {
        utilisateurId,
        action: 'utilisation_avoir',
        entite: 'ventes',
        entiteId: venteId,
        apres: {
          numeroTicket,
          client: avoir.client,
          montant: avoir.montant,
          avoirs: detail.map((d) => d.numero).join(', ')
        }
      })
    }

    // La créance naît avec la vente, dans la même transaction (REGLES_METIER § 7).
    if (credit) {
      executer(
        db,
        'INSERT INTO creances (vente_id, client_id, montant_initial, date_echeance) VALUES (?, ?, ?, ?)',
        venteId,
        credit.clientId,
        credit.montant,
        credit.echeance
      )
      journaliser(db, {
        utilisateurId,
        action: 'vente_credit',
        entite: 'ventes',
        entiteId: venteId,
        apres: { numeroTicket, client: credit.client, montant: credit.montant, echeance: credit.echeance }
      })
    }

    // Chaque remise est journalisée (règle 6.6), au nom de la caissière, avec le gérant qui l'a autorisée.
    const remises = [
      ...lignes
        .filter((l) => l.remise > 0)
        .map((l) => ({ portee: 'ligne', designation: l.designation, montant: l.remise })),
      ...(remiseGlobale > 0 ? [{ portee: 'ticket', montant: remiseGlobale }] : [])
    ]
    for (const r of remises) {
      journaliser(db, {
        utilisateurId,
        action: 'remise',
        entite: 'ventes',
        entiteId: venteId,
        apres: { numeroTicket, ...r, ...(autorisePar !== undefined && { autoriseeParId: autorisePar }) }
      })
    }

    // Stock négatif : jamais bloquant (D-A1 en attente), signalé à l'écran.
    const alertesStock = [...new Set(lignes.map((l) => l.produitId))]
      .map((produitId) => ({ produitId, stockApres: stockProduit(db, produitId) }))
      .filter((a) => a.stockApres < 0)
      .map((a) => ({
        ...a,
        designation: une<{ nom: string }>(db, 'SELECT nom FROM produits WHERE id = ?', a.produitId)!.nom
      }))

    // Part sortie sans lot alors qu'il reste du stock dans un lot périmé : la boîte vendue vient peut-être
    // de ce lot (le FEFO ne sert jamais un périmé). Jamais bloquant ; signalé à la caissière.
    const alertesPeremption = [...sansLot]
      .map((produitId) => ({
        produitId,
        designation: une<{ nom: string }>(db, 'SELECT nom FROM produits WHERE id = ?', produitId)!.nom,
        lots: lotsPerimesEnStock(db, produitId)
      }))
      .filter((a) => a.lots.length > 0)

    return {
      venteId,
      numeroTicket,
      totalTtc: totaux.totalTtc,
      monnaieRendue,
      alertesStock,
      alertesPeremption,
      credit: credit
        ? {
            client: credit.client,
            montant: credit.montant,
            echeance: credit.echeance,
            encoursApres: credit.encoursApres
          }
        : null,
      avoir: avoir ? { client: avoir.client, montant: avoir.montant, soldeApres: soldeAvoirApres } : null
    }
  })
  // Usage unique : l'accord tombe avec la vente qu'il a permise (pas avant, un refus de paiement le garde).
  if (requete.jetonRemise !== undefined) accords.delete(requete.jetonRemise)
  return vente
}
