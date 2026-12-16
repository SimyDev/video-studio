// Props for explainers and dioramas: paths, vehicles, buildings, markers, counters and little people.
// Everything takes a Space and follows its scale, so one van serves a street close-up and a city map.
// Colours are parameters or the shared names ROAD LAWN PANE WATER STEEL TOKEN GOOD ALERT HOUSE1 HOUSE2 HOUSE3.
#pragma once
float soft(float r){return form==BLOCK?min(r,.012f):r;}              // corners stay square in the voxel look
Space lying(Space a,float turn=0){return turnY(a,turn).at({},-PI/2);} // flat() for a child Space: k points up

// --- Motion ----------------------------------------------------------------------------------------
// 0 to 1 with one soft overshoot. Scale by it to make a thing appear at time at.
float pop(float t,float at,float d=.22f){float u=(t-at)/d;return u<=0?0:ease(t,at,at+d)+(u>.6f?.16f*sinf(PI*min(3.f,u))*expf(-1.1f*u):0);}
// Vertical wobble after something lands at time at.
float settleY(float t,float at,float amp=.05f){float u=t-at;return u<0?0:amp*sinf(22*u)*expf(-7*u);}

// --- Pictures from art.py --------------------------------------------------------------------------
// Print a film.REGIONS entry on a surface. DECAL is lit like the material around it, so paint its background
// in that material's palette colour and the edge disappears. Use PAGE for loose paper and SCREEN for displays.
void decal(Space a,float w,float h,Region r,int mat=DECAL){panel(a,w,h,mat,r.u0,r.v0,r.u1,r.v1);}
// Cell n of a region laid out as a grid, counted along rows from the top left.
Region cell(Region r,int n,int cols,int rows){
 float w=(r.u1-r.u0)/cols,h=(r.v1-r.v0)/rows,x=r.u0+w*(n%cols),y=r.v0+h*(n/cols);return {x+.02f*w,y+.02f*h,x+.98f*w,y+.98f*h};
}

// --- Paths -----------------------------------------------------------------------------------------
float lengthOf(const Poly&p){float s=0;for(int i=1;i<(int)p.size();i++){V d=p[i]-p[i-1];s+=sqrtf(dot(d,d));}return s;}
// A Space on the path at distance s, k pointing along it. c is the Space the path is drawn in.
Space follow(Space c,const Poly&p,float s){
 for(int i=1;i<(int)p.size();i++){
   V d=p[i]-p[i-1];float l=sqrtf(dot(d,d));
   if(s<=l||i+1==(int)p.size())return turnY(c.at(p[i-1]+d*(l>0?min(1.f,max(0.f,s)/l):0)),atan2f(d.x,d.z));
   s-=l;
 }
 return c;
}
Poly travelled(const Poly&p,float s){                                // the first s units of a path
 Poly q={p[0]};
 for(int i=1;i<(int)p.size()&&s>0;i++){V d=p[i]-p[i-1];float l=sqrtf(dot(d,d));q.push_back(p[i-1]+d*min(1.f,s/max(l,1e-5f)));s-=l;}
 return q;
}
Poly rounded(const Poly&p,float r,int n=5){                          // smooth() for an open path
 Poly q={p[0]};
 for(int i=1;i+1<(int)p.size();i++){
   V u=p[i-1]-p[i],v=p[i+1]-p[i];float lu=sqrtf(dot(u,u)),lv=sqrtf(dot(v,v));if(lu<1e-4f||lv<1e-4f)continue;
   V a=p[i]+u*min(.49f,r/lu),c=p[i]+v*min(.49f,r/lv);
   for(int j=0;j<=n;j++){float t=float(j)/n;q.push_back(a*sq(1-t)+p[i]*(2*t*(1-t))+c*(t*t));}
 }
 q.push_back(p.back());return q;
}
// Draws the first s units of a path as a raised line. Animate s from 0 to lengthOf(p).
void ribbon(Space c,const Poly&p,float s,int m,float r=.05f){
 float k=unitOf(c);Poly q;for(V v:travelled(p,s))q.push_back(c.pos(v+V{0,r,0}));
 if(q.size()>1){sweep(q,r*k,m,10);ball(q[0],r*k,m,10);ball(q.back(),r*k,m,10);}
}

// --- Markers ---------------------------------------------------------------------------------------
// A token w by h facing a.k with a square label. One kind of token per idea, for the whole film.
void tile(Space a,Region label,float w=1,float h=1,int body=TOKEN){
 float m=min(w,h);
 block(a,body,w,h,.22f,soft(min(.2f,m*.3f)),soft(.07f));
 block(a.at({0,0,.105f}),SAUCER,m*.76f,m*.76f,.05f,soft(m*.15f),soft(.018f));
 decal(a.at({0,0,.1335f}),m*.66f,m*.66f,label);
}
// The same token floating on a pin whose foot is at a.o. Turn a toward the camera.
void pin(Space a,Region label,float height=2.4f,float grow=1,int body=TOKEN){
 if(grow<=.02f)return;
 float k=unitOf(a);
 band(a.o,a.pos({0,height-.4f,0}),.035f*k,.035f*k,PEN,10);disk(a.at({0,.03f,0}),PEN,.13f,.13f,.05f,.02f,18);
 Space t=scaled(a.at({0,height,0}),grow);
 Mold(smooth({{-.2f,-.36f},{0,-.72f},{.2f,-.36f}},.05f),.16f,.05f).draw(t,body);tile(t,label,1,1,body);
}
// A board on two legs. Its label region should be about 2.3 times as wide as tall.
void sign(Space a,Region words,float w=1.5f,int frame=ALERT){
 float h=w*.43f,k=unitOf(a);
 for(int s:{-1,1})band(a.pos({s*w*.3f,-h*.95f,-.03f}),a.pos({s*w*.3f,0,-.03f}),.04f*k,.04f*k,PEN,10);
 block(a,frame,w,h,.14f,soft(.14f),soft(.05f));block(a.at({0,0,.06f}),SAUCER,w-.14f,h-.14f,.06f,soft(.1f),soft(.02f));
 decal(a.at({0,0,.0935f}),w-.24f,h-.22f,words);
}
enum Mark{TICK,CROSS,BANG};
void badge(Space a,int mark,float s=1){                              // a round seal about 1 wide
 if(s<=.02f)return;
 a=scaled(a,s);float k=unitOf(a);int m=mark==TICK?GOOD:ALERT;
 disk(a.at({},PI/2),m,.5f,.5f,.16f,.06f,36);disk(a.at({0,0,.06f},PI/2),SAUCER,.41f,.41f,.08f,.02f,36);
 auto bar=[&](V p,V q){rod(a.pos({p.x,p.y,.11f}),a.pos({q.x,q.y,.11f}),.062f*k,m,14);};
 if(mark==TICK){bar({-.20f,-.02f},{-.05f,-.17f});bar({-.05f,-.17f},{.21f,.17f});}
 if(mark==CROSS){bar({-.16f,-.16f},{.16f,.16f});bar({-.16f,.16f},{.16f,-.16f});}
 if(mark==BANG){bar({0,.24f},{0,-.02f});bar({0,-.22f},{0,-.221f});}
}
// Solid icons, about .8 tall.
void mapPin(Space a){revolved(a,ALERT,{{0,-.42f,0},{.03f,-.40f,.03f},{.24f,.02f,.24f},{.27f,.16f,.27f},{.24f,.29f,.24f},{.14f,.40f,.14f},{0,.43f,0}},26);ball(a.pos({0,.15f,.20f}),.12f*unitOf(a),SAUCER,16);}
void clockFace(Space a,float hours,int rim=COAT){                    // hands at a time of day
 float k=unitOf(a),h=hours*PI/6,m=hours*2*PI;
 disk(a.at({},PI/2),rim,.40f,.40f,.18f,.06f,36);disk(a.at({0,0,.07f},PI/2),SAUCER,.32f,.32f,.06f,.02f,36);
 for(int i=0;i<12;i++){float q=i*PI/6;ball(a.pos({.26f*sinf(q),.26f*cosf(q),.10f}),(i%3?.012f:.022f)*k,PEN,8);}
 rod(a.pos({0,0,.12f}),a.pos({.15f*sinf(h),.15f*cosf(h),.12f}),.022f*k,PEN,8);rod(a.pos({0,0,.13f}),a.pos({.22f*sinf(m),.22f*cosf(m),.13f}),.016f*k,ALERT,8);ball(a.pos({0,0,.13f}),.03f*k,PEN,10);
}
void hourglass(Space a){
 for(int s:{-1,1}){disk(a.at({0,s*.36f,0}),BORDER,.29f,.29f,.1f,.03f,30);band(a.pos({s*.26f,-.34f,0}),a.pos({s*.26f,.34f,0}),.025f*unitOf(a),.025f*unitOf(a),BORDER,10);}
 revolved(a,SAUCER,{{.22f,-.32f,.22f},{.23f,-.2f,.23f},{.05f,-.02f,.05f},{.05f,.02f,.05f},{.23f,.2f,.23f},{.22f,.32f,.22f}},26);
 revolved(a,TOKEN,{{.232f,-.31f,.232f},{.243f,-.2f,.243f},{.16f,-.11f,.16f},{0,-.10f,0}},26);
}
// A row of rolling digits, .585 apart and centred on a. digits is a film.REGIONS entry painted by sketch.drum().
void odometer(Space a,double value,int count,Region digits){
 double place=pow(10.0,count-1);
 for(int i=0;i<count;i++,place/=10){
   double x=value/place;float d=float(fmod(x,10.0));
   if(i<count-1){float whole=floorf(d),part_=d-whole;d=whole+sat((part_-.9f)*10);}else d=floorf(d);
   float gap=0;for(int j=1;j<=i;j++)if((count-j)%3==0)gap+=.12f;       // space at the thousands
   Space q=a.at({(i-(count-1)*.5f)*.585f+gap-.06f*((count-1)/3),0,0});
   block(q,SAUCER,.54f,.84f,.06f,soft(.1f),soft(.02f));
   float h=digits.v1-digits.v0,w=digits.u1-digits.u0;
   decal(q.at({0,0,.0335f}),.46f,.74f,{digits.u0+w*.15f,digits.v0+h*(d+.02f)/11,digits.u1-w*.15f,digits.v0+h*(d+.98f)/11});
 }
}

// --- Street ----------------------------------------------------------------------------------------
// Delivery van, 4.4 long, 2 wide, 2.5 tall, wheels at a.o, driving toward a.k. roll turns the wheels: pass
// -distance/.46. side is printed on both flanks, two to one, and is skipped when left out.
void van(Space a,int body,float roll=0,Region label={}){
 Space flank={a.o,a.k,a.j,a.i*-1};float k=unitOf(a);                 // outlines are drawn looking at the left side
 Mold(smooth({{-2.15f,.42f},{2.1f,.42f},{2.18f,1.05f},{1.45f,1.28f},{.86f,2.2f},{-2.02f,2.28f},{-2.2f,2.1f}},soft(.26f),5),1.96f,soft(.2f)).draw(flank,body);
 Mold(smooth({{-2.2f,.34f},{2.2f,.34f},{2.26f,.62f},{-2.24f,.62f}},soft(.1f)),2.02f,soft(.08f)).draw(flank,SHIRT);
 block(a.at({0,1.70f,1.245f},-atan2f(.55f,.79f)),PANE,1.62f,.80f,.06f,soft(.16f),soft(.025f));   // windscreen
 for(int s:{-1,1}){
   Space f=flank.at({0,0,s*.985f});if(s<0)f=turnY(f,PI);
   Mold(smooth({{s*.35f,1.35f},{s*1.18f,1.35f},{s*.78f,1.98f},{s*.35f,2.0f}},soft(.08f)),.05f,.015f).draw(f,PANE);
   if(label.u1>label.u0){block(f.at({s*-.92f,1.36f,0}),SAUCER,1.98f,.86f,.05f,soft(.14f),soft(.018f));decal(f.at({s*-.92f,1.36f,.0285f}),1.7f,.80f,label);}
   for(float z:{-1.25f,1.3f}){
     Space w=flank.at({z,.42f,s*.88f},PI/2);
     disk(w,BLACK,.46f,.46f,.34f,.1f,28);disk(w,STEEL,.25f,.25f,.38f,.04f,20);
     for(int i=0;i<4;i++){float q=roll+i*PI/2;ball(flank.pos({z+.15f*cosf(q),.42f+.15f*sinf(q),s*1.065f}),.035f*k,PEN,8);}
   }
   oval(a.at({s*.7f,.86f,2.14f}),BULB,.17f,.15f,.07f,16);block(a.at({s*.72f,1.0f,-2.19f}),ALERT,.16f,.34f,.06f,soft(.05f),.02f);
 }
}
void tree(Space a,int kind=0){                                       // 1.2 tall. kind 2 is a conifer
 float k=unitOf(a);
 if(form==BLOCK){
   box(a.at({0,.22f,0}),BORDER,.14f,.46f,.14f);
   if(kind%3==2)for(int i=0;i<3;i++)box(a.at({0,.52f+.26f*i,0}),LEAF2,.74f-.2f*i,.27f,.74f-.2f*i);
   else{box(a.at({0,.82f,0}),LEAF,.70f,.62f,.70f);box(a.at({.14f,.60f,.20f}),LEAF2,.40f,.30f,.44f);}
   return;
 }
 band(a.o,a.pos({0,.5f,0}),.075f*k,.055f*k,BORDER,10);
 if(kind%3==2)for(int i=0;i<3;i++)revolved(a.at({0,.34f+.30f*i,0}),LEAF2,{{0,0,0},{.40f-.09f*i,.02f,.40f-.09f*i},{.36f-.09f*i,.1f,.36f-.09f*i},{.03f,.46f,.03f},{0,.47f,0}},18);
 else{oval(a.at({0,.82f,0}),LEAF,.40f,.42f,.40f,18);oval(a.at({.17f,.62f,.13f}),LEAF,.26f,.25f,.26f,14);oval(a.at({-.18f,.66f,.06f}),LEAF2,.25f,.24f,.25f,14);}
}
// Openings for any wall. a is on the wall's face, k pointing out.
void window(Space a,float x,float y,float w,float h,bool lit=true){
 block(a.at({x,y,0}),SAUCER,w,h,.07f,soft(.04f),soft(.02f));block(a.at({x,y,.022f}),lit?BULB:PANE,w-.08f,h-.08f,.05f,soft(.03f),.01f);
 box(a.at({x,y,.045f}),SAUCER,.028f,h-.08f,.02f);block(a.at({x,y-h*.5f-.02f,.03f}),SAUCER,w+.06f,.05f,.12f,soft(.02f),.012f);
}
void door(Space a,float x,int m=WINE){
 block(a.at({x,.30f,0}),SAUCER,.38f,.64f,.06f,soft(.05f),.02f);block(a.at({x,.29f,.022f}),m,.30f,.56f,.06f,soft(.04f),.018f);
 oval(a.at({x+.09f,.28f,.065f}),GOLD,.024f,.024f,.024f,10);block(a.at({x,0,.12f}),SAUCER,.46f,.07f,.22f,soft(.03f),.02f);
}
// Buildings about 1.3 wide and 1.5 to 2 tall, standing on a.o and facing a.k. kind 0 cottage, 1 townhouse, 2 flats.
void house(Space a,int kind,int wall=HOUSE1,int roof=WINE,int leaf=COAT,bool lit=true){
 float c=soft(.08f),e=soft(.04f);
 if(kind==0){
   block(a.at({0,.43f,0}),wall,1.3f,.90f,1.1f,c,e);
   Mold(smooth({{-.64f,-.06f},{.64f,-.06f},{0,.58f}},soft(.05f)),1.12f,soft(.03f)).draw(a.at({0,.88f,0}),wall);
   for(int s:{-1,1})block(a.at({s*.35f,1.19f,0},0,-s*.735f).at({},-PI/2),roof,1.06f,1.32f,.13f,soft(.06f),soft(.045f));
   block(a.at({.36f,1.45f,-.25f}),roof,.2f,.5f,.2f,soft(.04f),.02f);
   Space f=a.at({0,0,.565f});door(f,-.3f,leaf);window(f,.28f,.46f,.38f,.36f,lit);window(f,0,1.03f,.26f,.26f,lit);
 }else if(kind==1){
   block(a.at({0,.68f,0}),wall,1.2f,1.4f,1.0f,c,e);
   Mold(smooth({{-.64f,0},{.64f,0},{0,.52f}},soft(.07f)),1.36f,soft(.05f)).draw(turnY(a.at({0,1.34f,0}),PI/2),roof);
   block(a.at({-.38f,1.76f,-.1f}),wall,.2f,.42f,.2f,soft(.04f),.02f);
   Space f=a.at({0,0,.515f});door(f,.28f,leaf);window(f,-.24f,.46f,.40f,.36f,lit);window(f,-.28f,1.04f,.32f,.34f,lit);window(f,.28f,1.04f,.32f,.34f,false);
 }else{
   block(a.at({0,.83f,0}),wall,1.24f,1.7f,1.04f,c,e);block(a.at({0,1.70f,0}),roof,1.36f,.13f,1.16f,soft(.05f),e);
   disk(a.at({.28f,1.90f,-.15f}),STEEL,.2f,.2f,.3f,.05f,20);
   Space f=a.at({0,0,.535f});door(f,0,leaf);
   for(int i:{-1,1})window(f,i*.38f,.48f,.28f,.34f,lit);for(int i=-1;i<=1;i++)window(f,i*.38f,1.14f,.28f,.38f,lit!=(i==0));
 }
}
// A shopfront with an awning and a name board, 4.7 times as wide as tall. Returns the rooftop, for an emblem of the trade.
Space shop(Space a,Region name,int wall=HOUSE1,int trim=COAT,bool garage=false){
 block(a.at({0,.56f,0}),wall,1.62f,1.16f,1.14f,soft(.09f),soft(.04f));block(a.at({0,1.17f,0}),trim,1.74f,.14f,1.26f,soft(.06f),soft(.045f));
 Space f=a.at({0,0,.585f});door(f,.46f,trim);
 if(garage){block(f.at({-.30f,.40f,0}),STEEL,.74f,.76f,.06f,soft(.05f),.02f);for(int i=0;i<4;i++)block(f.at({-.30f,.15f+.17f*i,.03f}),SAUCER,.66f,.13f,.04f,.02f,.012f);}
 else{window(f,-.27f,.40f,.86f,.52f);for(int i=0;i<6;i++)block(f.at({-.645f+.15f*i,.745f,.15f},-1.0f),i%2?SAUCER:trim,.15f,.36f,.04f,soft(.02f),.01f);}
 block(f.at({0,.96f,.02f}),SAUCER,1.34f,.28f,.08f,soft(.06f),.02f);decal(f.at({0,.96f,.0625f}),1.22f,.26f,name);
 return a.at({0,1.24f,0});
}
// A map-sized person, .65 tall, feet at a.o, facing a.k. hat is a material, or -1 for hair.
void pawn(Space a,int coat,int skin=SKINB,int hat=-1){
 float k=unitOf(a);
 if(form==BLOCK){
   box(a.at({0,.19f,0}),coat,.26f,.38f,.20f);box(a.at({0,.50f,0}),skin,.25f,.24f,.23f);box(a.at({0,.61f,-.01f}),hat<0?HAIR:hat,.27f,.08f,.25f);
   for(int s:{-1,1})box(a.at({s*.055f,.50f,.118f}),IRIS,.03f,.04f,.01f);return;
 }
 revolved(a,coat,{{0,0,0},{.15f,.01f,.15f},{.165f,.06f,.165f},{.11f,.30f,.11f},{.06f,.40f,.06f},{0,.42f,0}},20);
 ball(a.pos({0,.50f,0}),.135f*k,skin,18);for(int s:{-1,1})ball(a.pos({s*.05f,.51f,.122f}),.017f*k,IRIS,8);
 if(hat>=0){oval(a.at({0,.575f,-.01f}),hat,.142f,.085f,.142f,18);oval(a.at({0,.575f,.12f},.15f),hat,.10f,.018f,.10f,14);}
 else oval(a.at({0,.555f,-.03f}),HAIR,.148f,.11f,.14f,18);
}
// A full rigged person at any size. feet is where they stand, k is 1 for life size. Leave pose.root alone.
void figure(Space feet,float k,const Person&who,Pose pose){
 Inside g(scaled(feet,k).at({0,-GROUND,0}));pose.root={};person(who,pose);
}
