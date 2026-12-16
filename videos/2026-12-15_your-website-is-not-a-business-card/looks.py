"""Art directions. A look bundles a palette, a lens, a body language for characters, a motion
cadence, caption colours and an instrument. film.py picks one or more of these by name.

form     SOFT, PORTRAIT, BLOCK or TOY. Chooses how rig.hpp builds people (see rig.hpp).
lens     focal length as a multiple of shot width. 3 is a portrait lens, 5 is long, 14 is near-orthographic.
cadence  poses per second. 0 moves on every frame. 12 gives a stop-motion step.
fog      colour that clears the caption area. ink and accent colour the captions.
paper    background, ink, accent and pen colours for printed props drawn in art.py.

Every palette names every material. kit.py refuses to build if one is missing. To add a look, copy
the closest entry, rename it, then add its branch in light.hpp, sets.hpp, lettering.py and score.py.
"""
MATERIALS='''
HAIR HAIR2 SKINA SKINB LIPS IRIS LIGHT COAT COAT2 SHIRT
APRON PANTS SHOES GOLD LENS TRIM BLACK ACCENT TABLE BORDER
STOOL SEAT SAUCER COFFEE POT LEAF LEAF2 BASE FLOOR BOARD
PAGE METAL PEN GLASS BLUSH FRECKLE SHADE THREAD WALL ARCH
RAIL SKY SKY2 SIGN CLOUD BULB WOOD STRIPE WINE JEWEL
SCREEN DECAL'''.split()
# Streets, markers and buildings for world.hpp, one colour per look in WORLD below.
WORLD_MATERIALS='ROAD LAWN PANE WATER STEEL TOKEN GOOD ALERT HOUSE1 HOUSE2 HOUSE3 SKINC'.split()
MATERIALS+=WORLD_MATERIALS
def _look(palette,**k):
    palette.setdefault('SCREEN',palette['PAGE']); palette.setdefault('DECAL',palette['PAGE'])
    return dict(k,palette=palette)
LOOKS={
 # Dark studio, sweeping metal highlights, one cool accent. Products, tools, tech.
 'graphite':_look(dict(
    HAIR='1e2734', HAIR2='432738', SKINA='e5a583', SKINB='bb7354', LIPS='4d2428', IRIS='130f1a', LIGHT='ffffff',
    COAT='137a89', COAT2='339cac', SHIRT='e7e4d5', APRON='313e4b', PANTS='2e3747', SHOES='141c25',
    GOLD='ffbc66', LENS='184569', TRIM='83bfcc', BLACK='151e2b', ACCENT='52e2d5', TABLE='465360',
    BORDER='74818a', STOOL='353d47', SEAT='223745', SAUCER='e2e4da', COFFEE='60322a', POT='a99779',
    LEAF='316c60', LEAF2='479c7f', BASE='3b5261', FLOOR='1d2734', BOARD='122c3a', PAGE='fff3dd', METAL='b6bfc8',
    PEN='172231', GLASS='434748', BLUSH='c66c58', FRECKLE='793327', SHADE='202327', THREAD='556575',
    WALL='2a323b', ARCH='39434e', RAIL='4c5965', SKY='10151b', SKY2='2b333c', SIGN='52e2d5', CLOUD='8a97a3',
    BULB='ffe3b0', WOOD='5b4a3f', STRIPE='1b2129', WINE='a8404f', JEWEL='6ad7cb',),
    form='SOFT',lens=3.04,cadence=0,fog='#0a0d11',ink='#f4f8ff',accent='#6ae5dc',
    paper=('#f5f4e9', '#122638', '#047973', '#1751a2')),
 # Warm seamless backdrop, rounded solids, stop-motion cadence. Friendly explainers.
 'clay':_look(dict(
    HAIR='472637', HAIR2='6c3730', SKINA='f2a16e', SKINB='b8623e', LIPS='4a2622', IRIS='291830', LIGHT='ffffff',
    COAT='3758bb', COAT2='5382de', SHIRT='ffefd6', APRON='057e75', PANTS='423552', SHOES='3b3043',
    GOLD='ffbd27', LENS='326281', TRIM='81baca', BLACK='271c34', ACCENT='ff5234', TABLE='ffcd85',
    BORDER='cc7d43', STOOL='fa683b', SEAT='f89048', SAUCER='f7eee0', COFFEE='8c4435', POT='df6036',
    LEAF='49ad75', LEAF2='13876b', BASE='f0ab60', FLOOR='ffdf9c', BOARD='ec562a', PAGE='fffaf0', METAL='7d99ac',
    PEN='345071', GLASS='375464', BLUSH='f08b6c', FRECKLE='793327', SHADE='202327', THREAD='fff8db',
    WALL='f7d09a', ARCH='f9dfb4', RAIL='f2a765', SKY='f9d7a3', SKY2='fff1d0', SIGN='ff5234', CLOUD='fff8ea',
    BULB='ffe69a', WOOD='c98547', STRIPE='f4c078', WINE='c9412f', JEWEL='49b8ae',),
    form='SOFT',lens=3.04,cadence=12,fog='#fbe2ba',ink='#272d48',accent='#ad3425',
    paper=('#fffbf1', '#292c3e', '#af3528', '#354290')),
 # Near-orthographic, drafting grid, light outlines. Mechanisms and how-it-works.
 'blueprint':_look(dict(
    HAIR='326898', HAIR2='39689b', SKINA='b6e6ff', SKINB='96c9ed', LIPS='e0f5ff', IRIS='10233e', LIGHT='ffffff',
    COAT='35dbf6', COAT2='b8edff', SHIRT='c7e9ff', APRON='ffd668', PANTS='3762a0', SHOES='325999',
    GOLD='ffd446', LENS='275492', TRIM='6bcaff', BLACK='87bce9', ACCENT='ffdb54', TABLE='305b95',
    BORDER='97d9ff', STOOL='4282cb', SEAT='5689b0', SAUCER='ccf8ff', COFFEE='113b71', POT='4475af',
    LEAF='629dc5', LEAF2='5693a5', BASE='638ecc', FLOOR='1e5393', BOARD='6cb2ee', PAGE='134980', METAL='ffffff',
    PEN='ffdc58', GLASS='a3daff', BLUSH='3b70aa', FRECKLE='16233e', SHADE='334d78', THREAD='cfe6ff',
    WALL='1d4d90', ARCH='2f66ab', RAIL='5f9bd8', SKY='0b2c63', SKY2='123f84', SIGN='ffdb54', CLOUD='9fd0f5',
    BULB='ffe994', WOOD='4a82bd', STRIPE='2a5ea3', WINE='8fd4ff', JEWEL='5fe0ff',),
    form='SOFT',lens=14.0,cadence=0,fog='#092859',ink='#f4faff',accent='#ffdf65',
    paper=('#103d76', '#f8faff', '#ffdb65', '#ffdf71')),
 # Cream paper, ink contours, halftone shade, one spot colour. Editorial, punchy.
 'print':_look(dict(
    HAIR='26242b', HAIR2='27252a', SKINA='ffdfb7', SKINB='efad79', LIPS='542326', IRIS='231e1d', LIGHT='ffebd2',
    COAT='d73522', COAT2='eb573d', SHIRT='ffedcd', APRON='333239', PANTS='2c2930', SHOES='29252a',
    GOLD='f8b23f', LENS='44444c', TRIM='305061', BLACK='25242b', ACCENT='de3b26', TABLE='f4cb8e',
    BORDER='251f26', STOOL='df3624', SEAT='332f32', SAUCER='fce8c6', COFFEE='602e20', POT='e23923',
    LEAF='395952', LEAF2='3d7868', BASE='242127', FLOOR='d3b080', BOARD='ce4124', PAGE='feebd3', METAL='8e877d',
    PEN='2c2835', GLASS='3d4b4c', BLUSH='f2a077', FRECKLE='a8542f', SHADE='3a333b', THREAD='ffebc8',
    WALL='f3dfb2', ARCH='e9cf9b', RAIL='d8b880', SKY='f7ebcc', SKY2='fbf3dd', SIGN='de3b26', CLOUD='fdf6e3',
    BULB='f8b23f', WOOD='c9974f', STRIPE='e6cd9c', WINE='b92a1d', JEWEL='4f7f72',),
    form='SOFT',lens=3.04,cadence=0,fog='#f7ebcd',ink='#211e21',accent='#ba2c19',
    paper=('#fbeacc', '#25212a', '#c2341e', '#272839')),
 # Sunlit terrace, faceted low-poly people, coral and teal. Lifestyle, travel, food.
 'riviera':_look(dict(
    HAIR='32222a', HAIR2='28172a', SKINA='ae6145', SKINB='e7a576', LIPS='69282c', IRIS='231624', LIGHT='fff8e8',
    COAT='fff5dc', COAT2='ffe8b9', SHIRT='fff9e8', APRON='197778', PANTS='174459', SHOES='7c3b28',
    GOLD='ffb326', LENS='2189ac', TRIM='cff2eb', BLACK='14313d', ACCENT='e63827', TABLE='ffe5ad',
    BORDER='9d4b29', STOOL='de7937', SEAT='288383', SAUCER='ffeecc', COFFEE='713118', POT='d85735',
    LEAF='337647', LEAF2='85b84f', BASE='ecb066', FLOOR='f0b470', BOARD='d64721', PAGE='fff5df', METAL='9fbcc2',
    PEN='073d4a', GLASS='24465a', BLUSH='e08057', FRECKLE='f3aa54', SHADE='3a1c2b', THREAD='e8ab67',
    WALL='f7cc9a', ARCH='ffedc6', RAIL='fffcdd', SKY='49bbde', SKY2='96e9fa', SIGN='f96525', CLOUD='fffaeb',
    BULB='fffdfa', WOOD='e28a42', STRIPE='eba25c', WINE='e42e1b', JEWEL='64e5cb',),
    form='PORTRAIT',lens=3.018,cadence=0,fog='#c8eff4',ink='#0a3846',accent='#bc321e',
    paper=('#fff6de', '#094552', '#da351b', '#1751a2')),
 # Neon night, boxes only, pixel lettering, stepped poses. Games, dev tools, youth.
 'voxel':_look(dict(
    HAIR='ebdfed', HAIR2='332541', SKINA='b66848', SKINB='ffb598', LIPS='582638', IRIS='171629', LIGHT='ffffff',
    COAT='ffbe16', COAT2='ffed86', SHIRT='f2ffed', APRON='4262ac', PANTS='232441', SHOES='4a48a2',
    GOLD='ffd638', LENS='5ec4fa', TRIM='35fff6', BLACK='1b122e', ACCENT='ff5265', TABLE='594188',
    BORDER='211a44', STOOL='513696', SEAT='ac57a8', SAUCER='f9e6da', COFFEE='51263f', POT='cb6296',
    LEAF='21e6ae', LEAF2='8affc1', BASE='200f45', FLOOR='2d1a53', BOARD='11cbd7', PAGE='dff5ff', METAL='b4a8e2',
    PEN='201d43', GLASS='332942', BLUSH='ea7867', FRECKLE='bb3355', SHADE='c56bcf', THREAD='b279c0',
    WALL='26174e', ARCH='58284e', RAIL='804081', SKY='251347', SKY2='432558', SIGN='ff5bb2', CLOUD='33fff8',
    BULB='f3ffc1', WOOD='996a8a', STRIPE='503783', WINE='ee2951', JEWEL='79aefa',),
    form='BLOCK',lens=5.35,cadence=12,fog='#1a1036',ink='#fff5df',accent='#4bf7fa',
    paper=('#eeefff', '#1e1c49', '#7935b8', '#3741ad')),
 # Carved wooden toys with grain and brass pins. Craft, kids, small business.
 'woodshop':_look(dict(
    HAIR='31212a', HAIR2='974927', SKINA='e8ad76', SKINB='ffcc93', LIPS='672f2d', IRIS='241a1d', LIGHT='fff6d7',
    COAT='1b655e', COAT2='369188', SHIRT='ffeed2', APRON='f99746', PANTS='424d47', SHOES='67392d',
    GOLD='ffc34f', LENS='287a77', TRIM='ccded1', BLACK='3d2b26', ACCENT='c34820', TABLE='e4aa66',
    BORDER='a35c34', STOOL='9d4f28', SEAT='3e9382', SAUCER='ffdfa7', COFFEE='6f412b', POT='bb352a',
    LEAF='678741', LEAF2='9ac065', BASE='f0bb76', FLOOR='bc743e', BOARD='237264', PAGE='fff5d4', METAL='c98542',
    PEN='234e49', GLASS='594037', BLUSH='e5764e', FRECKLE='ad4c32', SHADE='402127', THREAD='bc7641',
    WALL='f5cb89', ARCH='de965a', RAIL='ad6738', SKY='bde3d2', SKY2='6dc1c9', SIGN='ffc54b', CLOUD='f9f1d1',
    BULB='fff1be', WOOD='b76c3e', STRIPE='db9753', WINE='c14026', JEWEL='ceb84f',),
    form='TOY',lens=3.84,cadence=12,fog='#ffe6b9',ink='#402819',accent='#12624f',
    paper=('#fff1c7', '#48321b', '#b2361b', '#165454')),
 # Night skyline, brass and velvet, moonlit rims. Luxury, finance, events.
 'deco':_look(dict(
    HAIR='221725', HAIR2='f4d7a7', SKINA='f1c5a5', SKINB='b77559', LIPS='441b23', IRIS='170f1c', LIGHT='ffffff',
    COAT='17121e', COAT2='4c293a', SHIRT='fff4d7', APRON='2d1d2c', PANTS='161420', SHOES='191220',
    GOLD='e9ad53', LENS='306480', TRIM='d9b777', BLACK='140e1d', ACCENT='cba162', TABLE='422333',
    BORDER='b78a4e', STOOL='2c1829', SEAT='17131e', SAUCER='ffe0a3', COFFEE='481810', POT='c5904f',
    LEAF='1e4b4a', LEAF2='4fa591', BASE='211c2b', FLOOR='221526', BOARD='c9984d', PAGE='fff1cf', METAL='b2a696',
    PEN='191221', GLASS='322234', BLUSH='e6947c', FRECKLE='693426', SHADE='3a2031', THREAD='40273c',
    WALL='311622', ARCH='59313e', RAIL='69343d', SKY='17112b', SKY2='b16057', SIGN='eeb752', CLOUD='ffffeb',
    BULB='ffe8af', WOOD='67232b', STRIPE='634135', WINE='961632', JEWEL='86cebc',),
    form='PORTRAIT',lens=3.018,cadence=0,fog='#1d0f1d',ink='#fff3d3',accent='#f4bd6a',
    paper=('#fff2dc', '#321725', '#941536', '#272839')),
}
WORLD=dict(
 #          ROAD   LAWN   PANE   WATER  STEEL  TOKEN  GOOD   ALERT  HOUSE1 HOUSE2 HOUSE3 SKINC 
 graphite  ='2b333d 2f5a50 1a2733 3fa9d8 a9b6c2 ffbc4a 3fcf8e ff5a4d cfd3cf 8c99a6 5d7486 7d4a35',
 clay      ='8d88a6 a8d489 4a4a68 4fb2ec c3ced6 ffb62e 35a865 e2301f fff0d8 f6b89c a9d4e6 8a5338',
 blueprint ='1b4c8c 2f6cae 0f3a74 7fe3ff b8dcf7 ffd95a 8ff0d0 ff9f6b 6fa8dd 5590cc 86bdea 7aaed6',
 print     ='6b6460 c9c89a 2b2a30 5f8f94 a9a296 f8b23f 3d7868 de3b26 fbe9c6 f0c48c d9d3b8 9c5f3d',
 riviera   ='c9b79a 9cc85e 24465a 35b6d8 a9c4c9 ffb326 2f9e62 e63827 fff3dc f7c08a bfe3e6 8a5232',
 voxel     ='3a2a66 1f9e86 1d1440 3fb8ff b4a8e2 ffd638 21e6ae ff3d5e f0d9ff ff8fb8 6aa5ff 9a5b4a',
 woodshop  ='8f6b52 a7b968 594037 6fb3b0 c9b08c ffc34f 5f8f4a c34820 fbe0b0 e9a66a a9c7b0 8f5a3a',
 deco      ='2a1c30 1f4f48 120c1c 4f8fa8 b2a696 e9ad53 4fa591 b5203f e8cfa0 a8653f 5b3a4f 7d4830',
)
for _n,_c in WORLD.items(): LOOKS[_n]['palette'].update(zip(WORLD_MATERIALS,_c.split()))
