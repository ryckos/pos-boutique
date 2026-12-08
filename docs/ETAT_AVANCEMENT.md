# État d'avancement

**SOURCE UNIQUE de l'avancement du projet.** À mettre à jour à chaque fin de session (`/cloturer`)
et à chaque PR. Les commandes `/plan`, `/tache-en-cours`, `/taches-terminees` et `/tache-suivante`
lisent ce fichier : s'il est faux, elles répondent faux.

Légende : ✅ terminé · 🔄 en cours · ⏳ à faire · ⛔ bloqué (préciser par quoi dans « Notes »)

Une tâche ne passe à ✅ que lorsque sa PR est **fusionnée dans `test`**. Tant qu'elle est en cours,
elle reste 🔄 avec le nom de sa branche dans « Notes ».

## Rendez-vous entre développeurs (contrats)

Un contrat livré débloque l'autre développeur. Statut : ✅ livré · 🔄 en cours · ⏳ à faire.

| Contrat                                                   | Livré par | Attendu par | Échéance | Statut | Bloque |
|-----------------------------------------------------------|-----------|-------------|----------|--------|--------|
| `catalogue:rechercherCode`, `catalogue:grille`, `catalogue:rechercher` | socle | A | — | ✅ | — |
| `core/mouvements`, `numerotation`, `audit`, `session`     | socle     | A et B      | —        | ✅     | — |
| Contrôle des rôles sur tous les canaux                    | B         | A           | fin S3   | ✅     | revue faite (PR #4 B1) ; 2 canaux `materiel:*` corrigés par A (PR #5) |
| `catalogue:conditionnementsProduit`                       | B         | A           | fin S4   | ✅     | PR #10 — `{ produitId }` → `ArticleCatalogue[]`, Unité d'abord ; débloque le bouton de conditionnement d'A1.2 |
| Catégorie dans `ArticleCatalogue` (`categorie`) — demandé le 2026-09-23 | B | A     | avec B2.1 | ✅    | PR #8 : nom du rayon, champ optionnel toujours renseigné — débloque les onglets de A1.2 |
| `parametres:lire` (puis `ecrire`)                         | B         | A           | fin S5   | ✅     | PR #17 (lecture) — sans requête → `ParametresBoutique` (objet typé, défauts appliqués) ; `lireParametres(db)` appelable directement dans le principal pour le ticket ; `ecrire` (gérant pour `imprimante*`) livré PR #19 |
| `caisse:enregistrerVente` (modèle de transaction)         | A         | B (lecture) | fin S5   | ✅     | PR #7 — `service-vente.ts`, modèle de transaction à lire |
| Stock initial de démarrage                                | B         | A (recette) | fin S7   | ✅     | PR #21 — écran « Stock initial » (gérant), à utiliser sur des produits importés par Excel pour la recette Phase 1 |
| `stock/allouerFefo(db, produitId, qteBase)`               | B         | A           | fin S10  | ✅     | PR #35 — `allouerFefo` de `modules/stock/fefo.ts` → `{ lotId: number \| null; quantite }[]`, somme = `qteBase`, un mouvement par part ; lots périmés jamais servis ; reste sans lot (REGLES_METIER § 5.1) ; débloque A9 |
| `caisse/sessionOuverte()`, `enregistrerMouvementCaisse()` | A         | B           | fin S10  | ✅     | PR #55 — débloque B13 (source caisse) et le règlement fournisseur au tiroir : `sessionOuverte(db)` (seule caisse ouverte, sinon `null`), `enregistrerMouvementCaisse(db, { sessionId, utilisateurId, sens, motif, montant, commentaire, documentType?, documentId? })` et `annulerMouvementCaisse` dans `modules/caisse/service-mouvements.ts`, à appeler dans la transaction du document ; sortie ≤ tiroir ; motif `reglement_fournisseur` ajouté |
| `caisse:ventesPeriode`                                    | A         | B           | fin S16  | ✅     | PR #73, livré en avance : `ventesPeriode(db, { du, au })` de `modules/caisse/service-rapports.ts` → `VentesPeriode` (`chiffreAffaires`, `cout`, `marge`, `margeHt`…), à appeler directement dans `rapports-gestion/resultat.ts` (REGLES_METIER § 11) ; débloque la marge de B14 |
| Alertes rupture et péremption (lecture)                   | B         | A           | fin S17  | ✅     | PR #78 — A15 ; canal `stock:alertesAccueil` (gérant) → `AlertesAccueil` (ruptures, stocks bas, périmés, urgents, proches, valeur en jeu, 5 premiers de chaque) (REGLES_METIER § 3.3) |
| Libellés du journal des clients (`src/shared/audit.ts`) — demandé le 2026-10-31 | B | A | avec A11 | ✅ | Branche `b/libelles-clients` : les 5 actions des clients et du crédit, plus 6 actions de la caisse restées sans libellé (`mouvement_caisse`, `annulation_mouvement_caisse`, `retour_client`, `facture`, `edition_facture`, `proforma`) ; un test relit désormais toutes les actions du code |
| Bouton « Promo −20 % » de la page Péremptions — demandé le 2026-11-01 | A | B | après A16 | ⏳ | Pointer vers `/promotions?produit=<id>&pourcent=20&fin=<date de péremption du lot>` (`PagePeremptions.tsx`) ; la page de promotions lit ces paramètres et ouvre le formulaire pré-rempli |
| Correctif B-C1 : prix et quantités absurdes (code-barres tapé dans un champ de montant) — demandé le 2026-11-28 | A | B | avant la livraison de la version finale | ✅ | **PR #98 (2026-12-08) : les 5 points faits, services de Dev A compris (accord de Dev B), voir B-C1 ci-dessous ; livré dans la 1.0.0-rc.4.** **Constat (cliente)** : « Erreur interne » sur Produits et Stock initial. `conditionnements.prix_vente` (INTEGER) contenait `20006925135044916` (MISS GOCO, id 200) et `3438931000597` (Muscador ROSE, id 205), sans `code_barres` : la douchette a rempli le champ prix au lieu du champ code-barres. `node:sqlite` refuse de lire un entier > 2^53 : `listeProduits` (`catalogue/produits.ts`) plante pour **toute la liste**. **À faire** : (1) refuser à la saisie un prix hors plage (plafond raisonnable à fixer avec Dev A, par ex. 10 000 000 F) et une quantité absurde, dans les services du catalogue, de l'import Excel (B3), du stock initial (B6), des réceptions (B8), des sorties et inventaires : `ErreurMetier` en français qui dit quoi faire ; (2) champs de montant et de quantité de l'interface : détecter une rafale de chiffres de douchette (touches très rapprochées, ≥ 8 chiffres) et la refuser, avec un message « Ce champ attend un prix, pas un code-barres » ; sans bloquer la saisie normale au clavier ; (3) lecture robuste : qu'une ligne corrompue ne fasse plus échouer toute la liste (lecture en `readBigInts` ou garde SQL) ; (4) **journal de l'application** : `gerer.ts` n'écrit que dans `console.error`, donc rien n'est conservé chez la cliente ; écrire les erreurs dans un fichier du dossier de données (`journal.log`, rotation simple, sans nouvelle dépendance) et le dire dans `DEPLOIEMENT.md` ; (5) tests : un prix > plafond refusé, une liste qui s'affiche malgré une ligne corrompue. **Note d'audit** : la réparation (UPDATE direct de `prix_vente` sur les ids 200 et 205, le 2026-11-28) n'est pas dans `journal_audit` ; une ligne d'explication peut y être ajoutée. À vérifier aussi : le même défaut sur d'autres colonnes entières (`prix_vente` des promotions A16, montants des dépenses, plafond de crédit) |

## Phase 0 — Validation matérielle ✅
| Test | Objet                              | Résultat                                                |
|------|------------------------------------|---------------------------------------------------------|
| T1   | Douchette (émulation clavier)      | ✅                                                      |
| T2   | Impression ESC/POS + accents       | ✅ — cp1252, partage réseau « XPOS » (DECISIONS D-20)   |
| T3   | Impulsion tiroir-caisse            | ✅                                                      |
| T4   | Double écran                       | ✅                                                      |
| T5   | SQLite + coupure                   | ✅                                                      |

## Socle (initialisation) ✅
Le socle comprend :
- les migrations : schéma v2 et séquences ;
- le noyau : mouvements, contre-passation, audit, numérotation, session, PIN ;
- l'IPC typé et le preload générique ;
- la connexion par PIN ;
- le menu par rôle ;
- les contrats `catalogue:*` ;
- l'impression et le tiroir, avec le correctif D-05 ;
- le relais vers l'écran client ;
- les données de démo ;
- 17 tests ;
- la CI.

## Phase 1 — Caisse et ventes (S3–S8)
| Tâche | Intitulé                                        | Dev | Statut | Notes |
|-------|-------------------------------------------------|-----|--------|-------|
| A1.1  | Panier et logique de calcul                     | A   | ✅     | PR #3 — essai à la vraie douchette sur le terminal encore à faire (validé en simulation) |
| A1.2  | Grille, recherche F2, conditionnement, attente  | A   | ✅     | PR #6 (attente, F2, raccourcis) et #15 (onglets de rayons, changer le conditionnement) |
| A2    | Encaissement et enregistrement de la vente      | A   | ✅     | PR #7 (serveur) et #14 (ouverture de caisse, fenêtre de paiement) — impression et tiroir en A3 |
| A3    | Ticket, tiroir, réglages matériel               | A   | ✅     | PR #18 fusionnée (ticket, tiroir, réimpression DUPLICATA, Réglages matériel ; en-tête et imprimante dans les paramètres de B5) ; **essai sur le terminal avec la Xprinter réalisé et validé par Dev A le 2026-11-01** ; page de codes **cp1252** par défaut depuis le 2026-10-25 (D-20, D-A2 tranchée) |
| A4    | Sessions de caisse, X et Z                      | A   | ✅     | PR #28 fusionnée (clôture relue en base, écart coloré, rapports X / Z, Z original puis DUPLICATA ; tests 58 700 / −500) ; **impression réelle du Z validée avec l'essai Xprinter par Dev A le 2026-11-01** (avec A3) |
| A5    | Remises, droits, stabilisation                  | A   | 🔄     | PR #30 fusionnée (parties 1 et 2) : remises ligne / ticket contrôlées et journalisées, TVA de la remise sur le ticket au prorata, plafond sur le total du ticket (`null` = gérant obligatoire, D-A3), accord du gérant à usage unique, ticket imprimé et écran client avec remises, lignes retirées journalisées ; testée à la main. **Reste la partie 3** : performance (scan → ligne < 1 s sur le terminal) et recette de la Phase 1 avec Dev B |
| B1    | Utilisateurs, rôles, verrouillage, 1er démarrage| B   | ✅     | PR #4 — connexion par nom et code (D-17), verrouillage par compte, code provisoire, écrans Comptes / Mon code / premier démarrage |
| B2.1  | Catégories                                      | B   | ✅     | PR #8 — rayons et sous-rayons, écran Catégories, `categorie` dans `ArticleCatalogue` |
| B2.2  | Produits et conditionnements, codes internes    | B   | ✅     | PR #10 et #12 — écrans Produits et fiche produit, garde-fou prix, codes internes EAN-13, `conditionnementsProduit` |
| B2.3  | Recherche sans accents, création depuis scan    | B   | ✅     | PR #16 — recherche F2 de la caisse sans accents sans changement de contrat |
| B3    | Import Excel du catalogue                       | B   | ✅     | PR #20 — vérifier puis importer tout ou rien, modèle, rayons créés, prix d'achat indicatif (migration), `xlsx` 0.20.3 (D-18) |
| B4    | Écran stock et historique produit               | B   | ✅     | PR #22 (liste, valeur, alertes, répartition indicative, dormants ; `stock:etat`) et #23 (historique d'un produit sur une période ; `stock:historiqueProduit`) |
| B5    | Paramètres de la boutique                       | B   | ✅     | PR #17 (`parametres:lire`) et #19 (`parametres:ecrire` admin, gérant pour l’imprimante, journalisé ; écran Paramètres ; TVA par défaut dans la fiche produit) |
| B6    | Stock initial de démarrage                      | B   | ✅     | PR #21 — comptage par conditionnement, produit par produit, CUMP = coût saisi (pré-rempli par l'import), lot si péremption, annulation par contre-passation ; testé à la main |

## Phase 2 — Achats, lots, retours (S9–S12)
| Tâche | Intitulé                                  | Dev | Statut | Notes (branche, blocage) |
|-------|-------------------------------------------|-----|--------|--------------------------|
| A6    | Annulation de ticket                      | A   | ✅     | PR #58 (serveur : caisse ouverte seulement, code du gérant, contre-passation et paiements inverses, réimpression « TICKET ANNULÉ » ; 9 tests) et #61 (fenêtre « Annuler un ticket », code du gérant, ce qu'il faut rendre ; remplace #59 fusionnée par erreur hors de `test`) |
| A7    | Retour client et remboursement            | A   | ✅     | PR #63 (serveur : migration `20261013_1400_retours_client.sql`, numéro R, montants négatifs, rendu au prorata du payé, lots repris, X/Z « Retours client », ticket de retour imprimé) et #64 (fenêtre « Retour client ») ; avoir en boutique reporté à A11 |
| A8    | Mouvements de caisse (+ API pour B)       | A   | ✅     | PR #55 (serveur : migration `20261008_1704_mouvements_caisse.sql`, sortie plafonnée au tiroir, annulation par contre-mouvement, API pour B13) et #56 (fenêtre « Espèces du tiroir » du gérant, sauvegarde après clôture de B16) |
| A9    | FEFO à la vente                           | A   | ✅     | PR #57 — `allouerFefo` (B9) branché dans `enregistrerVente` : un mouvement par lot, lot sur la ligne si unique, alerte si le stock restant est périmé |
| A10   | Facture et proforma                       | A   | ✅     | PR #65 (facture côté serveur), #66 (proforma côté serveur), #68 (fenêtre « Faire une facture ») et #70 (« Proforma » et « Reprendre une proforma ») fusionnées |
| B7    | Fournisseurs                              | B   | ✅     | PR #24 (fiches, solde dû, désactivation si dette réglée, écran Fournisseurs) et #27 (bouton « Achats » : livraisons d'une période et derniers prix d'achat, canal `fournisseurs:achats`) |
| B8    | Commandes et réceptions (CUMP)            | B   | ✅     | PR #25 (réception côté serveur : lignes, lots, mouvements, CUMP, dette avec échéance, RC), #26 (écran Réceptions), #31 (commandes fournisseur côté serveur, migration `conditionnement_id`, réception liée à une commande) et #33 (écran Commandes, proposer depuis les alertes, aperçu à copier, « Livrer CA-… » sur Réceptions) |
| B9    | Lots, FEFO, tableau des péremptions       | B   | ✅     | PR #35 (`allouerFefo` pour Dev A) et #36 (tableau des péremptions `stock:peremptions`, retrait d'un lot `stock:retirerLot` en `perte_peremption`, écran Péremptions) |
| B10   | Règlements et dettes fournisseurs         | B   | ✅     | PR #37 (règlement lié à une réception ou global, échéancier, annulation avec motif journalisée, migration `annule_le` / `v_dettes_fournisseurs`) et #38 (boutons « Dettes » et « Payer », retard affiché sur la page Fournisseurs) |

## Phase 3 — Suivi financier (S13–S15)
| Tâche | Intitulé                                  | Dev | Statut | Notes (branche, blocage) |
|-------|-------------------------------------------|-----|--------|--------------------------|
| A11   | Clients et vente à crédit                 | A   | ✅     | PR #79 (fiches clients, plafond, encours, migration `20261031_1000_clients_credit.sql`, vente à crédit : plafond strict, créance à 30 jours, annulation, retour refusé, ticket en deux exemplaires, avec #80), #81 (écran Clients `/clients`), #82 (crédit à la caisse : choix du client, ligne « À crédit »), #84 (client enregistré sur la facture et la proforma ; **avoir en boutique** : migration `20261101_0900_avoirs_boutique.sql`, retour en avoir, paiement par avoir, annulation, X/Z, tickets, fiche client). Reste l'essai à la main sur le terminal |
| A12   | Recouvrement                              | A   | ✅     | PR #87 : encaissement d'une créance (caissière ou gérant, espèces / TMoney / Flooz, répartition sur les crédits, reçu EC-…, tiroir), annulation par le gérant, historique par client, balance âgée, liste de relance imprimable, page `/recouvrement`, retour sur ticket à crédit (la part à crédit réduit la dette) ; migration `20261101_1400_recouvrement.sql` ; REGLES_METIER § 7.3. Reste l'essai à la main et sur le terminal (Xprinter) |
| A13   | Écran client définitif                    | A   | 🔄     | PR #90 fusionnée : ouverture au démarrage sur le second écran (s'il existe), dernier état rejoué, fermeture avec la caisse, nom de la boutique, accueil / panier / « Merci » avec monnaie 8 s ; UI_UX § 5.5. **Reste** : essai sur le 11,6″ du terminal |
| B11   | Sorties de stock, retours fournisseur     | B   | ✅     | PR #39 (serveur : sorties, retours, avoirs déduits de la dette, migration `retours_fournisseur`) et #40 (écran Sorties de stock, avoirs reçus ou refusés dans « Dettes », avoir à valoir sur la page Fournisseurs) |
| B12   | Inventaires                               | B   | ✅     | PR #42 (serveur : inventaire total ou par rayon, comptage par conditionnement, validation au CUMP, démarque, migration `20261007_0900_inventaires.sql`) et #43 (menu « Inventaires », comptage en fenêtre, rapport de démarque) ; testé à la main |
| B13   | Dépenses                                  | B   | ✅     | PR #44 (serveur : catégories, numéro DEP, annulation avec motif, source « fonds propres », migration `20261008_0900_depenses.sql`), #45 (menu « Dépenses », fenêtres nouvelle dépense, annulation, catégories) et #74 (source « caisse » : sortie de tiroir dans la même transaction, caissière sur sa caisse, annulation avant clôture, REGLES_METIER § 10.2) ; testé à la main |

## Phase 4 — Pilotage (S16–S18)
| Tâche | Intitulé                                  | Dev | Statut | Notes (branche, blocage) |
|-------|-------------------------------------------|-----|--------|--------------------------|
| A14   | Rapports ventes et caisse                 | A   | ✅     | Partie 1 (PR #73) : `caisse:ventesPeriode`. Partie 2 (PR #91) : ventes par heure, par caissier, top / flop produits (par produit, retours déduits), historique des sessions et écarts, écran `/rapports` ; REGLES_METIER § 11.3, UI_UX § 5.26. Tout le périmètre de la fiche est livré ; l'export Excel de ces tableaux n'en fait pas partie (il passerait par le service d'export de Dev B), à ajouter seulement si la gérante le demande |
| A15   | Tableau de bord d'accueil                 | A   | ✅     | PR #92 : page « Accueil » du gérant, première du menu et page d'arrivée (ventes du jour et d'hier, caisses ouvertes, alertes de stock et de péremption de Dev B) ; canal `rapports-ventes:accueil` ; REGLES_METIER § 11.4, UI_UX § 5.27. |
| A16   | Promotions programmées                    | A   | ✅     | PR #93 : page `/promotions` (gérant), prix promotionnel à la vente, au ticket, à la proforma, à la caisse et à l'écran client ; migration `20261102_0900_promotions.sql` ; REGLES_METIER § 5.2, UI_UX § 5.28. Le bouton « Promo » de la page Péremptions reste à relier par Dev B (voir les rendez-vous) |
| B14   | Rapports de gestion, journal d'audit      | B   | ✅     | PR #47 (serveur : pertes par cause, valeur du stock par rayon, achats par fournisseur, résultat), #48 (menu « Rapports de gestion », quatre onglets), #49 (journal des opérations, admin, `audit:journal` / `audit:choix`) et #76 (marge branchée sur `ventesPeriode` d'A14 : chiffre d'affaires, coût, marge TTC, résultat) ; testé à la main. Marge HT prête à afficher selon D-A6 |
| B15   | Exports Excel                             | B   | ✅     | PR #50 (canal générique `exports:excel`, `BoutonExporter`, Stock, Dépenses, Rapports de gestion) et #51 (Produits, Péremptions, Sorties, Réceptions, Commandes, Fournisseurs, détail d'un inventaire, Journal en entier) ; testé à la main |
| B16   | Sauvegardes et restauration               | B   | 🔄     | PR #53 (sauvegarde : clôture, démarrage, avant mise à jour, manuelle ; rotation ; clé USB) et #54 (écran Sauvegardes, restauration admin) fusionnées ; sauvegarde après clôture branchée par A (PR #56). Procédure d'essai sur le terminal, sur une copie de la base : `docs/fiches-test/ESSAI_RESTAURATION.md` (+ script `scripts/lancer-essai-restauration.cmd`), PR #86 ; répétition à blanc sur le PC de Dev B le 2026-11-01 (rc.1 installée, essais 1 à 4 et remise en état) : tout conforme, restauration entre 30 s et 2 min. **Reste** : jouer l'essai sur le terminal, puis l'envoi distant (D-A4) |

## Phase 5 — Mise en service (S19–S20)
| Tâche | Intitulé                                            | Dev | Statut | Notes (branche, blocage) |
|-------|-----------------------------------------------------|-----|--------|--------------------------|
| A-P5  | Tests terrain caisse, guide caissier, formation     | A   | ⏳     |   |
| B-C1  | Correctif : prix et quantités absurdes saisis à la douchette (bug de la cliente) | B | ✅ | PR #98 : plafonds 10 M F (prix), 100 M F (montants), 1 000 000 (quantités) dans tous les services, ceux de Dev A compris (`src/shared/bornes.ts`, `core/bornes.ts`, REGLES_METIER § 1.5) ; rafale de douchette refusée dans tout champ de nombre (`lib/rafale.ts`, UI_UX § 4.3) ; lecture d'une valeur hors limites sans faire tomber la liste (`db/requetes.ts`) ; `journal.log` (`core/journal.ts`, DEPLOIEMENT § 7.4) ; 13 tests (`tests/bornes.test.ts`), 930 verts. Version **1.0.0-rc.4** (tag `v1.0.0-rc.4`), à installer chez la cliente. Réparation du 2026-11-28 (ids 200 et 205, `UPDATE` direct) absente du journal d'audit : notée dans REGLES_METIER § 1.5 |
| B-P5  | Installateur, kiosque, mises à jour, guide gérant   | B   | 🔄     | `npm run dist` opérationnel, version **1.0.0-rc.1** installée chez la cliente pour test (tag `v1.0.0-rc.1`) ; procédure `docs/DEPLOIEMENT.md` ; guides utilisateur `docs/guides/` et fiches de test `docs/fiches-test/`. Branche `b/kiosque` : démarrage avec Windows (paramètre `demarrage_automatique`, admin), plein écran, une seule instance, « Quitter l'application » (gérant, admin, journalisé), icône `build/icon.ico`, `author` (PR #95) ; version **1.0.0-rc.3** (rc.2 + correctif du scan à la caisse, PR #96, tag `v1.0.0-rc.3`) ; version **1.0.0-rc.4** (rc.3 + B-C1, PR #98). **Reste** : essai de la version installée, livraison chez la cliente, signature (plus tard) |

## Transverse
| Tâche | Intitulé                                            | Dev | Statut | Notes (branche, blocage) |
|-------|-----------------------------------------------------|-----|--------|--------------------------|
| UX1   | Refonte ergonomique : palette, icônes, pagination, aide « ? » (D-19) | B (+ écrans de A, avec son accord) | ✅ | PR #71 (`feature/sk/ergonomie`, merge commit, tag `v1.0.0-rc.1`) ; `UI_UX.md` § 2, 4.1, 4.2, 5.12, 6 ; testée avec `docs/SCENARIOS_TEST.md` et chez la cliente (1.0.0-rc.1) |

## Journal des fusions notables
<!-- Une ligne par PR importante : date · tâche · résumé · contrat ajouté/modifié -->
| Date       | Tâche | Résumé                                        |
|------------|-------|-----------------------------------------------|
| 2026-09-22 | —     | Initialisation du socle                       |
| 2026-09-22 | —     | Contexte complet pour Claude Code (CLAUDE.md, docs) |
| 2026-09-22 | —     | Briefs de passation et carnets de bord par développeur |
| 2026-09-23 | A1.1  | Panier en fonctions pures et vrai écran de caisse (PR #3) |
| 2026-09-23 | B1    | Connexion par nom et code (D-17), verrouillage par compte, comptes utilisateurs (PR #4) |
| 2026-09-23 | A1.2  | Partie 1 : tickets en attente, recherche F2 (nom ou PLU), raccourcis clavier (PR #6) |
| 2026-09-23 | A2    | Partie 1 : TVA ventilée, ouverture de session, `caisse:enregistrerVente` — contrat livré à B (PR #7) |
| 2026-09-24 | A2    | Partie 2 : ouverture de caisse et fenêtre de paiement — on vend depuis l'écran (PR #14) |
| 2026-09-24 | A1.2  | Partie 2 : onglets de rayons, changer le conditionnement d'une ligne (PR #15) |
| 2026-09-23 | B2.1  | Catégories : rayons et sous-rayons, écran Catégories, rayon dans `ArticleCatalogue` — contrat livré à A (PR #8) |
| 2026-09-24 | B2.2  | Partie 1 : `catalogue:conditionnementsProduit` — contrat livré à A (PR #10) |
| 2026-09-24 | UI    | Formulaires en fenêtre modale dans tout le projet, `ui/FenetreFormulaire.tsx` (PR #11) |
| 2026-09-24 | B2.2  | Fiche produit et conditionnements, garde-fou prix, codes internes EAN-13 préfixe 20, écrans Produits (PR #12) |
| 2026-09-25 | B2.3  | Recherche sans accents ni casse (F2 de la caisse comprise, sans changement de contrat), création d'un produit depuis un code scanné (PR #16) |
| 2026-09-25 | B5    | Partie 1 : `parametres:lire` — objet typé, défauts appliqués, `lireParametres(db)` pour le ticket — contrat livré à A (PR #17) |
| 2026-09-25 | A3    | Ticket imprimé 48 colonnes, tiroir, réimpression DUPLICATA, écran Réglages matériel, branché sur les paramètres de B5 (PR #18) — essai Xprinter à faire |
| 2026-09-25 | B5    | Partie 2 : `parametres:ecrire` et écran Paramètres ; réglages de l'imprimante d'A3 en base (PR #19) |
| 2026-09-25 | B3    | Import du catalogue depuis Excel, `produits.prix_achat_indicatif`, dépendance `xlsx` 0.20.3 depuis SheetJS — Dev A : `npm install` (PR #20) |
| 2026-09-28 | B6    | Stock initial de démarrage : comptage par conditionnement, CUMP = coût saisi, lot si péremption, annulation par contre-passation — rendez-vous de recette tenu (PR #21) |
| 2026-09-28 | B4    | Partie 1 : écran Stock (valeur, ruptures, stocks bas, dormants, répartition par conditionnement) ; `catalogue:produitsStock` retiré (PR #22) |
| 2026-09-28 | B4    | Partie 2 : historique d'un produit sur une période, stock après chaque mouvement, documents lisibles (PR #23) |
| 2026-09-30 | B7    | Partie 1 : fiches fournisseurs, solde dû, désactivation refusée tant que la dette n'est pas réglée, écran Fournisseurs (PR #24) |
| 2026-09-30 | B8    | Partie 1 : validation d'une réception (CUMP ligne après ligne, lots, dette avec échéance, RC), migration `receptions.date_echeance` (PR #25) |
| 2026-09-30 | B8    | Partie 2 : écran Réceptions, conversion en direct, brouillon gardé sur le poste, création de produit depuis un code inconnu (PR #26) |
| 2026-09-30 | B7    | Partie 2 : historique des achats et des prix d'achat d'un fournisseur (PR #27) |
| 2026-10-01 | A4    | Clôture de caisse : espèces théoriques, écart coloré, commentaire si écart, rapports X et Z, réimpression DUPLICATA du Z (PR #28) — essai Xprinter à faire |
| 2026-10-01 | A5    | Parties 1 et 2 : remises sur ligne et sur ticket, plafond sur le total, accord du gérant à usage unique, lignes retirées journalisées ; canaux `caisse:gerants`, `caisse:autoriserRemise`, `caisse:journaliserAnnulationLigne` (PR #30) |
| 2026-10-01 | B8    | Partie 3 : commandes fournisseur côté serveur, dans le conditionnement, statut recalculé à chaque réception liée ; migration `lignes_commande_achat.conditionnement_id` (PR #31) |
| 2026-10-01 | B8    | Partie 3 : écran Commandes (alertes sans quantité, aperçu à copier, clôture et annulation avec motif), bandeau « Livrer CA-… » sur Réceptions ; classe commune `.apercu` (PR #33) |
| 2026-10-06 | B9    | Partie 1 : `allouerFefo`, répartition d'une vente par lots, date la plus proche d'abord, reste sans lot — contrat livré à A (PR #35) |
| 2026-10-06 | B9    | Partie 2 : tableau des péremptions (périmés compris, valeur en jeu), retrait d'un lot en `perte_peremption` ; classes `tr.ligne-urgente` / `tr.ligne-proche` (PR #36) |
| 2026-10-06 | B10   | Partie 1 : règlements fournisseurs (réception précise ou solde global, au plus le reste dû), échéancier et retard, annulation avec motif ; migration `20261006_1000_annulation_reglement.sql` (PR #37) |
| 2026-10-06 | B10   | Partie 2 : écran des dettes et des règlements (boutons « Dettes » et « Payer », retard par fournisseur et au total) (PR #38) |
| 2026-10-06 | B11   | Partie 1 : sorties de stock (motif, lot, au plus le stock, CUMP), retours fournisseur et avoirs (attendu, reçu, refusé, annulé) déduits de la dette, excédent à valoir ; migration `20261006_1400_retours_fournisseur.sql` (PR #39) |
| 2026-10-06 | B11   | Partie 2 : écran Sorties de stock (motif, lot, retour fournisseur avec avoir attendu, annulation), avoirs « reçu » / « refusé » dans la fenêtre des dettes, avoir à valoir sur la page Fournisseurs (PR #40) |
| 2026-10-08 | B12   | Partie 1 : inventaires total ou par rayon, comptage par conditionnement enregistré aussitôt, validation au CUMP (manquant pris sur les lots les plus anciens), rapport de démarque, annulation ; migration `20261007_0900_inventaires.sql` (PR #42) |
| 2026-10-08 | B12   | Partie 2 : écran Inventaires (ouverture, comptage en fenêtre, écart et motif en direct, validation, rapport, inventaires précédents) (PR #43) |
| 2026-10-09 | B13   | Partie 1 : dépenses en fonds propres (catégories de départ, numéro DEP, annulation avec motif journalisée, `totalDepenses` pour B14) ; migration `20261008_0900_depenses.sql` (PR #44) |
| 2026-10-09 | B13   | Partie 2 : écran Dépenses (nouvelle dépense, annulation, catégories en fenêtre) (PR #45) |
| 2026-10-09 | B14   | Partie 1 : rapports de gestion côté serveur (pertes par cause, valeur du stock par rayon, achats par fournisseur, résultat dont la marge attend A14) (PR #47) |
| 2026-10-09 | B14   | Partie 2 : écran Rapports de gestion en quatre onglets, menu `/rapports-gestion` (`/rapports` laissé à A14) (PR #48) |
| 2026-10-09 | B14   | Partie 3 : journal des opérations (admin), filtres, détail en français ; libellés dans `src/shared/audit.ts` (PR #49) |
| 2026-10-09 | B15   | Partie 1 : export Excel générique (`exports:excel`, `BoutonExporter`) sur Stock, Dépenses et Rapports de gestion — réutilisable par A (PR #50) |
| 2026-10-09 | B15   | Partie 2 : export des Produits, Péremptions, Sorties, Réceptions, Commandes, Fournisseurs, inventaires et du Journal (PR #51) |
| 2026-10-12 | A8    | Partie 1 : mouvements de caisse côté serveur, sortie plafonnée au tiroir, annulation par contre-mouvement, migration `20261008_1704_mouvements_caisse.sql` — contrat `enregistrerMouvementCaisse()` livré à B (PR #55) |
| 2026-10-12 | A8    | Partie 2 : fenêtre « Espèces du tiroir » (gérant : apport, retrait, autre, annulation), sauvegarde automatique après chaque clôture (B16) (PR #56) |
| 2026-10-13 | A9    | FEFO à la vente : `allouerFefo` dans la transaction, un mouvement `vente` par lot, alerte si un lot périmé garde du stock (PR #57) |
| 2026-10-13 | A6    | Partie 1 : annulation d'un ticket côté serveur (caisse ouverte, code du gérant, contre-passation, paiements inverses, « TICKET ANNULÉ ») ; canaux `caisse:consulterTicket`, `caisse:annulerTicket` (PR #58) |
| 2026-10-13 | A6    | Partie 2 : fenêtre « Annuler un ticket » dans la caisse, ce qu'il faut rendre par mode (PR #61, remplace #59) |
| 2026-10-14 | A7    | Partie 1 : retour client côté serveur, numéro R, montants négatifs, rendu au prorata, lots repris, X/Z « Retours client » ; migration `20261013_1400_retours_client.sql` (PR #63) |
| 2026-10-16 | A7    | Partie 2 : fenêtre « Retour client » dans la caisse (lignes à cocher, motif, sort, remboursement, code du gérant) (PR #64) |
| 2026-10-16 | A10   | Parties 1 et 2 : facture A4 d'un ticket (F, PDF, original puis COPIE) et proforma (PF, 30 jours, reprise aux prix du jour) ; migration `20261015_1000_factures_proformas.sql` (PR #65, #66) |
| 2026-10-19 | A10   | Parties 3 et 4 : fenêtre « Faire une facture » (PR #68), « Proforma » et « Reprendre une proforma » (PR #70) |
| 2026-10-29 | B13   | Partie 3 : dépense payée au tiroir (source « caisse »), sortie de caisse dans la même transaction, page « Dépenses de ma caisse » pour la caissière (PR #74) |
| 2026-10-29 | B14   | Partie 4 : marge et résultat chiffrés depuis `ventesPeriode` (A14) : chiffre d'affaires TTC, coût, marge, résultat ; onglet « Résultat » et export détaillés (PR #76) |
| 2026-10-31 | A14   | Partie 1 (avancée) : `caisse:ventesPeriode` pour la marge de B14 (PR #73) |
| 2026-10-31 | A11   | Parties 1 et 2 : fiches clients, plafond, encours ; vente à crédit, créance, annulation, ticket en deux exemplaires (PR #79, avec #80) |
| 2026-11-01 | A11   | Parties 3 à 6 : écran Clients (PR #81), crédit à la caisse (PR #82), client enregistré sur facture / proforma et **avoir en boutique** (PR #84, migration `20261101_0900_avoirs_boutique.sql`) : A11 terminée |
| 2026-11-01 | B     | Libellés du journal des clients, du crédit et de la caisse (PR #83) ; test qui relit toutes les actions du code |
| 2026-10-31 | B     | Alertes rupture et péremption pour l'accueil (`stock:alertesAccueil`) — contrat livré à A pour A15 (PR #78) |
| 2026-10-31 | B16   | Procédure d'essai de restauration sur le terminal, sur une copie de la vraie base (`docs/fiches-test/ESSAI_RESTAURATION.md`, script `scripts/lancer-essai-restauration.cmd`) (PR #86) |
| 2026-11-01 | A12   | Recouvrement : encaissement des créances (espèces, TMoney, Flooz) avec reçu EC-… et tiroir, annulation par le gérant, historique, balance âgée, liste de relance, retour sur ticket à crédit ; migration `20261101_1400_recouvrement.sql` (PR #87) |
| 2026-11-01 | A13   | Écran client définitif : ouverture au démarrage sur le second écran, dernier état rejoué, accueil / panier / fin de vente avec monnaie (PR #90) |
| 2026-11-01 | A14   | Rapports de ventes : par heure, par caissier, top et flop produits, historique des sessions et écarts, écran `/rapports` (PR #91) |
| 2026-11-01 | A15   | Tableau de bord d'accueil du gérant : ventes du jour et d'hier, caisses ouvertes, alertes de stock et de péremption ; première page après la connexion (PR #92) |
| 2026-11-01 | A16   | Promotions programmées : prix temporaire d'un produit ou d'un rayon (pourcentage, remise en francs, prix fixe), appliqué à la vente, au ticket, à la caisse et à l'écran client ; migration `20261102_0900_promotions.sql` (PR #93) |
| 2026-11-01 | B-P5  | Démarrage avec Windows (paramètre admin), plein écran, une seule instance, « Quitter l'application » (gérant, admin), icône, `author` ; relectures des migrations A12 et A16 (PR #95) |
| 2026-11-02 | B-P5  | Correctif du scan à la caisse : un 6 scanné (douchette QWERTY sur Windows AZERTY) ne retire plus d'article ; version 1.0.0-rc.3 (PR #96) |
| 2026-12-08 | B-C1  | Prix et quantités absurdes : plafonds dans tous les services, rafale de douchette refusée dans les champs de nombre, lecture d'une valeur hors limites, `journal.log` (PR #98) ; version 1.0.0-rc.4 |
