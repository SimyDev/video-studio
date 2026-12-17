"""This film's own look: its name, colours and lettering. The kit reads it before anything is drawn, so every chart, caption
and source line follows it. Only plain values here. What draws the pictures goes in a file of its own.

COLORS   any of background, panel, line, quiet, muted, ink, accent, second. The rest come from channels/sports.json
FONTS    role: font. The kit's roles are number (headlines and numbers), label and plain (small text). More roles of your own are
         fine. A font is a file in the repo's fonts/ folder, like 'Graduate.ttf', or an installed one, like 'Barlow:bold'
CAPTION  ink, lit (the word that is being said) and edge (the outline that keeps them readable on any picture)"""
NAME = 'sports-data'
COLORS = {}
FONTS = {}
CAPTION = {}
