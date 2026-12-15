// THIS FILM: plumbing jobs in a toy city, and the board that schedules them.
// Every job is one yellow token with a number. It stands on a pin in the city and lies in a lane on the board.
// foreground() is called twice per frame, so it depends only on timeS, shot and ch[].
#pragma once

// Labels on the 8 by 2 grid of the icons region: 0 to 9 are the numbers 1 to 10.
enum Icon{I_FLAME=10,I_DROP,I_CHECK,I_PLUS,I_ALERT,I_CROSS};
Region label(int n){return cell(art::icons,n,8,2);}
void tap(Space a){                                   // the shop's rooftop sign
 float k=unitOf(a);Poly p;p.push_back(a.pos({-.42f,.42f,0}));p.push_back(a.pos({.05f,.42f,0}));
 for(int i=1;i<=8;i++){float q=i/8.f*PI*.5f;p.push_back(a.pos({.05f+.36f*sinf(q),.06f+.36f*cosf(q),0}));}
 sweep(p,.13f*k,STEEL,14);disk(a.at({.41f,.0f,0}),STEEL,.17f,.17f,.14f,.04f,20);disk(a.at({-.44f,.42f,0},0,PI/2),STEEL,.2f,.2f,.12f,.04f,20);
 band(a.pos({-.1f,.42f,0}),a.pos({-.1f,.78f,0}),.07f*k,.06f*k,STEEL,12);
 rod(a.pos({-.38f,.80f,0}),a.pos({.18f,.80f,0}),.075f*k,ALERT,12);
}
void plumberVan(Space a,int body,float roll=0){      // the kit's van with pipes on the roof
 van(a,body,roll,art::van);float k=unitOf(a);
 for(float z:{-1.6f,.3f})block(a.at({0,2.36f,z}),STEEL,1.7f,.1f,.12f,.04f,.02f);
 for(int i=0;i<3;i++)rod(a.pos({-.45f+.4f*i,2.50f,-1.9f}),a.pos({-.45f+.4f*i,2.50f,.7f}),.10f*k,i==1?POT:STEEL,12);
}

// --- The city --------------------------------------------------------------------------------------
const float CX=2.7f,RX=1.35f;                       // block pitch, and the two north-south roads at x=-RX and RX
Space city(){return scaled({{0,GROUND+.36f,0}},.62f);}
const float homeX[]={-CX,0,CX,-CX,CX,-CX,CX,-CX,0,CX},homeZ[]={-4.05f,-4.05f,-4.05f,-1.35f,-1.35f,1.35f,1.35f,4.05f,4.05f,4.05f};
const V stopAt[]={{-RX,0,-4.05f},{0,0,-CX},{RX,0,-4.05f},{-RX,0,-1.35f},{RX,0,-1.35f},{-RX,0,1.35f},{RX,0,1.35f},{-RX,0,4.05f},{0,0,CX},{RX,0,4.05f}};
const float pinH[]={2.35f,2.6f,2.75f,2.6f,2.4f,2.35f,2.75f,2.6f,2.4f,2.6f};
const int vanMat[]={VANA,VANB,VANC};
bool onVertical(V p){return fabsf(fabsf(p.x)-RX)<.01f;}
// Corners of the drive between two stops, following the roads.
void drive(Poly&p,V b){
 V a=p.back();bool va=onVertical(a),vb=onVertical(b);
 if(va&&vb){if(fabsf(a.x-b.x)>.01f){float z=0,best=99;for(float h:{0.f,-CX,CX}){float c=fabsf(a.z-h)+fabsf(b.z-h);if(c<best-.01f)best=c,z=h;}p.push_back({a.x,0,z});p.push_back({b.x,0,z});}}
 else if(va)p.push_back({a.x,0,b.z});
 else if(vb)p.push_back({b.x,0,a.z});
 else if(fabsf(a.z-b.z)>.01f){p.push_back({RX,0,a.z});p.push_back({RX,0,b.z});}
 p.push_back(b);
}
// A depot-to-depot route, shifted to the right-hand side of the road so there and back stay apart.
Poly route(std::initializer_list<int> stops,float shift){
 Poly p={{0,0,0}};for(int s:stops)drive(p,stopAt[s-1]);drive(p,{0,0,0});
 Poly c;for(V v:p){if(c.empty()||dot(v-c.back(),v-c.back())>.0001f)c.push_back(v);}
 Poly q;auto right=[](V d){return V{-d.z,0,d.x};};
 for(int i=0;i<(int)c.size();i++){
   V in=i?unit(c[i]-c[i-1]):unit(c[1]-c[0]),out=i+1<(int)c.size()?unit(c[i+1]-c[i]):in;
   if(dot(in,out)<-.5f){q.push_back(c[i]+right(in)*shift+in*.1f);q.push_back(c[i]+right(out)*shift+in*.1f);}
   else if(dot(in,out)>.5f)q.push_back(c[i]+right(in)*shift);
   else q.push_back(c[i]+(right(in)+right(out))*shift);
 }
 return rounded(q,.2f);
}
Poly routeOf(int v){return v==0?route({4,1,2},.11f):v==1?route({3,7,5},.15f):route({6,8,9,10},.19f);}
void vanOn(Space c,const Poly&p,float s,int v){
 plumberVan(scaled(follow(c,p,s).at({0,.02f,0}),.25f),vanMat[v],-s*8.7f);
}
Space homeOf(int job){return city().at({homeX[job-1],.09f,homeZ[job-1]-.08f});}
// Low planting for the blocks whose house would stand in front of the lens.
void garden(Space a,int seed){
 for(int i=0;i<3;i++){oval(a.at({-.62f+.62f*i,.10f,-.55f}),i%2?LEAF2:LEAF,.27f,.19f,.2f,16);}
 for(int i=0;i<9;i++)oval(a.at({-.62f+.155f*i,.05f,.05f+.10f*sinf((i+seed)*8.91f)}),i%3==0?VANC:i%3==1?TOKEN:SHIRT,.065f,.06f,.065f,12);
 block(a.at({.0f,.02f,.48f},-PI/2),SAUCER,1.2f,.28f,.03f,.12f,.01f);tree(scaled(a.at({.74f,0,.62f}),.55f),seed);
}
bool is_close(){return shot==SHOT_CLOSED||shot==SHOT_LEAK||shot==SHOT_BURST;}
void cityBase(){
 // Close-ups look in low over the nearer blocks, so those lose their houses.
 const bool close=is_close();const V hero={shot==SHOT_CLOSED?CX:shot==SHOT_LEAK?-CX:0,0,shot==SHOT_CLOSED?-1.35f:1.35f};
 Space c=city();
 block(c.at({0,-.16f,0},-PI/2),ROAD,8.0f,10.75f,.34f,.5f,.08f);
 block(c.at({0,-.40f,0},-PI/2),SHIRT,8.3f,11.05f,.34f,.6f,.12f);
 for(int r=0;r<4;r++)for(int k=-1;k<=1;k++)block(c.at({k*CX,.03f,-4.05f+CX*r},-PI/2),LAWN,2.04f,2.04f,.12f,.22f,.045f);
 for(int s:{-1,1})for(int i=0;i<17;i++){float z=-5.1f+.64f*i;if(fabsf(fabsf(z)-CX)>.4f&&fabsf(z)>.4f)block(c.at({s*RX,.012f,z},-PI/2),SAUCER,.05f,.26f,.02f,.02f,.006f);}
 for(int r=-1;r<=1;r++)for(int i=0;i<12;i++){float x=-3.52f+.64f*i;if(fabsf(fabsf(x)-RX)>.4f)block(c.at({x,.012f,r*CX},-PI/2),SAUCER,.26f,.05f,.02f,.02f,.006f);}
 const int walls[]={HOUSE2,HOUSE1,HOUSE3,HOUSE1,WALL4,HOUSE3,HOUSE1,WALL4,HOUSE2,HOUSE1},roofs[]={WINE,COAT2,STOOL,LEAF2,WINE,STOOL,COAT2,LEAF2,WINE,STOOL},kinds[]={0,2,1,1,0,0,2,1,0,1};
 const int leafs[]={COAT,WINE,LEAF2,STOOL,COAT,WINE,LEAF2,COAT2,LEAF2,WINE};
 for(int j=1;j<=10;j++){
   if(close&&homeZ[j-1]>hero.z+.1f&&fabsf(homeX[j-1]-hero.x)<.1f){garden(c.at({homeX[j-1],.09f,homeZ[j-1]}),j);continue;}
   Space h=homeOf(j);house(h,kinds[j-1],walls[j-1],roofs[j-1],leafs[j-1],j!=5);
   float x=homeX[j-1]>0?.80f:homeX[j-1]<0?-.80f:(j%2?.82f:-.82f);
   tree(scaled(h.at({x,0,.62f}),.62f+.08f*sinf(j*8.91f)),j);tree(scaled(h.at({-x*.98f,0,-.62f}),.66f),j+1);
   block(h.at({kinds[j-1]==0?-.3f:kinds[j-1]==1?.28f:0,-.0f,.83f},-PI/2),SAUCER,.34f,.42f,.03f,.06f,.01f);
 }
 tap(scaled(shop(c.at({0,.09f,-1.42f}),art::shop,HOUSE1,VANA,true).at({0,.03f,0}),.82f));
 // The park, with one more cottage: the burst pipe happens here.
 Space p=c.at({0,.09f,1.35f});
 house(p.at({.32f,0,-.22f}),0,HOUSE3,LEAF2,WINE,true);
 tree(scaled(p.at({-.78f,0,-.66f}),.95f),0);tree(scaled(p.at({-.45f,0,-.78f}),.75f),2);
 for(int i=0;i<5;i++)oval(p.at({.62f+.11f*i-.2f,.04f,.84f+.04f*sinf(i*8.91f)}),i%2?VANC:TOKEN,.06f,.06f,.06f,10);
}
float camYaw(){   // where the tiles look, close to the middle of each shot's move
 switch(shot){case SHOT_HOOK:return .38f;case SHOT_GUESS:return .29f;case SHOT_CARD:return -.29f;case SHOT_DRIVE:return .26f;case SHOT_LOOPS:return .26f;case SHOT_LEAK:return .28f;case SHOT_BURST:return -.2f;case SHOT_PAYOFF:return .26f;default:return 0;}
}
Space pinSpace(int job){return turnY(homeOf(job).at({0,0,-.1f}),-camYaw());}
void blob(Space a,V p,float r,int m=WATER){if(r>.004f)oval(a.at(p),m,r,r*1.15f,r,12);}
void cityShots(){
 Space c=city();float t=timeS;
 cityBase();
 // Job tiles
 for(int j=1;j<=10;j++){
   if(shot==SHOT_CLOSED&&j!=5)continue;
   if(shot==SHOT_LEAK&&j!=6)continue;
   if(shot==SHOT_BURST)continue;
   Space a=pinSpace(j);float h=pinH[j-1];int n=j-1;
   float tilt=shot==SHOT_DRIVE||shot==SHOT_LOOPS?-.85f:shot==SHOT_HOOK||shot==SHOT_CARD||shot==SHOT_PAYOFF?-.3f:-.1f;
   if(shot==SHOT_HOOK){float w=cue::ten+.05f*j;h+=.34f*pulse(w,w+.45f)+.03f*sinf(2.2f*t+j);}
   if(shot==SHOT_CARD){                             // tiles leave the houses and fan out as a hand of cards
     float q=ease(t,cue::lift+.10f*j,cue::lift+.10f*j+.85f);
     Space from=a.at({0,h,0},tilt),to=turnY(c.at({0,4.0f,2.2f}),-camYaw()).at({((j-1)%5-2)*1.62f,j<6?.85f:-.85f,0},-.3f);
     V o=blend(from.o,to.o,q)+V{0,.5f*sinf(PI*q)+.16f*pulse(cue::cards+.03f*j-.1f,cue::cards+.03f*j+.3f),0};
     band(a.o,a.pos({0,(h-.4f)*(1-q)+.001f,0}),.022f*(1-q)+.001f,.022f*(1-q)+.001f,PEN,8);
     tile(scaled({o,from.i,from.j,from.k},1+.42f*q),label(n));
     continue;
   }
   if(shot==SHOT_DRIVE)h=1.95f;
   bool done=shot==SHOT_PAYOFF&&t>cue::jobs+.16f*j;
   float flip=shot==SHOT_PAYOFF?ease(t,cue::jobs+.16f*j-.14f,cue::jobs+.16f*j+.14f):0;
   float k=unitOf(a);band(a.o,a.pos({0,h-.4f,0}),.035f*k,.035f*k,PEN,10);disk(a.at({0,.03f,0}),PEN,.13f,.13f,.05f,.02f,18);
   Space f=turnY(a.at({0,h,0},tilt),PI*flip-(done?PI:0));
   Mold(smooth({{-.2f,-.36f},{0,-.72f},{.2f,-.36f}},.05f),.16f,.05f).draw(f,done?GOOD:TOKEN);
   tile(f,label(done?I_CHECK:n),1,1,done?GOOD:TOKEN);
 }
 if(shot==SHOT_HOOK){for(int v=0;v<3;v++){Poly p=routeOf(v);vanOn(c,p,(v==0?2.6f:v==1?4.2f:3.4f)+.55f*t,v);}}
 if(shot==SHOT_GUESS||shot==SHOT_CLOSED||shot==SHOT_LEAK){
   Poly p={{-.1f,0,.16f},{RX+.16f,0,.16f},{RX+.16f,0,-1.28f}};p=rounded(p,.22f);float L=lengthOf(p);
   vanOn(c,p,L*ease(t,cue::send,cue::closest+.15f),0);
   if(shot==SHOT_GUESS){ribbon(c,p,L*ease(t,cue::send-.1f,cue::closest),VANA,.045f);
     plumberVan(scaled(turnY(c.at({-.62f,.02f,.0f}),-PI/2),.25f),VANB);plumberVan(scaled(turnY(c.at({-RX,.02f,-.95f}),0),.25f),VANC);}
 }
 if(shot==SHOT_CLOSED){
   Space h=homeOf(5);float knock=fabsf(sinf(9*t))*pulse(cue::nobody-.1f,cue::three-.1f);
   pawn(scaled(turnY(h.at({-.32f,.02f+.06f*knock,.98f}),PI+.5f-.9f*ease(t,cue::three-.1f,cue::three+.2f)),1.05f),VANA,SKINC,TOKEN);
   sign(scaled(h.at({.50f,.70f,.98f}),pop(t,cue::three-.3f)+.001f),art::after3);
 }
 if(shot==SHOT_LEAK){
   Space h=homeOf(6);Space f=h.at({.40f,0,.60f});float k=unitOf(h);
   rod(f.pos({.12f,.05f,0}),f.pos({.12f,.72f,0}),.045f*k,STEEL,12);rod(f.pos({.12f,.72f,0}),f.pos({.36f,.72f,.02f}),.045f*k,STEEL,12);disk(f.at({.36f,.70f,.02f}),STEEL,.07f,.07f,.07f,.02f,16);
   float g=ease(t,CUT[SHOT_LEAK]-.2f,CUT[SHOT_LEAK+1]);
   disk(f.at({.42f,.012f,.16f}),WATER,.20f+.22f*g,.16f+.16f*g,.03f,.012f,30);
   for(int i=0;i<3;i++){float u=fract(1.5f*t+i/3.f);blob(f,{.37f,.66f-.64f*u*u,.03f},.05f*(1-.2f*u));}
   pawn(scaled(turnY(h.at({.14f,.02f+.05f*fabsf(sinf(7*t))*pulse(cue::leak-.2f,cue::nine),1.02f}),.2f),1.05f),WALL4,SKINA);
   sign(scaled(h.at({-.78f,.70f,.95f}),pop(t,cue::nine-.3f)+.001f),art::by9);
 }
 if(shot==SHOT_DRIVE){
   int n=0;V a[10];for(int j=0;j<10;j++)a[j]=pinSpace(j+1).pos({0,1.25f,0});
   for(int i=0;i<10;i++)for(int j=i+1;j<10;j++,n++){
     float q=ease(t,cue::estimates-.5f+.032f*n,cue::estimates-.1f+.032f*n);if(q<=0)continue;
     band(a[i],blend(a[i],a[j],q),.015f,.015f,PEN,7);if(q<1)ball(blend(a[i],a[j],q),.03f,ALERT,8);
   }
 }
 if(shot==SHOT_LOOPS){                               // the draft's tangle, as the crow flies, then gone
   const int draft[3][4]={{4,9,1,0},{10,7,5,0},{6,8,2,3}};
   for(int v=0;v<3;v++){
     V prev=c.pos({.0f,2.1f,-1.3f});
     for(int i=0;i<4&&draft[v][i];i++){
       float q=ease(t,cue::tangle-.05f+.09f*(i+v),cue::tangle+.25f+.09f*(i+v));V next=pinSpace(draft[v][i]).pos({0,1.25f,0});
       if(q<1)rod(blend(prev,next,q),next,.034f*(1-.4f*q),vanMat[v],10);
       prev=next;
     }
   }
 }
 if(shot==SHOT_LOOPS||shot==SHOT_PAYOFF)for(int v=0;v<3;v++){
   Poly p=routeOf(v);float L=lengthOf(p),a=cue::tangle-.1f+.12f*v;
   float s=shot==SHOT_LOOPS?L*(.04f+.96f*ease(t,a,cue::tidy+.55f)):L;
   ribbon(c,p,s,vanMat[v],.085f);
   if(shot==SHOT_LOOPS)vanOn(c,p,s*(.975f-.055f*v),v);
   else vanOn(c,p,L*mix(.35f+.1f*v,.965f-.07f*v,ease(t,CUT[SHOT_PAYOFF]-.6f,cue::works+.3f)),v);
 }
 if(shot==SHOT_BURST){
   Space h=c.at({.32f,.09f,1.13f});float g=ease(t,cue::burst-.15f,cue::burst+.15f),k=unitOf(h);
   Space f=h.at({-.92f,0,.62f});
   rod(f.pos({0,0,0}),f.pos({0,.34f,0}),.07f*k,STEEL,14);disk(f.at({0,.36f,0}),STEEL,.11f,.11f,.08f,.02f,18);
   disk(f.at({.0f,.012f,.1f}),WATER,.1f+.50f*ease(t,cue::burst,CUT[SHOT_BURST+1]+.3f),.08f+.30f*ease(t,cue::burst,CUT[SHOT_BURST+1]+.3f),.03f,.012f,34);
   if(g>0){
     float top=.95f*g+.06f*sinf(19*t);band(f.pos({0,.36f,0}),f.pos({0,.36f+top,0}),.085f*k,.13f*k,WATER,16);
     for(int i=0;i<3;i++)blob(f,{.09f*cosf(i*2.1f+7*t),.38f+top,.09f*sinf(i*2.1f+7*t)},.15f*g);
     for(int i=0;i<46;i++){
       float u=fract(1.5f*(t-cue::burst)+i*.6180f);if(t-cue::burst-.1f<u*.66f)continue;
       float an=i*2.39996f,sp=.62f+.22f*sinf(i*8.91f);
       blob(f,{cosf(an)*sp*u,.36f+top+(.75f+.3f*sinf(i*3.7f))*u-2.1f*u*u,sinf(an)*sp*u},.075f*(1-.35f*u));
     }
   }
   Space a=turnY(h.at({.0f,0,-.1f}),-camYaw());pin(a,label(I_ALERT),2.35f+settleY(t,cue::burst+.35f,.08f),pop(t,cue::burst+.12f)*1.05f,ALERT);
   pawn(scaled(turnY(h.at({.18f,.02f+.1f*fabsf(sinf(11*t))*ease(t,cue::burst,cue::burst+.2f),.95f}),-.5f),1.05f),HOUSE2,SKINB);
 }
}

// --- The board -------------------------------------------------------------------------------------
// Three lanes, one per van, hours running down. Tiles are as tall as the job is long. Bare lane is road: driving.
const float HOUR=.506f,TOP8=1.78f;
struct Plan{float lane[12],at[12];};                 // index 1 to 10, and 11 for the burst pipe
const float hours[]={0,1.5f,1.5f,1,1.5f,1,1,2,1,1.5f,1.5f,1.2f};
//                     -    1     2     3     4    5    6    7     8     9     10    11
const Plan DRAFT ={{0,   0,    2,    2,    0,   1,   2,   1,    2,    0,    1,    2},{0,14.2f,12.8f,15.5f,8.8f,15.4f,9,   11.5f,10.8f,11.4f,8.7f, 11.5f}};
const Plan SWAP0 ={{0,   0,    0,    2,    0,   1,   2,   1,    2,    2,    1,    2},{0,14.2f,11.5f,15.5f,8.8f,15.4f,9,   11.5f,10.8f,12.7f,8.7f, 11.5f}};
const Plan SWAP1 ={{0,   0,    0,    2,    0,   1,   2,   1,    2,    2,    1,    2},{0,12.9f,10.9f,14.5f,8.8f,15.4f,9,   11.5f,10.5f,12.2f,8.7f, 11.5f}};
const Plan TRIAL ={{0,   2,    0,    2,    0,   1,   2,   1,    0,    2,    1,    2},{0,11.2f,10.9f,16.3f,8.8f,15.4f,9,   11.5f,14.0f,13.8f,8.7f, 11.5f}};
const Plan MIX1  ={{0,   0,    0,    1,    0,   1,   2,   1,    2,    2,    2,    2},{0,12.9f,10.9f,9.4f, 8.8f,15,  9,   11.0f,10.5f,12.2f,14.2f,11.5f}};
const Plan MIX2  ={{0,   0,    0,    1,    0,   1,   2,   1,    2,    2,    2,    2},{0,12.9f,10.9f,9.4f, 8.8f,15,  9,   11.0f,12.7f,10.6f,14.4f,11.5f}};
const Plan FINAL ={{0,   0,    0,    1,    0,   1,   2,   1,    2,    2,    2,    2},{0,10.2f,12.0f,9.4f, 8.4f,15,  9,   10.8f,10.3f,11.6f,13.4f,11.5f}};
const Plan REPLAN={{0,   0,    0,    1,    0,   1,   2,   1,    2,    2,    2,    2},{0,10.2f,12.0f,9.4f, 8.4f,15,  9,   10.8f,10.3f,13.1f,14.9f,11.55f}};
const Plan HUMAN ={{0,   0,    0,    1,    0,   1,   2,   1,    2,    2,    2,    2},{0,10.2f,13.1f,9.4f, 8.4f,15,  9,   10.8f,10.3f,13.1f,14.9f,11.55f}};
struct Move{float t,d;const Plan*to;float meter;};
const float A0=cue::again,A1=(cue::times-cue::again+.35f)/4;
const Move moves[]={{cue::swaps+.1f,1.0f,&SWAP0,1},{cue::less-.3f,.6f,&SWAP1,.74f},{cue::worse-.1f,.5f,&TRIAL,.95f},{cue::back-.12f,.4f,&SWAP1,.74f},
 {A0,.42f,&MIX1,.62f},{A0+A1,.42f,&MIX2,.70f},{A0+2*A1,.42f,&MIX1,.60f},{A0+3*A1,.42f,&FINAL,.44f},{cue::goes+.0f,.6f,&REPLAN,.52f},{cue::person,.9f,&HUMAN,.54f}};
struct Place{float lane,at,lift;};
Place place(int j,float t){
 Place p={DRAFT.lane[j],DRAFT.at[j],0};
 for(auto&m:moves){float q=ease(t,m.t,m.t+m.d);if(q<=0)break;
   float l=m.to->lane[j],h=m.to->at[j];bool far=fabsf(l-p.lane)>.5f;
   float up=far?(l>p.lane?.75f:.42f):h<p.at-.3f?.42f:fabsf(h-p.at)>.02f?.08f:0;
   p={mix(p.lane,l,q),mix(p.at,h,q),up*sinf(PI*q)};
 }
 return p;
}
float meter(float t){float v=1;for(auto&m:moves)v=mix(v,m.meter,ease(t,m.t+m.d*.4f,m.t+m.d+.15f));return v;}
Space board(){return {{0,1.7f,0}};}
V onBoard(float lane,float hour,float lift=0){return {-1.1f+1.26f*lane,TOP8-(hour-8)*HOUR,.12f+lift};}
bool fixedTime(int j){return j==5||j==6||j==7||j==4;}   // promised hour: held by a pushpin
void boardFrame(float t){
 Space b=board();
 block(b.at({0,0,-.12f}),PEN,4.72f,6.86f,.30f,.34f,.09f);block(b.at({0,0,.02f}),SHIRT,4.42f,6.56f,.08f,.24f,.03f);
 for(int s:{-1,1}){band(b.pos({s*1.9f,-3.2f,-.1f}),b.pos({s*2.05f,GROUND-1.7f+.12f,.3f}),.11f,.09f,PEN,16);band(b.pos({s*1.9f,-3.2f,-.15f}),b.pos({s*2.05f,GROUND-1.7f+.12f,-.8f}),.11f,.09f,PEN,16);
   for(float z:{.3f,-.8f})ball(b.pos({s*2.05f,GROUND-1.7f+.12f,z}),.13f,STOOL,14);}
 decal(b.at({-1.98f,TOP8-4.5f*HOUR,.0665f}),.46f,9*HOUR,art::hours);
 for(int l=0;l<3;l++){
   block(b.at({-1.1f+1.26f*l,TOP8-4.5f*HOUR,.05f}),ROAD,1.16f,9*HOUR+.06f,.05f,.1f,.018f);
   for(int i=0;i<18;i++)block(b.at({-1.1f+1.26f*l,TOP8-(i+.5f)*HOUR*.5f,.077f}),SAUCER,.045f,.12f,.014f,.015f,.004f);
   plumberVan(scaled(turnY(b.at({-1.1f+1.26f*l-.02f,TOP8+.10f,.26f}),PI/2),.215f),vanMat[l]);
 }
 // Driving meter along the top.
 Space m=b.at({0,2.92f,.06f});block(m.at({-1.58f,0,.0f}),SAUCER,.98f,.40f,.06f,.1f,.02f);decal(m.at({-1.58f,0,.0335f}),.80f,.36f,art::driving);
 block(m.at({.56f,0,0}),ROAD,3.06f,.34f,.07f,.16f,.02f);
 float v=2.9f*meter(t);block(m.at({-.89f+v*.5f,0,.05f}),shot==SHOT_KEEP&&t>cue::worse&&t<cue::back+.3f?ALERT:VANB,v,.24f,.12f,.115f,.045f);
}
void jobOnBoard(int j,V p,float s=1,float tilt=0){
 Space a=scaled(board().at(p+V{0,-hours[j]*HOUR*.5f,.07f},0,tilt),s);float h=hours[j]*HOUR-.035f;
 tile(a,label(j==11?I_ALERT:j-1),1.08f,h,j==11?ALERT:TOKEN);
 if(fixedTime(j)){V q=a.pos({.40f,h*.5f-.13f,.12f});band(q,q+a.dir({0,0,.12f}),.03f,.03f,STEEL,8);ball(q+a.dir({0,0,.14f}),.075f,ALERT,14);}
}
Person dispatcher(){Person p;p.cut=BOB;p.extras=GLASSES|HEADPHONES|LASHES;p.top=HOODIE;p.coat=WALL4;p.trim=TOKEN;p.inner=SHIRT;p.hair=HAIR2;p.skin=SKINA;p.accent=VANB;p.build=.96f;return p;}
void boardShots(){
 float t=timeS;boardFrame(t);
 for(int j=1;j<=10;j++){
   Place p=place(j,t);V at=onBoard(p.lane,p.at,p.lift);float tilt=.10f*p.lift*(j%2?1:-1);
   if(shot==SHOT_DRAFT){                            // dealt onto the board one by one
     const int order[]={4,10,6,9,7,8,1,2,5,3};int k=0;while(order[k]!=j)k++;
     float a=cue::drafts+.16f*k,q=ease(t,a,a+.26f);if(t<a)continue;
     at=at+V{.5f*(1-q)*(j%2?1:-1),-1.1f*(1-q),2.4f*(1-q)+settleY(t,a+.26f,.03f)};tilt=.5f*(1-q);
   }
   if(shot==SHOT_SWAP&&(j==2||j==9)){at.z+=.16f*ease(t,CUT[SHOT_SWAP]-.1f,cue::swaps+.05f)*(1-ease(t,cue::swaps+.95f,cue::swaps+1.15f));tilt+=.05f*sinf(17*t)*pulse(CUT[SHOT_SWAP]-.2f,cue::swaps+.4f);}
   if(shot==SHOT_SLOT&&(j==9||j==10))at.z+=.26f*pulse(cue::flexible+.10f*(j-9),cue::flexible+.10f*(j-9)+.5f);
   if(shot==SHOT_HUMAN&&j==2){at.z+=.12f*pulse(cue::person-.1f,cue::person+1.1f);}
   jobOnBoard(j,at,1,tilt);
 }
 if(shot==SHOT_SLOT||shot==SHOT_HUMAN){
   float q=shot==SHOT_HUMAN?1:ease(t,cue::goes-.35f,cue::goes+.65f);V at=onBoard(2,REPLAN.at[11]);
   V from=onBoard(2,9.2f)+V{1.2f,1.6f,2.2f};V p=blend(from,at,q)+V{0,0,1.0f*sinf(PI*q)+settleY(t,cue::goes+.65f,.03f)};
   jobOnBoard(11,p,1,-.35f*(1-q));
 }
 if(shot==SHOT_KEEP){
   Space b=board();
   badge(b.at({.18f,onBoard(0,12.6f).y,.75f}),TICK,pop(t,cue::better-.05f)*(1-ease(t,cue::worse-.3f,cue::worse-.1f))*1.5f);
   badge(b.at({.18f,onBoard(0,12.6f).y,.95f}),CROSS,pop(t,cue::worse+.28f)*(1-ease(t,cue::back+.12f,cue::back+.32f))*1.5f);
 }
 if(shot==SHOT_HUMAN){
   Pose p;atSides(p);p.root=turnY({{-2.62f,0,1.02f}},1.02f);
   Place q=place(2,t);V grip=board().pos(onBoard(q.lane,q.at+.75f,.30f)+V{-.40f,-.02f,0});
   float reach=ease(t,CUT[SHOT_HUMAN]-.3f,cue::person-.1f),off=ease(t,cue::person+1.15f,cue::person+1.6f);
   
   p.hand[1]=blend(p.hand[1],toRoot(p.root,grip),reach*(1-.45f*off));p.aim[1]=blend(p.aim[1],{.35f,.2f,1},reach);p.open[1]=.5f;
   p.bob=idle();p.lean=.08f*reach;p.turn=.10f+.22f*(1-off)-.75f*off;p.nod=.05f;p.gazeX=.4f*(1-off);p.lids=blink({CUT[SHOT_HUMAN]+.5f,cue::overrule+.5f});p.smile=.4f+.5f*off;p.brow=.5f*off;
   person(dispatcher(),p);
 }
}

// --- Job card, crew, counter, phone, van yard --------------------------------------------------------
void flameBadge(Space a){disk(a.at({},PI/2),TOKEN,.36f,.36f,.12f,.04f,36);disk(a.at({0,0,.05f},PI/2),SAUCER,.29f,.29f,.06f,.02f,36);decal(a.at({0,0,.0835f}),.40f,.40f,art::flame);}
void cardShot(){
 float t=timeS;float in=ease(t,CUT[SHOT_FACTS]-.35f,CUT[SHOT_FACTS]+.35f);
 Space a=Space{{0,.35f,0}}.at({0,.06f*sinf(1.4f*t),0},-.10f,.03f*sinf(1.1f*t));
 a=turnY(a,(1-in)*-.8f);
 block(a,TOKEN,3.5f,4.42f,.34f,.42f,.12f);block(a.at({0,0,.16f}),SAUCER,3.14f,4.06f,.08f,.26f,.03f);
 decal(a.at({0,0,.2045f}),2.98f,3.83f,art::card);
 const float when[]={cue::where,cue::when,cue::howlong,cue::skill};
 for(int i=0;i<4;i++){
   float s=pop(t,when[i]-.12f)*.86f;if(s<=.02f)continue;
   Space q=scaled(a.at({-.98f,1.915f-(318+226*i)/1152.f*3.83f,.36f+.5f*(1-ease(t,when[i]-.12f,when[i]+.1f))}),s);
   if(i==0)mapPin(q);else if(i==1)clockFace(q,11+.5f*(t-cue::when),VANA);else if(i==2)hourglass(q.at({},0,-PI*ease(t,when[2]-.1f,when[2]+.4f)));else flameBadge(scaled(q,1.15f));
 }
}
Person crew(int n){
 Person p;p.top=BIB;p.inner=PANTS;p.accent=TOKEN;p.coat=n==0?VANA:n==1?VANB:VANC;p.trim=SHIRT;
 if(n==0){p.cut=CROP;p.extras=CAP|BEARD;p.skin=SKINA;p.hair=HAIR2;p.build=1.12f;}
 if(n==1){p.cut=BUN;p.extras=HEADBAND|STUDS|LASHES;p.skin=SKINB;p.build=.96f;}
 if(n==2){p.cut=AFRO;p.extras=GLASSES;p.skin=SKINC;p.hair=HAIR;p.build=1.0f;}
 return p;
}
void crewShot(){
 float t=timeS,a=CUT[SHOT_RULES],land=cue::licensed+.1f;
 float over=ease(t,cue::gas,cue::only+.05f),go=ease(t,cue::only+.05f,land);
 V tilePos=blend(blend({-1.9f,4.4f,.9f},{-1.85f,3.6f,.7f},ease(t,a-.4f,cue::gas+.1f)),{0,.95f,1.12f},go)+V{0,.75f*sinf(PI*go)+.05f*sinf(3*t)*(1-go),0};
 for(int n=0;n<3;n++){
   Pose p;atSides(p);p.root=turnY({{(n-1)*1.92f,0,n==1?.12f:-.12f}},(1-n)*.16f);p.bob=idle(n*2.1f);
   float side=n==1?0:(1-n)*1.f;                     // toward the middle of the row
   p.gazeX=n==0?.5f*go:n==1?-.6f*(1-go):-.7f;p.gazeY=.8f*(1-go)-.3f*go;p.nod=-.12f*(1-go)+.05f*go;p.turn=(n==1?-.25f*(1-go):side*.35f*(n==0?go:1.f));
   p.lids=blink({a+.6f+.3f*n,a+2.3f+.2f*n});p.smile=n==1?.4f+.6f*go:.35f+.25f*go;p.brow=n==1?go:.4f;
   if(n==0){p.turn+=.22f*sinf(10*t)*pulse(cue::gas+.15f,cue::only+.55f);}
   if(n==1){float up=ease(t,cue::only,land-.05f);
     for(int s:{0,1}){p.hand[s]=blend(p.hand[s],{(s?1:-1)*.52f,.72f,1.06f},up);p.aim[s]=blend(p.aim[s],{(s?-1:1)*.45f,.35f,.8f},up);p.open[s]=up;}
     p.bob+=.05f*pulse(land,land+.35f);}
   person(crew(n),p);
   if(n==1)flameBadge(scaled(chestOf(p),.62f));
 }
 Space q={tilePos+V{0,settleY(t,land,.06f),0}};q=q.at({},-.08f,.15f*sinf(2.1f*t)*(1-go));
 tile(q,label(6),1.15f,1.15f);flameBadge(scaled(q.at({.50f,.50f,.16f}),.8f));
}
void counterShot(){
 float t=timeS;Space a={{0,-.35f,0}};
 block(a,VANA,5.3f,2.5f,1.5f,.42f,.2f);block(a.at({0,-.02f,.73f}),SAUCER,4.86f,1.5f,.1f,.24f,.04f);block(a.at({0,.10f,.77f}),PANE,4.66f,1.02f,.08f,.16f,.03f);
 for(int s:{-1,1})block(a.at({s*1.9f,-1.42f,0}),PEN,.7f,.5f,1.2f,.15f,.08f);
 odometer(a.at({0,.10f,.83f}),3628800.0*pow((double)ease(t,CUT[SHOT_COUNT]-.1f,cue::million+.05f),2.2),7,art::digits);
 for(float x:{-1.63f,.245f})oval(a.at({x,-.28f,.86f}),TOKEN,.055f,.075f,.04f,12);
 // A lever on the side, pulled as the count runs.
 float pull=.9f*ease(t,CUT[SHOT_COUNT],CUT[SHOT_COUNT]+.5f)-.9f*ease(t,cue::million,cue::million+.5f);
 V h=a.pos({2.78f,0,.1f}),e=h+V{.22f,1.25f*cosf(pull),1.25f*sinf(pull)};disk(Space{h}.at({},0,PI/2),PEN,.24f,.24f,.24f,.06f,24);rod(h+V{.12f,0,0},e,.075f,STEEL,14);ball(e,.2f,ALERT,20);
 // Ten jobs keep changing places in a rail on top.
 block(a.at({0,1.35f,.1f}),PEN,5.1f,.22f,.7f,.1f,.05f);
 const int mult[]={1,3,7,9};float clock=max(0.f,(min(t,cue::million+.1f)-CUT[SHOT_COUNT])/.42f);int step=int(clock);float q=ease(clock-step,.15f,.85f);
 auto slot=[&](int j,int s){return (j*mult[s%4]+s*3)%10;};
 for(int j=0;j<10;j++){
   float x0=slot(j,step),x1=slot(j,step+1),x=mix(x0,x1,q),dx=x1-x0;
   Space p=a.at({(x-4.5f)*.49f,1.70f+.045f*fabsf(dx)*sinf(PI*q)*1.6f,.1f+.07f*dx*sinf(PI*q)});
   tile(scaled(p,.46f),label(j));
 }
}
void phoneShot(){
 float t=timeS;table({},2.6f,2.3f);float buzz=.012f*sinf(90*t)*pulse(cue::text-.15f,cue::text+.4f);
 Space a=scaled(flat(buzz,.075f,.35f,.10f),1.42f);
 phone(a,art::screen);
 float s=pop(t,cue::text-.08f,.26f);
 if(s>.02f){Space b=scaled(a.at({0,-.10f,.09f+.22f*ease(t,cue::text-.08f,cue::text+.2f)+.012f*sinf(3*t)}),s);
   block(b,TOKEN,1.02f,.60f,.10f,.13f,.04f);block(b.at({0,0,.045f}),SAUCER,.94f,.52f,.04f,.1f,.014f);decal(b.at({0,0,.0665f}),.86f,.4387f,art::message);}
 cup({{1.42f,0,-.35f}},1);plant({{-1.65f,0,-1.0f},{.55f,0,0},{0,.55f,0},{0,0,.55f}});
}
void yardShot(){
 float t=timeS,n=cue::more;
 plumberVan(scaled(turnY({{.75f,GROUND,-1.9f}},-1.12f),1.62f),VANA);
 Pose p;atSides(p);p.root=turnY({{-.35f,0,.55f}},-.08f);
 float up=ease(t,n-.45f,n+.05f);
 p.bob=idle()+.06f*pulse(n+.05f,n+.5f);p.hand[1]=blend(p.hand[1],{1.02f,.86f,.80f},up);p.aim[1]=blend(p.aim[1],{.1f,.55f,.7f},up);p.open[1]=up;
 p.turn=.30f*up;p.gazeX=.5f*up;p.gazeY=.4f*up;p.smile=.4f+.6f*up;p.brow=up;p.lids=blink({CUT[SHOT_WORTH]+.55f,n+.9f});p.tilt=-.06f*up;p.sway=.03f*up;
 person(crew(0),p);
 V palmAt=p.root.pos({1.16f,.98f,1.0f});float s=pop(t,n-.05f,.26f);
 if(s>.02f)tile(scaled(turnY({palmAt+V{0,.66f+settleY(t,n+.2f,.06f),0}},.1f),s*1.12f),label(I_PLUS));
 // toolbox
 Space b={{-1.95f,GROUND+.38f,.75f}};b=turnY(b,.35f);block(b,ALERT,1.1f,.62f,.6f,.1f,.05f);block(b.at({0,.34f,0}),PEN,1.14f,.14f,.64f,.05f,.04f);
 arc(b.pos({-.3f,.40f,0}),b.pos({0,.86f,0}),b.pos({.3f,.40f,0}),.05f,STEEL);for(int s:{-1,1})block(b.at({s*.3f,.16f,.31f}),STEEL,.14f,.2f,.05f,.03f,.012f);
}
void foreground(){
 switch(shot){
 case SHOT_FACTS:cardShot();break;
 case SHOT_RULES:crewShot();break;
 case SHOT_COUNT:counterShot();break;
 case SHOT_DRAFT:case SHOT_SWAP:case SHOT_KEEP:case SHOT_AGAIN:case SHOT_SLOT:case SHOT_HUMAN:boardShots();break;
 case SHOT_TEXT:phoneShot();break;
 case SHOT_WORTH:yardShot();break;
 default:cityShots();
 }
}
// Turntables for review.py: 1 to 3 crew, 4 dispatcher, 5 van, 6 houses, 7 shop.
void solo(int n){
 if(n<=4){Pose p;atSides(p);p.root={{0,0,0}};person(n<4?crew(n-1):dispatcher(),p);}
 if(n==5)plumberVan({{0,-1,0},{.6f,0,0},{0,.6f,0},{0,0,.6f}},VANA);
 if(n==6)for(int k=0;k<3;k++)house({{(k-1)*1.6f,-.6f,0}},k,k==0?HOUSE2:k==1?HOUSE1:HOUSE3,k==0?WINE:k==1?COAT2:STOOL,LEAF2);
 if(n==7)tap(scaled(shop({{0,-.6f,0}},art::shop,HOUSE1,VANA,true),.82f));
}
