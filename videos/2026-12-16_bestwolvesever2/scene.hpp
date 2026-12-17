// Miniature basketball arena. All object dimensions are local to their mounting point.
#pragma once
float land(float at,float duration=.5f){return ease(timeS,at-duration,at);}
void ink(Space a,Region text,float w,float h){decal(a,w,h,text);}
void plaque(Space a,Region text,float w,float h,float tw,float th,int edge=POOL){
 block(a,edge,w,h,.15f,min(.13f,h*.23f),.038f);
 block(a.at({0,0,.068f}),NIGHT,w-.085f,h-.085f,.07f,min(.095f,h*.18f),.026f);
 ink(a.at({0,0,.108f}),text,tw,th);
}
void leather(Space a,float r,float spin=0,bool gold=false){
 Inside local(scaled(turnY(a.at({},.21f,-.39f+spin),.44f+spin*.54f),r));
 int channel=gold?KRAFT2:SEAM;
 oval({},gold?HONEY:RUBBER,1,1,1,44);
 ring(turnY({},PI/2),.991f,.991f,.033f,channel,64);
 ring(Space{}.at({},PI/2),.991f,.991f,.033f,channel,64);
 for(int s:{-1,1}){
   Poly seam;
   for(int i=0;i<=72;i++){
     float f=2*PI*i/72,x=s*(.49f+.22f*cosf(2*f)),v=sqrtf(.982f-x*x);
     seam.push_back({x,v*cosf(f),v*sinf(f)});
   }
   sweep(seam,.033f,channel,8);
 }
}
void hoop(Space a,float flex=0){
 Inside local(a);
 block({{0,.36f,-.78f}},NIGHT,2.55f,1.55f,.16f,.19f,.05f);
 block({{0,.36f,-.7f}},FROST,2.39f,1.39f,.09f,.15f,.026f);
 loop({{0,.34f,-.64f}},PULP,1.12f,.79f,.08f,.97f,.64f,.046f,0,.04f,.012f);
 block({{0,-.02f,-.56f}},CHERRY,.34f,.17f,.26f,.06f,.024f);
 block({{0,-1.03f,-.96f}},NIGHT,.33f,2.06f,.26f,.08f,.04f);
 ring(Space{}.at({},PI/2),.503f,.503f,.052f,CHERRY,48);
 for(int i=0;i<10;i++)for(int s:{-1,1}){
    Poly line;
    for(int j=0;j<=6;j++){
      float t=j/6.f,phi=(i+s*1.5f*t)*PI*.2f,r=.50f-.155f*sinf(t*1.95f)+flex*.076f*t;
      line.push_back({r*cosf(phi),-t*(.78f+.16f*flex),r*sinf(phi)});
    }
    sweep(line,.014f,PULP,6);
 }
}
void hardwood(Space a,float w,float d){
 Inside local(a);
 block(lying({{0,-.21f,0}}),NIGHT,w+.14f,d+.14f,.3f,.22f,.07f);
 block(lying({{0,-.095f,0}}),POOL,w+.09f,d+.09f,.11f,.2f,.035f);
 block(lying({{0,-.05f,0}}),MAPLE,w,d,.10f,.18f,.038f);
 for(int i=-4;i<=4;i++)
   block(lying({{0,-.009f,i*d/10}}),OAK,w-.13f,d/19,.024f,.04f,.008f);
 loop(lying({{0,.01f,0}}),PULP,w-.31f,d-.31f,.13f,w-.41f,d-.41f,.09f,0,.017f,.005f);
}
void court(Space a){
 Inside local(a);
 hardwood({},4.05f,2.67f);
 ring(lying({{0,.023f,0}}),.46f,.46f,.029f,PULP);
 box({{0,.025f,0}},PULP,.045f,.02f,2.32f);
 for(int s:{-1,1}){
   block(lying({{1.40f*s,.025f,0}}),LAKE,.9f,.85f,.023f,.05f,.007f);
   ring(lying({{s*.98f,.045f,0}}),.4f,.4f,.024f,PULP);
   hoop(scaled(turnY({{s*1.36f,1.03f,0}},-s*PI/2),.5f));
 }
}
void flag(Space a,int m,Region year,Region number,float landed,float done){
 Inside local(a);
 static Mold felt(smooth({{-1,1.38f},{1,1.38f},{1,-1.05f},{0,-1.62f},{-1,-1.05f}},.10f),.13f,.032f);
 felt.draw({},m);
 rod({-1.08f,1.41f,0},{1.08f,1.41f,0},.075f,NIGHT);
 for(int s:{-1,1}){
   ring({{s*.68f,1.54f,0}},.087f,.14f,.037f,HONEY);
   rod({s*.68f,1.64f,0},{s*.68f,7,0},.025f,STEELBLUE);
   rod({s*.86f,-.98f,.07f},{0,-1.45f,.07f},.035f,HONEY);
 }
 plaque({{0,1.02f,.1f}},year,1.52f,.51f,1.05f,.27f,m);
 if(landed>.03f){
   Space tile=Space{}.at({0,.235f,.17f},(1-landed)*1.5f);
   plaque(tile,number,1.58f,.98f,1.01f,.65f,HONEY);
 }
 if(done>.02f) plaque(scaled({{0,-.62f,.12f}},done),art::west,1.84f,.54f,1.53f,.21f,m);
}
void guard(Space a,Region label,int m){
 Inside local(a);
 static Mold crest(smooth({{0,1.21f},{1.12f,.87f},{1.02f,-.27f},{.74f,-.8f},{0,-1.35f},{-.74f,-.8f},{-1.02f,-.27f},{-1.12f,.87f}},.19f),.21f,.055f);
 crest.draw({},m);crest.draw(scaled({{0,0,.092f}},.90f),HONEY);
 crest.draw(scaled({{0,0,.16f}},.83f),NIGHT);
 ink({{0,.28f,.259f}},art::rank,1.11f,.71f);
 ink({{0,-.33f,.259f}},label,1.32f,.26f);
}
void solo(int n){
 if(n==1)leather({},1);
 if(n==2)hoop({});
 if(n==3)flag({},POOL,art::recent,art::newwins,1,1);
 if(n==4)guard({},art::defense,POOL);
 if(n==5)court({});
}

void host(){
 float t=timeS;
 court({{0,0,.16f}});
 for(int s:{-1,1})for(int k:{-1,1})rod({1.55f*s,-.31f,.16f+.88f*k},{1.65f*s,GROUND,.16f+1*k},.105f,NIGHT);
 MitchPose p;standing(p);p.root={{0,0,-1.79f}};
 for(int i:{0,1}){p.hand[i]={(i?1:-1)*.76f,.18f,.75f};p.aim[i]={0,-.16f,1};}
 float y=0,x=0,spin=0;
 if(shot==SHOT_HOOK){
   float u=t-cue::bounce;
   // A diminishing series of parabolic rebounds.
   y=u<0?1.26f-5.45f*sq(t):0;
   for(float d:{.78f,.5f,.31f,.19f}){
     if(u>=0&&u<d)y=5.55f*u*(d-u);
     u-=d;
   }
   x=-.86f+.98f*ease(t,CUT[shot]-.2f,cue::best+.36f);spin=-x/.39f;
   pointAt(p,.82f*(1-land(cue::lookUp)),{x,y+.48f,.30f});
   thinking(p,land(cue::best,.64f));p.gazeY*=.4f;
 }else if(shot==SHOT_ASK){
   thinking(p,1-.7f*land(cue::ask));shrug(p,.72f*land(cue::ask+.6f));
   spin=.7f*(t-CUT[shot]);
 }else{
   shrug(p,.88f*(1-land(cue::tell)));p.smile+=.15f*land(cue::tell);
   wave(p,ease(t,cue::outro,cue::outro+.22f));spin=.7f*(CUT[SHOT_END]-CUT[SHOT_ASK]);
 }
 alive(p);mitch(p);
 leather({{x,.442f+y,.28f}},.395f,spin);
}
void swish(){
 float u=timeS-cue::net;
 float y=.1f-3.55f*u-2.06f*u*u;
 if(u>.40f){
    float v=u-.4f;
    if(v>.68f)v-=.68f;
    y=GROUND+.43f+7.1f*v*max(0.f,(u>1.08f?.39f:.68f)-v);
 }
 hoop({},pulse(cue::net-.07f,cue::net+.47f));
 if(y>GROUND+.30f)leather({{-.35f*u,y,.22f*sq(u)}},.294f,-timeS*2);
 hardwood({{0,GROUND+.13f,.1f}},5,4);
}

void display(){
 bool base=shot==SHOT_RECORD,career=shot==SHOT_CAREER;
 float at=base?cue::games:career?cue::pts:cue::streak;
 float lower=base?cue::rate:career?cue::jaden:cue::losses;
 int frame=career?LAKE:POOL;
 for(int s:{-1,1}){
   block({{s*.97f,-1.47f,-.16f}},NIGHT,.22f,1.25f,.3f,.06f,.04f);
   block({{s*.97f,GROUND+.08f,-.13f}},frame,.53f,.16f,.92f,.07f,.04f);
 }
 block({},NIGHT,3.57f,2.76f,.52f,.31f,.11f);
 block({{0,0,.24f}},frame,3.42f,2.6f,.20f,.25f,.06f);
 block({{0,0,.34f}},NIGHT,3.27f,2.45f,.13f,.20f,.05f);
 ink({{0,.895f,.412f}},base?art::minny:career?art::jaden:art::without,base?1.92f:career?2.28f:2.82f,base?.27f:.235f);
 for(int i=-5;i<=5;i++)
   ball({i*.262f,1.32f,.245f},.054f,timeS>at-.49f+(i+5)*.049f?HONEY:STEELBLUE,12);
 float q=land(at,.48f);
 Space flip=Space{}.at({0,.025f,.51f+.50f*sinf(q*PI)},(1-q)*PI);
 block(flip,STEELBLUE,2.94f,1.15f,.14f,.12f,.041f);
 block(flip.at({0,0,.055f}),NIGHT,2.88f,1.09f,.08f,.1f,.03f);
 ink(flip.at({0,0,.100f}),base?art::wl:career?art::pts:art::split,career?1.34f:2.27f,.79f);
 if(q<.5f)ink(flip.at({0,0,-.077f},PI),career?art::shot:art::crew,1.84f,.39f);
 float r=pop(timeS,lower-.22f);
 if(r>.03f)plaque(scaled({{0,-.87f,.48f}},r),base?art::rate:career?art::career:art::nowlabel,2.45f,.58f,2.06f,.254f,HONEY);
}

void pace(){
 float u=ease(timeS,cue::startRun,cue::wins);
 Space a={{0,-.82f,0}};Inside local(a);
 hardwood({},4.33f,3.48f);
 auto pos=[](float n){return (n-41)*.044f;};
 rod({-1.8f,.065f,0},{1.8f,.065f,0},.081f,NIGHT);
 rod({-1.8f,.08f,0},{pos(20+41*u),.08f,0},.085f,POOL);
 for(int i=0;i<=82;i+=2)box({{pos(i),.04f,.22f}},NIGHT,.02f,.034f,i%10==0?.22f:.115f);
 leather({{pos(20+41*u),.482f,0}},.32f,-u*5.65f);
 plaque(lying({{0,.10f,-1.01f}}),art::projected,2.92f,.64f,2.46f,.29f);
 plaque(lying({{pos(20),.1f,.8f}}),art::twenty,.67f,.53f,.39f,.28f);
 plaque(lying({{1.62f,.1f,.8f}}),art::endpt,.62f,.53f,.38f,.27f);
 float k=pop(timeS,cue::wins-.26f);
 if(k>.03f)plaque(scaled(lying({{.39f,.11f,.87f}}),k),art::pace,1.71f,.71f,1.42f,.36f,HONEY);
}
void honors(){
 bool award=shot==SHOT_MVP;
 float q=land(award?cue::kg:cue::mark,award?1.6f:1.05f);
 float height=award?.84f:.62f;
 disk({{0,-1.9f,0}},NIGHT,1.43f,1.05f,.4f,.09f);
 disk({{0,-1.66f,0}},award?LAKE:POOL,1.27f,.95f,.15f,.05f);
 block({{0,-1.20f,0}},NIGHT,2.37f,.96f,1.33f,.18f,.06f);
 plaque({{0,-1.23f,.72f}},award?art::kg:art::past,2.13f,.63f,1.65f,.34f,HONEY);
 revolved({},GOLD,{{.84f,-.77f,.84f},{.86f,-.62f,.86f},{.43f,-.5f,.43f},{.3f,-.27f,.3f},{.55f,-.07f,.55f},{.60f,.05f,.60f}});
 float lift=.78f*q;
 disk({{0,.015f+lift/2,0}},NIGHT,.45f,.45f,.10f+lift,.032f);
 disk({{0,lift+.05f,0}},HONEY,.64f,.64f,.12f,.042f);
 leather({{0,lift+.108f+height,0}},height,.64f*timeS,award);
 float f=pop(timeS,(award?cue::award:cue::mark)-.23f);
 if(f>.02f)plaque(scaled({{0,lift-.27f,.62f}},f),award?art::mvp:art::pace,1.82f,.74f,award?1.09f:1.44f,.38f,HONEY);
}
void banners(){
 float t=timeS;
 if(shot==SHOT_OLD){
    flag({},LAKE,art::old,art::oldwins,land(cue::historic),pop(t,cue::finals-.24f));return;
 }
 if(shot==SHOT_RECENT){
   flag({{-1.13f,0,0}},LAKE,art::old,art::oldwins,1,1);
   float y=.68f*(1-land(cue::newer+.49f,.76f))+settleY(t,cue::newer+.49f,.14f);
   flag({{1.13f,y,0}},POOL,art::recent,art::newwins,land(cue::fifty),pop(t,cue::fifty+.73f));return;
 }
 for(int i=0;i<2;i++){
   float q=land(cue::back-.36f*(1-i),.68f),sign=i?1:-1;
   flag(turnY({{sign*(1.115f+(1-q)*.55f),.3f*(1-q),0}},sign*(1-q)*.68f),i?LAKE:POOL,i?art::next:art::recent,art::west,0,1);
   leather({{sign*(1.115f+(1-q)*.55f),.24f,.46f}},.409f,sign*(1-q)*2);
 }
}
void jewelry(){
 hardwood({{0,-1.26f,0}},3.2f,2.1f);
 for(int s:{-1,1}){
   float at=s<0?cue::chicago:cue::rings,y=1.22f*sq(1-land(at,.64f))+settleY(timeS,at,.12f);
   Inside local(turnY({{s*.72f,y-.995f,0}},-s*.17f));
   for(int i=-2;i<=2;i++)ring(Space{}.at({0,i*.073f,0},PI/2),.53f,.53f,.104f,GOLD,44);
   block({{0,0,.5f}},HONEY,1.07f,.87f,.28f,.22f,.08f);
   plaque({{0,0,.64f}},s==1?art::b:art::a,.97f,.77f,.63f,.46f,CHERRY);
 }
 plaque({{0,-1.46f,1.11f}},art::chi,2.02f,.5f,1.45f,.26f,CHERRY);
}
void defense(){
 bool past=shot==SHOT_STOPPER,rim=shot==SHOT_RIM;
 float at=past?cue::defense:rim?cue::gobert:cue::luck;
 float q=land(at,past?1.97f:.73f),t=timeS;
 hardwood({{0,-1.68f,0}},4.41f,3.31f);
 block(lying({{0,-1.655f,0}}),LAKE,1.94f,2.9f,.025f,.08f,.01f);
 hoop({{0,.65f,-.45f}});block({{0,-1.49f,-1.41f}},NIGHT,.47f,.38f,.44f,.09f,.04f);
 Space a=turnY({{rim?.26f:0,-.31f,.94f}},(1-q)*1.15f);
 if(!rim){
   guard(a,art::defense,past?LAKE:POOL);
   float k=pop(t,(past?cue::defense:cue::rank)-.22f);
   if(k>.03f)plaque(scaled({{0,1.41f,-.88f}},k),past?art::recent:art::season,1.98f,.59f,past?1.04f:1.57f,.31f,HONEY);
 }else{
   // The paint is sealed by an abstract barrier. The ball caroms to the left.
   block(a,NIGHT,1.73f,2.54f,.34f,.29f,.1f);
   for(int i=-1;i<=1;i++)block(a.at({.49f*i,0,.21f}),POOL,.44f,2.35f,.22f,.18f,.065f);
   plaque(a.at({0,.2f,.36f}),art::gobert,1.92f,.65f,1.55f,.31f,HONEY);
   float d=t-cue::paint,x=-.985f-.91f*fabsf(d)-.17f*sq(d);
   leather({{x,-.53f+1.22f*fabsf(d)-.66f*sq(d),.94f}},.374f,-2.5f*d);
 }
}
void comparison(){
 bool all=shot==SHOT_SPREAD;
 int choice=shot==SHOT_FIRST?0:shot==SHOT_SECOND?1:2;
 hardwood({{0,-1.72f,0}},all?5.26f:2.85f,1.83f);
 for(int i=0;i<3;i++){
   if(!all&&choice!=i)continue;
   float x=all?(i-1)*1.66f:0;
   float at=i==0?cue::then:i==1?cue::modern:cue::now;
   Region year=i==0?art::old:i==1?art::recent:art::season;
   Region number=i==0?art::then:i==1?art::modern:art::now;
   int m=i==2?POOL:LAKE;
   float q=all?1:land(at,i==0?1.49f:.87f);
   float h=(i==0?5.4f:i==1?6.5f:8.8f)*.304f*(.31f+.69f*q);
   float y=-1.59f+h;
   float w=all?1.32f:1.65f;
   block({{x,-1.59f+h/2,0}},m,w,h,.97f,.14f,.105f);
   block({{x,-1.57f,0}},NIGHT,w+.11f,.27f,1.16f,.095f,.056f);
   block({{x,y,0}},i==2?HONEY:FROST,w+.07f,.16f,1.04f,.074f,.04f);
   leather({{x,y+.515f,0}},.43f,.6f*(timeS-CUT[shot]));
   plaque({{x,-1.47f,.62f}},year,w+.17f,.55f,i==2?1.25f:.89f,.27f,m);
   if(h>1.24f)plaque({{x,y-.436f,.55f}},number,w+.01f,.71f,w*.80f,.393f,(all&&i==2&&timeS>cue::big-.32f)?HONEY:NIGHT);
   if(!all&&i==0)plaque({{0,1.57f,.03f}},art::calc,2.94f,.69f,2.45f,.32f,LAKE);
 }
}
void tally(){
 bool ant=shot==SHOT_FOUR;
 Inside local(Space{{0,-.99f,0}});
 hardwood({},4.02f,3.55f);
 Space face=lying({{0,.105f,0}});
 plaque(face.at({0,1.115f,0}),ant?art::ant:art::dec,3.22f,.65f,2.36f,.32f,ant?LAKE:POOL);
 int count=ant?27:82;
 float r=ant?.152f:.086f;
 for(int i=0;i<count;i++){
   int col=ant?i%9:i%17,row=ant?i/9:i/17;
   float x=ant?(col-4)*.38f:(col-8+(row==4?1.5f:0))*.204f;
   float z=ant?(row-1)*.419f:(row-2)*.238f;
   float u=ant?land(cue::four-.13f*(3-i),.21f):land(cue::small-.04f*(26-i),.17f);
   bool on=i<(ant?4:27);
   disk({{x,.037f,z}},NIGHT,r*1.12f,r*1.12f,.05f,.012f,20);
   disk({{x,.066f+(on?.048f*u:0),z}},on&&u>.2f?(ant?RUBBER:POOL):PULP,r,r,.059f+(on?.096f*u:0),.016f,20);
 }
 float k=pop(timeS,(ant?cue::four:cue::small)-.18f);
 if(k>.03f)plaque(scaled(face.at({0,-1.08f,0}),k),ant?art::four:art::sample,2.52f,.75f,1.72f,.43f,HONEY);
}
void calendar(){
 Space a=Space{}.at({0,-.31f,0},-.15f);
 block(a,NIGHT,2.71f,2.78f,.4f,.21f,.08f);
 for(int j=0;j<4;j++)block(a.at({0,-.13f,.22f+.045f*j}),j%2?PULP:FROST,2.54f,2.29f,.064f,.18f,.019f);
 block(a.at({0,.84f,.39f}),CHERRY,2.58f,.58f,.15f,.12f,.04f);
 plaque(a.at({0,.84f,.48f}),art::last,1.98f,.49f,1.53f,.24f,CHERRY);
 for(int s:{-1,1})ring(turnY(a.at({s*.79f,1.35f,.17f}),PI/2),.28f,.29f,.071f,GOLD);
 float f=land(cue::oct,.62f);
 Space card=a.at({.28f,-.20f,.43f},0,.1f*(1-f));
 plaque(card,art::day,1.89f,1.19f,1.14f,.76f,POOL);
 float m=pop(timeS,cue::oct-.22f);
 if(m>.03f)plaque(scaled(card.at({-1.15f,.08f,.16f},0,.12f),m),art::oct,.87f,.51f,.65f,.24f,HONEY);
 float k=pop(timeS,cue::knee-.25f);
 if(k>.02f)plaque(scaled(a.at({0,-1.05f,.46f}),k),art::surgery,2.5f,.56f,2.14f,.24f,CHERRY);
}
void bench(){
 bool empty=shot==SHOT_MISSING,ret=shot==SHOT_RETURNING,duo=shot==SHOT_DEPTH;
 int n=duo?2:5;
 float t=timeS;
 hardwood({{0,-.94f,0}},4.37f,1.63f);
 for(int s:{-1,1}){
   block({{s*1.74f,-1.62f,0}},NIGHT,.22f,.95f,1.14f,.08f,.05f);
   block({{s*1.74f,-.37f,-.64f}},NIGHT,.17f,1.48f,.19f,.061f,.04f);
 }
 block({{0,.012f,-.65f}},POOL,4.37f,.78f,.2f,.14f,.07f);
 for(int i=0;i<n;i++){
   float x=duo?(2*i-1)*.91f:(i-2)*.837f;
   float r=duo?.608f:.366f;
   float u=1;
   if(shot==SHOT_BENCH)u=land(mix(cue::bench,cue::deep,i*.25f),.51f);
   if(i==2&&empty)u=1-land(cue::absent,.54f);
   if(i==2&&ret)u=ease(t,cue::ifBack,cue::full);
   disk({{x,-.903f,.08f}},NIGHT,r*1.02f,r*1.02f,.072f,.023f,30);
   ring(lying({{x,-.868f,.08f}}),r*.85f,r*.85f,.026f,(i==2&&(empty||ret))?HONEY:POOL);
   if(u>.001f){
     float y=-.863f+r*(empty?u:1)+(empty?0:1.92f*sq(1-u));
     leather({{x,y,.08f}},r*(empty?u:1),.25f*i-1.84f*(1-u));
   }
   if(duo){
     float f=pop(t,(i?cue::ball:cue::ayo)-.23f);
     if(f>.02f)plaque(scaled({{x,-.98f,.91f}},f),i?art::lamelo:art::ayo,1.72f,.64f,i?1.39f:.84f,.33f,HONEY);
   }
 }
 if(empty||ret){
   plaque({{0,-1.13f,.93f}},art::ant,2.33f,.58f,1.85f,.3f,HONEY);
   float f=empty?pop(t,cue::star-.24f):1-land(cue::ifBack);
   if(f>.02f)plaque(scaled({{0,-.15f,.24f}},f),empty?art::out:art::q,.936f,.67f,empty?.68f:.27f,.335f,CHERRY);
   if(ret){
     float q=pop(t,cue::scary-.27f);
     if(q>.02f)plaque(scaled({{0,.87f,-.47f}},q),art::crew,2.62f,.91f,2.07f,.52f,POOL);
   }
 }else if(!duo)plaque({{0,-1.12f,.91f}},art::crew,2.38f,.65f,1.86f,.33f,POOL);
}
void foreground(){
 switch(shot){
 case SHOT_HOOK:case SHOT_ASK:case SHOT_END:host();break;
 case SHOT_SWISH:swish();break;
 case SHOT_RECORD:case SHOT_CAREER:case SHOT_SPLIT:display();break;
 case SHOT_PACE:pace();break;
 case SHOT_HIGH:case SHOT_MVP:honors();break;
 case SHOT_OLD:case SHOT_RECENT:case SHOT_REPEAT:banners();break;
 case SHOT_PAIR:jewelry();break;
 case SHOT_GUARD:case SHOT_STOPPER:case SHOT_RIM:defense();break;
 case SHOT_CURRENT:case SHOT_FIRST:case SHOT_SECOND:case SHOT_SPREAD:comparison();break;
 case SHOT_FOUR:case SHOT_SAMPLE:tally();break;
 case SHOT_DATE:calendar();break;
 case SHOT_MISSING:case SHOT_BENCH:case SHOT_DEPTH:case SHOT_RETURNING:bench();break;
 }
}
