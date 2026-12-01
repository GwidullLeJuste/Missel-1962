---
name: licences-libres
description: Avant d'utiliser quoi que ce soit d'extérieur dans l'application Missale Fidelium (texte, traduction, partition, image, police, bibliothèque, base de données, API, site web), vérifier que Ludwig peut l'utiliser librement dans une application vendue sur l'App Store et le Play Store, sans demander de licence ni d'autorisation.
---

# Tout doit être libre de droits pour une app commerciale

Ludwig veut pouvoir **vendre** l'application. Tout ce qui entre dans l'app doit être utilisable **librement, commercialement, sans demander de licence ni d'autorisation à personne**.

## Accepté sans rien demander
- Domaine public (auteurs morts depuis plus de 70 ans, textes liturgiques anciens, Écriture dans une traduction ancienne libre).
- Licences libres qui autorisent l'usage commercial et la redistribution : MIT, BSD, Apache 2.0, ISC, Unlicense, CC0, CC BY, CC BY-SA (en respectant l'attribution), SIL Open Font License.
- Ce que Claude crée lui-même pour l'app (dessins SVG, motifs, textes rédigés), sans copier une œuvre existante.
- Un **simple lien** vers un site public (ouvrir le site dans le navigateur, avec une recherche dans l'adresse) : on ne copie rien de son contenu, donc aucune licence n'est nécessaire. Ne jamais récupérer, stocker ni afficher leurs données dans l'app si leurs conditions l'interdisent.

## Refusé (ou demander d'abord à Ludwig)
- Licences « NC » (pas d'usage commercial), « ND », licences propriétaires, « tous droits réservés ».
- Données d'un site dont les conditions interdisent la copie ou la redistribution (ex. Latin Mass Directory : lien seulement).
- API ou base de données qui exige une clé, un compte, un contrat ou une autorisation.
- Œuvres récentes (auteurs morts après 1955 en France), partitions de sites de paroisses sans licence claire, images trouvées sur internet.

## À chaque fois
1. Lire la licence ou les conditions d'utilisation **sur le site lui-même** (pas de mémoire).
2. Dire à Ludwig, en français simple, ce qui a été vérifié et si c'est libre pour une app vendue.
3. Ajouter la source, l'auteur et la licence dans `NOTICE.md`, dans le même commit.

## Exclusion voulue par Ludwig
Ne **jamais** ajouter la Fraternité Saint-Pie-X (FSSPX) : ni ses lieux de messe, ni sa carte (map.fsspx.org), ni ses textes.
