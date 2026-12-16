// FIVE MASCOT OPTIONS. Each is the kit's rig with its own proportions, hair and clothes: rounded parts for
// the sculpted looks, boxes for voxel. mascot(n, pose) draws one, n is KAI to DAN.
#pragma once
enum MascotId{KAI,MITCH,MINH,ARJUN,DAN};
const Top LONGSLEEVE=Top(9);                        // the kit's plain top, with long sleeves
struct Mascot{Person p;int key,key2,tee;float headW=1,headH=1,belly=1,height=1;};
Mascot option(int n){
 Mascot m;Person&p=m.p;p.cut=BALD;p.lips=LIPS;p.top=LONGSLEEVE;p.shoes=SHIRT;
 switch(n){
 case KAI:   m.key=KEY_KAI;m.key2=KEY_KAI2;m.tee=KEY_KAI;p.skin=TONE1;p.hair=INK;p.top=HOODIE;p.pants=CHARCOAL;p.build=.90f;m.headW=.95f;m.headH=1.02f;m.height=1.03f;break;
 case MITCH:  m.key=KEY_MITCH;m.key2=KEY_MITCH2;m.tee=KEY_MITCH;p.skin=TONE2;p.hair=JET;p.pants=BLACKS;p.build=1.04f;m.headW=1.0f;m.headH=.97f;break;
 case MINH:  m.key=KEY_MINH;m.key2=KEY_MINH2;m.tee=KEY_MINH;p.skin=TONE3;p.hair=INK;p.pants=CHINO;p.build=.97f;m.headW=.98f;m.headH=1.0f;break;
 case ARJUN: m.key=KEY_ARJUN;m.key2=KEY_ARJUN2;m.tee=CREAM;p.skin=TONE4;p.hair=INK2;p.pants=CHINO;p.build=1.15f;m.headW=1.03f;m.headH=1.02f;m.belly=1.05f;m.height=1.05f;break;
 default:    m.key=KEY_DAN;m.key2=KEY_DAN2;m.tee=HEATHER;p.skin=TONE5;p.hair=SALT;p.pants=CHARCOAL;p.build=1.10f;m.headW=1.07f;m.headH=.97f;m.belly=1.16f;m.height=.96f;break;
 }
 p.coat=n==DAN?HEATHER:m.key;p.trim=n==DAN?HEATHER:m.key2;p.inner=CREAM;p.accent=p.coat;
 return m;
}

// --- Hair, hats, glasses, beards: sculpted ----------------------------------------------------------
// A tapering lock through points given as fractions of the head's half sizes.
void lock(const Skull&s,int m,const Poly&pts,float r0,float r1,int sides=14){
 V b={s.b.w,s.b.top,s.b.d};int n=pts.size();auto P=[&](int i){V p=pts[max(0,min(n-1,i))];return V{p.x*b.x,p.y*b.y,p.z*b.z};};
 const int steps=(n-1)*7;Poly c;vector<float> R;
 for(int i=0;i<=steps;i++){
   float u=i/7.f;int k=min(n-2,int(u));float f=u-k;V a=P(k-1),q=P(k),d=P(k+1),e=P(k+2);
   c.push_back(s.h.pos((q*2+(d-a)*f+(a*2-q*5+d*4-e)*(f*f)+(q*3-a-d*3+e)*(f*f*f))*.5f));float g=float(i)/steps;R.push_back(mix(r0,r1,g*g));
 }
 vector<Vert> prev(sides+1),cur(sides+1);V side=s.h.i;part++;
 for(int i=-4;i<=steps+4;i++){                      // four extra rings round off each end
   int k=max(0,min(steps,i));V t=unit(c[min(steps,k+1)]-c[max(0,k-1)]);side=unit(side-t*dot(side,t));V up=cross(t,side);
   float w=i<0?-i/4.f:i>steps?(i-steps)/4.f:0,sgn=i<0?-1:1,rr=R[k]*sqrtf(max(0.f,1-w*w));V o=c[k]+t*(sgn*R[k]*w);
   for(int j=0;j<=sides;j++){float a=j*2*PI/sides;V nn=side*cosf(a)+up*sinf(a);cur[j]=project(o+nn*rr,unit(nn*sqrtf(max(.0001f,1-w*w))+t*(sgn*w)));}
   if(i>-4)for(int j=0;j<sides;j++)quad(prev[j],prev[j+1],cur[j+1],cur[j],m);
   swap(cur,prev);
 }
}
// A beard that follows the jaw. wide is how far round it goes (radians from the front). top(th) is its upper edge.
template<class F>void jaw(const Skull&s,int m,float wide,float thick,F top){
 const int n=44,rows=10;vector<Vert> prev(n+1),cur(n+1);part++;
 for(int r=0;r<=rows;r++){
   for(int j=0;j<=n;j++){
     float th=mix(-wide,wide,float(j)/n),sn=sinf(th),c=cosf(th);
     float lo=-.985f*s.b.top,y=mix(top(fabsf(th)),lo,float(r)/rows);V q=s.radius(y);float a=asinf(max(-1.f,min(1.f,y/s.b.top)));
     V nrm=unit({sn*cosf(a)/s.b.w,sinf(a)/s.b.top,c*cosf(a)/s.b.d});float edge=min(1.f,min(r/1.5f,(1-fabsf(2.f*j/n-1))*n/4));
     cur[j]=project(s.h.pos(V{sn*q.x,y,c*q.z}+nrm*(thick*sqrtf(edge)*(.7f+.5f*r/rows)+.002f)),s.h.dir(nrm));
   }
   if(r)for(int i=0;i<n;i++)quad(prev[i],cur[i],cur[i+1],prev[i+1],m);
   swap(cur,prev);
 }
}
// A boxy cut with a fade: short at the bottom, squaring off to a corner at the top. The bands FADE15 to JET
// run from skin to hair. top(x,z) finds the height of its surface, so a part line can follow it.
struct BoxCut{
 const Skull&s;float A,B,C;static constexpr float N=4.4f,M=2.6f;
 BoxCut(const Skull&k):s(k),A(k.b.w*1.045f),B(k.b.top*1.04f),C(k.b.d*1.04f){}
 static float square(float sn,float c){return powf(powf(fabsf(sn),M)+powf(fabsf(c),M),-1/M);}
 // Lower edge of the hair and top of the fade, f radians round from the front.
 V span(float f)const{float t=s.b.top,lo=t*(f<1.f?mix(.60f,.54f,f):f<1.22f?mix(.54f,-.02f,(f-1.f)/.22f):f<1.75f?-.02f:mix(-.02f,-.56f,ease(f,1.75f,2.3f)));
   return {lo,max(lo+.03f*t,t*mix(.60f,.16f,ease(f,1.7f,2.6f))),0};}
 V point(float th,float y,bool under=false)const{
   float t=s.b.top,sn=sinf(th),c=cosf(th),f=acosf(max(-1.f,min(1.f,c)));V e=span(f);float lo=e.x,hi=e.y;
   V q=s.radius(min(y,.999f*t));float k=square(sn,c),b=powf(max(0.f,1-powf(max(0.f,y)/B,N)),1/N);
   float g=ease(y,lo-.02f*t,max(lo+.10f*t,t*mix(.52f,.36f,ease(f,1.7f,2.6f))))*ease(f,.30f,.85f);   // flat on the forehead, square at the sides
   float thin=under?-.012f:.010f+.030f*ease(y,lo,hi+.05f*t);
   return {sn*mix(q.x+thin,max(q.x+thin,A*k*b),g),y,c*mix(q.z+thin,max(q.z+thin,C*k*b),g)};
 }
 // A line from the hairline towards the crown at a fixed distance from the middle, sunk into the hair.
 Poly parting(float x)const{Poly p;for(int i=0;i<=36;i++){float f=mix(.55f,2.05f,i/36.f),a=span(min(f,.99f)).x,b=.998f*B;if(fabsf(point(-f,a).x)<x)continue;
   for(int n=0;n<18;n++){float y=(a+b)/2;(fabsf(point(-f,y).x)>x?a:b)=y;}
   auto add=[&](float y){V q=point(-f,y)*.986f;p.push_back({q.x/s.b.w,q.y/s.b.top,q.z/s.b.d});};
   if(p.empty()){float lo=span(min(f,.99f)).x+.03f*s.b.top;for(int n=0;n<6;n++)if(a-lo>.05f)add(mix(lo,a,n/6.f));}   // down the front face to the hairline
   add(a);}return p;}
 void draw(int hair)const{
   const int n=120,bands=16,per=2,rows=bands*per+14;float t=s.b.top;vector<V> P((rows+1)*n);
   for(int j=0;j<n;j++){
     float th=2*PI*j/n;V e=span(acosf(max(-1.f,min(1.f,cosf(th)))));
     for(int i=0;i<=rows;i++)P[i*n+j]=point(th,i<=bands*per?mix(e.x,e.y,float(i)/(bands*per)):B*sinf(mix(asinf(e.y/B),PI/2,float(i-bands*per)/(rows-bands*per))),!i);
   }
   auto vert=[&](int i,int j){j=(j+n)%n;V a=P[min(rows,i+1)*n+j]-P[max(0,i-1)*n+j],b=P[i*n+(j+1)%n]-P[i*n+(j+n-1)%n],q=i==rows?V{0,1,0}:cross(b,a);
     if(dot(q,q)<1e-12f)q={0,1,0};q=unit(q);if(dot(q,P[i*n+j])<0)q=q*-1;return project(s.h.pos(P[i*n+j]),s.h.dir(q));};
   part++;
   for(int i=0;i<rows;i++){int b=i/per,m=b<bands-1?FADE15-b:hair;for(int j=0;j<n;j++)quad(vert(i,j),vert(i,j+1),vert(i+1,j+1),vert(i+1,j),m);}
 }
};
void squareFrames(const Skull&s,int m){
 const Build&b=s.b;float rx=.215f,ry=.178f,out=.085f;
 for(int k:{-1,1}){
   Space e=s.on(k*b.eyeX*1.05f,b.eyeY+.005f,out,k*.20f);Poly q;
   for(int i=0;i<=40;i++){float a=i*2*PI/40,c=cosf(a),n=sinf(a);q.push_back(e.pos({rx*(c<0?-1:1)*powf(fabsf(c),.55f),ry*(n<0?-1:1)*powf(fabsf(n),.55f),0}));}
   sweep(q,.034f,m,10);
   rod(e.pos({k*rx,.05f,0}),s.h.pos({k*(b.w+.03f),.05f,.02f}),.026f,m,10);
 }
 V l=s.on(-b.eyeX*1.05f,b.eyeY,out,-.20f).pos({rx,.04f,0}),q=s.on(b.eyeX*1.05f,b.eyeY,out,.20f).pos({-rx,.04f,0});
 rod(l,q,.030f,m,10);
}
void softHead(int n,const Mascot&m,const Skull&s){
 const Space&h=s.h;float w=s.b.w,t=s.b.top,d=s.b.d;int hair=m.p.hair;
 switch(n){
 case KAI:                                          // curtain cut: middle part, longer on top, close at the sides
   hairCap(s,hair,t*.64f,-t*.58f,.055f);oval(h.at({0,t*.30f,-d*.22f}),hair,w*1.06f,t*.84f,d*.90f,30);
   for(int k:{-1,1}){
     lock(s,hair,{{k*.04f,.95f,.40f},{k*.28f,1.00f,.78f},{k*.66f,.74f,.86f},{k*.94f,.36f,.64f},{k*1.10f,.12f,.46f}},.135f,.05f);
     for(int j=1;j<5;j++){float z=.29f*j;lock(s,hair,{{k*.04f,1.00f,.42f-z},{k*.40f,1.08f,.66f-z},{k*.84f,.78f,.66f-z},{k*1.06f,.34f,.46f-z},{k*1.10f,.02f+.02f*j,.30f-z}},.165f,.06f);}
   }
   break;
 case MITCH:{                                       // boxy comb-over with a fade, parted on his right (-x)
   BoxCut box(s);box.draw(hair);
   const Poly comb={{-.46f,.86f,.58f},{-.28f,1.02f,.72f},{.06f,1.10f,.79f},{.50f,1.02f,.71f},{.83f,.78f,.50f},{.96f,.56f,.34f}};
   const float tall[]={.93f,1.01f,1.045f,1.04f,1.02f,.99f,.96f,.93f,.90f};
   for(int j=0;j<9;j++){Poly q;for(V p:comb)q.push_back({p.x,p.y*tall[j],p.z-j*(.10f+.085f*p.z/.79f)});lock(s,hair,q,.112f,.060f,18);}
   lock(s,m.p.skin,box.parting(.69f*w),.031f,.024f,12);
   break;}
 case MINH:                                         // short side sweep, bold square glasses
   hairCap(s,hair,t*.60f,-t*.60f,.055f);
   for(int j=0;j<5;j++){float z=.27f*j;lock(s,hair,{{-.42f,.80f+.04f*min(j,2),.66f-z},{-.08f,1.04f,.80f-z},{.44f,.98f,.70f-z},{.84f,.62f,.54f-z},{.99f,.28f,.34f-z}},.155f,.07f);}
   for(int j=0;j<4;j++){float z=.27f*j;lock(s,hair,{{-.40f,.86f,.58f-z},{-.74f,.70f,.48f-z},{-.97f,.28f,.26f-z}},.10f,.05f);}
   squareFrames(s,m.key);
   break;
 case ARJUN:                                        // thick hair brushed back, full trimmed beard
   hairCap(s,hair,t*.60f,-t*.64f,.06f);oval(h.at({0,t*.56f,-d*.10f}),hair,w*.93f,t*.56f,d*.86f,30);
   for(int j=-2;j<=2;j++){float x=j*.30f,f=sqrtf(1-.62f*x*x),v=.05f*sinf(j*2.3f+1);lock(s,hair,{{x*1.05f-.10f,.66f*f+.02f,.72f*f},{x-.02f,.99f*f,.78f*f},{x+.10f,1.17f*f+v,.38f},{x+.15f,1.08f*f,-.22f},{x*.9f+.12f,.66f,-.80f}},.205f,.11f,18);}
   jaw(s,hair,1.60f,.062f,[&](float a){return t*(a<.26f?-.47f:a<.42f?mix(-.47f,-.28f,ease(a,.26f,.42f)):a<1.05f?mix(-.28f,-.22f,ease(a,.42f,1.05f)):mix(-.22f,.10f,ease(a,1.05f,1.55f)));});
   for(int k:{-1,1})lock(s,hair,{{0,-.205f,1.015f},{k*.13f,-.205f,1.02f},{k*.25f,-.27f,.97f},{k*.30f,-.38f,.92f}},.042f,.048f,12);
   break;
 default:                                           // short, grey at the sides, moustache and goatee
   hairCap(s,GREY,t*.56f,-t*.62f,.045f);oval(h.at({0,t*.50f,-d*.06f}),hair,w*.90f,t*.56f,d*.84f,30);
   for(int j=-2;j<=2;j++){float x=j*.29f,f=sqrtf(1-.66f*x*x);lock(s,hair,{{x*1.02f,.72f*f+.02f,.66f*f},{x*1.02f+.03f,.98f*f,.60f*f},{x,1.06f*f,.14f},{x*.96f,.94f*f,-.44f},{x*.85f,.60f,-.80f}},.18f,.11f,18);}
   jaw(s,STUBBLE,1.58f,.014f,[&](float a){return t*(a<.24f?-.455f:a<.40f?mix(-.455f,-.20f,ease(a,.24f,.40f)):a<1.05f?mix(-.20f,-.30f,ease(a,.40f,1.0f)):mix(-.30f,.08f,ease(a,1.05f,1.5f)));});
   lock(s,STUBBLE,{{-.27f,-.235f,.945f},{-.12f,-.190f,.985f},{.12f,-.190f,.985f},{.27f,-.235f,.945f}},.036f,.036f,12);
 }
}

// --- The same five in boxes ---------------------------------------------------------------------------
void blockyHead(int n,const Mascot&m,Space h){
 int c=m.p.hair;auto brick=[&](float x,float y,float z,float w,float t,float l,int q){box(h.at({x,y,z}),q,w,t,l);};
 auto base=[&](int sides,int top){brick(0,.1f,-.46f,1.40f,1.1f,.36f,sides);brick(0,.606f,0,1.46f,.36f,1.22f,top);for(int s:{-1,1})brick(s*.667f,.30f,-.12f,.144f,.44f,.92f,sides);};
 switch(n){
 case KAI:
   base(c,c);brick(0,.80f,-.06f,1.34f,.16f,1.06f,c);
   for(int s:{-1,1}){brick(s*.42f,.63f,.60f,.66f,.30f,.16f,c);brick(s*.58f,.40f,.60f,.36f,.30f,.17f,c);brick(s*.71f,.30f,.50f,.20f,.40f,.28f,c);
     brick(s*.73f,.38f,-.06f,.16f,.50f,.96f,c);}
   brick(0,.16f,-.58f,1.46f,.90f,.20f,c);
   break;
 case MITCH:
   for(int i=0;i<5;i++){int q=i<4?FADE15-i*4:c;float y=-.04f+.125f*i;                    // the fade, in steps
     for(int s:{-1,1})brick(s*(.655f+.006f*i),y,-.12f,.05f+.02f*i,.126f,.92f,q);brick(0,y-.16f,-.46f,1.35f+.02f*i,i?.126f:.40f,.24f+.03f*i,q);}
   brick(0,.50f,-.46f,1.42f,.20f,.38f,c);
   brick(-.60f,.63f,0,.28f,.36f,1.24f,c);brick(-.435f,.63f,0,.07f,.335f,1.235f,m.p.skin);      // boxy side, then the part
   brick(.185f,.70f,.02f,1.17f,.46f,1.26f,c);brick(.20f,.97f,.0f,.96f,.12f,1.06f,c);
   brick(.10f,.74f,.62f,1.00f,.36f,.18f,c);brick(.52f,.62f,.62f,.46f,.34f,.15f,c);brick(.75f,.46f,.06f,.13f,.40f,1.02f,c);
   break;
 case MINH:
   base(c,c);brick(.10f,.84f,.06f,1.26f,.18f,1.06f,c);brick(.22f,.97f,.16f,.92f,.12f,.74f,c);
   brick(.16f,.60f,.60f,1.14f,.28f,.16f,c);brick(.52f,.44f,.60f,.38f,.22f,.15f,c);
   for(int s:{-1,1}){float x=s*.31f;for(int k:{-1,1}){brick(x,.03f+k*.20f,.655f,.54f,.085f,.09f,m.key);brick(x+k*.235f,.03f,.655f,.085f,.44f,.09f,m.key);}brick(s*.665f,.10f,.36f,.06f,.09f,.62f,m.key);}
   brick(0,.06f,.655f,.12f,.08f,.09f,m.key);
   break;
 case ARJUN:
   base(c,c);brick(.04f,.88f,.04f,1.34f,.24f,1.16f,c);brick(.10f,1.04f,-.06f,1.08f,.14f,.86f,c);brick(.05f,.66f,.60f,1.30f,.26f,.16f,c);brick(.16f,.86f,.62f,.98f,.22f,.16f,c);
   for(int s:{-1,1}){brick(s*.60f,-.28f,.10f,.18f,.66f,.98f,c);brick(s*.46f,-.46f,.56f,.36f,.34f,.14f,c);brick(s*.15f,-.222f,.60f,.30f,.09f,.11f,c);brick(s*.27f,-.32f,.585f,.10f,.20f,.10f,c);}
   brick(0,-.535f,.565f,.90f,.22f,.16f,c);brick(0,-.67f,.30f,1.06f,.16f,.62f,c);
   break;
 default:
   base(GREY,c);brick(0,.82f,.02f,1.26f,.14f,1.10f,c);for(int i=0;i<4;i++)brick(-.45f+.3f*i,.58f+.04f*(i%2),.59f,.27f,.26f,.14f,c);
   for(int s:{-1,1}){brick(s*.645f,-.34f,.10f,.03f,.50f,.90f,STUBBLE);brick(s*.46f,-.40f,.548f,.36f,.38f,.03f,STUBBLE);brick(s*.22f,-.33f,.548f,.14f,.12f,.03f,STUBBLE);}
   brick(0,-.225f,.552f,.50f,.06f,.03f,STUBBLE);brick(0,-.50f,.548f,.60f,.18f,.03f,STUBBLE);
 }
}

// --- Clothes ------------------------------------------------------------------------------------------
// An open garment over the torso: a shell with a gap of +-gap radians at the front. puff quilts it.
void shell(Space a,float k,int m,int edge,float hem,float top,float gap,float out,int puff=0){
 const Poly body={{.50f,-.85f,.36f},{.50f,-.55f,.36f},{.53f,-.38f,.366f},{.568f,0,.36f},{.578f,.528f,.357f},{.588f,.698f,.359f},{.544f,.816f,.339f},{.36f,.935f,.268f}};
 auto at=[&](float y){for(int i=1;i<(int)body.size();i++)if(y<=body[i].y||i+1==(int)body.size()){V p=body[i-1],q=body[i];float f=sat((y-p.y)/(q.y-p.y));return V{mix(p.x,q.x,f),y,mix(p.z,q.z,f)};}return V{};};
 const int n=56,rows=puff?puff*8:26;vector<Vert> prev(n+1),cur(n+1);Poly left,right;part++;
 for(int r=0;r<=rows;r++){
   float y=mix(hem,top,float(r)/rows);V q=at(y);float bulge=puff?.075f*sqrtf(fabsf(sinf(PI*puff*r/rows))):0,dy=puff?.8f*cosf(PI*fract(float(puff)*r/rows)):0;
   for(int j=0;j<=n;j++){
     float th=mix(gap,2*PI-gap,float(j)/n),sn=sinf(th),c=cosf(th);float slope=y>.70f?.9f*sat((y-.70f)*6):0;V p={sn*(q.x*k+out+bulge),y+.055f*slope,c*(q.z+out+bulge)};V nrm=unit({sn/(q.x*k),0,c/q.z});nrm=unit(nrm+V{0,slope-dy,0});
     cur[j]=project(a.pos(p),a.dir(nrm));if(!j)right.push_back(a.pos(p));if(j==n)left.push_back(a.pos(p));
   }
   if(r)for(int j=0;j<n;j++)quad(prev[j],cur[j],cur[j+1],prev[j+1],m);
   swap(cur,prev);
 }
 sweep(left,.030f,edge,10);sweep(right,.030f,edge,10);
 Poly base;for(int j=0;j<=n;j++){float th=mix(gap,2*PI-gap,float(j)/n);V q=at(hem);base.push_back(a.pos({sinf(th)*(q.x*k+out),hem,cosf(th)*(q.z+out)}));}
 sweep(base,.034f,edge,10);
}
void collar(Space a,int m){for(int k:{-1,1}){Space c=turnY(a.at({k*.185f,.885f,.255f}),k*.55f).at({},-.50f,k*.42f);block(c,m,.25f,.17f,.06f,.05f,.022f);}
 Poly q;for(int i=0;i<=20;i++){float th=mix(.75f,2*PI-.75f,i/20.f);q.push_back(a.pos({.245f*sinf(th),.955f,.235f*cosf(th)}));}sweep(q,.055f,m,12);}
void quarterZip(Space a,float k,const Mascot&m){
 const Poly f={{.576f,.30f,.356f},{.576f,.528f,.356f},{.588f,.698f,.359f},{.544f,.816f,.339f},{.45f,.885f,.302f},{.354f,.936f,.265f},{.28f,.99f,.245f}};
 auto on=[&](float x,float y,float out){int i=1;while(i+1<(int)f.size()&&y>f[i].y)i++;V p=f[i-1],q=f[i];float u=sat((y-p.y)/(q.y-p.y)),w=mix(p.x,q.x,u)*k,z=mix(p.z,q.z,u);
   return a.pos({x,y,z*sqrtf(max(0.f,1-sq(x/w)))+out});};
 const float low=.72f,high=.96f,wide=.115f;const int n=10,rows=12;vector<Vert> prev(n+1),cur(n+1);part++;
 for(int r=0;r<=rows;r++){float y=mix(low,high,float(r)/rows),hw=.012f+wide*r/rows;      // the tee showing in the opening
   for(int j=0;j<=n;j++)cur[j]=project(on(mix(-hw,hw,float(j)/n),y,.012f),a.dir(unit({0,.35f*r/rows,1})));
   if(r)for(int j=0;j<n;j++)quad(prev[j],cur[j],cur[j+1],prev[j+1],CREAM);swap(cur,prev);}
 Poly zip;for(int i=0;i<=10;i++)zip.push_back(on(0,mix(.36f,low,i/10.f),.006f));sweep(zip,.024f,CHARCOAL,10);
 for(int s:{-1,1}){Poly e,w;for(int i=0;i<=10;i++){float u=i/10.f,y=mix(low,high,u);e.push_back(on(s*(.012f+wide*u),y,.016f));}sweep(e,.020f,CHARCOAL,10);
   for(int i=0;i<=10;i++)w.push_back(on(s*.055f,mix(.34f,low,i/10.f),.002f));sweep(w,.010f,m.key2,8);}
 for(int r=0;r<4;r++){Poly q;float lift=.052f*r;for(int i=0;i<=28;i++){float th=mix(.46f,2*PI-.46f,i/28.f);q.push_back(a.pos({(.355f-.002f*r)*sinf(th),.935f+lift,(.315f-.002f*r)*cosf(th)}));}sweep(q,.042f,m.key2,12);}
 V t=on(0,low-.02f,.035f);ball(t,.030f,CREAM,12);rod(t,on(0,low-.12f,.040f),.019f,CREAM,10);
}
void clothes(int n,const Mascot&m,Space a){
 const Person&p=m.p;float k=p.build;Build b=buildOf(p);
 if(form==BLOCK){
   auto brick=[&](float x,float y,float z,float w,float h,float d,int c){box(a.at({x,y,z}),c,w,h,d);};
   if(n==KAI){brick(0,.93f,-.30f,1.0f,.34f,.44f,m.key2);return;}
   if(n==MINH){brick(0,-.42f,0,1.07f*k,.16f,.76f,m.key2);return;}
   if(n==DAN){for(int i=0;i<4;i++)for(int s:{-1,1})brick(s*.335f*k,-.27f+.32f*i,0,.50f*k,.29f,.96f,i%2?m.key2:m.key);brick(0,.21f,-.40f,.98f*k,1.24f,.2f,m.key2);brick(0,1.0f,-.06f,.76f,.22f,.74f,m.key2);brick(0,.2f,.385f,.06f,1.2f,.03f,CREAM);return;}
   if(n==MITCH){
     brick(0,-.42f,0,1.07f*k,.16f,.76f,m.key2);
     for(int s:{-1,1}){brick(s*.27f,.93f,0,.12f,.24f,.66f,m.key2);brick(s*.185f,.90f,.33f,.20f,.22f,.12f,m.key2);}brick(0,.93f,-.30f,.60f,.24f,.12f,m.key2);
     brick(0,.80f,.372f,.17f,.16f,.02f,CREAM);brick(0,.90f,.28f,.17f,.10f,.14f,CREAM);
     brick(0,.53f,.372f,.065f,.40f,.02f,CHARCOAL);brick(0,.66f,.39f,.09f,.12f,.03f,CREAM);return;}
   float hem=n==ARJUN?.16f:0;
   for(int s:{-1,1}){brick(s*.375f*k,.19f-hem*.5f,0,.42f*k,1.42f+hem,.84f,p.coat);brick(s*.175f*k,.19f-hem*.5f,.425f,.05f,1.42f+hem,.04f,p.trim);brick(s*.24f,.885f,.30f,.30f,.16f,.36f,p.trim);}
   brick(0,.19f-hem*.5f,-.32f,1.1f*k,1.42f+hem,.24f,p.coat);
   if(n==ARJUN)brick(.40f*k,.46f,.435f,.26f,.26f,.04f,p.trim);else{for(int s:{-1,1})brick(s*.40f*k,.46f,.435f,.24f,.22f,.04f,p.trim);brick(0,-.50f,-.02f,1.14f*k,.12f,.90f,p.trim);brick(0,-.50f,.40f,.30f*k,.125f,.12f,p.pants);}
   return;
 }
 float z=.36f;
 switch(n){
 case KAI:                                          // a fuller hood behind the neck
   oval(a.at({0,.96f,-.24f},.35f),m.key2,.44f,.21f,.27f,26);disk(a.at({0,-.50f,0}),m.key2,.50f*k+.03f,.375f,.15f,.06f);break;
 case MITCH:                                         // thin quarter zip: stand collar, open at the neck
   disk(a.at({0,-.50f,0}),m.key2,.50f*k+.03f,.375f,.14f,.05f);quarterZip(a,k,m);break;
 case MINH:
   disk(a.at({0,.955f,0}),m.key2,.275f,.26f,.10f,.045f);disk(a.at({0,-.50f,0}),m.key2,.50f*k+.03f,.375f,.16f,.06f);break;
 case ARJUN:
   shell(a,k,p.coat,p.trim,-.76f,.93f,.36f,.04f);collar(a,p.trim);
   block(turnY(a.at({.35f*k,.40f,z*.83f+.055f}),.50f),p.trim,.23f,.24f,.03f,.035f,.010f);
   break;
 default:
   shell(a,k,m.key,m.key2,-.52f,.90f,.20f,.045f,5);
   {Poly q;for(int i=0;i<=24;i++){float th=mix(.42f,2*PI-.42f,i/24.f);q.push_back(a.pos({.29f*sinf(th),1.0f,.27f*cosf(th)}));}sweep(q,.095f,m.key,14);}
 }
}

// The kit's person(), with room for proportions and clothes. Returns the head's Space.
Space mascot(int n,Pose q){
 Mascot m=option(n);const Person&P=m.p;Build b=buildOf(P);
 Inside g(scaled({{0,GROUND*(1-m.height),0}},m.height));
 Space top=torsoOf(q),fat={top.o,top.i*(1+(m.belly-1)*.35f),top.j,top.k*m.belly};
 legs(P,q,top);
 if(!q.seated){if(form==BLOCK)box(top.at({0,-.50f,0}),P.pants,.86f*P.build,.28f,.60f);else oval(top.at({0,-.50f,0}),P.pants,.46f*P.build,.20f,.31f*m.belly,26);}
 Person under=P;under.coat=m.tee;under.accent=m.tee;under.trim=n==KAI||n==MINH||n==MITCH?m.key2:m.tee;
 if(form==BLOCK&&n!=KAI){box(fat.at({0,.206f,0}),m.tee,1.045f*P.build,1.351f,.73f);box(fat.at({0,.98f,0}),P.skin,.438f,.36f,.399f);box(fat.at({0,.83f,0}),n==MINH?m.key2:m.tee,.60f,.12f,n==MITCH?.72f:.76f);}
 else torso(under,fat,b);
 clothes(n,m,fat);
 Space h=turnY(top.at({0,b.headY,.079f}),q.turn).at({},q.nod-.77f*q.lean,-q.tilt);
 h.i=h.i*m.headW;h.j=h.j*m.headH;
 if(form==BLOCK){blockHead(P,q,h);blockyHead(n,m,h);}
 else{Skull s(h,b);revolved(h,P.skin,s.profile,look==RIVIERA?14:44);face(P,q,s);softHead(n,m,s);}
 for(int s:{0,1}){
   int k=s?1:-1;V shoulder=top.pos({k*b.shoulderX,b.shoulderY,.012f}),w=q.root.pos(q.hand[s]);
   V elbow=joint(shoulder,w,q.root.dir({k*.41f,-1,-.34f}),.746f,.746f);elbow.y=max(elbow.y,q.root.o.y+q.elbowFloor);
   sleeve(shoulder,elbow,w,P);palm(w,q.root.dir(q.aim[s]),{0,1,0},P.skin,q.open[s]);
 }
 return h;
}
// Each one's way of standing, for the design sheets.
Pose standing(int n){
 Pose p;p.root={{0,0,0}};atSides(p);p.smile=.75f;p.bob=0;
 switch(n){
 case KAI:p.hand[1]={1.10f,1.74f,.46f};p.aim[1]={.22f,1,.1f};p.open[1]=1;p.tilt=.06f;break;                 // wave
 case MITCH:p.hand[0]={-.80f,1.00f,.80f};p.aim[0]={-.70f,.55f,.45f};p.open[0]=1;p.tilt=-.04f;p.brow=.4f;break;     // explaining
 case MINH:p.hand[1]={.86f,.98f,.80f};p.aim[1]={.75f,.55f,.45f};p.open[1]=1;p.brow=.7f;p.tilt=.04f;break;           // explaining
 case ARJUN:p.hand[1]={1.06f,1.22f,.72f};p.aim[1]={.80f,.40f,.30f};p.open[1]=.3f;p.tilt=-.04f;break;                // presenting
 default:for(int s:{0,1}){int k=s?1:-1;p.hand[s]={k*.64f,.30f,.16f};p.aim[s]={-k*.75f,-.35f,.35f};}
 }
 return p;
}
