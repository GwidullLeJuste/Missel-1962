---
name: captures-ecran
description: À chaque modification de l'application Missale Fidelium (couleur, mise en page, texte, nouvelle fonction, correction), prendre des captures d'écran de ce qui a changé et les montrer à Ludwig avant de demander « Je pousse ? ».
---

# Captures d'écran à chaque opération sur l'application

Ludwig veut **voir** chaque changement. Après toute modification de l'app (`app.js`, `calendar.js`, `src-page.html`, styles, textes, données), et avant de demander « Je pousse ? » :

1. **Reconstruire** : `python3 tools/build_standalone.py src-page.html`.
2. **Lancer le serveur local** (en arrière-plan) depuis le dépôt : `python3 -m http.server 8765`.
3. **Prendre les captures avec Playwright** (déjà installé, `require('playwright')`) :
   - largeur téléphone : `viewport {width: 400, height: 860}`, `deviceScaleFactor: 2`, `locale: 'fr-FR'`, `serviceWorkers: 'block'` ;
   - **toujours le mode clair et le mode sombre** (`colorScheme: 'light'` / `'dark'`), et **le style Verre et le style Classique** (`localStorage.setItem('missel-style','classic')` puis recharger) : chaque nouvel élément doit être réussi dans ces 4 versions (règle de Ludwig) ;
   - aller au bon jour avec l'adresse `http://localhost:8765/#AAAA-MM-JJ` ;
   - fermer le guide d'accueil : `document.querySelectorAll('dialog[open]').forEach(d => d.close())` ;
   - onglets du bas : `.tabs button[data-sect="chants" | "messe" | "prieres"]` ; vues de la messe : `button[data-view="propre" | "messe" | "avenir"]` ; réglages : `#gear` ;
   - faire défiler l'élément au centre (`scrollIntoView({block: 'center'})`) pour qu'il ne soit pas caché par la barre du bas ;
   - montrer **avant / après** quand c'est utile, et chaque état d'un élément interactif (éteint, appui, allumé, ouvert…).
   - **formats d'écran** : par défaut, captures **courtes** de ce qui a changé sur quelques formats (téléphone portrait et paysage, plus un pliant ou une tablette si la mise en page change), en Verre sombre + Classique clair. L'outil complet, seulement si Ludwig le demande ou pour un gros changement de mise en page : `node tools/captures-formats.js http://localhost:8765/ <dossier scratchpad> <accueil|messe|prieres|chants>` puis `python3 tools/planche.py <dossier>` → une planche par version (téléphone portrait/paysage, tablette portrait/paysage, clapet fermé/mi-plié/ouvert, Fold petit écran/ouvert/livre/mi-plié, passeport petit écran/ouvert/livre/mi-plié) ; corriger tout ce qui casse sur un format avant de montrer ;
   - les bulles de la visite guidée sont fermées automatiquement par l'outil ; dans un script à soi, poser `missel-tour` et `missel-news` dans le localStorage ou appeler `window.tourAbort()`.
4. **Regarder soi-même** les captures (outil Read) pour vérifier que c'est correct.
5. **Envoyer les captures à Ludwig** avec `SendUserFile` (`display: 'render'`), avec une légende courte en français.
6. Publier la page de test (artifact) puis demander « Je pousse ? ».

Les captures se rangent dans le dossier scratchpad de la session, jamais dans le dépôt.

Quand Ludwig demande à voir une proposition **avant** de la faire, faire d'abord une maquette (style injecté dans la page locale) et envoyer les captures, sans rien enregistrer.
