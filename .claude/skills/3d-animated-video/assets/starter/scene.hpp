// THIS FILM. Cast, staging and performance. Replace everything here for a new film.
// foreground() is called twice per frame (shadow map, then picture), so it must depend only on
// timeS, shot, look and ch[]. No randomness and no state carried between frames.
#pragma once
Person maker(){
 Person p;p.cut=BUN;p.top=BIB;p.extras=STUDS|LASHES;p.accent=GOLD;p.skin=SKINB;
 p.inner=look==DECO?BOARD:APRON;   // casting can change per look, here to keep the bib readable on black
 return p;
}
// Shared by every shot, so the prop never jumps at a cut.
Space listAt(){return flat(.1f,.0f,.42f,.06f);}

void makerAtTable(){
 Person who=maker();
 Pose p;p.root={{0,0,-1.75f}};
 float t=timeS,say=talk({{2.0f,2.75f},{2.8f,3.6f}});
 float point=ease(t,1.95f,2.5f)-ease(t,3.7f,4.2f);       // one hand lifts to make the point
 p.bob=idle();p.lean=.10f+.07f*pulse(1.5f,4.2f);
 p.turn=.10f*sinf(1.3f*t)-.12f*point;p.tilt=.05f*sinf(1.7f*t+.6f);
 p.nod=.30f*(1-ease(t,1.15f,1.75f))+.10f*pulse(3.4f,4.0f);  // reads the list, then looks up
 p.gazeY=-.9f*(1-ease(t,1.05f,1.5f));
 p.lids=blink({1.3f,2.78f,3.75f});p.mouth=say;p.smile=.35f+.5f*ease(t,3.2f,3.7f);p.brow=.9f*point;
 p.hand[0]={-.50f,.20f,1.05f};
 p.hand[1]={mix(.46f,.76f,point),mix(.20f,.84f,point),mix(1.05f,1.02f,point)};
 p.aim[1]={-.22f,mix(-.12f,.75f,point),1-.45f*point};p.open[1]=point;
 chair(p.root);person(who,p);
}
void foreground(){
 table({});
 Sheet list=clipboard(listAt());
 cup({{1.42f,0,-.42f}},1);
 if(shot!=SHOT_DONE){plant({{-1.35f,0,-.72f},{.55f,0,0},{0,.55f,0},{0,0,.55f}});makerAtTable();}
 if(shot==SHOT_DONE){
   float in=ease(timeS,CUT[SHOT_DONE],cue::arrive),out=ease(timeS,cue::lift,DURATION-.1f);
   V tip=list.point(ch[PEN_X],ch[PEN_Y],.012f+.30f*(1-in)+.22f*out)+V{1.5f*(1-in)+.75f*out,0,.28f*(1-in)};
   writingHand(tip,maker());
 }
}
// Turntables for review.py: solo(1) is the cast, higher numbers are props.
void solo(int n){
 if(n==1){Pose p;atSides(p);p.root={{0,0,0}};person(maker(),p);}
 if(n==2){Pose p;p.root={{0,0,0}};chair(p.root);person(maker(),p);}
 if(n==3)clipboard({{0,.2f,0}});
}
