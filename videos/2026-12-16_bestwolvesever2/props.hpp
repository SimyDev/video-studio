// Furniture and handheld objects. Everything takes a Space, so it can sit on a table or ride in a hand.
#pragma once
// A Space lying on a horizontal surface: k points up, j points away from the viewer, i to the right.
Space flat(float x,float y,float z,float turn=0){return turnY({{x,y,z}},turn).at({},-PI/2);}

// Table with its top at y=0. rx and rz are half extents.
void table(Space a,float rx=2.2f,float rz=1.96f){
 if(look==VOXEL){
   box(a.at({0,-.125f,0}),BORDER,rx*1.89f,.2f,rz*1.766f);
   box(a.at({0,-.058f,0}),TABLE,rx*1.9f,.123f,rz*1.775f);
   box(a.at({0,-.179f,0}),ACCENT,rx*1.896f,.033f,rz*1.773f);
   for(int k:{-1,1})box(a.at({k*rx*.568f,-1.124f,0}),PEN,.232f,2.f,rz*1.367f);
   return;
 }
 disk(a.at({0,-2.042f,0}),BORDER,.891f,.807f,.128f,.039f);
 band(a.pos({0,-2.014f,0}),a.pos({0,-.148f,0}),look==WOODSHOP?.519f:.27f,.188f,BORDER,32);
 disk(a.at({0,-.141f,0}),BORDER,rx,rz,.213f,.044f,80);
 disk(a.at({0,-.058f,0}),TABLE,rx+.02f,rz+.02f,.113f,.024f,80);
 if(form==PORTRAIT){
   disk(a.at({0,-.173f,0}),GOLD,rx+.001f,rz+.003f,.026f,.007f,80);
   ring(a.at({0,-.001f,0},PI/2),rx-.075f,rz-.077f,.008f,GOLD,70);
 }
}
// Seat top sits at y=-.6. Stand it at the same Space as the person using it.
void chair(Space a){
 for(int s:{-1,1})for(int t:{-1,1}){
   V end=a.pos({s*.512f,-2.083f,t*.439f-.117f}),top=a.pos({s*.404f,-.685f,t*.307f-.117f});
   if(look==VOXEL)link(end,top,.136f,.135f,BLACK);
   else{band(end,top,look==WOODSHOP?.093f:.043f,look==WOODSHOP?.111f:.061f,look==WOODSHOP?WOOD:BORDER);ball(end,.054f,GOLD);}
 }
 if(look==VOXEL){
   box(a.at({0,-.666f,-.127f}),SEAT,1.29f,.274f,1.2f);
   box(a.at({0,.129f,-.632f}),STOOL,1.264f,1.312f,.213f);
   for(int i=0;i<4;i++)box(a.at({0,.273f*i-.183f,-.508f}),SEAT,1.29f,.221f,.058f);
 }else if(look==DECO){
   disk(a.at({0,-.668f,-.142f}),GOLD,.731f,.693f,.13f);
   disk(a.at({0,-.577f,-.142f}),WINE,.727f,.69f,.182f,.086f);
   for(int i=-3;i<=3;i++){
    float r=i*.186f;
    block(a.at({r,.092f+.126f*cosf(i),-.705f+.6f*r*r},-.141f),WINE,.203f,1.598f,.253f,.095f,.086f);
   }
 }else if(form==SOFT){
   block(a.at({0,-.732f,-.125f},-PI/2),STOOL,1.28f,1.206f,.16f,.261f,.068f);
   block(a.at({0,-.61f,-.125f},-PI/2),SEAT,1.287f,1.21f,.184f,.269f,.089f);
   block(a.at({0,.074f,-.626f},-.115f),STOOL,1.284f,1.425f,.163f,.32f,.068f);
   block(a.at({0,.142f,-.553f},-.115f),SEAT,1.252f,1.307f,.166f,.309f,.081f);
 }else{
   disk(a.at({0,-.627f,-.138f}),STOOL,.689f,.633f,.19f,.068f);
   Space back=a.at({0,.094f,-.667f},-.129f);
   for(int k=-2;k<=2;k++){
     float x=k*.242f;
     rod(back.pos({x,-.688f,0}),back.pos({x,.763f-x*x*.386f,0}),look==RIVIERA?.033f:.051f,STOOL);
   }
   block(back.at({0,.682f,0}),STOOL,1.355f,.316f,.139f,.149f,.056f);
 }
}
// s=1 puts the handle on the right, -1 on the left.
void cup(Space a,float s){
 if(look==VOXEL){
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
 if(look==VOXEL){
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
// A printed sheet or device display. uv spans the art.py atlas, so point() matches atlas pixels.
struct Sheet{
 Space at;float w,h;
 V point(float u,float v,float lift=0)const{return at.pos({(u-.5f)*w,(.5f-v)*h,lift});}
};
// Clipboard 1.76 by 2.19. b.k is the reading side. Use flat() to lay it on a table.
Sheet clipboard(Space b,Region r=art::whole){
 const float w=1.6f,h=2.f;
 block(b.at({0,0,.052f}),BOARD,1.758f,2.19f,.102f,look==VOXEL?.02f:.072f,.027f);
 block(b.at({0,0,.112f}),SAUCER,w,h,.03f,.02f,.006f);
 Sheet s={b.at({0,0,.1285f}),w,h};
 panel(s.at,w,h,PAGE,r.u0,r.v0,r.u1,r.v1);
 block(b.at({0,1.009f,.16f}),METAL,.585f,.166f,.045f,.037f,.016f);
 block(b.at({0,1.045f,.19f}),GLASS,.398f,.042f,.027f,.018f,.009f);
 return s;
}
// Phone .86 by 1.72. The display shows a region of the atlas, about 1 wide to 2.08 tall.
Sheet phone(Space b,Region r=art::whole){
 const float w=.78f,h=1.62f;bool cubic=look==VOXEL;
 block(b,METAL,.86f,1.72f,.1f,cubic?.02f:.13f,.02f);
 block(b.at({0,0,.02f}),BLACK,.845f,1.705f,.08f,cubic?.02f:.125f,.015f);
 Sheet s={b.at({0,0,.0615f}),w,h};panel(s.at,w,h,SCREEN,r.u0,r.v0,r.u1,r.v1);
 block(b.at({0,h*.5f-.075f,.063f}),BLACK,.2f,.05f,.012f,.024f,.004f);
 block(b.at({-.2f,.6f,-.06f}),PEN,.36f,.36f,.05f,.09f,.015f);
 for(int k:{-1,1})disk(b.at({-.2f+k*.07f,.6f+k*.07f,-.09f},PI/2),LENS,.065f,.065f,.03f);
 return s;
}
// Laptop resting on a surface at a.o, opening toward a.k. open is the lid angle in radians.
Sheet laptop(Space a,float open=1.92f,Region r=art::whole){
 const float w=2.3f,d=1.5f;
 block(a.at({0,.05f,0},-PI/2),METAL,w,d,.09f,look==VOXEL?.02f:.1f,.02f);
 for(int r=0;r<4;r++)for(int c=0;c<11;c++)
   block(a.at({-.96f+c*.192f,.097f,-.46f+r*.17f},-PI/2),BLACK,.16f,.14f,.016f,.025f,.005f);
 block(a.at({0,.096f,.46f},-PI/2),SAUCER,.74f,.4f,.008f,.04f,.003f);
 Space lid=a.at({0,.09f,-d*.5f},PI/2-open).at({0,d*.5f,0});
 block(lid,METAL,w,d,.07f,look==VOXEL?.02f:.1f,.02f);
 block(lid.at({0,0,.03f}),BLACK,w-.03f,d-.03f,.03f,.09f,.008f);
 Sheet s={lid.at({0,.02f,.0465f}),w-.2f,d-.2f};panel(s.at,s.w,s.h,SCREEN,r.u0,r.v0,r.u1,r.v1);
 return s;
}
// Pen or pencil with its nib at tip and its body running along dir.
void pen(V tip,V dir,float len=1.24f){
 V v=unit(dir);auto at=[&](float s){return tip+v*s;};
 if(look==VOXEL){link(tip,at(len),.092f,.092f,PEN);link(at(len-.08f),at(len+.004f),.104f,.104f,GOLD);return;}
 band(tip,at(.12f),.005f,.046f,GOLD);band(at(.12f),at(len),.044f,.049f,PEN,20);
 band(at(.158f),at(.186f),.048f,.049f,GOLD);band(at(len-.05f),at(len+.022f),.054f,.051f,GOLD);
}
