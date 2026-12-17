"""This film's own look: its name, colours and lettering. Only plain values here. What draws the pictures is in world.js.

COLORS   any of background, panel, line, quiet, muted, ink, accent, second. The rest come from channels/sports.json. In world.js
         they are k.color.ink and so on. Colours that only the picture needs can just be typed in world.js
FONTS    role: font. The kit's roles are number (headlines and numbers), label and plain (small text). More roles of your own are
         fine. A font is a file in the repo's fonts/ folder, like 'Graduate.ttf', or an installed one, like 'Barlow:bold'
CAPTION  ink, lit (the word that is being said) and edge (the outline that keeps them readable on any picture)"""
NAME = 'night-skyline'
COLORS = {'background': '#0b1430', 'panel': '#16234a', 'line': '#2c3d6e', 'ink': '#fff3dc', 'muted': '#b9c3df', 'accent': '#ffb14a', 'second': '#69c7d9'}
FONTS = {'number': 'DelaGothicOne.ttf'}
CAPTION = {}
