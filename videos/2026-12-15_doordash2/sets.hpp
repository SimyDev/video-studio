// Skies, floors and scenery. Rear scenery is drawn in its own pass and goes through a lens blur.
#pragma once
// Scenic looks have a modelled background. The others stand on a seamless studio sweep.
bool scenic(){return is({RIVIERA,VOXEL,WOODSHOP,DECO});}

// Studio sweep: backdrop and ground share one gradient, and the ground takes a cast shadow.
V studio(int x,int y){
 float sx=float(x)/W,k=unitPx,m=720*k;
 float dx=(x-filmX)/m+.03f,dy=(y-filmY)/m*.87f,pool=sat(1-.94f*(dx*dx+dy*dy));
 V ray=(cameraPoint(x,y,0)-eye)*(1/focal);
 float s=0;
 if(ray.y<-.02f){V p=eye+ray*((GROUND-eye.y)/ray.y);s=shadow(p,1,4.f);}
 if(look==GRAPHITE)return blend({6,8,11},{40,46,52},sq(sq(pool)))*(1-.82f*s);
 if(look==CLAY){V c=blend({243,205,157},{255,241,208},sat(pool+.29f-.45f*sx));return blend(c,V{150,73,40},.40f*s);}
 if(look==BLUEPRINT){
   V c=blend({5,25,66},{12,63,132},pool);
   int a=max(4,int(roundf(36*k)));float v=(x%a==0||y%a==0)?.055f:0;
   if(x%(5*a)==0||y%(5*a)==0)v=.108f;
   return blend(c,{135,205,255},v)*(1-.35f*s);
 }
 V c=rgb(0xf7ebcc)+V{5,6,5}*(pool-.7f);
 if(look!=PRINT)return c*(1-.28f*s);   // neutral sweep for solo() turntables of scenic looks
 float d=sq(grit((x+.51f*y)/(k*4.5f))-.5f)+sq(grit((y-.51f*x)/(k*4.5f))-.5f);
 return d<.30f*s?rgb(0x202126):c;
}
V sky(V ray){
 V c=blend(pc[SKY],pc[SKY2],sat(.8f-ray.y*1.9f));
 if(look==RIVIERA){
   if(ray.y<-.063f){
     float a=ray.x*7+ray.y*57;
     c=blend(rgb(0x1897b8),rgb(0x55e5d0),sat(-ray.y*5-.33f));
     if(sinf(ray.x*31+timeS)+cosf(a*17+timeS*1.77f)>1.55f)c=c+V{85,73,47};
   }else if(ray.y<.013f+.018f*cosf(ray.x*21))c=blend(c,rgb(0x6cb3c5),.75f);
 }else if(look==DECO){
   c=blend(pc[SKY],pc[SKY2],sat(.77f-ray.y*2.43f));
   float spot=sq(ray.x-.058f)+sq(ray.y-.106f);
   c=c+V{77,59,39}*expf(-spot*158);
   if(spot<.00117f)c=rgb(0xffefa6);
 }
 return c;
}
V ground(V p){
 float a=p.x,b=p.z;V c=pc[FLOOR];
 if(look==RIVIERA){
   float f=fract(.74f*(a+b)),r=fract(.74f*(a-b));
   c=blend(c,pc[ARCH],fract(.5f*(floorf(.74f*(a+b))+floorf(.74f*(a-b))))>.4f?.42f:.19f);
   if(f<.021f||r<.021f)c=pc[ARCH];
   if(fabsf(f-.5f)+fabsf(r-.5f)<.089f)c=pc[APRON];
 }else if(look==VOXEL){
   if(fract(a)<.034f||fract(b)<.034f)c=c+V{39,16,57};
   c=c+V{37,11,33}*bell(a*1.2f);
 }else if(look==WOODSHOP){
   if(fract(b*.816f)<.015f)c=c*.74f;
   c=c*(.977f+.036f*sinf(b*28+sinf(a)));
 }else if(look==DECO){
   if(fract(.454f*(a+b))<.009f||fract(.454f*(a-b))<.009f)c=V{80,53,53};
   c=c+V{54,27,26}*bell(a*1.04f);
 }
 return c*(.948f-.30f*shadow(p,1,3.f));
}
// Each set keeps its centre clear behind the actors. Origin is 4.5 units behind the stage.
void skyline(Space a){
 box(a.at({0,-.731f,-.021f}),WALL,58,2.82f,.372f);
 for(int i=-21;i<=21;i++){
   float x=1.322f*i,ht=3.94f+1.448f*sinf(i*8.91f)+.864f*cosf(i*3.46f);
   Space z=a.at({x,-1,-6-.521f*cosf(i)});
   box(z.at({0,ht/2,0}),i%2?STOOL:BLACK,1.213f,ht,1.512f);
   box(z.at({0,ht+.177f,0}),i%2?STOOL:BLACK,.792f,.44f,1.191f);
   if(i%2)band(z.pos({0,ht+.328f,0}),z.pos({0,ht+.928f,0}),.049f,.014f,GOLD);
   for(int k=-1;k<=1;k++)for(int j=1;j<ht/.385f;j++)if(sinf(i*8+j*33+k*13)>.069f)
     box(z.at({k*.301f,j*.385f,.769f}),k==0?GOLD:BULB,.091f,.175f,.034f);
 }
 for(int j=-4;j<=4;j++){
   float x=j*6.14f;
   Space l=a.at({x,0,.344f});
   for(int k:{-1,1}){
    box(l.at({k*2.943f,2,0}),RAIL,.282f,9,.327f);
    box(l.at({k*2.79f,2,.16f}),GOLD,.048f,9,.056f);
    for(int i=0;i<3;i++){
     V u=l.pos({k*(2.756f-.137f*i),.46f,.025f}),v=l.pos({k*(2.756f-.137f*i),2.471f+.085f*i,.025f});
     band(u,v,.026f,.026f,GOLD);band(v,l.pos({k*.411f,4.926f-.166f*i,.025f}),.026f,.026f,GOLD);
    }
   }
   box(l.at({0,.684f,.02f}),GOLD,6.1f,.095f,.214f);
   for(int i=-6;i<=6;i++)link(l.pos({0,-1.702f,.032f}),l.pos({i*.46f,.628f,.032f}),.035f,.035f,GOLD);
 }
}
void arcade(Space a){
 box(a.at({0,3,-.563f}),WALL,50,15,.36f);
 for(int i=-36;i<=36;i++)box(a.at({i*.561f,3,-.339f}),STRIPE,.022f,14,.021f);
 for(int j=-2;j<13;j++)box(a.at({0,j*.562f,-.339f}),STRIPE,48,.024f,.028f);
 for(int j=-4;j<=4;j++){
   Space z=a.at({j*6.96f,0,0});
   box(z.at({0,-.891f,0}),STOOL,6.954f,2.52f,2.121f);
   box(z.at({0,.426f,0}),BORDER,6.984f,.184f,2.152f);
   box(z.at({0,.336f,1.124f}),TRIM,6.954f,.045f,.056f);
   // Chunky neon coffee sign with animated steam.
   Space q=z.at({0,2.592f,0});
   for(int k:{-1,1}){
     box(q.at({.594f*k,0,0}),SIGN,.093f,.581f,.126f);
     box(q.at({0,.343f*k,0}),SIGN,1.184f,.106f,.129f);
     box(q.at({.754f,k*.1f,0}),SIGN,.282f,.081f,.127f);
     for(int v=0;v<4;v++)
       box(q.at({k*.208f+.062f*cosf(v*1.8f+timeS*3),.588f+.122f*v,0}),TRIM,.096f,.132f,.106f);
     for(int n=0;n<2;n++){
      Space shelf=z.at({k*2.319f,1.27f+n*1.483f,.042f});
      box(shelf,PEN,2,.141f,.71f);
      box(shelf.at({0,0,.371f}),n?SIGN:TRIM,1.97f,.063f,.07f);
      for(int m=-2;m<=2;m++){
       float ht=.49f+.199f*sinf(m*8+n);
       box(shelf.at({.354f*m,.082f+ht/2,0}),m==1?GOLD:m%2?BOARD:JEWEL,.227f,ht,.266f);
       box(shelf.at({.354f*m,.125f+ht,0}),COAT2,.136f,.1f,.106f);
      }
     }
   }
   box(q.at({.934f,0,0}),SIGN,.086f,.261f,.097f);box(q.at({0,-.559f,0}),SIGN,1.644f,.108f,.104f);
   for(int i=-3;i<=3;i++){
     box(z.at({i*.236f,1.031f,.127f}),i%2?BLACK:APRON,.18f,1.018f,.39f);
     box(z.at({i*.236f,1.151f,.339f}),METAL,.166f,.23f,.043f);
   }
 }
}
void terrace(Space a){
 box(a.at({0,-1.05f,-.036f}),ARCH,45,2.31f,.492f);
 box(a.at({0,.214f,0}),RAIL,45,.271f,.65f);
 for(int j=-5;j<=5;j++){
   float x=6.342f*j;
   {
    int i=1; Space z=a.at({x+3.17f,0,.02f});float y=2.342f;
    disk(z.at({0,0,0}),i?ARCH:WALL,.268f,.296f,4.986f,.091f,19);
    disk(z.at({0,y,0}),RAIL,.399f,.441f,.261f,.052f);
    Poly edge;
    for(int k=0;k<=26;k++)edge.push_back(a.pos({x+3.174f*cosf(k*PI/26),y+2.477f*sinf(k*PI/26),0}));
    sweep(edge,.281f,ARCH);
   }
   Space boat=a.at({x*2+.532f*timeS-1.57f,.512f,-7.477f});
   Mold({{-.706f,0},{.706f,0},{.428f,-.206f},{-.502f,-.206f}},.16f,.008f).draw(boat,WINE);
   Mold({{-.017f,1.372f},{-.041f,.063f},{-.664f,.063f}},.06f,.003f).draw(boat,SHIRT);
   Mold({{.029f,1.207f},{.035f,.067f},{.541f,.067f}},.053f,.004f).draw(boat,GOLD);
   for(int i=-3;i<=3;i++){
    float xp=x+i*.93f;
    if(abs(xp)>2.309f)oval(a.at({xp,-.545f,.423f}),LEAF,.59f,.923f,.568f,9);
    if(abs(xp)>2.309f)for(int k=-2;k<3;k++)ball(a.pos({xp+.129f*k,.164f+.201f*sinf(k*3.71f+i),.864f}),.112f,k%2?WINE:GOLD,8);
   }
 }
}
void atelier(Space a){
 box(a.at({0,2,-1}),WALL,49,14,.363f);
 for(int i=-51;i<=51;i++)box(a.at({i*.493f,2,-.817f}),ARCH,.025f,14,.039f);
 for(int i=-4;i<=4;i++){
   Space z=a.at({i*6.88f,0,0});
   box(z.at({0,-1.04f,0}),WOOD,6.887f,2.21f,1.938f);
   box(z.at({0,.138f,0}),BORDER,6.905f,.149f,1.983f);
   for(int k:{-1,1}){
    Space t=z.at({k*2.138f,2.246f,-.343f});
    block(t,WOOD,2.117f,3.788f,.293f,.931f,.081f);
    block(t.at({0,0,.163f}),SKY,1.879f,3.513f,.153f,.884f,.042f);
    box(t.at({0,0,.261f}),WOOD,.084f,3.416f,.087f);
    for(int n:{-1,1})box(t.at({0,n*.586f,.266f}),WOOD,1.851f,.089f,.103f);
    plant(z.at({k*1.631f,.259f,.291f}));
   }
   Space t=z.at({0,2.632f,.16f});
   disk(t.at({0,0,0},PI/2),WOOD,.723f,.723f,.195f);
   disk(t.at({0,0,.11f},PI/2),SHIRT,.617f,.617f,.071f);
   for(int u=0;u<12;u++)ball(t.pos({.52f*cosf(PI*u/6),.52f*sinf(PI*u/6),.151f}),.038f,BLACK);
   rod(t.pos({0,0,.149f}),t.pos({.348f,.218f,.149f}),.028f,WINE);
   rod(t.pos({0,0,.159f}),t.pos({-.178f,.235f,.159f}),.034f,BLACK);
   for(int k=-1;k<=1;k++){
    disk(z.at({k*.438f,.579f,.15f}),k==0?GOLD:COAT,.201f,.191f,.734f,.066f);
    disk(z.at({k*.438f,.973f,.15f}),WOOD,.172f,.17f,.084f);
   }
 }
}
void background(){
 Space a={{0,0,-4.513f}};
 if(look==RIVIERA)terrace(a);
 if(look==VOXEL)arcade(a);
 if(look==WOODSHOP)atelier(a);
 if(look==DECO)skyline(a);
}
