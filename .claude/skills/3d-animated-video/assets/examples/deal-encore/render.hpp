vector<V> back,blur;
int bw,bh;
V environment(int x,int y){
 V eye=center+inverse({0,0,focal});
 V ray=(cameraPoint(x,y,0)-eye)*(1/focal);
 const Pixel &o=pix[y*W+x];
 float dist=-1;
 if(ray.y<-.0001f)dist=(-2.104f-eye.y)/ray.y;
 if(o.id&&(dist<0||dist>focal-o.z)){
    V p=cameraPoint(x,y,o.z);
    V c=pigment(unit(o.n),o.mat,o.u,o.v,p,0,0,true);
    float amount=style==0?.132f:style==1?.143f:style==2?.196f:.134f;
    return blend(c,pc[SKY],amount);
 }
 V c=blend(pc[SKY],pc[SKY2],sat(.8f-ray.y*1.9f));
 if(style==0){
   if(ray.y<-.063f){
     float a=ray.x*7+ray.y*57;
     c=blend(rgb(0x1897b8),rgb(0x55e5d0),sat(-ray.y*5-.33f));
     if(sinf(ray.x*31+timeS)+cosf(a*17+timeS*1.77f)>1.55f)c=c+V{85,73,47};
   }else if(ray.y<.013f+.018f*cosf(ray.x*21))c=blend(c,rgb(0x6cb3c5),.75f);
 }else if(style==3){
   c=blend(pc[SKY],pc[SKY2],sat(.77f-ray.y*2.43f));
   float spot=sq(ray.x-.058f)+sq(ray.y-.106f);
   c=c+V{77,59,39}*expf(-spot*158);
   if(spot<.00117f)c=rgb(0xffefa6);
 }
 if(dist>0&&dist<focal+5.3f){
   V p=eye+ray*dist;
   float a=p.x,b=p.z;
   V floor=pc[FLOOR];
   if(style==0){
     float f=fract(.74f*(a+b)),r=fract(.74f*(a-b));
     floor=blend(floor,pc[ARCH],fract(.5f*(floorf(.74f*(a+b))+floorf(.74f*(a-b))))>.4f?.42f:.19f);
     if(f<.021f||r<.021f)floor=pc[ARCH];
     if(abs(f-.5f)+abs(r-.5f)<.089f)floor=pc[APRON];
   }else if(style==1){
     if(fract(a)<.034f||fract(b)<.034f)floor=floor+V{39,16,57};
     floor=floor+V{37,11,33}*bell(a*1.2f);
   }else if(style==2){
     if(fract(b*.816f)<.015f)floor=floor*.74f;
     floor=floor*(.977f+.036f*sinf(b*28+sinf(a)));
   }else{
     if(fract(.454f*(a+b))<.009f||fract(.454f*(a-b))<.009f)floor=V{80,53,53};
     floor=floor+V{54,27,26}*bell(a*1.04f);
   }
   floor=floor*(.948f-.22f*shadow(p,1)-.31f*bell(b*.582f)*bell(a*.297f)-.19f*bell(.846f*(abs(a)-2.53f))*bell(.94f*(b+.59f)));
   c=floor;
 }
 return c;
}
void reset(int width,int height,float *v){
 W=width;H=height;filmY=H*v[5];scalePx=W/v[4];
 pix.resize(W*H);for(auto &p:pix){p.z=-1000;p.id=0;p.mat=-1;}
}
void scenery(int width,int height,float*v){
 farPass=true;bw=width/3;bh=height/3;
 reset(bw,bh,v);background();back.resize(bw*bh);blur.resize(bw*bh);
 for(int y=0;y<bh;y++)for(int x=0;x<bw;x++)back[y*bw+x]=environment(x,y);
 int r=max(1,int(width/720.f*(v[4]<5?3.5f:1.88f)*(style==1?.45f:1.f)));
 for(int k=0;k<(style==1?1:3);k++){
   for(int j=0;j<bh;j++){
    V acc=back[j*bw]*float(r);
    for(int i=0;i<r;i++)acc=acc+back[j*bw+i];
    for(int i=0;i<bw;i++){
      acc=acc+back[j*bw+min(bw-1,i+r)];blur[j*bw+i]=acc*(1.f/(r*2+1));
      acc=acc-back[j*bw+max(0,i-r)];
    }
   }
   for(int j=0;j<bw;j++){
     V acc=blur[j]*float(r);
     for(int i=0;i<r;i++)acc=acc+blur[i*bw+j];
     for(int i=0;i<bh;i++){
       acc=acc+blur[min(bh-1,i+r)*bw+j];back[i*bw+j]=acc*(1.f/(r*2+1));
       acc=acc-blur[max(0,i-r)*bw+j];
     }
   }
 }
 farPass=false;
}
void shade(uint8_t* out){
 const float delta=1.f/scalePx;
 struct Tap{int dx,dy;float dist;};Tap taps[12];
 for(int i=0;i<12;i++){
   float angle=i*2.39996f;
   float dist=(.015f+.191f*i/11.f);
   taps[i]={int(roundf(cosf(angle)*dist*scalePx)),int(roundf(sinf(angle)*dist*scalePx)),dist};
 }
 for(int y=0;y<H;y++){
  for(int x=0;x<W;x++){
    int j=y*W+x;Pixel&o=pix[j];
    float g=grainNoise(x,y);V color;
    if(o.id){
      V n=unit(o.n),p=cameraPoint(x,y,o.z);
      float occ=0;
      for(auto &a:taps){
         int xx=x+a.dx,yy=y+a.dy;
         if(xx<0||yy<0||xx>=W||yy>=H)continue;
         auto &sample=pix[yy*W+xx];float dz=sample.z-o.z;
         if(!sample.id||dz<-.21f)continue;
         float d=dz*dz+sq(a.dist);
         float h=n.z*dz+(n.x*a.dx-n.y*a.dy)*delta;
         occ+=sat((h-.012f)*1.4f/sqrtf(d))*(.109f/(.109f+d));
      }
      float ao=sat(occ/9.f);
      color=pigment(n,o.mat,o.u,o.v,p,ao,g);
      if(o.mat==PAGE&&dot(n,view.j)>.95f){
        int px=int(sat(.5f+o.u/PX)*(tw-1)),py=int(sat(.5f-o.v/PY)*(th-1));auto q=label+3*(py*tw+px);
        color=V{float(q[0]),float(q[1]),float(q[2])}*(1-.46f*ao-.083f*shadow(p,.7f));
      }
    }else color=back[min(bh-1,y/3)*bw+min(bw-1,x/3)];
    float noise=g*(style==2?9:style==3?6:3);
    float vig=1-(style==3?.49f:.23f)*(sq(float(x)/W-.51f)+sq(float(y)/H-.563f));
    color=color*vig;
    out[3*j]=uint8_t(min(255.f,max(0.f,color.x+noise+.5f)));
    out[3*j+1]=uint8_t(min(255.f,max(0.f,color.y+noise+.5f)));
    out[3*j+2]=uint8_t(min(255.f,max(0.f,color.z+noise+.5f)));
  }
 }
}
extern "C" void draw3d(int w,int h,int st,float *v,uint8_t* dest,uint8_t* page){
 style=st;timeS=v[0];label=page;part=1;
 for(int i=0;i<MCOUNT;i++)pc[i]=rgb(pal[st][i]);
 light=unit({style==3?.491f:-.573f,.791f,.496f});rightS=unit(cross({0,1,0},light));upS=cross(light,rightS);
 shadowPass=true;reset(D,D,v);filmY=.5f*D;scalePx=DS;
 view={{},{rightS.x,upS.x,light.x},{rightS.y,upS.y,light.y},{rightS.z,upS.z,light.z}};
 foreground(v);
 depthSun.resize(D*D);for(int i=0;i<D*D;i++)depthSun[i]=pix[i].z;
 shadowPass=false;
 float yaw=v[1],pitch=v[2],roll=v[3];focal=v[4]*(style==1?5.35f:style==2?3.84f:3.018f);
 auto orient=[&](V p){return rz(rx(ry(p,yaw),pitch),roll);};
 center={v[6],v[7],v[8]};
 view={orient(center*(-1)),orient({1,0,0}),orient({0,1,0}),orient({0,0,1})};
 eyeSun=view.dir(light);scenery(w,h,v);
 reset(w,h,v);foreground(v);shade(dest);
}
