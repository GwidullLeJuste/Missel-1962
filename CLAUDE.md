# CLAUDE.md — Missale Fidelium (missel de 1962)

## Règle de travail (à respecter à chaque fois)

- **Ne jamais faire `git push` sans l'accord explicite de Ludwig, demandé à chaque fois.** Il teste d'abord sur son téléphone. Faire le commit en local, donner le moyen de tester (lien de l'artifact claude.ai, voir plus bas), puis demander « Je pousse sur GitHub ? » et attendre le oui.
- Répondre en français, simplement.
- **But : publier l’app sur l’App Store et le Play Store, peut-être payante.** Avant d’utiliser **toute ressource extérieure** (texte, traduction, partition, MIDI, police, bibliothèque JS, outil), **vérifier sa licence** et qu’elle permet un usage **commercial** et la redistribution dans une app ; l’ajouter à `NOTICE.md` (source, auteur, licence) et dire à Ludwig ce qui a été vérifié. Refuser ou demander avant : licences « NC » (non commercial), « ND », textes ou harmonisations du XXe siècle dont les auteurs sont morts après 1955 (droit d’auteur français : 70 ans après la mort), partitions trouvées sur des sites de paroisses sans licence claire.
- **Mettre à jour ce fichier dans le même commit que chaque changement** (ce qui est fini, ce qui reste à faire, bugs connus, décisions).
- **Captures d'écran à chaque opération** (demande de Ludwig) : après chaque changement de l'app, prendre des captures (clair et sombre si styles) et les lui envoyer avant « Je pousse ? ». Marche à suivre : skill `.claude/skills/captures-ecran/SKILL.md`.
- **Tout ce qui est utilisé doit être libre de droits pour une app vendue, sans demander de licence ni d'autorisation** (skill `.claude/skills/licences-libres/SKILL.md`). **Jamais de FSSPX** (lieux, carte, textes).

## But de l'application

Missel de la messe traditionnelle selon le **missel romain de 1962** (rubriques de 1960) :

- à l'ouverture, la messe du jour, puis les messes à venir (onglet « À venir ») ;
- texte complet en latin + traduction : fr, en, it, es, pt, pl, nl. La langue du téléphone est choisie automatiquement, et on peut la changer dans les réglages ;
- partitions grégoriennes de tout le propre et de tout l'ordinaire : Asperges/Vidi aquam, Kyrie, Gloria, Credo, dialogue de la préface, Sanctus, Agnus, Ite/Deo gratias ;
- bouton « Jouer la partition » : audio avec la note en cours surlignée ;
- export PDF de la messe entière (choix Télécharger / Partager / Imprimer) ;
- couleur d'accent = couleur liturgique du jour ;
- thème Auto/Clair/Sombre ;
- gestes du fidèle (signes de croix…) en 7 langues ;
- fonctionne entièrement hors ligne (PWA), avec une mise en page tablette, une détection des téléphones pliants et une page montre.

En ligne : GitHub Pages du dépôt `GwidullLeJuste/Missel-1962` (branche `main`, racine).

## Stack technique

- **Pas de framework, pas de bundler, pas de npm.** HTML + CSS + JavaScript « vanilla » dans des IIFE.
- **Exsurge** (`exsurge.min.js`) : dessine les partitions GABC en SVG.
- **pdfmake** (`pdf/pdfmake.min.js`, octets non ASCII échappés) + police EB Garamond TTF (`pdf/`).
- **Polices** locales en woff2 (`fonts/`) : EB Garamond, Alegreya Sans SC. Aucun appel à Google.
- **Service worker** (`sw.js`, généré depuis `tools/sw.template.js`).
- **Python 3** pour les outils de génération des données et de la version autonome.

## Architecture et dossiers

| Chemin | Rôle |
|---|---|
| `src-page.html` | **Source de la page** (même fichier que la page artifact claude.ai). C'est ici qu'on modifie le HTML/CSS. |
| `index.html` | **Généré** par `tools/build_standalone.py` à partir de `src-page.html`. Ne pas éditer à la main. |
| `sw.js` | **Généré** (versions et liste des fichiers en cache calculées par hachage). Ne pas éditer à la main. |
| `app.js` | Toute l'application : état `S`, fusion latin/traduction (`mass()`), mise en forme (`fmt`), construction de la messe (`buildMass` : Gloria, Credo, préface), vues Propre / Messe entière / À venir, partitions (`renderScore`, `paintSvg`), lecteur audio (`Player`), export PDF (`exportPDF`, `pdfAction`), en-tête qui se cache (`Head`), menu déroulant des parties + recherche, détection des pliants, thème, langue. |
| `calendar.js` | `Calendar1962` : Pâques, semaines, fêtes fixes, transferts, préséance de 1960. `computeDay(date)` → `{winner, commemorations, classe, color, title, season, …}`. |
| `data/` | Données générées (environ 25 Mo). `calendar.json` ; `chants.json` (association messe → chants, ordinaire, `extra`) ; `g_*.json` (GABC des partitions) ; `m_*.json` (textes latins par saison/sanctoral) ; `v_<langue>_*.json` (traductions) ; `t_<langue>.json` (titres des messes) ; `o_<langue>.json` (ordinaire). |
| `montre.html` | Page montre (petits écrans ronds, fond noir). |
| `confidentialite.html` | Politique de confidentialité (pour les stores). |
| `manifest.webmanifest`, `icons/` | PWA installable. |
| `fonts/`, `pdf/` | Polices et moteur PDF locaux (hors ligne). |
| `tools/` | `poly.py` + `mutopia/` (partitions à plusieurs voix) ; `chants_lib.py` + `library_chants.py` + `library_cantiques.py` (page Chants) ; `prieres.py` + `library_prayers.py` (page Prières) ; `build_standalone.py` (page autonome + sw.js) ; `sw.template.js` ; `doparse.py` (lecteur des fichiers Divinum Officium, rubriques 1960) ; `build.py` (génère `data/` depuis Divinum Officium) ; `chants.py` (génère les partitions depuis jgabc). |
| `.well-known/` | Futur `assetlinks.json` pour le Play Store. |

Dossier de développement dans la session Claude : `/home/user/missel` (page artifact `index.html` + `app.js` + `data/`). On le recopie dans ce dépôt (`app.js`, `index.html` → `src-page.html`) avant de reconstruire.

## Conventions de code

- JavaScript vanilla, `const`/`let`, fonctions courtes, sélecteur `$()`. Le texte de l'interface est en français ; les titres de sections sont traduits par le dictionnaire `H` / `T()`.
- **Couleur liturgique blanche affichée en crème** (choix de Ludwig : les chasubles « blanches » sont en pratique ivoire/crème) : `--lit-blanc` #efe4c8 en clair, #eadfc2 en sombre, pour la bande du jour, les pastilles et le calendrier (liseré brun léger pour qu’elle se voie). La puce garde le nom liturgique « Blanc ». Les boutons et titres d’un jour blanc prennent `--acc-blanc` (brun crème foncé #7a6a4a en clair, crème en sombre), car du crème sur fond clair serait illisible. PDF : brun foncé #5e5137.
- **Doré (`or`) pour les fêtes blanches de Ire classe** (choix de Ludwig ; le missel de 1962 ne prescrit pas le doré, il le permet à la place du blanc) : `goldIf()` dans `calendar.js`. **Restent en blanc : Noël, l'octave de Noël (1er janvier), l'Épiphanie et le Jeudi saint.** Jetons `--lit-or`, `--acc-or`, `--soft-or` ; puce « Doré ». `verif_calendrier.py` et `do_colors.py` acceptent « or » là où Divinum Officium met le blanc. Couleurs de base (le doré compté comme blanc) comparées à Divinum Officium avec `tools/verif/do_colors.py` (0 écart sur 364 jours) et revues jour par jour pour 2026-27 (martyrs et apôtres rouges sauf Conversion de saint Paul et Chaire de saint Pierre ; Saints Innocents rouges ; vigiles violettes sauf Ascension blanc et Pentecôte rouge ; Rogations violettes ; Croix et Précieux Sang rouges ; Sept Douleurs blanc ; Jeudi saint blanc ; Vendredi saint et Défunts noirs).
- **Indulgences plénières liées à la messe** (`indulgence(day)` / `indulgenceHTML()` dans `app.js`, source : Enchiridion Indulgentiarum 1999, reformulé) : encadré repliable « Indulgence plénière aujourd’hui » sous l'en-tête du jour (acte à faire + conditions habituelles + « une seule par jour ») ; point doré `.cal-d.ind` dans le calendrier avec légende `.cal-leg`, puce dans la fiche du jour choisi. Jours : Jeudi saint (Tantum ergo au reposoir, conc. 7), Vendredi saint (adoration de la Croix, conc. 13), Samedi saint (promesses du baptême à la Vigile, conc. 28), Pentecôte et 1er janvier (Veni Creator, conc. 26), 31 décembre (Te Deum), Fête-Dieu (procession, conc. 7), Sacré-Cœur (acte de réparation public, conc. 3), Christ-Roi (consécration publique, conc. 2), vendredis de Carême dès le vendredi des Cendres, sauf Vendredi saint (En ego après la communion, conc. 8). **Hors messe, ajoutées avec l'accord de Ludwig** (toute nouvelle indulgence hors messe : lui demander d'abord) : Noël et Pâques (Urbi et Orbi, conc. 4), Quasimodo (Divine Miséricorde, décret de 2002), 18–25 janvier (semaine de l'unité, conc. 11), 22 février et 9 novembre (visite de la cathédrale, conc. 33), 29 juin (objet béni par le Pape ou un évêque + Credo, conc. 14 ; ou cathédrale/basilique mineure), 2 août (Portioncule : église paroissiale), 1er–8 novembre (cimetière, conc. 29, pour les âmes du purgatoire seulement) et 2 novembre (visite d'église + Notre Père et Credo). Journées mondiales (conc. 5, `journeeMondiale()`, dates du calendrier actuel de l'Église) : paix 1er janvier, malade 11 février, vocations (4e dimanche de Pâques = Pâques + 21 j), grands-parents (4e dimanche de juillet), migrants (dernier dimanche de septembre), missions (avant-dernier dimanche d'octobre), pauvres et jeunesse (2 et 1 dimanches avant l'Avent). Semaine de l'unité : précisé qu'on la gagne une fois, à la clôture ; 2 novembre : l'évêque peut déplacer la visite d'église. `indulgence()` renvoie une liste ; plusieurs actes → « au choix ».
- **Titres en français** : `vTitle(day, m)` / `dayTitle(r)`. Titres absents de Divinum Officium complétés par `TITLE_FR` (Christ-Roi `Sancti/10-DUr`, Sts Philippe et Jacques, Sts Innocents, Ste Lucie, Sainte Vierge le samedi `C10b/C10c/C10Pasc`, 2–5 janvier). **Derniers dimanches après la Pentecôte** (`sundayAfterPentecost()`) : vrai numéro compté depuis la Pentecôte, comme les programmes de l'ICRSP (ex. 2026 : « 24e dimanche après la Pentecôte (messe du 5e dimanche après l’Épiphanie) », « 26e et dernier dimanche après la Pentecôte »). Comparé aux programmes de la semaine de l'ICRSP Nice (sept.–déc. 2026) : le reste concorde ; seules différences voulues : fêtes propres au diocèse de Nice et à l'ICRSP, solennités extérieures et messes votives choisies par les chanoines.
- **Barre du haut** (choix de Ludwig) : titre, puis 3 boutons ronds sur toutes les pages : **Trouver une messe** (`#findBtn`, ouvre la fenêtre de recherche `openFinder()` : « Autour de moi » ou une ville, puis l'annuaire dans la même fenêtre), **Calendrier** (`#calBtn`), **Réglages** (`#gear`). Dessous, la rangée `.vrow` : Propre / Messe entière + **Partitions / Texte seul** (`.modebar`, déplacée dans la bulle du haut ; en Messe, icônes seules ♪ et ≡ ; en Chants, avec les mots, quand un chant est ouvert ; cachée dans Prières). La carte « Trouver une messe » n'est plus dans le calendrier.
- **Bouton Calendrier** (ancien onglet « À venir », `data-view="avenir"`) : **icône dans la barre du haut, à côté des Réglages, sur toutes les pages** (`#calBtn`, Messe, Chants, Prières) ; depuis Chants ou Prières il ramène à la section Messe, vue Calendrier. Il n'y a plus d'onglet Calendrier dans la barre Propre / Messe entière (2 onglets). Bouton coloré (`aria-pressed`) quand le calendrier est affiché. **Plus de barre de date nulle part** (‹ date › Auj. cachés dans toute la section Messe, pour la place sur téléphone) : la barre du haut montre « Messe » ou « Calendrier » + Réglages. **On change de jour par le Calendrier** : toucher un jour change la date de toute l'app (Propre et Messe entière suivent, l'adresse `#AAAA-MM-JJ` aussi). En haut du Calendrier, une seule carte (`.today-card`) avec **tout le détail du jour choisi** (demande de Ludwig) : « Aujourd'hui » ou « Jour choisi », la date en grand, la fête, le titre latin, les puces (couleur, classe, indulgence), « Voir la messe » (ou « Voir la messe du jour ») et, si ce n'est pas aujourd'hui, « Retour à aujourd'hui ». L'ancienne case sous la grille (`.cal-sel`) a été retirée. **Attention** : dans `showView()`, ne rien insérer entre `if (v === 'avenir')` et les `else if` qui suivent (bug du 1er décembre 2026 : plus aucun texte dans Propre).
- **Couleur de la page dans le Calendrier** (demande de Ludwig) : quand on choisit un jour dans le calendrier, toute la page (bandeau, boutons, lueurs du fond) prend la couleur liturgique de ce jour (`setLit()` appelée par `showView()`) ; en revenant sur Propre ou Messe entière, elle reprend la couleur de la messe affichée.
- **« Trouver une messe »** (vue Calendrier, sous le calendrier, `findMassHTML()`) : bouton « Autour de moi » (géolocalisation demandée seulement au clic) et champ ville/code postal/église ; **la fenêtre de l'app sert à la recherche (filtres, autour de moi, ville) ; les résultats de l'annuaire s'ouvrent dans le navigateur (Safari)** : affiché dans l'app (iframe), leur site ne montrait pas les résultats sur iPhone (constaté par Ludwig le 1er décembre 2026). Position : on attend la position puis on affiche un vrai lien « Voir les messes autour de moi » (sur iPhone, une page ouverte après l'attente est bloquée) ; ville : ouverture directe. `openWebView()` existe encore mais n'est plus utilisé pour l'annuaire. Lien simple « Ouvrir le site de l'annuaire » (page d'accueil, dans le navigateur). **« Mes lieux de messe »** (sous la recherche, même fenêtre, `lieuxHTML()`, fenêtre `#lieuDlg`) : l'utilisateur enregistre ses églises (nom, institut ICRSP / FSSP / IBP / Diocèse / Autre, adresse, horaires) ; liste triée par nom, filtre par institut, boutons Plans, Google Maps, Waze (liens d'itinéraire par l'adresse), Modifier / Supprimer ; stocké seulement sur le téléphone (`missel-lieux`, filtre `missel-lieux-f`). **Abandonné (choix de Ludwig, après recherche)** : liste automatique des messes ICRSP / FSSP / IBP directement dans l'app (adresses, horaires, tri par lieu et par institut) — **impossible sans autorisation écrite** (FSSP : tous droits réservés, reproduction commerciale interdite ; ICRSP : aucune licence ; IBP : site fermé aux robots ; droit des bases de données) ; proposition : demander l'autorisation (à l'annuaire Latin Mass Directory, qui couvre les trois, ou aux instituts). Adresses : ville → `?church_search=…&radius=20mi&view=list` ; position → `?country=xx&lat=…&lng=…&area=Autour de moi&radius=20mi&view=list`. **Le pays est obligatoire** pour la recherche par position (sans lui : page d'accueil — bug signalé par Ludwig) : deviné sans internet par `guessCountry()` (fuseau horaire du téléphone, puis langue ; Royaume-Uni = `uk`). `view=list` : liste fabriquée par leur serveur, fiable dans la fenêtre de l'app. **Filtres** (demande de Ludwig) : Institut = Tous / ICRSP / FSSP / IBP (un seul à la fois, paramètre `communities` = `institutum-christi-regis-summi-sacerdotis`, `fraternity-of-saint-peter`, `institutum-a-bono-pastore` ; rayon porté à 50 miles) et Affichage = Liste / Carte (Carte = leur carte, sans `view=list`, dépend de leurs scripts) ; choix gardés (`missel-fm-com`, `missel-fm-view`). **Pas de données des sites ICRSP / FSSP / IBP dans l'app** : FSSP « tous droits réservés, reproduction commerciale interdite », ICRSP sans licence, IBP bloque les robots ; leurs messes sont déjà dans l'annuaire. Pas de carte maison avec nos propres repères (il faudrait leurs données). La recherche par ville de l'annuaire compare des noms (pas de géocodage) : avec un filtre, elle peut ramener des lieux lointains au nom proche ; la recherche par position est la plus fiable. Vérifié par curl le 1er décembre 2026 (Nice → Saint-Suaire, Miséricorde de Cannes, Sospel, Cap-d'Ail). **Aucune donnée de l'annuaire dans l'app** : leurs conditions l'interdisent (voir NOTICE.md). L'annuaire n'inclut pas la Fraternité Saint-Pie-X, et **il ne faut jamais l'ajouter** (choix de Ludwig). Un simple lien ne copie rien : aucune licence n'est nécessaire pour l'usage commercial. Leur pare-feu bloque les navigateurs automatiques depuis les serveurs : ne pas tester leurs pages avec Playwright. Mentions légales et `confidentialite.html` expliquent l'envoi de la position.
- **Fond vitrail en ogive** (choix de Ludwig, modèle « A » : grande ogive avec croix dorée) : `icons/vitrail.svg`, dessiné par `tools/vitrail.py` (original, libre de droits), mis en cache par le service worker. Style verre : sous les lueurs de couleur liturgique, plus visible en haut et effacé vers le bas (`--vit-a` / `--vit-b`). Style Classique : plus léger, sur `html`. **L'image choisie par l'utilisateur (« Fond d'écran ») remplace le vitrail** (`body.has-wp`).
- **Logo** (choix de Ludwig : proposition « D », missel ouvert avec croix rouge et signet doré sur fond crème) : `icons/logo.svg` (carré plein cadre, le téléphone arrondit les coins ; version arrondie dans `tools/logo-D-arrondi.svg`). PNG : `icon-192`, `icon-512`, `apple-touch-icon` (180), `favicon-64`, `maskable-512` (dessin réduit à 76 % pour la zone sûre Android), `appstore-1024` (pour l'App Store, sans transparence). Le numéro de version (`sw.js`) inclut maintenant aussi les icônes. Sur iPhone, l'icône de l'écran d'accueil ne change qu'en remettant l'app sur l'écran d'accueil.
- **Nom de l'app** : **« Missale Fidelium »** (adopté le 1er décembre 2026). Vérifié le 1er décembre 2026 : aucune marque à l'EUIPO (« Missale Fidelium », « Missale », « Fidelium », « Ordo Fidelium », « Ad Altare Dei », « Liber Missae » : 0 ; « Sursum Corda » : 1), aucune app de ce nom sur les stores. INPI, WIPO et USPTO bloquent les robots : à vérifier par Ludwig. « Introibo » est déjà le nom d'une app (Introibo: TLM App).
- **Boutons « En ce moment »** (Chants et Prières, `.libnow button`, ex. « Les mystères joyeux ») : texte dans la couleur normale (`--ink`) sur fond de carte (`--sheet`), avec seulement un petit point de la couleur liturgique devant (demande de Ludwig : le texte sur fond liturgique était peu lisible). Dans les pages Prières et Chants (`.prayer`, `.cantique`, `.chantlib`), les indications (`.rub`) et sous-titres (`.sub`, ex. « Premier mystère ») sont aussi dans la couleur normale (`--ink`) ; seule la messe garde ses rubriques rouges. L'étiquette « En ce moment » (`.nowtag`, dans un chant ou une prière ouverts et dans les listes) suit le même style : texte normal, fond de carte, petit point de couleur liturgique.
- **Ordre des rubriques de Prières** (choix de Ludwig) : Avant la communion, Après la communion, puis le reste (Le chapelet, Prières de chaque jour, À la Vierge et aux saints) — fixé dans `tools/prieres.py`.
- **Anima Christi** ajouté aux Chants (Au Saint-Sacrement, après l'Adoro te), partition GregoBase 3022 (mode VIII), traductions fr/en ; `tools/chants_lib.py` relancé avec les fichiers GABC de jgabc (seul le n° 3022 a été ajouté, rien d'autre n'a changé).
- **Réglages : « Signaler un bug » et « Proposer une idée »** (demande de Ludwig) : même fenêtre `#bugDlg`, mode choisi par `openFeedback('bug' | 'idee')` ; une idée n'envoie que la version de l'app, un bug les infos techniques. Envoi par la messagerie à `EDITEUR.email` (pas encore renseigné) ou, à défaut, sur la page GitHub du projet (compte GitHub nécessaire). **« Prouvençau e catouli »** (« Nosto fe », chant du pèlerinage) ajouté aux Chants (À la Vierge Marie) avec **les paroles seules** (provençal + traduction française, champ `lang: 'oc'`, source affichée) ; **Ludwig fournira la partition plus tard**. Les chants sans partition cachent la rangée Partitions / Texte seul (`body.no-score`).
- **Écran « Mise à jour installée »** (choix de Ludwig, à la place de la petite bulle) : après le rechargement automatique d'une nouvelle version, `window.showUpdateDone()` (`app.js`, appelée par le script de `build_standalone.py`) affiche un fond flou et assombri (`.upd-scrim`) et une fenêtre au centre (`.upd-card`) : coche, « Mise à jour installée », « Missale Fidelium a été mis à jour avec succès. », **bouton « Continuer » obligatoire** pour fermer (Entrée ou Échap aussi). Apparition en fondu. En style Classique (plat, choix de Ludwig) : **fond transparent** (ni voile ni flou), fenêtre unie avec fin contour de la couleur liturgique, coins peu arrondis, sans ombre, coche dans un cercle tracé.
- **Interrupteurs en verre** (style verre, `body:not(.classic)`) : `.prtoggle i` (Traduction latine/française) et la case « Rubriques détaillées » des réglages (`.sheet-in label.ck input`, transformée en interrupteur) : rail translucide flouté (gris éteint, couleur liturgique transparente allumé), pastille de verre clair plus large que haute ; à l'appui elle s'étire et devient une lentille transparente, puis glisse avec rebond. La fenêtre « Mise à jour installée » est en **vrai verre** (choix de Ludwig) : écran derrière net et juste un peu assombri, fenêtre transparente qui floute seulement ce qui est derrière elle, bord clair, reflet en haut à gauche, coche dans une pastille de verre, bouton « Continuer » en verre teinté de la couleur liturgique. **Attention** : le voile (`.upd-scrim`) ne doit avoir ni `backdrop-filter` ni animation d'opacité, sinon le flou de la fenêtre ne marche plus (le voile devient la « racine » du flou) ; il s'anime par sa couleur de fond (`scrimIn`). **Vérification du style verre partout** (capturée écran par écran) : sont aussi en verre les puces du jour (`.chips .chip`), les choix de messe (`.variants .btn`), le bouton PDF, l'encadré d'indulgence, les bulles et étiquettes « En ce moment », les menus déroulants, les boutons segmentés et « Choisir une image » des réglages, les liens du sommaire du guide. Restent pleins exprès : les boutons d'action principaux (couleur liturgique) et le fond des partitions (lisibilité). En « Classique » : rien ne change.
- Couleurs uniquement par des variables CSS sur `:root` : `--acc`, `--acc-soft`, `--lit-<couleur>`, `--ink`, `--paper`, `--sheet`, `--line`. Elles sont redéfinies pour le mode sombre (`prefers-color-scheme` + `[data-theme]`).
- Interface mobile d'abord : marge latérale de 16 px, pas de défilement horizontal, `font-size` ≥ 16 px sur les champs (sinon iOS zoome).
- Rubriques affichées dans la langue du lecteur, jamais en latin seul. Écrire « Credo », jamais « Profession de foi ».
- Toute ressource doit être locale (hors ligne). Les scripts sont versionnés par `?v=hash` (fait par le build).
- Après un changement de la page ou d'`app.js` : **toujours relancer** `python3 tools/build_standalone.py src-page.html`. Le numéro de version (`sw.js`) se calcule sur `app.js`, `calendar.js`, `exsurge.min.js` **et toute la page, styles compris** : un simple changement de CSS met donc bien l'app à jour sur les téléphones.
- Messages de commit en français, décrivant le changement pour l'utilisateur.

## Commandes

```bash
# Reconstruire index.html + sw.js après une modification
python3 tools/build_standalone.py src-page.html

# Lancer en local
python3 -m http.server 8765        # puis http://localhost:8765/

# Vérifier la syntaxe JS
node -e "new Function(require('fs').readFileSync('app.js','utf8'))"

# Tester dans un vrai navigateur (Chromium + Playwright déjà installés dans la session cloud)
#   viewport téléphone 390×844, locale fr-FR ; vérifier qu'il n'y a pas d'erreur pageerror/console
#   et faire des captures (#ddBtn, #q, onglets, bouton PDF…).

# Vérifier le déploiement GitHub Pages après un push (seulement après accord)
gh api repos/GwidullLeJuste/Missel-1962/actions/runs --jq '.workflow_runs[0] | .head_sha[0:7]+" "+.status+" "+(.conclusion//"")'
```

**Tester sur le téléphone avant de pousser :** publier la page de `/home/user/missel` comme artifact claude.ai (même lien à chaque fois, fichier `app.js` joint), puis ouvrir ce lien sur le téléphone. Il n'y a pas de tests automatiques dans le dépôt.

Régénérer les données (`tools/build.py`, `tools/chants.py`) demande les sources Divinum Officium et jgabc téléchargées dans le scratchpad. Les chemins sont en dur en tête des scripts et sont à adapter.

## Décisions importantes (et pourquoi)

- **Nom de l’application : « Missale Fidelium »** (« le missel des fidèles », choisi par Ludwig le 1er décembre 2026 ; ancien nom « Missa est »). Il apparaît dans la page (`<title>`, `.brand`), le manifeste, `apple-mobile-web-app-title` (dans `tools/build_standalone.py`), `montre.html`, `confidentialite.html`, l’auteur des PDF et le README. Le dépôt GitHub garde son nom `Missel-1962`.

- **Sources libres** : textes de Divinum Officium (MIT), partitions jgabc (domaine public). Les textes sont analysés en Python (conditions, `@ref`, commun, prières `$`), car l'exécution de leur Perl n'était pas possible.
- **Calendrier 1962 maison** (`calendar.js`) : il est autonome et hors ligne, et il applique la préséance de 1960.
- **Préfaces : uniquement les 15 du missel de 1962** (liste `P1962` : Communis, Trinitate, Nat, Epi, Quad, Quad5, Pasch, Asc, Spiritu, Maria, Joseph, Apostolis, Defunctorum, Cord, Regis).
  - Les dimanches de l'Avent prennent la préface de la Trinité, et les féries la préface commune. **Il n'y a pas de préface de l'Avent en 1962 :** Ludwig l'a confirmé, ne pas la rajouter.
  - La Fête-Dieu prend la préface de Noël.
  - Les lignes « (rubrica …) » des données DO sont ignorées.
- **Audio** : les échantillons sont synthétisés en JS directement dans un Float32Array (triangle + sinus, réverbération), encodés en WAV et joués par un élément `<audio>`. C'est le seul moyen qui sonne sur iPhone en mode silencieux. `OfflineAudioContext` était trop lent (Credo ≈ 20 s).
- **Partitions en mode sombre** : `paintSvg` impose un `fill` explicite, et les partitions sont redessinées à chaque changement de thème.
- **PDF** :
  - couleurs foncées imprimables (`PDF_COL`), même en noir et blanc ;
  - accent = couleur liturgique, pas de rouge ;
  - deux colonnes séparées par un trait vertical ;
  - partitions converties en PNG avec la police `MisselPrint` intégrée, pour que les paroles tombent sous les bonnes notes ;
  - nom de fichier en ASCII ;
  - choix Télécharger / Partager / Imprimer, parce que sur Android le simple « télécharger » ouvrait le partage.
- **Mises à jour sur Android** :
  - scripts versionnés ;
  - `updateViaCache: 'none'`, et `reg.update()` au retour sur l'app ;
  - le service worker envoie `updated`, la page se recharge et affiche le toast « Mise à jour installée » ;
  - cache du code séparé du cache des données (25 Mo), pour ne pas tout retélécharger.
- **Arabe libanais retiré** (il buguait, à la demande de Ludwig).
- **Parties de la messe** : un menu déroulant (bouton + liste) remplace la bande horizontale. Il est caché sur tablette (≥ 1000 px), où le sommaire est dans la colonne de gauche.
- **Recherche** : elle ignore les accents et les majuscules (æ = ae, œ = oe) et surligne avec `<mark class="hit">` dans l'onglet ouvert. Elle ouvre les `<details>` qui contiennent un résultat.
- **Pliants** : `viewport.segments` / `devicePosture` ajoutent les classes `fold-book` (latin | traduction de part et d'autre de la charnière) et `fold-tabletop` (lecteur en bas).

## Ce qui est fini

- Calendrier 1962 complet. Messe du jour et messes à venir.
- Textes latin + 7 traductions. Titres des messes traduits. Rubriques et gestes traduits.
- Partitions de tout le propre et de l'ordinaire, avec lecture audio et surlignage des notes.
- Modes « Partitions » / « Texte seul ». Affichage Latin / Les deux / Traduction.
- Thème Auto/Clair/Sombre. Accent liturgique.
- Export PDF (télécharger / partager / imprimer).
- PWA hors ligne et mises à jour automatiques. Tablette, pliants, montre.
- Menu déroulant des parties + barre de recherche dans le texte.
- Croix latine (SVG) dans les encadrés « Fidèles ».
- Guide « Découvrir la messe tridentine » pour débutants : `<dialog id="guide">` dans la page, ouvert à la première visite (clé `missel-guide`), puis depuis les Réglages (`#guideOpen`). Il explique aussi que les ✠ du texte sont des gestes du prêtre seul. Texte en français uniquement.
- **Latin et traduction phrase par phrase** (`pair()` + `textUnits()`) : quand le latin et la traduction ont le même nombre de versets (lignes, ou lignes reliées par « ~ »), chaque verset latin est suivi de sa traduction (téléphone en portrait : plus petite, en gris, trait à gauche) ou aligné en face (tablette, paysage : une rangée par verset ; pliant en mode livre : de part et d’autre de la charnière). Sinon, bloc latin puis bloc traduction comme avant (≈ 60 % des passages sont phrase par phrase).
- **Pas d’harmonisation écrite par Claude** : Ludwig ne veut que des partitions à plusieurs voix existantes et libres (ex. *Ave de Lourdes* : la mélodie est libre, mais l’harmonisation d’A. Lesbordes et le texte de M. Le Bas ne le sont pas → pas de version à plusieurs voix ; à la place, **la mélodie seule**, relevée d’après le recueil du diocèse de Mende et gravée avec LilyPond : `tools/mutopia/lourdes/ave_lourdes.ly`, pièce `lourdes-melodie`, sans boutons de voix).
- **Style « verre » (glass UI)**, par défaut, avec un réglage **Style : Verre / Classique** (`setStyle()`, clé `missel-style`, classe `body.classic`) : fond fixe de lueurs douces dans la couleur liturgique (`body::after` — `body::before` est déjà pris par la bande de la zone sûre en haut), cartes translucides à bord lumineux, barres, menus, lecteur et fenêtres en verre dépoli (`backdrop-filter`) ; jetons `--glass*` pour le clair et le sombre ; repli opaque si le téléphone demande moins de transparence. Le flou n’est mis que sur les éléments flottants (pas sur les cartes) pour rester fluide.
- **Fond d’écran personnel** (style verre) : Réglages → « Fond d’écran » → choisir une image du téléphone (`#wpFile`), réduite à 1600 px en JPEG (≈ 100 Ko à 1,5 Mo) et gardée **seulement sur le téléphone** (localStorage, clé `missel-wallpaper`) ; affichée derrière le verre avec un voile clair ou sombre (`--wp`, `--wp-veil`, classe `body.has-wp`, cartes un peu plus opaques pour rester lisibles) ; bouton « Retirer ». Choisir une image repasse en style Verre.
- **Animations à la manière d’iOS** (CSS `--spring`, `--bounce`) : boutons qui s’enfoncent à l’appui ; **Réglages = page à part** (`<section id="settings" class="spage">`, `openSettings()` / `closeSettings()`) qui, **sur téléphone (≤ 760 px), descend depuis le haut de l’écran** (feuille aux coins arrondis en bas, poignée `.spage-grip` en bas, voile sombre `#setScrim` derrière) et **se ferme en la remontant vers le haut** par la poignée (au-delà de 22 % ou geste rapide, sinon ressort) — sens voulu par Ludwig, en touchant le voile, par « ‹ Retour » ou par le geste retour du téléphone (`history.pushState` + `popstate`) ; sur tablette et ordinateur, elle glisse depuis la droite ; **changement de section** Chants ↔ Messe ↔ Prières : le contenu glisse depuis la droite ou la gauche selon le sens (`animView(dir)`, `SECT_ORDER`) ; **glisser l’écran au doigt** vers la gauche ou la droite change aussi de section : la barre du haut, la carte du jour, « Partitions / Texte seul » et le contenu suivent le doigt : tout l’écran glisse (`slideEls()`), passent à la section voisine au-delà d’un quart d’écran ou d’un geste rapide, sinon reviennent avec un ressort ; à la sortie, la page **continue dans le sens du doigt** (`max(|dx| + 32, 55 % de l’écran)`, jamais de retour en arrière) et `reset()` remet la position **sans transition** avant de rendre celle du CSS (sinon la barre du haut, qui a `transition: transform`, revenait en glissant : à-coup signalé par Ludwig) ; résistance au bout (Chants à gauche, Prières à droite) ; les barres, champs, sliders, menus, fenêtres et la fenêtre de l'annuaire sont exclus (le calendrier ne l'est plus : on peut glisser dessus, toucher un jour marche toujours) ; **`html, body { overflow-x: clip }`** : sans ça, la page qui arrive en glissant dépassait à droite, le téléphone élargissait la page un instant et tout sautait (barre du bas, mise en page) — bug signalé par Ludwig ; `touch-action: pan-y pinch-zoom` garde le défilement vertical et le zoom ; menu des parties et fenêtres (guide, cantique) qui apparaissent avec un ressort ; contenu qui glisse légèrement à chaque changement de page (`animView()`) ; icône de l’onglet choisi qui rebondit. Dans Chants et Prières, catégories, titres, chips « En ce moment » et le texte ouvert apparaissent **tous ensemble, d’un seul bloc** en montant légèrement (`riseIn`, 0,22–0,3 s, sans décalage : voulu par Ludwig). Règle : **animations courtes** (≈ 0,2–0,3 s). Tout est coupé si le téléphone demande moins d’animations (`prefers-reduced-motion`).
- **Signaler un bug** (Réglages) : `<dialog id="bugDlg">`, message + infos techniques (`bugInfo()` : version `?v=`, section/date, langue, thème, style, écran, appareil) ; « Envoyer » ouvre un e-mail à `EDITEUR.email` s’il est rempli, sinon un ticket GitHub prérempli (`BUG_URL`, compte GitHub nécessaire) ; « Copier » met le rapport dans le presse-papiers.
- **Mentions légales** (Réglages) : `<dialog id="legal">`, texte généré par `legalHTML()` (éditeur, hébergement GitHub Pages + stores, données personnelles/RGPD, cookies, licences, responsabilité, droit français). **Les infos de l’éditeur sont vides** (`const EDITEUR` en tête d’`app.js` : nom, forme, adresse, immatriculation, directeur de la publication, e-mail) et s’affichent « [à compléter] » : **à remplir quand Ludwig donnera le nom de l’entreprise / association** (et l’e-mail de contact, qui sert aussi aux bugs). `confidentialite.html` (pour les stores) est aligné.
- **Navigation** :
  - barre du bas flottante (pilule) avec 3 sections (`S.sect`, `setSect()`, `body[data-sect]`) : à gauche **Chants**, au centre **Messe**, à droite **Prières** ;
  - elle se cache quand on fait défiler vers le bas et revient en remontant, avec l’en-tête (objet `Head`) ; elle reste au-dessus du lecteur audio grâce à `--pl-h` ;
  - en paysage, elle passe à la verticale sur le bord droit (le contenu garde une marge à droite) ;
  - barre du haut au même style (carte flottante arrondie, boutons en pilule) ; dans la section Messe, elle contient le choix Propre / Messe entière / À venir (`.vseg`) ; sur tablette, le sommaire latéral démarre sous elle (`--head-h`).
- **À venir = calendrier** (`upcomingHTML()`) : grille du mois (L→D, barre de la couleur liturgique sous chaque jour, dimanches et fêtes de Ire/IIe classe en gras, aujourd’hui entouré), flèches mois précédent/suivant (`data-calnav`), détail du jour touché (`data-cal`, `S.calSel`, `S.calMonth`) avec « Voir la messe », puis la liste des dimanches et fêtes de Ire classe du mois. Dans cette vue, le menu des parties, la recherche, la carte du jour et « Partitions / Texte seul » sont masqués (`body[data-view="avenir"]`). Ne pas utiliser la classe `.big` (déjà prise par le texte).
- **Le chapelet** (Prières, première catégorie ; `tools/library_chapelet.py`, ajouté devant `PRAYERS` dans `prieres.py`) : « Comment prier le chapelet » (explication pas à pas : croix → Credo, gros grain → Pater, 3 Ave, Gloria + prière de Fatima, 5 dizaines, Salve Regina + V/R + oraison du Rosaire), les mystères joyeux, douloureux et glorieux (15 mystères, usage traditionnel, fruit + référence biblique ; noms latins en traduction latine), la prière de Fatima « Ô mon Jésus » ; français et latin. Champ `days` → étiquette « En ce moment » sur les mystères du jour (lun./jeu. joyeux, mar./ven. douloureux, mer./sam./dim. glorieux). Pas de mystères lumineux (ajoutés en 2002, hors usage de 1962).
- **Chants et Prières se consultent sans faire défiler** (`showLib(kind)`, `libItems`, `S.libCat`, `S.libSel`) :
  - accueil : « En ce moment » (chants) puis quelques **catégories** (tuiles) ; dans une catégorie, la liste courte des titres ; un titre ouvre **un seul texte**, avec un bouton retour ;
  - la **recherche du haut** (« Rechercher un chant / une prière ») filtre les titres puis le texte ; le menu des parties est masqué dans ces deux sections ;
  - toucher à nouveau l’onglet du bas revient à l’accueil de la section ;
  - les interrupteurs « Traduction française » (chants) / « Traduction latine » (prières) sont sous le texte ouvert.
- **Prières** : `data/prieres.json` (24 prières), fabriqué par `tools/prieres.py` à partir de `tools/library_prayers.py` (Ave, Gloria, Credo et leurs traductions repris de Divinum Officium ; le Notre Père latin aussi, mais son texte français est celui donné par Ludwig, prioritaire sur Divinum Officium) ; affichage par `showPrieres()`.
  - Texte dans la langue de l’application : fr et en complets ; it/es/pt/pl/nl seulement pour signe de croix, Pater, Ave, Gloria, Credo, sinon repli sur l’anglais.
  - Interrupteur « Traduction latine » : latin en gris sous chaque prière (clé `missel-prla`).
- **Chants** : `data/chants_lib.json` (29 chants), fabriqué par `tools/chants_lib.py` à partir de `tools/library_chants.py` (chants latins grégoriens) et `tools/library_cantiques.py` (cantiques français) ; le script ajoute aussi les partitions dans `data/g_*.json` et leur entrée `meta` (type `lib`) dans `data/chants.json`. Affichage par `showChants()`.
  - Interrupteur « Traduction française » en haut de la page (clé `missel-chtr`, activé par défaut) : la traduction s’affiche en gris sous le texte latin de chaque chant.
  - Chants latins : partition + audio (respectent « Partitions / Texte seul »), texte latin + traduction **française seulement** (les traductions anglaises de `library_chants.py` ne sont pas utilisées). Groupes : antiennes à la Vierge (ton simple + ton solennel), à la Vierge, Saint-Sacrement, louange, temps liturgique.
  - Cantiques français : paroles seules (refrain + couplets numérotés), textes anciens du domaine public : Venez divin Messie, Les anges dans nos campagnes, Il est né le divin Enfant, Minuit chrétiens, Ave Maria de Lourdes, Je mets ma confiance.
  - **Mes cantiques** (en tête de la page) : cantiques ajoutés par l’utilisateur (titre, quand, refrain, couplets séparés par une ligne vide), gardés **seulement sur le téléphone** (localStorage, clé `missel-mescantiques`) : ajouter / modifier / supprimer (`openMc`, `mcDelete`, `<dialog id="mcDlg">`). Sert pour les cantiques encore protégés par le droit d’auteur (ex. *Chez nous soyez Reine*) qu’on ne peut pas publier dans l’app.
  - **Partitions à plusieurs voix** (`data/poly.json` + `data/poly_<clé>.svg`, champ `poly` des chants) : Tantum ergo de Haydn (S/A/T/B), Adeste fideles à 4 voix (nouveau chant, temps de Noël), Minuit chrétiens d’Adam (Chant / Piano). Boutons de voix (« Toutes » ou une voix en avant, les autres doucement), lecture par `Player.playPoly` / `renderPoly` (notes en secondes, même synthèse). Pas de surlignage des notes (image fixe).
    - Fabrication : sources Mutopia dans `tools/mutopia/<id>/` (`.mid` d’origine + `.conv.ly` = fichier passé par `convert-ly`, largeur fixe retirée, `\paper` 110 mm ajouté ; deux réparations pour LilyPond 2.24 : `\RemoveEmptyStaffContext` → `\Staff \RemoveEmptyStaves`, bloc Scheme inutilisé « Bogen » supprimé dans Minuit). Puis `lilypond -dno-point-and-click` → PDF → `pdftocairo -svg`, puis `python3 tools/poly.py <dossier> data` (lit les voix dans le MIDI ; aigus de Haydn −12 ; Adeste : accords séparés en deux voix par portée).
    - Ludwig a autorisé LilyPond (outil, non embarqué : la licence GPL ne s’applique pas aux partitions produites).
  - Badge « En ce moment » : `chantSeasons()` (antienne mariale du temps, Avent, Noël, Carême, Pâques, Pentecôte), d’après la date affichée.
  - `cleanGabc()` retire les rappels sans notes (« R/. Parce. », « Repetitur ») qui cassaient la gravure (transform NaN).

## Ce qui reste à faire

- Remplir `EDITEUR` (mentions légales + e-mail des rapports de bug) dès que Ludwig donne le nom et les coordonnées de l’éditeur.

- Publication sur les stores (voir README) :
  - Play Store : paquet PWABuilder, `assetlinks.json` (il faut un domaine personnalisé ou un dépôt `*.github.io`) et le test fermé de 14 jours ;
  - App Store : il faut un Mac + Xcode.
- Vraie application de montre (Apple Watch / Wear OS) : pour l'instant, il n'y a que `montre.html`.
- Rendre les chemins de `tools/build.py` / `chants.py` / `doparse.py` configurables (ils sont en dur, vers le scratchpad de la session).
- **Cantiques** : ajouter d’autres cantiques (Nous voulons Dieu, J’irai la voir un jour, Chez nous soyez Reine…) à partir des paroles fournies par Ludwig (photo d’un recueil) : leurs textes n’ont pas pu être vérifiés en ligne. Attention aux droits d’auteur pour les cantiques du XXe siècle.
- Traduire les prières en it/es/pt/pl/nl.
- Traduire le guide pour débutants dans les 6 autres langues (il est en français seulement).
- Éventuellement : enregistrements réels (les audios Una Voce n'ont pas été intégrés).

## Vérification du calendrier (Divinum Officium)

- `tools/verif/` : `node app_days.js > app_days.json` puis `python3 verif_calendrier.py`. Le script **lit** (sans rien exécuter de Divinum Officium) les tables `Tabulae/Kalendaria` (chaîne 1570 → 1888 → 1906 → 1939 → 1954 → 1955 → 1960), `Tabulae/Transfer` (lettre dominicale + date de Pâques, lignes « 1960 ») et la section `[Rank]` de chaque messe, puis contrôle jour par jour : fêtes fixes connues, transferts de l’année, présence du saint du calendrier (fête ou commémoraison) sauf devant un jour plus fort, dimanches (seul un I classe, ou une fête du Seigneur de II classe, les remplace ; un saint de III/IV classe y est omis), classe affichée, couleur des dimanches.
- **Résultat tables (30 nov. 2026)** : année 2026-2027 (29 nov. 2026 → 27 nov. 2027, 364 jours) : **0 écart**.
- **Comparaison avec le programme officiel** (`missa.pl` de Divinum Officium, « Rubrics 1960 - 1960 », lancé en local : Ludwig a autorisé `Bash(perl:*)`) : `python3 do_all.py . do_all.json` (Divinum Officium, ~1 min) ; `node app_mass.js app_mass.json` (l’app dans Chromium, serveur local sur 8765, ~6 min) ; `python3 compare.py .`. Compare jour par jour : même messe (introït), Gloria, Credo, préface (type), classe, nombre de commémoraisons.
  - Avant corrections : ~80 écarts. **Après : 5 écarts, tous voulus ou expliqués**, plus 27 jours où Divinum Officium met une préface absente des 15 préfaces du missel de 1962 (Avent, Fête-Dieu, saint Jean-Baptiste, Dédicace) — **refusées par Ludwig** : on garde Trinité / commune, Noël pour la Fête-Dieu.
  - Écarts restants : Noël (Divinum Officium montre la messe de minuit, l’app celle du jour) ; Jeudi saint (Divinum Officium montre la messe chrismale, l’app la messe du soir *in Cena Domini*) ; Samedi saint (texte intégral de la Vigile, pas de section préface) ; 22 févr. (la commémoraison de saint Paul est dans l’oraison même, pas dans la liste des commémoraisons du jour).
  - Corrections faites : règles « (rubrica 1960 …) » et « Prefatio1960= » appliquées, renvois « @… » suivis (`ruleOf`) ; Gloria / Credo / préface calculés comme `propers.pl` (Credo des fêtes de IIe classe et plus, des octaves ; règle du commun seulement pour « ex … » ; préface d’une commémoraison ; préface de l’Ascension après l’Ascension ; commun des papes → Apôtres) ; commun pris du **4e champ du rang** (comme `extract_common`) ; **communs du temps pascal** (« C2ap »… : 34 saints de mars à juin, variantes `<rel>P`) ; fériés : messe du commun « ex » puis du dimanche (Epi1 → Epi1-0a, Pent01 → Pent01-0a) ; 7-12 janv. après la Sainte Famille → messe du 1er dim. après l’Épiphanie ; commémoraisons (dimanche commémoré aux fêtes de Ire classe sauf fête du Seigneur, aucune à la Vigile de Noël ni de l’octave de Noël, une seule aux Quatre-Temps, deux aux fêtes de IIIe classe) ; Gloria le Jeudi saint et le Samedi saint ; oraisons de saint Pierre + commémoraison de saint Paul (25 janv., 22 févr., 30 juin).
- Chemins des sources Divinum Officium en dur (scratchpad) dans `verif_calendrier.py` et `doparse.py`.

## Licences (état vérifié)

| Ressource | Licence | Usage commercial |
|---|---|---|
| Divinum Officium (textes, calendrier, traductions) | MIT | oui, en gardant la notice |
| jgabc / GregoBase (GABC) | Unlicense (domaine public) | oui |
| Exsurge (gravure grégorienne, via jgabc) | MIT | oui |
| pdfmake | MIT | oui |
| EB Garamond, Alegreya Sans SC, Crimson Text | SIL OFL 1.1 | oui (pas de vente de la police seule) |
| Cantiques français de la page Chants | textes anciens, domaine public | oui |
| Traductions et prières rédigées pour l’app | créées pour le projet | oui |
| LilyPond (outil de gravure, **pas embarqué dans l’app**) | GPL-3 pour le programme ; polices Emmentaler en OFL 1.1 | oui : les partitions produites ne sont pas soumises à la GPL |
| Mutopia : Tantum ergo (Haydn, id 1322), Adeste fideles (id 367), Minuit chrétiens (Adam, id 640) | domaine public | oui — intégrées (partitions à plusieurs voix) |
| Mutopia : Tantum ergo (Schubert, id 1553) | domaine public | oui — non intégrée (partition avec orchestre, trop grande pour un téléphone) |
| Mutopia CC BY / CC BY-SA | attribution / partage à l’identique | CC BY oui avec crédit ; CC BY-SA à éviter dans l’app ; NC interdit |
| « Mes cantiques » (saisis par l’utilisateur, restent sur son téléphone) | usage privé | rien n’est publié |


- « Mes cantiques » est perdu si on efface les données du site / de l’app (pas de sauvegarde ni d’export pour l’instant).

- **Paroles des cantiques non vérifiées en ligne** : cpdl.org, hymnary.org et gallica.bnf.fr bloquent les robots (page de vérification), même autorisés dans l’environnement `missel-1962`. Elles sont écrites de mémoire, à relire avec un recueil.

- **Recherche en mode Partitions** : le latin chanté sous les notes fait partie du SVG et n'est pas trouvé. Les traductions le sont. En « Texte seul », tout est trouvé.
- L'audio est une synthèse (pas une voix), avec un tempo et un rythme simplifiés.
- Le mode pliant ne s'active que si le navigateur expose `viewport.segments` / `devicePosture` (Chrome Android). Ailleurs, la mise en page est normale.
- Le premier lancement doit se faire avec du réseau (environ 30 Mo mis en cache) avant de marcher hors ligne.
- `montre.html` affiche la date en français quelle que soit la langue choisie.
