# Crédits et licences

- **Textes du missel, calendrier, traductions** : projet [Divinum Officium](https://github.com/DivinumOfficium/divinum-officium), licence MIT.
  - Petit Office de la Sainte Vierge (`data/parvum.json`, `tools/parvum_build.py`) : latin et français produits par le programme de Divinum Officium (option « votive » C12), même licence MIT (vérifiée le 5 déc. 2026).
  - Vie du saint du jour (`data/saints/`, `tools/saints.py`) : leçons historiques du Bréviaire romain (latin et français) des fichiers `Sancti/` de Divinum Officium, même licence MIT.
  - Neuvaines : intentions du jour rédigées pour l'application ; prières reprises des prières de l'app.
  - Traductions françaises complétées le 5 déc. 2026 : quand un texte latin était déjà traduit dans une autre messe, sa traduction y est reprise (823 parties) ; Christ-Roi (`Sancti/10-DUr`) et saints Philippe et Jacques (`Sancti/05-11r`) repris des fichiers français `Sancti/10-DU` et `Sancti/05-01` de Divinum Officium (même licence MIT, vérifiée le 5 déc. 2026), avec quelques coquilles corrigées.
  - Puis 40 parties reprises d'autres fichiers français de Divinum Officium (même texte latin : oraisons de saint Pierre, commémoraisons de l'Épiphanie, Introït pascal des martyrs, etc.) ; les 21 dernières (oraison « Gregem tuum » des papes, Graduel pascal « Confitebuntur », Trait « Speciosus forma », secrète de saint Laurent, oraison de saint Bernard, oraison et secrète pour la propagation de la foi), absentes de Divinum Officium, ont été traduites du latin (domaine public) pour l'application.
- **Partitions grégoriennes (GABC)** : transcriptions de [GregoBase](https://gregobase.selapa.net) réunies par le projet [jgabc](https://github.com/bbloomf/jgabc) (domaine public / Unlicense). Les mélodies sont celles du Graduale Romanum et du Liber Usualis de 1961.
- **Anima Christi** (page Chants) : partition GregoBase n° 3022, transcrite par Andrew Hinkley d'après *Chants of the Church* (1956), mélodie traditionnelle en mode VIII ; reprise du projet jgabc, publié sous licence Unlicense (domaine public, usage commercial libre) — vérifié le 1er décembre 2026. Texte latin du Missel romain (domaine public) ; traduction française rédigée pour l'application.
- **Prouvençau e catouli** (« À Nosto Damo de Prouvènço », page Chants) : paroles provençales de Malachie Frizet (1875 ; mort en 1909, domaine public) ; traduction française rédigée pour l'application. Partition pas encore ajoutée (Ludwig la fournira ; vérifier alors que le compositeur est mort depuis plus de 70 ans).
- **Logo et icônes** (`icons/logo.svg` et PNG dérivés, dont `icons/appstore-1024.png` pour l'App Store) : dessin original (missel ouvert, croix rouge, signet doré) créé pour l'application ; libre de droits.
- **L’Imitation de Jésus-Christ** (`data/imitation.json`, `tools/imitation.py`) : traduction de Félicité de Lamennais (1824, mort en 1854), avec ses réflexions ; texte établi par M. Pagès, Bonne Presse, 1890 : domaine public. Transcription relue de [Wikisource](https://fr.wikisource.org/wiki/L%E2%80%99Imitation_de_J%C3%A9sus-Christ_(Lamennais)) (le texte ancien lui-même est libre ; seuls les titres ont été remis en minuscules et les renvois bibliques des notes placés entre parenthèses).
- **La Bible en un an** (`data/bible/`, `tools/bible.py`) : *La Sainte Bible*, traduction du chanoine Augustin Crampon († 1894), édition de 1923 révisée par des pères de la Compagnie de Jésus (Desclée) : domaine public. Transcription de [Wikisource](https://fr.wikisource.org/wiki/Bible_Crampon_1923). Plan de lecture sur 365 jours calculé pour l’application.
- **Sacrements et bénédictions** (`data/rituel.json`, `tools/rituel.py`) : formules latines du *Rituale Romanum* (édition de 1952, texte liturgique du domaine public) ; rubriques résumées, introductions et traduction française rédigées pour l’application.
- **Sauvegarde des données** : dans l’application installée, extensions Capacitor `@capacitor/filesystem` et `@capacitor/share` (licence MIT), à ajouter lors de l’emballage.
- **Gravure des partitions** : Exsurge (version du projet jgabc).
- **Export PDF** : [pdfmake](https://github.com/bpampuch/pdfmake), licence MIT.
- **Police EB Garamond** (PDF) : Georg Duffner et Octavio Pardo, SIL Open Font License 1.1.
- **Cantiques français** (page Chants) : textes anciens du domaine public (XVIIIe–XIXe siècle).
- **Traductions françaises des chants et des prières non tirées de Divinum Officium** : rédigées pour l'application.
- **Partitions à plusieurs voix** : [Mutopia Project](https://www.mutopiaproject.org), domaine public — Tantum ergo de F. J. Haydn (Mutopia-2008/02/19-1322, Giorgio Vicario), Adeste fideles (Mutopia-2014/08/05-367, Matt Corks), Minuit chrétiens d'A. Adam (Mutopia-2005/12/09-640, Gérard Grès). Gravées avec LilyPond (polices Emmentaler, SIL OFL 1.1).
- **Ave Maria de Lourdes** : mélodie populaire (domaine public), relevée d'après le recueil du diocèse de Mende, gravée avec LilyPond ; paroles « Les saints et les anges » (domaine public).
- **Venez, divin Messie** : mélodie, noël anonyme du XVIe siècle (« Laissez paître vos bêtes », domaine public) ; paroles de l'abbé Simon-Joseph Pellegrin (1663–1745, domaine public). Mélodie seule relevée d'après la ligne de soprano d'une partition paroissiale, gravée avec LilyPond (`tools/mutopia/venez/`) ; ni l'harmonisation ni la gravure de cette partition ne sont reprises. Sources : Wikipédia (« O Come, Divine Messiah »), Hymnary.org, Aleteia.
- **Indulgences plénières** (encadré de la messe du jour) : d'après l'*Enchiridion Indulgentiarum*, 4e éd. 1999 (Pénitencerie apostolique) — normes 18 à 20 et concessions 2, 3, 4, 5, 7, 8, 11, 13, 14, 26, 28, 29, 33 ; décret *Deus cuius misericordiae* du 29 juin 2002 (dimanche de la Miséricorde). Texte reformulé en français pour l'application, rien n'est recopié ; il s'agit de règles de l'Église (des faits), sans droit d'auteur à respecter.
- **Texture de parchemin des cartes** (`icons/chas/parchemin.svg` et `parchemin-gris.svg`) : dessin original (bruit SVG) fait pour l'application, aucune image extérieure ; libre de droits.
- **Fonds de cartes « chasuble »** (`icons/chas/*.svg`, une par couleur liturgique) : dessins originaux générés pour l'application (`tools/chasubles.py`), damas, colonne d'orfroi et croix tréflée ; aucune image extérieure ; libre de droits.
- **Vitrail en ogive du fond** (`icons/vitrail.svg`) : dessin original généré pour l'application (`tools/vitrail.py`), aucune image extérieure ; libre de droits.
- **Prières ajoutées** (onglet Prières : préparation à la messe, élévation, prières léonines, action de grâces, matin et soir, bénédicité, litanies de la Sainte Vierge et de saint Joseph, De profundis, prière à saint Joseph de Léon XIII, Ave maris stella, Veni Creator, consécration au Christ-Roi de Pie XI, etc.) : textes latins traditionnels du domaine public ; Te Deum repris de Divinum Officium (MIT) ; prière d'abandon du bienheureux Charles de Foucauld (mort en 1916, domaine public) ; prières de saints morts depuis plus de 70 ans (Thomas d'Aquin, Thérèse d'Avila, Thomas More, Louis-Marie Grignion de Montfort, John Henry Newman, Faustine Kowalska — morte en 1938) et prière « Faites de moi un instrument de votre paix » (anonyme, publiée en 1912 : domaine public) ; traductions françaises et prières sans source latine rédigées pour l'application.
- **Polices de l'interface** : EB Garamond, Alegreya Sans SC, Crimson Text (Google Fonts, SIL Open Font License).

La lecture audio est une synthèse note par note, produite par l'application à partir des partitions.

Avant une publication sur les stores, il est prudent de prévenir les responsables de GregoBase et de Divinum Officium.

## Changement d'icône (application native)
- `@capacitor-community/app-icon` — licence MIT (vérifiée sur le dépôt npm et le fichier LICENSE du projet GitHub capacitor-community/app-icon) : utilisation, modification et vente libres, en gardant la mention de licence. Utilisée seulement dans l'application emballée avec Capacitor.
- Les variantes d'icône (Classique, Sombre, Verre, Verre teinté) sont dessinées pour l'application (`tools/icones.py`), sans élément extérieur.

## Chants et prières ajoutés (décembre 2026, 2e série)
- **21 chants grégoriens** (Veni Emmanuel, Creator alme siderum, Jesu Redemptor, Audi benigne, Stabat Mater, Vexilla Regis, Crux fidelis, Gloria laus, Pange lingua, Lauda Sion, Sacris solemniis, Verbum supernum, O quam suavis, Ave Maria, O gloriosa virginum, Cor arca, Jesu dulcis memoria, Te Joseph, Dies iræ, In paradisum) : partitions GregoBase réunies par le projet jgabc (Unlicense, domaine public, usage commercial libre), d'après le Liber Usualis 1961, le Graduale Romanum 1961, Chants of the Church 1956 et Cantus selecti 1957. Texte latin tiré des partitions ; traductions françaises rédigées pour l'application.
- **Prières aux saints** (page Prières) : oraisons des fêtes, latin et français de Divinum Officium (licence MIT) ; prière « pour retrouver un objet perdu » rédigée pour l'application.
- **Les 150 psaumes** (page Prières) : latin (Vulgate) et français de Divinum Officium (licence MIT).
- **Litanies du Sacré-Cœur et du saint Nom de Jésus, Si quæris (saint Antoine), Crux sancta (saint Benoît), chemin de croix** : textes latins traditionnels (domaine public), traductions et méditations rédigées pour l'application. **Prière du curé d'Ars** (mort en 1859) et **consécration de sainte Marguerite-Marie** (morte en 1690) : textes français anciens, domaine public.
- Cantiques français avec partition : aucune partition libre trouvée en ligne (Mutopia n'en a pas) ; à relever d'après un recueil ancien du domaine public.

## Nom du pape
- Le nom du pape actuel est vérifié sur [Wikidata](https://www.wikidata.org) (données sous licence CC0, domaine public, usage commercial libre — vérifié le 2 décembre 2026).

- **Liturgie des heures** (page Prières, `data/office/`) : Bréviaire romain, rubriques de 1960, latin et français, produit avec le programme de [Divinum Officium](https://github.com/DivinumOfficium/divinum-officium) (licence MIT, vérifiée le 2 déc. 2026 : usage commercial et redistribution permis, à condition de garder la mention du copyright et de la licence). Le programme est lancé sur la machine de travail (`tools/office_build.py`) ; l'application ne contient que les textes produits.
- **Guide de la confession** (page Prières) : textes rédigés pour l'application ; formules de la confession et de l'absolution du Rituel romain, Veni Sancte Spiritus, acte de contrition traditionnel (latin et français du catéchisme) : domaine public.
- **Chemin de croix** : latin de la prière préparatoire et de la prière finale rédigé pour l'application (traduction de nos propres textes).
- **Chants ad libitum du Kyriale** (Kyrie I à XI dont Clemens Rector, Summe Deus, Kyrie altissime, Splendor aeterne, Firmator sancte, O Pater excelse, Kyrie Salve ; Gloria I à III ; Sanctus I à III ; Agnus I et II) : partitions GregoBase réunies par le projet jgabc (licence Unlicense : domaine public, usage commercial libre, vérifié le 5 déc. 2026), d'après le Graduale Romanum et le Liber Usualis de 1961.

## Angélus chanté (5 décembre 2026)
- Versets, répons et oraison « Gratiam tuam » : texte latin du Rituel / Bréviaire romain (domaine public), partitions recto tono écrites pour l'application (`tools/angelus_chant.py`, ids 90001 à 90004).
- Ave Maria (Liber Usualis 1961, p. 1861) et Regina cæli ton simple : transcriptions jgabc (Unlicense), déjà présentes dans l'application.

## Rubriques de la Semaine sainte en français
`data/t_rub_fr.json` : traduction française des rubriques latines (Ordo de la Semaine sainte, 1955-1962, texte latin dans le domaine public), faite pour Missale Fidelium. Aucune traduction protégée n'a été copiée.

## Programme de fabrication des voix (`tools/voix/`, pas dans l'application)
- Moteur de voix **Chatterbox** multilingue (Resemble AI), licence MIT, téléchargé à l'installation sur le PC qui fabrique les voix.
- Voix de référence `tools/voix/ref/basse.wav` (CML-TTS, enregistrement 4193_3103_000004-0001) et `chaude.wav` (1406_1028_000009-0003) : corpus [CML-TTS](https://huggingface.co/datasets/ylacombe/cml-tts), licence CC BY 4.0 (usage commercial permis en citant la source).
- Outils installés au besoin : uv (Astral, MIT/Apache 2.0), Python (PSF), PyTorch (BSD), lameenc (LGPL, utilisé tel quel).
- Lanceur `Fabriquer les voix.exe` : code écrit pour l'application (`lanceur.c`), icône de l'application.

- Sauvegarde automatique (`tools/cloud/`) : code écrit pour l'app ; utilise seulement les services du système (iCloud clé-valeur d'Apple, sauvegarde automatique d'Android) — aucune bibliothèque tierce, aucune licence à ajouter.

- *Introduction à la vie dévote*, saint François de Sales (texte de 1619), édition F. Boulenger, 1909 — domaine public ; transcription fr.wikisource.org (CC BY-SA pour la mise en forme Wikisource) ; notes, préface et lexique de l'éditeur retirés (`tools/livres.py`).
- *Le Combat spirituel*, Laurent Scupoli, traduction du P. Jean Brignon s.j. (Luxembourg, 1703), suivi de *De la paix de l’âme* — domaine public ; transcription fr.wikisource.org (CC BY-SA pour la mise en forme Wikisource) ; orthographe d’époque gardée, notes retirées (`tools/livres.py`).
- *Histoire d’une âme écrite par elle-même*, sainte Thérèse de l’Enfant-Jésus et de la Sainte Face, Carmel de Lisieux, édition de 1912 (récit, conseils et souvenirs, prières, lettres, poésies) — domaine public ; transcription fr.wikisource.org (CC BY-SA pour la mise en forme Wikisource) ; notes de l’éditeur retirées (`tools/livres.py th`).
- *Les Confessions*, saint Augustin, traduction des *Œuvres complètes de saint Augustin* publiées sous la direction de M. Poujoulat et de l’abbé Raulx (Bar-le-Duc, 1864) — domaine public ; transcription fr.wikisource.org (CC BY-SA pour la mise en forme Wikisource) ; notes de l’éditeur et numéros de page retirés (`tools/livres.py ag`).
- *L’Abandon à la Providence divine*, R. P. Jean-Pierre de Caussade, S. J. (mort en 1751), nouvelle édition du R. P. Henri Ramière, S. J. (mort en 1884), Paris, Périsse frères, 1874, tome I (traité et lettres) — domaine public ; texte tiré du scan d’archive.org (identifiant `labandonlaprovid0001caus`), lecture automatique corrigée par programme (`tools/livres_ocr.py ab`), à relire.
- *Traitté de l’Amour de Dieu*, saint François de Sales (texte de 1616), *Œuvres de saint François de Sales*, édition complète publiée par les Religieuses de la Visitation du premier monastère d’Annecy, tomes IV et V, 1894 — domaine public ; texte tiré des scans d’archive.org (`oeuvresdesaintfr04fran`, `oeuvresdesaintfr05fran`), lecture automatique corrigée par programme (`tools/livres_ocr.py td`), variantes, notes en marge et introductions de l’éditeur retirées ; à relire.
- *Catéchisme de Rome ou Abrégé de la doctrine chrétienne prescrit par S. S. le Pape Pie X aux diocèses de la province de Rome* (1905), Grand catéchisme, traduction française autorisée (anonyme), Langres, Martin-Berret, et Paris, P. Lethielleux, 1906 — domaine public (exemplaire de la Bibliothèque municipale de Lyon, Numelyo, marqué « Domaine public, Licence Ouverte ») ; texte tiré du scan d’archive.org (`catechisme-de-rome-de-st-pie-x-1905`), lecture automatique corrigée par programme (`tools/livres_ocr.py pc`), à relire. Les traductions françaises récentes de ce catéchisme sont protégées : ne pas les utiliser.
- Saint Thomas d’Aquin, *La Somme théologique*, traduction de l’abbé Claude-Joseph Drioux (1820-1898), Paris, Eugène Belin, 1851-1854, 8 tomes — domaine public ; texte tiré des scans d’archive.org (`lasommethologi01thom` à `lasommethologi08thom`, exemplaires PIMS, Université de Toronto), lecture automatique corrigée par programme (`tools/somme_ocr.py`), à relire. Pour chaque article, seuls le titre et la réponse (« Il faut répondre que… ») sont repris ; les objections, les réponses aux objections, les « conclusions » et les notes du traducteur sont laissées de côté ; quelques articles illisibles sur le scan manquent. Les traductions récentes de la Somme (Cerf, etc.) sont protégées : ne pas les utiliser.

- Prières, chants, bréviaire et lectures sur toute la hauteur de l’écran, style du bréviaire. Dans la Messe, « Trouver une messe » et l’agenda tout à gauche de la barre du haut.
- Sons de cloche des notifications (`sons/*.wav`) : synthétisés pour l’application (`tools/cloches.py`), aucun enregistrement extérieur.

## Les commandements (Catéchèse)
- Formules des commandements de Dieu et des préceptes de l'Église : Catéchisme de saint Pie X, traduction française de 1906 (déjà présent : data/livres/pc.json) — domaine public.
- Forme rimée (« Un seul Dieu tu adoreras… », « Les fêtes tu sanctifieras… ») : forme traditionnelle des anciens catéchismes diocésains français (XVIe–XIXe s.) — domaine public.
- Exode 20, 1-17 : Bible Crampon (1923), déjà présente (data/bible/01.json) — domaine public.
