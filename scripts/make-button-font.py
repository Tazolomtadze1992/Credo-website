"""Makes public/assets/georgian-caps.woff2, the font of the buttons, from public/assets/georgian.woff2 (Noto Sans Georgian).

In it every ordinary Georgian letter (Mkhedruli) is drawn as its capital (Mtavruli). Browsers do not do this on their own: `text-transform:
uppercase` leaves Georgian as it is, and Chrome even turns typed capitals back into ordinary letters. So the words stay ordinary text, for
search, copying and screen readers, and only their drawing changes. Used through --font-button in app/globals.css.

Run from the project's folder, after the Georgian font changes:  python3 scripts/make-button-font.py   (needs fonttools and brotli)
"""
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

SOURCE, OUT = 'public/assets/georgian.woff2', 'public/assets/georgian-caps.woff2'
STEP = 0x1C90 - 0x10D0  # from a letter to its capital

font = TTFont(SOURCE)
font = instancer.instantiateVariableFont(font, {'wdth': 100})  # every weight stays, the narrow widths go
cmap = font.getBestCmap()
letters = [c for c in range(0x10D0, 0x1100) if c + STEP in cmap]
for table in font['cmap'].tables:
    if table.isUnicode():
        table.cmap.update({c: cmap[c + STEP] for c in letters})

options = Options()
options.flavor = 'woff2'
options.layout_features = ['kern', 'mark', 'mkmk', 'ccmp', 'locl']
subsetter = Subsetter(options)
subsetter.populate(unicodes=letters + [c + STEP for c in letters])
subsetter.subset(font)
for record in list(font['name'].names):
    if record.nameID in (1, 3, 4, 6, 16):
        record.string = 'NotoSansGeorgianCaps' if record.nameID == 6 else 'Noto Sans Georgian Caps'
font.flavor = 'woff2'
font.save(OUT)
print(OUT, len(letters), 'letters')
