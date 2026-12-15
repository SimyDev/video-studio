// THE CHANNEL'S TOY BOX: everything a later film can reuse. Nothing here reads shot names or cues, so a
// new film can replace scene.hpp and keep this file. Colours come from film.MATERIALS.
#pragma once

// Cells of the 8 by 2 icons region painted by art.py.
enum Icon{I_1,I_2,I_3,I_BAG,I_HOME,I_BURGER,I_YOU,I_BANG};
Region icon(int n){return cell(art::icons,n,8,2);}

// --- People ------------------------------------------------------------------------------------------
// The host: short dark curls, round glasses, mustard overshirt. Draw with hostBody(), which adds the curls.
Person host(){
 Person p;p.cut=BALD;p.extras=GLASSES;p.top=JACKET;p.skin=SKINB;p.hair=HAIR;p.coat=MUSTARD;p.trim=MUSTARD2;p.inner=SHIRT;p.pants=PANTS;p.build=1.0f;
 return p;
}
void curls(Space h,const Person&P){
 Build b=buildOf(P);Skull s(h,b);float w=b.w,d=b.d,t=b.top;
 hairCap(s,P.hair,t*.60f,-t*.42f,.06f);
 for(int i=0;i<96;i++){                              // balls of hair spread evenly over the skull, kept off the face
   float c=1-2*(i+.5f)/96,q=sqrtf(1-c*c),a=2.399964f*i;V n={q*cosf(a),c,q*sinf(a)};
   if(n.y<-.34f||(n.z>-.12f&&n.y<.50f+.10f*n.z))continue;
   float r=.150f+.030f*sinf(i*8.91f),lift=1.0f+.10f*sat(n.y)+.03f*sinf(i*3.7f);
   oval(h.at({n.x*w*lift,n.y*t*(lift+.02f),n.z*d*lift}),P.hair,r,r*.95f,r,14);
 }
}
Space hostBody(const Pose&p){Person P=host();Space h=person(P,p);curls(h,P);return h;}

// The three drivers. Coat and car share a colour: 0 blue, 1 teal, 2 pink.
const int driverColour[]={VANA,VANB,VANC};
Person driver(int n){
 Person p;p.top=HOODIE;p.coat=driverColour[n];p.trim=n==0?COAT2:n==1?LEAF2:WINE;p.inner=SHIRT;
 if(n==0){p.cut=CROP;p.extras=CAP|BEARD;p.accent=PEN;p.skin=SKINA;p.hair=HAIR2;p.build=1.10f;}
 if(n==1){p.cut=BUN;p.extras=HOOPS|LASHES;p.accent=TOKEN;p.skin=SKINC;p.hair=HAIR;p.build=.96f;}
 if(n==2){p.cut=WAVES;p.extras=HEADBAND;p.accent=SHIRT;p.skin=SKINA;p.hair=HAIR;p.build=1.0f;}
 return p;
}
// A hand with one finger out. tip is the fingertip, from is where the arm comes from.
void pointer(V tip,V from,const Person&P){
 V u=unit(from-tip),side=unit(cross({0,1,0},u)),up=cross(u,side);
 V k=tip+u*.46f;rod(tip+u*.05f,k,.062f,P.skin,14);
 oval(Space{k+u*.20f-up*.02f,side,up,u},P.skin,.185f,.14f,.23f,20);
 for(int i=0;i<3;i++)rod(k+side*(.10f-.10f*(i-.0f))+u*.02f-up*.07f,k+side*(.10f-.10f*(i-.0f))+u*.20f-up*.13f,.060f,P.skin,10);
 rod(k+side*.15f+u*.14f,k+side*.12f-u*.04f-up*.04f,.058f,P.skin,10);
 V w=k+u*.40f;band(w,w+u*.16f,.19f,.19f,P.inner);band(w+u*.12f,from,.20f,.30f,P.coat);
}

// --- The order ---------------------------------------------------------------------------------------
void orderTile(Space a,float s=1){if(s>.02f)tile(scaled(a,s),icon(I_BAG));}          // the order as an idea
void bag(Space a,int label=I_BAG){                                                   // the order as a thing, 1.45 tall
 block(a.at({0,.60f,0}),KRAFT,1.04f,1.20f,.66f,.07f,.035f);
 block(a.at({0,1.24f,.02f},-.06f),KRAFT2,1.05f,.26f,.42f,.06f,.03f);
 float k=unitOf(a);
 arc(a.pos({-.22f,1.34f,0}),a.pos({0,1.78f,0}),a.pos({.22f,1.34f,0}),.035f*k,BORDER);
 block(a.at({0,.56f,.325f}),SAUCER,.62f,.62f,.05f,.12f,.018f);decal(a.at({0,.56f,.3535f}),.54f,.54f,icon(label));
}
void burger(Space a,float stack=1){                                                  // 1 wide, .85 tall. stack 0 to 1 closes it
 float g=.35f*(1-stack);
 disk(a.at({0,.11f,0}),BREAD,.48f,.48f,.22f,.09f,36);disk(a.at({0,.30f+g,0}),COFFEE,.52f,.52f,.17f,.07f,36);
 block(a.at({0,.40f+g,0},-PI/2).at({},0,.6f),TOKEN,.84f,.84f,.045f,.05f,.015f);
 for(int i=0;i<10;i++){float q=i*PI/5;oval(a.at({.40f*cosf(q),.45f+2*g+.02f*sinf(i*5.f),.40f*sinf(q)}),LEAF,.19f,.045f,.17f,12);}
 disk(a.at({0,.51f+2*g,0}),ALERT,.42f,.42f,.07f,.025f,30);
 oval(a.at({0,.56f+3*g,0}),BREAD,.50f,.32f,.50f,30);
 float k=unitOf(a);
 for(int i=0;i<13;i++){float r=.40f*sqrtf((i+.4f)/13),q=i*2.39996f,y=.32f*sqrtf(1-sq(r/.50f));oval(a.at({r*cosf(q),.565f+3*g+y,r*sinf(q)}),SHIRT,.030f,.016f,.022f,8);}
 (void)k;
}

// --- Vehicles ----------------------------------------------------------------------------------------
// A driver's hatchback, 3.3 long, 1.6 wide, wheels at a.o, driving toward a.k. The red box on the roof marks a delivery car.
// roll turns the wheels: pass -distance/.36.
void car(Space a,int body,float roll=0,bool box_=true,bool braking=false){
 Space f={a.o,a.k,a.j,a.i*-1};float k=unitOf(a);
 Mold(smooth({{-1.62f,.34f},{1.62f,.34f},{1.70f,.78f},{1.40f,1.02f},{.80f,1.10f},{-1.45f,1.12f},{-1.68f,.92f}},.16f,5),1.60f,.14f).draw(f,body);
 Mold(smooth({{-1.36f,1.02f},{.98f,1.02f},{.42f,1.74f},{-1.02f,1.78f}},.17f,5),1.40f,.14f).draw(f,body);
 block(a.at({0,1.39f,.765f},-.661f),PANE,1.14f,.62f,.06f,.12f,.02f);
 block(turnY(a.at({0,1.41f,-1.245f}),PI).at({},-.42f),PANE,1.10f,.54f,.06f,.12f,.02f);
 for(int s:{-1,1}){
   Space q=f.at({0,0,s*.705f});if(s<0)q=turnY(q,PI);
   Mold(smooth({{s*.02f,1.14f},{s*.72f,1.14f},{s*.36f,1.62f},{s*.02f,1.64f}},.06f),.05f,.015f).draw(q,PANE);
   Mold(smooth({{s*-.10f,1.14f},{s*-1.02f,1.14f},{s*-.84f,1.64f},{s*-.10f,1.64f}},.06f),.05f,.015f).draw(q,PANE);
   for(float z:{-1.02f,1.02f}){
     Space w=f.at({z,.36f,s*.72f},PI/2);disk(w,BLACK,.38f,.38f,.30f,.09f,26);disk(w,STEEL,.20f,.20f,.34f,.03f,18);
     for(int i=0;i<4;i++){float g=roll+i*PI/2;ball(f.pos({z+.12f*cosf(g),.36f+.12f*sinf(g),s*.885f}),.03f*k,PEN,8);}
   }
   oval(a.at({s*.56f,.80f,1.60f}),BULB,.16f,.13f,.09f,16);block(a.at({s*.58f,.86f,-1.67f}),braking?ALERT:WINE,.26f,.17f,.07f,.05f,.02f);
 }
 block(a.at({0,.48f,1.64f}),SHIRT,1.2f,.16f,.12f,.06f,.02f);
 if(box_){block(a.at({0,2.10f,-.28f}),ALERT,.98f,.62f,.90f,.09f,.04f);block(a.at({0,2.36f,-.28f}),WINE,1.02f,.14f,.94f,.06f,.025f);
   for(int s:{-1,1})decal(turnY(a.at({s*.4535f*1.085f,2.06f,-.28f}),s*PI/2),.40f,.40f,icon(I_BAG));}
}

// --- The city ----------------------------------------------------------------------------------------
// Three blocks by four. The restaurant is in the middle, homes 1 to 10 around it. "You" is home 10, front right.
const float CX=2.7f,RX=1.35f;                       // block pitch, and the two north-south roads at x=-RX and RX
enum{YOU=10,NEIGHBOUR=9};
const float homeX[]={-CX,0,CX,-CX,CX,-CX,CX,-CX,0,CX},homeZ[]={-4.05f,-4.05f,-4.05f,-1.35f,-1.35f,1.35f,1.35f,4.05f,4.05f,4.05f};
Space homeAt(Space c,int n){return c.at({homeX[n-1],.09f,homeZ[n-1]-.08f});}
Space restaurantAt(Space c){return c.at({0,.09f,-1.42f});}
// Homes in the hide bit mask become gardens, and 0 in it clears the trees behind the pond, for low cameras that would otherwise look at a back wall.
constexpr unsigned hide(std::initializer_list<int> homes){unsigned m=0;for(int h:homes)m|=1u<<h;return m;}
void garden(Space a,int seed){
 for(int i=0;i<3;i++)oval(a.at({-.62f+.62f*i,.10f,-.55f}),i%2?LEAF2:LEAF,.27f,.19f,.2f,16);
 for(int i=0;i<9;i++)oval(a.at({-.62f+.155f*i,.05f,.05f+.10f*sinf((i+seed)*8.91f)}),i%3==0?VANC:i%3==1?TOKEN:SHIRT,.065f,.06f,.065f,12);
 block(a.at({.0f,.02f,.48f},-PI/2),SAUCER,1.2f,.28f,.03f,.12f,.01f);
}
void cityBase(Space c,unsigned hidden=0){
 block(c.at({0,-.16f,0},-PI/2),ROAD,8.0f,10.75f,.34f,.5f,.08f);block(c.at({0,-.40f,0},-PI/2),SHIRT,8.3f,11.05f,.34f,.6f,.12f);
 for(int r=0;r<4;r++)for(int k=-1;k<=1;k++)block(c.at({k*CX,.03f,-4.05f+CX*r},-PI/2),LAWN,2.04f,2.04f,.12f,.22f,.045f);
 for(int s:{-1,1})for(int i=0;i<17;i++){float z=-5.1f+.64f*i;if(fabsf(fabsf(z)-CX)>.4f&&fabsf(z)>.4f)block(c.at({s*RX,.012f,z},-PI/2),SAUCER,.05f,.26f,.02f,.02f,.006f);}
 for(int r=-1;r<=1;r++)for(int i=0;i<12;i++){float x=-3.52f+.64f*i;if(fabsf(fabsf(x)-RX)>.4f)block(c.at({x,.012f,r*CX},-PI/2),SAUCER,.26f,.05f,.02f,.02f,.006f);}
 const int walls[]={HOUSE2,HOUSE1,HOUSE3,HOUSE1,HOUSE3,HOUSE3,HOUSE1,HOUSE2,HOUSE1,WALL4},roofs[]={STOOL,COAT2,LEAF2,LEAF2,COAT2,STOOL,COAT2,LEAF2,STOOL,WINE},kinds[]={0,2,1,1,0,0,2,1,1,0};
 const int leafs[]={COAT,WINE,LEAF2,STOOL,COAT,WINE,LEAF2,COAT2,LEAF2,COAT};
 for(int n=1;n<=10;n++){
   if(hidden>>n&1){garden(c.at({homeX[n-1],.09f,homeZ[n-1]}),n);continue;}
   Space h=homeAt(c,n);house(h,kinds[n-1],walls[n-1],roofs[n-1],leafs[n-1],true);
   float x=homeX[n-1]>0?.80f:homeX[n-1]<0?-.80f:.82f;
   tree(scaled(h.at({x,0,.62f}),.62f+.08f*sinf(n*8.91f)),n);tree(scaled(h.at({-x*.98f,0,-.62f}),.66f),n+1);
   block(h.at({kinds[n-1]==0?-.3f:.28f,0,.83f},-PI/2),SAUCER,.34f,.42f,.03f,.06f,.01f);
 }
 burger(scaled(shop(restaurantAt(c),art::shop,HOUSE1,WINE,false).at({0,.03f,0}),.95f));
 Space p=c.at({0,.09f,1.35f});                       // the park
 disk(p.at({.1f,.02f,.05f}),SAUCER,.62f,.50f,.04f,.015f,36);disk(p.at({.1f,.045f,.05f}),WATER,.52f,.40f,.03f,.012f,36);
 if(!(hidden&1)){tree(scaled(p.at({-.74f,0,-.62f}),.95f),0);tree(scaled(p.at({-.36f,0,-.78f}),.75f),2);tree(scaled(p.at({.80f,0,-.66f}),.85f),1);}
 for(int i=0;i<5;i++)oval(p.at({-.75f+.09f*i,.04f,.78f+.04f*sinf(i*8.91f)}),i%2?VANC:TOKEN,.06f,.06f,.06f,10);
}
// A drive along the roads through the given points, which must lie on roads. shift keeps two routes apart.
Poly roads(std::initializer_list<V> stops,V shift={}){
 Poly p;auto up=[](V q){return fabsf(fabsf(q.x)-RX)<.01f;};
 for(V b:stops){
   if(!p.empty()){V a=p.back();
     if(up(a)&&!up(b))p.push_back({a.x,0,b.z});else if(!up(a)&&up(b))p.push_back({b.x,0,a.z});
     else if(up(a)&&up(b)&&fabsf(a.x-b.x)>.01f){p.push_back({a.x,0,0});p.push_back({b.x,0,0});}}
   p.push_back(b);
 }
 Poly q;for(V v:p)if(q.empty()||dot(v+shift-q.back(),v+shift-q.back())>.0001f)q.push_back(v+shift);
 return rounded(q,.22f);
}
void carOn(Space c,const Poly&p,float s,int colour,bool box_=true){car(scaled(follow(c,p,s).at({0,.02f,0}),.30f),colour,-s/(.30f*.36f),box_);}
// A cloud about 2 wide with rain under it. rain 0 to 1.
void cloud(Space a,float rain,float t,float fall=1.6f){
 const float q[][4]={{0,0,0,.50f},{-.48f,-.06f,.05f,.36f},{.50f,-.05f,0,.40f},{-.20f,.20f,-.08f,.38f},{.24f,.22f,.05f,.40f},{.82f,-.12f,.05f,.24f},{-.80f,-.12f,0,.24f}};
 for(auto&b:q)oval(a.at({b[0],b[1],b[2]}),STORM,b[3]*1.1f,b[3],b[3],22);
 float k=unitOf(a);
 for(int i=0;i<26&&i<26*rain;i++){float u=fract(1.9f*t+fract(sinf(i*12.99f)*437.5f)),x=-.80f+1.6f*(i+.5f)/26,z=-.30f+.6f*fract(sinf(i*78.23f)*143.7f),y=-.35f-(fall-.35f)*u;
   rod(a.pos({x,y,z}),a.pos({x-.02f,y-.16f,z}),.022f*k,WATER,7);}
}

// --- The dispatch machine ----------------------------------------------------------------------------
// About 3.4 tall on a.o, facing a.k. Three gauges, one per driver, each 0 to 1. glow lights the lamp.
// The order drops into the hopper at hopperAt(). hopper=false leaves a flat top at 2.82 to stand things on.
V hopperAt(Space a){return a.pos({0,3.42f,0});}
void machine(Space a,const float gauge[3],float glow=0,bool hopper=true){
 float k=unitOf(a);
 for(int s:{-1,1})block(a.at({s*.82f,.13f,0}),PEN,.62f,.28f,1.2f,.1f,.05f);
 block(a.at({0,1.52f,0}),DEEPRED,2.62f,2.60f,1.5f,.38f,.16f);
 block(a.at({0,2.32f,.73f}),SAUCER,2.16f,.58f,.10f,.16f,.035f);decal(a.at({0,2.32f,.7835f}),2.0f,.50f,art::deepred);
 block(a.at({0,1.28f,.73f}),DEEPRED2,2.16f,1.22f,.10f,.18f,.035f);
 for(int i=0;i<3;i++){
   float x=(i-1)*.66f,h=.10f+.80f*sat(gauge[i]);
   block(a.at({x,1.28f,.785f}),SHIRT,.46f,1.02f,.06f,.12f,.02f);block(a.at({x,.83f+h*.5f,.83f}),driverColour[i],.34f,h,.07f,.08f,.025f);
 }
 if(hopper)revolved(a.at({0,2.78f,0}),DEEPRED2,{{.34f,0,.34f},{.36f,.10f,.36f},{.66f,.46f,.66f},{.70f,.52f,.70f},{.62f,.53f,.62f},{.34f,.16f,.34f},{0,.15f,0}},40);
 if(hopper)ring(a.at({0,3.31f,0},PI/2),.67f,.67f,.045f*k,GOLD,44);
 for(int s:{-1,1}){disk(a.at({s*1.36f,1.75f,0},0,PI/2),STEEL,.30f,.30f,.16f,.05f,28);}
 band(a.pos({1.02f,2.80f,.2f}),a.pos({1.02f,3.0f,.2f}),.08f*k,.07f*k,PEN,14);ball(a.pos({1.02f,3.12f,.2f}),.16f*k,glow>.5f?BULB:GOLD,20);
}
// A balance with a person-sized pan on each side. lean -1 to 1 sinks the left or the right. Returns pan Spaces.
array<Space,2> balance(Space a,float lean){
 float k=unitOf(a),q=.20f*lean;
 disk(a.at({0,.10f,0}),PEN,.95f,.70f,.20f,.06f,44);revolved(a,PEN,{{.30f,.18f,.30f},{.14f,.5f,.14f},{.11f,2.9f,.11f},{0,2.95f,0}},24);ball(a.pos({0,3.02f,0}),.18f*k,GOLD,22);
 Space b=a.at({0,2.86f,0},0,-q);rod(b.pos({-1.72f,0,0}),b.pos({1.72f,0,0}),.085f*k,GOLD,16);
 array<Space,2> pans;
 for(int s:{0,1}){
   V e=b.pos({(s?1:-1)*1.66f,0,0});Space p={e-a.dir({0,1.95f,0}),a.i,a.j,a.k};pans[s]=p.at({0,.07f,0});
   for(int i=0;i<3;i++){float g=PI/2+i*2*PI/3;band(e,p.pos({.66f*cosf(g),.06f,.66f*sinf(g)}),.018f*k,.018f*k,PEN,7);}
   ball(e,.09f*k,PEN,14);revolved(p,GOLD,{{0,-.10f,0},{.45f,-.08f,.45f},{.72f,.04f,.72f},{.74f,.08f,.74f},{.66f,.07f,.66f},{0,.05f,0}},40);
 }
 return pans;
}
// A six-sided die, 1 wide.
void die(Space a){
 block(a,SHIRT,1,1,1,.17f,.12f);float k=unitOf(a);
 auto face_=[&](Space f,int n){const float g=.25f;auto dot_=[&](float x,float y){disk(f.at({x,y,.502f},PI/2),n==1?ALERT:PEN,n==1?.15f:.095f,n==1?.15f:.095f,.03f,.01f,18);};
   if(n%2)dot_(0,0);if(n>1){dot_(-g,g);dot_(g,-g);}if(n>3){dot_(g,g);dot_(-g,-g);}if(n==6){dot_(-g,0);dot_(g,0);}};
 face_(a,1);face_(turnY(a,PI/2),2);face_(turnY(a,PI),6);face_(turnY(a,-PI/2),5);face_(a.at({},-PI/2),3);face_(a.at({},PI/2),4);(void)k;
}
