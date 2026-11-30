% Ave Maria de Lourdes — mélodie populaire (domaine public), relevée sur le recueil du diocèse de Mende.
% Mélodie seule, sans harmonisation. Paroles : « Les saints et les anges » (texte ancien du domaine public).
\version "2.24.0"
\header { title = "Ave Maria de Lourdes" subtitle = "Mélodie populaire" tagline = ##f }
\paper { paper-width = 110\mm line-width = 104\mm left-margin = 3\mm right-margin = 3\mm top-margin = 3\mm bottom-margin = 3\mm
         page-breaking = #ly:one-page-breaking print-page-number = ##f }
melodie = {
  \key g \major \time 3/4 \tempo 4 = 88 \partial 4
  d'4 | g' g' b' | g' g' b' | a' a' b'8( a') | g'2 d'4 |
  g' g' b' | g' g' b' | a' a' b'8( a') | g'2 \bar "||"
  \mark \markup { \small \caps Refrain }
  g'4 | c''2 c''4 | b'2 b'4 | a' a' a' | d''2 b'4 |
  c''2 c''4 | b'2 b'4 | a' a' b'8( a') | g'2 \bar "|."
}
paroles = \lyricmode {
  Les saints et les an -- ges, en chœurs glo -- ri -- eux,
  Chan -- tent vos lou -- an -- ges, ô Rei -- ne des cieux.
  A -- ve, a -- ve, a -- ve Ma -- ri -- "a !"
  A -- ve, a -- ve, a -- ve Ma -- ri -- "a !"
}
\score {
  << \new Staff { \new Voice = "m" \melodie } \new Lyrics \lyricsto "m" \paroles >>
  \layout { indent = 0\mm }
}
\score { \new Staff \with { midiInstrument = "choir aahs" } \melodie \midi { } }
