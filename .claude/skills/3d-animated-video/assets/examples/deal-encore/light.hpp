// Pigments in material order.
const int pal[4][MCOUNT]={
 {0x32222a,0x28172a,0xae6145,0xe7a576,0x69282c,0x231624,0xfff8e8,
  0xfff5dc,0xffe8b9,0xfff9e8,0x197778,0x174459,0x7c3b28,0xffb326,0x2189ac,0xcff2eb,0x14313d,0xe63827,
  0xffe5ad,0x9d4b29,0xde7937,0x288383,0xffeecc,0x713118,0xd85735,0x337647,0x85b84f,
  0xecb066,0xf0b470,0xd64721,0xfff5df,0x9fbcc2,0x073d4a,0x24465a,0xe08057,0xf3aa54,0x3a1c2b,0xe8ab67,
  0xf7cc9a,0xffedc6,0xfffcdd,0x49bbde,0x96e9fa,0xf96525,0xfffaeb,0xfffdfa,0xe28a42,0xeba25c,0xe42e1b,0x64e5cb},
 {0xebdfed,0x332541,0xb66848,0xffb598,0x582638,0x171629,0xffffff,
  0xffbe16,0xffed86,0xf2ffed,0x4262ac,0x232441,0x4a48a2,0xffd638,0x5ec4fa,0x35fff6,0x1b122e,0xff5265,
  0x594188,0x211a44,0x513696,0xac57a8,0xf9e6da,0x51263f,0xcb6296,0x21e6ae,0x8affc1,
  0x200f45,0x2d1a53,0x11cbd7,0xdff5ff,0xb4a8e2,0x201d43,0x332942,0xea7867,0xbb3355,0xc56bcf,0xb279c0,
  0x26174e,0x58284e,0x804081,0x251347,0x432558,0xff5bb2,0x33fff8,0xf3ffc1,0x996a8a,0x503783,0xee2951,0x79aefa},
 {0x31212a,0x974927,0xe8ad76,0xffcc93,0x672f2d,0x241a1d,0xfff6d7,
  0x1b655e,0x369188,0xffeed2,0xf99746,0x424d47,0x67392d,0xffc34f,0x287a77,0xccded1,0x3d2b26,0xc34820,
  0xe4aa66,0xa35c34,0x9d4f28,0x3e9382,0xffdfa7,0x6f412b,0xbb352a,0x678741,0x9ac065,
  0xf0bb76,0xbc743e,0x237264,0xfff5d4,0xc98542,0x234e49,0x594037,0xe5764e,0xad4c32,0x402127,0xbc7641,
  0xf5cb89,0xde965a,0xad6738,0xbde3d2,0x6dc1c9,0xffc54b,0xf9f1d1,0xfff1be,0xb76c3e,0xdb9753,0xc14026,0xceb84f},
 {0x221725,0xf4d7a7,0xf1c5a5,0xb77559,0x441b23,0x170f1c,0xffffff,
  0x17121e,0x4c293a,0xfff4d7,0x2d1d2c,0x161420,0x191220,0xe9ad53,0x306480,0xd9b777,0x140e1d,0xcba162,
  0x422333,0xb78a4e,0x2c1829,0x17131e,0xffe0a3,0x481810,0xc5904f,0x1e4b4a,0x4fa591,
  0x211c2b,0x221526,0xc9984d,0xfff1cf,0xb2a696,0x191221,0x322234,0xe6947c,0x693426,0x3a2031,0x40273c,
  0x311622,0x59313e,0x69343d,0x17112b,0xb16057,0xeeb752,0xffffeb,0xffe8af,0x67232b,0x634135,0x961632,0x86cebc}
};
V pc[MCOUNT];
float grainNoise(int x,int y){
 uint32_t a=uint32_t(x)*1393733u+uint32_t(y)*2679283u;a=(a^(a>>16))*0x045d9f3bu;
 return float((a^(a>>16))&65535)*(.000015258789f)-.5f;
}
float fract(float x){return x-floorf(x);}
V inverse(V p){return {dot(view.i,p),dot(view.j,p),dot(view.k,p)};}
V center,eyeSun,light,rightS,upS;
const int D=704;
vector<float> depthSun;
const float DS=D/8.86f;
float shadow(V p,float l){
 float x=dot(rightS,p)*DS+D*.5f,y=D*.5f-dot(upS,p)*DS;
 if(x<5||y<5||x>D-5||y>D-5)return 0;
 float z=dot(light,p)+.021f+.025f*(1.f-sat(l)),v=0;
 int ix=int(x),iy=int(y);
 for(int i=-2;i<=2;i+=2)for(int j=-2;j<=2;j+=2){
    float dz=depthSun[(iy+i)*D+ix+j]-z;v+=sat(dz*21);
 }
 return v*.111111f;
}
V cameraPoint(int x,int y,float z){
 float k=(1-z/focal)/scalePx;
 return center+inverse({(x+.5f-.5f*W)*k,(filmY-y-.5f)*k,z});
}
V pigment(V n,int m,float u,float v,V p,float oc,float g,bool far=false){
 float lit=dot(n,eyeSun),val=sat(.51f+.52f*lit);
 float shadowed=far?0.f:shadow(p,lit);
 float rim=sq(1-sat(n.z));
 V c=pc[m];
 bool metal=m==METAL||m==GOLD||m==LENS;
 float shine=sat(dot(n,unit(eyeSun+V{0,0,1})));
 if(style==0){
    float tone=.69f+.415f*val-.155f*shadowed;
    if(lit<.01f)tone-=.055f;
    c=c*tone+V{5,13,23}*(1-val+.65f*shadowed)+V{28,25,11}*rim;
    c=c+V{21,14,5}*sat(n.y);
    if(m==TABLE){
      float r=p.x*.609f+p.z+.047f*sinf(p.x*10);
      c=c-(V{13,22,22}*(bell(10*sinf(r*7))*.41f));
    }
    if(metal)c=c+V{95,87,71}*bell(11*(shine-1));
 }else if(style==1){
    float hit=sat(dot(n,unit({.81f,.38f,-.228f})));
    c=c*(.597f+.46f*val-.13f*shadowed)+V{22,4,38}*sq(1-val)+V{47,8,38}*hit;
    c=c+V{2,33,49}*sat(-n.x)*.864f;
    if(m==TABLE){float a=fract(p.x*1.97f),b=fract(p.z*1.97f);if(a<.012f||b<.012f)c=c+V{26,15,26};}
    if(m==TRIM||m==SIGN||m==ACCENT)c=pc[m]*1.22f;
 }else if(style==2){
    float r=.893f*u+.121f*v;
    float w=.297f*u+v;
    if(m==TABLE||m==FLOOR||m==WOOD){r=p.z+.235f*p.y;w=p.x;}
    float q=r+.061f*sinf(3.8f*w+2*r)+.023f*sinf(12.1f*r+1.8f*w);
    float grain=.021f*sinf(q*147)+.016f*sinf(q*287)+.034f*sinf(q*47)-.065f*bell(4.28f*sinf(31*q));
    c=c*(.593f+.485f*val-.191f*shadowed+grain)+V{21,5,0}*(1-val);
    c=c+V{27,21,11}*bell(12*(1-shine))+V{31,16,9}*rim;
 }else{
    float spot=sat(.39f+.745f*lit);
    float cold=sat(dot(unit({1,.528f,-.74f}),n));
    c=c*(.398f+.69f*spot-.197f*shadowed)+V{26,15,28}*(1-spot)+V{66,28,22}*cold;
    c=c+V{122,98,71}*((metal?.94f:.127f)*bell(18*(1-shine)))+V{122,81,61}*rim*.64f;
    if(metal)c=c+V{124,96,74}*bell(7.6f*(n.x+.43f*n.y-.19f*sinf(timeS)));
    if(m==TABLE){
      float vein=p.x+p.z*.566f+.104f*sinf(p.z*4.4f)+.011f*sinf(p.z*28);
      c=c+V{47,29,28}*bell(12*sinf(vein*2.98f));
    }
    if(m==BULB||m==GOLD&&far)c=pc[m]*1.154f;
 }
 if((m==SKINB||m==SKINA)&&style==3)c=blend(c,pc[m],.216f)+V{15,9,8}*sat(n.z);
 if(m==SKINA&&style==0)c=c+V{18,10,9}*sat(n.z);
 if(m==IRIS||m==LIPS)c=pc[m]*.85f;
 if(m==LIGHT)c=pc[m];
 return c*(1-oc*.812f);
}
