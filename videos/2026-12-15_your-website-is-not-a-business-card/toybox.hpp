// THIS FILM'S TOY BOX: the website as a clay browser window, and the props around it. Nothing here reads shot names or
// cues, so a later film can reuse the file. It reads the regions painted by art.py and colours from film.MATERIALS.
#pragma once

// Cells of the 8 by 2 icons region painted by art.py.
enum Icon{I_LEAD,I_ASK,I_MAIL,I_STAR,I_LOGO,I_PHONE,I_PHOTO};      // I_PHOTO to I_PHOTO+2 are three pictures
Region icon(int n){return cell(art::icons,n,8,2);}

// --- People and hands --------------------------------------------------------------------------------
const int coats[]={VISITOR,VISITOR2,VISITOR3,COAT,STOOL};
Person visitor(){Person p;p.top=HOODIE;p.coat=VISITOR;p.trim=LEAF2;p.inner=SHIRT;p.cut=BUN;p.extras=HOOPS|LASHES;p.accent=TOKEN;p.skin=SKINC;p.hair=HAIR;p.build=.96f;return p;}
// A hand with one finger out. tip is the fingertip, from is where the arm comes from. Same as the house film's.
void pointer(V tip,V from,const Person&P){
 V u=unit(from-tip),side=unit(cross({0,1,0},u)),up=cross(u,side);
 V k=tip+u*.46f;rod(tip+u*.05f,k,.062f,P.skin,14);
 oval(Space{k+u*.20f-up*.02f,side,up,u},P.skin,.185f,.14f,.23f,20);
 for(int i=0;i<3;i++)rod(k+side*(.10f-.10f*i)+u*.02f-up*.07f,k+side*(.10f-.10f*i)+u*.20f-up*.13f,.060f,P.skin,10);
 rod(k+side*.15f+u*.14f,k+side*.12f-u*.04f-up*.04f,.058f,P.skin,10);
 V w=k+u*.40f;band(w,w+u*.16f,.19f,.19f,P.inner);band(w+u*.12f,from,.20f,.30f,P.coat);
}

// --- The lead: one yellow token with a person on it --------------------------------------------------
void leadTile(Space a,float s=1){if(s>.02f)tile(scaled(a,s),icon(I_LEAD));}

// --- The website -------------------------------------------------------------------------------------
// A browser window 2.4 wide and 2.9 tall, standing on a.o and facing a.k. Returns its page: 2.16 by 2.22, centred, k outwards.
Space site(Space a,int body=COAT){
 block(a.at({0,1.45f,0}),body,2.4f,2.9f,.36f,.28f,.09f);
 const int dots[]={ALERT,TOKEN,GOOD};for(int i=0;i<3;i++)oval(a.at({-.94f+.21f*i,2.62f,.18f}),dots[i],.075f,.075f,.04f,14);
 block(a.at({.36f,2.62f,.17f}),SAUCER,1.36f,.22f,.06f,.10f,.02f);
 block(a.at({0,1.24f,.16f}),SAUCER,2.16f,2.22f,.09f,.17f,.028f);
 return a.at({0,1.24f,.206f});
}
// What most sites show. Each value is how far that part has appeared, 0 to 1.
void siteParts(Space c,float logo=1,float p0=1,float p1=1,float p2=1,float phone=1,float about=1){
 if(logo>.02f){Space q=scaled(c.at({0,.70f,.04f}),logo);disk(q.at({},PI/2),GOOD,.33f,.33f,.10f,.035f,40);disk(q.at({0,0,.03f},PI/2),SAUCER,.28f,.28f,.06f,.02f,40);decal(q.at({0,0,.0635f}),.39f,.39f,icon(I_LOGO));}
 const float p[]={p0,p1,p2};
 for(int i=0;i<3;i++)if(p[i]>.02f){Space q=scaled(c.at({(i-1)*.68f,.02f,.04f},0,(i-1)*-.03f),p[i]);block(q,SHIRT,.62f,.62f,.09f,.05f,.02f);decal(q.at({0,0,.0475f}),.52f,.52f,icon(I_PHOTO+i));}
 if(phone>.02f){Space q=scaled(c.at({0,-.56f,.04f}),phone);block(q,ALERT,1.72f,.42f,.09f,.18f,.03f);block(q.at({0,0,.03f}),SAUCER,1.62f,.33f,.06f,.15f,.02f);decal(q.at({0,0,.0635f}),1.34f,.30f,art::number);}
 if(about>.02f)for(int i=0;i<2;i++)block(c.at({i?-.2f:0,-.86f-.12f*i,.01f}),GHOST,(i?1.2f:1.6f)*about,.06f,.03f,.03f,.01f);
}
struct Mood{float smile=1,gx=0,gy=0,lids=1,tie=1;};                // smile -1 to 1
void siteFace(Space c,Mood m){
 float k=unitOf(c);
 for(int s:{-1,1}){
   Space e=c.at({s*.46f+.08f*m.gx,.30f+.07f*m.gy,.02f});oval(e,IRIS,.16f,max(.025f,.23f*m.lids),.07f,24);
   if(m.lids>.5f)oval(e.at({.055f,.085f,.058f}),LIGHT,.05f,.06f,.02f,12);
   oval(c.at({s*.80f,-.06f,.0f}),BLUSH,.15f,.10f,.03f,16);
 }
 float y=-.10f-.05f*m.smile;arc(c.pos({-.27f,y+.10f*m.smile,.03f}),c.pos({0,y-.24f*m.smile,.05f}),c.pos({.27f,y+.10f*m.smile,.03f}),.048f*k,LIPS);
 if(m.tie>.02f){Space t=scaled(c.at({0,-.52f,.06f}),m.tie);
   Mold(smooth({{-.12f,-.10f},{.12f,-.10f},{.24f,-.56f},{0,-.76f},{-.24f,-.56f}},.04f),.08f,.03f).draw(t,ALERT);
   Mold(smooth({{-.17f,.10f},{.17f,.10f},{.10f,-.14f},{-.10f,-.14f}},.04f),.12f,.04f).draw(t,WINE);}
}
// The site as a salesperson, feet on a.o. out grows its arms and legs, 0 to 1. Hands are in the window's own units. Returns the page.
const float LEG=.78f;
Space seller(Space a,V h0,V h1,Mood m,float out=1){
 float k=unitOf(a),lift=LEG*out;Space b=a.at({0,lift,0});
 if(out>.05f)for(int s:{-1,1}){rod(b.pos({s*.52f,.12f,0}),a.pos({s*.54f,.14f,0}),.12f*k,PEN,14);oval(a.at({s*.56f,.12f,.10f}),SHOES,.22f*out,.14f,.34f*out,20);}
 Space c=site(b);siteFace(c,m);
 for(int s:{0,1}){
   int g=s?1:-1;V from=b.pos({g*1.12f,1.35f,0}),h=b.pos(blend(V{g*1.1f,1.35f,0},s?h1:h0,out)),mid=(from+h)*.5f+b.dir({g*.34f*out,-.34f*out,0});
   if(out<.05f)continue;arc(from,mid,h,.105f*k,COAT2);ball(h,.20f*k*out,SHIRT,20);V u=unit(h-mid);band(h-u*(.20f*k),h-u*(.10f*k),.145f*k*out,.16f*k*out,SAUCER,18);
   oval(Space{h+b.dir({-g*.15f,.13f,.05f})},SHIRT,.07f*k*out,.11f*k*out,.07f*k*out,14);
 }
 return c;
}
// Grey lines and boxes: the part of a page nobody needs to read. q 1 shown, 0 gone.
void filler(Space c,float q){
 if(q<.02f)return;
 for(int i=0;i<2;i++)block(c.at({(i?.52f:-.52f),-.42f,.02f}),GHOST,.86f*q,.62f*q,.05f,.06f,.015f);
 for(int i=0;i<2;i++)block(c.at({0,-.84f-.13f*i,.01f}),GHOST,(i?1.2f:1.7f)*q,.07f,.03f,.03f,.01f);
}
void pushButton(Space c,Region words,int colour,float w,float h,float press=0){   // lies in the i-j plane, pressed along -k
 block(c,SAUCER,w+.14f,h+.14f,.10f,(h+.14f)*.48f,.035f);Space b=c.at({0,0,.11f-.08f*press});block(b,colour,w,h,.16f,h*.46f,.05f);
 float du=(words.u1-words.u0)*.04f,dv=(words.v1-words.v0)*.12f;                   // trimmed, so the paper round the label doesn't bleed in
 decal(b.at({0,0,.0835f}),w*.736f,w*.1216f,{words.u0+du,words.v0+dv,words.u1-du,words.v1-dv});
}

// --- Business card, mail, coins ----------------------------------------------------------------------
void card(Space a){block(a,ALERT,1.78f,1.06f,.07f,.07f,.02f);block(a.at({0,0,.02f}),SAUCER,1.72f,1.0f,.06f,.06f,.018f);decal(a.at({0,0,.0535f}),1.62f,.94f,art::card);}
void cardStand(Space a){                                              // the same card upright on a little wooden foot at a.o
 block(a.at({0,.06f,0}),WOOD,1.1f,.14f,.40f,.05f,.03f);card(a.at({0,.62f,0},-.08f));
}
void envelope(Space a){
 float k=unitOf(a);block(a,SAUCER,1.1f,.74f,.10f,.06f,.03f);
 rod(a.pos({-.50f,.31f,.055f}),a.pos({0,-.04f,.065f}),.018f*k,COAT2,8);rod(a.pos({.50f,.31f,.055f}),a.pos({0,-.04f,.065f}),.018f*k,COAT2,8);
 disk(a.at({0,-.04f,.06f},PI/2),ALERT,.13f,.13f,.06f,.02f,24);
}
void coin(Space a){disk(a,GOLD,.32f,.32f,.10f,.03f,32);disk(a.at({0,.012f,0}),TOKEN,.23f,.23f,.10f,.015f,28);}

// --- Machines and tools ------------------------------------------------------------------------------
void magnet(Space a){                                                // opens toward +i
 float k=unitOf(a);Poly q={a.pos({.62f,.42f,0})};for(int i=0;i<=16;i++){float g=PI/2+PI*i/16;q.push_back(a.pos({.42f*cosf(g),.42f*sinf(g),0}));}q.push_back(a.pos({.62f,-.42f,0}));
 sweep(q,.17f*k,ALERT,18);for(int s:{-1,1})band(a.pos({.60f,s*.42f,0}),a.pos({.90f,s*.42f,0}),.172f*k,.172f*k,SAUCER,20);
}
// A funnel on three legs, 3.3 tall, mouth 3.5 wide. Things fall in at y 3.3 and come out at y .85.
void funnel(Space a){
 float k=unitOf(a);
 for(int i=0;i<3;i++){float g=PI/2+PI/3+i*2*PI/3;rod(a.pos({1.28f*cosf(g),2.45f,1.28f*sinf(g)}),a.pos({1.5f*cosf(g),.08f,1.5f*sinf(g)}),.09f*k,WOOD,14);}
 revolved(a,COAT,{{.34f,.90f,.34f},{.44f,.86f,.44f},{.48f,.92f,.48f},{.48f,1.55f,.48f},{.58f,1.76f,.58f},{1.62f,2.98f,1.62f},{1.74f,3.20f,1.74f},{1.74f,3.28f,1.74f},{1.60f,3.28f,1.60f},{1.48f,3.0f,1.48f},{.36f,1.70f,.36f},{0,1.68f,0}},60);
 ring(a.at({0,3.28f,0},PI/2),1.69f,1.69f,.07f,TOKEN,60);ring(a.at({0,.92f,0},PI/2),.47f,.47f,.06f,TOKEN,40);
 Space p=a.at({0,2.55f,1.62f},-.10f);block(p,TOKEN,1.72f,.50f,.10f,.14f,.035f);block(p.at({0,0,.03f}),SAUCER,1.62f,.40f,.07f,.11f,.02f);decal(p.at({0,0,.0685f}),1.50f,.34f,art::plaque);
}
void wrench(Space a){                                                // handle along j, jaws at the top, held at a.o
 block(a.at({0,.30f,0}),STEEL,.17f,1.0f,.11f,.07f,.03f);
 Mold(smooth({{-.11f,.70f},{-.29f,.86f},{-.27f,1.16f},{-.11f,1.20f},{-.11f,.98f},{.11f,.98f},{.11f,1.20f},{.27f,1.16f},{.29f,.86f},{.11f,.70f}},.04f),.14f,.035f).draw(a,STEEL);
}

// --- Neglect -----------------------------------------------------------------------------------------
// A quarter web in a corner at a.o, spreading toward +i*side and -j.
void cobweb(Space a,float side,float r=.9f){
 float k=unitOf(a);auto P=[&](int i,float d){float g=i*PI/8;return a.pos({side*d*cosf(g),-d*sinf(g),0});};
 for(int i=0;i<5;i++)rod(a.o,P(i,r),.011f*k,CLOUD,6);
 for(int j=1;j<4;j++)for(int i=0;i<4;i++){float d=r*(.22f+.22f*j);V m=(P(i,d)+P(i+1,d))*.5f;arc(P(i,d),m+(a.o-m)*.16f,P(i+1,d),.010f*k,CLOUD);}
}
void spider(Space a){
 float k=unitOf(a);oval(a,BLACK,.19f,.21f,.17f,20);oval(a.at({0,-.23f,.04f}),BLACK,.13f,.12f,.12f,16);
 for(int s:{-1,1}){oval(a.at({s*.055f,-.22f,.15f}),LIGHT,.045f,.05f,.02f,12);oval(a.at({s*.055f,-.23f,.17f}),IRIS,.020f,.025f,.012f,8);
   for(int i=0;i<4;i++){float y=.12f-.10f*i;arc(a.pos({s*.14f,y*.6f,0}),a.pos({s*.40f,y+.16f,.04f}),a.pos({s*.46f,y-.20f,.04f}),.020f*k,BLACK);}}
}
void snail(Space a){                                                 // heads toward +i, .9 long
 float k=unitOf(a);sweep({a.pos({-.42f,.04f,0}),a.pos({-.2f,.07f,0}),a.pos({.1f,.08f,0}),a.pos({.30f,.11f,0}),a.pos({.40f,.24f,0}),a.pos({.42f,.36f,0})},.085f*k,SNAIL,14);
 ball(a.pos({-.42f,.04f,0}),.085f*k,SNAIL,14);ball(a.pos({.43f,.38f,0}),.115f*k,SNAIL,16);
 disk(a.at({-.06f,.36f,0},PI/2),STOOL,.30f,.30f,.26f,.11f,32);for(int s:{-1,1}){disk(a.at({-.04f,.35f,s*.12f},PI/2),WINE,.19f,.19f,.06f,.02f,26);disk(a.at({-.03f,.34f,s*.145f},PI/2),STOOL,.10f,.10f,.06f,.02f,20);
   rod(a.pos({.47f,.44f,s*.05f}),a.pos({.53f,.62f,s*.08f}),.018f*k,SNAIL,8);ball(a.pos({.53f,.64f,s*.08f}),.045f*k,LIGHT,12);ball(a.pos({.565f,.645f,s*.088f+.015f}),.022f*k,IRIS,8);}
}
