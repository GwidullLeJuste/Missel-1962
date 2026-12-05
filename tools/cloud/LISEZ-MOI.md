# Sauvegarde automatique iCloud / Google (à faire lors de l'emballage Capacitor)

Préparé le 5 déc. 2026 (demande de Ludwig : **cochée de base**). Sur le site web, rien ne part : la case est
affichée mais la sauvegarde ne se fait que dans l'app installée.

## Comment ça marche
- Réglages › L'application › « Sauvegarde automatique (iCloud / Google) », cochée de base (`missel-cloud` = `0` si décochée).
- L'app (`cloudSave()` dans app.js) envoie le même contenu que « Sauvegarder mes données » (`bkData()`) à l'extension
  native `MissaleCloud.save({ json })` : quand l'app passe en arrière-plan, et 5 s après une modification.
- À la première ouverture sur un nouveau téléphone (`cloudCheck()`), si le téléphone est vide et qu'une sauvegarde
  existe, l'app propose de la remettre (`MissaleCloud.load()`).
- Les données vont dans le compte iCloud / Google **de l'utilisateur** : l'éditeur n'y a jamais accès (règle RGPD de CLAUDE.md).

## iOS
1. Ajouter `ios/MissaleCloudPlugin.swift` à l'app.
2. Xcode › cible de l'app › Signing & Capabilities › **+ iCloud** › cocher **Key-value storage**.
3. Limite Apple : 1 Mo. Si c'est plus gros, l'app retire d'abord le fond d'écran choisi.

## Android
1. Copier `android/MissaleCloudPlugin.kt` dans `android/app/src/main/java/<paquet>/` (changer la ligne `package`).
2. Copier `android/backup_rules.xml` et `android/data_extraction_rules.xml` dans `res/xml/`.
3. Dans `AndroidManifest.xml`, sur `<application>` :
   `android:allowBackup="true" android:fullBackupContent="@xml/backup_rules" android:dataExtractionRules="@xml/data_extraction_rules"`
4. Dans `MainActivity` : `registerPlugin(MissaleCloudPlugin.class)` avant `super.onCreate(...)`.
5. Test : `adb shell bmgr backupnow <paquet>`, désinstaller, réinstaller → l'app propose la restauration.

Pas testé : il faut Xcode / Android Studio (à faire au moment de l'emballage).
