# Interface et ergonomie

Les écrans décrits ici reprennent les **maquettes validées** lors de la conception. Elles ont été
présentées dans le scénario de référence. Respecter leur disposition, leurs zones et leurs textes ;
les proportions exactes peuvent s'ajuster.

## 1. Parti pris

L'application est un **outil de comptoir** : elle est lue d'un coup d'œil, touchée du doigt, et
utilisée des centaines de fois par jour par des personnes pressées, devant un client qui attend.

1. **La vitesse avant tout.** Le chemin le plus court pour vendre est toujours visible. Aucun clic
   superflu, aucune confirmation inutile.
2. **La caisse n'est jamais bloquée.** Une panne d'imprimante ou un code inconnu produit un
   message, jamais un écran figé. La douchette reste active en permanence sur l'écran de caisse.
3. **Un seul élément fort par écran.** Sur la caisse, c'est le **total**. Sur le paiement, c'est
   la **monnaie à rendre**. Tout le reste reste calme.
4. **Le personnel saisit ce qu'il voit.** Des cartons, des lots, des unités. L'application convertit
   et affiche le résultat en direct (« = 72 boîtes à 250 F/boîte »).
5. **Les chiffres s'alignent.** Tout montant utilise la classe `.montant` (chiffres tabulaires) et
   `formaterFCFA()`.

## 2. Jetons de design (source unique : `src/renderer/src/ui/styles.css`)

Palette « bleu commerce » depuis le 2026-10-19 (D-19, remplace le vert de D-16).

| Jeton           | Valeur    | Usage                                                  |
|-----------------|-----------|--------------------------------------------------------|
| `--encre`       | `#1a2233` | Texte principal                                        |
| `--encre-douce` | `#5a6478` | Texte secondaire, en-têtes de tableaux                 |
| `--fond`        | `#f4f6fa` | Fond de l'application                                  |
| `--surface`     | `#ffffff` | Cartes, tableaux, zone ticket                          |
| `--surface-douce` | `#f8fafd` | En-tête de tableau, survol d'une ligne               |
| `--bord` / `--bord-fort` | `#dbe1ea` / `#c3ccd9` | Séparateurs / bord des champs          |
| `--primaire`    | `#1f5fbf` | Action principale, élément actif, prix                 |
| `--primaire-fonce` | `#184c99` | Survol de l'action principale, chiffre clé          |
| `--primaire-pale` | `#e5eefb` | Retour tactile, ligne sélectionnée                   |
| `--sur-primaire` | `#ffffff` | Texte posé sur le bleu ou le menu                     |
| `--accent` / `--accent-texte` / `--accent-pale` | `#e8790f` / `#a04f00` / `#fdeedd` | Accent commerce, rare : marque, promotions. Jamais un texte orange sur blanc |
| `--succes` / `--succes-pale` | `#1d7a4c` / `#e3f4ea` | Positif : succès, valeur juste, monnaie à rendre, remise, entrée de stock |
| `--ambre` / `--ambre-pale` | `#8a5a0b` / `#fbf1dc` | Avertissement : stock bas, péremption proche, brouillon |
| `--rouge` / `--rouge-pale` | `#b3261e` / `#fbe6e4` | Erreur, écart négatif, péremption imminente, sortie de stock |
| `--menu` / `--menu-texte` | `#13294b` / `#e6ecf5` | Menu latéral, connexion, écran client |
| `--ombre` / `--ombre-fenetre` | — | Ombre légère des cartes et tableaux / des fenêtres |
| `--rayon`       | `8px`     | Arrondi unique                                         |
| `--cible`       | `56px`    | Hauteur minimale d'une cible tactile de navigation     |

Règles :
- **Aucune couleur en dur** hors de `styles.css`. Si un besoin nouveau apparaît, ajouter un jeton
  par une PR de zone partagée.
- **Police Segoe UI**, native sur le terminal : aucune police web, car l'application est hors
  ligne. Taille de base 16 px ; pas de texte sous 13 px.
- **Pas de décoration** : pas de dégradé, pas d'animation d'entrée. Seules deux ombres légères
  (`--ombre`, `--ombre-fenetre`) détachent cartes, tableaux et fenêtres du fond. Une animation n'est
  acceptée que si elle répond à une action, par exemple le retour visuel au toucher.
- Le bleu signifie « action », le vert « valeur positive », l'ambre « attention », le rouge
  « problème ». Ne jamais s'appuyer sur la couleur seule : toujours ajouter un texte, un signe ou
  une pastille.

Classes existantes :

| Classe                                      | Rôle                                  |
|---------------------------------------------|---------------------------------------|
| `.btn`, `.btn-secondaire`, `.btn-attention`, `.btn-discret` | Boutons (icône + texte possible) |
| `.btn-icone` (`ui/BoutonIcone.tsx`), `.infobulle` | Bouton réduit à une icône, avec son infobulle (§ 4.1) |
| `.icone` (`ui/Icone.tsx`)                   | Icônes SVG maison                     |
| `.pagination` (`ui/Pagination.tsx`, `lib/pagination.ts`) | Pagination sous un tableau (§ 5.12) |
| `.page-entete-actions`, `.chiffre-cle`      | Groupe de droite de l'en-tête, chiffre clé (total, valeur) |
| `.colonne-actions`, `.cellule-titre`, `.sr-only` | Colonne des actions d'une ligne, nom principal d'une ligne, texte pour lecteur d'écran |
| `.onglets`, `.onglet`                       | Barre d'onglets (Rapports)            |
| `.valeur-positive`, `.valeur-negative`      | Quantité ou montant signé (entrée, sortie) |
| `.section-titre`, `.note-bas`, `.bloc-espace`, `.entete-onglet` | Mise en page des pages de gestion |
| `.page`, `.page-entete`                     | Pages de gestion                      |
| `.tableau-cadre`, `.tableau` (+ `.nombre`)  | Tableaux (colonne numérique alignée)  |
| `.pastille`, `.pastille-alerte`             | Pastilles d'état (aussi `-ok`, `-inactif`, `-erreur`, `-info`, `-accent`) |
| `.alerte`, `.bandeau`, `.vide`              | Messages et états vides               |
| `.montant`                                  | Montants en chiffres tabulaires       |
| `.voile`, `.fenetre`, `.fenetre-large`, `.formulaire-bloc` | Fenêtres modales (`ui/FenetreFormulaire.tsx`) |
| `.champ`, `.champ-large`, `.champ-etroit`, `.case` | Champs de formulaire, case à cocher de 48 px |
| `.tableau-saisie`, `.champ-avec-action`     | Tableau dont les cellules sont des champs (conditionnements) |
| `.apercu`                                   | Texte d'un document à copier ou recopier (aperçu d'une commande) |
| `.filtres`                                  | Filtres au-dessus d'un tableau de gestion |
| `.caisse*`, `.grille-boutons`, `.bouton-article`, `.ticket-*` | Écran de caisse       |
| `.ecran-client*`                            | Écran client                          |
| `.connexion*`, `.pave*`                     | Écran de connexion                    |

## 3. Tactile et clavier

- Cibles tactiles : **48 px minimum** pour un bouton d'action, 56 px pour la navigation, 72 px pour
  le pavé PIN et les touches de billets.
- L'espacement entre deux cibles est de 8 px minimum, pour éviter qu'un doigt en touche deux.
- Tout ce qui se fait au doigt se fait aussi au clavier, et le focus est toujours visible.
- **Raccourcis de la caisse** :

  | Touche  | Action                           |
  |---------|----------------------------------|
  | F2      | Rechercher un produit            |
  | F4      | Encaisser                        |
  | F8      | Mettre le ticket en attente      |
  | Suppr   | Supprimer la ligne sélectionnée  |
  | Échap   | Fermer la fenêtre ouverte        |
  | + / −   | Quantité de la ligne sélectionnée |

- **Fenêtres modales (décision de Dev B, 2026-09-23, pour tout le projet)** : toute création,
  modification ou désactivation s'ouvre dans une **fenêtre modale** par-dessus la page, jamais dans
  un encadré au milieu de la page. Composant commun `ui/FenetreFormulaire.tsx` (titre, champs,
  bouton verbe + « Fermer », variante `large` pour les formulaires avec tableau). L'erreur d'un
  refus s'affiche **dans** la fenêtre, la saisie est gardée. Échap ou « Fermer » ferment ; un
  toucher à côté ne ferme pas (pas de saisie perdue au doigt). Le curseur va dans le premier champ.
  Les fenêtres propres à la caisse (recherche F2, paiement) utilisent les mêmes classes `.voile` /
  `.fenetre`.
- **Douchette** : écoutée par `useScanner()` sur toute la fenêtre. Elle est ignorée dans les champs
  de saisie, sauf dans ceux qui portent l'attribut `data-scan`. Un scan réussi met en évidence la
  ligne ajoutée (fond `--vert-pale` bref).

## 4. Textes de l'interface

- **Français simple**, en minuscules de phrase (pas de MAJUSCULES pour les libellés), vouvoiement
  implicite ou formes impersonnelles.
- **Un bouton dit exactement ce qu'il fait**, avec un verbe : « Valider la réception »,
  « Encaisser », « Clôturer et imprimer le Z ». Jamais « OK » ou « Soumettre ». La même action
  garde le même nom partout : le bouton « Valider l'inventaire » donne le message « Inventaire
  validé ».
- **Les messages d'erreur disent quoi et comment corriger**, sans s'excuser ni rester vagues :
  - « Code 6034000099999 inconnu. Créez le produit ou vérifiez le code. »
  - « Paiement incomplet : il manque 1 200 F. »
  - « Vente enregistrée, ticket non imprimé. Vérifiez le papier puis touchez Réimprimer. »
  - à proscrire : « Une erreur est survenue ».
- **Un état vide invite à agir** : « Scannez un article ou touchez un bouton pour commencer. »
- Vocabulaire métier fixé (glossaire du cahier des charges) :

  | Terme            | Usage                                          |
  |------------------|------------------------------------------------|
  | conditionnement  | unité, lot, carton                             |
  | lot d'arrivage   | pour la péremption                             |
  | unité de compte  | l'unité dans laquelle le stock est compté      |
  | session de caisse |                                               |
  | écart de caisse  |                                                |
  | créance          |                                                |
  | démarque         |                                                |
  | avoir            |                                                |
  | réception        | et non « entrée de stock »                     |
- Les montants s'écrivent toujours `7 500 F` (espace des milliers, lettre F), via `formaterFCFA()`.

### 4.1 Icônes et infobulles (D-19, 2026-10-19)

- **Actions répétées sur chaque ligne d'un tableau** (modifier, désactiver, renommer, annuler,
  historique, voir, retirer, promotion, payer, achats, dettes, compter, restaurer…) : **icône
  seule**, avec `BoutonIcone`. Son `libelle` est un verbe qui dit l'action et nomme la ligne
  (« Modifier « Savon Omo » ») : c'est l'`aria-label` et le texte de l'infobulle.
- **Actions principales d'une page** (« Nouveau produit », « Exporter », « Importer depuis Excel »),
  **boutons de validation des fenêtres** et **actions de la caisse** : **icône + texte**. Le texte
  reste la règle du § 4 ; l'icône aide à reconnaître l'action d'un coup d'œil.
- L'infobulle s'ouvre au survol de la souris, au focus clavier et, sur l'écran tactile, par un
  **appui long** (un appui bref agit, un appui long montre le nom sans agir).
- Un bouton à icône indisponible reste survolable (`aria-disabled`) : son infobulle dit pourquoi
  (« Promotion −20 % : disponible avec les promotions programmées »).
- Une même action garde la même icône partout : `modifier` crayon, `desactiver` cercle barré,
  `annuler` flèche de retour, `supprimer` corbeille (ligne non enregistrée seulement), `afficher`
  œil, `historique` horloge, `exporter` / `importer` flèches, `payer` billet. Liste complète :
  `ui/Icone.tsx`.
- Les icônes d'une ligne de tableau restent **sur une seule ligne**, dans le même ordre d'une ligne
  à l'autre (une icône absente laisse les autres à leur place relative).

### 4.2 Aide contextuelle : légende des icônes (2026-10-19)

- Chaque page de gestion porte un bouton **« ? »** juste à droite de son titre
  (`ui/AideIcones.tsx`). Il ouvre, sous le titre, la **légende des icônes de la page** : chaque
  icône dessinée comme sur son bouton (en rouge pour les actions sensibles), suivie de ce qu'elle
  fait, et une ligne pour les flèches de pagination quand le tableau est paginé.
- Les fenêtres qui contiennent des icônes (Dettes, Achats, fiche produit, catégories de dépenses,
  saisie d'une commande) ont le même « ? » dans leur en-tête (`FenetreFormulaire`, propriété `aide`).
- Le texte vient d'un sens commun par icône (`SENS` dans `AideIcones.tsx`, le même partout) ; une
  page peut le préciser (`['ajouter', 'Ajouter un sous-rayon à un rayon']`).
- La légende se ferme par le « ? », par Échap (sans fermer la fenêtre qui la contient) ou par un
  toucher à côté. Elle ne masque rien de façon durable : elle est fermée à l'ouverture de la page.
- Nouvel écran, nouvelle icône : **ajouter son entrée à la légende de la page**.
- La caisse n'en a pas : ses boutons portent leur texte (§ 4.1).

### 4.3 Douchette dans un champ de nombre (B-C1, 2026-12-08)

- Tout champ de nombre (`type="number"`, `inputMode` `numeric` ou `decimal`) qui ne porte pas
  `data-scan` refuse une lecture de douchette : dès 4 touches à moins de 35 ms d'intervalle, le
  champ reprend sa valeur d'avant, la suite et l'Entrée sont ignorées (le formulaire n'est pas
  validé), une bulle dit : « Ce champ attend un montant ou une quantité, pas un code-barres :
  saisissez la valeur au clavier. » Elle disparaît dès la frappe suivante ou en quittant le champ.
- Installé une fois pour toute l'interface (`lib/rafale.ts`, appelé dans `main.tsx`) : **rien à
  faire écran par écran**. La frappe au clavier, au clavier tactile et une touche maintenue ne sont
  pas touchées.
- Un champ fait pour la douchette (code-barres, ajout d'un article) porte `data-scan` : il n'est pas
  concerné.

## 5. Écrans validés

### 5.1 Connexion (fait — deux gestes depuis D-17)
Fond `--encre`, nom de la boutique.
1. « Touchez votre nom » : un gros bouton par compte actif, deux colonnes, par ordre alphabétique.
2. « Bonjour Afi » — « Entrez votre code personnel », 4 points de saisie, pavé tactile 3×4
   (chiffres, Effacer, ←), bouton « Ce n'est pas moi » pour revenir aux noms. La connexion part
   automatiquement au 4e chiffre. En cas d'échec, le message s'affiche sous les points et la saisie
   est vidée.
3. Compte verrouillé : pavé grisé, « Trop de codes faux. Réessayez dans 28 s. » avec compte à rebours.
4. Code provisoire : « Votre code a été donné par l'administrateur. » puis « Choisissez votre code
   personnel », « Tapez-le une seconde fois », sur le même pavé.

Écrans liés (B1) : **Comptes utilisateurs** (admin, liste § 5.12 : créer, réinitialiser le code,
changer le rôle, désactiver avec motif ; pastille « Code provisoire ») · **Mon code** (tout le
monde : code actuel, nouveau, confirmation) · **Assistant de premier démarrage** (nom, code,
confirmation, « Créer le compte administrateur »).

### 5.2 Caisse (Dev A — A1 à A5)
```
┌──────────────────────────────────────────┬─────────────────────────────────┐
│ [ Scan ou recherche (F2)            ]    │ Ticket T-2026-000158  Caisse:Afi│
│                                          │─────────────────────────────────│
│ ┌───────────┐ ┌───────────┐              │ Tomate concentrée [Carton 24]   │
│ │ Baguette  │ │ Gari      │              │                          7 500  │
│ │ 300 F     │ │ 500 F     │              │ Tomate concentrée [Lot de 3]    │
│ └───────────┘ └───────────┘              │                          1 000  │
│ ┌───────────┐ ┌───────────┐              │ 2 × Tomate concentrée      700  │
│ │ Tomate    │ │ Tomate    │              │ Baguette (PLU 101)         300  │
│ │ Lot de 3  │ │ Carton 24 │              │ Jus d'ananas 1L            600  │
│ └───────────┘ └───────────┘              │                                 │
│                                          │═════════════════════════════════│
│ Boulangerie · Conserves · Boissons …     │ Total              10 100 F     │ ← élément fort
│ (onglets de catégories)                  │ [Espèces][TMoney][Flooz][Crédit]│
└──────────────────────────────────────────┴─────────────────────────────────┘
```
- À gauche : champ de recherche, grille de boutons tactiles (`catalogue:grille`), onglets de
  catégories.
- À droite : ticket en cours. Le conditionnement apparaît en pastille verte sur la ligne quand il
  n'est pas l'unité. Le total est en très grand (40 px ou plus), avec les boutons de paiement en
  bas, et Espèces en action principale.
- Toucher une ligne la sélectionne : quantité +/−, changement de conditionnement, suppression,
  remise (selon les droits).
- Sans session ouverte, l'écran affiche uniquement « Ouvrir la caisse » (saisie du fond).

**Remises (Dev A, A5, 2026-10-01)** :
- Ligne sélectionnée : bouton « Faire une remise » (« Modifier la remise » s'il y en a une) ; sous le
  ticket : « Remise sur le ticket ». Une fenêtre `FenetreFormulaire` demande le montant en francs,
  montre le montant avant et après remise ; 0 = « Retirer la remise ».
- Au-delà du plafond de la caissière (ou sans plafond fixé, D-A3), la même fenêtre affiche les noms des
  gérants et un champ « Code du gérant » ; un code faux s'affiche dans la fenêtre, la saisie est gardée.
- Ligne remisée : total net à droite, et en dessous « 7 500 F − remise 500 F » en vert. Au-dessus du
  total : « Sous-total » et « Remise sur le ticket » s'il y en a une, puis « Remises : … · accord de
  Kossi ». L'écran client affiche les mêmes remises.
- « Supprimer la ligne », Suppr, « − » sur une ligne à 1 et « Vider le ticket » journalisent les lignes
  retirées (règle 6.6), sans rien demander de plus à la caissière.

**Espèces du tiroir (Dev A, A8, 2026-10-12)** — apports et retraits hors vente, règle 6.10 :
- Bouton « Espèces du tiroir » sous le ticket, **visible seulement pour le gérant** (et l'admin). La
  caissière ne le voit pas ; ses dépenses payées au tiroir se saisissent dans le menu « Dépenses » (B13).
- La fenêtre affiche « En caisse d'après le logiciel : 56 200 F » (espèces théoriques du X), la liste des
  mouvements de la caisse (heure, libellé, saisi par, montant + / −) et, s'il y a plusieurs caisses
  ouvertes, le choix « Caisse du tiroir » (la sienne proposée d'abord).
- Trois boutons : « Mettre des espèces (apport) », « Sortir des espèces (retrait) », « Autre mouvement »
  (le gérant choisit alors entrée ou sortie). Chacun ouvre une `FenetreFormulaire` : montant, motif
  obligatoire (imprimé sur le X et le Z) ; le bouton dit l'action (« Enregistrer le retrait »).
- Après l'enregistrement, le tiroir s'ouvre et la fenêtre affiche « Sortie de 20 000 F enregistrée.
  Prenez les espèces dans le tiroir. » ; s'il ne s'ouvre pas : bandeau ambre « …mais le tiroir ne s'est
  pas ouvert : ouvrez-le à la clé ». Une sortie plus grande que le tiroir est refusée dans la fenêtre.
- « Annuler » sur un apport, un retrait ou un « Autre » encore valable : motif obligatoire, bouton rouge
  « Annuler le mouvement ». La ligne reste, grisée avec la pastille « Annulé », suivie de
  « Annulation : Apport (erreur de montant) ». Une dépense s'annule depuis l'écran Dépenses.
- Douchette et raccourcis de la caisse sont coupés tant que la fenêtre est ouverte ; Échap la ferme.

**Annuler un ticket (Dev A, A6, 2026-10-13)** — règle 6.7 :
- Bouton « Annuler un ticket » sous le ticket, pour tous. Une `FenetreFormulaire` large propose le numéro
  du dernier ticket et l'affiche aussitôt ; un autre numéro s'affiche avec « Afficher le ticket ».
- Le ticket affiché : date, caisse, lignes, total, paiements (avec la référence TMoney / Flooz), puis ce
  qu'il faudra rendre (« Rendez 3 500 F en espèces. Renvoyez 5 000 F par TMoney (réf. TM-0042). »).
  Un ticket qui ne peut pas être annulé l'explique dans un bandeau ambre (déjà annulé, caisse clôturée :
  « faites un retour client », autre caisse : « demandez au gérant »).
- Motif obligatoire. Pour une caissière, la même fenêtre affiche les noms des gérants et « Code du
  gérant », comme pour une remise ; un code faux s'affiche dans la fenêtre, la saisie est gardée.
- Bouton rouge « Annuler le ticket ». Ensuite, dans la caisse : « Ticket T-… annulé. Rendez 3 500 F en
  espèces. … » ; le tiroir s'est ouvert, sinon « ouvrez-le à la clé ».

### 5.3 Paiement (Dev A — A2)
Une fenêtre centrée s'ouvre au-dessus de la caisse. Elle contient :
- en haut, le montant à payer ;
- les boutons de billets rapides : **1 000 · 2 000 · 5 000 · 10 000** et « Montant exact » ;
- le champ du montant reçu ;
- la **monnaie à rendre**, en très grand : c'est l'élément fort de cette fenêtre.

Pour TMoney ou Flooz, un champ « Référence de la transaction » est obligatoire. Le paiement mixte
ajoute une ligne de paiement par mode, avec l'affichage du « Reste à payer ».

Le bouton de validation s'appelle **« Encaisser »**. Il imprime le ticket, ouvre le tiroir et vide
le panier.

**Précisions validées à l'essai (Dev A, 2026-09-24)** :
- **Deux colonnes**, pour tenir sans défiler sur l'écran du terminal : à gauche les modes de
  paiement (montants TMoney / Flooz, références, « Ajouter un paiement… ») ; à droite, toujours
  visibles, « À payer », billets, montant reçu, monnaie à rendre (48 px) et « Encaisser ».
- **Les espèces prennent toujours le reste** : on ne saisit que les montants TMoney et Flooz, la part
  en espèces s'affiche en lecture seule. Un seul champ lié aux espèces : « Montant reçu du client »
  (pour la monnaie). Deux champs « payé » et « reçu » prêtaient à confusion.
- Sans espèces, avec TMoney et Flooz, l'un prend le reste de l'autre.
- Les billets rapides **s'additionnent** (5 000 puis 2 000 = 7 000 reçus) ; « Effacer » remet à zéro ;
  un montant reçu vide vaut le montant exact : **F4 puis Entrée** encaisse un paiement exact.
- Toucher un champ de montant **sélectionne tout** son contenu : la frappe remplace le montant.
- « Encaisser » reste grisé, avec la raison affichée, tant qu'un paiement est incohérent : reste à
  payer, référence manquante, ligne TMoney/Flooz à 0 F, espèces reçues insuffisantes.
- Pendant le paiement, la douchette et les raccourcis de la caisse sont coupés.
- Impression du ticket et ouverture du tiroir : tâche A3 ; en attendant, « Encaisser » vide le ticket
  et affiche « Vente T-… enregistrée. Monnaie à rendre : … ».
- Sans session ouverte, l'écran de caisse affiche « Caisse fermée » et « Ouvrir la caisse » ; le fond
  se saisit dans la fenêtre commune `FenetreFormulaire`.
- **Crédit (A11)** : le bouton « Crédit » ouvre d'abord « Vente à crédit : quel client ? » (recherche par
  nom ou téléphone ; un client sans plafond est grisé « voyez le gérant » ; pastilles « Plafond atteint » et
  « En retard »). Le client choisi, la fenêtre de paiement montre une ligne « À crédit : <nom> » avec le
  reste disponible, l'échéance (30 jours, modifiable) et un bandeau si le client a des retards (la vente
  reste possible). Le crédit commence par tout le ticket ; ajouter des espèces, TMoney ou Flooz le limite
  à ce que le client peut encore emprunter, et le montant à crédit devient modifiable. « Encaisser » reste
  grisé tant que le crédit dépasse le plafond. Après la vente : « 5 000 F à crédit pour <nom>, à régler avant
  le … ». À l'annulation d'un ticket à crédit : « Le crédit de … est effacé ».
- **Avoir en boutique (A11, § 7.2)** : le bouton **« Avoir »** ouvre « Paiement par avoir : quel client ? »
  (seuls les clients qui ont un avoir à dépenser sont choisissables, avec « Avoir disponible : … »). La fenêtre
  de paiement montre alors la ligne « Avoir : <nom> » : l'avoir prend le plus que son solde permet, les
  espèces prennent le reste ; en paiement mixte, le montant payé par avoir est modifiable, jamais au-delà du
  solde. Après la vente : « … payés par avoir (<nom>). Avoir restant : … ». À l'annulation d'un ticket payé
  par avoir : « … d'avoir rendus au solde du client ».

### 5.4 Clôture de caisse (Dev A — A4)
```
Clôture de caisse — session du vendredi              Caissière : Afi · ouverte à 07:45
┌──────────┐ ┌──────────┐ ┌──────────┐ ┌───────────────┐
│ Espèces  │ │ TMoney   │ │ Flooz    │ │ Ventes crédit │   ← 4 totaux par mode
│ 46 200 F │ │ 22 500 F │ │ 8 000 F  │ │ 8 400 F       │
└──────────┘ └──────────┘ └──────────┘ └───────────────┘
 Fond d'ouverture                         10 000
 + Ventes en espèces                      46 200
 + Encaissement créance (Mme Abra)         3 500
 − Dépense (taxi-moto)                     1 000
 ─────────────────────────────────────────────────
 Espèces théoriques                     58 700 F
 Espèces comptées [ 58 200 ]   (Écart : −500 F)   [Commentaire ........]
                         [Rapport X (aperçu)]  [Clôturer et imprimer le Z]
```
L'écart s'affiche en rouge s'il est négatif, en ambre s'il est positif, et en vert s'il est nul.

Précisions de réalisation (A4, 2026-09-25) :
- On y arrive par « Clôturer la caisse » (écran Caisse, refusé tant qu'un ticket est en cours ou en
  attente) ou par l'entrée de menu « Clôture de caisse ». Le gérant choisit d'abord la caisse si
  plusieurs sont ouvertes.
- L'écran lui-même est l'aperçu du X ; le bouton s'appelle « Imprimer le rapport X ».
- Écart non nul : le commentaire devient obligatoire et « Clôturer et imprimer le Z » reste grisé.
  Une fenêtre de confirmation rappelle théorique, compté et écart.
- Après la clôture : « Caisse clôturée », écart, commentaire, « Réimprimer le Z » (bandeau si
  l'imprimante échoue ; la clôture reste enregistrée).

### 5.5 Écran client (Dev A — A13)
Fond `--encre` et texte blanc, lisibles à 1,5 m. Il affiche :
- le nom de la boutique ;
- les lignes, en 24 px ;
- le total, en 56 px.

Au repos, il affiche « Bienvenue ». En fin de vente, il affiche le montant reçu et la monnaie
rendue pendant quelques secondes.

Fait en A13 (`client.tsx`, logique pure dans `modules/caisse/ecran-client.ts`) :
- **Ouverture** : au démarrage, sur le second écran, s'il existe. Sans second écran (portable de
  développement), rien ne s'ouvre d'office : le bouton « Ouvrir l'écran client » de la caisse reste.
  L'écran se ferme avec la caisse. Le principal garde le dernier état envoyé et le rejoue si l'écran
  s'ouvre ou se recharge en cours de ticket.
- **Nom de la boutique** : paramètre `boutique_nom` (« Ma Boutique » à défaut), lu par le principal.
- **Trois vues** : accueil (ticket vide ou caisse fermée) ; panier (lignes, nombre d'articles, total
  en 56 px ; ticket long = les dernières lignes ajoutées restent visibles) ; fin de vente.
- **Fin de vente** : « Merci et à bientôt ! », Total, Reçu (espèces saisies seulement), **Monnaie à
  vous rendre en 56 px** si elle est positive, « … à régler avant le … » pour une part à crédit. Elle
  dure 8 secondes, puis retour à l'accueil ; un article scanné pour le client suivant la remplace
  aussitôt. En mobile money il n'y a ni « Reçu » ni monnaie.
- Pendant la fenêtre de paiement, l'écran garde le ticket (pas d'écran intermédiaire).

### 5.6 Nouvelle réception (Dev B — B8)
```
Nouvelle réception — RC-2026-0002                                   [Brouillon]
mardi 5 août 2026, 09:12
Fournisseur [ Grossiste Hédzranawoé ▾ ]   Ajouter un article [ Scannez ou tapez un nom ]
┌──────────────────────────────────────┬──────────┬─────────────┬──────────┐
│ Article                              │ Qté reçue│ Prix d'achat│    Total │
├──────────────────────────────────────┼──────────┼─────────────┼──────────┤
│ Tomate concentrée — Carton de 24     │    3     │    6 000    │ 18 000 F │
│ ⇄ = 72 boîtes à 250 F/boîte          │          │             │          │ ← conversion en direct
├──────────────────────────────────────┼──────────┼─────────────┼──────────┤
│ Lait en poudre 400g                  │   12     │    2 100    │ 25 200 F │
│ ⏱ Lot LOT-B03 · périme le 15/11/2026 │          │             │          │ ← champs exigés si périssable
└──────────────────────────────────────┴──────────┴─────────────┴──────────┘
2 lignes · à comparer au bon de livraison        Total : 43 200 F  [Valider la réception]
```
Le prix d'achat est pré-rempli avec le dernier prix connu. Le champ « Ajouter un article »
porte `data-scan`.

Fait en B8 (menu « Réceptions », gérant, `modules/achats/PageReceptions.tsx`) :
- La page ouvre sur la **liste des réceptions validées** (numéro, date et auteur, fournisseur, nombre
  d'articles, total, « À payer avant le »), avec « Voir le détail » en fenêtre, et le bouton
  « Nouvelle réception ».
- La saisie porte la pastille « Brouillon · numéro attribué à la validation » : le numéro RC n'existe
  qu'une fois la réception validée. Le brouillon est gardé sur le poste à chaque frappe ; après une
  coupure, la page rouvre la saisie avec « Réception en cours reprise… ».
- « Ajouter un article » : scan ou code tapé puis Entrée ; à partir de 2 lettres, une liste de
  résultats par nom. Scanner deux fois le même article ajoute **deux lignes** (validé par Dev B le
  2026-09-30 : deux lots différents, par exemple), jamais « quantité + 1 ». Code inconnu : bandeau
  « Créer le produit », qui ouvre la fiche produit avec la
  pastille du code et le bouton « Enregistrer et ajouter à la réception ».
- Chaque ligne a une liste « conditionnement reçu » (Unité, Lot de 3, Carton de 24…) et un bouton
  « Modifier la fiche » : c'est ainsi qu'on ajoute le carton d'un produit reçu en carton pour la
  première fois, puis qu'on le choisit sur la ligne.
- Sous chaque ligne : la conversion (« ⇄ = 72 unités à 250 F l'unité », rien pour l'Unité), les champs
  « N° de lot » et « Périme le » si le produit est suivi en péremption, les alertes non bloquantes
  (péremption sous le seuil, coût par unité ≥ prix de vente) et ce qui reste à compléter.
- Pied : nombre de lignes, commentaire facultatif (n° du bon de livraison), total, « Abandonner la
  saisie » (confirmation) et « Valider la réception », grisé tant qu'il manque quelque chose (le message
  dit quoi). La validation demande une confirmation, rappelle qu'une réception validée ne se modifie
  plus, puis revient à la liste avec le numéro, le montant dû et l'échéance.

### 5.7 Nouveau produit (Dev B — B2.2), ouvert après le scan d'un code inconnu
L'en-tête « Nouveau produit » affiche une pastille « Code scanné : 6034000012345 ». Le formulaire
contient :

- les champs Nom, Catégorie et TVA (18 % ou 0 % exonéré) ;
- une case « Suivi de péremption » (le lot et la date sont alors exigés à la réception) ;
- le seuil d'alerte ;
- le tableau **Conditionnements**, avec les colonnes Nom · Contient · Prix de vente · Code.
  Exemple : Unité ×1 à 600, avec le code scanné ✓, et Pack de 6 ×6 à 3 300, sans code et affiché
  en bouton tactile ;
- le bouton « + Ajouter un conditionnement ».

Le bouton de validation s'appelle **« Enregistrer et ajouter à la réception »**.

Fait en B2.3 : la pastille et le pré-remplissage (`codeScanne` de `FenetreProduit`) : un code de 8 à 14
chiffres devient le code-barres de l'Unité, un code de 1 à 5 chiffres son code PLU. Le bouton
« Enregistrer et ajouter à la réception » viendra avec la réception (B8) ; depuis l'écran Produits, le
bouton reste « Créer le produit ».

### 5.8 Péremptions (Dev B — B9)
L'en-tête s'intitule « Péremptions — sous 15 jours » et affiche la valeur totale en jeu. Le tableau
a les colonnes Produit · lot, Périme le, Restant, Valeur et Actions (« Promo −20 % », « Retirer »).

Les lignes sont colorées selon l'urgence :
- rouge pour 3 jours ou moins ;
- ambre au-delà.

Sous le tableau, la note : « Le FEFO vend d'abord ces lots automatiquement. »

Précisions de la réalisation (B9, 2026-10-04) :
- menu « Péremptions » (gérant) ; l'horizon suit le paramètre `peremption_seuil_jours` ;
- les lots déjà périmés apparaissent en tête, en rouge, avec « Périmé depuis 2 j » ;
- « Retirer » ouvre une fenêtre : quantité (le restant proposé), commentaire facultatif, perte au
  prix d'achat affichée ; bouton rouge « Retirer du stock » ;
- « Promo −20 % » est affiché inactif jusqu'à ce que Dev B le relie à `/promotions` (A16 livrée, § 5.28) ;
- classes communes `.tableau tr.ligne-urgente` (rouge) et `tr.ligne-proche` (ambre).

### 5.9 Sortie de stock (Dev B — B11)
Le formulaire contient :
- les champs Produit (scanné), Quantité (en unités de base) et Motif (Défectueux ou casse, Périmé,
  Vol constaté, Don) ;
- un commentaire ;
- la case « Créer un retour fournisseur », qui affiche le fournisseur et l'avoir attendu
  (quantité × coût d'achat) ;
- la note « Mouvement −2 tracé : qui, quand, pourquoi ».

Le bouton s'appelle **« Valider la sortie »**.

Réalisation (B11, `modules/stock/PageSorties.tsx`, menu « Sorties de stock », gérant) :
- champ « Article qui sort du stock » (`data-scan`) : un scan ou la touche Entrée ouvre la fenêtre de
  sortie du produit ; un nom tapé propose les produits (un par ligne) ;
- fenêtre « Sortie de stock — <produit> », pastille « Stock : … » : Lot (si le produit a des lots en
  stock : le plus proche de sa date proposé, ou « Sans lot »), Quantité (« Au plus … »), Motif,
  Commentaire ; la case « Créer un retour fournisseur » n'apparaît que pour « Défectueux ou casse » et
  « Périmé » et ouvre Fournisseur (ceux qui ont livré le produit d'abord, avec leur dernier prix) et
  « Avoir attendu (F) » calculé, corrigeable ; note « Mouvement −N tracé : qui, quand, pourquoi » avec
  la perte au coût moyen, ou ce qui manque pour valider ;
- tableau « Sorties des 30 derniers jours » (retraits du tableau des péremptions compris) : Date,
  Produit · lot, Motif, Quantité, Valeur, Retour (pastille d'état de l'avoir et fournisseur), Par, et
  « Annuler » (rouge, motif obligatoire) tant que la sortie n'est pas annulée et que son avoir est
  encore attendu ; une sortie annulée passe en gris avec son motif.

### 5.10 Retour client (Dev A — A7)
L'en-tête « Retour client » indique le ticket d'origine et sa date. L'écran contient :
- la liste des lignes du ticket, avec une case à cocher sur chacune ; les lignes non cochées sont
  grisées ;
- trois listes de choix :
  - Motif : Produit défectueux, Erreur d'article, Autre ;
  - Sort du produit : Détruire, Remettre en stock ;
  - Remboursement : Espèces, TMoney ou Avoir en boutique, avec le montant ;
- la note « Crée un ticket de type retour lié au T-… — rien n'est modifié ni effacé ».

Le bouton s'appelle **« Valider le retour »**.

**Précisions (A7, 2026-10-13)** : bouton « Retour client » dans les actions de la caisse, pour tous ;
fenêtre `FenetreRetour.tsx` (douchette et raccourcis coupés).
- Numéro du ticket d'origine : complet ou court (« 158 »), Entrée ou « Afficher le ticket ». Les
  retours déjà faits sur ce ticket sont rappelés ; un refus (ticket annulé, tout retourné, caisse
  fermée) s'affiche en bandeau.
- Tableau : case à cocher par ligne (cochée = tout ce qui reste rendu), colonnes Vendu (déjà rendu
  entre parenthèses), Rendu (− / + quand il reste plus d'un conditionnement), Remboursé. Une ligne non
  cochée est grisée ; une ligne déjà rendue ne se coche pas.
- Motif, sort et remboursement en boutons à choix unique ; aucun motif ni sort n'est choisi d'office.
  Précision facultative (obligatoire pour « Autre »). Le mode proposé est celui qui a payé le plus sur
  le ticket. Mobile money : référence du transfert déjà fait au client. **« Avoir en boutique »** (A11) :
  ligne « Avoir au nom de : <client> » et bouton « Choisir le client » (fenêtre de recherche) ; si le ticket
  a été payé en partie par avoir, c'est le seul remboursement proposé, au même client. Le message en caisse
  donne le numéro de l'avoir et le solde du client ; le ticket de retour imprime les mêmes lignes.
- « À rembourser » en grand, la note « Crée un ticket de type retour lié au T-… », et une phrase qui
  dit ce qui manque tant que le bouton est grisé. Caissière : choix du gérant et son code, comme
  pour l'annulation.
- Après validation : « Retour R-… enregistré (ticket T-…). Rendez 600 F en espèces. » (ou « ouvrez-le à
  la clé » si le tiroir ne s'est pas ouvert), puis le ticket de retour s'imprime ; une panne affiche
  le bandeau « Retour R-… enregistré, ticket non imprimé » avec « Réimprimer ».

### 5.11 Inventaire (Dev B — B12)
Menu « Inventaires » (gérant). Sans inventaire en cours : bouton **« Ouvrir un inventaire »**
(fenêtre : « Tout le magasin », un rayon avec ses sous-rayons, ou un sous-rayon) et tableau des
inventaires précédents (numéro, périmètre, état, dates et personnes, comptés, démarque, « Voir »).

Inventaire en cours : le titre porte le numéro, l'en-tête la pastille « En cours », le périmètre,
**« Annuler l'inventaire »** (motif) et **« Valider l'inventaire »**. Une ligne résume l'avancement
(« 12 produits comptés sur 40, 1 écart · manquants estimés 300 F »). Filtres « À compter »,
« Déjà comptés », « Avec un écart », « Tous », et recherche (un code tapé puis Entrée, ou un scan,
ouvre le comptage du produit). Le tableau donne, par produit : le nom (et le détail du comptage),
le rayon, le théorique, le compté, la pastille d'écart (verte « Juste », rouge « Écart −2 unités »
avec le motif) et « Compter » ou « Recompter ».

Le comptage d'un produit s'ouvre dans une **fenêtre** (règle des formulaires, § 3) qui reprend la
carte de la maquette : stock théorique, un champ **par conditionnement** (Cartons de 24, Lots de 3,
Unités), le total converti (« = 41 unités »), la pastille d'écart en direct ; si l'écart n'est pas
nul, le **motif** (obligatoire) et un commentaire facultatif. Toutes les cases vides ne valent pas
zéro : il faut taper 0. **« Enregistrer le comptage »** enregistre aussitôt.

« Valider l'inventaire » ouvre une confirmation : comptés, écarts, manquants et surplus estimés, et
l'avertissement « N produits ne sont pas comptés : leur stock ne sera pas modifié ». Après la
validation, le **rapport de démarque** s'affiche (manquants, surplus, net, et par produit : écart,
motif, coût moyen, valeur).

### 5.12 Pages de gestion (listes)
Chaque page de gestion utilise `.page` et `.page-entete`. L'en-tête contient :
- à gauche, le titre ;
- à droite, un chiffre clé ou l'action principale.

Le tableau est en `.tableau`, avec les colonnes numériques alignées à droite. Les états sont
signalés par des pastilles. Les filtres se placent au-dessus du tableau, dans un bandeau blanc. Une
action destructive n'existe jamais : on propose « Désactiver » ou « Annuler », avec un motif. Les
boutons « Créer… », « Modifier… », « Désactiver… » ouvrent une fenêtre modale (§ 3).

**Organisation d'un tableau (2026-10-19)** : la première colonne nomme la ligne (`.cellule-titre`,
en gras), les précisions vont dessous (`.detail`), la dernière colonne porte les actions en icônes
(`.colonne-actions`, collée à droite, en-tête « Actions » lu par le lecteur d'écran seulement).

**Pagination (2026-10-19)** : toute liste de gestion qui peut grandir est paginée
(`usePagination(liste)` + `<Pagination pages={…} />`) : 20 lignes par page par défaut (elles tiennent
sur l'écran du terminal), choix 10 / 20 / 50 / 100, « Lignes 21 à 40 sur 57 », boutons première /
précédente / suivante / dernière. La barre est masquée tant que la liste tient sur 10 lignes. On
revient à la première page quand un filtre change le nombre de lignes. **On ne pagine que
l'affichage** : filtres, totaux et exports Excel portent toujours sur toute la liste. Dans une
fenêtre, 10 lignes par page. Ne sont pas paginés : les tableaux de saisie (lignes d'une réception,
d'une commande, conditionnements), les lignes d'un seul document, les listes courtes par nature
(causes de pertes, rayons) et le journal des opérations, déjà découpé par le serveur (200 puis
« Afficher plus », § 5.21).

**Exporter vers Excel (B15)** : bouton secondaire dans l'en-tête (`ui/BoutonExporter.tsx`), grisé tant
que la liste est vide ; pour les Rapports de gestion, à droite de la phrase de synthèse de chaque
onglet. Il exporte ce que l'écran affiche, filtres compris, après « Enregistrer sous » ; « Fichier Excel
enregistré. » s'affiche à côté du bouton, ou l'erreur en rouge (`REGLES_METIER.md` § 11.2).
Écrans concernés : Produits, Stock, Péremptions, Sorties de stock, Réceptions, Commandes, Fournisseurs,
Dépenses, Rapports de gestion, Journal des opérations, et la fenêtre de détail d'un inventaire (comptages
et démarque, bouton à côté de « Fermer »).

**Écran Produits** : la recherche ignore accents et majuscules (« pate » trouve « Pâte »). La
douchette y est écoutée hors des champs, et dans le champ de recherche des chiffres suivis d'Entrée
sont traités comme un code (tapé, collé ou scanné) : un code connu ouvre la fiche du produit ; un
code inconnu affiche « Code … inconnu » avec le bouton **« Créer le produit avec ce code »**, qui
ouvre la fiche pré-remplie (§ 5.7). Un code d'un autre format est signalé « illisible ».

### 5.13 Paramètres (Dev B — B5, admin)
Quatre blocs `.panneau` (« Boutique et ticket », « Stock », « Caisse », « Ce poste »), chacun en lecture
(`.liste-valeurs` : libellé à gauche, valeur à droite, « Non renseigné » en gris) avec un bouton
« Modifier » qui ouvre la fenêtre du bloc. « Enregistrer » reste grisé tant que rien n'a changé.
Chaque bloc s'enregistre à part, tout ou rien. Les réglages de l'imprimante n'y sont pas : ils sont
dans « Réglages matériel » (Dev A, A3, gérant).

« Ce poste » (B-P5) : « S’ouvre au démarrage de Windows » Oui / Non, liste à deux choix qui disent
la conséquence (« la caisse est prête dès que l’ordinateur s’allume » / « on l’ouvre avec l’icône du
bureau »).

**Quitter l'application** (B-P5) : l'application installée est en plein écran, sans croix. Sous
« Se déconnecter », en bas du menu, le gérant et l'admin voient **« Quitter l'application »** (icône
`eteindre`), qui ouvre une fenêtre de confirmation au bouton rouge « Quitter l’application » et dit
comment rouvrir (icône du bureau, ou redémarrer). La caissière ne voit pas ce bouton.

### 5.14 Import du catalogue (Dev B — B3, gérant)
Bouton « Importer depuis Excel » (secondaire) à côté de « Nouveau produit », sur la page Produits.
Il ouvre une fenêtre large (`FenetreFormulaire`) : une phrase d'explication, puis « Télécharger le
modèle » et « Vérifier le fichier » (fenêtres du système). Le rapport affiche le nom du fichier,
trois pastilles de synthèse (à créer, ignorées, en erreur), les catégories qui seront créées et un
tableau Ligne / Produit / État / Détail, **erreurs en tête**. « Importer N produits » reste grisé
tant qu'une ligne est en erreur ou qu'il n'y a rien à créer. Après l'import, la fenêtre se ferme et
la page affiche en vert le nombre de produits importés, de lignes ignorées et les catégories créées.

### 5.15 Stock initial (Dev B — B6, gérant)
Page « Stock initial » du menu. En-tête : pastille « 35 / 120 produits comptés » et valeur totale.
Une phrase d'explication, puis les filtres : recherche (nom, ou code puis Entrée ; la douchette
ouvre directement le produit), rayon, et « Afficher » (À compter par défaut, Déjà comptés, Tous).
Tableau Produit / Rayon / État (pastilles « À compter » ambre, « Compté » vert, « Déjà réceptionné »
gris) / Compté / Coût unitaire / Valeur, avec « Compter » ou « Annuler ». « Compter » ouvre une
fenêtre : un champ par conditionnement (du carton à l'unité), le total converti en direct
(« = 41 unités »), le coût par unité pré-rempli, la valeur, la date et le n° de lot si péremption,
une alerte si le coût atteint le prix de vente, et **« Enregistrer le stock de ce produit »**. Après
l'enregistrement, message vert « … Au suivant ! » et retour à la liste.

### 5.16 Stock (Dev B — B4, gérant)
Page « Stock » du menu. En-tête : pastilles « N en rupture » (rouge), « N en stock bas » (ambre),
« N dormants » (gris), puis la valeur totale au coût moyen. Filtres : recherche (nom, ou code puis
Entrée ; la douchette affiche le produit scanné), rayon, et « Afficher » (Tous les produits, Ruptures
et stocks bas, Dormants). Tableau Produit / Rayon / Stock / Seuil / Coût moyen / Valeur / État. Sous le
stock, en petit, la répartition indicative (« = 1 × Carton de 24 + 7 × Lot de 3 + 1 × Unité »). État :
pastille « Rupture » ou « Stock bas », et « Dormant » avec la date de la dernière vente ou « Jamais
vendu ». Le coût moyen s'affiche au dixième de franc (262,8 F), les valeurs en francs entiers.
Chaque ligne a un bouton « Historique », qui ouvre une fenêtre large : en pastille le stock actuel et
sa répartition ; deux dates « Du » et « Au » (30 derniers jours par défaut) et « Afficher la période » ;
un tableau Date / Mouvement / Document / Quantité (+72, −1) / Stock / Par, qui commence par « Stock au
début de la période » et finit, en gras, par « Stock à la fin de la période ». Sous le document, en petit :
le lot et le motif. Les types s'affichent en clair (Vente, Réception, Ajustement, Annulation…).

### 5.17 Fournisseurs (Dev B — B7 et B10, gérant)
Page « Fournisseurs » du menu. En-tête : « Total dû » (fournisseurs actifs) et « Créer un
fournisseur ». Tableau Nom (avec, en petit, la personne à contacter et l'adresse) / Téléphone / Délai
de paiement (« Comptant » ou « 15 jours ») / Dernière livraison / Solde dû / État. Actifs d'abord, puis
désactivés en grisé. Boutons « Modifier » et « Désactiver » en fenêtre modale ; la fenêtre de
désactivation prévient s'il reste une dette (la validation sera refusée) et demande un motif. Le champ
du délai confirme la saisie en clair sous lui (« Comptant. », « 15 jours. »). Bouton « Achats » sur
chaque ligne, désactivés compris (B7 partie 2) : fenêtre large « Achats — <nom> », période Du / Au
(90 derniers jours) et pastille « Livré sur la période » ; tableau « Livraisons » (numéro, date,
articles, total, à payer avant le, « Voir le détail ») et tableau « Prix d'achat » (article avec la
date et le coût par unité en petit, dernier prix, livraison précédente, écart « +600 F (+10 %) » en
pastille ambre s'il augmente, nombre d'achats).

**Dettes et règlements (B10)** : en-tête, à côté du « Total dû », pastille rouge « En retard : … »
s'il y a des échéances dépassées. Sous le solde dû de chaque ligne, en petit : pastille rouge « En
retard : … », sinon « avant le <prochaine échéance> ». Boutons « Dettes » (toutes les lignes) et
« Payer » (fournisseur actif qui a un solde dû).
- Fenêtre large « Dettes — <nom> », pastille « Dû : … · en retard : … » (rouge s'il y a du retard).
  Tableau « Échéancier » : réception (date en petit), total, réglé, reste, pastille d'état « Soldée »
  (vert), « À payer le … » (ambre), « En retard de N j » (rouge, ligne en `ligne-urgente`) ; les non
  soldées d'abord par échéance, puis les soldées des 90 derniers jours. Tableau « Règlements » : date,
  montant, mode (référence en petit), pour (RC ou « Solde global »), par, bouton « Annuler » ou
  pastille « Annulé » avec date, auteur et motif en petit. Bouton principal « Enregistrer un
  règlement ».
- Fenêtre « Payer « <nom> » », pastille « Reste dû : … » : Pour (« Solde global — les livraisons les
  plus anciennes d'abord » ou une réception non soldée avec son reste), Montant pré-rempli au reste
  (on le baisse pour un acompte, l'aide dit « Il restera … à payer. »), Mode, Référence (facultatif),
  Date (aujourd'hui, pas de date future), mention « Le règlement n'est pas pris dans la caisse. »,
  bouton « Enregistrer le règlement ». Ouverte par « Payer », elle revient à la page une fois finie.
- Annulation : fenêtre « Annuler un règlement » (bouton rouge), rappel du règlement et de son effet,
  motif obligatoire.

**Avoirs des retours (B11)** : sur la page, un solde négatif s'affiche « 0 F » avec « avoir à valoir :
… » dessous (le « Total dû » ne le déduit pas des autres fournisseurs), et « avoir attendu : … » quand
un retour attend son avoir. Dans « Dettes », la pastille devient « Avoir à valoir : … » (verte) si le
solde est négatif, et un tableau « Avoirs des retours » suit les règlements : date et auteur du retour,
quantité × produit (et lot), avoir attendu, pastille d'état (Avoir attendu ambre, Avoir reçu vert avec
montant, date et référence, Avoir refusé rouge avec le motif, Annulé gris). Sur un avoir attendu :
- « Avoir reçu » : fenêtre, montant reçu pré-rempli de l'attendu (modifiable), date (aujourd'hui, pas
  de date future), référence facultative, bouton « Enregistrer l'avoir » ;
- « Refusé » (rouge) : fenêtre, motif obligatoire, bouton « Noter le refus ».

### 5.18 Commandes fournisseur (Dev B — B8 partie 3, gérant)
Page « Commandes » du menu (`modules/achats/PageCommandes.tsx`), avant « Réceptions ». Tableau Numéro /
Date (et auteur) / Fournisseur / Articles / Total prévu / État, avec une pastille par état : Brouillon
et Reçue en partie en ambre, Envoyée neutre, Reçue en vert, Annulée en gris. Boutons selon l'état :
« Voir » toujours ; « Modifier », « Marquer comme envoyée » et « Annuler » pour un brouillon ;
« Annuler » pour une commande envoyée ; « Clôturer » pour une commande reçue en partie.
- **Nouvelle commande / Modifier** (fenêtre large, pastille « Brouillon ») : Fournisseur, « Ajouter un
  article » (`data-scan`, recherche par nom dès 2 lettres), bouton **« Proposer depuis les alertes »**
  qui déplie la liste des produits en rupture ou en stock bas (stock, seuil, pastille), avec une
  étiquette « À commander » de 48 px par produit et « Ajouter les produits cochés » ; aucune quantité
  n'est proposée. Tableau Article (choix du conditionnement, « ⇄ = 72 unités » en direct) / Qté
  commandée / Prix prévu (facultatif, pré-rempli du dernier prix payé) / Total / Retirer. Un produit
  déjà présent n'est pas ajouté une seconde fois (« Déjà dans la commande… »). Un code inconnu renvoie
  vers l'écran Produits. Boutons « Enregistrer la commande » / « Enregistrer les modifications ».
- **Marquer comme envoyée** : fenêtre avec l'**aperçu** de la commande (numéro, boutique, fournisseur,
  date, lignes « Produit : 3 × Carton de 24 (6 000 F) », total prévu, commentaire) et « Copier le
  texte » pour WhatsApp ou SMS ; rappelle qu'une commande envoyée ne se modifie plus.
- **Voir** : lignes avec Commandé / Prix prévu / Reçu / **Reste à recevoir** (« 1 × Carton de 24 »,
  ou en unités s'il ne tombe pas juste), réceptions qui l'ont livrée, aperçu à copier.
- **Annuler / Clôturer** : fenêtre rouge, motif obligatoire.

Sur l'écran **Réceptions**, après le choix du fournisseur, un bandeau propose ses commandes attendues
(« Livrer CA-… du 01/10/2026 »). En choisir une ajoute une ligne par reste à recevoir, quantité et prix
prévu pré-remplis ; le bandeau devient « Cette réception livre la commande CA-… » avec « Détacher la
commande ». Un prix saisi différent du prix prévu affiche la pastille « prix prévu à la commande :
6 000 F », sans bloquer. Changer de fournisseur détache la commande. Le détail d'une réception
indique la commande livrée.

### 5.19 Dépenses (Dev B — B13, gérant ; caissière en vue restreinte)
Page « Dépenses » du menu (`modules/depenses/PageDepenses.tsx`), après « Fournisseurs ». En-tête : « Total
de la période », boutons « Catégories » et « Nouvelle dépense ». Filtres Du / Au (30 derniers jours par
défaut) et Catégorie ; une pastille par catégorie avec son total quand il y en a plusieurs. Tableau
Numéro (et auteur) / Date / Catégorie / Libellé (et justificatif) / Payée par / Montant / État : pastille
« Enregistrée » en vert, « Annulée » en gris avec la date, l'auteur et le motif ; ligne annulée grisée.
- **Nouvelle dépense** (fenêtre) : Catégorie, Libellé, Montant (F), Payée par (« Fonds propres » ou
  « Caisse (tiroir) » ; l'aide dit de quelle caisse sort l'argent), Caisse (seulement si plusieurs sont
  ouvertes), Date (fonds propres seulement : aujourd'hui, jamais future ; au tiroir, toujours le jour),
  Justificatif (n° du reçu, facultatif). Le bouton « Enregistrer la dépense » reste grisé et l'aide dit
  ce qui manque. Le message de succès donne le numéro `DEP`. Colonne « Payée par » : « Fonds propres »
  ou « Caisse (Afi) ».
- **Caissière** : page « Dépenses de ma caisse » — les dépenses de sa caisse ouverte, « Total payé au
  tiroir », bouton « Nouvelle dépense » (source caisse imposée, pas de date ni de choix de caisse) ; ni
  filtres, ni catégories, ni export, ni annulation (« demandez au gérant avant la clôture »).
- **Annuler** (fenêtre rouge) : rappel de la dépense (au tiroir : « les … F reviennent dans les espèces de
  la caisse d'Afi »), motif obligatoire, « Annuler la dépense ». Pas d'icône sur une dépense au tiroir
  dont la caisse est clôturée.
- **Catégories** (fenêtre) : champ « Nouvelle catégorie » et « Créer la catégorie », liste avec pastille
  Active / Désactivée et « Désactiver » (confirmation en fenêtre rouge ; la dernière active ne se
  désactive pas).

### 5.20 Rapports de gestion (Dev B — B14, gérant)
Page « Rapports de gestion » du menu (`modules/rapports-gestion/PageRapports.tsx`), après « Dépenses ».
Lecture seule. En-tête : quatre boutons d'onglet (l'onglet affiché en bouton plein) : **Pertes**,
**Valeur du stock**, **Achats**, **Résultat**. Filtres Du / Au (mois en cours par défaut ; « Revenir au
mois en cours ») sauf pour la valeur du stock, qui est celle d'aujourd'hui. Règles : `REGLES_METIER.md`
§ 11.1.
- **Pertes** : total de la période ; surplus d'inventaire rappelés à part (non déduits) ; tableau Cause /
  Valeur avec les six causes, même à 0, et une ligne Total ; puis le détail Cause / Produit / Quantité /
  Valeur (« — » pour un avoir non obtenu, qui est de l'argent).
- **Valeur du stock** : total au coût moyen, tableau Rayon / Produits / Valeur (« Non classé » sans rayon).
- **Achats** : tableau Fournisseur (pastille « Désactivé ») / Réceptions / Livré / Avoirs reçus / Réglé /
  Reste dû (d'aujourd'hui ; « Avoir à valoir … » si négatif), ligne Total.
- **Résultat** : Chiffre d'affaires (TTC, remises et retours déduits), − Coût des marchandises vendues,
  Marge brute des ventes, − Dépenses, Résultat (montants de `caisse:ventesPeriode`, A14). Les pertes de
  la période sont rappelées pour information. L'export Excel reprend les mêmes lignes.

### 5.21 Journal des opérations (Dev B — B14, admin)
Page « Journal des opérations » du menu (`modules/audit/PageJournal.tsx`), après « Comptes
utilisateurs », visible de l'admin seulement. Lecture seule. Filtres Du / Au (7 derniers jours par
défaut), Personne (« Tout le monde », comptes désactivés compris) et Action (les actions présentes dans
le journal). Tableau Date et heure / Personne / Action / Détail : le détail donne ce que l'action a fait
(« Motif : doublon »), puis en petit « Avant : … ». Les plus récentes d'abord, 200 lignes, puis
« Afficher plus ». Aucun code ni JSON n'apparaît (`REGLES_METIER.md` § 1.4).

### 5.22 Sauvegardes (Dev B — B16, gérant ; restauration admin)
Page « Sauvegardes » du menu (`modules/sauvegardes/PageSauvegardes.tsx`), après « Paramètres ».
En tête : « Sauvegarder maintenant » (bouton principal) et, pour l'admin, « Restaurer depuis un
fichier ». Bloc d'état : dernière sauvegarde (date, heure, motif), alerte si elle a plus de 2 jours ou
si la dernière sauvegarde automatique a échoué ; clé USB (dossier, pastille « Branchée » / « Non
branchée » ; admin : « Choisir la clé USB », « Ne plus copier sur une clé »). Après « Sauvegarder
maintenant », un message dit si la copie sur la clé est faite ou pourquoi elle ne l'est pas. Tableau
Date et heure / Faite (motif) / Taille, les plus récentes d'abord ; admin : « Restaurer » sur chaque
ligne. La restauration s'ouvre en fenêtre (bouton rouge) : ce qui disparaîtra, la base actuelle
sauvegardée d'abord, le redémarrage ; case « J'ai compris » obligatoire. Puis « l'application
redémarre… » (`REGLES_METIER.md` § 14).

### 5.23 Facture et proforma (Dev A — A10)
Le formulaire client (facture et proforma) propose **« Choisir un client enregistré »** (A11) : la fenêtre
de recherche (la même que pour le crédit, sans condition de plafond) remplit nom, téléphone, adresse et NIF,
qui restent modifiables. Les coordonnées sont recopiées sur le document : la fiche n'y est pas liée.
Boutons dans les actions de la caisse ouverte, pour tous (`REGLES_METIER.md` § 6.12 et 6.13) ;
douchette et raccourcis coupés pendant les fenêtres.
- **« Faire une facture »** (`FenetreFacture.tsx`) : numéro du ticket (le dernier ticket est proposé et
  cherché à l'ouverture ; numéro court ou numéro de facture `F-…` acceptés, Entrée ou « Chercher le
  ticket »). Ticket sans facture : champs Nom ou raison sociale (obligatoire), Téléphone, Adresse, NIF,
  puis **« Faire la facture »** ; tant que le nom manque, le bouton est grisé et la phrase le dit.
  Ticket déjà facturé : « Le ticket T-… a déjà la facture F-… : rééditez-la », sans formulaire. Une
  fois la facture prête : **« Enregistrer le PDF »** et **« Imprimer la facture »**, puis « PDF
  enregistré (original) » ou « (copie) » ; une boîte de dialogue annulée n'affiche rien. Les refus du
  service (ticket annulé, retour, tout retourné, inconnu) s'affichent dans la fenêtre.
- **« Proforma »** (`FenetreProforma.tsx`), grisé si le ticket est vide : total du ticket en pastille,
  client facultatif (mêmes champs ; s'il est donné, le nom est obligatoire), puis **« Faire la
  proforma »** ; « Proforma PF-… faite : 15 000 F, valable jusqu'au … », puis « Enregistrer le PDF » et
  « Imprimer la proforma » (ni original ni COPIE). **Le ticket reste en caisse** : la caissière le vide
  si le client ne prend rien. Un refus du service (remise au-delà du plafond sans accord) s'affiche dans
  la fenêtre.
- **« Reprendre une proforma »** (`FenetreRepriseProforma.tsx`) : numéro complet ou court (« 12 »),
  Entrée ou « Afficher la proforma ». Aperçu : date, client, validité, tableau Article / Quantité / Prix
  sur la proforma / Prix du jour (en gras s'il a changé, « Plus en vente » sinon), total de la proforma,
  alertes en bandeau ambre, et « Le ticket en cours sera mis en attente » s'il y a lieu. **« Mettre au
  ticket »** charge les lignes, leurs remises et la remise sur le ticket (jamais l'accord du gérant). Les
  alertes restent dans la caisse (prix changé, article retiré, proforma périmée, remises au-delà du
  plafond de la caissière) jusqu'à « Compris » ou l'encaissement.

### 5.24 Clients (Dev A — A11, caissière et gérant)
Page de gestion (§ 5.12) à l'adresse `/clients`, menu « Clients ».
- **En-tête** : « Crédits en cours » (total des encours des clients actifs), pastille rouge « En retard »
  si une échéance est dépassée, bouton **« Nouveau client »**.
- **Recherche** par nom ou téléphone (200 ms après la dernière frappe). Le gérant peut cocher « Afficher
  les clients désactivés ».
- **Tableau** : nom (avec « Reste disponible : … sur … » ou « Aucun crédit autorisé »), téléphone,
  plafond, encours (pastille « En retard »), état. Actions en icônes : voir la fiche ; désactiver (gérant).
- **Fiche** (fenêtre large) : nom, téléphone, NIF, adresse et plafond, puis l'encours, le reste disponible
  et le tableau des créances (ticket, date, montant, encaissé, restant dû, échéance, état : Ouverte, En
  retard en rouge, Soldée, Annulée). Le champ **plafond est grisé pour la caissière** (« Seul le gérant fixe
  le plafond de crédit »). Les règles de saisie (téléphone de 8 chiffres au moins, obligatoire dès que le
  plafond dépasse 0) sont dites avant l'envoi ; le service les revérifie.
- **Désactiver** (gérant) : motif obligatoire ; si le client doit encore de l'argent ou a un avoir à dépenser,
  le refus du service s'affiche dans la fenêtre.
- **Avoirs** (A11, § 7.2) : la liste dit « Avoir en boutique : … » sous le nom ; la fiche montre le solde et le
  tableau des avoirs (numéro AV-…, date, retour d'origine, montant, dépensé, solde).

### 5.25 Recouvrement (Dev A — A12)
- **Dans la page Clients (caissière et gérant)** : un client qui doit de l'argent a l'icône **« Encaisser un
  paiement »** (aussi dans sa fiche) et tous ont **« Historique »**.
  - **Fenêtre « Encaisser un paiement — <nom> »** : ce que le client doit (« sur 3 crédits »), choix facultatif du
    crédit à payer (« Le plus ancien d'abord » par défaut), montant (pré-rempli avec tout ce qu'il doit), mode en
    trois boutons (Espèces, TMoney, Flooz), référence du transfert en mobile money, phrase « Paiement partiel : il
    restera … » et rappel de ce que fait le mode choisi. Bouton **« Encaisser »**. Message après : « 1 000 F
    encaissés de Mme Abra (reçu EC-…). Il reste 2 500 F à payer. », avec « Le reçu n'est pas sorti » et « Le tiroir
    ne s'est pas ouvert : ouvrez-le à la clé » si besoin.
  - **Fenêtre « Historique de <nom> »** : date, opération (vente à crédit, paiement EC-…, paiement annulé, retour
    R-… sur le ticket), montant (+ / −) et « Il doit ensuite ». Le gérant a un bouton **« Annuler »** sur un paiement
    de sa caisse ouverte : motif obligatoire, bouton rouge « Annuler le paiement ».
- **Page « Recouvrement » (gérant, `/recouvrement`)** : en-tête « Reste à encaisser » et « En retard », bouton
  **« Imprimer la liste de relance »** (désactivé s'il n'y a personne à relancer). Deux onglets :
  - **À relancer (n)** : client, téléphone, tickets en retard (échéance), montant échu, jours de retard, pastille
    d'ancienneté ;
  - **Balance âgée** : une ligne par client, colonnes 0 à 30 jours, 31 à 60 jours, plus de 60 jours, total dû, et
    pied de tableau avec les totaux.
- **Retour client sur un ticket à crédit** (§ 5.10) : la fenêtre ajoute « Dette du client réduite de … » au-dessus
  de « À rembourser » ; le message après retour le répète.
- **Clôture de caisse** (§ 5.4) : carte « Créances encaissées » (si > 0), les espèces étant déjà dans le tiroir.

### 5.26 Rapports de ventes (Dev A — A14, gérant)
Page « Rapports de ventes » du menu (`modules/rapports-ventes/PageRapportsVentes.tsx`, route `/rapports`), à côté
de « Rapports de gestion » (Dev B, § 5.20). Lecture seule. Mêmes onglets et mêmes filtres Du / Au (mois en cours par
défaut, « Revenir au mois en cours ») que les rapports de gestion. Règles : `REGLES_METIER.md` § 11.3.
- **Par heure** : phrase de synthèse (tickets, total, heure la plus forte), tableau Heure / Tickets / Chiffre
  d'affaires / Panier moyen avec une barre proportionnelle à la meilleure heure.
- **Par caissier** : tableau Caissier / Tickets / Ventes / Retours / Chiffre d'affaires / Panier moyen / Remises /
  Tickets annulés (« 1 (7 500 F) »).
- **Produits** : choix « Classer par » (chiffre d'affaires, marge, quantité vendue), puis deux tableaux, « Les plus
  vendus » et « Les moins vendus » (10 lignes), Produit / Quantité / Chiffre d'affaires / Marge.
- **Sessions de caisse** : total des écarts en pastille colorée (rouge manque, ambre surplus, vert juste, comme à
  la clôture), tableau Caissier / Ouverte le / Clôturée le (« En cours ») / Fond / Attendues / Comptées / Écart /
  Commentaire.
- Pas d'export Excel dans cette première version (il passe par le service d'export de Dev B, § 11.2).

### 5.27 Accueil du gérant (Dev A — A15)
Page « Accueil » (`modules/rapports-ventes/PageAccueil.tsx`, route `/accueil`), **première entrée du menu** du gérant
et de l'admin : c'est la page d'arrivée après la connexion. La caissière arrive toujours sur « Caisse ». Règles :
`REGLES_METIER.md` § 11.4. Lecture seule, rafraîchie chaque minute ; quatre cartes qui se chargent chacune seule
(une carte en erreur n'empêche pas les autres).
- **Ventes du jour** : chiffre d'affaires en 40 px, « 2 tickets · panier moyen 4 600 F », « Hier (31/10) : … F, … ticket ».
- **Caisses ouvertes** : une ligne par caisse, « Afi · depuis 07 h 45 » ; si elle date d'avant aujourd'hui,
  « depuis le 31/10 à 18 h 05 » en ambre avec la pastille « À clôturer ? ». Lien « Clôture de caisse ».
- **Stock** : « 1 rupture · 4 stocks bas », les 5 premiers produits (rupture en rouge), lien « Voir le stock ».
- **Péremptions** : « 2 périmés · 1 urgent · 4 à surveiller », les 5 premiers lots (« Périmé depuis 2 jours »,
  « Périme demain »), valeur en jeu sous l'horizon, lien « Voir les péremptions ».

### 5.28 Promotions (Dev A — A16, gérant)
Page « Promotions » du menu (`modules/promotions/PagePromotions.tsx`, route `/promotions`). Règles :
`REGLES_METIER.md` § 5.2.
- **Liste** : deux onglets, « En cours et à venir » (en cours d'abord) et « Terminées et arrêtées ». Tableau
  Promotion / Pour (produit ou « Rayon … ») / Règle (« −20 % », « −50 F par unité ») / Période / État
  (pastilles En cours, À venir, Terminée, Arrêtée). Icônes « Modifier » et « Arrêter » seulement sur une
  promotion en cours ou à venir.
- **Nouvelle promotion** (fenêtre de formulaire) : « La promotion vaut pour » un produit (recherche par nom)
  ou un rayon (liste des rayons et sous-rayons), type, valeur, dates (aujourd'hui et sept jours par
  défaut), nom (celui proposé, « Yaourt −20 % », si on le laisse vide). Pour un produit, un **aperçu** du
  prix normal et du prix en promotion de chaque conditionnement, « Sans effet » quand elle ne baisse rien.
  Message si aucun prix ne baisse. Le bouton reste grisé tant que la saisie est incomplète.
- **Arrêter** : fenêtre à bouton rouge, « les prix reviennent à la normale tout de suite ».
- **Lien d'un autre écran** : `/promotions?produit=12&pourcent=20&fin=2026-11-15` ouvre le formulaire
  pré-rempli (produit, pourcentage, fin = date de péremption du lot).
- **À la caisse** : une ligne en promotion affiche « Promo <nom> · au lieu de X F » (ambre) et
  « Économie grâce aux promotions : X F » apparaît au-dessus du total. Le prix est celui du jour, recalculé
  chaque minute et sur tout article qui entre au ticket (scan, F2, grille, ticket repris), pas pendant le
  paiement. L'écran client montre la même mention sous la ligne. Les listes de recherche (F2) et de
  conditionnements montrent encore le prix du catalogue.
- **Ticket imprimé** : « Promo <nom> (au lieu de X F) » sous la ligne, « Économie promotions » avant les
  paiements.

## 6. Accessibilité et robustesse
- Contraste AA minimum : les jetons existants le respectent.
- Les messages d'erreur portent `role="alert"`.
- `prefers-reduced-motion` est respecté.
- L'interface est pensée pour 1366×768 et plus (écran 15,6″) ; l'écran client s'adapte à la
  résolution du 11,6″.
- Sous 1180 px de large (fenêtre réduite, petit écran), le menu se replie sur ses icônes ; le nom
  de chaque page s'affiche en infobulle. Les en-têtes de page et les filtres passent à la ligne.
