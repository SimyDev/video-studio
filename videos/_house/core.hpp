// Core: math, camera projection, software rasterizer and modelling primitives.
// Right-handed world, +Y up, +Z toward the lens. One unit is roughly 25 cm.
// Tabletop height is y=0 and the ground is y=GROUND in every shipped set and rig.
#pragma once
#include <cmath>
#include <algorithm>
#include <vector>
#include <array>
#include <cstdint>
#include <initializer_list>
using namespace std;
constexpr float PI=3.141592654f;
#include "film.gen.hpp"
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
float unitOf(const Space&a){return sqrtf(dot(a.i,a.i));}                          // scale of a Space
Space scaled(Space a,float s){return {a.o,a.i*s,a.j*s,a.k*s};}
int W,H,look,form,part,shot;
float timeS,scalePx,focal,filmX,filmY,unitPx;   // unitPx: pixels per 1/720 of the short side
constexpr float GROUND=-2.104f;
float ch[CHCOUNT+1];
Space view;
Space model;bool placed=false;             // set by Inside
struct Vert {V p,n;float u,v;};
struct Pixel {float z;V n;float u,v;int mat,id;};
vector<Pixel> pix;
bool shadowPass=false,farPass=false;
// While one of these is alive, everything drawn lands in its Space at its scale, whole people included:
//   {Inside g(scaled(shelf,.4f)); chair({}); cup({{1,0,0}},1);}
// rod, ball, band, sweep, arc and link take world points and radii, so in a scaled Space they need this or unitOf().
struct Inside{
 Space before=model;bool was=placed;
 Inside(Space a){model=placed?Space{model.pos(a.o),model.dir(a.i),model.dir(a.j),model.dir(a.k)}:a;placed=true;}
 ~Inside(){model=before;placed=was;}
};
bool is(std::initializer_list<int> looks){for(int l:looks)if(l==look)return true;return false;}
// Motion curves. ease is a smoothstep from a to b. pulse rises and falls once between a and b.
float ease(float t,float a,float b){float u=sat((t-a)/(b-a));return u*u*(3-2*u);}
float pulse(float a,float b){return timeS<a||timeS>b?0:sq(sinf(PI*(timeS-a)/(b-a)));}
V cross(V a,V b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
Vert project(V p,V n,float u=0,float v=0){
 if(placed){p=model.pos(p);n=model.dir(n);}
 V q=view.pos(p);float s=shadowPass?scalePx:scalePx*focal/(focal-q.z);
 return {{filmX+s*q.x,filmY-s*q.y,q.z},view.dir(n),u,v};
}
void tri(Vert a,Vert b,Vert c,int mat){
 // Triangles that reach the lens are dropped rather than clipped. Keep geometry out of the camera.
 if(!shadowPass && max({a.p.z,b.p.z,c.p.z})>=focal-.47f)return;
 float x=a.p.x,y=a.p.y,dx=b.p.x-x,dy=b.p.y-y,ex=c.p.x-x,ey=c.p.y-y;
 float det=dx*ey-dy*ex;
 if(fabsf(det)<.0001f)return;
 float fb=ey/det,fc=-dy/det,gb=-ex/det,gc=dx/det;
 int xmin=max(0,int(floorf(min({x,b.p.x,c.p.x})))),xmax=min(W,int(ceilf(max({x,b.p.x,c.p.x}))));
 int ymin=max(0,int(floorf(min({y,b.p.y,c.p.y})))),ymax=min(H,int(ceilf(max({y,b.p.y,c.p.y}))));
 if(xmin>=xmax||ymin>=ymax)return;
 if(look==RIVIERA && !shadowPass && mat!=PAGE && mat!=DECAL && mat!=SCREEN && mat!=LENS && mat!=IRIS && mat!=LIPS){
    // Faceted look: pull vertex normals toward the face normal.
    V fn=unit(a.n+b.n+c.n);
    float f=(mat==SKINA||mat==SKINB||mat==SKINC)?.71f:.93f;
    a.n=blend(a.n,fn,f);b.n=blend(b.n,fn,f);c.n=blend(c.n,fn,f);
 }
 // Perspective-correct weights keep long walls, floors and screens from swimming.
 const bool persp=!shadowPass;
 float ra=1,rb=1,rc=1;
 if(persp){ra=1.f/(focal-a.p.z);rb=1.f/(focal-b.p.z);rc=1.f/(focal-c.p.z);}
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
     float z,p=u,q=v;
     if(persp){float d=1.f/(ra+u*(rb-ra)+v*(rc-ra));z=focal-d;p=u*rb*d;q=v*rc*d;}
     else z=a.p.z+u*(b.p.z-a.p.z)+v*(c.p.z-a.p.z);
     auto &o=pix[j*W+i];if(z<=o.z)continue;
     o={z,a.n+dn*p+en*q,a.u+p*(b.u-a.u)+q*(c.u-a.u),a.v+p*(b.v-a.v)+q*(c.v-a.v),mat,part};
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
 r=min(r,.49f*min(w,h));edge=min({edge,.95f*r,.49f*d});   // a bevel wider than the corner would fold the top over itself
 Mold(rect(w,h,r),d,edge).draw(b,mat);
}
void loop(Space base,int mat,float w,float h,float r,float iw,float ih,float ir,float offset,float d,float edge){
 Mold outer(rect(w,h,r,10),d,edge,false),inner(rect(iw,ih,ir,10),d,edge,false);
 auto p=outer.draw(base,mat,5),q=inner.draw(base.at({0,offset,0}),mat,4,true);
 for(int i=0,m=p.size();i<m;i++){int k=(i+1)%m;quad(p[i],p[k],q[k],q[i],mat);}
}
// Secondary transforms and gently rounded surfaces of revolution.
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
 sweep(points,r*unitOf(h),m);
}
// A textured rectangle facing a.k. uv picks a region of the art.py atlas, v running down.
// PAGE takes light and shadow like paper. SCREEN glows like a device display.
void panel(Space a,float w,float h,int mat=PAGE,float u0=0,float v0=0,float u1=1,float v1=1){
 part++;V x=a.i*(w*.5f),y=a.j*(h*.5f);
 quad(project(a.o-x-y,a.k,u0,v1),project(a.o+x-y,a.k,u1,v1),project(a.o+x+y,a.k,u1,v0),project(a.o-x+y,a.k,u0,v0),mat);
}
