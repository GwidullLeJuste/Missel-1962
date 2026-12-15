---
name: vitraux-canva
description: Fabriquer ou refaire avec l'IA de Canva les vitraux du chapelet et du chemin de croix (icons/myst) et les autres images de Missale Fidelium (fonds d'écran, fonds de cartes), puis les mettre dans l'app et fusionner dans main.
---

# Vitraux et images avec Canva

Marche à suivre complète : **`tools/VITRAUX-CANVA.md`** (à lire en entier avant de commencer).

## Avant de commencer (ne vient pas du dépôt)
- Le **connecteur Canva** doit être branché sur le compte Claude (claude.ai › Réglages › Connecteurs › Canva), relié au compte Canva de Ludwig. Sans lui, s'arrêter et demander de le brancher.
- Accès GitHub au dépôt GwidullLeJuste/Missel-1962.

## Étapes
1. Prendre la prochaine image de la liste du § 6 de `tools/VITRAUX-CANVA.md` (Résurrection `glorieux-1` d'abord).
2. `generate-image` (format PORTRAIT_3_4) avec la consigne exacte du § 4, scène en anglais. Pas de jobId = plus de crédits : arrêter, dire à Ludwig où on en est.
3. Regarder les propositions : garder celle où les personnages sont reconnaissables, sans texte, **sans aucun drapeau, étendard, armoirie ni fleur de lys héraldique** (lys de Marie permis).
4. Télécharger en grand par le design « Vitraux export » (`DAHdxxjI7Nc`) : `read-design`, `edit-design-v2` (add_page 880 × 1168 + add_image plein cadre, commit), `export-design` JPG.
5. `python3 tools/vitraux_canva.py <clé> <lien d'export> [<clé> <lien> …]` puis `python3 tools/build_standalone.py src-page.html`.
6. Nouvelle entrée `NEWS` (nouvel id), mettre à jour CLAUDE.md (« Vitraux des mystères et des stations » : faits / restent) et le § 6 de `tools/VITRAUX-CANVA.md`, captures (skill `captures-ecran`).
7. Commit en français, PR depuis une branche `claude/…`, **fusion directe dans main** (Ludwig : « fusionne dès que tu as fini. Tout. »).
8. Compte rendu très court à Ludwig, en français simple.
