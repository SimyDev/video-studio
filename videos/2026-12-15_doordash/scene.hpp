// THIS FILM: follow the ticket. The order is a paper slip. The phone prints it, a red crane called DeepRed carries it from
// driver to driver, and it ends as a bag at the door. Staging and acting only. Shared toys live in toybox.hpp.
// foreground() is called twice per frame, so it depends only on timeS, shot and ch[].
#pragma once

Space facing(Space a,float yawDegrees){return turnY(a,-yawDegrees*PI/180);}   // turn a marker toward the lens
Space floorAt(float x,float z){return {{x,GROUND,z}};}
V inRoot(const Space&r,V d){return {dot(d,r.i),dot(d,r.j),dot(d,r.k)};}
void slab(V c,int m,float w,float l,float h=.12f,float r=.1f){block(Space{c}.at({},-PI/2),m,w,l,h,r,.03f);}   // lies flat, centre at c
void wall(V c,int m,float w,float h,float turn_=0){block(turnY({c},turn_),m,w,h,.3f,.05f,.03f);}
void room(int wallM,int floorM,float z=-2.6f){
 wall({0,4.f,z},wallM,20,13);slab({0,GROUND-.08f,0},floorM,20,12,.16f);
 block({{0,GROUND+.20f,z+.19f}},SAUCER,20,.40f,.10f,.04f,.02f);
}

void hostBlue(const Pose&p){Person P=host();P.coat=HOSTBLUE;P.trim=HOSTBLUE2;Space h=person(P,p);curls(h,P);}   // the owner asked for blue in v2

// --- The ticket --------------------------------------------------------------------------------------
// 1 wide, 1.5 tall, facing a.k, with a torn lower edge. The same slip from the phone to the kitchen.
void ticket(Space a,Region face_=art::ticket,int trim=ALERT){
 Poly p={{.5f,.75f},{-.5f,.75f},{-.5f,-.70f}};
 for(int i=0;i<8;i++){p.push_back({-.5f+(i+.5f)/8,-.78f});if(i<7)p.push_back({-.5f+(i+1.f)/8,-.70f});}
 p.push_back({.5f,-.70f});
 Mold(p,.05f,.012f).draw(a,SAUCER);
 block(a.at({0,.61f,-.002f}),trim,1.03f,.30f,.075f,.03f,.015f);
 decal(a.at({0,.0f,.0385f}),.96f,1.44f,face_);
}

// --- DeepRed, the crane -----------------------------------------------------------------------------
// The mast stands on base. The jib points to -x, and swing brings its tip toward the viewer. reach is how far out the hook
// hangs, hookY its height in the world. Returns the point where a ticket is clamped.
void hookAt(V top,V p){                                                          // cable, pulley block and clamp
 for(int s:{-1,1})rod(top+V{s*.09f,0,0},p+V{s*.09f,.62f,0},.022f,BLACK,8);
 block({p+V{0,.52f,0}},GOLD,.46f,.36f,.28f,.1f,.05f);disk(Space{p+V{0,.52f,.15f}}.at({},PI/2),BLACK,.10f,.10f,.05f,.02f,20);
 rod(p+V{0,.36f,0},p+V{0,.10f,0},.045f,STEEL,12);block({p+V{0,.02f,0}},BLACK,.44f,.20f,.20f,.06f,.04f);
}
V crane(Space base,float swing,float reach,float hookY,float tall=7.2f){
 const float r=.27f;
 block(base.at({0,.2f,0}),PEN,1.5f,.4f,1.5f,.12f,.06f);
 for(int s:{-1,1})for(int u:{-1,1})rod(base.pos({s*r,.3f,u*r}),base.pos({s*r,tall,u*r}),.065f,DEEPRED,10);
 for(int i=0;i*.75f<tall-.9f;i++){float y=.5f+.75f*i,f=i%2?1:-1;for(int u:{-1,1})rod(base.pos({-f*r,y,u*r}),base.pos({f*r,y+.72f,u*r}),.035f,DEEPRED2,8);}
 Space j=turnY(base.at({0,tall,0}),swing);
 block(j.at({.02f,-.42f,.34f}),DEEPRED,.95f,.95f,.85f,.16f,.07f);block(j.at({-.02f,-.36f,.78f}),PANE,.66f,.52f,.05f,.1f,.02f);   // cab
 const float L=5.f;
 for(int u:{-1,1})rod(j.pos({1.5f,.20f,u*.2f}),j.pos({-L,.20f,u*.2f}),.06f,DEEPRED,10);
 rod(j.pos({.9f,.72f,0}),j.pos({-L+.5f,.72f,0}),.06f,DEEPRED,10);
 for(int i=0;i<9;i++){float x=.7f-.58f*i;for(int u:{-1,1}){rod(j.pos({x,.20f,u*.2f}),j.pos({x-.29f,.72f,0}),.032f,DEEPRED2,8);rod(j.pos({x-.29f,.72f,0}),j.pos({x-.58f,.20f,u*.2f}),.032f,DEEPRED2,8);}}
 block(j.at({1.35f,.0f,0}),PEN,.7f,.8f,.7f,.08f,.04f);ball(j.pos({0,1.0f,0}),.15f,BULB,18);rod(j.pos({0,.7f,0}),j.pos({0,.95f,0}),.05f,PEN,8);
 Space s=j.at({-1.95f,.52f,.30f});block(s,DEEPRED2,2.55f,.80f,.12f,.14f,.04f);block(s.at({0,0,.06f}),SAUCER,2.38f,.63f,.06f,.1f,.02f);decal(s.at({0,0,.0935f}),2.2f,.55f,art::deepred);
 V t=j.pos({-reach,.12f,0});block({t,j.i,j.j,j.k},BLACK,.5f,.18f,.5f,.05f,.03f);
 V p={t.x,hookY,t.z};hookAt(t,p);return p;
}
Space hung(V clamp,float s,float sway=0){return scaled(Space{clamp}.at({0,0,0},0,sway).at({0,-.70f*s,.0f}),s);}   // a ticket under the clamp

// --- A driver up through the sunroof ----------------------------------------------------------------
// The car's own scale sets the size. Returns the driver's root, so hands and props can be placed in it.
Space rootIn(Space a){return scaled(a.at({0,.52f,-.34f}),.5f).at({0,-GROUND,0});}
Space crew(Space a,int n,Pose p,float roll=0,bool braking=false){
 car(a,driverColour[n],roll,false,braking);
 block(a.at({0,1.76f,-.32f},-PI/2),BLACK,1.0f,.84f,.10f,.2f,.03f);
 Space r=rootIn(a);{Inside g(r);p.root={};p.seated=false;p.elbowFloor=-9;person(driver(n),p);}
 return r;
}
Pose riding(){                                                                   // hands on the edge of the roof
 Pose p;atSides(p);for(int s:{0,1}){p.hand[s]={(s?1:-1)*.66f,.62f,.58f};p.aim[s]={(s?-1:1)*.15f,-.25f,1};}return p;
}

// --- Home ------------------------------------------------------------------------------------------
void hookShot(){
 float t=timeS;room(ROOM,WOOD,-2.5f);
 slab({0,GROUND+.02f,.6f},MUSTARD,5.6f,3.6f,.06f,.5f);
 // Sofa
 slab({0,-1.15f,-.55f},APRON,4.5f,2.0f,.9f,.25f);for(int s:{-1,1}){block({{s*.98f,-.66f,-.35f}},LEAF2,1.92f,.36f,1.75f,.16f,.1f);block({{s*.98f,.25f,-1.25f},{1,0,0},{0,1,0},{0,0,1}},LEAF2,1.92f,1.75f,.42f,.3f,.14f);block({{s*2.25f,-.55f,-.5f}},APRON,.55f,1.6f,2.1f,.24f,.14f);}
 block(Space{{-1.45f,.02f,-.75f}}.at({},-.25f,.25f),TOKEN,.95f,.95f,.34f,.22f,.15f);
 // Lamp and picture
 rod({-2.35f,GROUND,-1.9f},{-2.35f,2.35f,-1.9f},.05f,PEN);disk({{-2.35f,GROUND+.06f,-1.9f}},PEN,.42f,.42f,.12f,.04f);revolved({{-2.35f,2.2f,-1.9f}},BULB,{{.0f,.0f,.0f},{.62f,0,.62f},{.38f,.75f,.38f},{0,.76f,0}},32);
 Pose p;p.root={{.05f,0,-.35f}};p.elbowFloor=-.25f;p.bob=idle();
 float up=ease(t,cue::wonder-.35f,cue::wonder+.05f),see=ease(t,cue::order-.3f,cue::order);
 V at={.46f,.50f,.98f};p.hand[1]=at;p.aim[1]={-.45f,.75f,.45f};
 p.hand[0]=blend({-.50f,-.10f,.95f},{-.14f,.93f,.68f},up);p.aim[0]=blend({.3f,-.2f,1},{.45f,.75f,-.10f},up);
 p.nod=.26f*(1-up)-.06f*up;p.gazeY=-.8f*(1-up)+.9f*up;p.gazeX=.3f*(1-up)+.8f*see;p.turn=.10f+.20f*see;p.tilt=.10f*up;p.brow=.2f+.8f*up;p.smile=.35f+.35f*see;p.lids=blink({.45f,1.55f});
 hostBlue(p);
 phone(scaled(turnY({p.root.pos(at+V{-.10f,.36f,.36f})},PI-.35f).at({},-.25f),.62f),art::order);
 // The thought: puffs, then a cloud with dinner in it
 for(int i=0;i<2;i++){float s=pop(t,cue::wonder+.05f+.13f*i);if(s>.02f)ball({.98f+.27f*i,2.15f+.30f*i,-.3f},(.10f+.06f*i)*s,CLOUD,18);}
 float s=pop(t,cue::wonder+.32f,.28f);
 if(s>.02f){Space c=scaled({{1.72f,3.05f+.05f*sinf(2.4f*t),-.5f}},s);const float q[][3]={{0,0,.62f},{-.52f,-.06f,.42f},{.50f,-.04f,.44f},{-.22f,.32f,.44f},{.26f,.32f,.42f},{-.10f,-.32f,.42f},{.30f,-.28f,.36f}};
   for(auto&b:q)oval(c.at({b[0],b[1],-.25f}),CLOUD,b[2],b[2],.22f,24);
   burger(scaled(c.at({0,-.36f,.32f},.16f,.05f*sinf(3*t)),.88f));}
}

// --- Not random: a prize wheel, boarded up ----------------------------------------------------------
void wheelShot(){
 float t=timeS,a=CUT[SHOT_RANDOM];const float R=1.62f;V c={0,.55f,0};
 for(int s:{-1,1})rod({s*.95f,GROUND+.05f,-.35f},{0,.55f,-.30f},.11f,BORDER,16);slab({0,GROUND+.06f,-.35f},BORDER,2.8f,1.1f,.14f,.2f);
 float left=sat((cue::nah+.02f-t)/(cue::nah-a+.3f)),spin=-5.5f*left*left;
 float hit=.05f*sinf(38*(t-cue::nah))*expf(-9*max(0.f,t-cue::nah))*(t>cue::nah)+.06f*sinf(38*(t-cue::random))*expf(-9*max(0.f,t-cue::random))*(t>cue::random);
 Space w=Space{c}.at({0,0,0},0,spin+hit);
 disk(w.at({0,0,-.07f},PI/2),GOLD,R+.14f,R+.14f,.20f,.07f,64);
 for(int i=0;i<6;i++){Poly p={{.02f,0}};for(int k=0;k<=10;k++){float q=(k/10.f*.97f+.015f)*PI/3;p.push_back({R*cosf(q),R*sinf(q)});}Space s=w.at({0,0,.04f},0,i*PI/3);
   Mold(p,.10f,.015f).draw(s,driverColour[i%3]);ball(w.pos({(R+.06f)*cosf(i*PI/3),(R+.06f)*sinf(i*PI/3),.10f}),.07f,SHIRT,14);
   V m={1.02f*cosf(PI/6),1.02f*sinf(PI/6),.10f};Space f=s.at(m);f=Space{f.o}.at({},0,spin+hit+i*PI/3-PI/3);ball(f.pos({0,.10f,0}),.20f,i%3==1?SKINC:SKINA,20);oval(f.at({0,-.25f,0}),SHIRT,.27f,.21f,.10f,20);for(int e:{-1,1})ball(f.pos({e*.07f,.10f,.19f}),.026f,IRIS,10);oval(f.at({0,.20f,.02f}),HAIR,.21f,.13f,.19f,18);}
 disk(w.at({0,0,.12f},PI/2),SHIRT,.26f,.26f,.14f,.05f,32);
 Mold({{-.18f,.2f},{.18f,.2f},{0,-.22f}},.14f,.03f).draw({{c.x,c.y+R+.22f,.14f}},ALERT);
 const float when[]={cue::nah,cue::random};                                      // two planks slam across it
 for(int i:{0,1}){float u=sat((t-when[i]+.16f)/.16f);if(u<=0)continue;Space p=Space{c+V{0,0,.34f+.17f*i+2.6f*(1-u*u)}}.at({},0,(i?-1:1)*.78f);
   block(p,DEEPRED,3.9f,.54f,.15f,.06f,.035f);for(int s:{-1,1})for(int v:{-1,1})disk(p.at({s*1.7f,v*.13f,.08f},PI/2),STEEL,.06f,.06f,.05f,.02f,14);}
}

// --- The phone prints the ticket ---------------------------------------------------------------------
Space bigPhone(){return scaled(turnY({{1.0f,.55f,.1f}},-.20f),1.9f);}
const float TK=1.14f;                                                            // ticket size from here on
V slot(){return bigPhone().pos({0,1.64f,0});}                                     // where the top of the printed ticket ends
void phoneStand(float press){
 slab({1.0f,-1.60f,.1f},TABLE,2.2f,1.9f,1.02f,.2f);slab({1.0f,GROUND+.03f,.1f},BORDER,2.4f,2.1f,.10f,.2f);
 Space a=bigPhone();phone(a,art::order);Space b=a.at({0,-.25f,.105f-.045f*press});
 block(b,GOOD,.68f,.21f,.09f,.085f,.03f);decal(b.at({0,0,.0465f}),.60f,.15f,art::button,DECAL);
}
Pose presser(float press,float reach){
 Pose p;atSides(p);p.root=turnY({{-.98f,0,.05f}},.42f);p.bob=idle();
 V tip=bigPhone().pos({-.22f,-.25f,.17f-.045f*press}),d=unit(V{.80f,-.12f,-.45f});
 p.hand[1]=blend(p.hand[1],toRoot(p.root,tip-d*.40f+V{-.25f,.28f,.25f}*(1-press)),reach);p.aim[1]=blend(p.aim[1],inRoot(p.root,d),reach);
 return p;
}
void placeShot(){
 float t=timeS,press=ease(t,cue::press-.12f,cue::press+.02f)*(1-ease(t,cue::press+.20f,cue::press+.40f)),out=ease(t,cue::press+.08f,cue::press+.62f);
 phoneStand(press);
 Space a=bigPhone();ticket(scaled(a.at({0,mix(.26f,1.64f-.75f*.6f,out)+.006f*sinf(60*t)*(out>0&&out<1),0}),.6f));
 Pose p=presser(press,1);float up=ease(t,cue::press+.12f,cue::press+.45f);
 p.nod=.22f*(1-up)-.14f*up;p.gazeY=-.5f+1.4f*up;p.gazeX=.6f;p.turn=.12f;p.smile=.5f+.4f*up;p.brow=.2f+.7f*up;p.lean=.10f*(1-up);p.lids=blink({cue::press+.04f});
 hostBlue(p);
}
void systemShot(){
 float t=timeS,cut=CUT[SHOT_SYSTEM];phoneStand(0);
 float in=ease(t,cut-.1f,cue::deep),settle=.10f*sinf(16*(t-cue::deep))*expf(-5*max(0.f,t-cue::deep))*(t>cue::deep);
 V want=slot();const V base={3.35f+3.2f*(1-in),GROUND,-.95f};V d=want-V{3.35f,0,-.95f};float reach=sqrtf(d.x*d.x+d.z*d.z),sw=atan2f(d.z,-d.x);
 float down=ease(t,cue::jump-.12f,cue::inside),lift=ease(t,cue::inside+.08f,CUT[SHOT_SYSTEM+1]+.15f);
 V h=crane({base},sw-1.1f*(1-in)+settle*.35f,reach,mix(want.y+1.35f,want.y+.03f,down)+1.2f*lift,7.2f);
 bool held=t>cue::inside;
 if(held)ticket(turnY(hung(h,TK,.05f*sinf(8*(t-cue::inside))*lift),-.20f*(1-lift)));
 else ticket(scaled(bigPhone().at({0,1.64f-.75f*.6f,0}),.6f));
 Pose p=presser(0,0);float wow=ease(t,cut+.15f,cue::deep);
 p.nod=-.20f*wow;p.gazeY=.9f*wow;p.gazeX=.7f;p.turn=.15f;p.brow=wow;p.smile=.45f;p.mouth=.45f*pulse(cue::deep-.2f,cue::inside+.2f);p.lean=-.05f*wow;p.lids=blink({cut+.2f,cue::jump+.1f});
 for(int s:{0,1}){p.hand[s]=blend(p.hand[s],{(s?1:-1)*.78f,1.15f,.60f},wow);p.aim[s]=blend(p.aim[s],{(s?1:-1)*.30f,1,.25f},wow);p.open[s]=wow;}
 hostBlue(p);
}

// --- The scale on the hook ----------------------------------------------------------------------------
void weighShot(){
 float t=timeS;V c={0,2.02f,0};const float R=1.18f;
 for(int u:{-1,1})rod({-5,4.55f,u*.2f},{5,4.55f,u*.2f},.07f,DEEPRED);hookAt({0,4.5f,0},{0,3.40f,0});
 float sway=.035f*sinf(3.4f*t);Space d=Space{{0,3.35f,0}}.at({},0,sway);V rel=c-V{0,3.35f,0};d=d.at(rel);
 disk(d.at({0,0,0},PI/2),DEEPRED,R+.16f,R+.16f,.46f,.14f,64);disk(d.at({0,0,.20f},PI/2),SAUCER,R,R,.10f,.03f,64);decal(d.at({0,0,.2535f}),1.62f,1.62f,art::dial);
 const int zone[]={VANB,TOKEN,VANA};for(int i=0;i<3;i++){Poly z;for(int k=0;k<=14;k++){float q=(-118+80*i+76*k/14.f)*PI/180;z.push_back(d.pos({1.03f*sinf(q),1.03f*cosf(q),.25f}));}sweep(z,.085f,zone[i],12);ball(z[0],.085f,zone[i],12);ball(z.back(),.085f,zone[i],12);}
 rod(d.pos({0,R+.1f,0}),d.pos({0,R+.35f,0}),.08f,STEEL);
 // The needle hunts, then visits each thing it weighs
 float a=80*(-1*ease(t,cue::seconds-.1f,cue::weighs-.02f)+1*ease(t,cue::weighs+.10f,cue::things)+1*ease(t,cue::things+.12f,cue::out+.02f)),shake=5*sinf(26*t)*(1-ease(t,cue::weighs-.1f,cue::out+.1f))+2*sinf(19*t);
 Space n=d.at({0,0,.33f},0,-(a+shake)*PI/180);Mold({{-.07f,-.22f},{.07f,-.22f},{.02f,.70f},{-.02f,.70f}},.06f,.015f).draw(n,ALERT);disk(n.at({0,0,.02f},PI/2),PEN,.13f,.13f,.12f,.04f,28);
 rod(d.pos({0,-R-.05f,0}),d.pos({0,-R-.42f,0}),.05f,STEEL);V p=d.pos({0,-R-.46f,0});block({p},BLACK,.44f,.20f,.20f,.06f,.04f);
 ticket(hung(p,1.02f,sway*1.6f+.05f*pulse(cue::weighs,cue::things)));
}

// --- How close: three tape measures ------------------------------------------------------------------
void nearShot(){
 float t=timeS;const float y=GROUND;
 slab({0,y-.20f,.1f},LAWN,8.2f,12.0f,.40f,.5f);slab({0,y-.46f,.1f},SHIRT,8.5f,12.3f,.2f,.6f);
 const float X[]={-2.45f,0,2.45f},Z[]={2.75f,.35f,1.65f};const int who[]={0,1,2};const float at[]={cue::close+.38f,cue::close-.08f,cue::close+.15f};
 for(int i=0;i<3;i++){slab({X[i],y+.015f,1.35f},ROAD,1.75f,8.4f,.06f,.12f);}
 slab({0,y+.017f,-2.1f},ROAD,7.4f,1.6f,.062f,.12f);
 Space s=scaled(floorAt(0,-3.75f),2.05f);Space roof=shop(s,art::shop,HOUSE1,WINE);burger(scaled(roof.at({0,.02f,0}),.95f+.16f*pulse(cue::restaurant-.05f,cue::restaurant+.4f)));
 for(int i=0;i<3;i++){
   float q=ease(t,at[i],at[i]+.50f),z0=-1.55f,L=(Z[i]+.0f-z0)*q;bool best=i==1;float glow=best?pulse(cue::restaurant-.05f,cue::restaurant+.6f):0;
   block({{X[i],y+.30f,z0-.25f}},ALERT,.95f,.62f,.62f,.2f,.08f);disk(Space{{X[i],y+.66f,z0-.25f}},STEEL,.18f,.18f,.10f,.03f,20);          // the tape's case
   if(L>.05f){slab({X[i],y+.10f+.10f*glow,z0+L*.5f},best&&glow>.1f?GOOD:TOKEN,.52f+.14f*glow,L,.05f,.02f);
     for(int k=1;k*.36f<L-.05f;k++)box({{X[i]-(k%3?.13f:.05f)-.0f,y+.135f+.10f*glow,z0+k*.36f}},PEN,k%3?.22f:.38f,.02f,.05f);}
   Pose p=riding();p.bob=idle(i*2.f)+.10f*glow;p.gazeY=.2f;p.brow=.4f+.6f*glow;p.smile=.4f+.5f*glow;p.lids=blink({CUT[SHOT_NEAR]+.5f+.3f*i});
   crew(turnY(scaled(floorAt(X[i],Z[i]+1.05f),.60f),(i-1)*-.16f),who[i],p);
 }
 const V trees[]={{-3.6f,0,-4.6f},{3.6f,0,-4.5f},{-3.5f,0,-3.6f},{1.22f,0,3.9f},{-1.22f,0,.2f},{3.62f,0,-.2f}};int i=0;for(V v:trees)tree(scaled(floorAt(v.x,v.z),.95f+.15f*sinf(i*8.9f)),i),i++;
}

// --- How fast: alongside the car ---------------------------------------------------------------------
void fastShot(){
 float t=timeS,a=CUT[SHOT_FAST],u=sat((t-a+.25f)/(cue::you+.06f-a+.25f)),left=17.f*powf(1-u,1.7f);   // how far from home, braking at the end
 slab({0,GROUND-.10f,0},LAWN,30,9,.16f);slab({0,GROUND+.0f,.35f},ROAD,30,2.5f,.10f);slab({0,GROUND+.04f,-1.35f},SAUCER,30,.7f,.14f);
 for(int i=-8;i<9;i++){float x=i*1.5f+fmodf(left,1.5f);block(Space{{x,GROUND+.055f,1.32f}}.at({},-PI/2),SHIRT,.75f,.09f,.02f,.02f,.006f);}
 const int walls[]={WALL4,HOUSE3,HOUSE1,HOUSE2,HOUSE3,HOUSE1,HOUSE2},roofs[]={WINE,COAT2,STOOL,LEAF2,STOOL,COAT2,WINE};
 for(int i=0;i<7;i++){float x=1.75f-4.0f*i+left;if(x<-7||x>8)continue;Space h=scaled(floorAt(x,-3.1f),2.5f);house(h,i==0?0:i%3,walls[i],roofs[i],i%2?WINE:COAT,true);
   if(i)tree(scaled(floorAt(x+2.0f,-2.1f),1.6f),i);}
 {float x=5.9f+left;if(x<8)house(scaled(floorAt(x,-3.1f),2.5f),1,HOUSE3,LEAF2,WINE);}
 float s=pop(t,cue::you-.12f,.24f);if(s>.02f)pin(facing(floorAt(1.75f+left-.0f,-2.9f).at({0,3.4f,1.0f}),-6),icon(I_YOU),2.0f,1.5f*s);
 float brake=ease(t,cue::you-.22f,cue::you+.02f),settle=pulse(cue::you+.0f,cue::you+.35f);
 Space c=turnY({{-.65f,GROUND+.06f+.02f*sinf(40*t)*(1-brake),.35f}},PI/2).at({},.05f*(brake-settle)*(1-ease(t,cue::you+.1f,cue::you+.3f)));
 Pose p=riding();p.lean=.20f*(1-brake)+.04f;p.turn=-.50f-.35f*brake;p.gazeX=-.3f;p.brow=.6f;p.smile=.5f+.4f*brake;p.lids=blink({cue::fast+.3f});
 p.hand[0]=blend({-.66f,.62f,.58f},{-1.05f,1.45f,.50f},brake);p.aim[0]=blend({.15f,-.25f,1},{-.3f,1,.2f},brake);p.open[0]=brake;
 crew(scaled(c,.92f),1,p,(left)/.33f,brake>.2f);
 if(brake<.95f)for(int i=0;i<6;i++){float q=fract(3.1f*t+i*.37f),y=GROUND+.5f+.42f*i;rod({-2.4f-1.8f*q,y,.35f+.3f*sinf(i*4.f)},{-2.4f-1.8f*q-.9f*(1-q),y,.35f+.3f*sinf(i*4.f)},.035f*(1-q)+.004f,CLOUD,8);}
}

// --- Traffic and weather ---------------------------------------------------------------------------
void umbrella(Space a,float open){
 if(open<.03f)return;float k=unitOf(a),r=1.35f*open;
 revolved(a.at({0,.45f,0}),TOKEN,{{0,.50f,0},{r*.55f,.36f,r*.55f},{r*.97f,.02f,r*.97f},{r,0,r},{r*.92f,.24f,r*.92f},{r*.62f,.46f,r*.62f},{r*.25f,.60f,r*.25f},{0,.62f,0}},36);
 ball(a.pos({0,1.12f,0}),.06f*k,ALERT,12);
}
void trafficShot(){
 float t=timeS,cut=CUT[SHOT_TRAFFIC];
 slab({0,GROUND-.10f,-2},LAWN,16,18,.16f);slab({-.15f,GROUND+.0f,-2},ROAD,5.0f,18,.10f);
 for(int i=0;i<9;i++)slab({-.15f,GROUND+.055f,3.6f-1.5f*i},SHIRT,.10f,.8f,.02f,.02f);slab({-.15f,GROUND+.056f,3.55f},SHIRT,4.6f,.28f,.02f,.02f);
 const int col[]={VANB,HOUSE3,WALL4,COAT2,STOOL,HOUSE1,LEAF2,VANA};
 float creep=.35f*(1-ease(t,cut-.2f,cut+.5f));
 for(int lane:{0,1})for(int i=0;i<4;i++){int n=lane*4+i;float jolt=.06f*pulse(cue::traffic+.08f*i,cue::traffic+.08f*i+.25f);
   Space c=scaled(floorAt(lane?-1.40f:1.0f,(lane?1.1f:1.75f)-3.55f*i-creep*(1+.3f*i)+jolt),1.0f);c.o.y+=.05f;
   if(n){car(c,col[n],0,false);continue;}
   Pose p=riding();p.bob=idle(1);float w=ease(t,cue::weather-.02f,cue::weather+.2f),sigh=pulse(cue::traffic-.1f,cue::weather);
   p.gazeY=.5f*ease(t,cue::traffic+.1f,cue::weather);p.gazeX=-.2f;p.nod=-.10f*ease(t,cue::traffic+.1f,cue::weather);p.tilt=.12f*sigh;p.smile=.05f;p.brow=.5f*w;p.lids=min(blink({cut+.6f}),1-.45f*sigh);
   p.hand[1]=blend(p.hand[1],{.62f,.98f,.62f},w);p.aim[1]=blend(p.aim[1],{-.2f,.8f,.6f},w);
   Space r=crew(c,1,p);umbrella(Space{r.pos({.30f,3.0f,.35f}),r.i,r.j,r.k},pop(t,cue::weather+.02f,.22f)*1.15f);
   if(w>.05f)rod(r.pos({.64f,.95f,.82f}),r.pos({.30f,3.2f,.35f}),.03f,PEN,10);
 }
 // The red light everyone is waiting for
 V q={2.85f,GROUND,2.2f};rod(q,q+V{0,3.4f,0},.10f,PEN,14);block({q+V{0,3.9f,.05f}},BLACK,.92f,2.3f,.5f,.22f,.08f);
 for(int i=0;i<3;i++){V o=q+V{0,4.58f-.70f*i,.32f};disk(Space{o}.at({},PI/2),i==0?SIGN:i==1?MUSTARD2:LEAF2,.27f,.27f,.10f,.04f,30);if(i==0)ring({o+V{0,0,.03f}},.33f,.33f,.05f,SIGN,30);}
 float w=ease(t,cue::weather-.5f,cue::weather);
 for(int i=0;i<3;i++){float x=-1.7f+1.75f*i;cloud(scaled(facing({{x-7.5f*(1-w),3.9f+.25f*sinf(i*2.3f)+.05f*sinf(3*t+i),-1.1f-.5f*(i%2)}},-18),1.35f),ease(t,cue::weather-.08f,cue::weather+.15f),t+i*.3f,4.2f);}
}

// --- The kitchen rail ---------------------------------------------------------------------------------
void tiles(float z,float x0=-5,float x1=5){
 wall({(x0+x1)*.5f,2.4f,z},GROUT,x1-x0,10);
 for(float y=-1.8f;y<6.8f;y+=.78f){int r=int(roundf((y+1.8f)/.78f));for(float x=x0+.5f+(r%2)*.6f;x<x1-.3f;x+=1.2f)block({{x,y,z+.16f}},TILEA,1.13f,.71f,.08f,.06f,.03f);}
}
void clip_(V p,float s){Space a=scaled({p},s);block(a,DEEPRED,1.15f,.30f,.30f,.09f,.06f);for(int i:{-1,1})arc(a.pos({i*.10f,.12f,.0f}),a.pos({i*.34f,.62f,0}),a.pos({i*.42f,.12f,0}),.045f*s,STEEL);}
void bundleShot(){
 float t=timeS;tiles(-1.5f);
 rod({-6,2.55f,-.15f},{6,2.55f,-.15f},.09f,STEEL,18);for(int s:{-1,1})rod({s*2.6f,2.55f,-.15f},{s*2.6f,2.55f,-1.4f},.07f,STEEL);
 float in=ease(t,cue::another-.45f,cue::one),snug=ease(t,cue::one-.02f,cue::one+.10f),hop=.10f*pulse(cue::bundle-.05f,cue::bundle+.3f),jig=.05f*sinf(30*(t-cue::one))*expf(-7*max(0.f,t-cue::one))*(t>cue::one);
 V a={-.10f-.52f*in,2.45f+hop,.02f},b={.78f+3.6f*(1-in),2.45f,.16f};
 ticket(hung(a,1.75f,.03f*sinf(3*t)-.05f*snug+jig));
 if(in>0)ticket(hung(b,1.75f,.10f*(1-in)*sinf(9*t)+.07f*snug+jig),art::other,VANA);
 for(int i=0;i<2;i++){V p=i?b:a;if((1-snug)>.05f)block({p+V{0,.03f,0}},STEEL,.34f,.26f,.22f,.06f,.04f);}
 float u=sat((t-cue::one+.10f)/.16f);if(u>0)clip_({.10f,2.42f+2.2f*(1-u)*(1-u),.22f},1.35f);
 // Counter with what will become dinner
 slab({0,-1.45f,.1f},STEEL,9,2.2f,.22f,.08f);slab({0,-2.4f,-.1f},SHIRT,9,1.8f,1.6f,.05f);
 disk({{-1.5f,-1.19f,.2f}},BREAD,.42f,.42f,.22f,.09f);oval({{-1.5f,-1.06f,-.35f}},BREAD,.45f,.34f,.45f,30);oval({{1.45f,-1.12f,.1f}},ALERT,.30f,.27f,.30f,26);oval({{1.45f,-.85f,.1f}},LEAF2,.13f,.03f,.13f,10);oval({{.85f,-1.14f,.35f}},LEAF,.42f,.22f,.34f,20);
}

// --- Same area: next-door neighbours -------------------------------------------------------------------
void areaShot(){
 float t=timeS;slab({0,GROUND-.12f,.5f},LAWN,15,10,.20f);slab({0,GROUND-.02f,2.7f},ROAD,15,1.6f,.10f);slab({0,GROUND+.0f,1.65f},SAUCER,15,.5f,.14f);
 const float when[]={cue::same+.05f,cue::area+.05f};
 for(int i:{0,1}){
   float x=i?1.72f:-1.72f,k=2.35f;Space h=scaled(floorAt(x,-1.2f),k);float lit=ease(t,when[i]-.02f,when[i]+.03f);
   house(h,i,i?HOUSE3:WALL4,i?LEAF2:WINE,i?WINE:COAT,lit>.5f);
   float dx=x+k*(i?.28f:-.3f);slab({dx,GROUND+.0f,.85f},SAUCER,.85f,1.2f,.10f,.1f);
   float u=sat((t-when[i]+.30f)/.30f),y=GROUND+.06f+3.6f*(1-u*u)+fabsf(settleY(t,when[i],.10f));
   if(u>0)bag(scaled(turnY({{dx+(i?-.62f:.66f),y,1.0f}},i?.2f:-.15f),.86f),i?I_HOME:I_BAG);
 }
 for(int i=0;i<5;i++){float y=GROUND+.42f;block({{.02f,y,-.75f+.44f*i}},SHIRT,.14f,.9f,.26f,.06f,.03f);}block({{.02f,GROUND+.45f,.12f}},SHIRT,.07f,.12f,2.2f,.03f,.02f);
 for(int s:{-1,1}){tree(scaled(floorAt(s*3.75f,-.2f),1.7f),s>0);}
 tree(scaled(floorAt(0,-2.6f),2.4f),2);for(int i=0;i<8;i++)oval({{-3.3f+.14f*i+(i>3?5.6f:0),GROUND+.14f,.28f+.06f*sinf(i*8.9f)}},i%3==0?VANC:i%3==1?TOKEN:SHIRT,.10f,.10f,.10f,12);
}

// --- The ping -----------------------------------------------------------------------------------------
// The ticket goes into a phone the way it came out of one.
void pingShot(){
 float t=timeS,cut=CUT[SHOT_PING];Space c=scaled({{-.45f,GROUND-1.0f,.68f}},2.f);
 Pose p=riding();p.bob=idle(1);float up=ease(t,cut-.1f,cue::best),glad=ease(t,cue::ping+.06f,cue::ping+.3f),buzz=.018f*sinf(95*t)*pulse(cue::ping-.05f,cue::ping+.5f);
 V hand={1.20f,.66f,.74f};p.hand[1]=hand;p.aim[1]={.05f,.9f,.35f};
 p.gazeX=.8f;p.gazeY=.8f*up*(1-glad)-.1f;p.turn=.34f-.16f*glad;p.nod=-.06f*up*(1-glad)+.05f*glad;p.smile=.3f+.65f*glad;p.brow=.3f+.7f*glad;p.lids=blink({cut+.35f,cue::ping+.55f});p.bob+=.07f*pulse(cue::ping+.02f,cue::ping+.36f);
 Space r=crew(c,1,p);
 Space f=turnY({r.pos(hand+V{.04f+buzz,.50f,.16f})},-.10f);f=scaled(f,.92f);
 float drop=ease(t,cue::best-.35f,cue::ping-.02f),s=.64f;float y=mix(3.1f,.22f,drop);                         // down through the top edge
 Space q=scaled(f.at({0,y,0}),s);ticket(q);
 float away=ease(t,cue::ping-.12f,cue::ping+.5f);V clamp=f.pos({0,max(y+.70f*s,.98f),0})+V{0,2.8f*away,0};hookAt(clamp+V{0,6,0},clamp);
 phone(f,art::offer);
 rod(f.pos({-.47f,-.50f,-.06f}),f.pos({-.33f,-.28f,.10f}),.062f,SKINC,14);                                             // thumb, then fingers round the far edge
 for(int i=0;i<4;i++){float y=-.12f-.135f*i;rod(f.pos({.47f,y-.02f,-.06f}),f.pos({.45f,y,.07f}),.055f,SKINC,12);rod(f.pos({.45f,y,.07f}),f.pos({.36f,y+.01f,.10f}),.052f,SKINC,12);}
 for(int i=0;i<3;i++){float g=ease(t,cue::ping+.07f*i,cue::ping+.2f+.07f*i)*(1-ease(t,cue::ping+.72f,cue::ping+.95f));if(g<.05f)continue;float R=.62f+.20f*i;
   auto at=[&](float a){return f.o+V{R*cosf(a)+.02f,R*sinf(a)+.55f,.05f};};arc(at(.25f),at(.80f)+V{.05f,.05f,0},at(1.30f),.045f*g,TOKEN);}
}

// --- Pay and distance, from behind the wheel ------------------------------------------------------------
void offerCard(Space b,Region r,float s){
 if(s<.02f)return;b=scaled(b,s);block(b,TOKEN,1.02f,.56f,.10f,.13f,.04f);block(b.at({0,0,.045f}),SAUCER,.94f,.48f,.04f,.1f,.014f);decal(b.at({0,0,.0665f}),.88f,.44f,r);
}
void payShot(){
 float t=timeS;
 // The street ahead
 slab({0,-1.1f,-9},LAWN,26,16,.16f);slab({-.2f,-1.02f,-9},ROAD,3.6f,16,.10f);for(int i=0;i<7;i++)slab({-.2f,-.965f,-3.f-2.f*i},SHIRT,.14f,1.1f,.02f,.02f);
 const int w[]={HOUSE2,HOUSE3,WALL4,HOUSE1},o[]={STOOL,COAT2,WINE,LEAF2};
 for(int i=0;i<4;i++)for(int s:{-1,1})house(scaled(turnY({{s*3.5f-.2f,-1.02f,-4.4f-3.2f*i}},-s*.9f),1.8f),(i+(s>0))%3,w[(i+(s>0)*2)%4],o[(i+(s>0))%4],COAT);
 // Dashboard, pillars, wheel
 slab({0,-.42f,-.75f},PEN,9,2.0f,.75f,.3f);slab({0,-.02f,-1.0f},BLACK,9,1.2f,.14f,.1f);for(int s:{-1,1})rod({s*3.0f,-.1f,-1.6f},{s*2.35f,4.4f,-.7f},.16f,VANB,16);rod({-2.6f,4.4f,-.7f},{2.6f,4.4f,-.7f},.2f,VANB,16);
 Space h=Space{{-1.45f,.10f,.35f}}.at({},-.42f,.10f*sinf(1.7f*t));ring(h,1.05f,1.05f,.12f,BLACK,40);disk(h.at({},PI/2),PEN,.34f,.34f,.2f,.07f);for(float a:{-.2f,PI+.2f,-PI/2})rod(h.pos({.3f*cosf(a),.3f*sinf(a),0}),h.pos({cosf(a),sinf(a),0}),.08f,PEN,12);
 // The phone on its mount
 float b=.012f*sinf(90*t)*pulse(CUT[SHOT_PAY]-.15f,CUT[SHOT_PAY]+.3f);Space a=scaled(turnY({{.62f+b,1.46f,.0f}},-.06f).at({},-.06f),1.62f);
 rod({.62f,-.1f,-.6f},{.62f,.9f,-.3f},.12f,BLACK);phone(a,art::offer);
 offerCard(a.at({0,.27f,.12f+.10f*ease(t,cue::pay-.08f,cue::pay+.18f)},0,.03f),art::pay,1.02f*pop(t,cue::pay-.08f,.24f));
 offerCard(a.at({0,-.30f,.12f+.10f*ease(t,cue::distance-.08f,cue::distance+.18f)},0,-.03f),art::miles,1.02f*pop(t,cue::distance-.08f,.24f));
}

// --- Accept or pass: a fork in the road -----------------------------------------------------------------
void chooseShot(){
 float t=timeS,cut=CUT[SHOT_CHOOSE];const float y=GROUND;
 slab({0,y-.20f,-.4f},LAWN,8.6f,11.5f,.40f,.6f);slab({0,y-.46f,-.4f},SHIRT,8.9f,11.8f,.2f,.7f);
 slab({0,y+.010f,-3.6f},ROAD,2.1f,4.6f,.06f,.3f);
 for(int s:{-1,1}){Space r=turnY({{s*1.42f,y+.012f+.002f*s,.35f}},s*.60f).at({},-PI/2);block(r,ROAD,2.1f,5.6f,.06f,.5f,.02f);}
 for(int i=0;i<3;i++)slab({0,y+.05f,-5.2f+1.1f*i},SHIRT,.12f,.6f,.02f,.02f);
 float yes=ease(t,cue::accept-.28f,cue::accept+.08f),no=ease(t,cue::pass_-.26f,cue::pass_+.10f),side=-yes+2*no;
 for(int s:{-1,1}){float g=pop(t,(s<0?cue::accept:cue::pass_)-.08f);V o={s*2.18f,y,1.75f};rod(o,o+V{0,1.5f,0},.09f,PEN,12);disk({o+V{0,.05f,0}},PEN,.34f,.34f,.1f,.03f);
   badge(facing({o+V{0,2.05f,.05f}},0).at({},-.25f),s<0?TICK:CROSS,1.35f+.45f*g);}
 V at={.62f*side,y+.045f,-1.75f+.75f*yes+.15f*no};
 Pose p=riding();p.bob=idle(1);p.turn=.45f*side;p.gazeX=.8f*side;p.tilt=-.06f*side;p.brow=.6f;p.smile=.5f-.3f*no;p.lids=blink({cut+.25f,cue::accept+.35f});
 crew(scaled(turnY({at},.50f*side),.92f),1,p,-(yes+no)*2);
 tree(scaled(floorAt(-3.5f,-3.4f),1.7f),0);tree(scaled(floorAt(3.4f,-3.0f),1.6f),2);tree(scaled(floorAt(-2.4f,-4.9f),1.5f),2);tree(scaled(floorAt(2.3f,-4.8f),1.7f),1);tree(scaled(floorAt(0,3.1f),1.15f),1);for(int i=0;i<6;i++)oval({{-.55f+.22f*i,y+.10f,3.75f+.08f*sinf(i*8.9f)}},i%2?TOKEN:VANC,.12f,.12f,.12f,12);
}

// --- If they pass, DeepRed carries it on ------------------------------------------------------------------
void nextShot(){
 float t=timeS,cut=CUT[SHOT_NEXT];slab({.4f,GROUND-.10f,-.3f},ROAD,13,7.5f,.16f,.3f);for(int i=-2;i<4;i++)slab({-1.32f+2.64f*(i)-.0f,GROUND-.01f,.1f},SHIRT,.10f,4.0f,.04f,.02f);
 const float X[]={-2.64f,0,2.64f};
 float lift=pulse(cue::goes-.12f,cue::driver+.12f),go=ease(t,cue::goes+.0f,cue::driver-.12f),take=ease(t,cue::driver-.15f,cue::driver+.12f),shake=pulse(cue::nope-.15f,cue::nope+.65f);
 V h=crane(floorAt(4.75f,-.25f),.16f,mix(4.82f,2.14f,go),3.10f+.75f*lift-.42f*take,7.2f);
 ticket(hung(h,TK,-.16f*pulse(cue::goes+.05f,cue::driver-.1f)+.12f*pulse(cue::driver-.2f,cue::driver+.3f)));
 for(int i=0;i<3;i++){
   Pose p=riding();p.bob=idle(i*2.f);
   if(i==0){p.turn=.45f+.1f*go;p.gazeX=.6f;p.gazeY=.4f;p.smile=.3f;p.lids=blink({cut+.5f,cut+1.9f});}
   if(i==1){p.turn=.42f*sinf(15*(t-cue::nope))*shake+.45f*go;p.gazeY=.5f*(1-shake);p.gazeX=.6f*go;p.smile=.15f+.3f*go;p.brow=.3f;p.lids=min(blink({cut+.3f,cue::driver+.2f}),1-.8f*shake);
     p.hand[1]=blend(p.hand[1],{.62f,1.30f,.80f},shake);p.aim[1]=blend(p.aim[1],{.1f,1,.15f},shake);p.open[1]=shake;}
   if(i==2){float e=ease(t,cue::goes+.1f,cue::next+.1f);p.turn=-.45f*(1-e);p.gazeX=-.6f*(1-e);p.gazeY=.4f+.5f*e;p.nod=-.16f*e;p.smile=.35f+.6f*e;p.brow=e;p.lids=blink({cut+.7f,cue::goes-.2f});p.bob+=.08f*pulse(cue::driver,cue::driver+.35f);
     for(int s:{0,1}){p.hand[s]=blend(p.hand[s],{(s?1:-1)*1.22f,1.95f,.62f},e);p.aim[s]=blend(p.aim[s],{(s?-1:1)*.15f,1,.1f},e);p.open[s]=e;}}
   crew(scaled(floorAt(X[i],0),.95f),i,p);
 }
}

// --- Matched: a string between dinner and driver ----------------------------------------------------------
void bust(Space a,int n){                                                              // a driver's head, for a portrait frame
 Pose p;atSides(p);p.smile=.7f;p.lids=blink({CUT[SHOT_MATCHED]+.6f+.4f*n});if(n==2){float g=ease(timeS,cue::match,cue::match+.25f);p.smile+=.25f*g;p.brow=g;p.bob=.06f*pulse(cue::match+.1f,cue::match+.45f);}
 Inside g(scaled(a,.46f));Person w=driver(n);head(w,p,Space{{0,p.bob,0}}.at({},.04f),buildOf(w));
}
void matchShot(){
 float t=timeS;wall({0,2.4f,-.75f},ROOM2,16,14);
 block({{0,.95f,-.35f}},WOOD,4.75f,5.0f,.34f,.18f,.07f);block({{0,.95f,-.22f}},KRAFT,4.35f,4.6f,.16f,.08f,.03f);
 const float Y[]={2.32f,.88f,-.56f};const int dish[]={8,5,9},who[]={0,2,1};
 float din=.16f*pulse(cue::dinner-.1f,cue::dinner+.35f),join=ease(t,cue::match-.22f,cue::match+.18f),ok=pop(t,cue::match+.16f);
 for(int i=0;i<3;i++){
   float s=1.12f*(1+(i==1?din:0));tile(scaled({{-1.35f,Y[i],.0f}},s),icon(dish[i]),1,1,i==1?ALERT:SHIRT);
   bool m=i==1;Space f={{1.30f,Y[i],-.02f}};block(f,m&&ok>.1f?GOOD:SHIRT,1.22f,1.26f,.18f,.2f,.06f);block(f.at({0,0,.07f}),m?NIGHT:ROOM,1.02f,1.06f,.08f,.14f,.02f);
   bust(f.at({0,-.07f,.30f}),who[i]);
   ball({-.62f,Y[i]+.28f,.10f},.10f,m?DEEPRED:STEEL,18);ball({.52f,Y[i]+.28f,.10f},.10f,m?DEEPRED:STEEL,18);
 }
 V a={-.62f,Y[1]+.28f,.18f},b={.52f,Y[1]+.28f,.18f};
 if(join>0){Poly p;for(int i=0;i<=20;i++){float u=i/20.f*join;p.push_back(blend(a,b,u)+V{0,-.34f*sinf(PI*u)*(1-.75f*ok),.0f});}sweep(p,.062f,DEEPRED,10);ball(p.back(),.08f,DEEPRED,12);}
 badge({{1.86f,Y[1]+.56f,.62f}},TICK,.74f*ok);
}

// --- Not even cooked -------------------------------------------------------------------------------------
Person chef(){Person p;p.cut=CROP;p.extras=MOUSTACHE;p.top=JACKET;p.coat=SHIRT;p.trim=SAUCER;p.inner=ALERT;p.skin=SKINA;p.hair=HAIR2;p.pants=PANTS;p.build=1.08f;return p;}
void cookShot(){
 float t=timeS,cut=CUT[SHOT_COOKED];tiles(-3.2f,-5,.35f);
 // The pick-up window on the right, with the street's evening glow behind
 wall({2.9f,2.4f,-4.6f},NIGHT,7,14);block({{.38f,2.4f,-3.05f}},WOOD,.30f,10,.5f,.06f,.04f);slab({2.6f,-.1f,-2.55f},WOOD,4.3f,1.1f,.2f,.08f);block({{2.6f,-1.3f,-2.6f}},HOUSE1,4.3f,2.3f,.7f,.05f,.03f);
 Pose d;atSides(d);d.root=turnY({{1.62f,.28f,-3.35f}},-.22f);d.bob=idle(2);d.hand[0]={-.40f,.10f,.86f};d.aim[0]={.2f,-.12f,1};d.hand[1]={.92f,1.58f+.04f*sinf(13*t),.45f};d.aim[1]={.15f+.28f*sinf(13*t),1,.15f};d.open[1]=1;d.smile=.95f;d.brow=.6f;d.turn=-.25f;d.gazeX=-.5f;d.lids=blink({cut+.75f});person(driver(2),d);
 // Chef, pan and a raw patty
 Pose p;atSides(p);p.root=turnY({{-.92f,.10f,-1.55f}},.14f);p.bob=idle();float toss=sat((t-cue::even+.12f)/(cue::cooked+.16f-cue::even+.12f)),air=sinf(PI*toss),flick=pulse(cue::even-.22f,cue::even+.10f)-.6f*pulse(cue::cooked+.12f,cue::cooked+.35f);
 p.hand[1]={.55f,.50f+.16f*flick,1.10f};p.aim[1]={.35f,-.05f,1};p.hand[0]={-.82f,.86f,.78f};p.aim[0]={-.35f,.6f,.6f};p.open[0]=1;
 p.gazeY=.6f*air-.3f;p.gazeX=.5f;p.turn=.14f;p.nod=.10f-.16f*air;p.brow=.4f+.6f*air;p.smile=.45f;p.lids=blink({cut+.2f});Person w=chef();Space h=person(w,p);
 disk(h.at({0,.62f,-.04f}),SHIRT,.66f,.64f,.34f,.06f,40);for(int i=0;i<7;i++){float q=i*2*PI/7;oval(h.at({.36f*cosf(q),1.02f,.36f*sinf(q)-.04f}),SHIRT,.40f,.34f,.40f,20);}oval(h.at({0,1.12f,-.04f}),SHIRT,.5f,.36f,.5f,22);
 V g=p.root.pos(p.hand[1]);Space pan={{g.x+.62f,g.y+.02f,g.z+.95f}};
 rod(g+V{-.05f,.0f,-.1f},pan.pos({-.62f,.14f,-.62f}),.075f,BORDER,14);
 revolved(pan,BLACK,{{0,0,0},{.66f,.01f,.66f},{.80f,.08f,.80f},{.90f,.24f,.90f},{.86f,.26f,.86f},{.74f,.10f,.74f},{0,.06f,0}},44);
 Space m=pan.at({0,.19f+1.25f*air,0},-2*PI*ease(toss,.05f,.95f)+.0f);disk(m,RAWMEAT,.50f,.50f,.20f,.08f,40);for(int s:{-1,1})for(int i=0;i<7;i++)oval(m.at({.33f*cosf(i*2.4f)*sqrtf((i+.5f)/7),s*.098f,.33f*sinf(i*2.4f)*sqrtf((i+.5f)/7)}),BLUSH,.05f,.012f,.04f,10);
 // Cold stove in front
 slab({0,-.62f,.55f},STEEL,9,2.2f,.20f,.08f);slab({0,-1.75f,.45f},SHIRT,9,2.0f,2.1f,.05f);for(int s:{0,1}){disk({{-1.55f+s*2.9f,-.49f,.5f}},BLACK,.62f,.62f,.07f,.02f);ring(Space{{-1.55f+s*2.9f,-.43f,.5f}}.at({},PI/2),.42f,.42f,.05f,PEN,30);}
 for(int i=0;i<4;i++)disk(Space{{-1.5f+1.0f*i,-1.05f,1.48f}}.at({},PI/2),ALERT,.14f,.14f,.14f,.04f,24);
 // Your ticket, already up
 ticket(Space{{-1.98f,1.55f,-2.6f}}.at({},0,.05f*sinf(2*t)));
}

// --- At the door ------------------------------------------------------------------------------------------
void doorShot(){
 float t=timeS,cut=CUT[SHOT_FOLLOW];slab({0,GROUND-.10f,1},LAWN,20,10,.16f);slab({.55f,GROUND+.02f,.9f},SAUCER,4.4f,3.6f,.16f,.15f);
 const float D=1.05f;                                                               // the doorway, with light behind it
 wall({D-1.35f-4,2.4f,-1.5f},WALL4,8,10);wall({D+1.35f+3,2.4f,-1.5f},WALL4,6,10);block({{D,5.75f,-1.5f}},WALL4,3.2f,3.2f,.28f,.04f,.02f);
 wall({D,2,-4.6f},BULB,9,11);slab({D,GROUND+.02f,-3.f},WOOD,5,3.2f,.10f);for(int s:{-1,1})block({{D+s*1.42f,1.0f,-1.36f}},SHIRT,.28f,6.3f,.36f,.06f,.04f);block({{D,4.15f,-1.36f}},SHIRT,3.12f,.30f,.38f,.06f,.04f);
 {Space q=turnY({{D+1.26f,.95f,-1.72f}},-1.12f);block(q.at({-1.2f,0,0}),WINE,2.4f,6.0f,.16f,.08f,.04f);}
 block({{-1.35f,2.2f,-1.30f}},SHIRT,1.5f,1.9f,.12f,.08f,.04f);block({{-1.35f,2.2f,-1.26f}},BULB,1.26f,1.66f,.10f,.05f,.02f);box({{-1.35f,2.2f,-1.18f}},SHIRT,.08f,1.66f,.04f);box({{-1.35f,2.2f,-1.18f}},SHIRT,1.26f,.08f,.04f);
 plant({{2.95f,GROUND,.0f}});
 float give=ease(t,cut-.2f,cue::follow+.05f),wave=ease(t,cue::follow+.25f,cue::more+.1f);
 V b={mix(-.22f,.12f,give),.02f+.06f*sinf(PI*give),.95f};bag(scaled({b+V{0,-.45f,0}},.80f));V grip=b+V{0,.92f,0};
 Pose p;atSides(p);p.root=turnY({{1.12f,0,-.15f}},-.30f);p.bob=idle();p.hand[0]=toRoot(p.root,grip+V{.12f,.02f,-.06f});p.aim[0]=inRoot(p.root,unit(V{-.75f,-.35f,.45f}));
 p.hand[1]=blend(p.hand[1],{.95f,1.62f+.05f*sinf(13*t),.45f},wave);p.aim[1]=blend(p.aim[1],{.15f+.30f*sinf(13*t),1,.15f},wave);p.open[1]=wave;
 p.turn=-.22f*(1-wave)+.28f*wave;p.gazeX=-.5f*(1-wave);p.gazeY=-.5f*(1-wave);p.nod=.12f*(1-wave);p.smile=.95f;p.brow=.5f;p.lids=blink({cue::more+.4f});p.bob+=.04f*pulse(cue::follow,cue::follow+.4f);hostBlue(p);
 Pose d;atSides(d);d.root=turnY({{-1.35f,0,.10f}},.50f);d.bob=idle(2);float hold=1-ease(t,cue::follow+.1f,cue::more);
 d.hand[1]=blend(d.hand[1],toRoot(d.root,grip+V{-.16f,.02f,.02f}),hold);d.aim[1]=blend(d.aim[1],inRoot(d.root,unit(V{.8f,-.3f,.2f})),hold);
 d.turn=.10f-.45f*wave;d.gazeX=.4f*(1-wave);d.smile=.85f;d.brow=.4f;d.lids=blink({cut+.3f,cue::more+.7f});person(driver(2),d);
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
 case SHOT_MATCHED:matchShot();break;
 case SHOT_COOKED:cookShot();break;
 case SHOT_FOLLOW:doorShot();break;
 }
}
// Turntables for review.py: 1 ticket, 2 crane, 3 driver in a sunroof, 4 chef.
void solo(int n){
 if(n==1)ticket({});
 if(n==2)crane(floorAt(1.5f,0),.3f,2.6f,1.5f,4.5f);
 if(n==3)crew({{0,-1.4f,0}},1,riding());
 if(n==4){Pose p;atSides(p);p.root={};person(chef(),p);}
}
