// THIS FILM: dispatch as a game show. Three drivers stand at podiums, DeepRed is the red scoreboard that drops in,
// the rounds are played out on a toy street, and the order (the yellow tile) goes to the winner.
// Staging and acting only. Reusable cast and props live in toybox.hpp. The set pieces below never read a shot or cue.
// foreground() is called twice per frame, so it depends only on timeS, shot and ch[].
#pragma once

Space facing(Space a,float yawDegrees){return turnY(a,-yawDegrees*PI/180);}   // turn a marker toward the lens
Space floorAt(float x,float z){return {{x,GROUND,z}};}

// --- The set ----------------------------------------------------------------------------------------
// A curtain in two halves at depth z. open 0 to 1 gathers them at the sides.
void drapes(float z,float open,int a,int b){
 for(int s:{-1,1})for(int i=0;i<19;i++){
   float x=s*mix(.27f+.54f*i,4.3f+.34f*i,open),dz=.10f*sinf(i*2.1f);
   band({x,GROUND,z+dz},{x,10.5f,z+dz},.37f,.33f,i%2?a:b,14);
 }
}
void stageFloor(){disk(floorAt(0,-.4f).at({0,-.10f,0}),TABLE,10.5f,7.5f,.20f,.05f,90);ring(floorAt(0,-.4f).at({0,.012f,0},PI/2),9.6f,6.7f,.03f,GOLD,90);}
void stage(){stageFloor();drapes(-4.2f,0,BACK,BACK2);}

const float PX=2.15f,PZ=-1.22f,DZ=-2.18f,DESK=GROUND+2.09f;              // podium spacing and depth, driver depth, desk height
Region wheelIcon(){return cell(art::icons,8,8,2);}
void podium(int n,float lit){                        // lit 0 to 3 lamps
 Space a=floorAt((n-1)*PX,PZ);
 block(a.at({0,1.0f,0}),driverColour[n],1.62f,2.0f,.90f,.14f,.06f);block(a.at({0,.12f,0}),PEN,1.74f,.24f,1.02f,.08f,.04f);
 block(a.at({0,2.03f,0}),SAUCER,1.80f,.13f,1.08f,.06f,.03f);
 block(a.at({0,1.22f,.46f}),SAUCER,1.02f,1.02f,.06f,.2f,.02f);decal(a.at({0,1.22f,.4935f}),.84f,.84f,wheelIcon());
 for(int i=0;i<3;i++){bool on=lit>i+.5f;ball(a.pos({(i-1)*.38f,.48f,.46f}),on?.135f:.11f,on?BULB:PEN,16);}
}
Pose contestant(int n){                              // hands resting on the desk
 Pose p;atSides(p);p.root={{(n-1)*PX,0,DZ}};p.bob=idle(n*2.f);
 for(int s:{0,1}){p.hand[s]={(s?1:-1)*.46f,DESK+.07f,.66f};p.aim[s]={(s?-1:1)*.25f,-.10f,1};}
 return p;
}
void contestantAt(int n,const Pose&p,float lit){podium(n,lit);person(driver(n),p);}
Space orderDesk(int n){return {{(n-1)*PX,DESK+.46f,PZ+.12f}};}             // where the order stands on a podium

// DeepRed: a scoreboard on two hangers. meter holds one bar per driver, 0 to 1. y lifts it out of the set.
Space boardAt(float y=0){return {{0,4.62f+y,-2.95f}};}
void deepRedBoard(Space a,const float meter[3],bool live){
 for(int s:{-1,1})rod(a.pos({s*2.1f,1.0f,0}),a.pos({s*2.1f,9,0}),.06f,PEN,12);
 block(a,DEEPRED,6.3f,2.22f,.60f,.34f,.12f);block(a.at({0,.42f,.29f}),SAUCER,3.9f,.98f,.08f,.2f,.03f);decal(a.at({0,.42f,.3335f}),3.6f,.90f,art::deepred);
 for(int i=0;i<3;i++){
   Space m=a.at({(i-1)*1.82f,-.58f,.30f});block(m,SHIRT,1.56f,.46f,.08f,.16f,.03f);
   float w=.18f+1.22f*sat(meter[i]);block(m.at({-.70f+w*.5f,0,.05f}),driverColour[i],w,.31f,.07f,.1f,.025f);
 }
 const int step=int(floorf(8*timeS));
 for(int s:{-1,1})for(int i=0;i<4;i++){bool on=live&&(i+step)%2==0;ball(a.pos({s*(2.26f+.24f*(i%2)+.22f*(i/2)),.78f-.24f*i+.0f,.32f}),.085f,on?BULB:GOLD,12);}
}
void confetti(float from,float x0){
 const int c[]={TOKEN,ALERT,VANC,VANB,VANA,SHIRT};
 for(int i=0;i<70;i++){
   float q=timeS-from-.006f*i;if(q<0)continue;
   float y=3.6f+2.6f*fract(i*.618f)-(2.9f+.8f*fract(i*.37f))*q;if(y<GROUND+.03f)y=GROUND+.03f;
   Space a=turnY({{x0+3.2f*(fract(i*.7549f)-.5f)*1.6f+.14f*sinf(4*q+i),y,-2.9f+3.2f*fract(i*.5698f)}},i+2*q).at({},5*q+i,3*q);
   block(a,c[i%6],.17f,.11f,.02f,.02f,.006f);
 }
}

// --- The host: hook and follow ----------------------------------------------------------------------
void pedestal(Space a){disk(a.at({0,.06f,0}),PEN,.62f,.62f,.12f,.04f,36);band(a.pos({0,.1f,0}),a.pos({0,1.5f,0}),.40f,.34f,SAUCER,30);disk(a.at({0,1.55f,0}),GOLD,.58f,.58f,.12f,.04f,36);}
void hookShot(){
 float t=timeS;stage();
 float open=ease(t,cue::wonder+.05f,cue::order+.05f);drapes(.0f,open,DRAPE,DRAPE2);
 for(int n=0;n<3;n++){Pose p=contestant(n);p.smile=.75f;p.brow=.5f*open;p.lids=blink({1.9f+.3f*n});
   if(n){float w=ease(t,cue::gets-.1f+.1f*n,cue::gets+.2f+.1f*n);p.hand[1]=blend(p.hand[1],{.95f,1.95f+.05f*sinf(12*t+n),.35f},w);p.aim[1]=blend(p.aim[1],{.2f+.3f*sinf(12*t+n),1,.1f},w);p.open[1]=w;}
   contestantAt(n,p,0);}
 Space d=floorAt(1.15f,2.1f);pedestal(d);
 orderTile(facing(d.at({0,2.20f+.05f*sinf(3*t)+.14f*pulse(cue::order-.05f,cue::order+.4f),0}),6),1.02f);
 Pose p;atSides(p);p.root=turnY({{-1.35f-.45f*ease(t,cue::wonder,cue::order),0,2.1f}},.10f);p.bob=idle();
 float think=ease(t,-.2f,.25f)*(1-ease(t,cue::wonder+.15f,cue::wonder+.5f)),show=ease(t,cue::wonder+.2f,cue::wonder+.65f);
 p.hand[0]=blend(p.hand[0],{-.14f,1.72f,.74f},think);p.aim[0]=blend(p.aim[0],{.45f,.75f,-.10f},think);
 p.hand[1]=blend(p.hand[1],{1.02f,1.28f,.46f},show);p.aim[1]=blend(p.aim[1],{.9f,.35f,.2f},show);p.open[1]=show;
 p.gazeX=.6f*think+.2f*show;p.turn=.22f*think+.12f*show;p.tilt=-.08f*think+.05f*show;p.brow=.6f+.3f*show;p.smile=.35f+.45f*show;p.lids=blink({.9f,2.1f});
 hostBody(p);
}
void followShot(){
 float t=timeS,cut=CUT[shot];stage();
 drapes(.0f,1-ease(t,cut+.15f,cue::more+.45f),DRAPE,DRAPE2);     // closes, so the last frame leads back into the first
 for(int n=0;n<3;n++){Pose p=contestant(n);p.smile=.8f;contestantAt(n,p,n==2?3:0);}
 Pose p;atSides(p);p.root={{0,0,2.1f}};p.bob=idle()+.03f*pulse(cut,cut+.4f);
 float w=ease(t,cut-.1f,cue::follow+.1f);
 p.hand[0]={-.62f,.86f,.94f};p.aim[0]={.55f,0,.85f};
 p.hand[1]=blend(p.hand[1],{1.0f,1.98f+.05f*sinf(13*t),.50f},w);p.aim[1]=blend(p.aim[1],{.18f+.30f*sinf(13*t),1,.15f},w);p.open[1]=w;
 p.smile=.95f;p.brow=.5f;p.tilt=-.07f+.02f*sinf(2*t);p.lids=blink({cue::more+.35f});
 bag(scaled(turnY({p.root.pos({-.52f,.90f,1.16f})},.14f),.66f));
 hostBody(p);
}

// --- It's not random: a prize wheel gets crossed out --------------------------------------------------
void wheelShot(){
 float t=timeS,a=CUT[SHOT_RANDOM];stage();
 Space c={{0,.75f,-.2f}};
 for(int s:{-1,1})rod(c.pos({s*.35f,0,-.28f}),V{s*1.15f,GROUND+.08f,-.6f},.11f,PEN,14);
 disk(floorAt(0,-.55f).at({0,.08f,0}),PEN,1.75f,.6f,.16f,.06f,44);
 float u=sat((t-a+.3f)/(cue::random-a+.3f)),roll=-11*(1-sq(1-u));
 Space w=c.at({},0,roll);
 disk(w.at({0,0,-.06f},PI/2),GOLD,1.74f,1.74f,.22f,.06f,60);
 for(int i=0;i<9;i++){
   Poly p={{0,0}};for(int j=0;j<=6;j++){float g=(i+j/6.f)*2*PI/9;p.push_back({1.58f*cosf(g),1.58f*sinf(g)});}
   Mold(p,.16f,.012f).draw(w.at({0,0,.04f}),driverColour[i%3]);
   float g=i*2*PI/9;ball(w.pos({1.64f*cosf(g),1.64f*sinf(g),.10f}),.065f,SHIRT,12);
   g+=PI/9;oval(w.at({1.05f*cosf(g),1.05f*sinf(g),.12f}),SHIRT,.16f,.16f,.04f,18);
 }
 disk(w.at({0,0,.14f},PI/2),SAUCER,.32f,.32f,.14f,.05f,32);
 Mold(smooth({{-.24f,.30f},{0,-.30f},{.24f,.30f}},.06f),.16f,.012f).draw(c.at({0,1.80f,.22f},0,.10f*sinf(30*t)*(1-u)),ALERT);
 float s=pop(t,cue::random-.04f,.20f);if(s>.1f)badge(facing({c.pos({0,0,.50f})},-10).at({},0,.10f),CROSS,2.3f*s);
}

// --- Phones -----------------------------------------------------------------------------------------
Space phoneOnTable(float buzz=0){return scaled(flat(buzz,.075f,.35f,.08f),1.42f);}
void tableTop(){table({},2.7f,2.4f);cup({{1.50f,0,-.60f}},1);plant({{-1.72f,0,-1.1f},{.55f,0,0},{0,.55f,0},{0,0,.55f}});}
void placeShot(){
 float t=timeS;tableTop();Space a=phoneOnTable();phone(a,art::order);
 float press=ease(t,cue::press-.10f,cue::press+.02f)*(1-ease(t,cue::press+.12f,cue::press+.30f));
 Space b=a.at({0,-.43f,.105f-.045f*press});
 block(b,GOOD,.68f,.21f,.09f,.085f,.03f);decal(b.at({0,0,.0465f}),.60f,.15f,art::button,DECAL);
 float in=ease(t,CUT[SHOT_PLACE]-.25f,cue::press-.14f),out=ease(t,cue::press+.22f,cue::press+.75f);
 V rest=b.pos({.12f,.0f,.055f}),tip=rest+V{.95f*(1-in)+.45f*out,.60f*(1-in)+.30f*out+.16f*(1-press)*in,.85f*(1-in)+.40f*out};
 pointer(tip,tip+V{1.7f,1.15f,3.0f},host());
 float s=pop(t,cue::press+.12f,.24f);                // the order leaves the phone
 if(s>.02f){float up=ease(t,cue::press+.12f,CUT[SHOT_PLACE+1]+.1f);orderTile(Space{a.pos({-.02f,.12f,.0f})+V{0,.35f+.95f*up,0}}.at({},-.95f),.80f*s);}
}
void offerCard(Space b,Region r,float s){
 if(s<.02f)return;b=scaled(b,s);block(b,TOKEN,1.02f,.56f,.10f,.13f,.04f);block(b.at({0,0,.045f}),SAUCER,.94f,.48f,.04f,.1f,.014f);decal(b.at({0,0,.0665f}),.88f,.44f,r);
}
void payShot(){
 float t=timeS;tableTop();Space a=phoneOnTable(.010f*sinf(90*t)*pulse(CUT[SHOT_PAY]-.15f,CUT[SHOT_PAY]+.3f));phone(a,art::offer);
 offerCard(a.at({0,.30f,.10f+.22f*ease(t,cue::pay-.08f,cue::pay+.18f)+.012f*sinf(3*t)},0,.03f),art::pay,pop(t,cue::pay-.08f,.24f));
 offerCard(a.at({0,-.32f,.10f+.22f*ease(t,cue::distance-.08f,cue::distance+.18f)+.012f*sinf(3*t+1)},0,-.03f),art::miles,pop(t,cue::distance-.08f,.24f));
}

// --- DeepRed drops in and scores -----------------------------------------------------------------------
void systemShot(){
 float t=timeS,fall=sq(1-sat((cue::land-t)/.34f)),q=t-cue::land;stage();
 float y=q>0?.32f*fabsf(sinf(9*q))*expf(-4.5f*q):6.5f*(1-fall),lit=ease(t,cue::inside+.15f,cue::inside+.3f);
 Space b=boardAt(y).at({},0,q>0?.035f*sinf(11*q)*expf(-3*q):0);
 float m[3];for(int i=0;i<3;i++)m[i]=lit*(.45f+.35f*sinf(9*t+i*2.1f));
 deepRedBoard(b,m,lit>.5f);
 for(int n=0;n<3;n++){
   Pose p=contestant(n);float up=ease(t,cue::land-.30f+.05f*n,cue::land+.05f+.05f*n);
   p.nod=-.26f*up;p.gazeY=.9f*up;p.brow=.9f*up;p.smile=.35f;p.mouth=.5f*pulse(cue::land-.1f,cue::land+.6f);p.turn=(1-n)*.18f*up;p.bob+=.09f*pulse(cue::land,cue::land+.25f);p.lids=blink({cue::jump+.1f*n});
   contestantAt(n,p,0);
 }
 V wait={0,.15f+.06f*sinf(4*t),.55f},slot=b.pos({0,.42f,.5f});         // the order hops up into the scoreboard
 float j=ease(t,cue::jump-.06f,cue::inside+.20f);V o=blend(wait,slot,j)+V{0,.9f*sinf(PI*j),.8f*sinf(PI*j)};
 if(j<.995f)orderTile(Space{o}.at({},0,-2*PI*ease(t,cue::jump,cue::inside+.15f)),1.05f*(1-.55f*j));
}
void weighShot(){
 float t=timeS;stage();
 float done=ease(t,cue::out-.15f,cue::out+.2f);const float end[]={.38f,.95f,.72f};float m[3];
 for(int i=0;i<3;i++)m[i]=mix(.5f+.38f*sinf(7*t+i*2.3f)+.1f*sinf(13*t+i),end[i],done);
 deepRedBoard(boardAt(),m,true);
 for(int n=0;n<3;n++){Pose p=contestant(n);p.nod=-.22f;p.gazeY=.9f;p.gazeX=(1-n)*.3f+.4f*sinf(3*t+n)*(1-done);p.turn=(1-n)*.2f;p.brow=.8f;p.smile=n==1?.4f+.5f*done:.35f;p.lids=blink({cue::weighs+.2f*n});contestantAt(n,p,done>.5f?0:0);}
}

// --- The rounds, on a toy street ----------------------------------------------------------------------
// Round 1: three lanes, one restaurant. The shortest line is the closest driver.
void nearShot(){
 float t=timeS;const float y=GROUND+.30f;Space c={{0,y,0}};
 block(c.at({0,-.15f,0},-PI/2),LAWN,7.0f,9.0f,.30f,.5f,.1f);
 for(int i=0;i<3;i++){float x=(i-1)*2.0f;block(c.at({x,.01f,.85f},-PI/2),ROAD,1.06f,6.1f,.04f,.2f,.012f);for(int k=0;k<8;k++)block(c.at({x,.034f,3.5f-.72f*k},-PI/2),SAUCER,.06f,.30f,.02f,.02f,.006f);}
 block(c.at({0,.014f,-1.75f},-PI/2),ROAD,5.06f,1.06f,.045f,.3f,.012f);
 Space r=scaled(c.at({0,0,-3.15f}),1.35f);burger(scaled(shop(r,art::shop,HOUSE1,WINE,false).at({0,.03f,0}),.95f));
 for(int s:{-1,1}){tree(scaled(c.at({s*2.1f,0,-3.2f}),1.1f),s+1);tree(scaled(c.at({s*2.95f,0,-2.9f}),.9f),2);for(int k=0;k<3;k++)tree(scaled(c.at({s*1.0f,0,.2f+1.35f*k}),.55f),k);}
 const float z[]={2.5f,.35f,1.5f},at[]={cue::close-.1f,cue::each,cue::driver1+.02f};
 for(int i=0;i<3;i++){
   float x=(i-1)*2.0f;Poly p=i==1?Poly{{0,.03f,z[1]-.6f},{0,.03f,-2.25f}}:rounded({{x,.03f,z[i]-.6f},{x,.03f,-1.75f},{(i-1)*.22f,.03f,-1.75f},{(i-1)*.22f,.03f,-2.25f}},.35f);
   float L=lengthOf(p),q=ease(t,at[i],at[i]+.5f),glow=i==1?ease(t,cue::road,cue::road+.2f):0;
   if(q>0)ribbon(c,p,L*q,driverColour[i],.10f+.07f*glow);
   car(scaled(turnY(c.at({x,.03f+.22f*pulse(at[i]-.12f,at[i]+.2f),z[i]}),PI),.40f),driverColour[i]);
 }
 float s=pop(t,cue::road);if(s>.02f)badge(facing({c.pos({.95f,1.55f,z[1]})},16).at({},-.35f),TICK,.95f*s);
}
// A street along x: road in the middle, homes behind. Shared by rounds 2 and 3 and the shared drop-off.
Space streetAt(){return {{0,GROUND+.30f,0}};}
void street(float travel=0){
 Space c=streetAt();
 block(c.at({0,-.15f,-.9f},-PI/2),LAWN,26,5.6f,.30f,.3f,.1f);block(c.at({0,.01f,0},-PI/2),ROAD,25.8f,2.0f,.04f,.1f,.012f);
 for(int i=0;i<22;i++)block(c.at({-11.f+i-fract(travel),.034f,0},-PI/2),SAUCER,.46f,.08f,.02f,.03f,.006f);
 block(c.at({0,.05f,-1.16f},-PI/2),SAUCER,25.8f,.22f,.10f,.05f,.02f);
}
void fastShot(){
 float t=timeS,u=sat((t-CUT[SHOT_FAST]+.3f)/(cue::you+.08f-CUT[SHOT_FAST]+.3f)),d=11*(1-powf(1-u,1.7f)),go=1-u;street(d);
 Space c=streetAt();const int walls[]={HOUSE2,HOUSE3,WALL4},roofs[]={STOOL,COAT2,WINE};
 for(int i=0;i<6;i++){float x=1.35f+11-d-2.75f*i;if(fabsf(x)>9)continue;Space h=scaled(c.at({x,0,-2.35f}),1.45f);
   if(i)house(h,i%3,walls[i%3],roofs[i%3],LEAF2);else house(h,0,HOUSE1,WINE,COAT);
   tree(scaled(c.at({x+1.38f,0,-1.85f}),.95f),i);}
 float hop=.03f*fabsf(sinf(16*t))*go;Space k=scaled(turnY(c.at({-.75f,.03f+hop,.15f}),PI/2),.66f);
 car(k,VANB,-d/(.66f*.36f),true,go<.02f);
 for(int i=0;i<4;i++){float v=fract(3.5f*t+i/4.f);if(go>.05f)oval(c.at({-2.05f-1.1f*v,.22f+.18f*v,.15f+.3f*((i%2)-.5f)}),CLOUD,.20f*(1-v)+.01f,.16f*(1-v)+.01f,.2f*(1-v)+.01f,12);}
 for(int i=0;i<3;i++){float l=1.1f*sat(go*2.2f);if(l>.05f)rod(c.pos({-2.1f-.25f*i-l,.55f+.38f*i,.5f}),c.pos({-2.1f-.25f*i,.55f+.38f*i,.5f}),.03f,SHIRT,8);}
 float s=pop(t,cue::you-.04f);if(s>.02f)pin(facing({c.pos({1.35f+11-d,0,-1.35f})},-14),icon(I_YOU),2.9f,1.0f*s);
}
void trafficShot(){
 float t=timeS;street();Space c=streetAt();const int col[]={VANB,HOUSE1,STOOL,COAT2,TOKEN,HOUSE3};
 float creep=.35f*ease(t,CUT[SHOT_TRAFFIC]-.2f,cue::traffic);
 for(int i=0;i<6;i++){float x=-2.0f+1.75f*i+creep*(1-.14f*i),jolt=.07f*pulse(cue::traffic+.08f*(5-i),cue::traffic+.08f*(5-i)+.25f);
   car(scaled(turnY(c.at({x-jolt,.03f,.1f}),PI/2),.48f),col[i],0,i==0,t>cue::traffic-.1f);}
 for(int i=0;i<7;i++)tree(scaled(c.at({-5.f+1.9f*i,0,-1.9f-.4f*(i%2)}),1.1f),i);
 float w=ease(t,cue::weather-.35f,cue::weather+.12f);
 if(w>.01f)cloud(scaled(facing({c.pos({-1.55f-2.4f*(1-w),2.30f+.04f*sinf(3*t),.1f})},36),1.25f*(.5f+.5f*w)),ease(t,cue::weather-.05f,cue::weather+.25f),t,1.75f);
 float wet=ease(t,cue::weather,cue::weather+.7f);if(wet>.02f)for(int i=0;i<4;i++)disk(c.at({-2.9f+.8f*i,.036f,.72f-.16f*(i%2)}),WATER,.30f*wet,.13f*wet,.02f,.008f,26);
}

// --- Two orders, one car ------------------------------------------------------------------------------
// An open delivery crate, 2.5 wide, its floor at a.o.
void crate(Space a){
 block(a.at({0,.06f,0}),WINE,2.6f,.12f,1.30f,.05f,.03f);
 for(int s:{-1,1}){block(a.at({0,.40f,s*.60f}),ALERT,2.6f,.74f,.12f,.1f,.04f);block(turnY(a.at({s*1.24f,.40f,0}),PI/2),ALERT,1.28f,.74f,.12f,.1f,.04f);}
}
void bundleShot(){
 float t=timeS;Space road=floorAt(0,0);
 block(road.at({0,-.10f,0},-PI/2),ROAD,16,10,.2f,.3f,.05f);
 auto drop=[&](float at){float f=sat((t-at+.34f)/.34f);return 4.6f*(1-sq(f))+(t>at?settleY(t,at,.05f):0);};
 float hit=.10f*pulse(cue::yours,cue::yours+.22f)+.10f*pulse(cue::one,cue::one+.22f);
 Space k=scaled(turnY(road.at({0,-hit*.6f,0}),PI/2),1.36f);car(k,VANB,0,false);
 Space b={{-.05f,GROUND+2.44f-hit,0}};crate(b);
 for(int i=0;i<2;i++){float at=i?cue::one:cue::yours;if(t<at-.34f)continue;
   bag(scaled(turnY(b.at({i?.58f:-.58f,.42f+drop(at),0},0,(i?-1:1)*.10f*(1-ease(t,at-.2f,at+.1f))),i?-.06f:.06f),1.02f),i?I_HOME:I_BAG);}
}
void areaShot(){
 float t=timeS,a=CUT[SHOT_AREA];street();Space c=streetAt();
 for(int i=0;i<2;i++){float x=i?1.25f:-1.25f;house(scaled(c.at({x,0,-2.35f}),1.45f),i,i?HOUSE3:HOUSE1,i?COAT2:WINE,i?STOOL:COAT);
   float s=pop(t,cue::same-.08f+.16f*i);pin(facing({c.pos({x+.35f,0,-1.40f})},16),icon(i?I_HOME:I_BAG),2.95f,1.05f*s);}
 for(int i:{-1,0,1})tree(scaled(c.at({i*2.7f,0,-2.0f}),1.0f),i+1);
 float x=-3.0f+3.1f*ease(t,a-.3f,cue::area+.45f);car(scaled(turnY(c.at({x,.03f,.15f}),PI/2),.60f),VANB,-x/(.6f*.36f));
}

// --- The winner, the choice, the runner-up --------------------------------------------------------------
void pingShot(){
 float t=timeS,cut=CUT[SHOT_PING];stage();
 for(int n:{0,2}){Pose p=contestant(n);p.turn=(1-n)*.5f;p.gazeX=(1-n)*.8f;p.smile=.35f;p.lids=blink({cut+.6f+.2f*n});contestantAt(n,p,0);}
 Pose p=contestant(1);float up=ease(t,cue::best-.15f,cue::ping-.02f),glad=ease(t,cue::ping+.10f,cue::ping+.35f),buzz=.014f*sinf(95*t)*pulse(cue::ping-.05f,cue::ping+.45f);
 p.hand[1]=blend(p.hand[1],{.60f,1.02f,.86f},up);p.aim[1]=blend(p.aim[1],{-.15f,.85f,.35f},up);
 Space f=turnY({p.root.pos(p.hand[1]+V{-.02f+buzz,.42f,.14f})},PI+.35f).at({},-.22f);
 p.nod=.12f*up;p.gazeY=-.5f*up+.3f*glad;p.gazeX=.5f*up;p.turn=.22f*up;p.smile=.3f+.65f*glad;p.brow=glad;p.lids=blink({cut+.35f,cue::ping+.75f});p.bob+=.07f*pulse(cue::ping+.02f,cue::ping+.36f);
 contestantAt(1,p,3*ease(t,cue::best-.1f,cue::ping+.1f));
 if(up>.3f)phone(scaled(f,.66f));
 for(int i=0;i<3;i++){float q=ease(t,cue::ping+.07f*i,cue::ping+.22f+.07f*i)*(1-ease(t,cue::ping+.75f,cue::ping+1.0f));if(q<.05f)continue;   // ringing
   for(int s:{-1,1}){float r=.62f+.19f*i;auto at=[&](float g){return f.o+V{s*r*cosf(g),r*sinf(g),.14f};};arc(at(-.48f),at(0)+V{s*.06f,0,0},at(.48f),.038f*q,ALERT);}}
 orderTile(orderDesk(1).at({-.40f,0,0}),.82f*pop(t,cue::ping+.05f,.26f));
}
void paddle(V hand,bool no,float s){                   // a round sign on a stick
 if(s<.05f)return;V c=hand+V{(no?1:-1)*.05f,.72f,.06f};rod(hand+V{0,-.22f,.10f},c+V{0,-.3f,-.02f},.055f,WOOD,12);badge(Space{c}.at({},0,(no?-1:1)*.06f),no?CROSS:TICK,.96f*s);
}
void chooseShot(){
 float t=timeS,cut=CUT[SHOT_CHOOSE];stage();
 for(int n:{0,2}){Pose p=contestant(n);p.turn=(1-n)*.5f;p.gazeX=(1-n)*.8f;p.smile=.35f;p.brow=.4f;p.lids=blink({cut+.5f+.2f*n});contestantAt(n,p,0);}
 Pose p=contestant(1);float yes=ease(t,cue::accept-.24f,cue::accept+.06f),no=ease(t,cue::pass_-.24f,cue::pass_+.06f);
 for(int s:{0,1}){float q=s?no:yes,lift=s?.20f*no:.20f*yes*(1-.8f*no);p.hand[s]=blend(p.hand[s],{(s?1:-1)*.98f,.86f+lift,.70f},q);p.aim[s]=blend(p.aim[s],{(s?-1:1)*.35f,.5f,.8f},q);}
 p.turn=-.28f*yes+.56f*no;p.gazeX=-.7f*yes+1.4f*no;p.tilt=.07f*yes-.14f*no;p.brow=.6f;p.smile=.45f-.30f*no;p.lids=blink({cut+.2f,cue::accept+.32f});
 contestantAt(1,p,3);orderTile(orderDesk(1),.82f);
 paddle(p.root.pos(p.hand[0]+V{0,.10f,.06f}),false,yes);paddle(p.root.pos(p.hand[1]+V{0,.10f,.06f}),true,no);
}
void nextShot(){
 float t=timeS,cut=CUT[SHOT_NEXT];stage();const float m[]={.38f,.95f,.72f};deepRedBoard(boardAt(),m,true);
 float go=ease(t,cue::goes-.02f,cue::driver+.02f);
 for(int n=0;n<3;n++){
   Pose p=contestant(n);
   if(n==1){p.turn=.34f*sinf(15*t)*pulse(cue::nope-.15f,cue::nope+.65f)+.40f*go;p.gazeX=.5f*go;p.smile=.15f+.25f*go;p.lids=blink({cut+.3f,cue::driver+.2f});
     float q=1-ease(t,cue::goes-.1f,cue::goes+.25f);p.hand[1]=blend(p.hand[1],{.86f,.96f,.78f},q);p.aim[1]=blend(p.aim[1],{-.35f,.5f,.8f},q);paddle(p.root.pos(p.hand[1]+V{0,.10f,.06f}),true,q);}
   if(n==2){float up=ease(t,cue::next-.1f,cue::driver-.05f);p.turn=-.45f*(1-go);p.gazeX=-.7f*(1-go);p.smile=.35f+.6f*ease(t,cue::driver-.1f,cue::driver+.15f);p.brow=up;p.lids=blink({cut+.7f});p.bob+=.09f*pulse(cue::driver,cue::driver+.35f);
     for(int s:{0,1}){p.hand[s]=blend(p.hand[s],{(s?1:-1)*.72f,DESK+.42f,.86f},up);p.aim[s]=blend(p.aim[s],{(s?-1:1)*.5f,.3f,.8f},up);p.open[s]=up;}}
   if(n==0){p.turn=.42f;p.gazeX=.7f;p.smile=.3f;p.lids=blink({cut+.5f,cut+1.9f});}
   contestantAt(n,p,n==1?3*(1-go):n==2?3*go:0);
 }
 V o=blend(orderDesk(1).o,orderDesk(2).o,go)+V{0,1.5f*sinf(PI*go)+settleY(t,cue::driver+.02f,.06f),.9f*sinf(PI*go)};
 orderTile(Space{o}.at({},0,-2*PI*ease(t,cue::goes+.05f,cue::driver-.05f)),.82f);
}
void matchedShot(){
 float t=timeS,cut=CUT[SHOT_MATCHED];stage();            // framed under the scoreboard, so it is left out
 float win=ease(t,cue::match-.25f,cue::match+.05f);
 {Pose p=contestant(1);p.turn=.5f;p.gazeX=.8f;p.smile=.7f;p.lids=blink({cut+.8f});
  float c=.16f*fabsf(sinf(11*t))*win;for(int s:{0,1}){p.hand[s]=blend(p.hand[s],{(s?1:-1)*(.10f+c),.98f,.80f},win);p.aim[s]=blend(p.aim[s],{0,.8f,.5f},win);}contestantAt(1,p,0);}
 Pose p=contestant(2);p.smile=.6f+.4f*win;p.brow=.4f+.6f*win;p.lids=blink({cut+.45f,cue::match+.8f});p.bob+=.10f*pulse(cue::match,cue::match+.35f)+.07f*pulse(cue::match+.4f,cue::match+.7f);p.nod=.16f*(1-win);p.gazeY=-.6f*(1-win);p.tilt=.06f*sinf(4*t)*win;
 for(int s:{0,1}){p.hand[s]=blend({(s?1:-1)*.72f,DESK+.42f,.86f},{(s?1:-1)*1.02f,2.10f+.06f*sinf(9*t+s),.35f},win);p.aim[s]=blend({(s?-1:1)*.5f,.3f,.8f},{(s?1:-1)*.25f,1,.1f},win);p.open[s]=1;}
 contestantAt(2,p,3);orderTile(orderDesk(2).at({0,.10f*pulse(cue::match,cue::match+.35f),0}),.82f+.12f*win);
 confetti(cue::match-.22f,PX);
}

// --- Not even cooked yet -----------------------------------------------------------------------------
void cookShot(){
 float t=timeS;
 block({{.2f,-1.62f,0}},SHIRT,5.6f,3.2f,3.2f,.2f,.08f);block({{.2f,-.06f,.02f}},WOOD,5.8f,.16f,3.4f,.07f,.03f);block({{-.72f,.02f,.05f},{1,0,0},{0,0,-1},{0,1,0}},PEN,2.5f,2.4f,.08f,.2f,.03f);
 Space pan={{-.72f,.16f,.05f}};
 for(int i=0;i<4;i++){float q=i*PI/2+.78f;rod(pan.pos({.35f*cosf(q),-.06f,.35f*sinf(q)}),pan.pos({1.06f*cosf(q),-.06f,1.06f*sinf(q)}),.045f,BLACK,10);}
 for(int i=0;i<14;i++){float q=i*2*PI/14,f=(.75f+.25f*sinf(17*t+i*2.4f));oval(pan.at({.96f*cosf(q),-.02f,.96f*sinf(q)}),i%2?STOOL:TOKEN,.055f,.13f*f,.055f,10);}
 revolved(pan,BLACK,{{0,0,0},{.82f,.01f,.82f},{.98f,.10f,.98f},{1.06f,.28f,1.06f},{1.02f,.30f,1.02f},{.90f,.12f,.90f},{0,.07f,0}},48);
 rod(pan.pos({-.72f,.24f,.72f}),pan.pos({-1.45f,.36f,1.55f}),.10f,BORDER,16);
 float fall=sq(sat((t-cue::even+.30f)/.32f)),y=.17f+2.4f*(1-fall),q=t-cue::even-.02f;                 // a raw patty lands in the pan
 float sq_=q<0?1:1-.25f*sinf(min(q*16,PI*2))*expf(-6*q);
 if(t>cue::even-.30f){Space m=pan.at({0,y,0},.25f*(1-fall),.15f*(1-fall));disk(m,RAWMEAT,.55f/sqrtf(sq_),.55f/sqrtf(sq_),.19f*sq_,.08f,40);
   for(int i=0;i<7;i++)oval(m.at({.36f*cosf(i*2.4f)*sqrtf((i+.5f)/7),.095f*sq_,.36f*sinf(i*2.4f)*sqrtf((i+.5f)/7)}),BLUSH,.05f,.012f,.04f,10);}
 if(q>0)for(int i=0;i<7;i++){float u=fract(.9f*q+i*.37f);if(q+.25f<u/.9f)continue;float r=.17f*sinf(PI*u)+.005f;oval(pan.at({.45f*sinf(i*2.2f)+.10f*sinf(5*u+i),.35f+1.5f*u,.30f*cosf(i*2.2f)}),CLOUD,r,r,r,14);}
 Space b={{1.42f,.06f,.15f}};block(turnY(b,-.12f).at({},-PI/2),WOOD,1.35f,2.3f,.12f,.16f,.04f);       // everything else waits on a board
 disk(b.at({-.02f,.17f,.62f}),BREAD,.40f,.40f,.20f,.08f,34);oval(b.at({.02f,.10f,-.30f}),BREAD,.43f,.36f,.43f,30);
 for(int i=0;i<9;i++)oval(b.at({.43f*sinf(i*2.4f)*.55f+.02f,.39f-.05f*(i%3),-.30f+.22f*cosf(i*2.4f)}),SHIRT,.028f,.016f,.022f,8);
 disk(b.at({-.38f,.09f,.12f}),ALERT,.19f,.19f,.06f,.02f,26);disk(b.at({-.30f,.13f,.20f},.2f),ALERT,.19f,.19f,.06f,.02f,26);oval(b.at({.36f,.12f,.18f},.1f,.2f),LEAF,.24f,.06f,.20f,16);
 orderTile(Space{{1.42f,.98f+.04f*sinf(3*t),-.80f}}.at({},-.30f,.06f),.85f);
}

void foreground(){
 switch(shot){
 case SHOT_HOOK:hookShot();break;
 case SHOT_RANDOM:wheelShot();break;
 case SHOT_PLACE:placeShot();break;
 case SHOT_SYSTEM:systemShot();break;
 case SHOT_WEIGH:weighShot();break;
 case SHOT_NEAR:nearShot();break;
 case SHOT_FAST:fastShot();break;
 case SHOT_TRAFFIC:trafficShot();break;
 case SHOT_BUNDLE:bundleShot();break;
 case SHOT_AREA:areaShot();break;
 case SHOT_PING:pingShot();break;
 case SHOT_PAY:payShot();break;
 case SHOT_CHOOSE:chooseShot();break;
 case SHOT_NEXT:nextShot();break;
 case SHOT_MATCHED:matchedShot();break;
 case SHOT_COOKED:cookShot();break;
 case SHOT_FOLLOW:followShot();break;
 }
}
// Turntables for review.py: 1 host, 2 to 4 drivers, 5 DeepRed scoreboard, 6 crate.
void solo(int n){
 Pose p;atSides(p);p.root={{0,0,0}};p.smile=.6f;
 if(n==1)hostBody(p);
 if(n>=2&&n<=4)person(driver(n-2),p);
 if(n==5){const float m[3]={.4f,.95f,.7f};deepRedBoard({{0,0,0}},m,true);}
 if(n==6)crate({{0,-.4f,0}});
}
