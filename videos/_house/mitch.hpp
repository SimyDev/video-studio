// MITCH, the channel's mascot. Late 20s, black boxy comb-over with a fade and a hard part on his right, slim
// black and gold browline glasses, thin grey quarter zip, black pants. mitch(pose) draws him in any look and returns his head.
// His colours are MASCOT in brand.py. Don't change him for one video: he's the same in all of them.
//
//   MitchPose p;p.root=...;standing(p);alive(p);        // on his feet, breathing and blinking with the voice
//   wave(p,q); pointAt(p,q,target); shrug(p,q); surprised(p,q); thinking(p,q);
// q is how far into the pose he is, 0 to 1, so ease(t,cue::x-.25f,cue::x) moves him into it on a word.
#pragma once
struct MitchPose:Pose{float finger[2]={0,0},gasp=0;};       // finger[s]>.5 points with that hand, gasp opens the mouth wide

Person mitchPerson(){
 Person p;p.cut=BALD;p.top=JACKET;p.skin=MITCH_SKIN;p.hair=MITCH_HAIR;p.coat=MITCH_KNIT;p.inner=p.trim=p.accent=MITCH_KNIT2;
 p.pants=MITCH_PANTS;p.shoes=SHIRT;p.build=1.04f;return p;
}
// Riviera and Deco build people as slim adults with their own face, which isn't him. There he has his own body, broad
// and solid with a short neck, and the head, face, hands and legs of the soft looks (As makes the kit draw those).
struct As{int was;As(int f):was(form){form=f;}~As(){form=was;}};
// Riviera flattens every surface into facets, which looks like dirt on his face. Geometry drawn under this stays smooth.
struct Smooth{int was=look;Smooth(){if(look==RIVIERA)look=DECO;}~Smooth(){look=was;}};
constexpr float HEAD=.92f;                                  // size of his head on that body
Build mitchBuild(){
 if(form!=PORTRAIT)return buildOf(mitchPerson());
 As soft(SOFT);Build b=buildOf(mitchPerson());b.bot*=HEAD;b.headY=1.90f;b.shoulderX=.60f;b.shoulderY=.785f;b.front=.44f;return b;
}
// Half width, height and half depth of that body, from the hips to the neck.
Poly mitchChest(){
 const Poly c={{.60f,-.54f,.415f},{.615f,-.36f,.43f},{.605f,-.10f,.425f},{.615f,.16f,.425f},{.655f,.42f,.445f},{.685f,.62f,.45f},{.69f,.78f,.42f},{.62f,.905f,.36f},{.45f,.995f,.29f},{.27f,1.05f,.235f},{.20f,1.12f,.20f}};
 Poly q;int n=c.size();for(int i=0;i<=(n-1)*4;i++){int k=min(n-2,i/4);float f=i/4.f-k;V a=c[max(0,k-1)],b=c[k],d=c[k+1],e=c[min(n-1,k+2)];
   q.push_back((b*2+(d-a)*f+(a*2-b*5+d*4-e)*(f*f)+(b*3-a-d*3+e)*(f*f*f))*.5f);}
 return q;
}
void mitchSleeve(V a,V e,V w,const Person&P){               // a strong arm: round shoulder, fuller upper arm and forearm
 auto limb=[&](V p,V q,const vector<float>&r){float l=sqrtf(dot(q-p,q-p));Poly c;int n=r.size();for(int i=0;i<n;i++)c.push_back({r[i],l*i/(n-1),r[i]});revolved(axis(p,q-p),P.coat,c,26);};
 V u=unit(w-e);ball(a,.212f,P.coat,24);ball(e,.170f,P.coat,22);
 limb(a,e,{.212f,.219f,.222f,.220f,.213f,.202f,.190f,.178f,.170f});limb(e,w-u*.06f,{.170f,.178f,.182f,.179f,.171f,.160f,.149f,.139f,.131f});
 band(w-u*.12f,w,.138f,.136f,P.inner,24);
}

// --- Hair ---------------------------------------------------------------------------------------------
// A tapering lock through points given as fractions of the head's half sizes.
void lock(const Skull&s,int m,const Poly&pts,float r0,float r1,int sides=14){
 V b={s.b.w,s.b.top,s.b.d};int n=pts.size();auto P=[&](int i){V p=pts[max(0,min(n-1,i))];return V{p.x*b.x,p.y*b.y,p.z*b.z};};
 const int steps=(n-1)*7;Poly c;vector<float> R;
 for(int i=0;i<=steps;i++){
   float u=i/7.f;int k=min(n-2,int(u));float f=u-k;V a=P(k-1),q=P(k),d=P(k+1),e=P(k+2);
   c.push_back(s.h.pos((q*2+(d-a)*f+(a*2-q*5+d*4-e)*(f*f)+(q*3-a-d*3+e)*(f*f*f))*.5f));float g=float(i)/steps;R.push_back(mix(r0,r1,g*g)*unitOf(s.h));
 }
 vector<Vert> prev(sides+1),cur(sides+1);V side=unit(s.h.i);part++;
 for(int i=-4;i<=steps+4;i++){                      // four extra rings round off each end
   int k=max(0,min(steps,i));V t=unit(c[min(steps,k+1)]-c[max(0,k-1)]);side=unit(side-t*dot(side,t));V up=cross(t,side);
   float w=i<0?-i/4.f:i>steps?(i-steps)/4.f:0,sgn=i<0?-1:1,rr=R[k]*sqrtf(max(0.f,1-w*w));V o=c[k]+t*(sgn*R[k]*w);
   for(int j=0;j<=sides;j++){float a=j*2*PI/sides;V nn=side*cosf(a)+up*sinf(a);cur[j]=project(o+nn*rr,unit(nn*sqrtf(max(.0001f,1-w*w))+t*(sgn*w)));}
   if(i>-4)for(int j=0;j<sides;j++)quad(prev[j],prev[j+1],cur[j+1],cur[j],m);
   swap(cur,prev);
 }
}
// A boxy cut with a fade: short at the bottom, squaring off to a corner at the top. Its bands run from
// MITCH_FADE15 (skin) up to MITCH_HAIR.
struct BoxCut{
 const Skull&s;float A,B,C,S;static constexpr float N=4.4f,M=2.6f;
 BoxCut(const Skull&k):s(k),A(k.b.w*1.045f),B(k.b.top*1.04f),C(k.b.d*1.04f),S(k.b.w/.666f){}
 static float square(float sn,float c){return powf(powf(fabsf(sn),M)+powf(fabsf(c),M),-1/M);}
 // Lower edge of the hair and top of the fade, f radians round from the front.
 V span(float f)const{float t=s.b.top,lo=t*(f<1.f?mix(.60f,.54f,f):f<1.22f?mix(.54f,-.02f,(f-1.f)/.22f):f<1.75f?-.02f:mix(-.02f,-.56f,ease(f,1.75f,2.3f)));
   return {lo,max(lo+.03f*t,t*mix(.60f,.16f,ease(f,1.7f,2.6f))),0};}
 V point(float th,float y,bool under=false)const{
   float t=s.b.top,sn=sinf(th),c=cosf(th),f=acosf(max(-1.f,min(1.f,c)));V e=span(f);float lo=e.x,hi=e.y;
   V q=s.radius(min(y,.999f*t));float k=square(sn,c),b=powf(max(0.f,1-powf(max(0.f,y)/B,N)),1/N);
   float g=ease(y,lo-.02f*t,max(lo+.10f*t,t*mix(.52f,.36f,ease(f,1.7f,2.6f))))*ease(f,.30f,.85f);   // flat on the forehead, square at the sides
   float thin=S*(under?-.012f:.010f+.030f*ease(y,lo,hi+.05f*t));
   return {sn*mix(q.x+thin,max(q.x+thin,A*k*b),g),y,c*mix(q.z+thin,max(q.z+thin,C*k*b),g)};
 }
 // The hard part is a groove cut into the hair along x=-PART, with skin at the bottom. The hair rounds over into it, and it
 // narrows to a point towards the crown. The mesh is finer on that side, and triangles are split along the edge of the groove.
 static constexpr float PART=.455f,WIDE=.013f,DEEP=.050f,ROLL=.045f,END=-.22f;
 void draw(int hair)const{
   const float deep=form==TOY?.020f:DEEP;            // the wooden head is boxier and sits right under the hair
   struct L{V p,n;float d;};const int near=320,far=60,n=near+far,bands=16,per=3,rows=bands*per+56;vector<L> P((rows+1)*n);
   for(int j=0;j<n;j++){
     float th=j<near?-PI*(j+.5f)/near:PI-PI*(j-near+.5f)/far;V e=span(acosf(max(-1.f,min(1.f,cosf(th)))));
     for(int i=0;i<=rows;i++){
       V a=point(th,i<=bands*per?mix(e.x,e.y,float(i)/(bands*per)):B*sinf(mix(asinf(e.y/B),PI/2,float(i-bands*per)/(rows-bands*per))),!i);
       float t=a.x<0?ease(a.z,END*S,(END+.30f)*S):0,d=t>0?fabsf(a.x+S*PART)-S*WIDE*(2*t-1):9;   // d<0 is inside the groove
       if(d<ROLL*S)a=a*(1-t*deep*S*(1-ease(d,0,ROLL*S))/sqrtf(dot(a,a)));
       P[i*n+j]={a,{},d};
     }
   }
   for(int i=0;i<=rows;i++)for(int j=0;j<n;j++){
     V a=P[min(rows,i+1)*n+j].p-P[max(0,i-1)*n+j].p,b=P[i*n+(j+1)%n].p-P[i*n+(j+n-1)%n].p,q=i==rows?V{0,1,0}:cross(a,b);
     if(dot(q,q)<1e-14f)q={0,1,0};P[i*n+j].n=unit(q);
   }
   auto vert=[&](const L&a){return project(s.h.pos(a.p),unit(s.h.dir(a.n)));};
   auto fan=[&](const vector<L>&v,int m){for(size_t k=2;k<v.size();k++)tri(vert(v[0]),vert(v[k-1]),vert(v[k]),m);};
   auto face=[&](const L&a,const L&b,const L&c,int m){
     int low=(a.d<0)+(b.d<0)+(c.d<0);if(low%3==0){tri(vert(a),vert(b),vert(c),low?int(MITCH_SKIN):m);return;}
     const L*v[3]={&a,&b,&c};vector<L> in,ex;
     for(int k=0;k<3;k++){const L&x=*v[k],&y=*v[(k+1)%3];(x.d<0?in:ex).push_back(x);
       if((x.d<0)!=(y.d<0)){float f=x.d/(x.d-y.d);L z={x.p+(y.p-x.p)*f,unit(x.n+(y.n-x.n)*f),0};in.push_back(z);ex.push_back(z);}}
     fan(in,MITCH_SKIN);fan(ex,m);
   };
   part++;
   for(int i=0;i<rows;i++){int b=i/per,m=b<bands-1?MITCH_FADE15-b:hair;
     for(int j=0;j<n;j++){int k=(j+1)%n;const L&a=P[i*n+j],&c=P[i*n+k],&d=P[(i+1)*n+k],&e=P[(i+1)*n+j];face(a,c,d,m);face(a,d,e,m);}}
 }
};
void mitchHair(const Skull&s){
 BoxCut box(s);box.draw(MITCH_HAIR);const float S=box.S;
 const Poly comb={{-.42f,.86f,.58f},{-.25f,1.02f,.72f},{.06f,1.10f,.79f},{.50f,1.02f,.71f},{.83f,.78f,.50f},{.96f,.56f,.34f}};
 const float tall[]={.93f,1.01f,1.045f,1.04f,1.02f,.99f,.96f,.93f,.90f};
 for(int j=0;j<9;j++){Poly q;for(V p:comb)q.push_back({p.x,p.y*tall[j],p.z-j*(.10f+.085f*p.z/.79f)});lock(s,MITCH_HAIR,q,.112f*S,.060f*S,18);}
}
void mitchHairBlocks(Space h){                       // the same cut in boxes
 const int c=MITCH_HAIR;auto brick=[&](float x,float y,float z,float w,float t,float l,int q){box(h.at({x,y,z}),q,w,t,l);};
 for(int i=0;i<5;i++){int q=i<4?MITCH_FADE15-i*4:c;float y=-.04f+.125f*i;                  // the fade, in steps
   for(int s:{-1,1})brick(s*(.655f+.006f*i),y,-.12f,.05f+.02f*i,.126f,.92f,q);brick(0,y-.16f,-.46f,1.35f+.02f*i,i?.126f:.40f,.24f+.03f*i,q);}
 brick(0,.50f,-.46f,1.42f,.20f,.38f,c);
 brick(-.60f,.63f,0,.28f,.36f,1.24f,c);brick(-.43f,.59f,0,.07f,.30f,1.17f,MITCH_SKIN);      // boxy side, then the part, set in
 brick(.185f,.70f,.02f,1.17f,.46f,1.26f,c);brick(.20f,.97f,.0f,.96f,.12f,1.06f,c);
 brick(.10f,.74f,.62f,1.00f,.36f,.18f,c);brick(.52f,.62f,.62f,.46f,.34f,.15f,c);brick(.75f,.46f,.06f,.13f,.40f,1.02f,c);
}

// --- Glasses: slim browlines, a gold wire round each lens and a black bar over the top of it -------------
// A tube through c, r[i] wide, squared off a little. Closed runs back into its start.
void frameTube(const Poly&c,const vector<float>&r,V front,bool closed,int mat){
 const int n=c.size(),m=14;auto at=[&](int i){return closed?c[(i+n)%n]:c[max(0,min(n-1,i))];};vector<Vert> a(m),b(m);part++;
 auto sq7=[](float x){return copysignf(powf(fabsf(x),.7f),x);};
 for(int i=0;i<=(closed?n:n-1);i++){V t=unit(at(i+1)-at(i-1)),side=unit(cross(t,front)),up=unit(cross(side,t));
   for(int j=0;j<m;j++){V o=side*sq7(cosf(2*PI*j/m))+up*sq7(sinf(2*PI*j/m));b[j]=project(c[i%n]+o*r[i%n],unit(o));}
   if(i)for(int j=0;j<m;j++){int k=(j+1)%m;quad(a[j],a[k],b[k],b[j],mat);}
   swap(a,b);}
 if(!closed)for(int e:{0,n-1})ball(c[e],r[e]*.98f,mat,12);
}
void mitchGlasses(const Skull&s){
 const Space&h=s.h;const float U=unitOf(h),w=s.b.w,d=s.b.d,W=.186f,H=.138f,cx=.252f,y0=s.b.eyeY-(form==TOY?.034f:.022f),out=.085f;const int N=72;
 auto on=[&](float x,float y,float o){V r=s.radius(.45f*y);return h.pos({x,y,r.z*sqrtf(max(.02f,1-sq(min(fabsf(x),.97f*r.x)/r.x)))+o});};
 for(int k:{-1,1}){
   Poly lens,bar,arm;vector<float> rb;const V front=unit(h.dir({k*.42f,0,1}));
   auto rim=[&](int i,float o,float up=0){float a=2*PI*i/N,x=copysignf(powf(fabsf(cosf(a)),.667f),cosf(a)),y=copysignf(powf(fabsf(sinf(a)),.667f),sinf(a));
     return on(k*(cx+W*x*(1+.08f*y)),y0+H*y+.016f*max(0.f,x)*max(0.f,y)+up,o);};
   for(int i=0;i<N;i++)lens.push_back(rim(i,out));frameTube(lens,vector<float>(N,.011f*U),front,true,MITCH_WIRE);
   const int a=4,b=N/2-4;                       // how high the bar ends on the sides, in steps of 5 degrees
   for(int i=a;i<=b;i++){float e=ease(min(i-a,b-i)/7.f,0,1);bar.push_back(rim(i,out+.006f,.007f*e));rb.push_back(U*.025f*mix(.50f,1.f,e)*(1+.16f*e*sat(cosf(2*PI*i/N))));}
   frameTube(bar,rb,front,false,MITCH_FRAME);
   const float hy=y0+H*.66f,hx=cx+W*1.03f,a0=asinf(min(.99f,(hx+.045f)/(w+.055f)));arm.push_back(on(k*hx,hy,out));   // round the head to the top of the ear
   for(int i=0;i<=16;i++){float u=i/16.f,t=mix(a0,PI*.5f+.10f,u);arm.push_back(h.pos({k*(w+.055f)*sinf(t),mix(hy,.075f,u),(d+.055f)*cosf(t)}));}
   frameTube(arm,vector<float>(arm.size(),.017f*U),h.j,false,MITCH_FRAME);
 }
 Poly q;for(int i=0;i<=16;i++){float u=i/8.f-1,v=1-u*u;q.push_back(on(u*(cx-W*.93f),y0+.052f+.022f*v,out+.012f*v));}frameTube(q,vector<float>(17,.015f*U),h.k,false,MITCH_WIRE);
}
void mitchGlassesBlocks(Space h){
 auto brick=[&](float x,float y,float z,float w,float t,float l,int q){box(h.at({x,y,z}),q,w,t,l);};
 for(int s:{-1,1}){
   brick(s*.275f,.140f,.630f,.41f,.050f,.07f,MITCH_FRAME);brick(s*.275f,-.120f,.620f,.38f,.028f,.04f,MITCH_WIRE);
   for(int k:{-1,1})brick(s*.275f+k*.176f,0,.620f,.028f,.24f,.04f,MITCH_WIRE);
   brick(s*.60f,.138f,.625f,.24f,.042f,.05f,MITCH_FRAME);brick(s*.715f,.138f,.26f,.04f,.042f,.73f,MITCH_FRAME);
 }
 brick(0,.075f,.625f,.17f,.030f,.04f,MITCH_WIRE);
}

// --- Quarter zip --------------------------------------------------------------------------------------
void mitchTop(Space a,const Person&P,const Build&b){
 const int knit=MITCH_KNIT,rib=MITCH_KNIT2,tee=MITCH_TEE,tape=MITCH_ZIP;float k=P.build;
 if(form==BLOCK){
   auto brick=[&](float x,float y,float z,float w,float h,float d,int c){box(a.at({x,y,z}),c,w,h,d);};
   brick(0,.206f,0,1.045f*k,1.351f,.73f,knit);brick(0,.98f,0,.438f,.36f,.399f,P.skin);brick(0,.83f,0,.60f,.12f,.72f,knit);
   brick(0,-.42f,0,1.07f*k,.16f,.76f,rib);
   for(int s:{-1,1}){brick(s*.27f,.93f,0,.12f,.24f,.66f,rib);brick(s*.185f,.90f,.33f,.20f,.22f,.12f,rib);}brick(0,.93f,-.30f,.60f,.24f,.12f,rib);
   brick(0,.80f,.372f,.17f,.16f,.02f,tee);brick(0,.90f,.28f,.17f,.10f,.14f,tee);
   brick(0,.53f,.372f,.065f,.40f,.02f,tape);brick(0,.66f,.39f,.09f,.12f,.03f,tee);return;
 }
 const bool soft=form==SOFT,toy=form==TOY;const float w=b.shoulderX,y=b.shoulderY,U=unitOf(a);
 Person under=P;under.top=Top(9);under.trim=rib;
 const Poly chest=mitchChest();
 if(form==PORTRAIT){
   band(a.pos({0,y,0}),a.pos({0,b.headY-.45f,0}),.215f*U,.205f*U,P.skin);
   Poly q=chest;q.insert(q.begin(),V{0,-.54f,0});q.push_back({0,1.12f,0});revolved(a,knit,q,44);
 }else torso(under,a,b);                            // the kit's plain top
 // The front of this build's torso, {half width, height, depth}, so the zip lies on it.
 const Poly f=soft?Poly{{.576f*k,.30f,.356f},{.576f*k,.528f,.356f},{.588f*k,.698f,.359f},{.544f*k,.816f,.339f},{.45f*k,.885f,.302f},{.354f*k,.936f,.265f},{.28f*k,.99f,.245f}}:
   toy?Poly{{.555f,.20f,.418f},{.533f,.642f,.384f},{.45f,.82f,.347f},{.35f,.94f,.301f},{.30f,1.0f,.27f}}:
chest;
 auto on=[&](float x,float y,float out){int i=1;while(i+1<(int)f.size()&&y>f[i].y)i++;V p=f[i-1],q=f[i];float u=sat((y-p.y)/(q.y-p.y)),W=mix(p.x,q.x,u),z=mix(p.z,q.z,u);
   return a.pos({x,y,z*sqrtf(max(0.f,1-sq(x/W)))+out});};
 const float low=soft||toy?.72f:.70f,high=soft?.96f:toy?.975f:1.10f,foot=low-.36f,wide=.115f;
 const int n=10,rows=12;vector<Vert> prev(n+1),cur(n+1);part++;
 for(int r=0;r<=rows;r++){float yy=mix(low,high,float(r)/rows),hw=.012f+wide*r/rows;        // the tee showing in the opening
   for(int j=0;j<=n;j++)cur[j]=project(on(mix(-hw,hw,float(j)/n),yy,.012f),unit(a.dir({0,.35f*r/rows,1})));
   if(r)for(int j=0;j<n;j++)quad(prev[j],cur[j],cur[j+1],prev[j+1],tee);swap(cur,prev);}
 Poly zip;for(int i=0;i<=10;i++)zip.push_back(on(0,mix(foot,low,i/10.f),.006f));sweep(zip,.024f*U,tape,10);
 for(int s:{-1,1}){Poly e,g;for(int i=0;i<=10;i++){float u=i/10.f;e.push_back(on(s*(.012f+wide*u),mix(low,high,u),.016f));}sweep(e,.020f*U,tape,10);
   for(int i=0;i<=10;i++)g.push_back(on(s*.055f,mix(foot-.02f,low,i/10.f),.002f));sweep(g,.010f*U,rib,8);}
 const float cx=soft?.355f:toy?.375f:.285f,cz=soft?.315f:toy?.335f:.255f,cy=soft||toy?.935f:1.02f,gap=soft||toy?.46f:.50f;
 for(int r=0;r<(soft?4:3);r++){Poly q;for(int i=0;i<=28;i++){float th=mix(gap,2*PI-gap,i/28.f);q.push_back(a.pos({(cx-.002f*r)*sinf(th),cy+(soft||toy?.052f:.046f)*r,(cz-.002f*r)*cosf(th)}));}sweep(q,(soft||toy?.042f:.040f)*U,rib,12);}
 V t=on(0,low-.02f,.035f);ball(t,.030f*U,tee,12);rod(t,on(0,low-.12f,.040f),.019f*U,tee,10);
 if(soft)disk(a.at({0,-.50f,0}),rib,.50f*k+.03f,.375f,.14f,.05f);else if(toy)disk(a.at({0,-.46f,0}),rib,.565f,.485f,.15f,.05f);else disk(a.at({0,-.48f,0}),rib,.645f,.455f,.15f,.05f);
}

// --- Body ---------------------------------------------------------------------------------------------
// A hand with the first finger out. p is the wrist, dir where it points.
void mitchPointing(V p,V dir){
 V f=unit(dir),n0=fabsf(f.y)>.96f?V{0,0,1}:V{0,1,0},side=unit(cross(n0,f)),up=unit(cross(f,side));Space a={p,side,up,f};const int skin=MITCH_SKIN;
 if(form==BLOCK){box(a.at({0,0,.09f}),skin,.32f,.26f,.28f);box(a.at({.09f,.05f,.33f}),skin,.11f,.11f,.34f);return;}
 const float k=1.24f;
 oval(a.at({0,0,.085f*k}),skin,.112f*k,.088f*k,.130f*k,18);
 rod(a.pos({.055f*k,.018f*k,.12f*k}),a.pos({.055f*k,.018f*k,.36f*k}),.036f*k,skin,12);
 for(int j=0;j<3;j++)ball(a.pos({(.005f-.052f*j)*k,-.010f*k,.195f*k}),.042f*k,skin,12);
 rod(a.pos({.095f*k,-.02f*k,.06f*k}),a.pos({.045f*k,-.065f*k,.17f*k}),.036f*k,skin,12);
}
Space mitch(const MitchPose&pose){
 MitchPose q=pose;q.brow+=form==TOY?1.7f:form==BLOCK?1.2f:.6f;        // keeps his brows clear of the glasses
 Smooth skin;
 const Person P=mitchPerson();const Build b=mitchBuild();Space top=torsoOf(q);const bool adult=form==PORTRAIT;const int soft=adult?SOFT:form;
 {As f(soft);legs(P,q,top);}
 if(!q.seated){
   if(form==BLOCK)box(top.at({0,-.50f,0}),P.pants,.86f*P.build,.28f,.60f);
   else oval(top.at({0,-.50f,0}),P.pants,adult?.53f:.46f*P.build,.20f,adult?.36f:.31f,26);
 }
 mitchTop(top,P,b);
 Space h=turnY(top.at({0,b.headY,.079f}),q.turn).at({},q.nod-.77f*q.lean,-q.tilt);h.j=h.j*.97f;if(adult)h=scaled(h,HEAD);
 As f(soft);
 if(form==BLOCK){blockHead(P,q,h);mitchHairBlocks(h);mitchGlassesBlocks(h);}
 else{Skull s(h,b);revolved(h,P.skin,s.profile,44);face(P,q,s);mitchHair(s);mitchGlasses(s);
   if(q.gasp>.05f){float g=q.gasp;oval(s.on(0,b.mouthY-.02f,.018f,0).at({},.18f),LIPS,.092f*(.6f+.4f*g),.118f*g,.056f,22);oval(s.on(0,b.mouthY-.02f,.034f,0).at({},.18f),IRIS,.068f*(.6f+.4f*g),.092f*g,.052f,22);}}
 for(int s:{0,1}){
   int k=s?1:-1;V shoulder=top.pos({k*b.shoulderX,b.shoulderY,.012f}),w=q.root.pos(q.hand[s]);
   V elbow=joint(shoulder,w,q.root.dir({k*.41f,-1,-.34f}),.746f,.746f);elbow.y=max(elbow.y,q.root.o.y+q.elbowFloor);
   if(adult)mitchSleeve(shoulder,elbow,w,P);else sleeve(shoulder,elbow,w,P);
   if(q.finger[s]>.5f)mitchPointing(w,q.root.dir(q.aim[s]));else{V f=unit(q.aim[s]);float up=ease(f.y,.35f,.80f);palm(w,q.root.dir(f),q.root.dir(V{0,1-up,up}),P.skin,q.open[s]);}   // a raised hand shows its palm
 }
 return h;
}

// --- Acting -------------------------------------------------------------------------------------------
void standing(MitchPose&p){atSides(p);p.smile=.65f;if(form==PORTRAIT)for(int s:{0,1}){p.hand[s].x=(s?1:-1)*.84f;p.hand[s].y+=mitchBuild().shoulderY-buildOf({}).shoulderY;}}
// Breath, a small nod on the longer words, and blinks at the ends of phrases. Call it after the other poses.
void alive(MitchPose&p,float amount=1){p.bob+=idle()+.030f*amount*ch[BEAT];p.nod+=.045f*amount*ch[BEAT];p.lids*=ch[BLINK];}
float mitchChin(){Build b=mitchBuild();return STAND+b.headY+b.bot;}                // height of his chin when standing
// Moves one hand. x is measured from the middle, up from the chin, so it fits every build.
void mitchHand(MitchPose&p,int s,float q,V at,V aim,float open=0){
 at.y+=mitchChin();p.hand[s]=blend(p.hand[s],at,q);p.aim[s]=blend(p.aim[s],aim,q);p.open[s]=mix(p.open[s],open,q);
}
void wave(MitchPose&p,float q,int s=1){
 float k=s?1:-1,w=sinf(13*timeS);mitchHand(p,s,q,{k*(1.06f+.04f*w),.12f,.48f},{k*(.20f+.26f*w),1,.12f},1);
 p.tilt+=k*.06f*q;p.smile=mix(p.smile,.95f,q);p.brow=mix(p.brow,.5f,q);
}
// Points at a place in the world with the hand on that side, and looks at it.
void pointAt(MitchPose&p,float q,V target){
 V t=toRoot(p.root,target);int s=t.x>0;float k=s?1:-1;Build b=mitchBuild();V from={k*b.shoulderX,b.shoulderY+STAND,0},u=unit(t-from);
 V hand=from+u*1.34f;if(hand.z<.25f)hand.z=.25f;
 p.hand[s]=blend(p.hand[s],hand,q);p.aim[s]=blend(p.aim[s],unit(t-hand),q);p.finger[s]=q>.35f;
 p.turn+=q*max(-.42f,min(.42f,.5f*atan2f(t.x,max(.3f,t.z))));p.gazeX=mix(p.gazeX,max(-1.f,min(1.f,u.x*1.4f)),q);p.gazeY=mix(p.gazeY,max(-1.f,min(1.f,u.y*1.2f)),q);
}
void shrug(MitchPose&p,float q){
 for(int s:{0,1}){float k=s?1:-1;mitchHand(p,s,q,{k*.98f,-.42f,.62f},{k*.85f,.30f,.45f},1);}
 p.tilt+=.14f*q;p.bob+=.05f*q;p.brow=mix(p.brow,1.1f,q);p.smile=mix(p.smile,.10f,q);
}
void surprised(MitchPose&p,float q){
 for(int s:{0,1}){float k=s?1:-1;mitchHand(p,s,q,{k*.84f,-.02f,.62f},{-k*.15f,1,.12f},1);}
 p.lean-=.07f*q;p.bob+=.06f*q;p.brow=mix(p.brow,1.8f,q);p.gasp=q;p.mouth=mix(p.mouth,form==BLOCK?1.f:0.f,q);p.smile=mix(p.smile,.0f,q);
}
void thinking(MitchPose&p,float q){
 mitchHand(p,1,q,{.17f,-.10f,.74f},{-.50f,.75f,-.10f});mitchHand(p,0,q,form==PORTRAIT?V{.06f,-.74f,.80f}:V{.10f,-.72f,.62f},{1,.05f,.12f});
 p.tilt+=.10f*q;p.turn+=.10f*q;p.gazeX=mix(p.gazeX,-.6f,q);p.gazeY=mix(p.gazeY,.9f,q);p.brow=mix(p.brow,.8f,q);p.smile=mix(p.smile,.18f,q);
}
