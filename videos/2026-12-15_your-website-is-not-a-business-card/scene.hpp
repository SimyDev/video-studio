// THIS FILM: your website is not a business card. Staging and acting only. The props live in toybox.hpp.
// The website is a clay browser window that becomes a salesperson. A lead is one yellow token, from its first shot to the last.
// foreground() is called twice per frame, so it depends only on timeS, shot and ch[].
#pragma once

Space facing(Space a,float yawDegrees){return turnY(a,-yawDegrees*PI/180);}   // turn a marker toward the lens
Space floorAt(float x,float z){return {{x,GROUND,z}};}
float blinks(float at=0){return blink({CUT[shot]+.55f+at,CUT[shot]+1.75f+at});}

// --- Mitch behind a table: hook, fix, bio -------------------------------------------------------------
const float TOP=.02f;
void desk(){
 Space a={{0,TOP-.10f,.45f}};
 block(a.at({},-PI/2),TABLE,3.9f,2.5f,.20f,.35f,.07f);block(a.at({0,-.16f,0},-PI/2),BORDER,3.7f,2.3f,.16f,.3f,.05f);
 for(int s:{-1,1})for(int t:{-1,1})band(a.pos({s*1.5f,-.2f,t*.9f}),V{s*1.65f,GROUND,.45f+t*1.f},.12f,.08f,BORDER,16);
}
void hostShots(){
 float t=timeS;desk();MitchPose p;standing(p);p.root={{0,0,-1.88f}};
 if(shot==SHOT_HOOK){
   float no=ease(t,cue::isnt-.20f,cue::isnt+.05f),s=pop(t,cue::isnt-.04f,.22f);
   Space c=site(scaled(turnY({{-1.02f,TOP,.75f}},.16f),.44f));siteParts(c);
   cardStand(scaled(turnY({{1.02f,TOP,.75f}},-.14f),.66f));
   if(s>.02f){Space n=scaled({{0,TOP+.52f,.95f}},s);for(int i:{-1,1})block(n.at({0,i*.13f,0}),ALERT,.56f,.13f,.14f,.06f,.03f);block(n.at({0,0,.02f},0,-.50f),ALERT,.13f,.80f,.15f,.06f,.03f);}
   for(int k:{0,1}){int g=k?1:-1;p.hand[k]={g*1.02f,1.36f+.05f*sinf(4*t+k*2),.80f};p.aim[k]={g*.45f,.30f,.8f};p.open[k]=.9f;}
   p.turn=.30f*sinf(11*(t-cue::isnt))*pulse(cue::isnt-.15f,cue::isnt+.85f)-.16f*(1-no);p.gazeX=-.5f*(1-no);p.brow=mix(.9f,.3f,no);p.smile=mix(.7f,.45f,no);
 }
 if(shot==SHOT_FIX){
   float sad=ease(t,cue::broken-.15f,cue::broken+.25f),up=ease(t,cue::lets-.10f,cue::fix-.06f),done=ease(t,cue::fix,cue::fix+.18f);
   Mood m;m.tie=0;m.smile=mix(mix(.1f,-.9f,sad),1,done);m.gy=-.9f*sad*(1-done);m.gx=-.5f*done;m.lids=mix(1,.60f,sad*(1-done))*blinks(.3f);
   Space b=turnY({{.84f,TOP+.22f*pulse(cue::fix+.02f,cue::fix+.34f),.70f}},-.10f).at({},0,-.15f*sad*(1-done)+.05f*sinf(34*t)*pulse(cue::fix,cue::fix+.35f));
   siteFace(site(scaled(b,.56f)),m);
   p.hand[0]=blend(p.hand[0],{-.86f,1.0f,.80f},ease(t,CUT[shot]-.2f,CUT[shot]+.3f));p.aim[0]={.1f,.45f,.8f};p.open[0]=.8f;
   V low={1.34f,1.25f,.72f},high={1.42f,1.86f,.72f},tap={1.52f,1.50f,.92f};                  // out to the side, so the wrench never crosses his face
   p.hand[1]=blend(blend(low,high,up),tap,ease(t,cue::fix-.08f,cue::fix+.01f)*(1-ease(t,cue::fix+.12f,cue::fix+.4f)));p.aim[1]={-.45f,.55f,.60f};
   p.turn=.34f*(1-.8f*done);p.gazeX=.7f*(1-done);p.gazeY=-.5f*(1-done);p.nod=.10f*(1-done);p.brow=mix(.2f+.6f*sad,.7f,done);p.smile=mix(.25f,.95f,up);
   V h=p.root.pos(p.hand[1]);float swing=.95f*ease(t,cue::fix-.12f,cue::fix)*(1-ease(t,cue::fix+.14f,cue::fix+.45f));
   wrench(scaled(Space{h+V{-.04f,.06f,.10f}}.at({},.20f,.25f+swing),.86f));
   for(int i=0;i<7;i++){float u=(t-cue::fix)/.45f;if(u<=0||u>=1)break;float g=.3f+i*.45f;V o={.84f,TOP+1.66f,.85f};ball(o+V{cosf(g)*(.25f+.75f*u),sinf(g)*(.2f+.65f*u),.1f},.07f*(1-u)+.005f,TOKEN,12);}
 }
 if(shot==SHOT_BIO){
   Mood m;m.tie=0;m.gx=-.4f;m.lids=blinks(.2f);siteFace(site(scaled(turnY({{.92f,TOP+.10f*pulse(cue::bio,cue::bio+.35f),.62f}},-.16f),.50f)),m);
   float s=pop(t,cue::link-.06f,.24f);if(s>.02f)sign(scaled(turnY({{-.62f,TOP+.60f,.86f}},.08f),s),art::linkbio,1.45f);
   float show=ease(t,cue::link-.2f,cue::link+.1f),hello=ease(t,cue::outro-.30f,cue::outro);
   p.hand[0]=blend(p.hand[0],{-.80f,1.12f,.86f},show);p.aim[0]=blend(p.aim[0],{-.1f,.1f,.9f},show);p.smile=.9f;p.brow=.4f;
   wave(p,hello,0);
 }
 alive(p);mitch(p);
}

// --- Treated like a card, it loses money ---------------------------------------------------------------
void losingShot(){
 float t=timeS;table({{.1f,0,0}},2.55f,1.9f);
 float f=ease(t,cue::one-.28f,cue::one+.12f),g=f*PI;                                     // the site turns round and is a card
 Space b=turnY({{-.45f,.25f*sinf(f*PI),-.25f}},g);
 if(f<.5f)siteParts(site(scaled(b,.78f)));else cardStand(scaled(turnY(b,PI),1.42f));
 for(int i=0;i<8;i++){                                                                   // coins leave the pile from the top
   float go=cue::losing-.08f+.10f*(7-i),u=(t-go)/.62f;Space c={{1.55f,.055f+.105f*i,.55f}};c.o.x+=.03f*sinf(i*8.91f);
   if(u>0){if(u>1.9f)continue;const float edge=.50f;float on=min(1.f,u/edge),off=max(0.f,u-edge);   // hops to the edge, then drops
     c.o=c.o+V{.12f*sinf(i*3.f)*on,0,2.8f*u};c.o.y=mix(c.o.y,.06f,on*on)+.42f*sinf(PI*on)-1.2f*off-5.f*off*off;c=c.at({},6.f*off,.6f*sinf(i*2.f)*min(1.f,off*4));}
   coin(c);
 }
}

// --- The same site, over and over ----------------------------------------------------------------------
void sitesShot(){
 float t=timeS;const int bodies[]={COAT,WINE,LEAF2,STOOL,VISITOR3,PEN,VISITOR,COAT2,VISITOR2};
 for(int r=0;r<3;r++)for(int c=0;c<3;c++){
   int n=r*3+c;float s=pop(t,CUT[shot]-.42f+.06f*n,.25f);if(s<.03f)continue;
   Space a=floorAt((c-1)*2.75f,-3.1f*r+.2f);a.o.y+=.35f*pulse(cue::likethis-.06f+.03f*n,cue::likethis+.30f+.03f*n);siteParts(site(scaled(a,s),bodies[n]));
 }
}
void partsShot(){
 float t=timeS;Space c=site(scaled(floorAt(0,0),1.5f));
 auto at=[&](float q){return pop(t,q-.07f,.24f);};
 siteParts(c,at(cue::logo),at(cue::photos),at(cue::photos+.13f),at(cue::photos+.26f),at(cue::phone),0);
}
void aboutShot(){
 float t=timeS;Space a=floorAt(0,0).at({0,1.85f,0},-.05f);
 block(a,WOOD,3.05f,3.65f,.22f,.16f,.06f);block(a.at({0,0,.08f}),SAUCER,2.75f,3.35f,.10f,.10f,.03f);decal(a.at({0,0,.1335f}),2.55f,3.14f,art::about);
 cobweb(a.at({-1.40f,1.70f,.20f}),1,1.35f);cobweb(a.at({1.40f,1.70f,.20f}),-1,1.05f);
 for(int i=0;i<14;i++)oval(a.at({-1.36f+.21f*i,1.83f,.02f}),DUST,.26f,.085f+.035f*sinf(i*8.91f),.12f,16);                  // dust on top and round the foot
 for(int i=0;i<15;i++)oval(floorAt(-1.55f+.22f*i,.26f+.06f*sinf(i*5.1f)),DUST,.28f,.11f+.04f*sinf(i*8.91f),.22f,18);
 for(int i=0;i<9;i++){float u=fract(.16f*t+i*.37f);oval(a.at({1.5f*sinf(i*2.4f),1.7f-3.0f*u,.55f+.2f*cosf(i*3.f)}),DUST,.035f,.035f,.035f,8);}
 float d=ease(t,cue::nobody-.40f,cue::nobody+.15f);V top=a.pos({.42f,7.f,.42f}),s=a.pos({.42f+.05f*sinf(3*t),mix(2.9f,-.10f,d)+.06f*sinf(5*t)*d,.42f});
 rod(top,s,.012f,CLOUD,6);spider(scaled(Space{s},1.25f));
}

// --- A visitor nobody notices --------------------------------------------------------------------------
Space billboard(){return scaled(floorAt(0,-1.35f),1.45f);}
void visitShot(){
 float t=timeS,cut=CUT[shot];siteParts(site(billboard()));
 const float k=.86f,stop=-.25f;float in=sat((t-(cut-.35f))/(cue::looks-.12f-cut+.35f)),out=max(0.f,t-cue::leaves+.22f);in=1-sq(1-in);
 float x=mix(-3.9f,stop,in)+3.2f*out+2.2f*out*out,walk=(x+3.9f)/(k*4*.56f),still=ease(t,cue::looks-.25f,cue::looks-.05f)*(1-ease(t,cue::leaves-.30f,cue::leaves-.12f));
 Pose p,q;stride(p,walk);atSides(q);
 for(int s:{0,1}){p.hand[s]=blend(p.hand[s],q.hand[s],still);p.aim[s]=blend(p.aim[s],q.aim[s],still);p.foot[s]=blend(p.foot[s],q.foot[s],still);p.heel[s]*=1-still;}
 p.lean*=1-still;p.twist*=1-still;p.bob=mix(p.bob,idle(1),still);
 float look_=sinf((t-cue::looks)/(cue::leaves-.1f-cue::looks)*2*PI)*still;
 p.turn=.62f*look_;p.gazeX=.9f*look_;p.tilt=.05f*look_;p.brow=.5f*still;p.smile=.25f;p.lids=blink({cue::around+.25f});
 figure(turnY(floorAt(x,.75f),mix(PI/2,.18f,still)),k,visitor(),p);
}
void neverShot(){
 float t=timeS;siteParts(site(billboard()));
 for(int i=0;i<10;i++){                                                                  // footprints fade in the order they were made
   float gone=ease(t,cue::never-.05f+.10f*i,cue::never+.14f+.10f*i),s=1-gone;if(s<.03f)continue;
   Space f=floorAt(-2.35f+.52f*i,.75f+(i%2?.20f:-.20f));disk(f.at({.0f,.02f,0}),STEP,.20f*s,.11f*s,.03f,.01f,24);disk(f.at({-.27f,.02f,0}),STEP,.09f*s,.085f*s,.03f,.01f,18);
 }
 float s=pop(t,cue::know-.08f,.26f);if(s>.02f)tile(scaled(facing({{0,-.62f+.07f*sinf(3*t),.95f}},-10),1.15f*s),icon(I_ASK));
}

// --- The site as a salesperson -------------------------------------------------------------------------
void salesShot(){
 float t=timeS,out=pop(t,cue::work-.28f,.34f),glad=ease(t,cue::work-.15f,cue::work+.1f);
 Space a=scaled(floorAt(0,0),1.12f);a.o.y+=.30f*pulse(cue::best-.05f,cue::best+.30f);
 Mood m;m.smile=glad;m.lids=blinks(.75f);m.gy=.3f*(1-glad);m.tie=pop(t,cue::work-.05f,.25f);
 Space c=seller(a,{-1.62f,.75f,.55f},{1.72f,2.45f+.12f*sinf(13*t),.35f},m,out);
 float s=pop(t,cue::best-.04f,.26f);
 if(s>.02f){Space q=scaled(c.at({-.74f,-.62f,.10f},0,.10f),s);for(int k:{-1,1})block(q.at({k*.10f,-.30f,-.02f},0,k*.22f),COAT2,.17f,.42f,.05f,.03f,.015f);disk(q.at({},PI/2),TOKEN,.30f,.30f,.12f,.04f,36);disk(q.at({0,0,.04f},PI/2),SAUCER,.245f,.245f,.08f,.02f,32);decal(q.at({0,0,.0835f}),.34f,.34f,icon(I_STAR));}
}
void openShot(){
 float t=timeS,g=-.5f+(t-CUT[shot])*4.3f;V o={0,.15f,-2.3f};
 for(int n:{0,1}){                                                                       // sun and moon circle behind
   float q=g+n*PI;Space b={o+V{2.55f*sinf(q),2.55f*cosf(q),0}};
   if(n==0){ball(b.o,.56f,TOKEN,28);for(int i=0;i<10;i++){float r=i*PI/5+.6f*t;V u={cosf(r),sinf(r),0};rod(b.o+u*.74f,b.o+u*.95f,.06f,GOLD,10);}}
   else{const float q4[][3]={{-.22f,.20f,.15f},{.20f,.05f,.11f},{-.05f,-.26f,.13f},{.24f,.33f,.07f},{-.36f,-.10f,.08f}};       // a full moon with craters
     ball(b.o,.56f,STEEL,30);for(auto&c:q4)disk(b.at({c[0],c[1],sqrtf(.56f*.56f-c[0]*c[0]-c[1]*c[1])-.015f},PI/2),METAL,c[2],c[2],.05f,.02f,22);}
 }
 ring({o},2.55f,2.55f,.035f,GOLD,70);
 float s=pop(t,cue::allday-.06f,.25f);Mood m;m.tie=0;m.lids=blinks();
 Space a=scaled(floorAt(0,0),1.02f);a.o.y+=.10f*pulse(cue::seven,cue::seven+.3f);
 seller(a,{-.80f,.42f,.62f},{.80f,.42f,.62f},m);
 if(s>.02f)sign(scaled(a.at({0,LEG+.42f,.66f}),s),art::hours,1.75f,GOOD);
}
void dayoffShot(){
 float t=timeS;Space a={{0,.0f,0}};a=a.at({},-.04f);
 block(a,COAT,3.5f,3.3f,.20f,.22f,.07f);block(a.at({0,-.22f,.08f}),SAUCER,3.24f,2.56f,.10f,.14f,.03f);block(a.at({0,1.62f,.04f}),ALERT,3.6f,.50f,.34f,.16f,.07f);
 for(int i=-2;i<=2;i++){Space r=a.at({i*.66f,1.86f,.02f});ring(turnY(r,PI/2),.17f,.22f,.045f,STEEL,24);}
 for(int i=0;i<7;i++){
   bool low=i>3;Space q=a.at({low?(i-5)*.94f:(i-1.5f)*.78f,low?-.86f:.40f,.15f});float s=pop(t,cue::takes-.05f+.145f*i,.20f);
   block(q,SHIRT,low?.86f:.72f,.98f,.08f,.10f,.025f);block(q.at({0,.0f,.015f}),SAUCER,low?.78f:.64f,.90f,.07f,.08f,.02f);
   decal(q.at({0,.24f,.0535f}),.60f,.60f*.96f*.5f,{cell(art::days,i,7,1).u0,mix(art::days.v0,art::days.v1,.26f),cell(art::days,i,7,1).u1,mix(art::days.v0,art::days.v1,.74f)});
   badge(q.at({0,-.18f,.10f}),TICK,.50f*s);
 }
}
void pullShot(){
 float t=timeS;Mood m;m.gx=.9f;m.tie=1;m.lids=blinks();float shake=.02f*sinf(50*t)*pulse(cue::pulling-.1f,cue::inside+.3f);
 Space a=scaled(turnY(floorAt(-1.72f,-.2f),.30f),.82f);
 seller(a,{-1.40f,.72f,.5f},{1.55f,1.05f+shake,.70f},m);
 Space h=a.at({1.55f,LEG+1.05f+shake,.70f});magnet(scaled(Space{h.pos({.42f,0,.10f})},.92f));
 for(int i=0;i<6;i++){
   float q=ease(t,cue::pulling-.12f+.07f*i,cue::inside-.05f+.06f*i),end=.85f+.62f*(i%3)+.2f*(i/3),z=i/3?-.75f:.95f;
   float tilt=.38f*pulse(cue::pulling-.12f+.07f*i,cue::inside+.05f+.06f*i);
   Space f=floorAt(mix(end+2.6f,end,q),z);f.o.y+=.05f*fabsf(sinf(14*t+i))*q*(1-q)*4;
   pawn(scaled(turnY(f,-1.0f).at({},0,0),2.05f).at({},tilt),coats[i%5],i%3==0?SKINA:i%3==1?SKINC:SKINB);
 }
}

// --- What it needs -------------------------------------------------------------------------------------
void headline(Space c,float y,float s){if(s<.02f)return;Space q=scaled(c.at({0,y,.06f}),s);block(q,TOKEN,2.04f,1.16f,.14f,.14f,.045f);block(q.at({0,0,.045f}),SAUCER,1.90f,1.02f,.08f,.10f,.02f);decal(q.at({0,0,.0885f}),1.80f,.936f,art::headline);}
void offerShot(){
 float t=timeS;Space c=site(scaled(floorAt(0,0),1.42f));filler(c,1);
 float u=sat((t-cue::offer+.34f)/.34f);if(u>0)headline(c.at({0,0,.5f*(1-u)}),.50f+1.9f*(1-u*u)+settleY(t,cue::offer,.05f),1);
}
void stepShot(){
 float t=timeS;Space c=site(scaled(floorAt(0,0),1.42f));headline(c,.50f,1);filler(c,1-ease(t,cue::obvious-.25f,cue::obvious));
 float s=pop(t,cue::obvious-.05f,.28f);if(s>.02f)pushButton(scaled(c.at({0,-.52f,.05f}),s*(1+.06f*pulse(cue::step,cue::step+.35f))),art::freequote,GOOD,1.76f,.46f);
}
void quoteShot(){
 float t=timeS;table({},2.7f,2.4f);
 float a=ease(t,cue::quote-.08f,cue::quote+.03f)*(1-ease(t,cue::quote+.14f,cue::quote+.28f)),b=ease(t,cue::call-.08f,cue::call+.03f)*(1-ease(t,cue::call+.16f,cue::call+.3f));
 Space A=flat(-.02f,.06f,-.48f),B=flat(-.02f,.06f,.62f);
 pushButton(A,art::freequote,GOOD,2.60f,.66f,a);pushButton(B,art::bookcall,COAT,2.60f,.66f,b);
 float in=ease(t,CUT[shot]-.1f,cue::quote-.14f),go=ease(t,cue::book-.12f,cue::call-.14f);
 V ra=A.pos({.98f,-.16f,.20f-.08f*a}),rb=B.pos({.98f,-.16f,.20f-.08f*b}),tip=blend(ra,rb,go)+V{.8f*(1-in),.45f*(1-in)+.30f*sinf(PI*go)+.14f*(1-max(a,b)),.9f*(1-in)};
 pointer(tip,tip+V{1.5f,1.25f,2.9f},mitchPerson());
}
void typed(Space a,float w,float h,Region r,float q){if(q>.02f)decal(a.at({-w*.5f*(1-q),0,0}),w*q,h,{r.u0,r.v0,mix(r.u0,r.u1,q),r.v1},SCREEN);}
void formShot(){
 float t=timeS;table({},2.7f,2.4f);cup({{1.45f,0,-1.0f}},1);
 Space a=scaled(flat(0,.075f,.22f,.05f),1.62f);phone(a,art::form);
 auto field=[&](float y){return a.at({(246-248)/496.f*.78f,(.5f-y/1030)*1.62f,.0645f});};
 typed(field(372),.60f,.142f,art::typedname,ease(t,cue::name-.12f,cue::name+.26f));typed(field(602),.60f,.142f,art::typedmail,ease(t,cue::email-.08f,cue::email+.32f));
 float s=pop(t,cue::email+.10f,.24f),up=ease(t,cue::email+.10f,CUT[shot+1]+.1f);
 if(s>.02f)leadTile(Space{a.pos({.68f,-.30f,.0f})+V{0,.40f+.40f*up,0}}.at({},-.95f),.62f*s);
}
void readyShot(){
 float t=timeS;Pose p;atSides(p);p.bob=idle(1);float no=ease(t,cue::notyet-.35f,cue::notyet);
 p.hand[0]=blend(p.hand[0],{-.86f,1.18f,.70f},no);p.aim[0]=blend(p.aim[0],{-.25f,1,.3f},no);p.open[0]=no;
 p.turn=.22f+.24f*sinf(12*(t-cue::notyet))*pulse(cue::notyet-.2f,cue::buy+.2f);p.gazeX=.6f;p.smile=.55f;p.brow=.5f;p.lids=blinks();
 const float k=.90f;Space f=turnY(floorAt(-1.42f,.1f),.28f);figure(f,k,visitor(),p);
 float s=pop(t,cue::notyet-.06f,.25f);
 if(s>.02f){Space b=scaled(facing({{.42f,2.30f+.04f*sinf(3*t),.35f}},6),s);block(b,SAUCER,1.62f,.74f,.16f,.26f,.05f);Mold(smooth({{-.60f,-.22f},{-.26f,-.30f},{-.82f,-.60f}},.04f),.12f,.03f).draw(b,SAUCER);decal(b.at({0,0,.0835f}),1.36f,.60f,art::notyet);}
 float go=ease(t,cue::buy-.30f,cue::yet+.02f);Mood m;m.gx=-.8f*(1-go);m.gy=-.2f;m.lids=blinks(.4f);
 Space a=scaled(turnY(floorAt(1.42f,0),-.20f),.80f);a.o.y+=.16f*pulse(cue::yet,cue::yet+.32f);
 seller(a,{-.52f,.62f,.80f},{.52f,.62f,.80f},m);
 V from=f.at({0,0,0}).pos({.55f,2.3f,.75f}),to=a.pos({0,LEG+.78f,.98f});leadTile(facing({blend(from,to,go)+V{0,.75f*sinf(PI*go),.1f}},2),.74f*pop(t,CUT[shot]-.15f,.2f));
}
void followShot(){
 float t=timeS;table({},2.6f,2.0f);float thaw=ease(t,cue::up+.10f,cue::leads+.15f),ice=1-thaw,warm=ease(t,cue::leads,cue::cold);
 Space a={{0,.72f+.28f*pulse(cue::cold-.08f,cue::cold+.28f),0}};a=a.at({},0,.02f*sinf(60*t)*ice);leadTile(a,1.35f);
 if(ice>.03f){                                                                           // frost: a cap of snow, icicles and lumps of ice round the foot
   for(int i=0;i<6;i++)oval(a.at({-.60f+.24f*i,.68f,.02f}),ICE2,.20f,.13f*ice+.005f,.20f,16);
   for(int i=0;i<7;i++){float l=(.26f+.14f*sinf(i*8.91f))*ice;Space q=a.at({-.60f+.20f*i,.62f,.16f});band(q.o,q.pos({0,-l,0}),.055f,.004f,ICE,10);}
   for(int i=0;i<8;i++){float g=i*PI/4+.2f,r=.20f+.06f*sinf(i*5.f);block(turnY({{.82f*cosf(g),.18f*ice,.16f+.50f*sinf(g)}},g*1.7f).at({},.2f),i%2?ICE:ICE2,r*2*ice+.01f,r*1.9f*ice+.01f,r*1.8f*ice+.01f,.06f,.04f);}
   for(int i=0;i<16;i++){float u=fract(.45f*t+i*.371f);oval({{2.0f*sinf(i*2.4f),2.4f-2.4f*u,.9f*cosf(i*3.3f)}},ICE2,.05f*ice,.05f*ice,.05f*ice,8);}
 }
 if(thaw>.02f)disk({{0,.012f,.15f}},WATER,.95f*thaw,.62f*thaw,.02f,.008f,40);
 const float at[]={cue::follow+.05f,cue::up+.05f};
 for(int n:{0,1}){int g=n?1:-1;float u=sat((t-at[n]+.38f)/.38f);if(u<=0)continue;u=1-sq(1-u);
   V end={g*1.42f,.44f,.42f},from={g*3.6f,2.2f,.9f};envelope(scaled(turnY({blend(from,end,u)+V{0,settleY(t,at[n],.05f),0}},-g*.28f).at({},-.15f,g*(1-u)*1.4f),.92f));}
 for(int i=0;i<6;i++){float u=fract((t-cue::leads)*.9f+i*.31f);if(warm<.05f)break;Space q={{1.2f*sinf(i*2.2f),1.2f+1.1f*u,-.2f}};float r=.11f*sinf(PI*u)*warm+.003f;ball(q.o,r,i%2?TOKEN:BLUSH,12);}
}

// --- The comparison ------------------------------------------------------------------------------------
void sitsShot(){
 float t=timeS;table({},2.4f,1.8f);cardStand(scaled(turnY({{-.05f,0,-.25f}},-.06f),1.45f));
 cobweb(turnY(Space{{1.20f,1.62f,-.13f}},-.06f),-1,.36f);
 float s=(t-CUT[shot])*.22f;snail(scaled(turnY({{-1.05f+s,.0f,.85f}},.12f),.72f));
 for(int i=0;i<12;i++)oval({{-.95f+.165f*i,.01f,.12f+.04f*sinf(i*8.91f)}},DUST,.17f,.055f,.11f,14);
}
void funnelShot(){
 float t=timeS;Space a=floorAt(-.30f,-.55f);funnel(a);
 for(int i=0;i<10;i++){                                                                  // leads drop in
   float at=CUT[shot]-.35f+.24f*i,u=(t-at)/.62f;if(u<0||u>1)continue;
   leadTile(Space{a.pos({.75f*sinf(i*2.4f)*(1-.5f*u),5.1f-2.35f*u*u,.35f*cosf(i*2.4f)})}.at({},-.1f,.5f*sinf(i*3.f)+1.2f*u),.82f);
 }
 const V end[]={{1.75f,0,1.15f},{-.05f,0,1.55f},{.85f,0,1.75f}};const float at[]={cue::brings,cue::brings+.25f,cue::customers};
 for(int i=0;i<3;i++){                                                                   // customers step out with a bag
   float u=sat((t-at[i])/.22f),w=ease(t,at[i]+.18f,at[i]+.75f);if(u<=0)continue;
   V o=a.pos({0,.55f*(1-u*u),0});o=blend(o,{end[i].x,GROUND,end[i].z},w);o.y+=.10f*fabsf(sinf(w*3*PI))*(1-w);
   Space p=scaled(turnY(Space{o},.25f*(1-w)),2.15f*mix(.52f,1,ease(w,.35f,.9f)));   // small until clear of the spout
   pawn(p,coats[i],i==0?SKINA:i==1?SKINB:SKINC);
   block(p.at({.215f,.15f,.06f}),TOKEN,.16f,.18f,.10f,.02f,.012f);arc(p.pos({.17f,.24f,.06f}),p.pos({.215f,.33f,.06f}),p.pos({.26f,.24f,.06f}),.012f*unitOf(p),WINE);
 }
}

void foreground(){
 switch(shot){
 case SHOT_HOOK:case SHOT_FIX:case SHOT_BIO:hostShots();break;
 case SHOT_LOSING:losingShot();break;
 case SHOT_SITES:sitesShot();break;
 case SHOT_PARTS:partsShot();break;
 case SHOT_ABOUT:aboutShot();break;
 case SHOT_VISIT:visitShot();break;
 case SHOT_NEVER:neverShot();break;
 case SHOT_SALES:salesShot();break;
 case SHOT_OPEN:openShot();break;
 case SHOT_DAYOFF:dayoffShot();break;
 case SHOT_PULL:pullShot();break;
 case SHOT_OFFER:offerShot();break;
 case SHOT_STEP:stepShot();break;
 case SHOT_QUOTE:quoteShot();break;
 case SHOT_FORM:formShot();break;
 case SHOT_READY:readyShot();break;
 case SHOT_FOLLOW:followShot();break;
 case SHOT_SITS:sitsShot();break;
 case SHOT_FUNNEL:funnelShot();break;
 }
}
// Turntables for review.py: 1 Mitch, 2 the site as a salesperson, 3 site, 4 card, 5 funnel, 6 magnet and wrench, 7 snail and spider.
void solo(int n){
 if(n==1){MitchPose m;m.root={};standing(m);mitch(m);}
 if(n==2)seller({{0,-1.6f,0}},{-1.5f,.8f,.5f},{1.6f,2.2f,.3f},Mood{});
 if(n==3)siteParts(site({{0,-1.3f,0}}));
 if(n==4)cardStand({{0,-.3f,0}});
 if(n==5)funnel({{0,-1.6f,0}});
 if(n==6){magnet({{-.7f,.2f,0}});wrench({{.8f,-.4f,0}});}
 if(n==7){snail({{-.6f,-.3f,0}});spider({{.8f,.3f,0}});}
}
