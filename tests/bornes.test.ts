/**
 * B-C1 : prix et quantités absurdes (code-barres tapé à la douchette dans un champ de montant).
 * Valeurs de la cliente : 3 438 931 000 597 (Muscador ROSE) et 20 006 925 135 044 916 (MISS GOCO,
 * « 2000 » tapé puis un EAN scanné dans le même champ).
 */
import { afterEach, describe, expect, it } from 'vitest'
import { mkdtempSync, readFileSync, existsSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { MONTANT_MAX, PRIX_MAX, problemePrix, problemeQuantite, QUANTITE_MAX } from '../src/shared/bornes'
import { plafonnerMontant, plafonnerPrix } from '../src/main/core/bornes'
import { configurerJournal, noterAuJournal, TAILLE_MAX_JOURNAL, viderJournal } from '../src/main/core/journal'
import { creerProduit, ficheProduit, listeProduits } from '../src/main/modules/catalogue/produits'
import { analyserFichier } from '../src/main/modules/catalogue/import'
import { validerReception } from '../src/main/modules/achats/receptions'
import { enregistrerDepense } from '../src/main/modules/depenses/service'
import { ouvrirSession } from '../src/main/modules/caisse/service-session'
import { creerClient } from '../src/main/modules/clients/service'
import { creerPromotion } from '../src/main/modules/promotions/service'
import { executer, toutes, une } from '../src/main/db/requetes'
import type { Db } from '../src/main/db/connexion'
import type { SaisieProduit } from '../src/shared/ipc/catalogue'
import { ETAT_INITIAL, suivreFrappe, type Decision, type EtatRafale } from '../src/renderer/src/lib/rafale'
import { baseAvecDemo } from './aide'

const EAN = 3438931000597
const DEUX_MILLE_PUIS_EAN = 20006925135044916
// Démo : Afi = 2 (caissière), Kossi = 3 (gérant), Tomate = produit 3, Grossiste = fournisseur 1.
const AFI = 2
const KOSSI = 3
const GERANT = { id: KOSSI, nom: 'Kossi', role: 'gerant' as const }
const TOMATE = 3
const GROSSISTE = 1

const savon = (prixVente: number, quantiteBase = 12): SaisieProduit => ({
  nom: 'Savon Muscador ROSE',
  categorieId: null,
  unite: 'piece',
  tauxTva: 18,
  suiviPeremption: false,
  seuilAlerte: 0,
  uniteVente: { prixVente, codeBarres: null, codePlu: null, boutonTactile: false, ordreBouton: 0 },
  conditionnements: [
    {
      nom: 'Carton',
      quantiteBase,
      prixVente: 3000,
      codeBarres: null,
      codePlu: null,
      boutonTactile: false,
      ordreBouton: 0,
      actif: true
    }
  ]
})

const cartonTomate = (db: Db): number =>
  une<{ id: number }>(db, "SELECT id FROM conditionnements WHERE code_barres = '16181000000049'")!.id

describe('Plafonds (REGLES_METIER § 1.5)', () => {
  it('10 000 000 F passe, 10 000 001 F et un code-barres non', () => {
    expect(PRIX_MAX).toBe(10_000_000)
    expect(MONTANT_MAX).toBe(100_000_000)
    expect(QUANTITE_MAX).toBe(1_000_000)
    expect(problemePrix(10_000_000, 'Prix')).toBeNull()
    expect(problemePrix(10_000_001, 'Prix')).not.toBeNull()
    expect(() => plafonnerPrix(EAN, 'Prix de « Unité »')).toThrow(
      /Prix de « Unité » : .* dépasse .*douchette/
    )
    expect(plafonnerMontant(100_000_000, 'Montant')).toBe(100_000_000)
    expect(() => plafonnerMontant(100_000_001, 'Montant')).toThrow('dépasse')
    expect(problemeQuantite(1_000_000, 'Quantité')).toBeNull()
    expect(problemeQuantite(1_000_001, 'Quantité')).not.toBeNull()
  })
})

describe('Services : un code-barres dans un champ de nombre est refusé', () => {
  it('fiche produit : prix et quantité d’un conditionnement', () => {
    const db = baseAvecDemo()
    expect(() => creerProduit(db, savon(EAN))).toThrow('Prix de « Unité »')
    expect(() => creerProduit(db, savon(DEUX_MILLE_PUIS_EAN))).toThrow('douchette')
    expect(() => creerProduit(db, savon(500, 6181000000028))).toThrow('Quantité de « Carton »')
    expect(creerProduit(db, savon(10_000_000)).id).toBeGreaterThan(0)
  })

  it('réception : prix d’achat et quantité reçue', () => {
    const db = baseAvecDemo()
    const carton = cartonTomate(db)
    const recevoir = (quantite: number, prix: number): unknown =>
      validerReception(db, KOSSI, {
        fournisseurId: GROSSISTE,
        lignes: [{ conditionnementId: carton, quantite, prix }]
      })
    expect(() => recevoir(3, EAN)).toThrow('prix d’achat')
    expect(() => recevoir(EAN, 6000)).toThrow('quantité reçue')
  })

  it('import Excel : la ligne est en erreur, avec son numéro', () => {
    const db = baseAvecDemo()
    const a = analyserFichier(db, [{ ligne: 2, valeurs: { nom: 'Savon Muscador ROSE', prixVente: EAN } }])
    expect(a.aCreer).toHaveLength(0)
    expect(a.rapport[0]).toMatchObject({ ligne: 2, etat: 'erreur' })
    expect(a.rapport[0].motif).toContain('dépasse')
  })

  it('dépense, fond de caisse, plafond de crédit, promotion (services de Dev A compris)', () => {
    const db = baseAvecDemo()
    const transport = une<{ id: number }>(db, "SELECT id FROM categories_depense WHERE nom = 'Transport'")!.id
    expect(() =>
      enregistrerDepense(db, GERANT, {
        categorieId: transport,
        libelle: 'Taxi',
        montant: 100_000_001,
        source: 'fonds_propres'
      })
    ).toThrow('Montant de la dépense')
    expect(() => ouvrirSession(db, AFI, EAN)).toThrow('Fond de caisse')
    expect(() => creerClient(db, GERANT, { nom: 'Ama', plafondCredit: EAN })).toThrow('Plafond de crédit')
    expect(() =>
      creerPromotion(db, GERANT, {
        nom: 'Tomate',
        type: 'prix_fixe',
        valeur: EAN,
        produitId: TOMATE,
        dateDebut: '2099-01-01',
        dateFin: '2099-01-31'
      })
    ).toThrow('Valeur de la promotion')
  })
})

describe('Lecture d’une valeur déjà abîmée en base', () => {
  it('la liste des produits s’affiche quand même (avant B-C1 : « Erreur interne »)', () => {
    const db = baseAvecDemo()
    const { id } = creerProduit(db, savon(500))
    executer(
      db,
      'UPDATE conditionnements SET prix_vente = ? WHERE produit_id = ? AND est_defaut = 1',
      BigInt(DEUX_MILLE_PUIS_EAN),
      id
    )
    const liste = listeProduits(db)
    expect(liste.length).toBeGreaterThan(5)
    // Valeur approchée, mais visible : le gérant la voit et la corrige.
    expect(liste.find((p) => p.id === id)!.prixUnite).toBeGreaterThan(PRIX_MAX)
    expect(ficheProduit(db, id).uniteVente.prixVente).toBeGreaterThan(PRIX_MAX)
    expect(toutes(db, 'SELECT 1 AS x FROM produits')).not.toHaveLength(0)
  })

  it('une autre erreur de lecture n’est pas masquée', () => {
    const db = baseAvecDemo()
    expect(() => toutes(db, 'SELECT * FROM table_absente')).toThrow()
  })
})

describe('journal.log', () => {
  let dossier: string | null = null
  afterEach(() => {
    configurerJournal(null)
    if (dossier) rmSync(dossier, { recursive: true, force: true })
  })

  it('garde l’erreur, avec la date et la pile', () => {
    dossier = mkdtempSync(join(tmpdir(), 'journal-'))
    const fichier = join(dossier, 'journal.log')
    configurerJournal(fichier)
    noterAuJournal('ERREUR', 'Canal catalogue:produits', new RangeError('Value is too large'))
    viderJournal()
    const texte = readFileSync(fichier, 'utf8')
    expect(texte).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2} ERREUR Canal catalogue:produits/)
    expect(texte).toContain('RangeError: Value is too large')
  })

  it('tourne au-delà de la taille fixée : journal.1.log', () => {
    dossier = mkdtempSync(join(tmpdir(), 'journal-'))
    const fichier = join(dossier, 'journal.log')
    writeFileSync(fichier, 'x'.repeat(TAILLE_MAX_JOURNAL))
    configurerJournal(fichier)
    noterAuJournal('ALERTE', 'nouvelle ligne')
    viderJournal()
    expect(existsSync(join(dossier, 'journal.1.log'))).toBe(true)
    expect(readFileSync(fichier, 'utf8')).toContain('ALERTE nouvelle ligne')
  })
})

describe('Rafale de douchette dans un champ de nombre (écran)', () => {
  /** Joue des frappes (écart en ms avant chaque touche) et renvoie les décisions. */
  function jouer(ecarts: number[], options: { entreeFinale?: boolean; repete?: boolean } = {}): Decision[] {
    let etat: EtatRafale = ETAT_INITIAL
    let temps = 1000
    const decisions: Decision[] = []
    const touches = ecarts.map((e) => ({ e, entree: false }))
    if (options.entreeFinale) touches.push({ e: 5, entree: true })
    for (const t of touches) {
      temps += t.e
      const r = suivreFrappe(etat, { temps, repete: !!options.repete, entree: t.entree, valeur: '2000' })
      etat = r.etat
      decisions.push(r.decision)
    }
    return decisions
  }

  it('13 chiffres à 5 ms puis Entrée : rafale dès la 4e touche, le reste et Entrée avalés', () => {
    const d = jouer([500, ...Array(12).fill(5)], { entreeFinale: true })
    expect(d.slice(0, 3)).toEqual(['laisser', 'laisser', 'laisser'])
    expect(d[3]).toBe('rafale')
    expect(d.slice(4)).toEqual(Array(10).fill('avaler'))
  })

  it('la valeur d’avant la rafale est gardée pour être remise', () => {
    let etat: EtatRafale = ETAT_INITIAL
    const valeurs = ['2000', '20006', '200069', '2000692']
    valeurs.forEach((valeur, i) => {
      etat = suivreFrappe(etat, { temps: 1000 + i * 5, repete: false, entree: false, valeur }).etat
    })
    expect(etat).toMatchObject({ enRafale: true, valeurAvant: '2000' })
  })

  it('frappe humaine (120 ms), touche maintenue, 3 touches rapides puis une pause : jamais de rafale', () => {
    expect(jouer(Array(8).fill(120), { entreeFinale: true })).not.toContain('rafale')
    expect(jouer(Array(20).fill(30), { repete: true })).not.toContain('rafale')
    expect(jouer([500, 10, 10, 400, 10, 10, 400], { entreeFinale: true })).not.toContain('rafale')
  })

  it('après une pause, le champ se saisit de nouveau normalement', () => {
    const d = jouer([500, 5, 5, 5, 5, 600, 150])
    expect(d[3]).toBe('rafale')
    expect(d.slice(5)).toEqual(['laisser', 'laisser'])
  })
})
