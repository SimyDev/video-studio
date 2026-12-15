# Characters

A `Person` is who they are. A `Pose` is what they are doing this instant. `person(who, pose)` draws them and returns the head's Space. The look decides the construction: SOFT, PORTRAIT, BLOCK or TOY.

## Casting

```cpp
Person owner(){
 Person p;
 p.skin=SKINB; p.hair=HAIR; p.coat=COAT; p.trim=COAT2; p.inner=SHIRT; p.accent=WINE; p.pants=PANTS;
 p.cut=QUIFF;                       // BALD CROP QUIFF BUN BOB AFRO WAVES LONGHAIR
 p.extras=MOUSTACHE|BOWTIE;         // GLASSES BEARD MOUSTACHE BEANIE CAP HEADPHONES STUDS HOOPS
                                    // HEADBAND FLOWER FRECKLES SCARF BOWTIE NECKLACE LASHES
 p.top=JACKET;                      // TEE JACKET BIB HOODIE
 p.build=1.08f;                     // .88 slight to 1.15 broad
 return p;
}
```

- Make two people differ in silhouette first (hair, hat, shoulders), then in colour. Squint at the contact sheet. They should still be two people.
- Use different `coat` materials: `COAT` for one, `APRON` or `WINE` for the other.
- Skin is `SKINA`, `SKINB` or `SKINC`, hair `HAIR` or `HAIR2`. For another tone, add a material in `film.MATERIALS`, so each look can tune it.
- Show the cast with `solo(1)` and `python3 review.py turn 1` before staging.
- `chestOf(pose)` is a Space on the front of the chest, for a badge or name tag.
- The rig is life size. For a small person in a model city use `figure(feet, .25f, who, pose)`, or the simpler `pawn`.
- For a feature the rig lacks, take the Space that `person()` returns and attach geometry to it. Head half-widths are about .67, .45, .64 and .63 for SOFT, PORTRAIT, BLOCK and TOY.

## Posing

`pose.root` is where the person is and which way they face (`root.k`). Turn them with `turnY`. Index 0 is the -x side of the root, index 1 the +x side.

**Seated**: `root.o.y=0`, and draw `chair(p.root)`. At a table, put the root 1.75 to 2.4 from the table centre. For two people facing each other:

```cpp
p.root = turnY({{-2.43f, 0, -.55f}},  1.136f);   // left person, turned toward the right and a little to camera
q.root = turnY({{ 2.43f, 0, -.55f}}, -1.136f);   // right person
```

Turning them fully to face each other shows two profiles. About 65 degrees keeps both faces visible.

**Standing**: `atSides(p)` sets relaxed arms and standing legs. Override a hand afterwards for a gesture. Without a table, `elbowFloor` must be -9, which `atSides` and `stride` set.

**Walking**: `stride(p, phase, length)`. Feet stay planted if the root advances `4*length` per unit of phase:

```cpp
float phase = (timeS-CUT[SHOT_WALK])*.85f;               // cycles per second
p.root = turnY({{-2.5f + 4*.56f*phase, 0, 0}}, PI/2);    // walking toward +x
stride(p, phase, .56f);
```

Hands are wrist targets in root space. Elbows solve themselves and bend down and back. Keep a target within 1.45 units of the shoulder. Further than that stretches the forearm. `aim` is where the fingers point, `open` spreads them.

| Pose | hand (right side, +x) | aim |
| --- | --- | --- |
| Resting on a table | {.40, .20, 1.05} | {-.2, -.12, 1} |
| Open palm, making a point | {.76, .84, 1.02} | {-.2, .75, .55} |
| Presenting to the side | {1.05, .75, .75} | {.6, .2, .6} |
| Hand on chest | {.12, .62, .52} | {-1, .2, .1} |
| Holding a phone to read | {.22, .55, .95} | {-.3, .8, .3} |
| Waving | {.85, 1.6 + .08 sin(14t), .5} | {.1, 1, .2} |

## Acting

```cpp
float t=timeS;
p.bob   = idle(phase);                              // breath. Give each person a different phase
p.lean  = .10f+.08f*pulse(1.2f,4.8f);               // toward the other person while speaking
p.mouth = talk({{1.7f,2.3f},{2.4f,3.6f}});          // one range per phrase
p.lids  = blink({.5f,2.7f,4.1f});                   // every 2 to 4 s, and on a change of gaze
p.nod   = .18f*pulse(3.5f,4.2f);                    // agreement, right after the other person's line
p.turn  = .3f*ease(t,3.7f,4.4f);                    // look at the object before the hand moves
p.gazeX = .8f*ease(t,3.55f,3.8f);                   // eyes lead the head by about .15 s
p.smile = .35f+.5f*ease(t,9.6f,10.3f);              // change expression once per shot, where it counts
p.brow  = pulse(2.9f,3.7f);
```

Order of a believable action: eyes, head, torso, hand, contact, sound. Offset each by .1 to .15 s.

Two people in one shot: when one speaks, the other leans in slightly and stops gesturing. Both moving at once splits attention.

## Hands in inserts

`writingHand(tip, who)` draws a hand holding a pen with the forearm running out of frame. Move `tip` with `Sheet::point`. For a hand pushing, pointing or pressing, draw a sleeve and a palm:

```cpp
V wrist = button.pos({0,.25f,.5f});
band(wrist+V{0,.5f,3.f}, wrist, .25f, .13f, COAT);   // forearm from below frame. Use link() for BLOCK
palm(wrist, unit(button.o-wrist), {0,1,0}, SKINA, .2f);
```

Bring a hand in from the edge of frame nearest its owner, and take it out once it has done its job so the result is visible.
