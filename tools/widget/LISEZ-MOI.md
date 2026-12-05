# Widget de l'écran d'accueil (à faire lors de l'emballage Capacitor)

Préparé le 5 déc. 2026 (demande de Ludwig). Rien à faire pour le site web : un site ne peut pas avoir de widget.

Ce qu'il affiche : la date, la fête du jour, la couleur liturgique (bande de couleur) et la classe. Toucher le widget ouvre l'app.

## Comment ça marche
- L'app (`widgetSync()` dans app.js) calcule les **14 prochains jours** à chaque ouverture et les donne à l'extension
  native `MissaleWidget.set({ json })`. Le widget lit ces données et prend le jour d'aujourd'hui : il marche 14 jours sans ouvrir l'app.
- Format : `{ v: 1, jours: [{ d: "AAAA-MM-JJ", t: "fête", c: "blanc", hex: "#efe4c8", cl: "IIIe classe", nom: "Blanc" }, …] }`.
- Aucune donnée personnelle : seulement le calendrier.

## iOS (WidgetKit, iOS 14+)
1. Xcode : File › New › Target › **Widget Extension**, nom `MissaleWidget` ; remplacer son code par `ios/MissaleWidget.swift`.
2. Ajouter un **App Group** `group.app.missalefidelium` (à adapter à l'identifiant de l'app) à l'app ET à l'extension.
3. Ajouter `ios/MissaleWidgetPlugin.swift` à l'app (extension Capacitor : écrit les données dans l'App Group, puis recharge le widget).

## Android (AppWidget)
1. Copier `android/MissaleWidgetProvider.kt` et `android/MissaleWidgetPlugin.kt` dans `android/app/src/main/java/<paquet>/`
   (changer la ligne `package`), et `android/widget_missale.xml` dans `res/layout/`, `android/widget_missale_info.xml` dans `res/xml/`.
2. Dans `AndroidManifest.xml`, dans `<application>` :
   ```xml
   <receiver android:name=".MissaleWidgetProvider" android:exported="false">
     <intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter>
     <meta-data android:name="android.appwidget.provider" android:resource="@xml/widget_missale_info" />
   </receiver>
   ```
3. Dans `MainActivity` : `registerPlugin(MissaleWidgetPlugin.class)` avant `super.onCreate(...)`.

Pas testé : il faut Xcode / Android Studio (à faire au moment de l'emballage). Penser à l'étape du tutoriel et à la nouveauté à ce moment-là.
