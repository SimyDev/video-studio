// People. A Person says who they are, a Pose says what they are doing right now.
// The same Person renders in four constructions chosen by the look:
//   SOFT rounded vinyl figure   PORTRAIT slim neck, modelled eyes   BLOCK boxes   TOY turned wood
#pragma once
enum HairCut{BALD,CROP,QUIFF,BUN,BOB,AFRO,WAVES,LONGHAIR};
enum Extra{GLASSES=1,BEARD=2,MOUSTACHE=4,BEANIE=8,CAP=16,HEADPHONES=32,STUDS=64,HOOPS=128,HEADBAND=256,
 FLOWER=512,FRECKLES=1024,SCARF=2048,BOWTIE=4096,NECKLACE=8192,LASHES=16384};
enum Top{TEE,JACKET,BIB,HOODIE};
struct Person{
 int skin=SKINA,hair=HAIR,coat=COAT,trim=COAT2,inner=SHIRT,accent=WINE,pants=PANTS,shoes=SHOES,lips=LIPS;
 HairCut cut=CROP;int extras=0;Top top=TEE;
 float build=1;                                  // shoulder width, .88 slight to 1.15 broad
 bool has(int e)const{return extras&e;}
};
// Index 0 is the -x side of the root, index 1 the +x side. A person faces root.k.
// Seated: root.o is where the seat meets the table line, so a tabletop at y=0 is at lower-rib height.
// Standing: the same root, raised by STAND. Feet go to foot[] in root space.
struct Pose{
 Space root;bool seated=true;
 float lean=0,sway=0,twist=0,bob=0;              // torso: forward, sideways, turn toward +x, lift
 float turn=0,nod=0,tilt=0;                      // head: toward +x, down, sideways
 float gazeX=0,gazeY=0,lids=1,mouth=0,smile=.4f,brow=0;   // gaze -1 to 1, lids 0 shut, mouth 0 to 1
 V hand[2]={{-.37f,.23f,1.02f},{.37f,.23f,1.02f}};       // wrists, root space. Stay within 1.45 of the shoulder
 V aim[2]={{.2f,-.12f,1},{-.2f,-.12f,1}};                 // where the fingers point, root space
 float open[2]={0,0};                            // 0 relaxed, 1 spread
 V foot[2]={{-.22f,GROUND+.28f,0},{.22f,GROUND+.28f,0}}; // ankles when standing
 float heel[2]={0,0};                            // foot pitch, positive lifts the heel
 float elbowFloor=.17f;                          // keeps elbows above a tabletop. Set to -9 without one
};
constexpr float STAND=.68f;
struct Build{float w,d,top,bot,eyeX,eyeY,browY,mouthY,neckY,headY,shoulderX,shoulderY,front;};
Build buildOf(const Person&P){
 Build b=form==SOFT?Build{.666f,.64f,.76f,-.76f,.242f,.022f,.185f,-.243f,.94f,1.665f,.523f,.689f,.343f}:
  form==PORTRAIT?Build{.445f,.453f,.647f,-.625f,.166f,.003f,.111f,-.296f,1.0f,1.93f,.46f,.92f,.341f}:
  form==TOY?Build{.628f,.607f,.64f,-.59f,.247f,.034f,.147f,-.30f,.95f,1.60f,.463f,.702f,.40f}:
  Build{.635f,.541f,.59f,-.59f,.274f,.021f,.19f,-.33f,.95f,1.63f,.544f,.671f,.365f};
 b.shoulderX*=P.build;return b;
}
// Performance helpers. Times are seconds, in order.
float talk(std::initializer_list<array<float,2>> phrases){   // jaw movement during each phrase
 float open=0;for(auto &p:phrases)open+=pulse(p[0],p[1]);
 return (.42f+.58f*sq(cosf(14.6f*timeS)))*sat(open);
}
float blink(std::initializer_list<float> times){float s=0;for(float t:times)s+=pulse(t-.1f,t+.1f);return sat(1-s);}
float idle(float phase=0){return .013f*sinf(3*timeS+phase);}
// Straight-arm hand height and offset for the current construction.
// A world point in a person's root space, for putting a hand on a prop: p.hand[1]=toRoot(p.root,phone.pos({.4f,-.2f,0})).
V toRoot(const Space&r,V p){V d=p-r.o;return {dot(d,r.i),dot(d,r.j),dot(d,r.k)};}
V armRest(int s){Build b=buildOf({});int k=s?1:-1;return {k*(b.shoulderX+.13f),b.shoulderY+STAND-1.44f,.06f};}
void atSides(Pose&p){   // relaxed standing arms
 p.seated=false;p.elbowFloor=-9;
 for(int s:{0,1}){p.hand[s]=armRest(s)+V{0,.03f+idle(s),.10f};p.aim[s]={s?-.12f:.12f,-1,.30f};}
}
// One full left-right cycle per unit of phase. To keep feet from sliding, move root by 4*length
// along root.k per cycle: root.z = z0 + 4*length*phase.
void stride(Pose&p,float phase,float length=.56f,float swing=1){
 p.seated=false;p.elbowFloor=-9;
 for(int s:{0,1}){
   float f=fract(phase+s*.5f);bool planted=f<.5f;
   float z=planted?mix(length,-length,f*2):mix(-length,length,ease(f,.5f,1)),c=cosf(f*2*PI);
   p.foot[s]={(s?1:-1)*.19f,GROUND+.28f+(planted?0:.26f*sinf((f-.5f)*2*PI)),z};
   p.heel[s]=planted?.55f*sat((f-.36f)*7):.55f*(1-ease(f,.5f,.78f))-.22f*ease(f,.80f,1);
   p.foot[s].y+=.44f*max(0.f,p.heel[s]);   // the ankle rises as the foot rolls onto its toe
   V r=armRest(1-s);   // each hand swings with the opposite foot
   p.hand[1-s]=r+V{0,.05f+.12f*c*c*(c>0?1.5f:1),swing*(.50f*c+.06f)};p.aim[1-s]={(s?1:-1)*.1f,-1,.30f+.3f*c};
 }
 p.bob=-.018f-.046f*cosf(phase*4*PI);p.lean+=.06f;p.twist+=.09f*sinf(phase*2*PI)*swing;
}

// --- Head -------------------------------------------------------------------------------------
struct Skull{
 Space h;Build b;Poly profile;
 Skull(Space s,const Build&q):h(s),b(q){
   float w=b.w,d=b.d;
   if(form==PORTRAIT)profile={{0,-.625f,0},{w*.47f,-.616f,d*.62f},{w*.79f,-.483f,d*.85f},{w*.939f,-.261f,d*.969f},{w,-.072f,d},
     {w,.247f,d*.973f},{w*.827f,.451f,d*.802f},{w*.527f,.587f,d*.58f},{0,.647f,0}};
   else if(form==TOY)profile={{0,-.59f,0},{w*.61f,-.589f,d*.6f},{w*.91f,-.492f,d*.91f},{w,-.336f,d},{w,.464f,d},
     {w*.897f,.576f,d*.82f},{w*.32f,.638f,d*.36f},{0,.64f,0}};
   else for(int i=0;i<=24;i++){float a=PI*(i/24.f-.5f);profile.push_back({w*cosf(a),b.top*sinf(a),d*cosf(a)});}
 }
 V radius(float y)const{
   if(form==BLOCK)return {b.w,y,b.d};
   for(int i=1;i<(int)profile.size();i++)if(y<=profile[i].y){
     V a=profile[i-1],c=profile[i];float f=sat((y-a.y)/max(.0001f,c.y-a.y));
     if(form==SOFT){float r=sqrtf(max(0.f,1-sq(y/b.top)));return {b.w*r,y,b.d*r};}
     return {mix(a.x,c.x,f),y,mix(a.z,c.z,f)};
   }
   return {0,y,0};
 }
 // A point on the face at local x and y, lifted off the skin by out.
 V at(float x,float y,float out=0)const{
   V r=radius(y);float z=form==BLOCK?b.d:r.z*sqrtf(max(0.f,1-sq(x/max(.01f,r.x))));
   return h.pos({x,y,z+out});
 }
 // A frame on the face that turns with the curve of the head.
 Space on(float x,float y,float out,float turn)const{return turnY({at(x,y,out),h.i,h.j,h.k},turn);}
};
// Close-fitting hair that follows the skull. front and nape are heights of the hairline.
void hairCap(const Skull&s,int m,float front,float nape,float thick=.05f,float wave=0){
 const int n=52,rows=14;vector<Vert> prev(n),cur(n);part++;
 for(int r=0;r<=rows;r++){
   for(int j=0;j<n;j++){
     float th=2*PI*j/n,c=cosf(th),sn=sinf(th);
     float line=mix(nape,front,ease(c,-.72f,.78f))+wave*cosf(3*th)+.05f*sn;
     if(fabsf(sn)>.9f&&c>.0f)line-=.17f*s.b.top*(fabsf(sn)-.9f)*10;   // sideburn
     float a=mix(asinf(max(-.98f,min(.98f,line/s.b.top))),PI*.5f,float(r)/rows),y=s.b.top*sinf(a);
     V q=s.radius(y),nrm=unit({sn*cosf(a)/s.b.w,sinf(a)/s.b.top,c*cosf(a)/s.b.d});
     cur[j]=project(s.h.pos(V{sn*q.x,y,c*q.z}+nrm*(r?thick:thick*.35f)),s.h.dir(nrm));
   }
   if(r)for(int i=0;i<n;i++){int j=(i+1)%n;quad(prev[i],prev[j],cur[j],cur[i],m);}
   swap(cur,prev);
 }
}
void hair(const Person&P,const Skull&s){
 const Space&h=s.h;const Build&b=s.b;int m=P.hair;float w=b.w,d=b.d,t=b.top;
 bool hat=P.has(BEANIE)||P.has(CAP);
 int sides=look==RIVIERA?13:26;
 if(P.cut==BALD)return;
 if(hat){hairCap(s,m,t*.5f,-t*.62f,.045f);if(P.cut==LONGHAIR||P.cut==BOB)oval(h.at({0,-t*.38f,-d*.42f}),m,w*1.06f,t*.8f,d*.72f,sides);return;}
 switch(P.cut){
 case CROP:
   hairCap(s,m,t*.56f,-t*.72f,.055f,-.02f);
   for(int i=0;i<5;i++){float x=(i-2)*.31f*w;oval(h.at({x,t*(.83f-.3f*sq(x/w)),d*(.47f-.55f*sq(x/w))},-.12f,.49f),m,w*.31f,t*.34f,d*.37f,sides);}
   break;
 case QUIFF:
   hairCap(s,m,t*.6f,-t*.6f,.05f);
   for(int k=0;k<4;k++)oval(h.at({w*(-.20f+.09f*k),t*(.80f+.07f*k),d*(.56f-.32f*k)},-.2f,.30f),m,w*.76f,t*.25f,d*.52f,sides);
   break;
 case BUN:
   hairCap(s,m,t*.58f,-t*.66f,.052f,-.03f);
   oval(h.at({-w*.35f,t*.66f,d*.54f},-.1f,.42f),m,w*.66f,t*.28f,d*.34f,sides);
   oval(h.at({w*.55f,t*.61f,d*.46f},.1f,-.534f),m,w*.51f,t*.26f,d*.31f,sides);
   oval(h.at({0,t*1.0f,-d*.72f},-.58f),m,w*.66f,t*.55f,d*.62f,sides);
   disk(h.at({0,t*.76f,-d*.52f},-.78f),P.accent,w*.55f,d*.50f,.083f,.021f);
   break;
 case BOB:
   oval(h.at({0,t*.10f,-d*.36f}),m,w*1.22f,t*1.22f,d*1.08f,sides+8);
   hairCap(s,m,t*.5f,-t*.2f,.09f);
   for(int i=-3;i<=3;i++)oval(h.at({w*.26f*i,t*(.60f-.011f*i),d*(.92f-.045f*i*i)}),m,w*.25f,t*.21f,d*.19f,sides);
   for(int k:{-1,1})oval(h.at({k*w*1.0f,-t*.07f,-d*.02f},0,k*.124f),m,w*.30f,t*.96f,d*.70f,sides);
   break;
 case AFRO:{
   float R=form==PORTRAIT?1.45f:1.2f;
   oval(h.at({0,t*.42f,-d*.5f}),m,w*R*1.06f,t*1.14f,d*R,15);
   for(int i=0;i<60;i++){
     float c=1-2*(i+.5f)/60,q=sqrtf(1-c*c),a=2.399964f*i;
     V p={w*R*1.06f*q*cosf(a),t*(.45f+1.08f*c),d*(-.55f+R*1.04f*q*sinf(a))};
     if(p.z>.05f&&p.y<t*.74f)continue;
     float r=(.17f+.085f*sq(sinf(i*1.24f)))*(form==PORTRAIT?1.f:1.12f);
     oval(h.at(p),i%3?m:(look==RIVIERA?SHADE:m),r,r*1.06f,r,look==RIVIERA?9:16);
   }
   hairCap(s,m,t*.66f,-t*.5f,.06f);
   break;}
 case WAVES:
   hairCap(s,m,t*.62f,-t*.5f,.05f);
   oval(h.at({0,0,-d*.46f}),m,w*1.28f,t*1.18f,d*1.03f,sides+6);
   for(int k:{-1,1}){
     for(int j=0;j<4;j++)oval(h.at({k*w*(.90f+.17f*sinf(j*.79f)),t*(.68f-.37f*j),-d*(.19f+.12f*j)},.514f,-.32f*k),m,w*.37f,t*.43f,d*.73f,sides);
     oval(h.at({k*w*.78f,-t*.82f,-d*.59f},-.3f),m,w*.53f,t*.30f,d*.80f,sides);
   }
   for(int i=0;i<4;i++)oval(h.at({w*(-.30f+.106f*i),t*(.66f+.11f*i),d*(.66f-.24f*i)},-.275f,.315f),m,w*.9f,t*.22f,d*.40f,sides);
   oval(h.at({w*.745f,t*.58f,d*.40f},-.135f,-.678f),m,w*.62f,t*.21f,d*.47f,sides);
   break;
 case LONGHAIR:
   hairCap(s,m,t*.56f,-t*.5f,.06f);
   oval(h.at({0,-t*.28f,-d*.52f}),m,w*1.16f,t*1.38f,d*.80f,sides+6);
   for(int k:{-1,1}){
     oval(h.at({k*w*.98f,-t*.42f,-d*.12f},.05f,k*.07f),m,w*.27f,t*1.16f,d*.48f,sides);
     oval(h.at({k*w*.47f,t*.68f,d*.50f},-.2f,-k*.62f),m,w*.60f,t*.24f,d*.36f,sides);
   }
   break;
 default:break;
 }
}
void extras(const Person&P,const Skull&s){
 const Space&h=s.h;const Build&b=s.b;float w=b.w,d=b.d,t=b.top;
 if(P.has(BEANIE)){
   hairCap(s,P.trim,t*.50f,t*.28f,.10f);
   oval(h.at({0,t*.92f,-d*.04f}),P.trim,w*.99f,t*.48f,d*.98f,34);
   disk(h.at({0,t*.60f,0}),P.coat,w*1.17f,d*1.17f,.24f,.05f);
   for(int i=0;i<34;i++){float f=i*PI/17;band(h.pos({w*1.175f*sinf(f),t*.60f-.08f,d*1.175f*cosf(f)}),h.pos({w*1.175f*sinf(f),t*.60f+.08f,d*1.175f*cosf(f)}),.011f,.011f,P.trim,7);}
   ball(h.pos({0,t*1.46f,-d*.04f}),.147f,P.accent,20);
 }
 if(P.has(CAP)){
   hairCap(s,P.accent,t*.50f,t*.2f,.085f);
   oval(h.at({0,t*.80f,-d*.06f}),P.accent,w*1.07f,t*.46f,d*1.07f,30);
   oval(h.at({0,t*.52f,d*1.05f},.16f),P.accent,w*.80f,.05f,d*.62f,28);
   ball(h.pos({0,t*1.25f,-d*.06f}),.05f,P.trim,12);
 }
 if(P.has(HEADBAND))ring(h.at({0,t*.52f,-d*.10f},PI*.5f+.2f),w*1.13f,d*1.13f,.045f,P.accent,40);
 if(P.has(HEADPHONES)){
   Poly arch;for(int i=0;i<=24;i++){float a=PI*i/24;arch.push_back(h.pos({w*1.24f*cosf(a),t*(.05f+1.22f*sinf(a)),0}));}
   sweep(arch,.055f,BLACK,10);
   for(int k:{-1,1}){Space e=h.at({k*w*1.10f,-.03f,0},0,PI/2);disk(e,IRIS,.23f,.25f,.16f,.05f);disk(e.at({0,-k*.11f,0}),TRIM,.16f,.17f,.06f,.02f);}
 }
 for(int k:{-1,1}){
   V lobe=h.pos({k*(w+.03f),-.15f,.05f});
   if(P.has(STUDS))ball(lobe,.055f,GOLD,16);
   if(P.has(HOOPS)){ball(lobe,.04f,GOLD,14);ring(turnY({lobe+h.dir({k*.01f,-.17f,-.02f}),h.i,h.j,h.k},k*.984f),.148f,.171f,.018f,GOLD,24);}
 }
 if(P.has(GLASSES)){
   float r=form==PORTRAIT?.145f:.20f,out=form==PORTRAIT?.075f:.07f;
   for(int k:{-1,1}){
     Space e=s.on(k*b.eyeX*1.04f,b.eyeY,out,k*.22f);
     ring(e,r,r*.93f,.018f,BLACK,32);
     rod(e.pos({k*r*.98f,.04f,0}),h.pos({k*(w+.02f),.05f,.03f}),.017f,BLACK,8);
   }
   V l=s.on(-b.eyeX*1.04f,b.eyeY,out,-.22f).pos({r,.02f,0}),q=s.on(b.eyeX*1.04f,b.eyeY,out,.22f).pos({-r,.02f,0});
   arc(l,(l+q)*.5f+h.dir({0,.05f,.02f}),q,.016f,BLACK);
 }
 if(P.has(BEARD)){
   float y0=b.mouthY-.10f;
   disk(h.at({0,y0-.10f*t-.06f,d*.03f}),P.hair,w*1.03f,d*1.02f,t*.72f,t*.28f);
   for(int i=-3;i<=3;i++)oval(h.at({i*w*.26f,b.bot+.02f,d*(.86f-.036f*i*i)}),P.hair,w*.23f,t*.36f,d*.2f,14);
   for(int k:{-1,1})oval(h.at({k*w*.95f,-t*.28f,d*.12f}),P.hair,w*.14f,t*.62f,d*.34f,18);
 }
 if(P.has(MOUSTACHE)||P.has(BEARD))for(int k:{-1,1})
   oval(s.on(k*w*.18f,b.mouthY+.085f,P.has(BEARD)?.085f:.015f,k*.2f).at({},0,-k*.235f),P.hair,w*.27f,t*.085f,d*.105f,16);
 if(P.has(FLOWER)){
   V c={-w*.80f,t*.58f,d*.86f};
   for(int i=0;i<5;i++)ball(h.pos(c+V{.104f*cosf(i*2*PI/5),.104f*sinf(i*2*PI/5),0}),.087f,P.inner);
   ball(h.pos(c+V{0,0,.062f}),.079f,GOLD);
 }
 if(P.has(FRECKLES))for(int k:{-1,1})for(int j=0;j<3;j++)ball(s.at(k*w*(.40f+.10f*j),-.093f+.018f*(j%2),.001f),.011f,FRECKLE,9);
}
void face(const Person&P,const Pose&q,const Skull&s){
 const Space&h=s.h;const Build&b=s.b;
 float lift=.035f*q.brow,aim=.034f*q.gazeX,rise=.026f*q.gazeY;
 bool fine=form==PORTRAIT;
 for(int k:{-1,1}){
   if(fine){
     Space e=s.on(k*b.eyeX,b.eyeY,-.004f,k*.394f);
     oval(e.at({0,0,.004f},0,k*.072f),SHIRT,.099f,.006f+.045f*q.lids,.014f,16);
     oval(e.at({aim*.9f,rise*.5f,.016f}),IRIS,.038f,.004f+q.lids*.046f,.012f,13);
     if(q.lids>.55f)ball(e.pos({aim*.9f-.011f,.011f,.029f}),.009f,LIGHT,9);
     bool lash=P.has(LASHES);
     arc(e.pos({k*-.081f,0,.009f}),e.pos({k*.008f,q.lids*.085f,.024f}),e.pos({k*(lash?.137f:.098f),.019f,.001f}),lash?.012f:.009f,IRIS);
     arc(e.pos({k*-.109f,b.browY+lift-.012f,.007f}),e.pos({k*.008f,b.browY+lift+.068f,.031f}),e.pos({k*.126f,b.browY+lift+.012f,-.004f}),lash?.016f:.022f,P.hair);
   }else{
     bool toy=form==TOY;
     Space e=s.on(k*b.eyeX+aim,b.eyeY+rise,.010f,k*.345f);
     oval(e,IRIS,toy?.046f:.054f,.011f+(toy?.071f:.077f)*q.lids,.031f,18);
     if(q.lids>.4f&&!toy)ball(e.pos({-.012f,.033f*q.lids,.029f}),.014f,LIGHT,10);
     if(P.has(LASHES))arc(e.pos({-k*.05f,.07f*q.lids,.012f}),e.pos({k*.03f,.125f*q.lids,.02f}),e.pos({k*.105f,.075f*q.lids,-.005f}),.014f,IRIS);
     float y=b.browY+lift;
     arc(s.at(k*(b.eyeX-.094f),y,.022f),s.at(k*b.eyeX,y+.052f,.043f),s.at(k*(b.eyeX+.094f),y,.022f),toy?.018f:.023f,P.hair);
     if(look!=BLUEPRINT&&look!=PRINT)oval(s.on(k*b.w*.60f,b.eyeY-.15f,.004f,k*.6f),BLUSH,toy?.10f:.085f,toy?.085f:.048f,.014f,16);
   }
   if(form!=BLOCK)oval(h.at({k*b.w*.985f,-.04f,.0f}),P.skin,fine?.085f:.115f,.152f,fine?.063f:.096f,18);
 }
 if(fine)revolved(h.at({0,-.065f,b.d*.954f},-.354f),P.skin,{{0,-.144f,0},{.077f,-.094f,.084f},{.052f,-.045f,.093f},{.028f,.171f,.021f},{0,.19f,0}},look==RIVIERA?9:22);
 else oval(h.at({0,-.067f,b.d*.985f}),P.has(BEARD)?BLUSH:P.skin,.078f,.079f,.098f,18);
 // Mouth: a curve that widens with the smile, plus an opening for speech.
 float y=b.mouthY,out=P.has(BEARD)?.085f:.012f,span=(fine?.13f:.125f)+.02f*q.mouth+.012f*q.smile,up=.085f*q.smile;
 arc(s.at(-span,y+up*.6f,out),s.at(0,y-.03f-up*.5f,out+.03f),s.at(span,y+up*.6f,out),fine?.017f:.018f,P.lips);
 if(fine)oval(h.at({0,y-.011f,b.d*.952f+.009f+(P.has(BEARD)?.08f:0)},.176f),P.lips,.095f,.014f+.044f*q.mouth,.026f,18);
 if(q.mouth>.02f)oval(s.on(0,y-.014f,out-.004f,0).at({},.25f),IRIS,fine?.072f:.105f,.010f+(fine?.036f:.063f)*q.mouth,.024f,18);
}
void blockHead(const Person&P,const Pose&q,Space h){
 int m=P.hair,skin=P.skin;
 auto brick=[&](float x,float y,float z,float w,float d,float l,int c){box(h.at({x,y,z}),c,w,d,l);};
 brick(0,0,0,1.27f,1.18f,1.082f,skin);brick(0,-.593f,.012f,1.04f,.096f,.94f,skin);
 bool hat=P.has(CAP)||P.has(BEANIE);
 if(P.cut!=BALD){
   brick(0,.1f,-.46f,1.40f,1.1f,.36f,m);
   if(!hat)brick(0,.606f,0,1.46f,.36f,1.22f,m);
   for(int s:{-1,1})brick(s*.667f,.30f,-.12f,.144f,.44f,.92f,m);
 }
 if(!hat)switch(P.cut){
 case CROP:for(int i=0;i<4;i++)brick(-.45f+i*.3f,.47f,.575f,.26f,.20f+.06f*(i%2),.12f,m);break;
 case QUIFF:brick(.05f,.84f,.12f,1.2f,.2f,.9f,m);brick(.15f,.98f,.3f,.9f,.16f,.6f,m);brick(0,.50f,.58f,1.3f,.2f,.12f,m);break;
 case BUN:for(int i=0;i<5;i++)brick(-.61f+i*.244f,.42f+i*.047f,.601f,.247f,.205f,.121f,m);
   brick(-.246f,.867f,-.415f,.776f,.411f,.64f,m);brick(-.246f,1.128f,-.415f,.579f,.122f,.424f,m);brick(-.246f,.69f,-.415f,.84f,.08f,.70f,P.accent);break;
 case BOB:case WAVES:for(int s:{-1,1})brick(s*.72f,-.06f,-.10f,.2f,1.16f,.98f,m);brick(0,-.06f,-.60f,1.5f,1.2f,.2f,m);brick(0,.44f,.585f,1.38f,.26f,.13f,m);break;
 case AFRO:brick(0,.78f,-.1f,1.86f,.72f,1.66f,m);brick(0,1.2f,-.1f,1.4f,.2f,1.2f,m);for(int s:{-1,1})brick(s*.82f,.24f,-.2f,.3f,.8f,1.2f,m);brick(0,.2f,-.78f,1.6f,1.0f,.3f,m);break;
 case LONGHAIR:for(int s:{-1,1})brick(s*.74f,-.38f,-.16f,.2f,1.8f,.82f,m);brick(0,-.42f,-.60f,1.5f,1.9f,.22f,m);brick(-.2f,.46f,.585f,.96f,.2f,.12f,m);break;
 default:break;}
 if(hat){
   int c=P.has(CAP)?P.accent:P.trim;
   brick(0,.779f,-.03f,1.42f,.41f,1.29f,c);brick(0,1.009f,-.031f,1.194f,.132f,1.078f,c);
   brick(0,.519f,0,1.58f,.247f,1.478f,P.has(CAP)?ACCENT:P.coat);
   if(P.has(CAP))brick(0,.43f,.92f,1.2f,.07f,.5f,ACCENT);else brick(0,1.16f,-.03f,.28f,.2f,.28f,P.accent);
 }
 for(int s:{-1,1}){
   brick(s*.68f,-.071f,.006f,.17f,.288f,.26f,skin);
   brick(s*.281f,.19f+.037f*q.brow,.555f,.203f,.053f,.033f,P.hair);
   float x=s*.27f+.05f*q.gazeX,y=.021f+.03f*q.gazeY;
   brick(x,y,.555f,.114f,.042f+.139f*q.lids,.049f,IRIS);
   if(q.lids>.65f)brick(x-.02f,y+.055f,.587f,.045f,.038f,.012f,LIGHT);
   brick(s*.44f,-.201f,.549f,.2f,.084f,.017f,BLUSH);
   if(P.has(GLASSES)){
     for(int k:{-1,1}){brick(s*.32f,.027f+k*.195f,.646f,.52f,.049f,.076f,BLACK);brick(s*.32f+k*.232f,.027f,.646f,.056f,.39f,.076f,BLACK);}
     brick(s*.65f,.093f,.39f,.052f,.071f,.58f,BLACK);
   }
   if(P.has(STUDS)||P.has(HOOPS))brick(s*.724f,-.239f,.083f,.105f,P.has(HOOPS)?.28f:.146f,.111f,GOLD);
   if(P.has(HEADPHONES)){
     brick(s*.76f,-.021f,.034f,.154f,.456f,.438f,IRIS);brick(s*.858f,-.022f,.034f,.091f,.31f,.318f,TRIM);
     float e=hat?1.17f:.92f;brick(s*.812f,(e+.15f)*.5f,.031f,.098f,e-.10f,.159f,BLACK);brick(s*.638f,e-.05f,.031f,.349f,.103f,.158f,BLACK);
   }
   if(P.has(MOUSTACHE)||P.has(BEARD))brick(s*.15f,-.235f,.60f,.28f,.09f,.1f,m);
   if(P.has(BEARD))brick(s*.55f,-.36f,.12f,.24f,.56f,.94f,m);
 }
 if(P.has(HEADPHONES))brick(0,hat?1.17f:.92f,.031f,1.11f,.114f,.161f,BLACK);
 if(P.has(HEADBAND))brick(0,.36f,.02f,1.5f,.12f,1.24f,P.accent);
 if(P.has(FLOWER)){for(int a:{-1,1}){brick(-.5f+a*.11f,.5f,.67f,.11f,.11f,.08f,P.inner);brick(-.5f,.5f+a*.11f,.67f,.11f,.11f,.08f,P.inner);}brick(-.5f,.5f,.69f,.12f,.12f,.1f,GOLD);}
 if(P.has(BEARD)){brick(0,-.50f,.50f,1.0f,.34f,.30f,m);brick(0,-.68f,.36f,.7f,.2f,.42f,m);}
 brick(0,-.118f,.598f,.129f,.098f,.14f,skin);
 float y=-.33f,z=P.has(BEARD)?.665f:.552f;
 brick(0,y,z,.288f,.054f+q.mouth*.114f,.029f,P.lips);
 if(q.smile>.2f)for(int s:{-1,1})brick(s*.159f,y+.034f,z+.005f,.058f,.051f,.028f,P.lips);
}
void head(const Person&P,const Pose&q,Space h,const Build&b){
 if(form==BLOCK){blockHead(P,q,h);return;}
 Skull s(h,b);
 revolved(h,P.skin,s.profile,look==RIVIERA?14:44);
 face(P,q,s);hair(P,s);extras(P,s);
}

// --- Body -------------------------------------------------------------------------------------
void torso(const Person&P,Space a,const Build&b){
 float w=b.shoulderX,y=b.shoulderY,z=b.front;int m=P.coat;
 if(form==BLOCK){
   float k=P.build;
   box(a.at({0,.206f,0}),m,1.045f*k,1.351f,.73f);box(a.at({0,.98f,0}),P.skin,.438f,.36f,.399f);
   if(P.top==JACKET){
     box(a.at({0,.45f,.372f}),P.inner,.32f,.84f,.03f);
     for(int i:{-1,1}){box(a.at({i*.23f,.60f,.385f}),P.trim,.17f,.54f,.05f);box(a.at({i*.278f,.843f,.226f}),P.trim,.401f,.197f,.453f);}
     box(a.at({0,.02f,.375f}),GOLD,.07f,.07f,.04f);
   }else if(P.top==BIB){
     box(a.at({0,.018f,.387f}),P.inner,.729f,1.002f,.068f);
     for(int i:{-1,1}){box(a.at({i*.259f,.678f,.386f}),P.inner,.136f,.428f,.081f);box(a.at({i*.26f,.482f,.445f}),GOLD,.085f,.086f,.035f);}
     box(a.at({0,.2f,.437f}),P.accent,.36f,.24f,.029f);
   }else if(P.top==HOODIE){
     box(a.at({0,.86f,-.12f}),P.trim,.92f,.26f,.82f);box(a.at({0,-.05f,.385f}),P.trim,.62f,.36f,.06f);
     for(int i:{-1,1})box(a.at({i*.12f,.58f,.38f}),P.inner,.04f,.36f,.03f);
   }else{box(a.at({0,.83f,.0f}),P.trim,.60f,.12f,.76f);box(a.at({0,.34f,.372f}),P.accent,.34f,.34f,.02f);}
   if(P.has(SCARF)){box(a.at({0,.9f,0}),P.accent,.74f,.2f,.8f);box(a.at({-.22f,.55f,.40f}),P.accent,.2f,.6f,.1f);}
   if(P.has(BOWTIE)){for(int i:{-1,1})box(a.at({i*.12f,.80f,.42f}),P.accent,.15f,.15f,.07f);box(a.at({0,.80f,.44f}),P.accent,.07f,.09f,.08f);}
   return;
 }
 float neck=form==SOFT?.19f:form==TOY?.24f:.155f;
 band(a.pos({0,y-.05f,0}),a.pos({0,b.headY-.32f,0}),neck*1.08f,neck,P.skin);
 if(form==SOFT){float k=P.build;revolved(a,m,{{0,-.516f,0},{.467f*k,-.481f,.333f},{.516f*k,-.38f,.354f},{.576f*k,.528f,.355f},{.588f*k,.698f,.359f},{.544f*k,.816f,.339f},{.354f*k,.936f,.265f},{.187f,.941f,.192f}},38);}
 else if(form==TOY)revolved(a,m,{{0,-.55f,0},{.508f,-.543f,.448f},{.58f,-.411f,.468f},{.58f,-.255f,.457f},{.533f,.642f,.384f},{.45f,.82f,.347f},{.35f,.94f,.301f},{0,.981f,0}},36);
 else revolved(a,m,{{0,-.57f,0},{w*1.136f,-.51f,.361f},{w*1.055f,-.253f,.34f},{w*.879f,.106f,.283f},{w*1.015f,.667f,.344f},{w*1.076f,y-.021f,.316f},{w*.914f,y+.101f,.251f},{.161f,y+.161f,.151f},{0,y+.145f,0}},look==RIVIERA?13:36);
 float collar=form==SOFT?.943f:form==TOY?.95f:y+.135f;
 Space q=a.at({0,0,z},form==TOY?-.06f:.012f);
 if(P.top==JACKET){
   Mold({{-.25f,y+.17f},{.25f,y+.17f},{0,.22f}},.058f,.014f).draw(q,P.inner);
   for(int s:{-1,1}){
     Space f=q.at({0,0,.034f});f.i=f.i*s;
     Mold({{.005f,.2f},{.335f,y-.10f},{.252f,y-.03f},{.36f,y+.015f},{.20f,y+.175f}},.044f,.011f).draw(f,P.trim);
   }
   for(int j=0;j<2;j++)ball(q.pos({.02f,-.14f+.2f*j,.03f}),.033f,GOLD);
   disk(a.at({0,collar,0}),P.inner,neck*1.3f,neck*1.22f,.09f,.034f);
 }else if(P.top==BIB){
   for(int k:{-1,1})arc(a.pos({k*.25f,.43f,z+.006f}),a.pos({k*.302f,y+.17f,z+.02f}),a.pos({k*.26f,y+.14f,.12f}),.044f,P.inner);
   block(q.at({0,-.02f,.0f}),P.inner,.80f,1.02f,.09f,.112f,.04f);
   block(q.at({0,.18f,.055f}),P.accent,.44f,.25f,.048f,.037f,.015f);
   for(int k:{-1,1})ball(q.pos({k*.28f,.43f,.05f}),.034f,GOLD);
   disk(a.at({0,collar,0}),P.trim,neck*1.35f,neck*1.28f,.09f,.034f);
 }else if(P.top==HOODIE){
   oval(a.at({0,collar-.03f,-.13f},-.28f),P.trim,neck*2.1f,.15f,neck*1.95f,26);
   oval(a.at({0,collar-.09f,-.30f},.3f),P.trim,neck*1.7f,.25f,.17f,22);
   block(q.at({0,-.13f,.02f}),P.trim,.64f,.36f,.06f,.1f,.025f);
   for(int k:{-1,1}){rod(q.pos({k*.10f,y+.10f,.03f}),q.pos({k*.115f,y-.22f,.045f}),.016f,P.inner,8);ball(q.pos({k*.115f,y-.25f,.045f}),.026f,P.inner,10);}
 }else{
   disk(a.at({0,collar,0}),P.trim,neck*1.35f,neck*1.28f,.085f,.034f);
 }
 if(P.has(SCARF)){
   disk(a.at({0,collar+.02f,0}),P.accent,neck*1.9f,neck*1.8f,.18f,.08f);
   block(a.at({-.2f,y-.06f,z+.04f},-.05f,-.18f),P.accent,.19f,.56f,.09f,.058f,.042f);
 }
 if(P.has(BOWTIE)){for(int s:{-1,1})oval(q.at({s*.09f,y+.10f,.075f},0,s*.14f),P.accent,.107f,.08f,.043f);ball(q.pos({0,y+.105f,.10f}),.051f,P.accent);}
 if(P.has(NECKLACE))for(int i=0;i<=16;i++){float x=i/8.f-1;ball(q.pos({x*.19f,y-.06f+.19f*x*x,.06f}),.026f,GOLD,9);}
}
void sleeve(V a,V e,V w,const Person&P){
 V u=unit(w-e);int m=P.coat,cuff=P.top==JACKET?P.inner:P.trim;
 if(form==BLOCK){
   link(a,e,.343f,.339f,m);link(e,w,.322f,.332f,m);box({e},m,.341f,.314f,.346f);link(w-u*.15f,w,.343f,.354f,cuff);return;
 }
 if(form==TOY){
   int i=0;for(V f:{a,e,w}){ball(f,i++==2?.138f:.183f,WOOD,22);disk(axis(f+V{0,0,.151f},{0,0,1}),GOLD,.058f,.058f,.053f,.013f);}
   band(a,e,.179f,.154f,m);band(e,w,.16f,.118f,m);band(w-u*.15f,w-u*.079f,.134f,.121f,cuff);return;
 }
 bool soft=form==SOFT,bare=P.top==TEE;
 float r0=soft?.19f:.159f,r1=soft?.168f:.132f,r2=soft?.122f:.094f;
 if(bare){   // short sleeve, then skin
   V half=a+(e-a)*.62f;
   ball(a,r0,m,17);band(a,half,r0,r0*.98f,m);band(half,e,r1*.80f,r1*.74f,P.skin);ball(e,r1*.74f,P.skin,16);band(e,w,r1*.74f,r2*.74f,P.skin);ball(w,r2*.74f,P.skin,14);return;
 }
 band(a,e,r0,r1,m);ball(a,r0,m,17);ball(e,r1,m,17);band(e,w-u*.06f,r1,r2,m);band(w-u*.12f,w,r2*1.07f,r2*1.06f,cuff);
}
// p is the wrist, dir the fingers, up the back of the hand.
void palm(V p,V dir,V up,int skin,float open){
 V f=unit(dir),n0=fabsf(dot(f,unit(up)))>.96f?V{0,0,1}:up,side=unit(cross(n0,f)),normal=unit(cross(f,side));
 Space a={p,side,normal,f};
 if(form==BLOCK){box(a.at({0,0,.111f}),skin,.336f,.234f,.355f);box(a.at({.179f,.054f,.074f}),skin,.102f,.154f,.169f);return;}
 if(form==TOY){oval(a.at({0,0,.141f}),skin,.166f,.122f,.209f);ball(a.pos({.127f,.071f,.109f}),.077f,skin);return;}
 float k=form==SOFT?1.24f:1;
 oval(a.at({0,0,.072f*k}),skin,.114f*k,.065f*k,.139f*k,18);
 for(int j=0;j<4;j++){
   float x=(j-1.5f)*.053f*k,z=(.318f-.026f*abs(j-1))*(k>1?.98f:1);
   rod(a.pos({x,0,.127f}),a.pos({x*(1+.297f*open),.045f*open,z}),.030f*k,skin,10);
 }
 rod(a.pos({.066f*k,.022f,.037f}),a.pos({.146f*k,.031f+open*.06f,.16f}),.043f*k,skin,12);
}
// Elbow or knee for a two-segment limb from a to c, bending toward pole.
V joint(V a,V c,V pole,float l1,float l2){
 V d=c-a;float len=sqrtf(max(.0001f,dot(d,d)));V u=d*(1/len);
 float x=min(len,l1+l2-.001f),along=(l1*l1-l2*l2+x*x)/(2*x),h=sqrtf(max(.004f,l1*l1-along*along));
 V p=pole-u*dot(u,pole);return a+u*(along*len/x)+unit(p)*h;
}
void legs(const Person&P,const Pose&q,const Space&hips){
 const Space&a=q.root;
 for(int s:{0,1}){
   int k=s?1:-1;float spread=form==SOFT?1.15f:1;
   V hip,knee,ankle;
   if(q.seated){
     hip=a.pos({k*.233f*spread,-.356f,.021f});knee=a.pos({k*.225f*spread,-.45f,.99f});ankle=a.pos({k*.25f*spread,-1.80f,.82f+k*.12f});
   }else{
     hip=hips.pos({k*.215f*spread,-.40f,0});ankle=a.pos(q.foot[s]);knee=joint(hip,ankle,a.dir({k*.05f,0,1}),1.04f,1.10f);
   }
   Space ft=Space{ankle,a.i,a.j,a.k}.at({},q.seated?0:q.heel[s]);
   if(form==BLOCK){
     link(hip,knee,.39f,.393f,P.pants);link(knee,ankle,.336f,.376f,P.pants);
     box(ft.at({0,-.092f,.104f}),P.shoes,.387f,.261f,.678f);box(ft.at({0,-.233f,.101f}),SHIRT,.411f,.09f,.688f);continue;
   }
   float r=form==PORTRAIT?.175f:.218f;
   rod(hip,knee,r,P.pants,16);band(knee,ankle,r,form==PORTRAIT?.13f:.155f,P.pants);
   if(form==TOY){ball(knee,r,WOOD);band(ankle,ankle+unit(knee-ankle)*.22f,.148f,.144f,SHIRT);}
   oval(ft.at({0,-.14f,.16f}),P.shoes,.198f,.15f,.385f,20);
   block(ft.at({0,-.25f,.16f},-PI/2),BORDER,.39f,.738f,.07f,.162f,.028f);
 }
}
Space torsoOf(const Pose&q){return turnY(q.root.at({0,(q.seated?0:STAND)+q.bob,.036f},q.lean,-q.sway),q.twist);}
// The front of the chest, k pointing out, for a badge, a name tag or a lanyard.
Space chestOf(const Pose&q){return torsoOf(q).at({0,.20f,form==PORTRAIT?.38f:form==BLOCK?.36f:.47f});}
// Draws a whole person and returns the head frame, handy for aiming a camera or attaching a prop.
Space person(const Person&P,const Pose&q){
 Build b=buildOf(P);
 Space top=torsoOf(q);
 legs(P,q,top);
 if(!q.seated){   // hips join the jacket to the legs
   if(form==BLOCK)box(top.at({0,-.50f,0}),P.pants,.86f*P.build,.28f,.60f);
   else oval(top.at({0,-.45f,0}),P.pants,form==PORTRAIT?.44f:.50f,.25f,.35f,26);
 }
 torso(P,top,b);
 Space h=turnY(top.at({0,b.headY,.079f}),q.turn).at({},q.nod-.77f*q.lean,-q.tilt);
 head(P,q,h,b);
 for(int s:{0,1}){
   int k=s?1:-1;
   V shoulder=top.pos({k*b.shoulderX,b.shoulderY,.012f}),w=q.root.pos(q.hand[s]);
   V elbow=joint(shoulder,w,q.root.dir({k*.41f,-1,-.34f}),.746f,.746f);
   elbow.y=max(elbow.y,q.root.o.y+q.elbowFloor);
   sleeve(shoulder,elbow,w,P);
   palm(w,q.root.dir(q.aim[s]),{0,1,0},P.skin,q.open[s]);
 }
 return h;
}
// A hand holding a pen, for overhead inserts. Drive tip with Sheet::point so ink and nib agree.
// The forearm leaves toward +x. Pass mirror=-1 for a left hand.
void writingHand(V tip,const Person&P,float mirror=1){
 float k=mirror;V v=unit({.47f*k,.87f,-.11f});auto at=[&](float s){return tip+v*s;};
 V knuckle=at(.37f),w=knuckle+V{.501f*k,-.058f,.19f},u=unit({1.19f*k,.12f,.326f}),back=w+u*3.4f;   // runs out of frame
 int skin=P.skin,coat=P.top==TEE?P.skin:P.coat,cuff=P.top==JACKET?P.inner:P.trim;
 pen(tip,v);
 if(form==BLOCK){
   link(w,back,.365f,.38f,coat);link(w,w+u*.145f,.4f,.399f,cuff);
   box(turnY({knuckle+V{.27f*k,-.017f,.089f}},-.25f*k),skin,.51f,.319f,.44f);
   box({knuckle+V{.022f*k,.042f,-.077f}},skin,.234f,.214f,.221f);box({knuckle+V{.088f*k,-.05f,.158f}},skin,.244f,.176f,.22f);
   return;
 }
 band(w,w+u*1.25f,P.top==TEE?.150f:.176f,P.top==TEE?.19f:.25f,coat);band(w+u*1.25f,back,P.top==TEE?.19f:.25f,P.top==TEE?.22f:.29f,coat);if(P.top!=TEE)band(w,w+u*.163f,.185f,.192f,cuff);
 if(form==TOY){ball(w,.195f,skin,22);disk({w+V{0,.18f,0}},GOLD,.088f,.088f,.05f);}
 oval(turnY({(w+knuckle)*.5f+V{.057f*k,-.036f,.025f}},-.24f*k),skin,.348f,.156f,.224f,22);
 for(int j=0;j<3;j++){
   V p=knuckle+V{(.106f+.098f*j)*k,-.121f,.005f+.107f*j};
   rod(w+V{-.046f*k,-.06f,.083f*j-.16f},p,.071f,skin);rod(p,p+V{-.079f*k,-.014f,.051f},.068f,skin);
 }
 arc(w+V{-.146f*k,.028f,-.116f},knuckle+V{-.088f*k,.26f,-.177f},at(.294f)-V{.043f*k,.002f,.059f},.077f,skin);
 rod(w+V{-.128f*k,-.046f,.06f},at(.265f)+V{.056f*k,.005f,.068f},.083f,skin,17);
}
