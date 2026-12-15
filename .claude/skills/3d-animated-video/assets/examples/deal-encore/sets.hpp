// Stage construction. The rear scenery passes through a separate lens blur.
void seat(Space a){
 for(int s:{-1,1})for(int t:{-1,1}){
   V end=a.pos({s*.512f,-2.083f,t*.439f-.117f}),top=a.pos({s*.404f,-.685f,t*.307f-.117f});
   if(style==1)link(end,top,.136f,.135f,BLACK);
   else{band(end,top,style==2?.093f:.043f,style==2?.111f:.061f,style==2?WOOD:BORDER);ball(end,.054f,GOLD);}
 }
 if(style==1){
   box(a.at({0,-.666f,-.127f}),SEAT,1.29f,.274f,1.2f);
   box(a.at({0,.129f,-.632f}),STOOL,1.264f,1.312f,.213f);
   for(int i=0;i<4;i++)box(a.at({0,.273f*i-.183f,-.508f}),SEAT,1.29f,.221f,.058f);
 }else if(style==3){
   disk(a.at({0,-.668f,-.142f}),GOLD,.731f,.693f,.13f);
   disk(a.at({0,-.577f,-.142f}),WINE,.727f,.69f,.182f,.086f);
   for(int i=-3;i<=3;i++){
    float r=i*.186f;
    block(a.at({r,.092f+.126f*cosf(i),-.705f+.6f*r*r},-.141f),WINE,.203f,1.598f,.253f,.095f,.086f);
   }
 }else{
   disk(a.at({0,-.627f,-.138f}),STOOL,.689f,.633f,.19f,.068f);
   Space back=a.at({0,.094f,-.667f},-.129f);
   for(int k=-2;k<=2;k++){
     float x=k*.242f;
     rod(back.pos({x,-.688f,0}),back.pos({x,.763f-x*x*.386f,0}),style==0?.033f:.051f,STOOL);
   }
   block(back.at({0,.682f,0}),STOOL,1.355f,.316f,.139f,.149f,.056f);
 }
 for(int k:{-1,1}){
   V hip=a.pos({k*.233f,-.356f,.021f}),knee=a.pos({k*.215f,-.417f,1.011f}),ankle=a.pos({k*.243f,-1.818f,.797f+k*.181f});
   Space ft={ankle,a.i,a.j,a.k};
   if(style==1){
    link(hip,knee,.39f,.393f,PANTS);link(knee,ankle,.336f,.376f,PANTS);
    box(ft.at({0,-.092f,.104f}),SHOES,.387f,.261f,.678f);
    box(ft.at({0,-.233f,.101f}),SHIRT,.411f,.09f,.688f);
   }else{
    float r=style==2?.221f:.173f;
    rod(hip,knee,r,PANTS,15);band(knee,ankle,r,.13f,PANTS);
    if(style==2){ball(knee,r,WOOD);band(ankle,ankle+V{0,.223f,0},.148f,.144f,SHIRT);}
    oval(ft.at({0,-.135f,.166f}),SHOES,.194f,.141f,.378f,19);
    block(ft.at({0,-.247f,.165f},-PI/2),BORDER,.383f,.733f,.068f,.159f,.027f);
   }
 }
}
void desk(){
 Space a;
 if(style==1){
   box(a.at({0,-.111f,0}),BORDER,4.16f,.229f,3.461f);
   box(a.at({0,-.058f,0}),TABLE,4.181f,.123f,3.479f);
   box(a.at({0,-.179f,0}),ACCENT,4.172f,.033f,3.475f);
   for(int k:{-1,1})box(a.at({k*1.249f,-1.124f,0}),PEN,.232f,2.f,2.68f);
 }else{
   disk(a.at({0,-2.042f,0}),BORDER,.891f,.807f,.128f,.039f);
   band({0,-2.014f,0},{0,-.148f,0},style==2?.519f:.27f,.188f,BORDER,32);
   disk(a.at({0,-.141f,0}),BORDER,2.196f,1.958f,.213f,.044f,80);
   disk(a.at({0,-.058f,0}),TABLE,2.22f,1.98f,.113f,.024f,80);
   if(style==3||style==0){
    disk(a.at({0,-.173f,0}),GOLD,2.201f,1.963f,.026f,.007f,80);
    ring(a.at({0,-.001f,0},PI/2),2.125f,1.883f,.008f,GOLD,70);
   }
 }
 cameraProp(turnY({{-1.391f,0,.919f}},.138f));
 cup({{1.492f,0,-.99f}},1);cup({{-1.432f,0,-.988f}},-1);
 folio();
}
// Scenic flats, columns and tiny practical lights.
void deco(Space a){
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
void coast(Space a){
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
 if(style==0)coast(a);
 if(style==1)arcade(a);
 if(style==2)atelier(a);
 if(style==3)deco(a);
}
