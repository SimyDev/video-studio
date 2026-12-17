// Passes: shadow map, blurred scenery, foreground, then shading with screen-space occlusion.
#pragma once
enum CamSlot{C_TIME,C_SHOT,C_YAW,C_PITCH,C_ROLL,C_WIDTH,C_SPAN,C_FX,C_FY,C_X,C_Y,C_Z,C_LENS,C_BLUR,C_SOLO,C_SHADOW};
const uint8_t* atlas;
vector<V> back,blurred;
int bw,bh;
// Atlas sampling with a small mip chain, so print stays calm at a distance and sharp in close-up.
struct Level{int w,h;vector<V> px;};
vector<Level> mips;
void buildMips(){
 mips.clear();Level l{TW,TH,vector<V>(TW*TH)};
 for(int i=0;i<TW*TH;i++)l.px[i]={float(atlas[3*i]),float(atlas[3*i+1]),float(atlas[3*i+2])};
 mips.push_back(l);
 while(mips.back().w>24&&mips.back().h>24){
   const Level&p=mips.back();Level q{p.w/2,p.h/2,{}};q.px.resize(q.w*q.h);
   for(int y=0;y<q.h;y++)for(int x=0;x<q.w;x++){
     const V*a=&p.px[2*y*p.w+2*x];q.px[y*q.w+x]=(a[0]+a[1]+a[p.w]+a[p.w+1])*.25f;
   }
   mips.push_back(q);
 }
}
V fetch(int l,float u,float v){
 const Level&m=mips[l];
 float x=sat(u)*m.w-.5f,y=sat(v)*m.h-.5f;int i=int(floorf(x)),j=int(floorf(y));float f=x-i,g=y-j;
 auto at=[&](int a,int b){return m.px[min(m.h-1,max(0,b))*m.w+min(m.w-1,max(0,a))];};
 return blend(blend(at(i,j),at(i+1,j),f),blend(at(i,j+1),at(i+1,j+1),f),g);
}
V texture(const Pixel&o,int x,int y){
 if(mips.empty())buildMips();
 auto step=[&](int dx,int dy){
   for(int s:{1,-1}){
     int a=x+s*dx,b=y+s*dy;if(a<0||b<0||a>=W||b>=H)continue;
     const Pixel&q=pix[b*W+a];
     if(q.id==o.id&&q.mat==o.mat)return V{(q.u-o.u)*TW,(q.v-o.v)*TH,0};
   }
   return V{};
 };
 V a=step(1,0),b=step(0,1);
 float la=sqrtf(dot(a,a)),lb=sqrtf(dot(b,b));
 V major=la>lb?a:b;float hi=max(la,lb),lo=max(min(la,lb),hi/8);   // at most eight taps along the long axis
 float lod=max(0.f,min(float(mips.size()-1),log2f(max(1.f,lo))));
 int n=max(1,min(8,int(ceilf(hi/max(1.f,lo))))),l0=int(lod),l1=min(int(mips.size())-1,l0+1);
 V c;
 for(int i=0;i<n;i++){
   float t=(i+.5f)/n-.5f,u=o.u+major.x*t/TW,v=o.v+major.y*t/TH;
   c=c+blend(fetch(l0,u,v),fetch(l1,u,v),lod-l0);
 }
 return c*(1.f/n);
}
// span is the world width of the whole frame at the target.
void clearFrame(int width,int height,float span,float fx,float fy){
 W=width;H=height;filmX=W*fx;filmY=H*fy;scalePx=W/span;unitPx=min(W,H)/720.f;
 pix.resize(W*H);for(auto &p:pix){p.z=-1000;p.id=0;p.mat=-1;}
}
// Background colour for one low-resolution pixel: scenery if a ray hits it, else floor or sky.
V environment(int x,int y){
 V ray=(cameraPoint(x,y,0)-eye)*(1/focal);
 const Pixel &o=pix[y*W+x];
 float dist=-1;
 if(ray.y<-.0001f)dist=(GROUND-eye.y)/ray.y;
 if(o.id&&(dist<0||dist>focal-o.z)){
   V c=pigment(unit(o.n),o.mat,o.u,o.v,cameraPoint(x,y,o.z),0,true);
   float haze=look==RIVIERA?.132f:look==VOXEL?.143f:look==WOODSHOP?.196f:.134f;
   return blend(c,pc[SKY],haze);
 }
 if(dist>0&&dist<focal+5.3f)return ground(eye+ray*dist);
 return sky(ray);
}
void scenery(int width,int height,const float*v){
 farPass=true;bw=width/3;bh=height/3;
 clearFrame(bw,bh,v[C_SPAN],v[C_FX],v[C_FY]);background();back.resize(bw*bh);blurred.resize(bw*bh);
 for(int y=0;y<bh;y++)for(int x=0;x<bw;x++)back[y*bw+x]=environment(x,y);
 bool crisp=look==VOXEL;
 int r=int(min(width,height)/720.f*(v[C_WIDTH]<5?3.5f:1.88f)*(crisp?.45f:1.f)*v[C_BLUR]+.5f);
 for(int k=0;k<(crisp?1:3)&&r>0;k++){   // repeated box blur, running sums
   for(int j=0;j<bh;j++){
     V acc=back[j*bw]*float(r+1);
     for(int i=1;i<=r;i++)acc=acc+back[j*bw+min(bw-1,i)];
     for(int i=0;i<bw;i++){blurred[j*bw+i]=acc*(1.f/(r*2+1));acc=acc+back[j*bw+min(bw-1,i+r+1)]-back[j*bw+max(0,i-r)];}
   }
   for(int i=0;i<bw;i++){
     V acc=blurred[i]*float(r+1);
     for(int j=1;j<=r;j++)acc=acc+blurred[min(bh-1,j)*bw+i];
     for(int j=0;j<bh;j++){back[j*bw+i]=acc*(1.f/(r*2+1));acc=acc+blurred[min(bh-1,j+r+1)*bw+i]-blurred[max(0,j-r)*bw+i];}
   }
 }
 farPass=false;
}
V backAt(int x,int y){
 float a=max(0.f,(x+.5f)/3-.5f),b=max(0.f,(y+.5f)/3-.5f);
 int i=min(bw-1,int(a)),j=min(bh-1,int(b)),i1=min(bw-1,i+1),j1=min(bh-1,j+1);a-=i;b-=j;
 return blend(blend(back[j*bw+i],back[j*bw+i1],sat(a)),blend(back[j1*bw+i],back[j1*bw+i1],sat(a)),sat(b));
}
void shade(uint8_t* out,bool set){
 const float delta=1.f/scalePx;
 const bool lines=is({BLUEPRINT,PRINT});
 const int span=max(1,int(unitPx*(look==PRINT?1.85f:1.46f)));
 // Occlusion taps on a spiral, turned four ways in a 2 by 2 pixel pattern that the final downscale averages.
 struct Tap{int dx,dy;float dist;};Tap taps[4][12];
 for(int q=0;q<4;q++)for(int i=0;i<12;i++){
   float angle=(i+q*.25f)*2.39996f,dist=.015f+.191f*(i+q*.25f)/11.75f;
   taps[q][i]={int(roundf(cosf(angle)*dist*scalePx)),int(roundf(sinf(angle)*dist*scalePx)),dist};
 }
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){
   int j=y*W+x;Pixel&o=pix[j];
   float g=grainNoise(x,y);V color;
   if(o.id){
     V n=unit(o.n),p=cameraPoint(x,y,o.z);
     float occ=0;
     for(auto &a:taps[(x&1)+2*(y&1)]){
       int xx=x+a.dx,yy=y+a.dy;
       if(xx<0||yy<0||xx>=W||yy>=H)continue;
       auto &s=pix[yy*W+xx];float dz=s.z-o.z;
       if(!s.id||dz<-.21f||((s.mat==MITCH_FRAME||s.mat==MITCH_WIRE)&&o.mat!=s.mat))continue;   // thin glasses would smudge his face
       float d=dz*dz+sq(a.dist),h=n.z*dz+(n.x*a.dx-n.y*a.dy)*delta;
       occ+=sat((h-.012f)*1.4f/sqrtf(d))*(.109f/(.109f+d));
     }
     float ao=sat(occ/9.f);
     bool edge=false;
     if(lines&&x>span&&x<W-span&&y>span&&y<H-span)for(int k:{span,-span,W*span,-W*span}){
       const Pixel &q=pix[j+k];
       if((q.mat!=o.mat&&q.mat!=DECAL&&o.mat!=DECAL&&!(q.mat>=MITCH_HAIR&&q.mat<=MITCH_FADE15&&o.mat>=MITCH_HAIR&&o.mat<=MITCH_FADE15))||!q.id||fabsf(q.z-o.z)>.08f+2*span*delta||dot(unit(q.n),n)<.78f){edge=true;break;}
     }
     if(o.mat==PAGE)color=texture(o,x,y)*(1-.46f*ao-(look==GRAPHITE||look==DECO?.2f:.1f)*shadow(p,.7f));
     else if(o.mat==SCREEN)color=texture(o,x,y)*1.04f+white*(.05f*bell((o.u+o.v*.6f-.5f)*5));
     else{if(o.mat==DECAL)pc[DECAL]=texture(o,x,y);color=pigment(n,o.mat,o.u,o.v,p,ao,false,edge,x,y);}
   }else color=set?backAt(x,y):studio(x,y);
   float noise=g*(look==WOODSHOP?9:look==PRINT?14:is({DECO,CLAY})?6:3);
   float vig=1-(look==DECO?.49f:look==PRINT||look==BLUEPRINT?0.f:.23f)*(sq(float(x)/W-.51f)+sq(float(y)/H-.563f));
   color=color*vig;
   out[3*j]=uint8_t(min(255.f,max(0.f,color.x+noise+.5f)));
   out[3*j+1]=uint8_t(min(255.f,max(0.f,color.y+noise+.5f)));
   out[3*j+2]=uint8_t(min(255.f,max(0.f,color.z+noise+.5f)));
 }
}
extern "C" void draw3d(int w,int h,int st,const float*v,const float*channels,const uint8_t*page,uint8_t*dest){
 look=styleLook[st];form=styleForm[st];timeS=v[C_TIME];shot=int(v[C_SHOT]+.5f);atlas=page;mips.clear();
 for(int i=0;i<CHCOUNT;i++)ch[i]=channels[i];
 for(int i=0;i<MCOUNT;i++)pc[i]=rgb(pal[st][i]);
 const int solo_=int(v[C_SOLO]+.5f);
 auto stage=[&]{part=1;if(solo_)solo(solo_);else foreground();};
 center={v[C_X],v[C_Y],v[C_Z]};
 // 1. Shadow map from the key light, following the camera target in whole texels so edges do not crawl.
 light=unit({look==DECO?.491f:-.573f,.791f,.496f});rightS=unit(cross({0,1,0},light));upS=cross(light,rightS);
 DS=D/v[C_SHADOW];
 float a=roundf(dot(rightS,center)*DS)/DS,b=roundf(dot(upS,center)*DS)/DS;
 sunO=rightS*a+upS*b;
 shadowPass=true;clearFrame(D,D,v[C_SHADOW],.5f,.5f);
 view={{-a,-b,0},{rightS.x,upS.x,light.x},{rightS.y,upS.y,light.y},{rightS.z,upS.z,light.z}};
 stage();
 depthSun.resize(D*D);for(int i=0;i<D*D;i++)depthSun[i]=pix[i].z;
 shadowPass=false;
 // 2. Camera. It orbits center at distance focal.
 float yaw=v[C_YAW],pitch=v[C_PITCH],roll=v[C_ROLL];focal=v[C_WIDTH]*v[C_LENS];
 auto orient=[&](V p){return rz(rx(ry(p,yaw),pitch),roll);};
 view={orient(center*(-1)),orient({1,0,0}),orient({0,1,0}),orient({0,0,1})};
 eye=center+inverse({0,0,focal});eyeSun=view.dir(light);
 // 3. Scenery at one third resolution, then the sharp foreground on top.
 bool set=scenic()&&!solo_;
 if(set)scenery(w,h,v);
 clearFrame(w,h,v[C_SPAN],v[C_FX],v[C_FY]);stage();shade(dest,set);
}
