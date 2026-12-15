# Vitraux et images avec Canva — marche à suivre (pour n'importe quel compte Claude)

But : remplacer les images dessinées de l'app (vitraux du chapelet et du chemin de croix,
puis fonds d'écran, fonds de cartes…) par de vrais vitraux médiévaux faits avec l'IA de Canva
(choix de Ludwig, 15 déc. 2026).

## 1. Ce qu'il faut connecter

- **Connecteur Canva** de claude.ai (Réglages › Connecteurs › Canva), relié au compte Canva de Ludwig.
  Un compte **gratuit** suffit : il a quelques crédits d'IA par mois (environ 8 images, puis
  « Not enough AI credits »). Canva Pro n'est utile que pour l'agrandissement (`upscale-image`), dont on n'a pas besoin.
- **GitHub** (dépôt GwidullLeJuste/Missel-1962) pour pousser.
- Skill du projet `.claude/skills/vitraux-canva` : la même méthode en résumé, chargée toute seule par Claude Code.
  Pour vérifier avant de pousser : skills du dépôt `.claude/skills/captures-ecran` et `.claude/skills/licences-libres`.

## 2. Outils Canva utilisés (dans l'ordre)

1. `generate-image` — `format: PORTRAIT_3_4`, texte = la consigne du § 4 avec la scène. Renvoie un `jobId`
   (pas de jobId = plus de crédits : s'arrêter, réessayer la semaine suivante).
2. `get-generate-image-job` — attendre « success » ; on obtient des numéros de média (`MA…`), 4 propositions.
   Les regarder (`get-assets` donne une vignette 150 × 200) et **garder la meilleure** (personnages reconnaissables,
   aucune inscription, **aucun drapeau**).
3. Téléchargement en grand **sans crédit d'IA** : le design Canva « Vitraux export » (id `DAHdxxjI7Nc`).
   S'il n'existe pas sur le compte : le créer avec `import-design-from-url`
   (url `https://gwidulllejuste.github.io/Missel-1962/confidentialite.html`) — `create-design` coûte des crédits.
   - `read-design` → ouvre une transaction ;
   - `edit-design-v2` : `add_page` (880 × 1168) puis `add_image` (numéro de média, plein cadre : 0, 0, 880, 1168), puis commit ;
   - `export-design` : JPG, page voulue → lien `export-download.canva.com` (1320 × 1752), valable quelques heures.
4. Mettre l'image dans l'app avec le script (§ 3). Les liens de `get-assets` (media.canva.com) sont trop petits
   et refusés si on change leur taille.

## 3. Mettre les images dans l'app (automatique)

```bash
python3 tools/vitraux_canva.py station-1 "https://export-download.canva.com/…" glorieux-1 ~/Bureau/resurrection.jpg
python3 tools/build_standalone.py src-page.html
```

Pour chaque image, le script télécharge (lien ou fichier), rogne en 3:4, réduit en 600 × 796, écrit
`icons/myst/<clé>.jpg` (JPEG 80), supprime l'ancien `<clé>.svg` et ajoute la clé à `MYST_JPG` en tête d'`app.js`.
Clés possibles : `joyeux-1…5`, `lumineux-1…5`, `douloureux-1…5`, `glorieux-1…5`, `station-1…14`.
Ensuite : nouvelle entrée `NEWS` (nouvel id), CLAUDE.md (ligne « Vitraux des mystères et des stations » : faits / restent),
captures, commit, PR, **fusion directe dans main** (Ludwig : « fusionne dès que tu as fini. Tout. »).
NOTICE.md a déjà l'entrée « images générées par l'IA de Canva ».

## 4. Style et consigne (prompt), format PORTRAIT_3_4

Remplacer `<SCÈNE>` par la scène en anglais (ex. « the Pentecost: the Virgin Mary and the twelve apostles with tongues of fire above their heads, a white dove above »).

> Authentic 13th-century Gothic stained glass window, Chartres cathedral style, pointed-arch lancet: <SCÈNE>.
> Large foreground figures filling the window, clearly recognizable. Faces painted in brown grisaille with detailed
> eyes, eyebrows, beards and expressions; robes with many deep painted folds; halos with painted patterns. Thick black
> lead lines outlining every small piece of deep ruby red, cobalt blue, emerald green, purple and golden yellow antique
> glass, light shining through. Decorative border of alternating red and blue glass with small white pearls. Dark
> background outside the arch. No text, no letters, no inscriptions. No flags, banners, pennants or standards of any
> kind; no national colors, no red cross on white, no heraldic fleur-de-lis, no coats of arms on shields. The risen
> Christ holds no banner (or only a plain golden cross).

Ludwig a refusé le style géométrique « trop minimaliste » : il veut des personnages au premier plan,
des visages peints, des plis de robes, un vrai vitrail d'époque.

## 5. Règle ferme : aucun drapeau

Aucun drapeau, étendard, fanion, couleurs nationales, croix rouge sur fond blanc, fleur de lys héraldique ni armoiries
(« Jésus parle à tout le monde, pas à certains pays »). **Regarder chaque image avant de l'ajouter.**
Exception validée : les lys de Marie (bordure de l'Annonciation) restent (« Tu laisses Marie »).

## 6. Ce qui reste à faire (dans l'ordre)

Faits (15 déc. 2026) : joyeux 1-4, douloureux 5, station 3.

1. **glorieux-1 Résurrection** (en priorité : l'ancienne avait un étendard comme le drapeau anglais) — le Christ sort du tombeau, sans étendard, gardes endormis sans armoiries.
2. Les 27 autres vitraux :
   - joyeux-5 Recouvrement de Jésus au Temple ;
   - douloureux-1 Agonie au jardin, -2 Flagellation, -3 Couronnement d'épines, -4 Portement de croix ;
   - glorieux-2 Ascension, -3 Pentecôte (Vierge et apôtres, langues de feu, colombe), -4 Assomption, -5 Couronnement de la Vierge ;
   - lumineux-1 Baptême au Jourdain, -2 Noces de Cana, -3 Annonce du Royaume (sermon sur la montagne), -4 Transfiguration, -5 Institution de l'Eucharistie (Cène) ;
   - stations 1 condamné (Pilate se lave les mains), 2 charge la croix, 4 rencontre sa Mère, 5 Simon de Cyrène,
     6 Véronique, 7 2e chute, 8 femmes de Jérusalem, 9 3e chute, 10 dépouillé de ses vêtements,
     11 cloué sur la croix, 12 meurt sur la croix (centurion, ciel sombre), 13 descente de croix, 14 mise au tombeau.
3. Puis, même style et même méthode : les fonds d'écran (`icons/vitrail.svg`, fonds débloqués par les couronnes),
   les vitraux décoratifs (vitrail du jour…), les fonds de cartes (`icons/chas/*.svg`, parchemins), les autres images décoratives.
   Pour ces images-là, il faudra brancher chaque fichier à la main (le script ne gère que `icons/myst/`).

## 7. Rythme

Une tâche planifiée vérifie les crédits Canva **une fois par semaine** (lundi 14 h 17, heure de Paris), fait les images
possibles dans l'ordre ci-dessus, les pousse et fusionne dans main, puis donne un compte rendu court à Ludwig.
