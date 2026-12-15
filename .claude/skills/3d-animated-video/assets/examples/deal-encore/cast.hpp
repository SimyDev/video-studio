// Four casts. People are modeled around a shared eye line and articulated shoulders.
float headLevel(bool b){return style==0?(b?1.94f:1.87f):style==1?(b?1.612f:1.648f):style==2?(b?1.54f:1.706f):(b?2.023f:1.942f);}
float shoulderSpan(bool b){return style==0||style==3?(b?.539f:.409f):style==1?.544f:.463f;}
float shoulderHeight(bool b){return style==0||style==3?(b?.953f:.896f):style==1?.671f:.702f;}
float blink(bool b){
 float s=b?pulse(.93,1.15)+pulse(3.58,3.76)+pulse(8.22,8.41)+pulse(10.22,10.42):
 pulse(.42,.621)+pulse(2.67,2.88)+pulse(7.53,7.76)+pulse(9.87,10.09);
 return sat(1-s);
}
void voxel(Space h,bool b){
 int skin=b?SKINB:SKINA, hair=b?HAIR:HAIR2;
 auto brick=[&](float x,float y,float z,float w,float d,float l,int m){box(h.at({x,y,z}),m,w,d,l);};
 brick(0,0,0,1.27f,1.18f,1.082f,skin);
 brick(0,-.593f,.012f,1.04f,.096f,.94f,skin);
 if(!b){
   brick(0,.06f,-.44f,1.39f,1.04f,.374f,hair);
   brick(0,.444f,.018f,1.389f,.344f,1.20f,hair);
   for(int i=-3;i<=3;i++)
    brick(i*.175f,.285f+.061f*cosf(i*2),.561f,.173f,.155f,.158f,hair);
   brick(0,.779f,-.03f,1.42f,.41f,1.29f,WINE);
   brick(0,1.009f,-.031f,1.194f,.132f,1.078f,WINE);
   brick(0,.519f,0,1.58f,.247f,1.478f,ACCENT);
   brick(0,.529f,.754f,.399f,.176f,.035f,IRIS);
   for(int k=-1;k<=1;k++)brick(k*.083f,.526f,.777f,.047f,k?.055f:.107f,.029f,COAT);
 }else{
   brick(0,.178f,-.514f,1.476f,1.403f,.438f,hair);
   brick(0,.606f,0,1.584f,.394f,1.26f,hair);
   brick(.103f,.862f,-.113f,1.17f,.195f,.96f,hair);
   for(int i=0;i<5;i++)brick(-.61f+i*.244f,.42f+i*.047f,.601f,.247f,.205f,.121f,hair);
   brick(-.246f,.867f,-.415f,.776f,.411f,.64f,hair);
   brick(-.246f,1.128f,-.415f,.579f,.122f,.424f,hair);
   brick(0,.06f,.623f,.188f,.067f,.082f,IRIS);
 }
 for(int s:{-1,1}){
   brick(s*.68f,-.071f,.006f,.17f,.288f,.26f,skin);
   brick(s*.667f,.235f,-.102f,.144f,.40f,.939f,hair);
   brick(s*.281f,.19f+.037f*talking(b),.555f,.203f,.053f,.033f,b?PEN:IRIS);
   brick(s*.266f+.028f*(b?-1:1),.021f,.555f,.114f,.042f+.139f*blink(b),.049f,IRIS);
   if(blink(b)>.65f)brick(s*.266f+.028f*(b?-1:1),.076f,.587f,.045f,.038f,.012f,LIGHT);
   if(b){
     brick(s*.41f,-.201f,.549f,.231f,.084f,.017f,BLUSH);
     for(int k:{-1,1}){
       brick(s*.32f,.027f+k*.195f,.646f,.52f,.049f,.076f,BLACK);
       brick(s*.32f+k*.232f,.027f,.646f,.056f,.39f,.076f,BLACK);
     }
     brick(s*.65f,.093f,.39f,.052f,.071f,.58f,BLACK);
     brick(s*.724f,-.239f,.083f,.105f,.146f,.111f,GOLD);
   }else{
     brick(s*.76f,-.021f,.034f,.154f,.456f,.438f,IRIS);
     brick(s*.858f,-.022f,.034f,.091f,.31f,.318f,TRIM);
     brick(s*.916f,-.021f,.034f,.021f,.138f,.14f,COAT);
     brick(s*.812f,.636f,.031f,.098f,.929f,.159f,BLACK);
     brick(s*.638f,1.084f,.031f,.349f,.103f,.158f,BLACK);
   }
 }
 if(!b)brick(0,1.13f,.031f,1.11f,.114f,.161f,BLACK);
 brick(0,-.118f,.598f,.129f,.098f,.14f,skin);
 brick(0,-.33f,.552f,.288f,.054f+talking(b)*.114f,.029f,LIPS);
 for(int s:{-1,1})brick(s*.159f,-.296f,.557f,.058f,.051f,.028f,LIPS);
}
void woodHead(Space h,bool b){
 int skin=b?SKINB:SKINA,hair=b?HAIR:HAIR2;
 float w=b?.655f:.601f;
 revolved(h,skin,{{0,-.59f,0},{w*.61f,-.589f,.366f},{w*.91f,-.492f,.554f},{w,-.336f,.609f},{w,.464f,.607f},{w*.897f,.576f,.499f},{.203f,.638f,.222f},{0,.64f,0}},44);
 if(b){
   // Rounded black bob with a scalloped fringe.
   oval(h.at({0,.125f,-.239f}),hair,.797f,.837f,.682f,36);
   disk(h.at({0,.502f,0}),hair,.736f,.682f,.431f,.157f);
   oval(h.at({0,.63f,-.031f}),hair,.689f,.342f,.651f,28);
   for(int i=-3;i<=3;i++)oval(h.at({.163f*i,.402f-.007f*i,.546f-.024f*i*i}),hair,.158f,.133f,.116f);
   for(int s:{-1,1}){
     oval(h.at({s*.64f,-.045f,-.016f},0,s*.124f),hair,.19f,.634f,.433f,24);
     disk(h.at({s*.672f,-.286f,.405f},PI/2),GOLD,.095f,.095f,.056f);
   }
   ring(h.at({0,.337f,0},PI*.5f),.71f,.683f,.038f,WINE);
   for(int i=0;i<5;i++)ball(h.pos({-.514f+.104f*cosf(i*2*PI/5),.385f+.104f*sinf(i*2*PI/5),.546f}),.087f,SHIRT);
   ball(h.pos({-.508f,.388f,.608f}),.079f,GOLD);
 }else{
   disk(h.at({0,.591f,0}),COAT2,.684f,.664f,.408f,.145f);
   oval(h.at({0,.716f,-.031f}),COAT2,.645f,.324f,.614f,34);
   ball(h.pos({0,1.077f,-.023f}),.147f,WINE,20);
   disk(h.at({0,.458f,0}),COAT,.742f,.717f,.242f,.049f);
   for(int i=0;i<34;i++){
     float f=i*PI/17;band(h.pos({.74f*sinf(f),.387f,.713f*cosf(f)}),h.pos({.74f*sinf(f),.534f,.713f*cosf(f)}),.011f,.011f,COAT2,7);
   }
   for(int s:{-1,1}){
    disk(h.at({s*.605f,-.049f,0},PI/2),skin,.142f,.175f,.199f);
    oval(h.at({s*.558f,-.22f,.096f}),hair,.105f,.553f,.206f);
   }
   disk(h.at({0,-.555f,.034f}),hair,.657f,.634f,.593f,.199f);
   for(int i=-3;i<=3;i++)oval(h.at({i*.157f,-.594f,.544f-.022f*i*i}),hair,.139f,.247f,.118f,14);
 }
 for(int s:{-1,1}){
   Space eye=turnY(h.at({s*.247f,.034f,.56f}),s*.405f);
   oval(eye.at({b?-.023f:.024f,0,.008f}),IRIS,.044f,.01f+.071f*blink(b),.027f,18);
   oval(turnY(h.at({s*.401f,-.133f,.481f}),s*.665f),BLUSH,.106f,.089f,.021f);
   rod(eye.pos({-.068f,.147f+s*.008f,0}),eye.pos({.068f,.147f-s*.008f,0}),.018f,hair);
   if(!b){
     ring(eye.at({0,0,.074f}),.207f,.195f,.019f,BLACK);
     rod(eye.pos({s*.19f,.04f,.069f}),h.pos({s*.681f,.059f,.041f}),.018f,BLACK);
     oval(h.at({s*.118f,-.266f,.668f},0,-s*.238f),hair,.202f,.072f,.071f,19);
   }
 }
 if(!b)rod(h.pos({-.068f,.055f,.72f}),h.pos({.068f,.055f,.72f}),.016f,BLACK);
 oval(h.at({0,-.065f,.625f}),b?SKINB:BLUSH,b?.069f:.101f,b?.063f:.096f,b?.072f:.114f,22);
 float y=b?-.265f:-.372f,z=b?.599f:.671f;
 arc(h.pos({-.113f,y,z}),h.pos({0,y-.092f,.05f+z}),h.pos({.113f,y,z}),.019f,LIPS);
 if(talking(b)>.02f)oval(h.at({0,y-.037f,z+.012f}),LIPS,.092f,.015f+.052f*talking(b),.036f);
}
// A curved profile is shared by the two fashion casts. Hair, brows, jaw and features vary.
void portrait(Space h,bool b){
 bool night=style==3;
 int skin=b?SKINB:SKINA,hair=b?HAIR:HAIR2;
 float w=b?(night?.453f:.472f):(night?.423f:.417f),z=b?.463f:.443f;
 int count=night?44:14;
 revolved(h,skin,{{0,-.625f,0},{w*.47f,-.616f,z*.62f},{w*(b?.86f:.71f),-.483f,z*.85f},{w*.939f,-.261f,z*.969f},{w,-.072f,z},{w,.247f,z*.973f},{w*.827f,.451f,z*.802f},{w*.527f,.587f,z*.58f},{0,.647f,0}},count);
 for(int s:{-1,1}){
   oval(h.at({s*w,-.071f,-.017f},-.14f),skin,.089f,.147f,.063f,17);
   if(!b){
    ball(h.pos({s*(w+.032f),-.162f,.034f}),.048f,night?SHIRT:GOLD,17);
    if(night){
     rod(h.pos({s*(w+.032f),-.196f,.034f}),h.pos({s*(w+.032f),-.341f,.041f}),.012f,GOLD);
     oval(h.at({s*(w+.032f),-.387f,.041f}),GOLD,.046f,.081f,.042f);
    }else ring(turnY(h.at({s*(w+.036f),-.331f,.011f}),s*.984f),.148f,.171f,.018f,GOLD,24);
   }
 }
 if(!b&&!night){
   oval(h.at({0,.276f,-.262f}),HAIR2,.661f,.761f,.613f,15);
   for(int i=0;i<55;i++){
    float c=1-2*(i+.5f)/55,s=sqrtf(1-c*c),a=2.399964f*i;
    V p={.638f*s*cosf(a),.297f+.711f*c,-.31f+.624f*s*sinf(a)};
    if(p.z>.024f&&p.y<.487f)continue;
    float r=.173f+.087f*sq(sinf(i*1.24f));
    oval(h.at(p),i%3?HAIR2:SHADE,r,r*1.06f,r,9);
   }
   oval(h.at({0,.49f,-.019f}),hair,.524f,.287f,.481f,15);
   ring(h.at({0,.336f,-.062f},1.88f),.519f,.524f,.046f,WINE,29);
 }else if(!b){
   // Sculpted finger waves, swept across the temple.
   oval(h.at({0,.013f,-.207f}),hair,.546f,.766f,.465f,32);
   for(int s:{-1,1}){
     for(int j=0;j<4;j++){
       float f=j*.79f;
       oval(h.at({s*(.379f+.073f*sinf(f)),.437f-.242f*j,-.088f-.14f*j*.4f},.514f,-.32f*s),hair,.158f,.279f,.329f);
     }
     oval(h.at({s*.328f,-.531f,-.267f},-.3f),hair,.224f,.191f,.363f,24);
   }
   for(int i=0;i<4;i++)
    oval(h.at({-.128f+i*.045f,.429f+.071f*i,.299f-.109f*i},-.275f,.315f),hair,.382f,.141f,.18f,26);
   oval(h.at({.315f,.377f,.183f},-.135f,-.678f),hair,.263f,.133f,.213f,28);
   for(int i=0;i<3;i++)ball(h.pos({.447f,.256f-.048f*i,.227f}),.032f,GOLD);
 }else{
   oval(h.at({0,.119f,-.182f}),hair,w*1.079f,.616f,.417f,count);
   oval(h.at({0,.492f,-.022f}),hair,.496f,.267f,.481f,count);
   for(int s:{-1,1}){
     oval(h.at({s*w*.936f,.215f,.041f},-.188f),hair,.087f,.237f,.243f,count);
     if(night)oval(h.at({s*w*.967f,.161f,.098f},-.36f),METAL,.081f,.184f,.161f,23);
   }
   if(!night){
     for(int k=0;k<4;k++)
       oval(h.at({-.167f+.051f*k,.513f+.058f*k,.274f-.144f*k},-.2f,.344f),hair,.367f,.163f,.23f,13);
   }else{
     for(int i=-3;i<=3;i++)
       oval(h.at({.121f*i,.548f-.009f*i*i,.079f},-.337f),hair,.124f,.214f,.400f,26);
   }
 }
 for(int s:{-1,1}){
   float u=s*.166f;Space e=turnY(h.at({u,.003f,z*.925f}),s*.394f);
   float height=blink(b);
   float aim=b?-.019f:.019f;
   oval(e.at({0,0,.004f},0,s*.072f),SHIRT,.099f,.006f+.045f*height,.014f,16);
   oval(e.at({aim,0,.016f}),IRIS,.038f,.004f+height*.046f,.012f,13);
   if(height>.55f)ball(e.pos({aim-.011f,.011f,.029f}),.009f,LIGHT,9);
   arc(e.pos({s*-.081f,0,.009f}),e.pos({s*.008f,height*.085f,.024f}),e.pos({s*(b?.098f:.137f),.019f,.001f}),b?.009f:.012f,IRIS);
   float l=.111f+.031f*(pulse(2.95,3.76)+pulse(8.16,9.26)+pulse(9.76,10.51));
   arc(e.pos({s*-.109f,l-.012f,.007f}),e.pos({s*.008f,l+.068f,.031f}),e.pos({s*.126f,l+.012f,-.004f}),b?.023f:.016f,night&&!b?HAIR:hair);
 }
 revolved(h.at({0,-.065f,z*.954f},-.354f),skin,{{0,-.144f,0},{.077f,-.094f,.084f},{.052f,-.045f,.093f},{.028f,.171f,.021f},{0,.19f,0}},night?22:9);
 float smile=.026f+.036f*(b?ease(timeS,9.63f,10.31f):ease(timeS,9.84f,10.32f));
 float y=-.296f,zc=z*.952f;
 int lip=b?LIPS:WINE;
 arc(h.pos({-.139f,y+smile,zc-.022f}),h.pos({0,y-.052f,zc+.037f}),h.pos({.139f,y+smile,zc-.022f}),b?.014f:.022f,lip);
 oval(h.at({0,y-.011f,zc+.009f},.176f),lip,.099f,.019f+.044f*talking(b),.026f);
 if(talking(b)>.12f)oval(h.at({0,y-.002f,zc+.027f},.166f),LIPS,.076f,.009f+.034f*talking(b),.012f);
 if(b&&!night)for(int s:{-1,1})oval(h.at({s*.082f,-.219f,zc-.009f},0,-s*.229f),hair,.101f,.039f,.052f,14);
 if(!b&&!night)for(int s:{-1,1})for(int j=0;j<3;j++){
   float f=.501f+.098f*j;
   ball(h.pos({w*s*sinf(f),-.093f+.018f*(j%2),z*cosf(f)}),.011f,FRECKLE,9);
 }
}
void head(Space h,bool b){
 if(style==1)voxel(h,b);
 else if(style==2)woodHead(h,b);
 else portrait(h,b);
}
void wardrobe(Space a,bool b){
 int skin=b?SKINB:SKINA,m=b?APRON:COAT;
 float w=shoulderSpan(b),y=shoulderHeight(b);
 if(style==1){
   box(a.at({0,.206f,0}),m,1.045f,1.351f,.73f);
   box(a.at({0,.98f,0}),skin,.438f,.36f,.399f);
   if(!b){
     box(a.at({0,.363f,.38f}),BLACK,.21f,1.038f,.052f);
     box(a.at({0,.521f,.411f}),TRIM,.069f,.141f,.023f);
     for(int i:{-1,1}){
       box(a.at({i*.278f,.843f,.226f}),COAT2,.401f,.197f,.453f);
       box(a.at({i*.307f,.211f,.385f}),COAT2,.24f,.229f,.073f);
     }
   }else{
     box(a.at({0,.018f,.387f}),SHIRT,.729f,1.002f,.068f);
     for(int i:{-1,1}){
      box(a.at({i*.259f,.678f,.386f}),SHIRT,.136f,.428f,.081f);
      box(a.at({i*.26f,.482f,.445f}),GOLD,.085f,.086f,.035f);
      box(a.at({i*.066f,.225f,.437f}),WINE,.165f,.133f,.029f);
     }
     box(a.at({0,.126f,.438f}),WINE,.143f,.084f,.03f);
   }
   return;
 }
 band(a.pos({0,y-.086f,0}),a.pos({0,headLevel(b)-.32f,0}),style==2?.241f:.17f,style==2?.24f:.133f,skin);
 if(style==2){
   revolved(a,m,{{0,-.55f,0},{.508f,-.543f,.448f},{.58f,-.411f,.468f},{.58f,-.255f,.457f},{.533f,.642f,.384f},{.45f,.82f,.347f},{.35f,.94f,.301f},{0,.981f,0}},36);
   if(!b){
    disk(a.at({0,.853f,0}),WINE,.488f,.439f,.177f,.079f);
    block(a.at({-.209f,.627f,.37f},-.078f,-.222f),WINE,.196f,.598f,.095f,.058f,.046f);
    for(int j=0;j<3;j++)disk(a.at({0,.194f+.222f*j,.426f-.014f*j},PI/2),GOLD,.046f,.046f,.042f);
   }else{
    for(int i:{-1,1}){
     oval(a.at({i*.132f,.81f,.337f},.125f,i*.398f),SHIRT,.17f,.124f,.061f);
     rod(a.pos({i*.283f,.336f,.41f}),a.pos({i*.313f,.888f,.23f}),.038f,GOLD);
    }
    block(a.at({0,-.017f,.418f}),WINE,.734f,.862f,.09f,.127f,.039f);
   }
   return;
 }
 revolved(a,m,{{0,-.57f,0},{w*1.136f,-.51f,.361f},{w*1.055f,-.253f,.34f},{w*.879f,.106f,.283f},{w*1.015f,.667f,.344f},{w*1.076f,y-.021f,.316f},{w*.914f,y+.101f,.251f},{.161f,y+.161f,.151f},{0,y+.145f,0}},style==3?36:13);
 if(b||style==3){
   Space q=a.at({0,0,.341f},.012f);
   int panel=b?SHIRT:SKINA;
   Mold({{-.234f,y+.121f},{.234f,y+.121f},{0,b?.271f:.508f}},.058f,.013f).draw(q,panel);
   for(int s:{-1,1}){
     Space f=q.at({0,0,.042f}); f.i=f.i*s;
     Mold({{0,.28f},{.341f,y-.138f},{.252f,y-.065f},{.356f,y-.02f},{.186f,y+.133f}},.038f,.009f).draw(f,b?SEAT:COAT2);
     if(b&&style==3)oval(q.at({s*.09f,.953f,.079f},0,s*.14f),WINE,.107f,.08f,.043f);
   }
   if(b&&style==3)ball(q.pos({0,.958f,.104f}),.051f,WINE);
   if(!b){
      for(int i=0;i<=16;i++){
       float x=i/8.f-1;ball(q.pos({x*.212f,.789f+.217f*x*x,.084f}),.027f,SHIRT);
      }
   }
   for(int j=0;j<3&&b;j++)ball(q.pos({.014f,.075f+j*.206f,.052f}),.03f,GOLD);
   block(q.at({.317f,.639f,.051f},0,.091f),style==0?WINE:GOLD,.147f,.038f,.029f,.01f,.005f);
 }else{
   disk(a.at({0,1.056f,0}),WINE,.245f,.221f,.125f,.037f);
   ball(a.pos({.174f,1.028f,.158f}),.105f,WINE);
   Mold({{.139f,1.086f},{.263f,1.042f},{.381f,.684f},{.251f,.748f}},.04f,.011f).draw(a.at({0,0,.306f}),WINE);
   for(int i=0;i<3;i++)band(a.pos({0,.174f*i-.156f,0}),a.pos({0,.174f*i-.107f,0}),.427f-i*.015f,.424f-i*.015f,SHIRT);
 }
}
void sleeve(V a,V e,V w,int m,int cuff){
 V u=unit(w-e);
 if(style==1){
   link(a,e,.343f,.339f,m);link(e,w,.322f,.332f,m);box({e},m,.341f,.314f,.346f);
   link(w-u*.15f,w,.343f,.354f,cuff);
 }else if(style==2){
   for(V f:{a,e,w}){
    ball(f,f.y==w.y?.138f:.183f,WOOD,22);
    disk(axis(f+V{0,0,.151f},{0,0,1}),GOLD,.058f,.058f,.053f,.013f);
   }
   band(a,e,.179f,.154f,m);band(e,w,.16f,.118f,m);band(w-u*.15f,w-u*.079f,.134f,.121f,cuff);
 }else{
   bool bare=style==0&&m==COAT;
   if(bare)m=SKINA;
   float s=bare?.775f:1;
   band(a,e,.159f*s,.13f*s,m);ball(a,.161f*s,m,16);ball(e,.132f*s,m,14);
   band(e,w,.135f*s,.092f*s,m);
   band(w-u*.098f,w,.107f*s,.109f*s,bare?GOLD:cuff);
   if(!bare)ball(w-u*.072f+V{0,0,.101f},.028f,GOLD);
 }
}
void palm(V p,V dir,V up,int skin,float open){
 V f=unit(dir),side=unit(cross(up,f)),normal=unit(cross(f,side));
 Space a={p,side,normal,f};
 if(style==1){box(a.at({0,0,.111f}),skin,.336f,.234f,.355f);box(a.at({.179f,.054f,.074f}),skin,.102f,.154f,.169f);return;}
 if(style==2){oval(a.at({0,0,.141f}),skin,.166f,.122f,.209f);ball(a.pos({.127f,.071f,.109f}),.077f,skin);return;}
 oval(a.at({0,0,.072f}),skin,.114f,.059f,.139f,18);
 for(int j=0;j<4;j++){
   float x=(j-1.5f)*.052f;
   float z=.329f-.034f*abs(j-1);
   rod(a.pos({x,0,.127f}),a.pos({x*(1+.297f*open),.052f*open,z}),.029f,skin,9);
 }
 rod(a.pos({.066f,.022f,.037f}),a.pos({.146f,.031f+open*.07f,.16f}),.043f,skin,12);
}
