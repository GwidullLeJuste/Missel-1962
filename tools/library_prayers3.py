# Prières ajoutées (décembre 2026, 2e série) : textes latins traditionnels et textes français anciens (domaine public) ;
# psaumes : latin et français de Divinum Officium (MIT), lus par tools/prieres.py (clé « psalm ») ;
# les autres traductions françaises sont rédigées pour l'application.
# Ce fichier complète library_prayers2 (sections existantes et deux sections nouvelles).
from library_prayers2 import NEW_SECTIONS, MORE, ORDER, MOMENTS

def _sec(name):
    return NEW_SECTIONS[[x['sec'] for x in NEW_SECTIONS].index(name)]

# ---------------------------------------------------------------- Litanies
_sec('Litanies')['items'] += [
  {'key': 'lit-sacrecoeur', 't': {'fr': 'Litanies du Sacré-Cœur', 'en': 'Litany of the Sacred Heart'}, 'la_t': 'Litaniæ Sacratissimi Cordis Jesu',
   'la': ['Kýrie, eléison. Christe, eléison. Kýrie, eléison. Christe, audi nos. Christe, exáudi nos.',
          'Pater de cælis, Deus, miserére nobis. Fili, Redémptor mundi, Deus, miserére nobis. Spíritus Sancte, Deus, miserére nobis. Sancta Trínitas, unus Deus, miserére nobis.',
          'Cor Jesu, Fílii Patris ætérni, miserére nobis. Cor Jesu, in sinu Vírginis Matris a Spíritu Sancto formátum, Cor Jesu, Verbo Dei substantiáliter unítum, Cor Jesu, majestátis infinítæ, Cor Jesu, templum Dei sanctum, Cor Jesu, tabernáculum Altíssimi, Cor Jesu, domus Dei et porta cæli, Cor Jesu, fornax ardens caritátis, miserére nobis.',
          'Cor Jesu, justítiæ et amóris receptáculum, Cor Jesu, bonitáte et amóre plenum, Cor Jesu, virtútum ómnium abýssus, Cor Jesu, omni laude digníssimum, Cor Jesu, rex et centrum ómnium córdium, Cor Jesu, in quo sunt omnes thesáuri sapiéntiæ et sciéntiæ, Cor Jesu, in quo hábitat omnis plenitúdo divinitátis, Cor Jesu, in quo Pater sibi bene complácuit, Cor Jesu, de cujus plenitúdine omnes nos accépimus, miserére nobis.',
          'Cor Jesu, desidérium cóllium æternórum, Cor Jesu, pátiens et multæ misericórdiæ, Cor Jesu, dives in omnes qui ínvocant te, Cor Jesu, fons vitæ et sanctitátis, Cor Jesu, propitiátio pro peccátis nostris, Cor Jesu, saturátum oppróbriis, Cor Jesu, attrítum propter scélera nostra, Cor Jesu, usque ad mortem obédiens factum, Cor Jesu, láncea perforátum, miserére nobis.',
          'Cor Jesu, fons totíus consolatiónis, Cor Jesu, vita et resurréctio nostra, Cor Jesu, pax et reconciliátio nostra, Cor Jesu, víctima peccatórum, Cor Jesu, salus in te sperántium, Cor Jesu, spes in te moriéntium, Cor Jesu, delíciæ Sanctórum ómnium, miserére nobis.',
          'Agnus Dei, qui tollis peccáta mundi, parce nobis, Dómine. Agnus Dei, qui tollis peccáta mundi, exáudi nos, Dómine. Agnus Dei, qui tollis peccáta mundi, miserére nobis.',
          'V. Jesu, mitis et húmilis Corde. R. Fac cor nostrum secúndum Cor tuum.',
          'Orémus. Omnípotens sempitérne Deus, réspice in Cor dilectíssimi Fílii tui, et in laudes et satisfactiónes quas in nómine peccatórum tibi persólvit, iísque misericórdiam tuam peténtibus tu véniam concéde placátus, in nómine ejúsdem Fílii tui Jesu Christi : qui tecum vivit et regnat in sǽcula sæculórum. Amen.'],
   'fr': ['Seigneur, ayez pitié de nous. Ô Christ, ayez pitié de nous. Seigneur, ayez pitié de nous. Ô Christ, écoutez-nous. Ô Christ, exaucez-nous.',
          'Père céleste, qui êtes Dieu, ayez pitié de nous. Fils, Rédempteur du monde, qui êtes Dieu, ayez pitié de nous. Esprit-Saint, qui êtes Dieu, ayez pitié de nous. Trinité sainte, qui êtes un seul Dieu, ayez pitié de nous.',
          'Cœur de Jésus, Fils du Père éternel, ayez pitié de nous. Cœur de Jésus, formé par l’Esprit-Saint dans le sein de la Vierge Mère, Cœur de Jésus, uni substantiellement au Verbe de Dieu, Cœur de Jésus, d’une majesté infinie, Cœur de Jésus, temple saint de Dieu, Cœur de Jésus, tabernacle du Très-Haut, Cœur de Jésus, maison de Dieu et porte du ciel, Cœur de Jésus, fournaise ardente de charité, ayez pitié de nous.',
          'Cœur de Jésus, sanctuaire de la justice et de l’amour, Cœur de Jésus, plein de bonté et d’amour, Cœur de Jésus, abîme de toutes les vertus, Cœur de Jésus, très digne de toute louange, Cœur de Jésus, roi et centre de tous les cœurs, Cœur de Jésus, en qui sont tous les trésors de la sagesse et de la science, Cœur de Jésus, en qui habite toute la plénitude de la divinité, Cœur de Jésus, en qui le Père a mis toutes ses complaisances, Cœur de Jésus, de la plénitude duquel nous avons tous reçu, ayez pitié de nous.',
          'Cœur de Jésus, désiré des collines éternelles, Cœur de Jésus, patient et très miséricordieux, Cœur de Jésus, riche pour tous ceux qui vous invoquent, Cœur de Jésus, source de vie et de sainteté, Cœur de Jésus, propitiation pour nos péchés, Cœur de Jésus, rassasié d’opprobres, Cœur de Jésus, broyé à cause de nos crimes, Cœur de Jésus, obéissant jusqu’à la mort, Cœur de Jésus, percé par la lance, ayez pitié de nous.',
          'Cœur de Jésus, source de toute consolation, Cœur de Jésus, notre vie et notre résurrection, Cœur de Jésus, notre paix et notre réconciliation, Cœur de Jésus, victime des pécheurs, Cœur de Jésus, salut de ceux qui espèrent en vous, Cœur de Jésus, espérance de ceux qui meurent en vous, Cœur de Jésus, délices de tous les saints, ayez pitié de nous.',
          'Agneau de Dieu, qui effacez les péchés du monde, pardonnez-nous, Seigneur. Agneau de Dieu, qui effacez les péchés du monde, exaucez-nous, Seigneur. Agneau de Dieu, qui effacez les péchés du monde, ayez pitié de nous.',
          'V. Jésus, doux et humble de cœur. R. Rendez notre cœur semblable au vôtre.',
          'Prions. Dieu tout-puissant et éternel, regardez le Cœur de votre Fils bien-aimé, et les louanges et les satisfactions qu’il vous a offertes au nom des pécheurs ; apaisé, accordez le pardon à ceux qui implorent votre miséricorde, au nom de ce même Jésus-Christ, votre Fils, qui vit et règne avec vous dans les siècles des siècles. Ainsi soit-il.']},
  {'key': 'lit-nomjesus', 't': {'fr': 'Litanies du saint Nom de Jésus', 'en': 'Litany of the Holy Name of Jesus'}, 'la_t': 'Litaniæ Sanctissimi Nominis Jesu',
   'la': ['Kýrie, eléison. Christe, eléison. Kýrie, eléison. Jesu, audi nos. Jesu, exáudi nos.',
          'Pater de cælis, Deus, miserére nobis. Fili, Redémptor mundi, Deus, miserére nobis. Spíritus Sancte, Deus, miserére nobis. Sancta Trínitas, unus Deus, miserére nobis.',
          'Jesu, Fili Dei vivi, miserére nobis. Jesu, splendor Patris, Jesu, candor lucis ætérnæ, Jesu, rex glóriæ, Jesu, sol justítiæ, Jesu, Fili Maríæ Vírginis, Jesu amábilis, Jesu admirábilis, Jesu, Deus fortis, Jesu, pater futúri sǽculi, Jesu, magni consílii Angele, miserére nobis.',
          'Jesu potentíssime, Jesu patientíssime, Jesu obedientíssime, Jesu, mitis et húmilis corde, Jesu, amátor castitátis, Jesu, amátor noster, Jesu, Deus pacis, Jesu, auctor vitæ, Jesu, exémplar virtútum, Jesu, zelátor animárum, Jesu, Deus noster, Jesu, refúgium nostrum, miserére nobis.',
          'Jesu, pater páuperum, Jesu, thesáure fidélium, Jesu, bone pastor, Jesu, lux vera, Jesu, sapiéntia ætérna, Jesu, bónitas infiníta, Jesu, via et vita nostra, Jesu, gáudium Angelórum, Jesu, rex Patriarchárum, Jesu, magíster Apostolórum, Jesu, doctor Evangelistárum, Jesu, fortitúdo Mártyrum, Jesu, lumen Confessórum, Jesu, púritas Vírginum, Jesu, coróna Sanctórum ómnium, miserére nobis.',
          'Propítius esto, parce nobis, Jesu. Propítius esto, exáudi nos, Jesu.',
          'Ab omni malo, líbera nos, Jesu. Ab omni peccáto, Ab ira tua, Ab insídiis diáboli, A spíritu fornicatiónis, A morte perpétua, A neglectu inspiratiónum tuárum, líbera nos, Jesu.',
          'Per mystérium sanctæ incarnatiónis tuæ, Per nativitátem tuam, Per infántiam tuam, Per diviníssimam vitam tuam, Per labóres tuos, Per agóniam et passiónem tuam, Per crucem et derelictiónem tuam, Per languóres tuos, Per mortem et sepultúram tuam, Per resurrectiónem tuam, Per ascensiónem tuam, Per sanctíssimæ Eucharístiæ institutiónem tuam, Per gáudia tua, Per glóriam tuam, líbera nos, Jesu.',
          'Agnus Dei, qui tollis peccáta mundi, parce nobis, Jesu. Agnus Dei, qui tollis peccáta mundi, exáudi nos, Jesu. Agnus Dei, qui tollis peccáta mundi, miserére nobis, Jesu.',
          'Jesu, audi nos. Jesu, exáudi nos.',
          'Orémus. Dómine Jesu Christe, qui dixísti : Pétite, et accipiétis ; quǽrite, et inveniétis ; pulsáte, et aperiétur vobis : quǽsumus, da nobis peténtibus diviníssimi tui amóris afféctum, ut te toto corde, ore et ópere diligámus, et a tua numquam laude cessémus. Sancti nóminis tui, Dómine, timórem páriter et amórem fac nos habére perpétuum : quia numquam tua gubernatióne destítuis, quos in soliditáte tuæ dilectiónis instítuis. Qui vivis et regnas in sǽcula sæculórum. Amen.'],
   'fr': ['Seigneur, ayez pitié de nous. Ô Christ, ayez pitié de nous. Seigneur, ayez pitié de nous. Jésus, écoutez-nous. Jésus, exaucez-nous.',
          'Père céleste, qui êtes Dieu, ayez pitié de nous. Fils, Rédempteur du monde, qui êtes Dieu, ayez pitié de nous. Esprit-Saint, qui êtes Dieu, ayez pitié de nous. Trinité sainte, qui êtes un seul Dieu, ayez pitié de nous.',
          'Jésus, Fils du Dieu vivant, ayez pitié de nous. Jésus, splendeur du Père, Jésus, éclat de la lumière éternelle, Jésus, roi de gloire, Jésus, soleil de justice, Jésus, Fils de la Vierge Marie, Jésus aimable, Jésus admirable, Jésus, Dieu fort, Jésus, père du siècle à venir, Jésus, ange du grand conseil, ayez pitié de nous.',
          'Jésus très puissant, Jésus très patient, Jésus très obéissant, Jésus, doux et humble de cœur, Jésus, ami de la chasteté, Jésus qui nous aimez, Jésus, Dieu de paix, Jésus, auteur de la vie, Jésus, modèle des vertus, Jésus, zélateur des âmes, Jésus, notre Dieu, Jésus, notre refuge, ayez pitié de nous.',
          'Jésus, père des pauvres, Jésus, trésor des fidèles, Jésus, bon pasteur, Jésus, vraie lumière, Jésus, sagesse éternelle, Jésus, bonté infinie, Jésus, notre voie et notre vie, Jésus, joie des Anges, Jésus, roi des Patriarches, Jésus, maître des Apôtres, Jésus, docteur des Évangélistes, Jésus, force des Martyrs, Jésus, lumière des Confesseurs, Jésus, pureté des Vierges, Jésus, couronne de tous les saints, ayez pitié de nous.',
          'Soyez-nous propice, pardonnez-nous, Jésus. Soyez-nous propice, exaucez-nous, Jésus.',
          'De tout mal, délivrez-nous, Jésus. De tout péché, De votre colère, Des embûches du démon, De l’esprit d’impureté, De la mort éternelle, De la négligence de vos inspirations, délivrez-nous, Jésus.',
          'Par le mystère de votre sainte Incarnation, Par votre naissance, Par votre enfance, Par votre vie toute divine, Par vos travaux, Par votre agonie et votre Passion, Par votre Croix et votre abandon, Par vos souffrances, Par votre mort et votre sépulture, Par votre résurrection, Par votre ascension, Par l’institution de la très sainte Eucharistie, Par vos joies, Par votre gloire, délivrez-nous, Jésus.',
          'Agneau de Dieu, qui effacez les péchés du monde, pardonnez-nous, Jésus. Agneau de Dieu, qui effacez les péchés du monde, exaucez-nous, Jésus. Agneau de Dieu, qui effacez les péchés du monde, ayez pitié de nous, Jésus.',
          'Jésus, écoutez-nous. Jésus, exaucez-nous.',
          'Prions. Seigneur Jésus-Christ, qui avez dit : Demandez et vous recevrez, cherchez et vous trouverez, frappez et l’on vous ouvrira ; nous vous en prions, donnez-nous, à nous qui vous le demandons, l’ardeur de votre amour tout divin, afin que nous vous aimions de tout notre cœur, en paroles et en actes, et que nous ne cessions jamais de vous louer. Faites, Seigneur, que nous ayons toujours la crainte et l’amour de votre saint Nom, car vous ne cessez jamais de gouverner ceux que vous établissez dans la solidité de votre amour. Vous qui vivez et régnez dans les siècles des siècles. Ainsi soit-il.']},
]

# litanies des saints : latin et français de Divinum Officium (Psalterium/Special/Preces.txt, [Litania]), lues par prieres.py
_sec('Litanies')['items'] += [
  {'key': 'lit-saints', 'do_litany': 'Litania', 't': {'fr': 'Litanies des saints', 'en': 'Litany of the Saints'}, 'la_t': 'Litaniæ Sanctorum'},
  {'key': 'lit-douleurs', 't': {'fr': 'Litanies de Notre-Dame des Douleurs', 'en': 'Litany of Our Lady of Sorrows'}, 'la_t': 'Litaniæ Beatæ Mariæ Virginis Perdolentis',
   'la': ['Kýrie, eléison. Christe, eléison. Kýrie, eléison. Christe, audi nos. Christe, exáudi nos.',
          'Pater de cælis, Deus, miserére nobis. Fili, Redémptor mundi, Deus, miserére nobis. Spíritus Sancte, Deus, miserére nobis. Sancta Trínitas, unus Deus, miserére nobis.',
          'Sancta María, ora pro nobis. Sancta Dei Génitrix, ora pro nobis. Sancta Virgo vírginum, ora pro nobis.',
          'Mater crucifíxa, Mater dolorósa, Mater lacrimósa, Mater afflícta, Mater derelícta, Mater desoláta, Mater fílio orbáta, Mater gládio transverberáta, Mater ærúmnis conféta, Mater angústiis repléta, Mater cruci corde affíxa, Mater mæstíssima, ora pro nobis.',
          'Fons lacrimárum, Cúmulus passiónum, Spéculum patiéntiæ, Rupes constántiæ, Ánchora confidéntiæ, Refúgium derelictórum, Clýpeus oppressórum, Debellátrix incredulórum, Solátium miserórum, Medicína languéntium, Fortitúdo débilium, Portus naufragántium, Sedátio procellárum, Recúrsus mæréntium, Terror insidiántium, ora pro nobis.',
          'Thesáurus fidélium, Óculus prophetárum, Báculus apostolórum, Coróna mártyrum, Lumen confessórum, Margaríta vírginum, Consolátio viduárum, Lætítia ómnium sanctórum, ora pro nobis.',
          'Agnus Dei, qui tollis peccáta mundi, parce nobis, Dómine. Agnus Dei, qui tollis peccáta mundi, exáudi nos, Dómine. Agnus Dei, qui tollis peccáta mundi, miserére nobis.',
          'V. Ora pro nobis, Virgo dolorosíssima. R. Ut digni efficiámur promissiónibus Christi.',
          'Orémus. Intervéniat pro nobis, quǽsumus, Dómine Jesu Christe, nunc et in hora mortis nostræ, apud tuam cleméntiam beáta Virgo María Mater tua, cujus sacratíssimam ánimam in hora tuæ passiónis dolóris gládius pertransívit. Per te, Jesu Christe, Salvátor mundi, qui cum Patre et Spíritu Sancto vivis et regnas in sǽcula sæculórum. Amen.'],
   'fr': ['Seigneur, ayez pitié de nous. Ô Christ, ayez pitié de nous. Seigneur, ayez pitié de nous. Ô Christ, écoutez-nous. Ô Christ, exaucez-nous.',
          'Père céleste, qui êtes Dieu, ayez pitié de nous. Fils, Rédempteur du monde, qui êtes Dieu, ayez pitié de nous. Esprit-Saint, qui êtes Dieu, ayez pitié de nous. Trinité sainte, qui êtes un seul Dieu, ayez pitié de nous.',
          'Sainte Marie, priez pour nous. Sainte Mère de Dieu, priez pour nous. Sainte Vierge des vierges, priez pour nous.',
          'Mère crucifiée, Mère douloureuse, Mère éplorée, Mère affligée, Mère délaissée, Mère désolée, Mère privée de son Fils, Mère transpercée du glaive, Mère accablée de peines, Mère remplie d’angoisses, Mère attachée de cœur à la croix, Mère très triste, priez pour nous.',
          'Source de larmes, Comble des souffrances, Miroir de patience, Rocher de constance, Ancre de confiance, Refuge des délaissés, Bouclier des opprimés, Vainqueur de l’incrédulité, Consolation des malheureux, Remède de ceux qui languissent, Force des faibles, Port des naufragés, Apaisement des tempêtes, Recours des affligés, Terreur de ceux qui tendent des pièges, priez pour nous.',
          'Trésor des fidèles, Œil des prophètes, Bâton des apôtres, Couronne des martyrs, Lumière des confesseurs, Perle des vierges, Consolation des veuves, Joie de tous les saints, priez pour nous.',
          'Agneau de Dieu, qui effacez les péchés du monde, pardonnez-nous, Seigneur. Agneau de Dieu, qui effacez les péchés du monde, exaucez-nous, Seigneur. Agneau de Dieu, qui effacez les péchés du monde, ayez pitié de nous.',
          'V. Priez pour nous, Vierge très douloureuse. R. Afin que nous devenions dignes des promesses du Christ.',
          'Prions. Seigneur Jésus-Christ, que la bienheureuse Vierge Marie, votre Mère, dont l’âme très sainte fut transpercée d’un glaive de douleur à l’heure de votre Passion, intercède pour nous auprès de votre clémence, maintenant et à l’heure de notre mort. Par vous, Jésus-Christ, Sauveur du monde, qui vivez et régnez avec le Père et le Saint-Esprit dans les siècles des siècles. Ainsi soit-il.']},
  {'key': 'lit-humilite', 't': {'fr': 'Litanies de l’humilité (cardinal Merry del Val)', 'en': 'Litany of Humility'},
   'fr': ['Ô Jésus, doux et humble de cœur, exaucez-moi.',
          'Du désir d’être estimé, délivrez-moi, Jésus. Du désir d’être aimé, Du désir d’être exalté, Du désir d’être honoré, Du désir d’être loué, Du désir d’être préféré aux autres, Du désir d’être consulté, Du désir d’être approuvé, délivrez-moi, Jésus.',
          'De la crainte d’être humilié, délivrez-moi, Jésus. De la crainte d’être méprisé, De la crainte d’être rebuté, De la crainte d’être calomnié, De la crainte d’être oublié, De la crainte d’être tourné en ridicule, De la crainte d’être injurié, De la crainte d’être soupçonné, délivrez-moi, Jésus.',
          'Que d’autres soient plus aimés que moi, Jésus, donnez-moi la grâce de le désirer. Que d’autres soient plus estimés que moi, Que d’autres grandissent dans l’opinion du monde et que je diminue, Que d’autres soient choisis et moi laissé de côté, Que d’autres soient loués et moi oublié, Que d’autres me soient préférés en toute chose, Que d’autres deviennent plus saints que moi, pourvu que je devienne aussi saint que je le dois, Jésus, donnez-moi la grâce de le désirer.']},
]
_RESP_HUM = None

# ---------------------------------------------------------------- Le chemin de croix (nouvelle section)
_ADORAMUS_LA = 'V. Adorámus te, Christe, et benedícimus tibi. R. Quia per sanctam Crucem tuam redemísti mundum.'
_ADORAMUS_FR = 'V. Nous vous adorons, ô Christ, et nous vous bénissons. R. Parce que vous avez racheté le monde par votre sainte Croix.'
_STATIONS = [
  ('Jésus est condamné à mort', 'Jesus morti adjudicátur', 'Innocent, il accepte la sentence injuste pour nous sauver. Seigneur, donnez-moi de supporter avec patience les jugements des hommes.'),
  ('Jésus est chargé de sa croix', 'Jesus bájulat crucem suam', 'Il embrasse la croix que nos péchés lui ont préparée. Apprenez-moi à porter chaque jour ma croix à votre suite.'),
  ('Jésus tombe pour la première fois', 'Jesus primo cadit sub cruce', 'Écrasé sous le poids, il tombe et se relève. Relevez-moi quand je tombe dans le péché.'),
  ('Jésus rencontre sa très sainte Mère', 'Jesus óbviat Matri suæ', 'Le glaive de douleur transperce le cœur de Marie. Mère des douleurs, gardez-moi près de votre Fils.'),
  ('Simon de Cyrène aide Jésus à porter sa croix', 'Simon Cyrenǽus ádjuvat Jesum crucem bajuláre', 'Un passant est contraint de porter la croix avec lui. Que je sache aider ceux qui souffrent.'),
  ('Véronique essuie la face de Jésus', 'Verónica facem Jesu linteo abstérgit', 'Une femme courageuse ose s’approcher de lui. Imprimez votre sainte Face dans mon cœur.'),
  ('Jésus tombe pour la deuxième fois', 'Jesus íterum cadit', 'Il tombe encore, plus faible. Donnez-moi de ne jamais me décourager.'),
  ('Jésus console les femmes de Jérusalem', 'Jesus consolátur fílias Jerúsalem', '« Ne pleurez pas sur moi, mais sur vous et sur vos enfants. » Donnez-moi les larmes d’une vraie contrition.'),
  ('Jésus tombe pour la troisième fois', 'Jesus tértio cadit', 'Près du sommet, il tombe une dernière fois. Soutenez-moi jusqu’au bout du chemin.'),
  ('Jésus est dépouillé de ses vêtements', 'Jesus véstibus spoliátur', 'On lui arrache ses vêtements. Dépouillez-moi de mon orgueil et de mes attaches.'),
  ('Jésus est cloué sur la croix', 'Jesus crucífigitur', 'Ses mains et ses pieds sont percés. Clouez mes péchés à votre croix, Seigneur.'),
  ('Jésus meurt sur la croix', 'Jesus moritur in cruce', '« Père, entre vos mains je remets mon esprit. » (On s’agenouille un instant.) Que je vive et meure dans votre amour.'),
  ('Jésus est descendu de la croix', 'Jesus depónitur de cruce', 'Marie reçoit son Fils dans ses bras. Mère très douce, recevez-moi aussi à l’heure de ma mort.'),
  ('Jésus est mis au tombeau', 'Jesus sepúlchro depónitur', 'Le corps du Seigneur repose dans le tombeau, en attendant la résurrection. Ensevelissez en moi le vieil homme, pour que je ressuscite avec vous.'),
]
# stations détaillées pour le chemin de croix pas à pas (page Prières) ; strophe du Stabat Mater entre les stations
_VC_INTRO = {'t': 'Prière préparatoire', 'la': ['In nómine Patris, et Fílii, et Spíritus Sancti. Amen.', 'Dómine Jesu, volo te sequi in via Calvárii. Óffero tibi hanc Viam Crucis ad glóriam tuam, pro Ecclésia, pro peccatóribus et pro animábus purgatórii.', 'Da mihi contritiónem peccatórum meórum et grátiam te magis diligéndi. Virgo María, Mater dolorósa, comitáre me.'],
  'fr': ['Au nom du Père, et du Fils, et du Saint-Esprit. Ainsi soit-il.',
  'Seigneur Jésus, je veux vous suivre sur le chemin du Calvaire. Je vous offre ce chemin de croix pour votre gloire, pour l’Église, pour les pécheurs, et pour les âmes du purgatoire.',
  'Donnez-moi la contrition de mes péchés, et la grâce de vous aimer davantage. Vierge Marie, Mère des douleurs, accompagnez-moi.'],
  'note': 'Le chemin de croix, fait avec piété en passant d’une station à l’autre, permet de gagner une indulgence plénière, aux conditions habituelles (confession, communion, prière aux intentions du Pape).'}
_VC_FIN = {'t': 'Prière finale', 'la': ['Dómine Jesu, per dolorósam Passiónem tuam et per lácrimas Matris tuæ, miserére nobis et totíus mundi.', 'Crux tua sit fortitúdo mea in tribulatiónibus, lux mea in dúbiis, et spes mea in hora mortis meæ.', 'Ad intentiónem Summi Pontíficis : Pater noster, Ave María, Glória Patri.', 'In nómine Patris, et Fílii, et Spíritus Sancti. Amen.'],
  'fr': ['Seigneur Jésus, par votre douloureuse Passion et par les larmes de votre Mère, ayez pitié de nous et du monde entier.',
  'Que votre Croix soit ma force dans les épreuves, ma lumière dans le doute, et mon espérance à l’heure de ma mort.',
  'Pour les intentions du Souverain Pontife : Notre Père, Je vous salue Marie, Gloire au Père.', 'Au nom du Père, et du Fils, et du Saint-Esprit. Ainsi soit-il.']}
_STABAT = [('Stabat Mater dolorósa juxta Crucem lacrimósa, dum pendébat Fílius.', 'Debout, la Mère douloureuse se tenait en larmes près de la Croix où pendait son Fils.'),
  ('Cujus ánimam geméntem, contristátam et doléntem pertransívit gládius.', 'Son âme gémissante, accablée et souffrante, un glaive l’a transpercée.'),
  ('O quam tristis et afflícta fuit illa benedícta Mater Unigéniti !', 'Ô qu’elle fut triste et affligée, la Mère bénie du Fils unique !'),
  ('Quæ mærébat et dolébat, pia Mater, dum vidébat Nati pœnas ínclyti.', 'Elle gémissait et souffrait, la tendre Mère, en voyant les tourments de son divin Fils.'),
  ('Quis est homo qui non fleret, Matrem Christi si vidéret in tanto supplício ?', 'Quel homme ne pleurerait pas en voyant la Mère du Christ dans un tel supplice ?'),
  ('Quis non posset contristári, Christi Matrem contemplári doléntem cum Fílio ?', 'Qui pourrait, sans être attristé, contempler la Mère du Christ souffrant avec son Fils ?'),
  ('Pro peccátis suæ gentis vidit Jesum in torméntis, et flagéllis súbditum.', 'Pour les péchés de son peuple, elle vit Jésus dans les tourments, livré aux fouets.'),
  ('Vidit suum dulcem natum moriéndo desolátum, dum emísit spíritum.', 'Elle vit son doux Fils mourir abandonné, quand il rendit l’esprit.'),
  ('Eia, Mater, fons amóris, me sentíre vim dolóris fac, ut tecum lúgeam.', 'Ô Mère, source d’amour, faites-moi sentir la force de votre douleur, afin que je pleure avec vous.'),
  ('Fac, ut árdeat cor meum in amándo Christum Deum, ut sibi compláceam.', 'Faites que mon cœur brûle d’amour pour le Christ mon Dieu, afin de lui plaire.'),
  ('Sancta Mater, istud agas, Crucifíxi fige plagas cordi meo válide.', 'Sainte Mère, faites cela : gravez profondément dans mon cœur les plaies du Crucifié.'),
  ('Tui Nati vulneráti, tam dignáti pro me pati, pœnas mecum dívide.', 'De votre Fils blessé, qui a daigné tant souffrir pour moi, partagez avec moi les souffrances.'),
  ('Fac me tecum pie flere, Crucifíxo condolére, donec ego víxero.', 'Faites que je pleure pieusement avec vous, que je compatisse au Crucifié tant que je vivrai.'),
  ('Juxta Crucem tecum stare, et me tibi sociáre in planctu desídero.', 'Me tenir près de la Croix avec vous, m’unir à vous dans les larmes, voilà ce que je désire.')]
_VC_STATIONS = [{'n': i + 1, 't': t, 'la': la, 'm': m, 'stabat': _STABAT[i]} for i, (t, la, m) in enumerate(_STATIONS)]
NEW_SECTIONS.append({'sec': 'Le chemin de croix', 'mom': 'maison', 'items': [
  {'key': 'cheminacroix', 'stations': {'intro': _VC_INTRO, 'st': _VC_STATIONS, 'fin': _VC_FIN, 'adoramus': [_ADORAMUS_LA, _ADORAMUS_FR]}, 't': {'fr': 'Chemin de croix (les 14 stations)', 'en': 'Stations of the Cross'}, 'la_t': 'Via Crucis',
   'la': ['!À chaque station', _ADORAMUS_LA] + [f'{i + 1}. {la}.' for i, (_, la, _m) in enumerate(_STATIONS)] +
         ['Pater noster, Ave María, Glória Patri.', 'Sancta Mater, istud agas, Crucifíxi fige plagas cordi meo válide.'],
   'fr': ['On peut le faire à l’église, devant les quatorze croix, ou chez soi, surtout le vendredi et pendant le Carême. À chaque station, on dit :', _ADORAMUS_FR] +
         [f'{i + 1}. {t}. {m}' for i, (t, _la, m) in enumerate(_STATIONS)] +
         ['Après chaque station : Notre Père, Je vous salue Marie, Gloire au Père.', 'Entre les stations, on peut chanter une strophe du Stabat Mater : « Sainte Mère, daignez imprimer les plaies du Crucifié profondément dans mon cœur. »']},
]})
ORDER.insert(ORDER.index('Litanies') + 1, 'Le chemin de croix')

# ---------------------------------------------------------------- Psaumes (nouvelle section ; texte de Divinum Officium)
NEW_SECTIONS.append({'sec': 'Psaumes', 'mom': 'maison', 'items': [
  {'key': 'ps22', 'psalm': 22, 't': {'fr': 'Le Seigneur est mon berger (psaume 22)', 'en': 'The Lord is my shepherd (Psalm 22)'}, 'la_t': 'Dominus regit me'},
  {'key': 'ps50', 'psalm': 50, 't': {'fr': 'Ayez pitié de moi, ô Dieu (psaume 50, Miserere)', 'en': 'Have mercy on me, O God (Psalm 50)'}, 'la_t': 'Miserere mei, Deus'},
  {'key': 'ps90', 'psalm': 90, 't': {'fr': 'Sous la protection du Très-Haut (psaume 90, le soir)', 'en': 'He that dwelleth (Psalm 90)'}, 'la_t': 'Qui habitat'},
  {'key': 'ps120', 'psalm': 120, 't': {'fr': 'J’ai levé les yeux vers les montagnes (psaume 120)', 'en': 'I have lifted up my eyes (Psalm 120)'}, 'la_t': 'Levavi oculos meos'},
  {'key': 'ps116', 'psalm': 116, 't': {'fr': 'Louez le Seigneur, toutes les nations (psaume 116)', 'en': 'O praise the Lord, all ye nations (Psalm 116)'}, 'la_t': 'Laudate Dominum, omnes gentes'},
]})
ORDER.insert(ORDER.index('Pour les défunts') + 1, 'Psaumes')

# les 150 psaumes (latin et français de Divinum Officium) ; titre fait par tools/prieres.py avec le début du psaume
NEW_SECTIONS.append({'sec': 'Les 150 psaumes', 'mom': 'maison', 'items': [{'key': f'psaume-{n}', 'psalm': n, 't': None} for n in range(1, 151)]})
ORDER.insert(ORDER.index('Psaumes') + 1, 'Les 150 psaumes')

# ---------------------------------------------------------------- À la Vierge et aux saints
MORE['À la Vierge et aux saints'] += [
  {'key': 'siquaeris', 't': {'fr': 'Prière à saint Antoine de Padoue', 'en': 'Responsory of Saint Anthony'}, 'la_t': 'Si quæris miracula',
   'la': ['Si quæris mirácula, mors, error, calámitas, dæmon, lepra fúgiunt, ægri surgunt sani.', 'Cedunt mare, víncula ; membra resque pérditas petunt et accípiunt júvenes et cani.',
          'Pereunt perícula, cessat et necéssitas : narrent hi qui séntiunt, dicant Paduáni.', 'Glória Patri, et Fílio, et Spirítui Sancto.',
          'V. Ora pro nobis, beáte Antóni. R. Ut digni efficiámur promissiónibus Christi.'],
   'fr': ['Si tu cherches des miracles : la mort, l’erreur, les malheurs, le démon et la lèpre s’enfuient, les malades se lèvent guéris.', 'La mer s’apaise, les chaînes tombent ; jeunes et vieux demandent et retrouvent la santé et les objets perdus.',
          'Les dangers disparaissent, le besoin cesse : qu’ils le racontent, ceux qui l’ont éprouvé ; que les habitants de Padoue le disent.', 'Gloire au Père, et au Fils, et au Saint-Esprit.',
          'V. Priez pour nous, saint Antoine. R. Afin que nous devenions dignes des promesses du Christ.']},
  {'key': 'croixbenoit', 't': {'fr': 'Croix de saint Benoît (contre le mal)', 'en': 'Saint Benedict medal prayer'}, 'la_t': 'Crux sancta sit mihi lux',
   'la': ['Crux sancta sit mihi lux, non draco sit mihi dux.', 'Vade retro, Sátana, numquam suáde mihi vana : sunt mala quæ libas, ipse venéna bibas.'],
   'fr': ['Que la sainte Croix soit ma lumière, que le dragon ne soit pas mon guide.', 'Arrière, Satan, ne me conseille jamais tes vanités : ce que tu offres est mauvais, bois toi-même ton poison.']},
]

# ---------------------------------------------------------------- Au fil de la journée
_sec('Au fil de la journée')['items'] += [
  {'key': 'curedars', 't': {'fr': '« Je vous aime, ô mon Dieu » (saint Jean-Marie Vianney, curé d’Ars)', 'en': 'Prayer of the Curé of Ars'},
   'fr': ['Je vous aime, ô mon Dieu, et mon seul désir est de vous aimer jusqu’au dernier soupir de ma vie.',
          'Je vous aime, ô Dieu infiniment aimable, et j’aime mieux mourir en vous aimant que de vivre un seul instant sans vous aimer.',
          'Je vous aime, Seigneur, et la seule grâce que je vous demande, c’est de vous aimer éternellement.',
          'Mon Dieu, si ma langue ne peut dire à tout moment que je vous aime, je veux que mon cœur vous le répète autant de fois que je respire.']},
]

# ---------------------------------------------------------------- Pour l’Église et le Sacré-Cœur
_sec('Pour l’Église et le Sacré-Cœur')['items'] += [
  {'key': 'consecr-mm', 't': {'fr': 'Consécration au Sacré-Cœur (sainte Marguerite-Marie)', 'en': 'Consecration to the Sacred Heart (St Margaret Mary)'},
   'fr': ['Je me donne et consacre au Sacré-Cœur de Notre-Seigneur Jésus-Christ ma personne et ma vie, mes actions, peines et souffrances, pour ne plus vouloir me servir d’aucune partie de mon être que pour l’honorer, l’aimer et le glorifier.',
          'C’est ici ma volonté irrévocable : d’être tout à lui et de faire tout pour son amour, en renonçant de tout mon cœur à tout ce qui pourrait lui déplaire.',
          'Je vous prends donc, ô Sacré-Cœur, pour l’unique objet de mon amour, le protecteur de ma vie, l’assurance de mon salut, le remède de ma fragilité et de mon inconstance, le réparateur de tous les défauts de ma vie, et mon asile assuré à l’heure de ma mort.',
          'Soyez donc, ô Cœur de bonté, ma justification envers Dieu votre Père, et détournez de moi les traits de sa juste colère. Ô Cœur d’amour, je mets toute ma confiance en vous, car je crains tout de ma malice et de ma faiblesse, mais j’espère tout de votre bonté.',
          'Consumez donc en moi tout ce qui peut vous déplaire ou vous résister ; que votre pur amour s’imprime si avant dans mon cœur que jamais je ne puisse vous oublier ni être séparé de vous. Je vous conjure, par toutes vos bontés, que mon nom soit écrit en vous, puisque je veux faire consister tout mon bonheur et toute ma gloire à vivre et à mourir en qualité de votre esclave. Ainsi soit-il.']},
]

# ---------------------------------------------------------------- Examen de conscience (le soir)
_sec('Matin, soir et repas')['items'] += [
  {'key': 'examen', 't': {'fr': 'Examen de conscience (le soir)', 'en': 'Examination of conscience'},
   'fr': ['!Le soir, avant la prière du soir, quelques minutes de silence.',
          '1. Remercier. Mon Dieu, je vous remercie pour cette journée, pour tous vos bienfaits, pour les personnes que j’ai rencontrées et pour les grâces que vous m’avez données.',
          '2. Demander la lumière. Esprit-Saint, éclairez-moi : faites-moi voir mes fautes comme vous les voyez, sans me décourager.',
          '3. Revoir sa journée, heure par heure, devant Dieu :',
          'Envers Dieu : ai-je fait mes prières du matin et du soir ? Ai-je pensé à Dieu dans la journée ? Ai-je manqué de respect envers son nom, ou manqué la messe le dimanche ou un jour d’obligation ? Ai-je eu honte de ma foi ?',
          'Envers le prochain : ai-je été patient, juste, charitable ? Ai-je dit du mal des autres, menti, jugé, gardé de la rancune ? Ai-je fait mon devoir d’état (travail, famille, études) ? Ai-je aidé celui qui en avait besoin ?',
          'Envers moi-même : ai-je été orgueilleux, paresseux, gourmand, impur en pensées, en regards ou en actes ? Ai-je perdu mon temps ? Ai-je résisté aux tentations ?',
          '4. Demander pardon : dire un acte de contrition. « Mon Dieu, j’ai un très grand regret de vous avoir offensé, parce que vous êtes infiniment bon, infiniment aimable, et que le péché vous déplaît. Je prends la ferme résolution, avec le secours de votre sainte grâce, de ne plus vous offenser et de faire pénitence. »',
          '5. Prendre une résolution pour demain : un seul point précis, avec l’aide de Dieu. Et, pour un péché grave, se confesser au plus tôt.']},
]

# ---------------------------------------------------------------- Prières aux saints (demande de Ludwig, déc. 2026)
# Oraisons des fêtes : latin et français de Divinum Officium (licence MIT), avec leur conclusion ;
# « pour retrouver un objet perdu » : rédigée pour l'application.
NEW_SECTIONS.append({'sec': 'Prières aux saints', 'mom': 'maison', 'items': [
 {
  "key": "antoine-oraison",
  "t": {
   "fr": "Oraison de saint Antoine de Padoue",
   "en": "Collect of Saint Anthony of Padua"
  },
  "la_t": "Oratio S. Antonii",
  "la": [
   "Ecclésiam tuam, Deus, beáti Antónii Confessóris tui atque Doctóris sollémnitas votiva lætíficet: ut spirituálibus semper muniátur auxíliis et gáudiis pérfrui mereátur ætérnis. Per Dóminum nostrum Jesum Christum, Fílium tuum: qui tecum vivit et regnat in unitáte Spíritus Sancti Deus, per ómnia sǽcula sæculórum. Amen."
  ],
  "fr": [
   "Oraison de la fête :",
   "Que la solennité annuelle de votre Confesseur et Docteur, le bienheureux Antoine, réjouisse votre Église, ô Dieu, afin qu’elle soit toujours munie des secours spirituels et qu’elle mérite de goûter les joies éternelles. Par notre Seigneur Jésus-Christ, votre Fils, qui, étant Dieu, vit et règne avec vous, en l’unité du Saint-Esprit, dans tous les siècles des siècles. Ainsi soit-il."
  ]
 },
 {
  "key": "antoine-perdu",
  "t": {
   "fr": "À saint Antoine, pour retrouver un objet perdu",
   "en": "To Saint Anthony, to find a lost object"
  },
  "fr": [
   "Saint Antoine de Padoue, vous qui avez reçu de Dieu le don de faire retrouver ce qui était perdu, venez à mon aide.",
   "Je vous confie ce que j’ai perdu (le nommer) : si c’est pour la gloire de Dieu et pour le bien de mon âme, obtenez-moi de le retrouver.",
   "Et surtout, aidez-moi à ne jamais perdre la grâce de Dieu, et à retrouver le chemin de Jésus quand je m’en éloigne.",
   "Notre Père, Je vous salue Marie, Gloire au Père. Saint Antoine, priez pour nous."
  ]
 },
 {
  "key": "francois",
  "t": {
   "fr": "À saint François d’Assise",
   "en": "To Saint Francis of Assisi"
  },
  "la_t": "Oratio S. Francisci",
  "la": [
   "Deus, qui Ecclésiam tuam, beáti Francisci méritis fœtu novæ prolis amplíficas: tríbue nobis; ex ejus imitatióne, terréna despícere et cœléstium donórum semper participatióne gaudére. Per Dóminum nostrum Jesum Christum, Fílium tuum: qui tecum vivit et regnat in unitáte Spíritus Sancti Deus, per ómnia sǽcula sæculórum. Amen."
  ],
  "fr": [
   "Oraison de la fête :",
   "Ô Dieu, qui, par les mérites du bienheureux François, avez enrichi votre Église, en lui donnant une nouvelle famille, faites-nous la grâce de l’imiter en méprisant les biens de la terre, et d’avoir la joie de participer toujours aux dons célestes. Par notre Seigneur Jésus-Christ, votre Fils, qui, étant Dieu, vit et règne avec vous, en l’unité du Saint-Esprit, dans tous les siècles des siècles. Ainsi soit-il."
  ]
 },
 {
  "key": "therese",
  "t": {
   "fr": "À sainte Thérèse de l’Enfant-Jésus",
   "en": "To Saint Thérèse of the Child Jesus"
  },
  "la_t": "Oratio S. Theresiæ",
  "la": [
   "Dómine, qui dixísti: Nisi efficiámini sicut párvuli, non intrábitis in regnum cœlórum: da nobis, quǽsumus: ita sanctæ Teresiæ Vírginis in humilitáte et simplicitáte cordis vestígia sectári, ut præmia consequámur ætérna. Qui vivis et regnas cum Deo Patre, in unitáte Spíritus Sancti, Deus, per ómnia sǽcula sæculórum. Amen."
  ],
  "fr": [
   "Oraison de la fête :",
   "Seigneur qui avez dit : Si vous ne devenez semblables à de petits enfants, vous n’entrerez pas dans le Royaume des Cieux, donnez-nous, nous vous en supplions, de suivre les traces de votre sainte Vierge Thérèse dans la voie de l’humilité et de la simplicité du cœur, en sorte que nous méritions de partager sa récompense éternelle. Vous qui vivez. Vous qui, étant Dieu, vivez et régnez avec Dieu le Père, dans l’unité du Saint-Esprit, dans tous les siècles des siècles. Ainsi soit-il."
  ]
 },
 {
  "key": "jean-baptiste",
  "t": {
   "fr": "À saint Jean-Baptiste",
   "en": "To Saint John the Baptist"
  },
  "la_t": "Oratio S. Joannis Baptistæ",
  "la": [
   "Deus, qui præséntem diem honorábilem nobis in beáti Joánnis nativitáte fecísti: da pópulis tuis spirituálium grátiam gaudiórum; et ómnium fidélium mentes dirige in viam salútis ætérnæ. Per Dóminum nostrum Jesum Christum, Fílium tuum: qui tecum vivit et regnat in unitáte Spíritus Sancti Deus, per ómnia sǽcula sæculórum. Amen."
  ],
  "fr": [
   "Oraison de la fête :",
   "Ô Dieu, qui nous avez rendu ce jour vénérable par la nativité du bienheureux Jean : accordez à votre peuple la grâce des joies spirituelles ; et dirigez les âmes de tous les fidèles dans la voie du salut éternel. Par notre Seigneur Jésus-Christ, votre Fils, qui, étant Dieu, vit et règne avec vous, en l’unité du Saint-Esprit, dans tous les siècles des siècles. Ainsi soit-il."
  ]
 },
 {
  "key": "pierre-paul",
  "t": {
   "fr": "À saint Pierre et saint Paul",
   "en": "To Saints Peter and Paul"
  },
  "la_t": "Oratio SS. Petri et Pauli",
  "la": [
   "Deus, qui hodiérnam diem Apostolórum tuórum Petri et Pauli martýrio consecrásti: da Ecclésiæ tuæ, eórum in ómnibus sequi præcéptum; per quos religiónis sumpsit exórdium. Per Dóminum nostrum Jesum Christum, Fílium tuum: qui tecum vivit et regnat in unitáte Spíritus Sancti Deus, per ómnia sǽcula sæculórum. Amen."
  ],
  "fr": [
   "Oraison de la fête :",
   "Dieu, vous avez consacré ce jour par le martyre de vos Apôtres saint Pierre et saint Paul : faites la grâce à votre Église de suivre en tout le précepte de ceux par qui la religion a commencé. Par notre Seigneur Jésus-Christ, votre Fils, qui, étant Dieu, vit et règne avec vous, en l’unité du Saint-Esprit, dans tous les siècles des siècles. Ainsi soit-il."
  ]
 },
 {
  "key": "anne",
  "t": {
   "fr": "À sainte Anne",
   "en": "To Saint Anne"
  },
  "la_t": "Oratio S. Annæ",
  "la": [
   "Deus, qui beátæ Annæ grátiam conférre dignatus es, ut Genetrícis unigéniti Fílii tui mater effici mererétur: concéde propítius; ut, cujus sollémnia celebrámus, ejus apud te patrocíniis adjuvémur. Per eúndem Dóminum nostrum Jesum Christum Fílium tuum, qui tecum vivit et regnat in unitáte Spíritus Sancti, Deus, per ómnia sǽcula sæculórum. Amen."
  ],
  "fr": [
   "Oraison de la fête :",
   "Ô Dieu, vous avez daigné donner à sainte Anne la grâce de mériter d’être la mère de celle par laquelle votre Fils unique est né : faites que nous soyons aidés de son patronage en ce jour où nous célébrons sa solennité. Par le même Seigneur Jésus-Christ, votre Fils, qui, étant Dieu, vit et règne avec vous, en l’unité du même Saint-Esprit, dans tous les siècles des siècles. Ainsi soit-il."
  ]
 },
 {
  "key": "madeleine",
  "t": {
   "fr": "À sainte Marie-Madeleine",
   "en": "To Saint Mary Magdalen"
  },
  "la_t": "Oratio S. Mariæ Magdalenæ",
  "la": [
   "Beátæ Maríæ Magdalénæ, quǽsumus, Dómine, suffrágiis adjuvémur: cujus précibus exorátus, quatriduánum fratrem Lázarum vivum ab ínferis resuscitásti Qui vivis et regnas cum Deo Patre, in unitáte Spíritus Sancti, Deus, per ómnia sǽcula sæculórum. Amen."
  ],
  "fr": [
   "Oraison de la fête :",
   "Nous vous prions, Seigneur, par les suffrages de la bienheureuse Marie-Madeleine, de venir à notre aide : vous qui, fléchi par ses prières, avez ressuscité vivant des enfers son frère Lazare, mort depuis quatre jours. Vous qui, étant Dieu, vivez et régnez avec Dieu le Père, dans l’unité du Saint-Esprit, dans tous les siècles des siècles. Ainsi soit-il."
  ]
 },
 {
  "key": "dominique",
  "t": {
   "fr": "À saint Dominique",
   "en": "To Saint Dominic"
  },
  "la_t": "Oratio S. Dominici",
  "la": [
   "Deus, qui Ecclésiam tuam beáti Domínici Confessóris tui illumináre dignátus es méritis et doctrínis: concéde; ut ejus intercessióne temporalibus non destituátur auxíliis, et spirituálibus semper profíciat increméntis. Per Dóminum nostrum Jesum Christum, Fílium tuum: qui tecum vivit et regnat in unitáte Spíritus Sancti Deus, per ómnia sǽcula sæculórum. Amen."
  ],
  "fr": [
   "Oraison de la fête :",
   "Dieu, vous avez daigné éclairer votre Église par les mérites et les leçons du bienheureux Dominique, votre Confesseur : faites que, par son intercession, elle ne soit pas privée des secours temporels, et qu’elle fasse toujours de nouveaux progrès dans les voies spirituelles. Par notre Seigneur Jésus-Christ, votre Fils, qui, étant Dieu, vit et règne avec vous, en l’unité du Saint-Esprit, dans tous les siècles des siècles. Ainsi soit-il."
  ]
 },
 {
  "key": "louis",
  "t": {
   "fr": "À saint Louis, roi de France",
   "en": "To Saint Louis, King of France"
  },
  "la_t": "Oratio S. Ludovici",
  "la": [
   "Deus, qui beátum Ludovícum Confessórem tuum de terréno regno ad cœléstis regni glóriam transtulísti: ejus, quǽsumus, méritis et intercessióne; Regis regum Jesu Christi, Fílii tui, fácias nos esse consórtes Qui tecum vivit et regnat in unitáte Spíritus Sancti Deus per ómnia sǽcula sæculórum. Amen."
  ],
  "fr": [
   "Oraison de la fête :",
   "Dieu, d’une royauté terrestre, vous avez élevé saint Louis, votre Confesseur, à la gloire du céleste royaume : daignez, nous vous en prions, nous accorder, en considération de ses mérites et de son intercession, la grâce d’être associés à la gloire du Roi des rois, Jésus-Christ votre Fils. Qui, étant Dieu, vit et règne avec vous dans l’unité du Saint-Esprit, dans tous les siècles des siècles. Ainsi soit-il."
  ]
 },
 {
  "key": "pie-x",
  "t": {
   "fr": "À saint Pie X",
   "en": "To Saint Pius X"
  },
  "la_t": "Oratio S. Pii X",
  "la": [
   "Deus, qui ad tuéndam cathólicam fidem, et univérsa in Christo instauránda sanctum Pium, Summum Pontíficem, cælésti sapiéntia et apostólica fortitúdine replevísti: concéde propítius; ut, ejus institúta et exémpla sectántes, præmia consequámur ætérna. Per eúndem Dóminum nostrum Jesum Christum Fílium tuum, qui tecum vivit et regnat in unitáte Spíritus Sancti, Deus, per ómnia sǽcula sæculórum. Amen."
  ],
  "fr": [
   "Oraison de la fête :",
   "Ô Dieu, qui pour protéger la foi catholique et instaurer toute chose dans le Christ, avez rempli le Souverain Pontife saint Pie de sagesse céleste et de force apostolique : accordez-nous favorablement de suivre son enseignement et ses exemples afin de parvenir aux biens éternels. Par le même Seigneur Jésus-Christ, votre Fils, qui, étant Dieu, vit et règne avec vous, en l’unité du même Saint-Esprit, dans tous les siècles des siècles. Ainsi soit-il."
  ]
 },
 {
  "key": "thomas-aquin",
  "t": {
   "fr": "À saint Thomas d’Aquin",
   "en": "To Saint Thomas Aquinas"
  },
  "la_t": "Oratio S. Thomæ",
  "la": [
   "Deus, qui Ecclésiam tuam beáti Thomæ Confessóris tui mira eruditióne claríficas, et sancta operatióne fecúndas: da nobis, quǽsumus; et quæ dócuit, intelléctu conspícere, et quæ egit, imitatióne complére. Per Dóminum nostrum Jesum Christum, Fílium tuum: qui tecum vivit et regnat in unitáte Spíritus Sancti Deus, per ómnia sǽcula sæculórum. Amen."
  ],
  "fr": [
   "Oraison de la fête :",
   "O Dieu qui illustrez votre Église par l’admirable science du bienheureux Thomas votre Confesseur et la fécondez par sa sainte opération, donnez-nous, nous vous en prions, de contempler par l’intelligence ce qu’il a enseigné et d’accomplir, en l’imitant, ce qu’il a fait. Par notre Seigneur Jésus-Christ, votre Fils, qui, étant Dieu, vit et règne avec vous, en l’unité du Saint-Esprit, dans tous les siècles des siècles. Ainsi soit-il."
  ]
 },
 {
  "key": "vincent-paul",
  "t": {
   "fr": "À saint Vincent de Paul",
   "en": "To Saint Vincent de Paul"
  },
  "la_t": "Oratio S. Vincentii",
  "la": [
   "Deus, qui, ad evangelizándum paupéribus et ecclesiástici órdinis decórem promovéndum, beátum Vincéntium apostólica virtúte roborásti: præsta, quǽsumus; ut, cujus pia mérita venerámur, virtútum quoque instruámur exémplis. Per Dóminum nostrum Jesum Christum, Fílium tuum: qui tecum vivit et regnat in unitáte Spíritus Sancti Deus, per ómnia sǽcula sæculórum. Amen."
  ],
  "fr": [
   "Oraison de la fête :",
   "Dieu, vous avez fortifié le bienheureux Vincent par un courage apostolique pour évangéliser les pauvres et augmenter la gloire de l’ordre ecclésiastique : faites, s’il vous plaît, qu’en honorant sa piété et ses mérites, l’exemple de ses vertus nous instruise. Par notre Seigneur Jésus-Christ, votre Fils, qui, étant Dieu, vit et règne avec vous, en l’unité du Saint-Esprit, dans tous les siècles des siècles. Ainsi soit-il."
  ]
 },
 {
  "key": "jean-bosco",
  "t": {
   "fr": "À saint Jean Bosco",
   "en": "To Saint John Bosco"
  },
  "la_t": "Oratio S. Joannis Bosco",
  "la": [
   "Deus, qui sanctum Joánnem Confessórem tuum adolescentium patrem et magístrum excitásti, ac per eum, auxiliatríce Vírgine María, novas in Ecclésia tua famílias floréscere voluísti: concéde, quǽsumus; ut eódem caritátis igne succénsi, ánimas quærere, tibíque soli servíre valeámus. Per Dóminum nostrum Jesum Christum, Fílium tuum: qui tecum vivit et regnat in unitáte Spíritus Sancti Deus, per ómnia sǽcula sæculórum. Amen."
  ],
  "fr": [
   "Oraison de la fête :",
   "O Dieu, qui avez appelé saint Jean votre Confesseur pour qu’il soit le père et l’éducateur des adolescents, et par lui, sous le patronage de Marie-auxiliatrice, vous avez voulu que fleurissent de nouvelles familles dans votre Église : accordez-nous, nous vous en prions, qu’enflammés du même feu de la charité, nous puissions nous mettre à la recherche des âmes et nous consacrer à votre seul service. Par notre Seigneur Jésus-Christ, votre Fils, qui, étant Dieu, vit et règne avec vous, en l’unité du Saint-Esprit, dans tous les siècles des siècles. Ainsi soit-il."
  ]
 },
 {
  "key": "catherine",
  "t": {
   "fr": "À sainte Catherine d’Alexandrie",
   "en": "To Saint Catherine of Alexandria"
  },
  "la_t": "Oratio S. Catharinæ",
  "la": [
   "Deus, qui dedísti legem Móysi in summitáte montis Sínai, et in eódem loco per sanctos Angelos tuos corpus beátæ Catharínæ Vírginis et Mártyris tuæ mirabíliter collocásti: præsta, quǽsumus; ut, ejus méritis et intercessióne, ad montem, qui Christus est, perveníre valeámus. Qui tecum vivit et regnat in unitáte Spíritus Sancti Deus per ómnia sǽcula sæculórum. Amen."
  ],
  "fr": [
   "Oraison de la fête :",
   "Ô Dieu, qui avez donné la loi à Moïse sur le sommet du mont Sinaï, et qui avez fait miraculeusement transporter en ce même lieu, par vos saints Anges, le corps de votre bienheureuse Vierge et Martyre Catherine ; faites, nous vous en supplions, que par ses mérites et son intercession, nous puissions parvenir à la montagne qui est le Christ. Qui, étant Dieu, vit et règne avec vous dans l’unité du Saint-Esprit, dans tous les siècles des siècles. Ainsi soit-il."
  ]
 }
]})
ORDER.insert(ORDER.index('À la Vierge et aux saints') + 1, 'Prières aux saints')

# ---------------------------------------------------------------- Pour les prêtres et les vocations (demande de Ludwig, 6 déc. 2026)
# « Pour les prêtres » et « Pour les vocations » quittent « Au fil de la journée » pour cette rubrique ; rappel facultatif le jeudi (jour du sacerdoce).
_PV = []
for _s in NEW_SECTIONS:
    for _it in list(_s['items']):
        if _it.get('key') in ('pretres', 'vocations'): _s['items'].remove(_it); _PV.append(_it)
for _k, _L in MORE.items():
    for _it in list(_L):
        if _it.get('key') in ('pretres', 'vocations'): _L.remove(_it); _PV.append(_it)
_PV.sort(key=lambda x: ['pretres', 'vocations'].index(x['key']))
for _it in _PV:
    if _it['key'] == 'pretres': _it['days'] = [4]   # « En ce moment » le jeudi, jour du sacerdoce
NEW_SECTIONS.append({'sec': 'Pour les prêtres et les vocations', 'mom': 'maison', 'items': _PV + [
 {'key': 'rogate', 't': {'fr': 'Priez le maître de la moisson', 'en': 'Pray the Lord of the harvest'}, 'la_t': 'Rogate ergo',
  'la': ['Messis quidem multa, operárii autem pauci. Rogáte ergo Dóminum messis, ut mittat operários in messem suam. (Matth. 9, 37-38)'],
  'fr': ['La moisson est abondante, mais les ouvriers sont peu nombreux. Priez donc le maître de la moisson d’envoyer des ouvriers à sa moisson. (Matthieu 9, 37-38)']},
 {'key': 'regina-cleri', 't': {'fr': 'À Notre-Dame, Reine du clergé', 'en': 'To Our Lady, Queen of the Clergy'}, 'la_t': 'Regina cleri',
  'la': ['Regína cleri, ora pro nobis.'],
  'fr': ['Reine du clergé, priez pour nous.']},
 {'key': 'pretre-defunt', 't': {'fr': 'Pour un prêtre défunt', 'en': 'For a deceased priest'}, 'la_t': 'Pro defuncto sacerdote',
  'la': ['Deus, qui inter apostólicos sacerdótes fámulum tuum N. sacerdotáli fecísti dignitáte vigére: præsta, quǽsumus; ut eórum quoque perpétuo aggregétur consórtio. Per Dóminum nostrum Jesum Christum, Fílium tuum: qui tecum vivit et regnat in unitáte Spíritus Sancti Deus, per ómnia sǽcula sæculórum. Amen.'],
  'fr': ['Oraison du Missel :', 'Ô Dieu, qui avez élevé votre serviteur N. à la dignité sacerdotale parmi les prêtres successeurs des Apôtres, faites, nous vous en prions, qu’il soit aussi pour toujours associé à leur compagnie. Par notre Seigneur Jésus-Christ, votre Fils, qui, étant Dieu, vit et règne avec vous, en l’unité du Saint-Esprit, dans tous les siècles des siècles. Ainsi soit-il.']},
]})
ORDER.insert(ORDER.index('Pour l’Église et le Sacré-Cœur') + 1, 'Pour les prêtres et les vocations')

# ---------------------------------------------------------------- Le soir en famille (demande de Ludwig, 6 déc. 2026)
# Prière du soir en famille : UNIQUEMENT des prières traditionnelles (déjà dans l'app ou liturgiques) ; seules les consignes (« ! ») sont rédigées.
_FAM = [
 {'key': 'fam-ensemble', 'hr': [19, 23], 't': {'fr': 'La prière du soir en famille', 'en': 'Family evening prayer'}, 'fr': [
  '!Le soir, toute la famille se réunit devant le coin prière : une croix, une image de la Vierge, une bougie. Le père, ou à défaut la mère, conduit la prière ; tous répondent. Glissez la carte pour passer à la suivante.',
  'Le père : Au nom du Père, et du Fils, et du Saint-Esprit.', 'Tous : Ainsi soit-il.']},
 {'key': 'fam-merci', 't': {'fr': 'Dire merci', 'en': 'Giving thanks'}, 'fr': [
  '!Chacun, à tour de rôle, peut dire à voix haute un merci pour la journée : une joie, quelqu’un, un bienfait reçu.',
  'Tous : Mon Dieu, je vous remercie de toutes les grâces que vous m’avez accordées aujourd’hui.']},
 {'key': 'fam-pardon', 't': {'fr': 'Demander pardon', 'en': 'Asking forgiveness'}, 'fr': [
  '!Un moment de silence. Chacun repense à sa journée : ai-je bien prié ? ai-je obéi ? ai-je été doux avec mes frères et sœurs ? ai-je dit la vérité ? ai-je bien travaillé ? Si l’on s’est disputé, c’est le moment de se demander pardon.',
  'Tous : Mon Dieu, j’ai un très grand regret de vous avoir offensé, parce que vous êtes infiniment bon et que le péché vous déplaît. Je prends la ferme résolution, avec le secours de votre sainte grâce, de ne plus vous offenser et de faire pénitence.']},
 {'key': 'fam-pater', 't': {'fr': 'Notre Père et Je vous salue', 'en': 'Our Father and Hail Mary'}, 'fr': [
  '!Le père dit la première moitié, tous répondent la seconde.',
  'Le père : Notre Père, qui êtes aux cieux, que votre nom soit sanctifié, que votre règne vienne, que votre volonté soit faite sur la terre comme au ciel.',
  'Tous : Donnez-nous aujourd’hui notre pain de chaque jour. Pardonnez-nous nos offenses, comme nous pardonnons aussi à ceux qui nous ont offensés. Et ne nous laissez pas succomber à la tentation, mais délivrez-nous du mal. Ainsi soit-il.',
  'Le père : Je vous salue, Marie, pleine de grâce, le Seigneur est avec vous ; vous êtes bénie entre toutes les femmes, et Jésus, le fruit de vos entrailles, est béni.',
  'Tous : Sainte Marie, Mère de Dieu, priez pour nous, pauvres pécheurs, maintenant et à l’heure de notre mort. Ainsi soit-il.',
  'Le père : Gloire au Père, au Fils, et au Saint-Esprit.',
  'Tous : Comme il était au commencement, maintenant, et toujours, et dans les siècles des siècles. Ainsi soit-il.']},
 {'key': 'fam-intentions', 't': {'fr': 'Les intentions des enfants', 'en': 'The children’s intentions'}, 'fr': [
  '!Chaque enfant, à tour de rôle, confie à voix haute une intention : pour papa et maman, ses frères et sœurs, ses grands-parents, un ami, un malade… Les intentions du carnet de prière peuvent aussi être lues.',
  '!Pour les défunts de la famille :',
  'Le père : Donnez-leur, Seigneur, le repos éternel.', 'Tous : Et que la lumière sans déclin brille pour eux.',
  'Le père : Qu’ils reposent en paix.', 'Tous : Ainsi soit-il.']},
 {'key': 'fam-nuit', 't': {'fr': 'Confier la nuit', 'en': 'Entrusting the night'}, 'fr': [
  '!À l’ange gardien :',
  'Tous : Ange de Dieu, qui êtes mon gardien, et à qui j’ai été confié par la bonté divine, éclairez-moi, gardez-moi, dirigez-moi et gouvernez-moi. Ainsi soit-il.',
  '!À la Vierge Marie :',
  'Tous : Sous l’abri de votre miséricorde, nous nous réfugions, sainte Mère de Dieu. Ne méprisez pas nos prières quand nous sommes dans l’épreuve, mais de tous les dangers délivrez-nous toujours, Vierge glorieuse et bénie.']},
 {'key': 'fam-benir', 't': {'fr': 'Bénir les enfants', 'en': 'Blessing the children'}, 'fr': [
  '!La bénédiction de complies, à la fin de la prière du soir de l’Église :',
  'Le père : Que le Seigneur tout-puissant nous accorde une nuit tranquille et une fin parfaite.', 'Tous : Ainsi soit-il.',
  '!Puis le père, ou la mère, trace une petite croix avec le pouce sur le front de chaque enfant, en disant : « Au nom du Père, et du Fils, et du Saint-Esprit. » On peut finir en chantant ensemble le Salve Regina ou un cantique à la Vierge.']},
]
NEW_SECTIONS.append({'sec': 'Le soir en famille', 'mom': 'maison', 'items': _FAM})
ORDER.insert(ORDER.index('Matin, soir et repas') + 1, 'Le soir en famille')
