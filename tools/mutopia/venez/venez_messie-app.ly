% Venez, divin Messie — mélodie : noël du XVIe siècle (domaine public), paroles : abbé S.-J. Pellegrin (1663–1745, domaine public).
% Mélodie seule (ligne de soprano), relevée d'après l'édition à 4 voix de l'abbé Lambert (1845, domaine public) ; sans harmonisation.
\version "2.24.0"
\header { title = "Venez, divin Messie" subtitle = "Noël du XVIe siècle" tagline = ##f }
\paper { paper-width = 110\mm line-width = 104\mm left-margin = 3\mm right-margin = 3\mm top-margin = 3\mm bottom-margin = 3\mm
         page-breaking = #ly:one-page-breaking print-page-number = ##f }
refrain = {
  \partial 8 f'8 | bes'4 c''8 d''4 d''8 | ees''4. d''4 c''8 | bes'4 a'8 g'4 c''8 | bes'8( a') g' f'4 f'8 |
  bes'4 c''8 d''4 d''8 | ees''4. d''4 f''8 | d''4 d''8 c''8( bes') c'' | bes'4.~ bes'4\fermata r8 \bar "||"
}
couplet = {
  \mark \markup { \small \caps Couplets }
  c''4. bes'4 a'8 | bes'2. | c''4. bes'4 a'8 | bes'4 bes'8 ees''4 d''8 |
  c''4 f''8 ees''4 d''8 | c''4 f''8 ees''4 d''8 | c''4 bes'8 a'4 bes'8 | c''4.\fermata r8 r8 f'8 |
  bes'4 c''8 d''4 d''8 | ees''4. d''4 c''8 | bes'4 a'8 g'4 c''8 | bes'8( a') g' f'4 f'8 |
  bes'4 c''8 d''4 d''8 | ees''4. d''4 f''8 | d''4 d''8 c''8( bes') c'' | bes'4.~ bes'4\fermata r8 \bar "|."
}
melodie = { \key bes \major \time 6/8 \tempo 4. = 72 \mark \markup { \small \caps Refrain } \refrain \couplet }
paroles = \lyricmode {
  Ve -- nez, di -- vin Mes -- si -- e, Sau -- ver nos jours in -- for -- tu -- "nés ;"
  Ve -- nez, sour -- ce de vi -- e, Ve -- nez, ve -- nez, ve -- "nez !"
  "1. Ah !" des -- cen -- dez, hâ -- tez vos pas, Sau -- vez les hom -- mes du tré -- pas,
  Se -- cou -- rez -- nous, ne tar -- dez pas. Dans u -- ne pei -- "ne ex" -- trê -- me
  Gé -- mis -- sent nos cœurs af -- fli -- "gés :" Ve -- nez, Bon -- té su -- prê -- me,
  Ve -- nez, ve -- nez, ve -- "nez !"
}
\score {
  << \new Staff { \new Voice = "m" \melodie } \new Lyrics \lyricsto "m" \paroles >>
  \layout { indent = 0\mm }
}
\score { \new Staff \with { midiInstrument = "choir aahs" } \unfoldRepeats \melodie \midi { } }
