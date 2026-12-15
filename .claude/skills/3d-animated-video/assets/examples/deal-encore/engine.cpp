// Rasterizer and camera for the café films. Right-handed coordinates, +Z toward lens.
#include <cmath>
#include <algorithm>
#include <vector>
#include <array>
#include <cstdint>
using namespace std;
constexpr float PI=3.141592654f;
float sat(float a){return max(0.f,min(1.f,a));}
float sq(float x){return x*x;}
float bell(float x){return expf(-x*x);}
float mix(float x,float y,float f){return x+f*(y-x);}
struct V {
 float x=0,y=0,z=0;
 V operator+(V a)const{return {x+a.x,y+a.y,z+a.z};}
 V operator-(V a)const{return {x-a.x,y-a.y,z-a.z};}
 V operator*(float f)const{return {x*f,y*f,z*f};}
};
float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
V unit(V a){return a*(1.f/sqrtf(max(.0000001f,dot(a,a))));}
V blend(V a,V b,float f){return a+(b-a)*f;}
V rgb(int n){return {float(n>>16&255),float(n>>8&255),float(n&255)};}
V white={255,255,255};
V rx(V v,float a){return {v.x,v.y*cosf(a)-v.z*sinf(a),v.z*cosf(a)+v.y*sinf(a)};}
V ry(V v,float a){return {v.x*cosf(a)+v.z*sinf(a),v.y,v.z*cosf(a)-v.x*sinf(a)};}
V rz(V v,float a){return {v.x*cosf(a)-v.y*sinf(a),v.y*cosf(a)+v.x*sinf(a),v.z};}
struct Space{
 V o={},i={1,0,0},j={0,1,0},k={0,0,1};
 V dir(V a)const{return i*a.x+j*a.y+k*a.z;}
 V pos(V a)const{return o+dir(a);}
 Space at(V a,float tilt=0,float roll=0)const{
   auto turn=[&](V p){return dir(rz(rx(p,tilt),roll));};
   return {pos(a),turn({1,0,0}),turn({0,1,0}),turn({0,0,1})};
 }
};
int W,H,style,part;
float timeS,scalePx,focal,filmY;
Space view;
struct Vert {V p,n;float u,v;};
struct Pixel {float z;V n;float u,v;int mat,id;};
vector<Pixel> pix;
enum Mat {
  HAIR,HAIR2,SKINA,SKINB,LIPS,IRIS,LIGHT,COAT,COAT2,SHIRT,APRON,PANTS,SHOES,
  GOLD,LENS,TRIM,BLACK,ACCENT,TABLE,BORDER,STOOL,SEAT,SAUCER,COFFEE,POT,LEAF,LEAF2,
  BASE,FLOOR,BOARD,PAGE,METAL,PEN,GLASS,BLUSH,FRECKLE,SHADE,THREAD, WALL,ARCH,RAIL,SKY,SKY2,SIGN,CLOUD,BULB,WOOD,STRIPE,WINE,JEWEL,MCOUNT
};
bool shadowPass=false, farPass=false;
Vert project(V p,V n,float u=0,float v=0){
 V q=view.pos(p);float s=shadowPass?scalePx:scalePx*focal/(focal-q.z);
 return {{W*.5f+s*q.x,filmY-s*q.y,q.z},view.dir(n),u,v};
}
V cross(V a,V b);
float unitDepth;
void tri(Vert a,Vert b,Vert c,int mat){
 if(farPass && max({a.p.z,b.p.z,c.p.z})>=focal-.47f)return;
 float x=a.p.x,y=a.p.y,dx=b.p.x-x,dy=b.p.y-y,ex=c.p.x-x,ey=c.p.y-y;
 float det=dx*ey-dy*ex;
 if(fabsf(det)<.0001f)return;
 float fb=ey/det,fc=-dy/det,gb=-ex/det,gc=dx/det;
 int xmin=max(0,int(floorf(min({x,b.p.x,c.p.x})))),xmax=min(W,int(ceilf(max({x,b.p.x,c.p.x}))));
 int ymin=max(0,int(floorf(min({y,b.p.y,c.p.y})))),ymax=min(H,int(ceilf(max({y,b.p.y,c.p.y}))));
 if(xmin>=xmax||ymin>=ymax)return;
 if(style==0 && !shadowPass && mat!=PAGE && mat!=LENS && mat!=IRIS && mat!=LIPS){
    V e=cross(b.n-a.n,c.n-a.n),fn=unit(a.n+b.n+c.n);
    float f=(mat==SKINA||mat==SKINB)?.71f:.93f;
    a.n=blend(a.n,fn,f);b.n=blend(b.n,fn,f);c.n=blend(c.n,fn,f);
 }
 V dn=b.n-a.n,en=c.n-a.n;
 for(int j=ymin;j<ymax;j++){
   float yy=j+.5f;
   int l=xmin,r=xmax;
   if(r-l>18){
     bool m=(y>yy)!=(b.p.y>yy),n=(y>yy)!=(c.p.y>yy);
     if(!m&&!n)continue;
     float h=m?x+dx*(yy-y)/dy:x+ex*(yy-y)/ey;
     float k=m&&n?x+ex*(yy-y)/ey:b.p.x+(c.p.x-b.p.x)*(yy-b.p.y)/(c.p.y-b.p.y);
     l=max(l,int(floorf(min(h,k))));r=min(r,int(ceilf(max(h,k))));
   }
   float u=fb*(l+.5f-x)+gb*(yy-y),v=fc*(l+.5f-x)+gc*(yy-y);
   for(int i=l;i<r;i++,u+=fb,v+=fc){
     if(u<-.00003f||v<-.00003f||u+v>1.00003f)continue;
     float z=a.p.z+u*(b.p.z-a.p.z)+v*(c.p.z-a.p.z);
     auto &o=pix[j*W+i];if(z<=o.z)continue;
     o={z,a.n+dn*u+en*v,a.u+u*(b.u-a.u)+v*(c.u-a.u),a.v+u*(b.v-a.v)+v*(c.v-a.v),mat,part};
   }
 }
}
void quad(Vert a,Vert b,Vert c,Vert d,int mat){tri(a,b,c,mat);tri(a,c,d,mat);}
using Poly=vector<V>;
float turn(V a,V b,V c){return (b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);}
Poly smooth(Poly p,float radius,int count=4){
 Poly q;
 for(int i=0,n=p.size();i<n;i++){
   V b=p[i],u=p[(i+n-1)%n]-b,v=p[(i+1)%n]-b;
   V a=b+u*min(.475f,radius/sqrtf(dot(u,u))),c=b+v*min(.475f,radius/sqrtf(dot(v,v)));
   for(int j=0;j<=count;j++){
     float t=float(j)/count;q.push_back(a*sq(1-t)+b*(2*t*(1-t))+c*(t*t));
   }
 }
 return q;
}
Poly rect(float w,float h,float r,int n=6){
 Poly q;
 for(int k=0;k<4;k++)for(int j=0;j<=n;j++){
   float a=(k+j/float(n))*PI*.5f;
   q.push_back({(k==0||k==3?1:-1)*(w*.5f-r)+r*cosf(a),(k<2?1:-1)*(h*.5f-r)+r*sinf(a)});
 }
 return q;
}
using Face=array<int,3>;
vector<Face> faces(const Poly &p){
 vector<int> a;vector<Face> f;
 for(int i=0;i<(int)p.size();i++)a.push_back(i);
 while(a.size()>2){
   bool ok=false;int n=a.size();
   for(int j=0;j<n;j++){
    int x=a[(j+n-1)%n],y=a[j],z=a[(j+1)%n];
    if(turn(p[x],p[y],p[z])<=0)continue;
    bool free=true;
    for(int i:a)if(i!=x&&i!=y&&i!=z&&turn(p[x],p[y],p[i])>0&&turn(p[y],p[z],p[i])>0&&turn(p[z],p[x],p[i])>0){free=false;break;}
    if(free){f.push_back({x,y,z});a.erase(a.begin()+j);ok=true;break;}
   }
   if(!ok)break;
 }
 return f;
}
struct Mold {
 Poly p,n; vector<Face> top;
 float depth,bevel;
 Mold(Poly pts,float d,float r,bool cap=true):p(pts),depth(d),bevel(r){
   int m=p.size();float signedA=0;
   for(int j=0;j<m;j++)signedA+=turn({},p[j],p[(j+1)%m]);
   if(signedA<0)reverse(p.begin(),p.end());
   Poly inner;
   for(int i=0;i<m;i++){
     V t=unit(unit(p[i]-p[(i+m-1)%m])+unit(p[(i+1)%m]-p[i]));
     n.push_back({t.y,-t.x,0});inner.push_back(p[i]-n.back()*r);
   }
   if(cap)top=faces(inner);
 }
 vector<Vert> draw(const Space &b,int mat,int segments=3,bool hole=false)const{
    part++;int m=p.size();vector<Vert> ring(m),prev(m);
    for(int h:{-1,1})for(int j=0;j<=segments;j++){
      float a=h<0?(-PI*.5f+j*PI*.5f/segments):j*PI*.5f/segments;
      float co=cosf(a),si=sinf(a);
      for(int i=0;i<m;i++){
        V l=n[i]*(hole?-1:1);
        V q=p[i]-l*(bevel*(1-co));q.z=h*(depth*.5f-bevel)+si*bevel;
        V normal=l*co+V{0,0,si};
        ring[i]=project(b.pos(q),b.dir(normal),q.x,q.y);
      }
      if(j||h>0)for(int i=0;i<m;i++){int k=(i+1)%m;quad(prev[i],prev[k],ring[k],ring[i],mat);}
      else for(auto f:top)tri(ring[f[0]],ring[f[1]],ring[f[2]],mat);
      swap(ring,prev);
    }
    for(auto f:top)tri(prev[f[0]],prev[f[1]],prev[f[2]],mat);
    return prev;
 }
};
void block(Space b,int mat,float w,float h,float d,float r,float edge){
 Mold(rect(w,h,r),d,edge).draw(b,mat);
}
void loop(Space base,int mat,float w,float h,float r,float iw,float ih,float ir,float offset,float d,float edge){
 Mold outer(rect(w,h,r,10),d,edge,false),inner(rect(iw,ih,ir,10),d,edge,false);
 auto p=outer.draw(base,mat,5),q=inner.draw(base.at({0,offset,0}),mat,4,true);
 for(int i=0,m=p.size();i<m;i++){int k=(i+1)%m;quad(p[i],p[k],q[k],q[i],mat);}
}
// Secondary transforms and gently rounded surfaces of revolution.
V cross(V a,V b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
float ease(float t,float a,float b){float u=sat((t-a)/(b-a));return u*u*(3-2*u);}
float pulse(float a,float b){return timeS<a||timeS>b?0:sq(sinf(PI*(timeS-a)/(b-a)));}
Space turnY(Space a,float phi){
 return {a.o,a.dir(ry({1,0,0},phi)),a.j,a.dir(ry({0,0,1},phi))};
}
Space axis(V p,V dir){
 V y=unit(dir),x=unit(cross(y,fabsf(y.z)<.92f?V{0,0,1}:V{0,1,0}));return {p,x,y,cross(x,y)};
}
void revolved(Space a,int m,const Poly &q,int n=28){
 // Profile entries are (radius x, height, radius z), from bottom to top.
 part++;vector<Vert> cur(n),last(n);
 for(int k=0;k<q.size();k++){
   const V &b=q[k];V seg=q[min((int)q.size()-1,k+1)]-q[max(k-1,0)];
   for(int h=0;h<n;h++){
    float f=2*PI*h/n,c=cosf(f),s=sinf(f);
    V r={b.x*c,b.y,b.z*s};
    V normal=unit(cross({seg.x*c,seg.y,seg.z*s},{-max(.00001f,b.x)*s,0,max(.00001f,b.z)*c}));
    cur[h]=project(a.pos(r),a.dir(normal),f,b.y);
   }
   if(k)for(int i=0;i<n;i++){int j=(i+1)%n;quad(last[i],last[j],cur[j],cur[i],m);}
   swap(cur,last);
 }
}
void oval(Space a,int m,float x,float y,float z,int n=20){
 part++;vector<Vert> cur(n),last(n);int steps=n*2/3;
 for(int i=0;i<=steps;i++){
   float theta=PI*(float(i)/steps-.5f),cs=cosf(theta),sn=sinf(theta);
   for(int j=0;j<n;j++){
    float f=2*PI*j/n; V r={cs*cosf(f),sn,cs*sinf(f)};
    cur[j]=project(a.pos({r.x*x,r.y*y,r.z*z}),a.dir(unit({r.x/x,r.y/y,r.z/z})),f,theta);
   }
   if(i)for(int j=0;j<n;j++){int k=(j+1)%n;quad(last[j],last[k],cur[k],cur[j],m);}
   swap(last,cur);
 }
}
void ball(V p,float r,int m,int sides=12){oval({p},m,r,r,r,sides);}
void band(V p,V q,float r,float r2,int mat,int sides=18){
 float len=sqrtf(dot(q-p,q-p));
 revolved(axis(p,q-p),mat,{{0,0,0},{r,0,r},{r,.003f,r},{r2,len-.003f,r2},{r2,len,r2},{0,len,0}},sides);
}
void rod(V p,V q,float r,int m,int sides=12){
 band(p,q,r,r,m,sides);ball(p,r,m,sides);ball(q,r,m,sides);
}
void sweep(const Poly& p,float r,int m,int seg=10){
 part++;vector<Vert> ring(seg),last(seg);V basis={0,0,1};
 for(int h=0;h<p.size();h++){
   V tangent=unit(p[min((int)p.size()-1,h+1)]-p[max(0,h-1)]);
   if(fabsf(dot(tangent,basis))>.98f)basis={1,0,0};
   V u=unit(cross(tangent,basis)); basis=cross(u,tangent);
   for(int i=0;i<seg;i++){
     float a=2*PI*i/seg;V l=u*cosf(a)+basis*sinf(a);
     ring[i]=project(p[h]+l*r,l);
   }
   if(h)for(int i=0;i<seg;i++){int k=(i+1)%seg;quad(last[i],last[k],ring[k],ring[i],m);}
   swap(last,ring);
 }
}
void arc(V p,V q,V r,float thick,int m){
 Poly ps;
 for(int i=0;i<=10;i++){float a=i/10.f;ps.push_back(p*sq(1-a)+q*(2*a*(1-a))+r*sq(a));}
 sweep(ps,thick,m,9);ball(p,thick,m,10);ball(r,thick,m,10);
}
void disk(Space a,int m,float x,float z,float h,float b=.02f,int n=44){
 // b is the edge radius.
 b=min(b,.47f*h);
 Poly profile={{0,-h/2,0},{x-b,-h/2,z-b}};
 for(int s:{-1,1})for(int i=0;i<=4;i++){
   float angle=PI*.5f*(s==-1?i/4.f-1:i/4.f);float t=b*(1-cosf(angle));
   profile.push_back({x-t,s*(h*.5f-b)+b*sinf(angle),z-t});
 }
 profile.push_back({0,h*.5f,0});revolved(a,m,profile,n);
}
void box(Space a,int m,float X,float Y,float Z){
 part++;
 for(int s:{-1,1})for(int i=0;i<3;i++){
   V u[3]={a.i,a.j,a.k};float r[3]={X*.5f,Y*.5f,Z*.5f};
   int p=(i+1)%3,q=(i+2)%3;V n=u[i]*s,o=a.o+n*r[i],dx=u[p]*r[p],dy=u[q]*r[q];
   quad(project(o-dx-dy,n,-r[p],-r[q]),project(o+dx-dy,n,r[p],-r[q]),project(o+dx+dy,n,r[p],r[q]),project(o-dx+dy,n,-r[p],r[q]),m);
 }
}
void link(V p,V q,float x,float z,int m){
 box(axis((p+q)*.5f,q-p),m,x,sqrtf(dot(q-p,q-p))+.027f,z);
}
void ring(Space h,float x,float y,float r,int m,int steps=28){
 Poly points;
 for(int i=0;i<=steps;i++){float f=2*PI*i/steps;points.push_back(h.pos({x*cosf(f),y*sinf(f),0}));}
 sweep(points,r,m);
}
void cup(Space a,float s){
 if(style==1){
  box(a.at({0,.192f,0}),SHIRT,.44f,.365f,.44f);box(a.at({0,.38f,0}),COFFEE,.38f,.014f,.38f);
  box(a.at({s*.34f,.21f,0}),ACCENT,.066f,.18f,.069f);
  for(int j:{-1,1})box(a.at({s*.268f,.21f+j*.086f,0}),ACCENT,.193f,.061f,.071f);
  for(int j:{-1,1})box(a.at({j*.051f,.218f,.223f}),WINE,.054f,.061f,.013f);
  return;
 }
 disk(a.at({0,.028f,0}),SAUCER,.34f,.34f,.046f,.016f);
 disk(a.at({0,.061f,0}),GOLD,.214f,.214f,.02f);
 revolved(a,SHIRT,{{.12f,.059f,.12f},{.15f,.08f,.15f},{.209f,.136f,.209f},{.238f,.214f,.238f},
    {.244f,.336f,.244f},{.24f,.35f,.24f},{.217f,.35f,.217f},{.204f,.308f,.204f}},34);
 disk(a.at({0,.317f,0}),COFFEE,.221f,.221f,.02f);
 // Milk rosette on the coffee.
 for(int i=0;i<3;i++)for(int j:{-1,1})
   oval(turnY(a.at({j*(.055f-.006f*i),.328f,-.056f+.051f*i}),j*.55f),SAUCER,.061f-.006f*i,.004f,.022f,14);
 Poly u;
 for(int i=0;i<=18;i++){float a0=PI*i/18;u.push_back(a.pos({s*(.20f+.137f*sinf(a0)),.227f+.09f*cosf(a0),0}));}
 sweep(u,.029f,SHIRT,11);
}
void cameraProp(Space a){
 if(style==1){
  box(a.at({0,.26f,0}),BLACK,.86f,.51f,.39f);box(a.at({0,.526f,0}),COAT2,.82f,.09f,.36f);
  box(a.at({-.27f,.61f,0}),WINE,.12f,.09f,.11f);box(a.at({.02f,.291f,.227f}),TRIM,.45f,.44f,.18f);
  box(a.at({.02f,.291f,.361f}),PEN,.387f,.387f,.12f);
  box(a.at({.02f,.291f,.446f}),LENS,.26f,.26f,.06f);box(a.at({-.034f,.341f,.485f}),LIGHT,.073f,.073f,.018f);return;
 }
 block(a.at({0,.26f,0}),BLACK,.798f,.493f,.362f,.075f,.041f);
 block(a.at({0,.475f,0}),METAL,.81f,.092f,.36f,.038f,.025f);
 block(a.at({-.284f,.259f,.15f}),HAIR,.203f,.455f,.175f,.056f,.05f);
 block(a.at({.04f,.525f,0}),BLACK,.282f,.171f,.278f,.05f,.025f);
 disk(a.at({-.24f,.537f,.012f}),PEN,.076f,.076f,.051f,.007f);
 block(a.at({.27f,.41f,.188f}),LIGHT,.099f,.043f,.019f,.008f,.004f);
 for(int i=0;i<=5;i++){
  float rr=i==0?.205f:(i==5?.173f:.192f);
  disk(a.at({.035f,.245f,.207f+i*.052f},PI/2),i==1?ACCENT:i==4?METAL:BLACK,rr,rr,.061f,.01f);
 }
 disk(a.at({.035f,.245f,.51f},PI/2),LENS,.145f,.145f,.037f);
 disk(a.at({.035f,.245f,.533f},PI/2),IRIS,.104f,.104f,.015f);
 oval(a.at({.073f,.301f,.546f}),LIGHT,.021f,.021f,.01f);
}
void plant(Space a){
 disk(a.at({0,.067f,0}),GOLD,.40f,.40f,.12f);
 revolved(a,POT,{{0,.08f,0},{.364f,.085f,.364f},{.397f,.12f,.397f},{.49f,.89f,.49f},{.465f,.948f,.465f},{.42f,.956f,.42f}});
 disk(a.at({0,.93f,0}),COFFEE,.43f,.43f,.033f);
 for(int i=0;i<12;i++){
   float aa=2.4f*i;Space stem=turnY(a,aa);
   float h=1.92f+.47f*sinf(i*2.63f),r=.60f+.27f*cosf(i*2.63f);
   V p=stem.pos({0,.91f,0}),b=stem.pos({r,h,0});
   band(p,b,.021f,.014f,LEAF,8);
   oval(stem.at({r*.93f,h,0},0,-.49f-.28f*cosf(i)),i%3?LEAF:LEAF2,.177f,.463f,.087f,14);
 }
}
// A projected page texture allows the signature and type to follow the paper, including occlusion.
uint8_t* label;
const int tw=800,th=1000;
float PX=1.6f,PY=2.f;
Space quote;
V penTip;
void folio(){
  float k=ease(timeS,4.32f,5.85f);
  float x=mix(-.193f,.328f,k);
  float angle=mix(.092f,.11f,k);
  Space b={{x,.058f,.031f}};
  b=turnY(b,angle).at({},-PI/2);quote=b;
  block(b,BOARD,1.758f,2.19f,.102f,.072f,.027f);
  block(b.at({0,0,.072f}),PAGE,PX,PY,.044f,.023f,.007f);
  block(b.at({0,1.009f,.108f}),METAL,.585f,.166f,.045f,.037f,.016f);
  block(b.at({0,1.045f,.138f}),GLASS,.398f,.042f,.027f,.018f,.009f);
  if(timeS<11.65f){
    Space p=turnY({{1.545f,.058f,.113f}},-.105f);
    V p0=p.pos({0,0,.581f}),p1=p.pos({0,0,-.573f});
    band(p0,p1,.053f,.053f,PEN);
    band(p0,p.pos({0,0,.7f}),.054f,.004f,GOLD);
    band(p1,p.pos({0,0,-.457f}),.056f,.056f,GOLD);
  }
}
float talking(bool owner){
 float t=timeS;
 float open=owner?pulse(9.77,10.27)+pulse(10.25,10.98):
   (pulse(1.68f,2.28f)+pulse(2.23f,2.92f)+pulse(3,3.69f)+pulse(4.36f,5.65f)+pulse(5.9f,6.87f)
   +pulse(7.34f,7.98f)+pulse(7.94f,8.59f)+pulse(8.48f,9.19f));
 return (.42f+.58f*sq(cosf(14.6f*t)))*open;
}
#include "sets.hpp"
#include "cast.hpp"
void actor(bool owner) {
 int side=owner?1:-1, shirt=owner?APRON:COAT,skin=owner?SKINB:SKINA;
 float t=timeS;
 float speak=talking(owner);
 float listen=pulse(3.52,4.17)+.86f*pulse(10.02,10.64)+.5f*pulse(10.59,11.18);
 float lean=.078f*pulse(.034f,1.89f)+(owner?.135f:.097f)*pulse(1.18,4.85)+.13f*pulse(7.15,9.83)+.09f*pulse(9.92,11.64);
 float look=ease(t,3.71f,4.42f)-ease(t,6.43f,7.53f)+ease(t,10.82f,11.78f);
 float bodyYaw=-side*(style==1?1.065f:1.136f);
 Space a=turnY({{side*(style==1?2.53f:2.43f),0,-.55f}},bodyYaw);
 seat(a);
 Space top=a.at({0,.013f*sinf(3*t+(owner?1:0)),.036f},lean);
 wardrobe(top,owner);
 float nod=(owner?.184f*listen:.124f*pulse(10.68,11.29))+(owner?.134f:.071f)*pulse(.11f+.065f*style,1.36f);
 Space h=turnY(top.at({0,headLevel(owner),.079f}),-side*(.011f+.049f*sinf(2.13f*t)+.155f*look));
 h=h.at({},nod+.263f*look-.77f*lean+.025f*speak,side*(.021f+.047f*sinf(2*t+style*.8f)));
 head(h,owner);
 for(int arm:{-1,1}){
   int near=arm==side;
   float gesture=owner?(near?.64f*pulse(9.72,11.45):.35f*pulse(3.53,4.21)):
           (near?.378f*pulse(.091f,1.55f)+.89f*pulse(1.57,3.87)+pulse(7.14,9.28):.51f*pulse(2.06,3.94));
   float push=!owner&&near?ease(t,4.27f,5.82f)-ease(t,5.96f,6.95f):0;
   float reach=owner&&near?ease(t,10.72f,11.64f):0;
   V shoulder=top.pos({arm*shoulderSpan(owner),shoulderHeight(owner),.012f});
   V w=a.pos({arm*(.37f+.168f*gesture),.229f+.615f*gesture-.064f*reach,1.017f+.169f*gesture+.17f*push});
   if(near){w.z+=.233f;w.x+=side*.026f;}
   else w.z-=.045f;
   V mid=(w+shoulder)*.5f,axis0=unit(w-shoulder),pole=a.dir({arm*.41f,-1,-.34f});
   V elbow=mid+unit(pole-axis0*dot(axis0,pole))*sqrtf(max(.023f,sq(.746f)-.25f*dot(w-shoulder,w-shoulder)));
   elbow.y=max(elbow.y,.17f);
   sleeve(shoulder,elbow,w,shirt,owner?SHIRT:COAT2);
   V dir=a.dir({-arm*.227f,.32f*gesture-.119f,.97f});
   palm(w,dir,{0,1,0},skin,gesture);
 }
}
void signing(float px,float py){
 // Pen nib stays in page space. The knuckles and lower arm follow the moving pen.
 float t=timeS;float arrive=ease(t,11.68f,12.19f);
 float rise=ease(t,13.61f,14.33f);
 penTip=quote.pos({(px-.5f)*PX+1.35f*(1-arrive)+rise*.937f,(.5f-py)*PY+rise*.18f,
         .096f+.426f*(1-arrive)+rise*.19f});
 V v=unit({.47f,.87f,-.11f}),origin=penTip;
 auto at=[&](float s){return origin+v*s;};
 V knuckle=at(.37f),w=knuckle+V{.501f,-.058f,.19f};
 V back=w+V{1.19f,.12f,.326f};
 if(style==1){
   link(w,back,.365f,.38f,APRON);link(w,w+unit(back-w)*.145f,.4f,.399f,SHIRT);
   box(turnY({knuckle+V{.27f,-.017f,.089f}},-.25f),SKINB,.51f,.319f,.44f);
   box({knuckle+V{.022f,.042f,-.077f}},SKINB,.234f,.214f,.221f);
   box({knuckle+V{.088f,-.05f,.158f}},SKINB,.244f,.176f,.22f);
   link(origin,at(1.24f),.092f,.092f,PEN);link(at(1.16f),at(1.244f),.104f,.104f,GOLD);
   return;
 }
 band(w,back,.176f,.254f,APRON);band(w,w+unit(back-w)*.163f,.185f,.192f,SHIRT);
 if(style==2){ball(w,.195f,SKINB,22);disk({w+V{0,.18f,0}},GOLD,.088f,.088f,.05f);}
 if(style==3||style==0){band(w+unit(back-w)*.16f,w+unit(back-w)*.206f,.202f,.206f,GOLD);ball(w+V{.099f,.158f,.069f},.043f,GOLD);}

 oval(turnY({(w+knuckle)*.5f+V{.057f,-.036f,.025f}},-.24f),SKINB,.348f,.156f,.224f,22);
 for(int k=0;k<3;k++){
   V p=knuckle+V{.106f+.098f*k,-.121f,.005f+.107f*k};
   rod(w+V{-.046f,-.06f,.083f*k-.16f},p,.071f,SKINB);
   rod(p,p+V{-.079f,-.014f,.051f},.068f,SKINB);
 }
 band(origin,at(.12f),.005f,.046f,GOLD);
 band(at(.12f),at(1.22f),.044f,.049f,PEN,20);
 band(at(.158f),at(.186f),.048f,.049f,GOLD);
 band(at(1.19f),at(1.262f),.054f,.051f,GOLD);
 rod(at(.914f)+V{0,.0f,.057f},at(1.21f)+V{0,.0f,.058f},.012f,GOLD);
 arc(w+V{-.146f,.028f,-.116f},knuckle+V{-.088f,.26f,-.177f},at(.294f)-V{.043f,.002f,.059f},.077f,SKINB);
 rod(w+V{-.128f,-.046f,.06f},at(.265f)+V{.056f,.005f,.068f},.083f,SKINB,17);
}
#include "light.hpp"
void foreground(float* v){
 part=1;desk();
 if(timeS>=11.65f)signing(v[9],v[10]);
 else if(timeS>=4.18f&&timeS<7.24f){
   // The photographer slides the offer over from the left and withdraws.
   float q=ease(timeS,4.32f,5.85f),r=ease(timeS,5.85f,6.54f);
   V p={-1.286f+.521f*q-2.0f*r,.236f,.051f+.072f*r};
   V pre=p-V{3.1f,-.18f,.27f};
   if(style==1){link(pre,p,.347f,.347f,COAT);link(p-V{.133f,0,0},p,.358f,.358f,COAT2);}
   else {band(pre,p,.166f,.117f,style==0?SKINA:COAT);
   band(p-V{.137f,0,0},p,.133f,.127f,style==0?GOLD:COAT2);}
   palm(p,{1,-.075f,0},{0,1,0},SKINA,.32f);
 }else{actor(false);actor(true);}
}
#include "render.hpp"
