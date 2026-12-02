"""Fabrique data/chapelet.json pour le chapelet interactif (onglet Prières) : prières (fr/la), mystères avec fruit,
référence, titre latin et courte méditation (rédigée pour l'application). Les mystères lumineux (Jean-Paul II, 2002)
sont proposés en option. Usage : python3 tools/chapelet_json.py <dossier data>"""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import library_chapelet as L

def m(n, f, r, la, med): return {'n': n, 'f': f, 'r': r, 'la': la, 'med': med}
SETS = {
 'joyeux': {'t': 'Mystères joyeux', 'la': 'Mysteria gaudiosa', 'my': [
   m('L’Annonciation', 'l’humilité', 'Lc 1, 26-38', 'Annuntiátio', 'L’ange Gabriel annonce à Marie qu’elle sera la Mère du Sauveur ; elle répond : « Voici la servante du Seigneur. »'),
   m('La Visitation', 'la charité envers le prochain', 'Lc 1, 39-56', 'Visitátio', 'Marie part en hâte servir sa cousine Élisabeth, et Jean-Baptiste tressaille de joie.'),
   m('La Nativité', 'l’esprit de pauvreté', 'Lc 2, 1-20', 'Natívitas Dómini', 'Le Fils de Dieu naît dans une étable à Bethléem ; les bergers viennent l’adorer.'),
   m('La Présentation de Jésus au Temple', 'l’obéissance et la pureté', 'Lc 2, 22-40', 'Præsentátio in Templo', 'Marie et Joseph offrent Jésus au Père ; le vieillard Siméon reconnaît en lui la lumière des nations.'),
   m('Le Recouvrement de Jésus au Temple', 'la recherche de Dieu en toutes choses', 'Lc 2, 41-52', 'Invéntio in Templo', 'Après trois jours d’angoisse, Marie et Joseph retrouvent Jésus au milieu des docteurs : « Je dois être aux affaires de mon Père. »')]},
 'douloureux': {'t': 'Mystères douloureux', 'la': 'Mysteria dolorosa', 'my': [
   m('L’Agonie de Jésus au jardin des Oliviers', 'la contrition de nos péchés', 'Mt 26, 36-46', 'Agonía in horto', 'Jésus prie dans l’angoisse jusqu’à suer du sang : « Père, que votre volonté soit faite, et non la mienne. »'),
   m('La Flagellation', 'la mortification', 'Jn 19, 1', 'Flagellátio', 'Attaché à la colonne, Jésus est flagellé pour nos péchés ; par ses meurtrissures nous sommes guéris.'),
   m('Le Couronnement d’épines', 'l’humilité et le courage', 'Mt 27, 27-31', 'Coronátio spinis', 'Les soldats couronnent d’épines le Roi des rois et se moquent de lui ; il se tait.'),
   m('Le Portement de la Croix', 'la patience dans les épreuves', 'Jn 19, 16-17', 'Bajulátio Crucis', 'Jésus porte sa croix jusqu’au Calvaire, tombe et se relève, pour nous apprendre à porter la nôtre.'),
   m('Le Crucifiement et la mort de Jésus', 'l’amour de Dieu et le salut des âmes', 'Lc 23, 33-46', 'Crucifíxio et mors Dómini', 'Cloué sur la croix, Jésus pardonne, nous donne sa Mère et remet son esprit au Père.')]},
 'glorieux': {'t': 'Mystères glorieux', 'la': 'Mysteria gloriosa', 'my': [
   m('La Résurrection', 'la foi', 'Mt 28, 1-10', 'Resurréctio', 'Le troisième jour, Jésus sort vivant du tombeau, vainqueur du péché et de la mort.'),
   m('L’Ascension', 'l’espérance et le désir du ciel', 'Ac 1, 6-11', 'Ascénsio', 'Quarante jours après Pâques, Jésus monte au ciel sous les yeux des Apôtres ; il nous y prépare une place.'),
   m('La Pentecôte', 'l’amour de Dieu et les dons du Saint-Esprit', 'Ac 2, 1-13', 'Descénsus Spíritus Sancti', 'L’Esprit Saint descend en langues de feu sur Marie et les Apôtres réunis au Cénacle.'),
   m('L’Assomption de la Vierge Marie', 'la grâce d’une bonne mort', 'Ap 12, 1', 'Assúmptio B. M. V.', 'Au terme de sa vie terrestre, Marie est élevée au ciel avec son âme et son corps.'),
   m('Le Couronnement de la Vierge Marie au ciel', 'la persévérance finale et la confiance en Marie', 'Ap 12, 1', 'Coronátio B. M. V.', 'Marie est couronnée Reine du ciel et de la terre ; elle intercède pour ses enfants.')]},
 'lumineux': {'t': 'Mystères lumineux', 'la': 'Mysteria luminosa', 'my': [
   m('Le Baptême de Jésus au Jourdain', 'la fidélité aux promesses du baptême', 'Mt 3, 13-17', 'Baptísmus in Jordáne', 'Jésus est baptisé par Jean ; le Père déclare : « Celui-ci est mon Fils bien-aimé. »'),
   m('Les Noces de Cana', 'la confiance en Marie', 'Jn 2, 1-12', 'Núptiæ in Cana', 'À la demande de sa Mère, Jésus change l’eau en vin : « Faites tout ce qu’il vous dira. »'),
   m('L’Annonce du Royaume de Dieu', 'la conversion', 'Mc 1, 14-15', 'Prædicátio Regni Dei', 'Jésus proclame : « Le Royaume de Dieu est proche ; convertissez-vous et croyez à l’Évangile. »'),
   m('La Transfiguration', 'le désir de la sainteté', 'Lc 9, 28-36', 'Transfigurátio', 'Sur la montagne, le visage de Jésus devient resplendissant devant Pierre, Jacques et Jean.'),
   m('L’Institution de l’Eucharistie', 'l’adoration et l’amour de l’Eucharistie', 'Lc 22, 14-20', 'Institútio Eucharístiæ', 'Au soir de la Cène, Jésus se donne en nourriture : « Ceci est mon Corps, livré pour vous. »')]},
}
SIGNE = ('Au nom du Père, et du Fils, et du Saint-Esprit. Ainsi soit-il.', 'In nómine Patris, et Fílii, et Spíritus Sancti. Amen.')
SETS = {k: SETS[k] for k in ('joyeux', 'lumineux', 'douloureux', 'glorieux')}
out = {
  'pr': {'signe': SIGNE, 'credo': (L.CREDO_FR, L.CREDO_LA), 'pater': (L.PATER_FR, L.PATER_LA), 'ave': (L.AVE_FR, L.AVE_LA),
         'gloria': (L.GLORIA_FR, L.GLORIA_LA), 'fatima': (L.FATIMA_FR, L.FATIMA_LA), 'salve': (L.SALVE_FR, L.SALVE_LA),
         'vr': ('V. Priez pour nous, sainte Mère de Dieu. R. Afin que nous devenions dignes des promesses du Christ.', 'V. Ora pro nobis, sancta Dei Génitrix. R. Ut digni efficiámur promissiónibus Christi.'),
         'oraison': (L.ORAISON_FR, L.ORAISON_LA)},
  'vertus': ['la foi', 'l’espérance', 'la charité'],
  'sets': SETS,
}
json.dump(out, open(os.path.join(sys.argv[1], 'chapelet.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('chapelet.json :', sum(len(s['my']) for s in SETS.values()), 'mystères')
