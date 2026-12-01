# Missale Fidelium

La messe du jour selon le missel romain de 1962 (rubriques de 1960) : latin et traduction (français, anglais, italien, espagnol, portugais, polonais, néerlandais), partitions grégoriennes du propre et de l'ordinaire, lecture audio de chaque chant avec la note en cours surlignée, export PDF de la messe complète, et les messes des semaines à venir.

L'application fonctionne hors ligne une fois ouverte une première fois, et s'installe sur l'écran d'accueil d'un téléphone.

## Mettre l'application en ligne (GitHub Pages, gratuit)

1. Envoyez ce dossier dans un dépôt GitHub **public** (GitHub Pages est gratuit pour les dépôts publics).
2. Dans le dépôt : **Settings → Pages → Build and deployment → Source : Deploy from a branch**, branche `main`, dossier `/ (root)`.
3. Après une minute, l'application est en ligne à l'adresse `https://VOTRE-COMPTE.github.io/NOM-DU-DEPOT/`.

## L'installer sur un téléphone

- **iPhone** : ouvrir l'adresse dans Safari → bouton Partager → « Sur l'écran d'accueil ».
- **Android** : ouvrir l'adresse dans Chrome → menu ⋮ → « Installer l'application ».

Ouvrez-la une fois avec du réseau : textes, partitions et calendrier sont alors gardés dans le téléphone et tout marche sans réseau.

## Hors ligne

À la première ouverture (avec internet), l'application garde dans le téléphone tout ce qu'il lui faut : textes et traductions dans les 7 langues, partitions, calendrier, polices de caractères et export PDF (environ 30 Mo). Ensuite, plus besoin d'internet : changement de jour, de langue, lecture audio et PDF fonctionnent sans réseau.

## Tablette et montre

- **Tablette** : sur grand écran (iPad à l'horizontale, tablettes Android), le sommaire des parties de la messe est fixe à gauche, et le latin et la traduction sont côte à côte.
- **Téléphones pliants** : quand le navigateur signale un écran plié (Chrome sur Android), l'application s'adapte. En **mode livre** (Galaxy Fold à moitié ouvert), le latin est sur l'écran de gauche et la traduction sur celui de droite, de part et d'autre de la charnière. En **mode chevalet** (Galaxy Flip posé à moitié plié), le texte et la partition restent en haut et le lecteur audio occupe la moitié basse, avec de grands boutons.
- **Montre** : la page `montre.html` est faite pour les tout petits écrans (ronds compris) : messe du jour, couleur, classe, et les 7 jours suivants. Elle marche aussi hors ligne. Une vraie application de montre (Apple Watch, Wear OS) doit être programmée à part, dans Xcode ou Android Studio ; cette page peut lui servir de modèle.

## Publier sur le Play Store et l'App Store

La méthode la plus simple part de l'adresse GitHub Pages et de [PWABuilder](https://www.pwabuilder.com) (gratuit, Microsoft), qui fabrique les paquets pour les stores.

### Google Play (Android)

1. Compte développeur Google Play : 25 $ une seule fois.
2. Sur pwabuilder.com, entrez l'adresse de l'application → **Package for stores → Android**. Vous obtenez un fichier `.aab` signé, une clé de signature (à garder précieusement) et un fichier `assetlinks.json`.
3. Placez `assetlinks.json` dans le dossier `.well-known/` de ce dépôt (il doit être accessible à `…/.well-known/assetlinks.json` à la racine du domaine ; avec un domaine `github.io` de projet, utilisez un domaine personnalisé ou le dépôt `VOTRE-COMPTE.github.io`).
4. Dans la Play Console : créez l'application, envoyez le `.aab`, remplissez la fiche (description, captures, icône 512 px : `icons/icon-512.png`), la classification du contenu et l'adresse de la politique de confidentialité (`confidentialite.html`).
5. Pour un compte personnel récent, Google exige d'abord un **test fermé avec au moins 12 testeurs pendant 14 jours** avant la mise en production.

### App Store (iPhone, iPad)

1. Apple Developer Program : 99 $ par an.
2. Il faut un **Mac avec Xcode** (ou un service de compilation en ligne).
3. Sur pwabuilder.com → **Package for stores → iOS** : vous obtenez un projet Xcode. Ouvrez-le, signez-le avec votre compte développeur, envoyez-le dans App Store Connect, testez avec TestFlight, puis soumettez à la vérification.
4. Apple refuse parfois les applications qui ne sont « qu'un site web » (règle 4.2). Mettez en avant ce que l'application fait d'elle-même : fonctionnement hors ligne, lecture audio des chants, export PDF.

## Mettre à jour les données

Les textes viennent du dépôt Divinum Officium et les partitions du projet jgabc. Les scripts de génération (`build.py`, `chants.py`) produisent les fichiers de `data/`. Après une modification de la page, régénérez `index.html` et `sw.js` :

```
python3 tools/build_standalone.py src-page.html
```

Le numéro de version du service worker change alors, et les téléphones récupèrent la nouvelle version à la prochaine ouverture avec réseau.

## Crédits et licences

Voir `NOTICE.md`.
