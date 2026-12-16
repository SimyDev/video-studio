// Pigments, the sun's shadow map and one shading recipe per look.
#pragma once
V pc[MCOUNT];
float grainNoise(int x,int y){
 uint32_t a=uint32_t(x)*1393733u+uint32_t(y)*2679283u;a=(a^(a>>16))*0x045d9f3bu;
 return float((a^(a>>16))&65535)*(.000015258789f)-.5f;
}
float fract(float x){return x-floorf(x);}
float grit(float x){return 1.f-fabsf(x-2*floorf(.5f*x)-1.f);}   // triangle wave, 0 to 1
V inverse(V p){return {dot(view.i,p),dot(view.j,p),dot(view.k,p)};}   // view direction to world
V center,eye,eyeSun,light,rightS,upS,sunO;
const int D=1024;
float DS=1;                 // shadow texels per world unit
vector<float> depthSun;
// Soft shadow lookup, 0 lit to 1 shadowed. Tent weights slide with the sample point, so edges stay
// smooth in close-ups. spread widens the penumbra, in shadow-map texels.
float shadow(V p,float l,float spread=1.1f){
 V q=p-sunO;
 float x=dot(rightS,q)*DS+D*.5f-.5f,y=D*.5f-dot(upS,q)*DS-.5f;
 int m=int(spread*3)+3;
 if(x<m||y<m||x>D-m||y>D-m)return 0;
 float z=dot(light,q)+.021f+.025f*(1.f-sat(l))+.004f*(spread-1),v=0,sum=0;
 int ix=int(x),iy=int(y);float fx=x-ix,fy=y-iy;
 float wx[6],wy[6];for(int i=0;i<6;i++){wx[i]=max(0.f,3-fabsf(i-2-fx));wy[i]=max(0.f,3-fabsf(i-2-fy));}
 if(spread>1.5f){   // wide kernel: spaced taps at the exact position
   for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){
     float a=x+j*spread,b=y+i*spread;int u=int(a),t=int(b);float f=a-u,g=b-t;const float*d=&depthSun[t*D+u];
     float w=(3-abs(i))*(3-abs(j));sum+=w;
     v+=w*mix(mix(sat((d[0]-z)*21),sat((d[1]-z)*21),f),mix(sat((d[D]-z)*21),sat((d[D+1]-z)*21),f),g);
   }
   return v/sum;
 }
 for(int i=0;i<6;i++)for(int j=0;j<6;j++){float w=wx[j]*wy[i];sum+=w;v+=w*sat((depthSun[(iy+i-2)*D+ix+j-2]-z)*21);}
 return v/sum;
}
V cameraPoint(float x,float y,float z){
 float k=(1-z/focal)/scalePx;
 return center+inverse({(x+.5f-filmX)*k,(filmY-y-.5f)*k,z});
}
bool shiny(int m){return m==METAL||m==GOLD||m==LENS;}
// n is the view-space normal, p the world position, u and v come from the primitive.
// oc is ambient occlusion 0 to 1, edge marks an outline pixel, x and y are the pixel itself.
V pigment(V n,int m,float u,float v,V p,float oc,bool far,bool edge=false,int x=0,int y=0){
 float lit=dot(n,eyeSun),val=sat(.51f+.52f*lit);
 float shadowed=far?0.f:shadow(p,lit);
 float rim=sq(1-sat(n.z)),k=unitPx;
 float shine=sat(dot(n,unit(eyeSun+V{0,0,1})));
 bool metal=shiny(m);
 V c=pc[m];
 switch(look){
 case GRAPHITE:{
   // Studio reflections stay fixed to the camera, so highlights travel as the object turns.
   float coat=sat(dot(n,unit({-.43f,.53f,1}))),cold=sat(dot(n,unit({1,.63f,-.28f}))),sweep=sinf(timeS*.98f)*.29f;
   float glare=m>=MITCH_HAIR&&m<=MITCH_FADE15?.35f:1;                                  // none on skin under short hair
   c=c*(.37f+.71f*val-.24f*shadowed)+(V{52,106,137}*(cold*cold)+V{52,73,91}*rim)*glare;
   c=c+white*((metal?.5f:.068f)*bell((1-coat)*(metal?19:8)));
   if(metal){
     V r=n*(2*n.z)-V{0,0,1};
     c=c+V{193,214,231}*(.42f*bell((n.x+.56f*n.y-sweep)*8)+.30f*bell((r.y-.36f+r.x*.41f-sweep)*10)+.34f*bell((r.x+.6f)*5));
   }
   if(m==TABLE||m==FLOOR)c=c*(.62f+.5f*bell((p.x-center.x+.7f)*.34f));
   break;}
 case CLAY:
   c=c*(.54f+.55f*val-.15f*shadowed)+V{30,12,13}*(1-val)+V{10,9,13}*rim;
   c=c+white*(.091f*bell((1-dot(n,unit({-.33f,.35f,.89f})))*17.f));
   if(metal)c=c+V{80,74,66}*bell(9*(shine-1));
   break;
 case BLUEPRINT:{
   V bg=rgb(0x0b2c63);
   float fill=.18f+.29f*val-.07f*shadowed;
   if(m==COAT||m==APRON||m==PEN||m==GOLD||m==ACCENT)fill+=.21f;
   if(m==MITCH_KNIT||m==MITCH_KNIT2)fill+=.43f;if(m==MITCH_SKIN||m==MITCH_TEE)fill+=.17f;if(m>=MITCH_HAIR&&m<=MITCH_FADE15)fill+=.17f*(m-MITCH_HAIR)/16;   // Mitch reads on blue
   if(m==SIGN||m==BULB)fill=.9f;
   V line=c;c=blend(bg,c,fill)*(1-oc*.57f);
   if(grit((x+.6f*y)/(7.f*k))<.14f&&lit<.54f)c=blend(c,line,.24f);
   if(edge)c=blend(line,V{215,237,252},.35f);
   if(m==IRIS||m==LIPS||m==BLACK)c=rgb(0x051938);
   return c;}
 case PRINT:{
   float shade=sat(.55f+.51f*lit-.85f*oc-.42f*shadowed);
   float d=sq(grit((x+.51f*y)/(k*4.5f))-.5f)+sq(grit((y-.51f*x)/(k*4.5f))-.5f);
   if(m==TABLE||m==FLOOR||m==WALL)shade=sat(.78f-oc*.3f-.36f*shadowed);
   V ink=rgb(0x202126);
   return (edge||shade<.145f||d<.204f*sat(1.04f-1.22f*shade))?ink:c;}
 case RIVIERA:{
   float tone=.69f+.415f*val-.155f*shadowed;
   if(lit<.01f)tone-=.055f;
   c=c*tone+V{5,13,23}*(1-val+.65f*shadowed)+V{28,25,11}*rim+V{21,14,5}*sat(n.y);
   if(m==TABLE){float r=p.x*.609f+p.z+.047f*sinf(p.x*10);c=c-(V{13,22,22}*(bell(10*sinf(r*7))*.41f));}
   if(metal)c=c+V{95,87,71}*bell(11*(shine-1));
   break;}
 case VOXEL:{
   float hit=sat(dot(n,unit({.81f,.38f,-.228f})));
   c=c*(.597f+.46f*val-.13f*shadowed)+V{22,4,38}*sq(1-val)+V{47,8,38}*hit;
   c=c+V{2,33,49}*sat(-n.x)*.864f;
   if(m==TABLE){float a=fract(p.x*1.97f),b=fract(p.z*1.97f);if(a<.012f||b<.012f)c=c+V{26,15,26};}
   if(m==TRIM||m==SIGN||m==ACCENT)c=pc[m]*1.22f;
   break;}
 case WOODSHOP:{
   // Grain follows the surface coordinates of each turned part, and the world on large boards.
   float r=.893f*u+.121f*v,w=.297f*u+v;
   if(m==TABLE||m==FLOOR||m==WOOD){r=p.z+.235f*p.y;w=p.x;}
   float q=r+.061f*sinf(3.8f*w+2*r)+.023f*sinf(12.1f*r+1.8f*w);
   float grain=.021f*sinf(q*147)+.016f*sinf(q*287)+.034f*sinf(q*47)-.065f*bell(4.28f*sinf(31*q));
   c=c*(.593f+.485f*val-.191f*shadowed+grain)+V{21,5,0}*(1-val);
   c=c+V{27,21,11}*bell(12*(1-shine))+V{31,16,9}*rim;
   break;}
 case DECO:{
   float spot=sat(.39f+.745f*lit),cold=sat(dot(unit({1,.528f,-.74f}),n));
   float glow=m>=MITCH_HAIR&&m<=MITCH_FADE15?.25f:1;                                  // less edge light on short hair
   c=c*(.398f+.69f*spot-.197f*shadowed)+V{26,15,28}*(1-spot)+V{66,28,22}*cold*glow;
   c=c+V{122,98,71}*((metal?.94f:.127f)*bell(18*(1-shine)))+V{122,81,61}*rim*.64f*glow;
   if(metal)c=c+V{124,96,74}*bell(7.6f*(n.x+.43f*n.y-.19f*sinf(timeS)));
   if(m==TABLE){float vein=p.x+p.z*.566f+.104f*sinf(p.z*4.4f)+.011f*sinf(p.z*28);c=c+V{47,29,28}*bell(12*sinf(vein*2.98f));}
   if(m==GOLD&&far)c=pc[m]*1.154f;
   break;}
 }
 bool skin=m==SKINA||m==SKINB||m==SKINC||m==MITCH_SKIN;
 if(skin&&look==DECO)c=blend(c,pc[m],.216f)+V{15,9,8}*sat(n.z);
 if(m==SKINA&&look==RIVIERA)c=c+V{18,10,9}*sat(n.z);
 if(m==IRIS||m==LIPS)c=pc[m]*.85f;
 if(m==LIGHT)c=pc[m];
 if(m==BULB)c=pc[m]*1.1f;
 return c*(1-oc*.812f);
}
