"""Your website is not a business card. Format, narration, shots, captions, cues and sound effects live here and nowhere else.
kit.py hands every number to the C++ engine, so a retimed cut stays in sync with poses, type and score."""
from kit import Shot, Cam, run
from voice import Voice
from brand import CHANNELS, MASCOT, outro

TITLE = 'Your website is not a business card'
SIZE = (1080, 1920)
FPS = 24
SUPERSAMPLE = 4 / 3
STYLES = ['clay']
SHADOW_SPAN = 10

# One entry per shot, in the confirmed words of the recording. voice/take.wav sets every time below.
V = Voice([
    ('hook',   'Your website is not a business card,'),
    ('losing', "and if you're treating it like one, you're losing money."),
    ('sites',  'Most small business sites look like this.'),
    ('parts',  'Your logo, a few photos, a phone number,'),
    ('about',  'and in the bio dust page nobody reads.'),
    ('visit',  'Somebody visits, looks around and leaves.'),
    ('never',  'you never even know they were there.'),
    ('sales',  'Your website should work like your best salesperson.'),
    ('open',   "It's open 24 seven,"),
    ('dayoff', 'never takes a day off,'),
    ('pull',   'and it should be pulling people in.'),
    ('offer',  'That means a clear offer right off the top.'),
    ('step',   'one obvious next step,'),
    ('quote',  'like get a free quote or book a call.'),
    ('form',   'A simple form that captures their name and email,'),
    ('ready',  "even if they're not ready to buy yet."),
    ('follow', "And follow up so those leads don't get cold."),
    ('sits',   'A business card just sits there.'),
    ('funnel', 'A lead funnel brings you customers.'),
    ('fix',    "If your site isn't bringing in leads, let's fix that."),
    ('bio',    'Link in Bio.'),
])
VOICE, DURATION = V, V.duration
S, W = V.start, V.said

# Named moments. C++ reads them as cue::press, Python as film.CUES['press'].
CUES = dict(
    isnt=W('hook', 'not'), card=W('hook', 'card'),
    treat=W('losing', 'treating'), one=W('losing', 'one'), losing=W('losing', 'losing'), money=W('losing', 'money'),
    likethis=W('sites', 'this'),
    logo=W('parts', 'logo'), photos=W('parts', 'few'), phone=W('parts', 'phone'),
    page=W('about', 'page'), nobody=W('about', 'nobody'), reads=W('about', 'reads'),
    visits=W('visit', 'visits'), looks=W('visit', 'looks'), around=W('visit', 'around'), leaves=W('visit', 'leaves'),
    never=W('never', 'never'), know=W('never', 'know'), there=W('never', 'there'),
    work=W('sales', 'work'), best=W('sales', 'best'), sales=W('sales', 'salesperson'),
    open=W('open', 'open'), allday=W('open', '24'), seven=W('open', 'seven'),
    takes=W('dayoff', 'never'), off=W('dayoff', 'off'),
    pulling=W('pull', 'pulling'), people=W('pull', 'people'), inside=W('pull', 'in'),
    clear=W('offer', 'clear'), offer=W('offer', 'offer'), top=W('offer', 'top'),
    obvious=W('step', 'obvious'), step=W('step', 'step'),
    quote=W('quote', 'quote'), book=W('quote', 'book'), call=W('quote', 'call'),
    captures=W('form', 'captures'), name=W('form', 'name'), email=W('form', 'email'),
    notyet=W('ready', 'not'), buy=W('ready', 'buy'), yet=W('ready', 'yet'),
    follow=W('follow', 'follow'), up=W('follow', 'up'), leads=W('follow', 'leads'), cold=W('follow', 'cold'),
    just=W('sits', 'just'), sits=W('sits', 'sits'),
    lead=W('funnel', 'lead'), brings=W('funnel', 'brings'), customers=W('funnel', 'customers'),
    broken=W('fix', "isn't"), lets=W('fix', "let's"), fix=W('fix', 'fix'),
    link=W('bio', 'Link'), bio=W('bio', 'Bio'), outro=outro(V),
)
C = CUES

SHOTS = [
    Shot('hook', 0, lines=('Is your website', 'a business card?'),
         cams=(Cam(yaw=10, pitch=10, width=5.6, at=(0, .95, -.5), fy=.54), Cam(yaw=-3, pitch=8, width=5.2, at=(0, .95, -.5), fy=.545))),
    Shot('losing', S('losing'),
         cams=(Cam(yaw=-18, pitch=18, width=5.4, at=(.25, .55, 0), fy=.45), Cam(yaw=-4, pitch=14, width=4.8, at=(.3, .5, 0), fy=.45))),
    Shot('sites', S('sites'), shadow=14,
         cams=(Cam(yaw=24, pitch=26, width=8.6, at=(0, -.6, -2.4), fy=.46), Cam(yaw=8, pitch=22, width=7.8, at=(0, -.6, -2.4), fy=.46))),
    Shot('parts', S('parts'),
         cams=(Cam(yaw=-14, pitch=6, width=5.3, at=(0, .05, 0), fy=.44), Cam(yaw=4, pitch=4, width=4.8, at=(0, .1, 0), fy=.44))),
    Shot('about', S('about'),
         cams=(Cam(yaw=20, pitch=8, width=4.9, at=(0, -.1, 0), fy=.44), Cam(yaw=6, pitch=5, width=4.6, at=(0, -.1, 0), fy=.425))),
    Shot('visit', S('visit'),
         cams=(Cam(yaw=8, pitch=8, width=6.4, at=(0, .0, 0), fy=.46), Cam(yaw=-6, pitch=7, width=6.0, at=(0, .0, 0), fy=.46))),
    Shot('never', S('never'),
         cams=(Cam(yaw=-16, pitch=34, width=5.8, at=(0, -1.0, .1), fy=.47), Cam(yaw=-6, pitch=28, width=5.2, at=(0, -.9, .1), fy=.47))),
    Shot('sales', S('sales'),
         cams=(Cam(yaw=16, pitch=8, width=5.9, at=(0, .1, 0), fy=.44), Cam(yaw=-2, pitch=5, width=5.0, at=(0, .2, 0), fy=.44))),
    Shot('open', S('open'), smooth=True, shadow=12,
         cams=(Cam(yaw=-12, pitch=6, width=7.6, at=(0, .35, -.5), fy=.43), Cam(yaw=2, pitch=4, width=7.0, at=(0, .35, -.5), fy=.43))),
    Shot('dayoff', S('dayoff'),
         cams=(Cam(yaw=14, pitch=8, width=4.6, at=(0, .0, 0), fy=.45), Cam(yaw=-2, pitch=5, width=4.1, at=(0, .0, 0), fy=.45))),
    Shot('pull', S('pull'), shadow=12,
         cams=(Cam(yaw=-18, pitch=18, width=7.0, at=(.3, -.5, 0), fy=.46), Cam(yaw=-6, pitch=14, width=6.2, at=(.1, -.5, 0), fy=.46))),
    Shot('offer', S('offer'), label='1', lines=('A clear offer', ''),
         cams=(Cam(yaw=14, pitch=6, width=6.2, at=(0, .0, 0), fy=.48), Cam(yaw=2, pitch=4, width=5.6, at=(0, .0, 0), fy=.48))),
    Shot('step', S('step'), label='2', lines=('One next step', ''),
         cams=(Cam(yaw=-18, pitch=10, width=5.5, at=(0, -.05, 0), fy=.485), Cam(yaw=-12, pitch=7, width=5.2, at=(0, -.05, 0), fy=.485))),
    Shot('quote', S('quote'), smooth=True,
         cams=(Cam(yaw=10, pitch=50, width=4.0, at=(.1, .1, .15), fy=.45, roll=3), Cam(yaw=0, pitch=56, width=3.6, at=(.1, .1, .2), fy=.45, roll=2))),
    Shot('form', S('form'), label='3', lines=('A simple form', ''), smooth=True,
         cams=(Cam(yaw=-12, pitch=56, width=3.9, at=(.12, .1, .2), fy=.48, roll=-4), Cam(yaw=0, pitch=64, width=3.5, at=(.16, .1, .2), fy=.48, roll=-2))),
    Shot('ready', S('ready'),
         cams=(Cam(yaw=14, pitch=7, width=6.5, at=(0, .25, 0), fy=.45), Cam(yaw=0, pitch=5, width=6.0, at=(0, .3, 0), fy=.45))),
    Shot('follow', S('follow'), label='4', lines=('Follow up', ''),
         cams=(Cam(yaw=-16, pitch=20, width=4.5, at=(0, .65, 0), fy=.50), Cam(yaw=0, pitch=14, width=4.4, at=(0, .65, 0), fy=.50))),
    Shot('sits', S('sits'),
         cams=(Cam(yaw=12, pitch=16, width=3.9, at=(0, .45, 0), fy=.47), Cam(yaw=6, pitch=14, width=3.6, at=(0, .45, 0), fy=.47))),
    Shot('funnel', S('funnel'), shadow=12,
         cams=(Cam(yaw=-14, pitch=16, width=6.8, at=(.2, -.1, 0), fy=.46), Cam(yaw=4, pitch=12, width=6.2, at=(.2, -.1, 0), fy=.46))),
    Shot('fix', S('fix'),
         cams=(Cam(yaw=14, pitch=10, width=5.2, at=(0, .95, -.5), fy=.46), Cam(yaw=2, pitch=8, width=4.8, at=(.1, .95, -.5), fy=.46))),
    Shot('bio', S('bio'),
         cams=(Cam(yaw=-8, pitch=8, width=4.4, at=(0, 1.15, -.5), fy=.46), Cam(yaw=0, pitch=7, width=4.2, at=(0, 1.15, -.5), fy=.46))),
]

ATLAS = (2048, 3072)
REGIONS = dict(                             # x, y, width, height. art.py paints them
    icons=(0, 0, 2048, 512),                # 8 by 2 grid, named in toybox.hpp
    card=(0, 512, 1000, 580), headline=(1000, 512, 1000, 520),
    freequote=(0, 1100, 1000, 200), bookcall=(0, 1300, 1000, 200),
    about=(1000, 1040, 600, 738), number=(0, 1500, 800, 180),
    form=(0, 1700, 496, 1030), typedname=(500, 1780, 380, 90), typedmail=(500, 1880, 380, 90),
    notyet=(500, 2000, 640, 280), hours=(1200, 1800, 696, 300), linkbio=(1200, 2110, 696, 300),
    plaque=(500, 2420, 800, 180), days=(0, 2750, 1792, 256),
)

# Mitch's colours, then the ones this film adds to the kit's palette.
MATERIALS = {**MASCOT, 'VISITOR': '#12998a', 'VISITOR2': '#ef6c98', 'VISITOR3': '#8e6bd0', 'DUST': '#c2ad92', 'STEP': '#c48f5c',
             'ICE': '#a9dcf5', 'ICE2': '#d8f1fb', 'GHOST': '#ddd2c2', 'SNAIL': '#e2a878'}

SFX = [
    ('tap', C['isnt'], dict(gain=.14, pitch=170)), ('pop', C['isnt'] + .02, dict(gain=.06, pitch=300)),
    ('whoosh', C['one'] - .30, dict(dur=.45, gain=.07)), ('tap', C['one'] + .10, dict(gain=.09, pitch=210)),
    *run('click', C['losing'] - .05, .10, 7, gain=.06, pitch=900, up=-45),
    *run('pop', S('sites') + .05, .09, 6, gain=.035, pitch=330, up=25), ('tap', C['likethis'], dict(gain=.10, pitch=190)),
    ('pop', C['logo'] - .03, dict(gain=.07, pitch=360)), *run('pop', C['photos'], .13, 3, gain=.06, pitch=420, up=50), ('pop', C['phone'] - .03, dict(gain=.07, pitch=600)),
    ('slide', C['nobody'] - .35, dict(dur=.6, gain=.04)), ('tap', C['reads'] - .05, dict(gain=.05, pitch=320)),
    *[('step', S('visit') + .05 + .22 * i, dict(gain=.06, pan=-.3 + .12 * i)) for i in range(3)], *[('step', C['leaves'] - .05 + .2 * i, dict(gain=.06, pan=.2 + .15 * i)) for i in range(3)],
    *run('pop', C['never'], .10, 8, gain=.03, pitch=520, up=-30), ('pop', C['know'], dict(gain=.06, pitch=300)),
    ('whoosh', C['work'] - .30, dict(dur=.4, gain=.05)), ('tap', C['work'], dict(gain=.12, pitch=200)), ('chime', C['best'] + .04, dict(gain=.05)),
    ('whoosh', S('open'), dict(dur=1.0, gain=.04)), ('pop', C['allday'] - .03, dict(gain=.08, pitch=420)),
    *run('click', C['takes'], .145, 7, gain=.07, pitch=420, up=40),
    ('hum', C['pulling'] - .10, dict(dur=.9, gain=.04, pitch=110)), ('slide', C['pulling'], dict(dur=.8, gain=.07, pan=.3)), *run('tap', C['inside'] - .1, .08, 4, gain=.06, pitch=260, up=20),
    ('whoosh', C['offer'] - .40, dict(dur=.4, gain=.06)), ('tap', C['offer'], dict(gain=.14, pitch=160)),
    ('pop', C['obvious'], dict(gain=.08, pitch=420)), ('chime', C['step'], dict(gain=.03)),
    ('click', C['quote'] + .02, dict(gain=.13, pitch=500)), ('click', C['call'] + .02, dict(gain=.13, pitch=420)),
    *run('click', C['name'] - .10, .05, 7, gain=.035, pitch=800), *run('click', C['email'] - .05, .045, 8, gain=.035, pitch=860),
    ('pop', C['notyet'] - .03, dict(gain=.06, pitch=340, pan=-.3)), ('whoosh', C['buy'] - .30, dict(dur=.5, gain=.05)), ('click', C['yet'], dict(gain=.09, pitch=480, pan=.3)),
    ('whoosh', C['follow'] - .30, dict(dur=.35, gain=.05, pan=-.3)), ('tap', C['follow'] + .05, dict(gain=.08, pitch=300, pan=-.3)),
    ('whoosh', C['up'] - .25, dict(dur=.35, gain=.05, pan=.3)), ('tap', C['up'] + .05, dict(gain=.08, pitch=340, pan=.3)), ('chime', C['leads'], dict(gain=.04)),
    *run('pop', C['lead'] - .1, .16, 5, gain=.05, pitch=520, up=-30), *run('pop', C['brings'] + .05, .25, 3, gain=.07, pitch=380, up=70), ('chime', C['customers'] + .25, dict(gain=.05)),
    ('slide', C['broken'] - .1, dict(dur=.4, gain=.04)), ('click', C['fix'], dict(gain=.14, pitch=700)), ('chime', C['fix'] + .10, dict(gain=.05)),
    ('pop', C['link'], dict(gain=.07, pitch=460)),
]
FINALE = C['bio'] + .1
