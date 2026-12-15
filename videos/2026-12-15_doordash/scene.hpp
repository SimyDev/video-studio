// THIS FILM: how a takeout order finds its driver. Staging and acting only. Reusable things live in toybox.hpp.
// The order is one yellow tile with a bag on it, from the first shot to the last.
// foreground() is called twice per frame, so it depends only on timeS, shot and ch[].
#pragma once

Space bigCity(){return scaled({{0,GROUND+.36f,0}},.62f);}
Space facing(Space a,float yawDegrees){return turnY(a,-yawDegrees*PI/180);}   // turn a marker toward the lens
Space floorAt(float x,float z){return {{x,GROUND,z}};}

// --- The host behind a table-top city: hook, matched, follow -----------------------------------------
const float TOP=.02f;                                // table height
Space smallCity(){return scaled({{0,TOP+.19f,.62f}},.33f);}
void cityTable(){
 Space a={{0,TOP-.10f,.62f}};
 block(a.at({},-PI/2),TABLE,3.5f,4.3f,.20f,.35f,.07f);block(a.at({0,-.16f,0},-PI/2),BORDER,3.3f,4.1f,.16f,.3f,.05f);
 for(int s:{-1,1})for(int t:{-1,1})band(a.pos({s*1.35f,-.2f,t*1.75f}),V{s*1.5f,GROUND,.62f+t*1.9f},.12f,.08f,BORDER,16);
}
void hostShots(){
 float t=timeS;Space c=smallCity();cityTable();cityBase(c);
 const float cut=CUT[shot];
 Pose p;atSides(p);p.root={{0,0,-1.88f}};p.bob=idle();
 for(int s:{0,1}){p.hand[s]={(s?1:-1)*.80f,TOP+.14f,.70f};p.aim[s]={(s?-1:1)*.25f,-.12f,1};}
 Poly loopA=roads({{RX,0,-4.6f},{RX,0,4.6f}},{-.17f,0,0}),loopB=roads({{-RX,0,4.6f},{-RX,0,-4.6f}},{.17f,0,0}),side=roads({{RX,0,4.05f},{0,0,0}},{.0f,0,.17f});
 if(shot==SHOT_HOOK){
   carOn(c,loopA,1.2f+1.9f*t,VANA);carOn(c,loopB,1.6f+1.7f*t,VANC);
   orderTile(facing(restaurantAt(c).at({0,3.15f+.12f*sinf(3*t),0}),8),1.7f+.35f*pulse(cue::order-.05f,cue::order+.5f));
   float up=ease(t,cue::wonder-.35f,cue::wonder+.1f),look_=ease(t,.35f,.7f);      // looks down at the city, then at us, hand to chin
   p.nod=.34f*(1-look_)+.04f;p.gazeY=-.8f*(1-look_)-.5f*pulse(cue::order-.1f,2.7f);p.gazeX=.25f*(1-look_);p.tilt=.10f*up;p.turn=-.05f+.10f*up;
   p.hand[1]=blend(p.hand[1],{.16f,1.72f,.84f},up);p.aim[1]=blend(p.aim[1],{-.45f,.75f,-.10f},up);
   p.brow=.3f+.7f*up;p.smile=.35f;p.lids=blink({.5f,1.6f});p.lean=.06f;
 }
 if(shot==SHOT_MATCHED){                             // a car tile and the order click together over the city
   float join=ease(t,cue::match-.42f,cue::match+.02f),hop=.12f*pulse(cue::match,cue::match+.35f);
   Space m=facing(c.at({0,3.9f+hop*2,-.2f}),-10);float gap=1.05f+1.5f*(1-join),s=1.65f;
   Space l=scaled(m.at({-gap*.80f,.25f*sinf(2.4f*t)*(1-join),0},0,-.18f*(1-join)),s),r=scaled(m.at({gap*.80f,-.25f*sinf(2.4f*t)*(1-join),0},0,.18f*(1-join)),s);
   orderTile(l);
   block(r,TOKEN,1,1,.22f,.2f,.07f);block(r.at({0,0,.105f}),SAUCER,.76f,.76f,.05f,.15f,.018f);
   car(scaled(turnY(r.at({-.02f,-.20f,.22f}),1.15f),.21f),VANC);
   if(join>.9f)badge(m.at({0,-.95f,.45f}),TICK,1.25f*pop(t,cue::match+.02f));
   carOn(c,side,lengthOf(side)*.97f*ease(t,cut-.4f,cue::match+.5f),VANC);
   float glad=ease(t,cue::match-.05f,cue::match+.3f),watch=1-glad;
   p.nod=.22f*watch;p.gazeY=-.5f*watch;p.smile=.35f+.6f*glad;p.brow=.2f+.8f*glad;p.lids=blink({cut+.45f,cue::match+.6f});p.bob+=.05f*pulse(cue::match,cue::match+.4f);
   for(int s:{0,1}){p.hand[s]=blend(p.hand[s],{(s?1:-1)*.98f,1.18f,.82f},glad);p.aim[s]=blend(p.aim[s],{(s?1:-1)*.35f,.75f,.5f},glad);p.open[s]=glad;}
 }
 if(shot==SHOT_FOLLOW){                              // dinner has arrived
   carOn(c,loopA,3.f+1.5f*(t-cut),VANB);
   float wave=ease(t,cut-.1f,cue::follow+.1f);
   p.hand[0]={-.66f,.78f,1.02f};p.aim[0]={.55f,.0f,.85f};
   p.hand[1]=blend(p.hand[1],{.98f,1.80f+.05f*sinf(13*t),.55f},wave);p.aim[1]=blend(p.aim[1],{.18f+.30f*sinf(13*t),1,.15f},wave);p.open[1]=wave;
   p.smile=.95f;p.brow=.5f;p.tilt=-.07f+.02f*sinf(2*t);p.turn=.04f;p.lids=blink({cue::more+.35f});p.bob+=.03f*pulse(cut,cut+.4f);
   bag(scaled(turnY({p.root.pos({-.66f,.82f,1.15f})},.16f),.62f));
 }
 if(shot==SHOT_HOOK){Person P=host();P.coat=HOSTBLUE;P.trim=HOSTBLUE2;Space h=person(P,p);curls(h,P);}   // v2: blue overshirt in the first scene only
 else hostBody(p);
}

// --- It's not random ---------------------------------------------------------------------------------
void dieShot(){
 float t=timeS,a=CUT[SHOT_RANDOM];table({{0,-1.5f,0}},2.3f,2.1f);
 float u=ease(t,a-.22f,cue::random-.06f),roll=(1-u)*4.6f,h=fabsf(sinf(u*PI*2.5f))*(1-u)*1.1f;
 Space d=turnY({{-1.7f*(1-u),-1.5f+.56f+h,-.5f*(1-u)}},.42f);
 die(scaled(d.at({},roll*.6f,-roll),1.12f));
 float s=pop(t,cue::random,.20f);
 if(s>.15f)badge(facing({{.72f,-.05f,.55f}},-14),CROSS,1.05f*s);
}

// --- Phones ------------------------------------------------------------------------------------------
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

// --- The machine and the balance ---------------------------------------------------------------------
void systemShot(){
 float t=timeS,fall=sq(1-sat((cue::land-t)/.34f)),y=t>cue::land?0:7.5f*(1-fall),q=t-cue::land;
 float squash=q<0?1.06f:1-.20f*sinf(min(q*13,PI*3))*expf(-6*q);
 Space a=floorAt(0,-.25f);a.o.y+=y;a=turnY(a,.06f);a.j=a.j*squash;a.i=a.i*(2-squash);a.k=a.k*(2-squash);
 float lit=ease(t,cue::inside+.18f,cue::inside+.4f);float g[3];for(int i=0;i<3;i++)g[i]=.12f+lit*(.35f+.28f*sinf(9*t+i*2.1f));
 if(y<7)machine(scaled(a,.92f),g,lit);
 for(int i=0;i<10;i++){float d=ease(q,0,.45f),an=i*.628f;if(q>0&&q<.6f)oval({{cosf(an)*(1.5f+1.3f*d),GROUND+.12f+.22f*d,-.25f+sinf(an)*(1.1f+.9f*d)}},CLOUD,.20f*(1-d*.95f)+.005f,.16f*(1-d*.95f)+.005f,.20f*(1-d*.95f)+.005f,14);}
 // The order waits in front, hops at the landing, then jumps into the hopper.
 float aside=ease(t,cue::land-.50f,cue::land-.10f); // centre stage first, then out of the machine's way
 V wait={.50f-1.92f*aside,-.62f+.07f*sinf(4*t)+.45f*pulse(cue::land,cue::land+.36f),1.75f},mouth=hopperAt(scaled(floorAt(0,-.25f),.92f));
 float j=ease(t,cue::jump-.06f,cue::inside+.20f);V o=blend(wait,mouth+V{0,-.1f,0},j)+V{0,1.5f*sinf(PI*j),0};
 if(j<.995f)orderTile(Space{o}.at({},-.05f-.5f*j,-2*PI*ease(t,cue::jump,cue::inside+.15f)),1.0f*(1-.45f*j));
}
void weighShot(){
 float t=timeS;const float g[3]={.45f+.3f*sinf(7*t),.55f+.3f*sinf(7*t+2),.5f+.3f*sinf(7*t+4)};
 Space m=scaled(floorAt(0,0),.92f);machine(m,g,1,false);                          // the balance stands on the machine
 float lean=.9f*sinf(5.2f*(t-cue::weighs)+.5f)*(1-.75f*ease(t,cue::weighs+.1f,cue::out+.35f))-.75f*ease(t,cue::weighs+.35f,cue::out+.3f);
 auto pans=balance(scaled(m.at({0,2.80f,0}),1.06f),lean);
 for(int s:{0,1}){Space p=scaled(pans[s],1.70f);pawn(turnY(p.at({0,0,0}),s?-.25f:.25f),driverColour[s?2:1],s?SKINA:SKINC,s?-1:-1);}
 orderTile(facing({m.pos({0,6.75f+.05f*sinf(3*t),0})},10),.85f);
}

// --- City shots --------------------------------------------------------------------------------------
void nearShot(){
 float t=timeS;Space c=bigCity();cityBase(c);
 const Poly way[]={roads({{-RX,0,-4.5f},{-.12f,0,0}},{0,0,-.14f}),roads({{RX,0,1.75f},{.12f,0,0}}),roads({{-RX,0,4.5f},{-.12f,0,0}},{0,0,.14f})};
 const float at[]={cue::close-.1f,cue::each,cue::each+.28f};
 for(int i=0;i<3;i++){
   const int colour=driverColour[i==0?0:i==1?1:2];float L=lengthOf(way[i]),q=ease(t,at[i],at[i]+.62f);
   bool best=i==1;float glow=best?pulse(cue::restaurant,cue::restaurant+.6f):0;
   if(q>0)ribbon(c,way[i],L*q,colour,.085f+.05f*glow);
   car(scaled(follow(c,way[i],0).at({0,.02f+.25f*pulse(at[i]-.12f,at[i]+.2f),-.12f}),.32f),colour);
 }
 orderTile(facing(restaurantAt(c).at({0,3.0f+.2f*pulse(cue::restaurant-.05f,cue::restaurant+.4f),0},-.4f),18),1.25f);
}
void fastShot(){
 float t=timeS;Space c=bigCity();cityBase(c,hide({NEIGHBOUR}));
 Poly p=roads({{.1f,0,0},{RX,0,4.05f}},{-.15f,0,0});float L=lengthOf(p),s=L*ease(t,CUT[SHOT_FAST]-.35f,cue::you+.12f);
 ribbon(c,p,s,VANB,.06f);carOn(c,p,s,VANB);
 for(int i=0;i<3;i++){float u=fract(4*t+i/3.f);Space q=follow(c,p,s).at({(i-1)*.14f,.12f,-.62f-.5f*u});if(t<cue::you)oval(q,CLOUD,.10f*(1-u)+.01f,.08f*(1-u)+.01f,.10f*(1-u)+.01f,10);}
 Space h=homeAt(c,YOU);
 pin(facing(h.at({0,0,-.1f}),-14),icon(I_YOU),2.65f+settleY(t,cue::you,.12f),1.05f);
 clockFace(scaled(facing(h.at({-2.30f,1.60f,.1f}),-14),1.75f),1+2.2f*(t-CUT[SHOT_FAST]),ALERT);
}
void trafficShot(){
 float t=timeS;Space c=bigCity();cityBase(c,hide({0,4,5,6,7,9}));
 const int colours[]={VANB,HOUSE1,STOOL,COAT2,TOKEN};
 float creep=.22f*ease(t,CUT[SHOT_TRAFFIC]-.2f,cue::traffic);
 for(int i=0;i<5;i++){                               // nose to tail, our driver at the back
   float x=-2.55f+1.12f*i+creep*(1-.16f*i),jolt=.05f*pulse(cue::traffic+.09f*(4-i),cue::traffic+.09f*(4-i)+.25f);
   car(scaled(turnY(c.at({x-jolt,.02f,.17f}),PI/2),.30f),colours[i],0,i==0,t>cue::traffic-.1f);
 }
 float w=ease(t,cue::weather-.35f,cue::weather+.12f);
 cloud(scaled(facing(c.at({-2.1f*(1-w)-1.75f,1.95f+.04f*sinf(3*t),.75f}),24),1.12f*(w*.6f+.4f)*(w>.01f?1:.01f)),ease(t,cue::weather-.05f,cue::weather+.25f),t,1.7f);
 if(w>.5f)for(int i=0;i<3;i++)disk(c.at({-1.2f+1.05f*i,.016f,.42f-.5f*(i%2)}),WATER,.26f*ease(t,cue::weather,cue::weather+.7f)+.01f,.12f*ease(t,cue::weather,cue::weather+.7f)+.01f,.02f,.008f,26);
}
void areaShot(){
 float t=timeS;Space c=bigCity();cityBase(c);
 Poly p=roads({{RX,0,-.2f},{RX,0,CX},{.0f,0,CX}},{0,0,0});
 p=rounded({{RX+.15f,0,-1.2f},{RX+.15f,0,CX+.16f},{CX,0,CX+.16f}},.22f);Poly q=rounded({{RX-.15f,0,-1.2f},{RX-.15f,0,CX+.16f},{0,0,CX+.16f}},.22f);
 float a=CUT[SHOT_AREA];ribbon(c,p,lengthOf(p)*ease(t,a-.2f,cue::area+.1f),VANB,.06f);ribbon(c,q,lengthOf(q)*ease(t,a-.2f,cue::area+.1f),VANB,.06f);
 carOn(c,rounded({{RX,0,-1.5f},{RX,0,1.6f}},.2f),1.1f+1.5f*ease(t,a-.2f,cue::area+.4f),VANB);
 int i=0;for(int n:{NEIGHBOUR,YOU}){float s=pop(t,cue::same-.08f+.16f*i++);pin(facing(homeAt(c,n).at({0,0,-.1f}),16),icon(I_BAG),2.75f,1.1f*s);}
}

// --- Two orders become one ---------------------------------------------------------------------------
void bundleShot(){
 float t=timeS;table({},2.7f,2.0f);
 float hop=.22f*pulse(cue::bundle-.05f,cue::bundle+.32f),in=ease(t,cue::another-.62f,cue::another+.06f),snug=ease(t,cue::one-.05f,cue::one+.14f);
 Space a=turnY({{-.62f*in+.06f*snug,hop,0}},.10f*(1-snug)),b=turnY({{.64f-.06f*snug+2.9f*(1-in),.35f*sinf(PI*in)*(1-in),0}},-.10f*(1-snug)-.5f*(1-in));
 bag(a);if(in>0)bag(b,I_HOME);
 if(snug>0){                                         // a red strap snaps round both
   float y=.99f+.8f*(1-snug),e=1+.35f*(1-snug);Space m={{0,y+.02f*sinf(40*t)*pulse(cue::one+.1f,cue::one+.35f),0}};
   for(int s:{-1,1}){block(m.at({0,0,s*.385f*e}),ALERT,2.28f*e,.17f,.05f,.05f,.015f);block(turnY(m.at({s*1.14f*e,0,0}),PI/2),ALERT,.80f*e,.17f,.05f,.05f,.015f);}
   block(m.at({0,0,.43f*e}),TOKEN,.34f,.30f,.09f,.07f,.025f);
 }
}

// --- Drivers -----------------------------------------------------------------------------------------
void pingShot(){
 float t=timeS,cut=CUT[SHOT_PING];
 car(scaled(turnY(floorAt(.62f,-2.35f),-1.02f),1.50f),VANB);
 Pose p;atSides(p);p.root=turnY(floorAt(-.30f,.35f).at({0,-GROUND,0}),.06f);p.bob=idle(1);
 float up=ease(t,cue::best-.15f,cue::ping-.02f),glad=ease(t,cue::ping+.10f,cue::ping+.35f),buzz=.014f*sinf(95*t)*pulse(cue::ping-.05f,cue::ping+.45f);
 p.hand[1]=blend(p.hand[1],{.52f,.98f,.92f},up);p.aim[1]=blend(p.aim[1],{-.15f,.85f,.35f},up);
 Space f=turnY({p.root.pos(p.hand[1]+V{-.06f+buzz,.42f,.12f})},PI+.25f).at({},-.22f);
 p.nod=.20f*up;p.gazeY=-.6f*up+.3f*glad;p.gazeX=.45f*up;p.turn=.16f*up;p.smile=.3f+.65f*glad;p.brow=glad;p.lids=blink({cut+.35f,cue::ping+.50f});p.bob+=.07f*pulse(cue::ping+.02f,cue::ping+.36f);
 person(driver(1),p);
 if(up>.3f)phone(scaled(f,.62f));
 for(int i=0;i<3;i++){float q=ease(t,cue::ping+.07f*i,cue::ping+.22f+.07f*i)*(1-ease(t,cue::ping+.75f,cue::ping+1.0f));if(q<.05f)continue;   // ringing
   float r=.62f+.19f*i;auto at=[&](float g){return f.o+V{r*cosf(g),r*sinf(g),.12f};};arc(at(-.48f),at(0)+V{.06f,0,0},at(.48f),.042f*q,TOKEN);}   // outer side only, clear of the face
 float s=pop(t,cue::ping+.05f,.26f);orderTile(facing({f.o+V{.66f,1.18f+.05f*sinf(3*t),.10f}},-8),.88f*s);
}
void chooseShot(){
 float t=timeS,cut=CUT[SHOT_CHOOSE];
 car(scaled(turnY(floorAt(.62f,-2.5f),-1.02f),1.50f),VANB);
 Pose p;atSides(p);p.root={{0,0,.2f}};p.bob=idle(1);float yes=ease(t,cue::accept-.22f,cue::accept+.08f),no=ease(t,cue::pass_-.22f,cue::pass_+.08f);
 for(int s:{0,1}){float q=s?no:yes,up=.16f*(s?no:yes-.8f*no);p.hand[s]=blend(p.hand[s],{(s?1:-1)*.98f,1.02f+up,.86f},q);p.aim[s]=blend(p.aim[s],{(s?1:-1)*.40f,.35f,.8f},q);p.open[s]=q;}
 p.turn=-.28f*yes+.56f*no;p.gazeX=-.7f*yes+1.4f*no;p.tilt=.07f*yes-.14f*no;p.brow=.6f;p.smile=.45f-.35f*no;p.lids=blink({cut+.2f,cue::accept+.32f});
 person(driver(1),p);
 for(int s:{0,1}){V o=p.root.pos(p.hand[s]+V{(s?1:-1)*.14f,.66f+.04f*sinf(3*t+s),.22f});badge(facing({o},3),s?CROSS:TICK,1.05f*pop(t,(s?cue::pass_:cue::accept)-.06f));}
}
void nextShot(){
 float t=timeS,cut=CUT[SHOT_NEXT];const float h=.16f,k=.84f;   // equal footing: nothing public describes a ranked list
 const int who[]={0,1,2};
 float go=ease(t,cue::goes-.02f,cue::driver+.02f);V hold[3];
 for(int i=0;i<3;i++){
   V foot={(i-1)*1.92f,GROUND+h,0};
   disk({{foot.x,GROUND+h*.5f,0}},driverColour[i],.84f,.70f,h,.06f,44);
   car(scaled(floorAt(foot.x*1.12f,-2.5f),1.0f),driverColour[i]);
   Pose p;atSides(p);p.bob=idle(i*2.f);hold[i]=foot+V{0,k*(1.16f-GROUND),k*1.25f};
   float mine=i==1?1-ease(t,cue::goes,cue::goes+.35f):i==2?ease(t,cue::next-.05f,cue::driver-.02f):0;
   for(int s:{0,1}){p.hand[s]=blend(p.hand[s],{(s?1:-1)*.50f,1.06f,.98f},mine);p.aim[s]=blend(p.aim[s],{(s?-1:1)*.40f,.25f,.85f},mine);p.open[s]=mine;}
   if(i==1){p.turn=.34f*sinf(15*t)*pulse(cue::nope-.15f,cue::nope+.65f)+.40f*go;p.gazeX=.5f*go;p.smile=.15f+.25f*go;p.brow=.2f;p.lids=blink({cut+.3f,cue::nope+.3f,cue::driver+.2f});}
   if(i==2){p.turn=-.40f*(1-go);p.gazeX=-.6f*(1-go);p.smile=.35f+.6f*ease(t,cue::driver-.1f,cue::driver+.15f);p.brow=ease(t,cue::next,cue::driver);p.lids=blink({cut+.7f,cue::goes-.2f});p.bob+=.08f*pulse(cue::driver,cue::driver+.35f);}
   if(i==0){p.turn=.38f;p.gazeX=.6f;p.smile=.3f;p.lids=blink({cut+.5f,cut+1.9f});}
   figure({foot},k,driver(who[i]),p);
 }
 V o=blend(hold[1],hold[2],go)+V{0,.38f*sinf(PI*go)+settleY(t,cue::driver+.02f,.06f),.45f*sinf(PI*go)};
 orderTile(Space{o}.at({},-.06f,-2*PI*ease(t,cue::goes+.05f,cue::driver-.05f)),.80f);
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
 // Everything else waits on a board.
 Space b={{1.42f,.06f,.15f}};block(turnY(b,-.12f).at({},-PI/2),WOOD,1.35f,2.3f,.12f,.16f,.04f);
 disk(b.at({-.02f,.17f,.62f}),BREAD,.40f,.40f,.20f,.08f,34);oval(b.at({.02f,.10f,-.30f}),BREAD,.43f,.36f,.43f,30);
 for(int i=0;i<9;i++)oval(b.at({.43f*sinf(i*2.4f)*.55f+.02f,.39f-.05f*(i%3),-.30f+.22f*cosf(i*2.4f)}),SHIRT,.028f,.016f,.022f,8);
 disk(b.at({-.38f,.09f,.12f}),ALERT,.19f,.19f,.06f,.02f,26);disk(b.at({-.30f,.13f,.20f},.2f),ALERT,.19f,.19f,.06f,.02f,26);oval(b.at({.36f,.12f,.18f},.1f,.2f),LEAF,.24f,.06f,.20f,16);
 orderTile(Space{{1.42f,.98f+.04f*sinf(3*t),-.80f}}.at({},-.30f,.06f),.85f);
}

void foreground(){
 switch(shot){
 case SHOT_HOOK:case SHOT_MATCHED:case SHOT_FOLLOW:hostShots();break;
 case SHOT_RANDOM:dieShot();break;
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
 case SHOT_COOKED:cookShot();break;
 }
}
// Turntables for review.py: 1 host, 2 to 4 drivers, 5 car, 6 bag and burger, 7 machine, 8 balance.
void solo(int n){
 Pose p;atSides(p);p.root={{0,0,0}};p.smile=.6f;
 if(n==1)hostBody(p);
 if(n>=2&&n<=4)person(driver(n-2),p);
 if(n==5)car({{0,-.6f,0}},VANB);
 if(n==6){bag({{-.7f,-.5f,0}});burger({{.7f,-.4f,0}});}
 if(n==7){const float g[3]={.4f,.8f,.6f};machine({{0,-1.7f,0}},g,1);}
 if(n==8)balance({{0,-1.5f,0}},.5f);
}
