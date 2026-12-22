// 着色器：G-Buffer 起稿 → 勾线、渲染、设色、做旧
'use strict';
const S = Q.S = {};
const NOISE = `
uniform sampler2D uNoise;
vec4 nz4(vec2 p){ p=p-.5; vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return textureLod(uNoise,(i+f+.5)/256.,0.); }
float nz(vec2 p){ return nz4(p).r; }
float fbm(vec2 p){ vec4 a=nz4(p),b=nz4(p*2.07+17.3),c=nz4(p*4.3+3.1); return a.r*.54+b.g*.29+c.b*.17; }
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
`;
const PAT = `
// 抗锯齿墨线：周期 per，线宽 w（米）；远看自动化为淡墨
float L(float x,float per,float w){ float fw=max(fwidth(x),1e-5); float d=abs(fract(x/per-.5)-.5)*per; float ww=max(w,fw*.9); float a=(1.-smoothstep(ww*.5-fw*.5,ww*.5+fw*.5,d))*min(1.,w/ww); return mix(a,w/per,smoothstep(.3,.75,fw/per)); }
float one(float x,float w){ float fw=max(fwidth(x),1e-5); float ww=max(w,fw*.9); return (1.-smoothstep(ww*.5-fw*.5,ww*.5+fw*.5,abs(x)))*min(1.,w/ww); }
`;
const GOUT = `
layout(location=0) out vec4 oCol; layout(location=1) out vec4 oDat; layout(location=2) out vec4 oExt;
vec2 enc(vec3 n){ n/=abs(n.x)+abs(n.y)+abs(n.z); vec2 e=n.z>=0.?n.xy:(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.); return e*.5+.5; }
void emit(vec3 c,vec3 n,float id,float edge,float em){ float i=mod(floor(id+.5),65521.); oCol=vec4(clamp(c,0.,1.),1.); oDat=vec4(enc(n),mod(i,256.)/255.,floor(i/256.)/255.); oExt=vec4(em,edge,0.,1.); }
`;
const WIND = `
uniform float uT,uWind;
vec3 windOff(vec3 p,float s){ float a=sin(uT*1.1+p.x*.35+p.z*.27)+.5*sin(uT*2.3+p.x*.9+p.y*.8)+.25*sin(uT*4.1+p.z*2.+p.y); return vec3(.55+.6*a,-.06*abs(a),.35*a)*s*uWind; }
`;

// ---------- 房舍、树木、舟车、牲畜 共用 ----------
S.uberVS = `
in vec3 aPos; in vec4 aNor; in vec4 aCol; in vec2 aUv; in vec4 aMat; in vec4 aRig;
in vec4 iPos; in vec4 iP0; in vec4 iCA;
uniform mat4 uVP; uniform float uMinR;
${WIND}
out vec3 vN; out vec4 vC; out vec2 vUv; flat out float vM; flat out float vId; out vec3 vW; out vec3 vLp;
void rx(inout vec3 p,inout vec3 n,vec2 pv,float a){ float c=cos(a),s=sin(a); p.yz-=pv; p.yz=vec2(p.y*c+p.z*s,-p.y*s+p.z*c); p.yz+=pv; n.yz=vec2(n.y*c+n.z*s,-n.y*s+n.z*c); }
void main(){
  vec3 p=aPos,n=aNor.xyz; vC=aCol; vLp=aPos;
  float tr=max(uMinR-aMat.w,0.); p+=n*tr;
  float k=floor(aRig.w+.001), ph=iP0.x+fract(aRig.w+.001)*6.28318, amp=iP0.y;
  if(k==1.){ rx(p,n,aRig.xz,amp*sin(ph)); }
  else if(k==2.){ rx(p,n,aRig.yz,-amp*1.5*max(0.,cos(ph))); rx(p,n,aRig.xz,amp*sin(ph)); }
  else if(k==3.){ rx(p,n,aRig.yz,-iP0.x); }
  else if(k==4.){ rx(p,n,aRig.yz,-.07*sin(iP0.x*2.)*min(1.,amp*3.)-.05*sin(uT*.7+iPos.x)); }
  else if(k==5.){ float a=.25*sin(uT*2.+iPos.x*3.)*clamp(aRig.y-p.y,0.,1.); p.x+=a; }
  else if(k==6.){ rx(p,n,aRig.yz,iP0.y); }
  else if(k==7.){ float a=.22*sin(uT*1.6+iPos.x); float s=sin(a),c=cos(a); p.xz-=aRig.xz; p.xz=vec2(p.x*c+p.z*s,-p.x*s+p.z*c); p.xz+=aRig.xz; }
  else if(k==8.){ float a=.75*sin(iP0.x)*sign(p.x); float s=sin(a),c=cos(a); p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c); }
  else if(k==9.){ float q=aRig.x; float o=sin(q*5.-uT*4.5+aRig.y)*.11*q*uWind; p+=vec3(n.x,0.,n.z)*o; p.y+=.03*q*sin(uT*3.+aRig.y); }
  if(k==1.||k==2.) { if(iP0.y<.02&&aRig.w<0.) p.y=0.; }
  // 摇晃（船）
  if(iP0.z!=0.||iP0.w!=0.){ float c=cos(iP0.w),s=sin(iP0.w); p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c); c=cos(iP0.z);s=sin(iP0.z); p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c); }
  float ch=cos(iPos.w),sh=sin(iPos.w);
  p.xz=vec2(p.x*ch+p.z*sh,-p.x*sh+p.z*ch); n.xz=vec2(n.x*ch+n.z*sh,-n.x*sh+n.z*ch); p+=iPos.xyz;
  if(aMat.z>0.) p+=windOff(p,aMat.z);
  if(aCol.a>.55&&aCol.a<.65) vC=vec4(aCol.rgb*iCA.rgb,1.);
  vN=n; vUv=aUv; vM=aMat.x; vId=aMat.y+iCA.w; vW=p; gl_Position=uVP*vec4(p,1.);
}`;
S.uberFS = `
in vec3 vN; in vec4 vC; in vec2 vUv; flat in float vM; flat in float vId; in vec3 vW; in vec3 vLp;
uniform sampler2D uAtlas; uniform float uNightE;
${NOISE}${PAT}${GOUT}
void main(){
  vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n;
  vec3 c=vC.rgb; float e=vC.a>.05?1.:0., em=0.; int m=int(vM+.5); vec2 u=vUv; float id=vId;
  vec4 N=nz4(u*3.+vId*.37);
  if(m==1){ // 瓦
    float s=abs(fract(u.x/.26)-.5)*2.; c*=mix(1.12,.80,s*s);
    c*=1.-.62*L(u.x,.26,.035); float row=floor(u.x/.26); float br=nz(vec2(row*1.7,u.y*1.3));
    c*=1.-.38*L(u.y+.12*mod(row,2.),.34,.03)*smoothstep(.75,.3,s)*step(.25,br);
    c*=.86+.28*fbm(u*.7+vId); c=mix(c,vec3(.52,.55,.42),.25*smoothstep(.6,.8,nz(u*.9+vId*.7)));
  } else if(m==2){ // 茅草
    float a=nz(vec2(u.x*9.,u.y*1.1+vId)),b=nz(vec2(u.x*22.+7.,u.y*2.3)); c*=.80+.35*a; c*=1.-.45*smoothstep(.62,.8,b); c*=1.-.35*L(u.y+.25*a,.62,.05);
  } else if(m==3){ c*=1.-.5*L(u.x,.24,.02); c*=.88+.22*nz(vec2(floor(u.x/.24)*3.1,vId)); c*=1.-.25*smoothstep(.62,.82,nz(vec2(u.x*26.,u.y*1.7+vId))); }
  else if(m==4){ float r=floor(u.y/.14); c*=1.-.42*max(L(u.y,.14,.016),L(u.x+.17*mod(r,2.),.34,.016)); c*=.82+.3*h21(vec2(floor((u.x+.17*mod(r,2.))/.34),r)); c*=.88+.24*fbm(u*.6+vId); }
  else if(m==5||m==21){ // 格子窗：纸 + 棂
    float g=max(L(u.x,.17,.03),L(u.y,.17,.03)); float fr=max(L(u.x,1.02,.09),0.); vec3 paper=vec3(.96,.93,.84); em=.75*(1.-g)*step(.35,h21(vec2(vId,3.))); c=mix(paper,c*.9,max(g,fr)); }
  else if(m==6){ c*=.93+.1*fbm(u*.8+vId); c*=1.-.12*smoothstep(.5,0.,u.y)*fbm(u*3.); }
  else if(m==7){ float a=fbm(vec2(u.x*1.2+u.y*.9,u.y*.35)*2.2+vId); float st=nz(vec2(u.x*9.+a*6.,u.y*1.4)); c*=.80+.35*a; c*=1.-.5*smoothstep(.60,.78,st); }
  else if(m==8){ float a=nz(vec2(u.x*14.+3.*nz(u*1.5+vId),u.y*2.2)); c*=.82+.25*nz(u*2.+vId); c*=1.-.6*smoothstep(.56,.74,a); float kn=nz(u*vec2(2.6,1.7)+vId*3.); c*=1.-.6*smoothstep(.80,.88,kn)*(1.-smoothstep(.88,.95,kn)); }
  else if(m==9){ vec2 q=u*2.-1.; float w=1.-q.x*q.x; if(abs(q.y)>w*.95) discard; c*=.82+.36*fract(vId*.618+vLp.x*3.7); }
  else if(m==20){ c*=.85+.3*nz(vLp.xy*3.); }
  else if(m==10){ float a=L(u.x+u.y,.16,.022),b=L(u.x-u.y,.16,.022); c*=1.-.42*max(a,b); c*=1.-.45*L(u.y,1.1,.05); c*=.9+.18*fbm(u*2.+vId); }
  else if(m==11){ vec4 t=texture(uAtlas,u); c=t.rgb; em=.10; }
  else if(m==12){ vec4 t=texture(uAtlas,u); c=mix(c,t.rgb,t.a); }
  else if(m==13){ c=mix(c,vec3(.95,.9,.8),step(.5,fract(u.x/.5))*.85); }
  else if(m==14){ c*=.90+.16*nz(vec2(u.x*3.,u.y*3.)+vId); c*=1.-.35*smoothstep(.62,.8,nz(vec2(u.x*30.+vId,u.y*1.8))); }
  else if(m==15){ c*=1.-.35*max(L(u.y,.55,.02),L(u.x+.4*mod(floor(u.y/.55),2.),1.1,.02)); c*=.9+.18*fbm(u*1.3+vId); }
  else if(m==16){ float a=nz(vLp.xy*14.+vId),b=nz(vLp.zy*14.+vId); c*=.7+.5*a; c=mix(c,vec3(.95,.83,.55),step(.72,b)*.6); }
  else if(m==23){ vec2 p=vW.xz; float f=fbm(p*.5),g=nz(p*vec2(9.,5.)); c=mix(vec3(.93,.88,.76),c,smoothstep(.35,.6,f)); c*=.94+.12*nz(p*2.); c*=1.-.35*smoothstep(.72,.8,g)*smoothstep(.4,.6,f); }
  else if(m==17){ em=1.; c*=1.-.35*L(u.x,.1,.012); }
  else if(m==18){ vec2 g=floor(u/.045); c*=.86+.22*mod(g.x+g.y,2.)*(1.-smoothstep(.3,.8,fwidth(u.x)/.045)); c*=1.-.3*L(u.y,.045,.008); }
  else if(m==19){ em=.45*step(.3,h21(vec2(vId,1.))); c*=.9+.2*nz(u*2.); }
  if(vC.a>.2&&vC.a<.35) e=.45;
  emit(c,n,id,e,em);
}`;

// ---------- 人物 ----------
S.manVS = `
in vec3 aPos; in vec4 aNor; in vec4 aCol; in vec2 aUv; in vec4 aMat; in vec4 aRig; // rig: part,acc,group,-
in vec4 iPos; in vec4 iP0; in vec4 iP1; in vec4 iP2; in vec4 iCA; in vec4 iCB; in vec4 iLook; // look: mask,robe,skin,seed
uniform mat4 uVP; uniform float uMinR,uT,uRainU;
out vec3 vN; out vec4 vC; out vec2 vUv; out vec3 vL; flat out float vM; flat out float vId; flat out int vPart; flat out vec4 vLook; flat out vec3 vRobe; flat out vec3 vSec;
const float HY=.84,KY=.45,SY=1.36,EY=1.09;
void rx(inout vec3 p,inout vec3 n,vec2 pv,float a){ float c=cos(a),s=sin(a); p.yz-=pv; p.yz=vec2(p.y*c+p.z*s,-p.y*s+p.z*c); p.yz+=pv; n.yz=vec2(n.y*c+n.z*s,-n.y*s+n.z*c); }
void rz(inout vec3 p,inout vec3 n,vec2 pv,float a){ float c=cos(a),s=sin(a); p.xy-=pv; p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c); p.xy+=pv; n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c); }
void leg(inout vec3 p,inout vec3 n,float h,float k){ float w=smoothstep(KY+.1,KY-.1,p.y); rx(p,n,vec2(KY,0.),-k*w); rx(p,n,vec2(HY,0.),h*smoothstep(HY+.12,HY-.12,aPos.y)); }
void arm(inout vec3 p,inout vec3 n,float sh,float el,float ou,float sx){ float w=smoothstep(EY+.07,EY-.07,p.y); rx(p,n,vec2(EY,0.),el*w); rx(p,n,vec2(SY,0.),sh); rz(p,n,vec2(sx*.17,SY),ou*sx); }
void main(){
  int part=int(aRig.x+.5),acc=int(aRig.y+.5); int mask=int(iLook.x+.5); float rt=iLook.y;
  bool on=acc==0||((mask>>(acc-1))&1)==1;
  if(acc==22) on=on||(uRainU>fract(iLook.w*7.13)&&(mask&(1<<23))!=0);
  if(acc==40) on=rt<.5||rt>1.5; if(acc==41) on=rt>.5&&rt<1.5; if(acc==42) on=rt>1.5;
  vec3 p=aPos,n=aNor.xyz; vL=aPos; vC=aCol; vUv=aUv; vM=aMat.x; vPart=part; vLook=iLook; vRobe=iCA.rgb; vSec=iCB.rgb;
  float lean=iP2.x; float hip,knee;
  p+=n*max(uMinR-aMat.w,0.);
  bool up=false; vec3 hp;
  if(part==1){ float w=smoothstep(-.11,.11,p.x); hip=mix(iP0.y,iP0.x,w); knee=mix(iP0.w,iP0.z,w); float th=mix(.72,1.,step(1.,abs(hip))); leg(p,n,hip*th,knee*th); }
  else if(part==2) leg(p,n,iP0.x,iP0.z);
  else if(part==4) leg(p,n,iP0.y,iP0.w);
  else if(part==6){ arm(p,n,iP1.x,iP1.z,iP2.z,1.); up=true; }
  else if(part==8){ arm(p,n,iP1.y,iP1.w,iP2.w,-1.); up=true; }
  else if(part==10){ float c=cos(iP2.y),s=sin(iP2.y); p.xz=vec2(p.x*c+p.z*s,-p.x*s+p.z*c); n.xz=vec2(n.x*c+n.z*s,-n.x*s+n.z*c); rx(p,n,vec2(1.42,0.),lean*.55); up=true; }
  else if(part==12||part==13){ float L=part==13?1.:-1.; vec3 h=vec3(L*.20,.80,.02),d=n; if(L>0.) arm(h,d,iP1.x,iP1.z,iP2.z,1.); else arm(h,d,iP1.y,iP1.w,iP2.w,-1.); float c=cos(lean),s=sin(lean); h.yz-=vec2(HY,0.); h.yz=vec2(h.y*c-h.z*s,h.y*s+h.z*c); h.yz+=vec2(HY,0.); p=h+(aPos-vec3(L*.20,.80,.02)); }
  else if(part==14){ p.y+=.02*sin(iPos.x*0.+iP0.x*4.); }
  else if(part==15){ float a=.10*sin(uT*3.1+iLook.w*6.); float q=1.42-p.y; p.x+=a*q*.5; p.z+=iP0.x*.12*q; }
  else if(part==0) up=true;
  if(up) rx(p,n,vec2(HY,0.),-lean);
  float sc=iCB.w; p*=sc; if(!on) p=vec3(0.);
  float ch=cos(iPos.w),sh=sin(iPos.w); p.xz=vec2(p.x*ch+p.z*sh,-p.x*sh+p.z*ch); n.xz=vec2(n.x*ch+n.z*sh,-n.x*sh+n.z*ch); p+=iPos.xyz;
  vN=n; vId=iCA.w*23.+aRig.z; gl_Position=on?uVP*vec4(p,1.):vec4(2.,2.,2.,1.);
}`;
S.manFS = `
in vec3 vN; in vec4 vC; in vec2 vUv; in vec3 vL; flat in float vM; flat in float vId; flat in int vPart; flat in vec4 vLook; flat in vec3 vRobe; flat in vec3 vSec;
${NOISE}${PAT}${GOUT}
void main(){
  vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; vec3 c=vC.rgb; float a=vC.a; float ink=0.; float px=max(fwidth(vL.y),fwidth(vL.x)+fwidth(vL.z)); float seed=vLook.w;
  vec3 skin=mix(vec3(.97,.83,.68),vec3(.80,.60,.44),vLook.z);
  if(a>.75&&a<.85) c*=vRobe; else if(a>.55&&a<.65) c*=vSec; else if(a>.35&&a<.45) c=skin*c;
  float det=1.-smoothstep(.012,.05,px);
  if(vPart==0&&vM<.5){ // 交领、腰带、衣纹
    if(vL.z>0.){ float x=vL.x+.012; float d1=x-(vL.y-1.13)*.36, d2=x+(vL.y-1.13)*.36;
      float inV=step(1.13,vL.y)*step(abs(x),(vL.y-1.13)*.36); c=mix(c,skin,inV*step(1.33,vL.y));
      float band=step(0.,d1+.032)*step(d1,.0)*step(1.0,vL.y)+step(-.032,-d2)*step(-d2,0.)*step(1.13,vL.y); c=mix(c,vec3(.93,.88,.78),clamp(band,0.,1.)*.85);
      if(vL.y>1.) { ink=max(ink,one(d1,.008)); ink=max(ink,one(d1+.032,.006)); if(vL.y>1.13){ ink=max(ink,one(d2,.007)); ink=max(ink,one(d2-.032,.005)); } } }
    float b=smoothstep(.0,.004,.028-abs(vL.y-.965)); c=mix(c,vSec*.55,b); ink=max(ink,max(one(vL.y-.993,.006),one(vL.y-.937,.006)));
    float fx=vUv.x*13.+.7*nz(vec2(vL.y*9.,seed*30.)); ink=max(ink,.6*L(fx,1.,.05)*smoothstep(.45,.62,nz(vec2(floor(fx)*2.7+seed*13.,vL.y*7.)))*det*step(vL.y,1.22));
  } else if(vPart==1){ // 裙裾衣纹：长线顿挫
    float w=vUv.x*14.+.9*nz(vec2(vUv.x*6.+seed*5.,vL.y*2.6))+seed*3.; float l=L(w,1.,.055); float br=smoothstep(.30,.5,nz(vec2(floor(w)*3.7+seed*11.,vL.y*3.))); ink=max(ink,l*br*.85*det);
    ink=max(ink,.8*one(vL.y-.19,.006)*det); c*=mix(.90,1.05,smoothstep(.1,.8,vL.y));
    c*=1.-.16*smoothstep(.45,.75,nz(vec2(vUv.x*9.+seed*3.,vL.y*1.2)));
  } else if(vPart==6||vPart==8){ if(vM<.5&&a>.75&&a<.85){ float f=vL.y*17.+3.*vL.x*8.+2.*nz(vec2(vUv.x*5.,seed*20.)); ink=max(ink,.6*L(f,1.7,.09)*smoothstep(.35,.6,nz(vec2(vUv.x*7.+seed,floor(f/1.7)*2.3)))*det); } }
  else if(vPart==2||vPart==4){ if(vL.y>.1) ink=max(ink,.5*smoothstep(.68,.8,nz(vec2(vUv.x*9.+seed*3.,vL.y*9.)))*det); if(vL.y<.085) c=vec3(.22,.19,.17); }
  else if(vPart==10&&vM>98.5){ // 面目
    vec3 h=vL-vec3(0.,1.565,0.); float hair=vC.r;
    bool isHair=(h.y>.052+.35*h.x*h.x-.0*h.z&&h.z>-.2)||(h.z<.012-.10*(h.y+.05));
    if(vLook.y>1.5) isHair=(h.y>.045-1.6*h.x*h.x)||(h.z<.02-.10*(h.y+.05));
    c=skin; if(h.z>0.&&!isHair){ c=mix(c,vec3(.93,.58,.45),.32*smoothstep(.045,.0,length(vec2(abs(h.x)-.055,h.y+.028)))); }
    if(isHair) c=vec3(.13,.115,.11)+.05*step(.6,nz(vec2(atan(h.x,h.z)*18.,h.y*9.)));
    if(int(vLook.x)%256>=128&&isHair) c=skin*.93;
    if(h.z>0.){ float ax=abs(h.x); float bl=smoothstep(.985,1.,sin(uTimeF()*.7+seed*40.));
      float ey=h.y-.006+.10*pow(max(ax-.038,0.),1.)-.35*(ax-.038)*(ax-.038)*8.; float eye=step(abs(ax-.038),.0195)*one(ey,.0085*(1.-.6*bl)); eye=max(eye,(1.-bl)*(1.-smoothstep(.0065,.0085,length(vec2(ax-.036,h.y-.002)))));
      float br=step(abs(ax-.040),.024)*one(h.y-.036+(ax-.04)*.12*(fract(seed*17.)>.5?1.:-1.)+(ax-.04)*(ax-.04)*6.,.007);
      float no=step(-.030,h.y)*step(h.y,.006)*one(h.x-.008+(h.y)*.12,.0045)*.7+step(ax,.013)*one(h.y+.031-ax*.3,.005);
      float mo=step(ax,.021)*one(h.y+.057-ax*ax*9.*(fract(seed*5.)>.3?1.:-1.),.007);
      if(!isHair){ ink=max(ink,max(max(eye,br*.85),max(no*.7,mo*.9))); c=mix(c,vec3(.78,.25,.2),(1.-smoothstep(.010,.014,length(vec2(h.x*.6,h.y+.059))))*(vLook.y>1.5?.9:.3)); }
      if(!isHair&&vLook.y<1.5&&fract(seed*31.)>.55){ float bd=smoothstep(.45,.65,nz(vec2(h.x*260.,h.y*22.+seed*9.))); float reg=max(step(h.y,-.066)*step(ax,.05),step(abs(h.y+.046+ax*.25),.006)*step(ax,.035)); ink=max(ink,.75*reg*bd); }
    }
  }
  else if(vM>17.5&&vM<18.5){ vec2 u=vUv; vec2 g=floor(u/.045); c*=.86+.22*mod(g.x+g.y,2.)*det; ink=max(ink,.3*L(u.y,.045,.008)); }
  else if(vM>2.5&&vM<3.5){ ink=max(ink,.5*L(vUv.x,1./18.,.006)); }
  else if(vM>29.5){ ink=max(ink,.6*L(vUv.x,1./16.,.004)); ink=max(ink,.35*L(vUv.y,.25,.02)); }
  c=mix(c,vec3(.12,.10,.09),clamp(ink,0.,1.)*.85);
  emit(c,n,vId,1.,0.);
}`.replace('void main(){', 'uniform float uT; float uTimeF(){return uT;}\nvoid main(){');

// ---------- 地 ----------
S.groundVS = `
in vec3 aPos; in vec4 aNor; in vec4 aCol; in vec4 aMat; uniform mat4 uVP; out vec3 vN,vW; out vec4 vC; out vec4 vD;
void main(){ vN=aNor.xyz; vW=aPos; vC=aCol; vD=aMat; gl_Position=uVP*vec4(aPos,1.); }`;
S.groundFS = `
in vec3 vN,vW; in vec4 vC; in vec4 vD; // vD: bank距离, road距离, 城内度, 坡度
${NOISE}${PAT}${GOUT}
float dabs(vec2 p,float dens,float s){ // 草点：每格一撮
  vec2 g=floor(p),f=fract(p); float a=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 o=vec2(x,y),c=g+o; float r=h21(c+s); if(r>dens) continue; vec2 q=f-o-vec2(h21(c+3.1+s),h21(c+7.7+s))*.8;
    for(int k=-1;k<=1;k++){ float fk=float(k); vec2 b=q-vec2(fk*.10,0.); float t=clamp(b.y/.42,0.,1.); float d=abs(b.x-fk*.22*t); if(b.y>0.&&b.y<.42-abs(fk)*.12) a=max(a,1.-smoothstep(.018*(1.-t)+.012,.03*(1.-t)+.024,d)); } } return a; }
void main(){
  vec3 n=normalize(vN); vec2 p=vec2(vW.x,-vW.z); vec3 c=vec3(1.); float bank=vD.x,road=vD.y,city=vD.z; float f=fbm(p*.22),g=fbm(p*.9+40.); float px=fwidth(p.x)+fwidth(p.y);
  vec3 earth=vec3(.93,.87,.76),grass=vec3(.80,.84,.62),way=vec3(.985,.955,.89);
  float rw=mix(3.4,6.6,city)+(f-.5)*1.6; float onRoad=1.-smoothstep(rw-.5,rw+.5,road);
  c=mix(earth,grass,smoothstep(.38,.62,f+.12*(1.-city))*mix(1.,.25,city)); c=mix(c,earth*.97,city*.5);
  c=mix(c,way,onRoad*.9); c*=.93+.13*g;
  // 路缘
  float ed=abs(road-rw); c*=1.-.28*(1.-smoothstep(.04,.16,ed))*smoothstep(.45,.6,nz(p*2.))*(1.-city*.6);
  // 路面碎点与车辙
  float sp=nz(p*7.); c*=1.-.22*smoothstep(.83,.9,sp)*onRoad*(1.-smoothstep(.05,.3,px)); c*=1.-.10*onRoad*L(road,1.25,.12)*smoothstep(.4,.7,nz(p*vec2(.3,1.5)));
  // 草
  float gr=(1.-onRoad)*smoothstep(.0,.6,bank); float dn=mix(.55,.10,city)*smoothstep(.3,.6,f+.08);
  vec2 q=vec2(p.x+p.y*.2,p.y*.62); float d1=dabs(q*1.35,dn,0.)*(1.-smoothstep(.12,.4,px)); c=mix(c,vec3(.33,.38,.22),d1*gr*.75); float d2=dabs(q*2.6+9.,dn*.6,5.)*(1.-smoothstep(.06,.2,px)); c=mix(c,vec3(.42,.47,.27),d2*gr*.6);
  // 岸：皴
  float sl=smoothstep(.93,.6,n.y); float cu=nz(vec2(p.x*2.6+p.y*1.4,vW.y*1.1+f*3.)); float cu2=nz(vec2((p.x+p.y)*6.,vW.y*2.5)); c=mix(c,vec3(.72,.62,.47)*(.8+.4*g),sl*.85); c*=1.-.5*sl*smoothstep(.6,.76,cu); c*=1.-.35*sl*smoothstep(.62,.8,cu2);
  float wl=1.-smoothstep(.0,.25,abs(vW.y+1.62)); c*=1.-.45*wl;
  emit(c,n,1.,1.,0.);
}`;

// ---------- 水：网巾水纹 ----------
S.waterFS = `
in vec3 vN,vW; in vec4 vC; in vec4 vD; // vD: u,v,halfwidth,-
uniform float uT; uniform vec4 uBoat[24]; uniform vec4 uBoatD[24];
${NOISE}${PAT}${GOUT}
void main(){
  float u=vD.x,v=vD.y,hw=vD.z; float t=uT; vec2 p=vec2(vW.x,-vW.z);
  float n1=nz(vec2(u*.16-t*.10,v*.35)),n2=nz(vec2(u*.55-t*.32,v*.9+5.)),n3=nz(vec2(u*1.6-t*.7,v*2.+9.));
  float edge=smoothstep(hw*.55,hw,abs(v));
  float w=v+1.5*(n1-.5)+.55*(n2-.5)+.10*sin(u*2.1-t*1.5+n1*7.)+.05*n3;
  // 船行水波
  float wk=0.; for(int i=0;i<24;i++){ vec4 b=uBoat[i]; if(b.w<=0.) continue; vec2 r=p-b.xy; vec2 dr=uBoatD[i].xy; float a=dot(r,dr),s=dot(r,vec2(-dr.y,dr.x)); float hl=uBoatD[i].z,hb=uBoatD[i].w; float sp=b.z; float da=a-hl; float ex=length(vec2(max(abs(a)-hl*.82,0.)*.8,max(abs(s)-hb*.7,0.)));
     w+=.32*exp(-ex*1.1); wk+=exp(-ex*1.7)*.5; if(sp>.02&&da<3.&&a>-hl-26.){ float back=max(0.,hl-a); float arm=abs(abs(s)-(.2+back*.26)); float fade=exp(-back*.055)*smoothstep(0.,1.5,back); float cr=sin((arm-0.)*7.-t*2.); wk+=fade*exp(-arm*1.6)*.9*(.55+.45*cr); w+=fade*exp(-arm*1.2)*.25; } }
  float per=.62; float k=floor(w/per); float br=nz(vec2(u*.5-t*.12+k*3.7,k*5.3)); float l=L(w,per,.05)*smoothstep(.28,.52,br+edge*.35);
  float w2=w*1.0+.31+.07*sin(u*3.7-t*2.2); float br2=nz(vec2(u*.9-t*.2+k*1.9,k*2.1+3.)); float l2=L(w2,per,.03)*smoothstep(.60,.74,br2);
  float g=nz(vec2(u*.07,v*.12+2.)); vec3 c=mix(vec3(.80,.86,.80),vec3(.93,.93,.86),g); c*=1.-.15*edge; c*=1.-.10*clamp(wk,0.,1.);
  float lin=clamp(l*.62+l2*.45+clamp(wk-.35,0.,.6)*.55*L(w*1.9,per,.06),0.,.85);
  c=mix(c,vec3(.22,.27,.27),lin); c+=.05*smoothstep(.7,.9,n2);
  emit(c,vec3(0.,1.,0.),2.,1.,0.); oExt.b=1.;
}`;

// ---------- 合成 ----------
const RECON = `
uniform vec3 uTgt,uR,uU,uF; uniform float uTan,uAsp,uDist,uSh,uNear,uFar;
float linZ(float d){ float n=d*2.-1.; return 2.*uNear*uFar/(uFar+uNear-n*(uFar-uNear)); }
vec3 worldAt(vec2 uv,float z){ vec2 q=uv*2.-1.; vec3 r=uR*(q.x*uAsp*uTan*z)+uU*(q.y*uTan*z)+uF*(z-uDist); r.x+=uSh*r.z; return uTgt+r; }
`;
S.fsVS = `out vec2 vUv; void main(){ vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2)); vUv=p; gl_Position=vec4(p*2.-1.,0.,1.); }`;

// 灯火（延迟光照）与烟云
S.fxVS = `
layout(location=6) in vec4 iPos; layout(location=7) in vec4 iP0; uniform mat4 uVP; uniform vec3 uR,uU; uniform float uSh; out vec2 vQ; flat out vec4 vP; flat out vec4 vK;
void main(){ vec2 q=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.; vQ=q; vP=iPos; vK=iP0; vec3 r=uR*q.x*iPos.w+uU*q.y*iPos.w; r.x+=uSh*r.z; gl_Position=uVP*vec4(iPos.xyz+r,1.); }`;
S.litFS = `
in vec2 vQ; flat in vec4 vP; flat in vec4 vK; uniform sampler2D uDep,uDat; uniform vec2 uHalf; ${RECON} out vec4 o;
vec3 dec(vec2 e){ e=e*2.-1.; vec3 n=vec3(e,1.-abs(e.x)-abs(e.y)); if(n.z<0.) n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.); return normalize(n); }
void main(){ vec2 uv=gl_FragCoord.xy/uHalf; float d=texture(uDep,uv).r; float r=length(vQ); vec3 w=worldAt(uv,linZ(d)); vec3 l=vP.xyz-w; float dl=length(l); float a=max(0.,1.-dl/vP.w); a*=a; float nl=.45+.55*max(0.,dot(dec(texture(uDat,uv).rg),l/max(dl,.001)));
  float glow=exp(-r*r*70.)*.9+exp(-r*r*12.)*.16; vec3 wl=worldAt(uv,0.); float zl=dot(vP.xyz-uTgt,uF)+uDist; float vis=smoothstep(-1.2,.2,linZ(d)-zl); o=vec4(vK.rgb*(a*nl*vK.w*1.6+glow*vis*vK.w*.8),1.); }`;
S.fogFS = `
in vec2 vQ; flat in vec4 vP; flat in vec4 vK; uniform sampler2D uDep; uniform vec2 uHalf; uniform float uT; ${RECON}${NOISE} out vec4 o; // vK: 明度,浓度,种子,类型
void main(){ vec2 uv=gl_FragCoord.xy/uHalf; float z=linZ(texture(uDep,uv).r); float zl=dot(vP.xyz-uTgt,uF)+uDist; float vis=smoothstep(-.1,max(.4,vP.w*.4),z-zl); float r=length(vQ); vec2 q=vQ*1.7+vK.z*13.; float n=fbm(q*1.6+vec2(0.,-uT*.15)); float a=smoothstep(1.,.15,r+(n-.5)*.9)*vK.y*vis; o=vec4(vec3(vK.x)*a,a); }`;

S.compFS = `
in vec2 vUv; out vec4 o;
uniform sampler2D uCol,uDat,uExt,uDep,uFx,uLit,uTxR,uTxL;
uniform vec2 uRes,uC,uWaveC; uniform float uVh,uT3,uT,uOld,uNew,uWaveR,uNight,uRain,uSnow,uSS,uRollL,uRollR,uRollRad,uFlash,uLineW,uDusk;
${RECON}${NOISE}
vec3 dec(vec2 e){ e=e*2.-1.; vec3 n=vec3(e,1.-abs(e.x)-abs(e.y)); if(n.z<0.) n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.); return n; }
float Ln(float x,float per,float w){ float fw=max(fwidth(x),1e-5); float d=abs(fract(x/per-.5)-.5)*per; float ww=max(w,fw); return mix((1.-smoothstep(ww*.5-fw*.5,ww*.5+fw*.5,d))*min(1.,w/ww),w/per,smoothstep(.3,.8,fw/per)); }
// 绢本：经纬、霉斑、断裂
vec3 silk(vec2 P,float px,float live){
  float a=fbm(P*.045+3.),b=fbm(P*.33+11.),c=nz(P*2.3); vec3 old=vec3(.80,.665,.475),fresh=vec3(.945,.885,.750); vec3 s=mix(old,fresh,live);
  s*=mix(.80,.94,live)+mix(.40,.12,live)*a; s*=mix(.90,.97,live)+mix(.2,.06,live)*b; s*=.985+.03*c;
  float st=smoothstep(.62,.78,fbm(P*.11+31.)); s=mix(s,s*vec3(.80,.70,.58),st*mix(.55,.10,live));
  float th=.034; float w=.5+.5*sin(P.x*6.2832/th),h=.5+.5*sin(P.y*6.2832/th); float fd=1.-smoothstep(.12,.45,px/th); float chk=step(.5,fract(P.x/th*.5+floor(P.y/th)*.5)); s*=1.-mix(.13,.075,live)*fd*(1.-mix(w,h,chk));
  float fib=nz(vec2(P.x*1.6,P.y*46.)),fib2=nz(vec2(P.x*46.,P.y*1.6)); s*=.965+.035*fib+.03*fib2;
  return s; }
float crack(vec2 P){ float yy=P.y*7.+1.3*fbm(vec2(P.x*.6,P.y*.5)); float a=nz(vec2(P.x*.22,yy)),b=fbm(vec2(P.x*1.1,P.y*1.3+7.)); float c=smoothstep(.74,.95,a)*smoothstep(.46,.66,b); float fold=0.; float q=P.x/8.6; float d=abs(fract(q)-.5)*8.6; fold=(1.-smoothstep(.02,.09,abs(d-.0)+.05*nz(vec2(P.y*2.,floor(q)))))*smoothstep(.35,.6,nz(vec2(P.y*.7,floor(q)*3.))); return max(c*.5,fold*.5); }
vec3 brocade(vec2 P,float px){ vec3 b=vec3(.60,.62,.55); b*=.93+.10*nz(P*.7); vec2 q=P/1.55; float d1=abs(abs(fract(q.x)-.5)+abs(fract(q.y)-.5)-.5); float l=1.-smoothstep(.018,.045,d1); vec2 c=fract(q)-.5; float r=length(c),an=atan(c.y,c.x); float fl=1.-smoothstep(.0,.03,abs(r-.17-.05*cos(an*6.))); vec2 c2=fract(q+.5)-.5; float r2=length(c2); float fl2=1.-smoothstep(0.,.03,abs(r2-.13-.04*cos(atan(c2.y,c2.x)*4.))); float g=max(l*.7,max(fl,fl2)); b=mix(b,vec3(.80,.74,.55),g*.42); b*=.95+.05*sin(P.x*90.)*(1.-smoothstep(.01,.03,px)); return b; }
vec3 table(vec2 uv){ vec2 p=(uv-.5)*vec2(uRes.x/uRes.y,1.); float g=nz(vec2(p.x*3.,p.y*60.+3.*nz(p*4.))); vec3 c=vec3(.085,.062,.050)*(.75+.5*g); float v=1.-.55*dot(p,p); c*=v; c+=vec3(.05,.032,.016)*exp(-dot(p*vec2(.7,1.4),p*vec2(.7,1.4))*2.); return c*mix(1.,.55,uNight); }
vec3 mountains(vec3 dir,vec3 pap){ vec2 dh=normalize(dir.xz+1e-5); float el=asin(clamp(dir.y,-1.,1.)),az=(dh.x+dh.y*.7)*1.2; vec3 c=pap*mix(vec3(1.),vec3(.90,.92,.93),smoothstep(0.,.8,el));
  for(int i=0;i<4;i++){ float f=float(i); float rg=.035+.17*(1.-f*.21)*pow(fbm(dh*(2.6+f*1.9)+f*9.7+20.),1.6)+.018*nz(dh*38.+f*5.+90.); float b=smoothstep(.0,.003,rg-el); float dn=clamp((rg-el)/.13,0.,1.); float ink=mix(.42,.0,dn)*(.35+.2*f); float cun=smoothstep(.55,.8,nz(vec2(az*70.+el*60.,el*34.))); c=mix(c,pap*mix(vec3(1.),vec3(.36,.46,.47),ink*(1.+.5*cun)),b); }
  return c; }
void main(){
  vec2 uv=vUv, px1=1./uRes; vec2 q=uv*2.-1.; vec2 P=uC+vec2(q.x*uAsp,q.y)*uVh*.5; float pxm=uVh/uRes.y; // 每像素米
  float inP=1.; float flat3=1.-uT3;
  vec2 lo=vec2(-300.,0.),hi=vec2(300.,28.);
  // ------- 画心 -------
  float d0=texture(uDep,uv).r,zc=linZ(d0); float ppm=uRes.y/(2.*uTan*zc);
  vec2 wob=(nz4(P*1.3).rg-.5)*.035*ppm*flat3; wob+=(nz4(uv*uRes/26./uSS).ba-.5)*.9*uSS; vec2 uw=uv+wob*px1;
  vec4 col=texture(uCol,uw),dat=texture(uDat,uw),ext=texture(uExt,uw); float dep=texture(uDep,uw).r; float z=linZ(dep); bool sky=dep>.99999; vec3 n=dec(dat.rg); vec2 idc=dat.ba;
  vec3 wp=worldAt(uw,z);
  float live; { float dd=distance(P,uWaveC)*flat3+length(q*vec2(uAsp,1.))*uVh*.5*uT3; dd+= (fbm(P*.35)-.5)*9.+(nz(P*1.7)-.5)*2.; float k=smoothstep(uWaveR,uWaveR-7.,dd); live=mix(uOld,uNew,k); }
  float front; { float dd=distance(P,uWaveC)+(fbm(P*.35)-.5)*9.+(nz(P*1.7)-.5)*2.; front=smoothstep(4.,0.,abs(dd-uWaveR+3.))*step(.01,abs(uOld-uNew)); }
  vec2 sP=mix(P,vec2(q.x*uAsp,q.y)*9.+vec2(40.),step(.5,uT3)); float sfade=abs(uT3-.5)*2.;
  vec3 pap=silk(sP,mix(pxm,18./uRes.y,step(.5,uT3)),live); pap=mix(mix(vec3(.735,.605,.425),vec3(.945,.885,.750),live),pap,sfade);
  vec3 c;
  // 勾线
  float lw=uLineW*ppm; float r=clamp(lw*.5,.62*uSS,2.3*uSS); float la=clamp(lw/(1.15*uSS),.42,1.); float E=0.,SI=0.;
  const vec2 D[8]=vec2[8](vec2(1,0),vec2(-1,0),vec2(0,1),vec2(0,-1),vec2(.7,.7),vec2(-.7,-.7),vec2(.7,-.7),vec2(-.7,.7));
  if(ext.g>.2){ float zz[8]; for(int i=0;i<8;i++){ vec2 t=uw+D[i]*r*px1; vec4 da=texture(uDat,t); vec2 ex=texture(uExt,t).rg; float zi=linZ(texture(uDep,t).r); zz[i]=zi; float w=i<4?1.:.7; if(ex.g<.2) continue; float idd=step(.0015,abs(da.b-idc.x)+abs(da.a-idc.y)); float nd=smoothstep(.75,1.45,1.-dot(normalize(dec(da.rg)),normalize(n))+.35); E+=w*max(idd*.95,nd*.55)*min(ext.g,ex.g); }
    for(int i=0;i<8;i+=2){ float s=abs(1./zz[i]+1./zz[i+1]-2./z)*z*z; SI+=smoothstep(.10+.004*z*uT3,.5+.01*z*uT3,s); } }
  float edge=clamp(E*.42+SI*.35,0.,1.);
  // 渲染：邻近前景之后以淡墨晕染
  float oc=0.; float R1=min(.55*ppm,46.*uSS),R2=min(1.5*ppm,90.*uSS); float ja=h21(uv*uRes)*.7; for(int i=0;i<8;i++){ float a=float(i)*.785+ja; vec2 dr=vec2(cos(a),sin(a)); float z1=linZ(texture(uDep,uv+dr*R1*px1).r),z2=linZ(texture(uDep,uv+dr*R2*px1).r); float g1=z-z1,g2=z-z2; oc+=smoothstep(.05,.7,g1)*(1.-smoothstep(3.,8.,g1))+.7*smoothstep(.3,2.,g2)*(1.-smoothstep(5.,14.,g2)); } oc/=13.6;
  vec3 paint=col.rgb; float lum=dot(paint,vec3(.3,.55,.15)); paint=mix(mix(vec3(lum),paint,.42)*vec3(1.03,.99,.93),mix(vec3(lum),paint,1.30),live);
  float body=smoothstep(.0,.25,max(paint.r,max(paint.g,paint.b))-min(paint.r,min(paint.g,paint.b)));
  paint=pow(max(paint,0.),vec3(mix(1.12,.92,live)));
  float wash=.88+.24*nz(P*1.1)*flat3+.12*uT3;
  float snowA=0.; if(uSnow>0.&&!sky&&ext.b<.5){ float up=smoothstep(.45,.85,n.y); snowA=up*smoothstep(1.-uSnow*1.25,1.15-uSnow*.9,.35+.65*fbm(wp.xz*1.3)); paint=mix(paint,vec3(1.12,1.13,1.13),snowA*.90); }
  c=pap*paint*mix(1.,wash,.55); if(snowA>0.) c=mix(c,vec3(.93,.93,.90)*(.94+.08*nz(P*2.)),snowA*.72);
  // 罩染：高饱和处略不透明
  c=mix(c,paint*(.72+.28*live),.20*body*mix(.4,1.,live));
  c*=1.-oc*mix(.55,.46,live);
  vec3 inkC=mix(vec3(.20,.145,.10),vec3(.11,.095,.085),live); float pr=.62+.55*nz(P*vec2(2.1,2.7)*mix(1.,.6,uT3))*1.; pr=clamp(pr,.55,1.1);
  float la2=mix(la,la*exp(-z/95.),uT3);
  c=mix(c,inkC*.9,clamp(edge*la2*pr,0.,.96));
  // 云气留白
  float dW=-wp.z; float mn=fbm(vec2(wp.x*.035+uT*.012,dW*.06)); float mist=smoothstep(39.,59.,dW-wp.y*.55+(mn-.5)*26.); mist=max(mist,.72*smoothstep(.60,.80,fbm(vec2(wp.x*.021-uT*.008,dW*.05+9.)))*smoothstep(33.,46.,dW-wp.y*.4));
  float fog3=1.-exp(-pow(z/(120.),2.2)); fog3=max(fog3,smoothstep(50.,85.,dW)); fog3=max(fog3,smoothstep(12.,40.,-dW)*.95); mist=mix(mist,fog3,uT3);
  vec3 mc=pap*1.03; if(uT3>.001){ vec3 dir=normalize(uR*q.x*uAsp*uTan+uU*q.y*uTan+uF); vec3 mt=mountains(dir,pap*1.0); if(uNight>0.||uDusk>0.){ vec3 sd=normalize(vec3(-.55,.30,-.78)); float s=dot(dir,sd); mt=mix(mt,mix(vec3(.86,.28,.16),vec3(1.5,1.45,1.25)*3.,uNight),smoothstep(.99915,.99935,s)*max(uNight,uDusk)); } mc=mix(mc,mt,uT3); }
  if(sky) mist=1.; c=mix(c,mc,clamp(mist,0.,1.));
  // 上下边缘的水渍淡出
  float ef=smoothstep(0.,1.6,P.y+(nz(P*.8)-.5)*1.2)*smoothstep(0.,2.2,28.-P.y+(nz(P*.6)-.5)*1.4); c=mix(pap,c,mix(1.,ef,flat3*.85));
  // 烟
  vec4 fx=texture(uFx,uv); c=mix(c,pap*1.06*(fx.a>0.?fx.rgb/max(fx.a,.001):vec3(1.)),clamp(fx.a,0.,.95));
  // 时辰
  if(uDusk>0.){ vec3 dk=mix(vec3(1.05,.80,.62),vec3(.98,.84,.80),smoothstep(0.,1.,uv.y)); c=mix(c,c*dk*.94,uDusk); }
  if(uNight>0.||uDusk>0.){ float am=uNight; vec3 lit=texture(uLit,uv).rgb*max(uNight,uDusk*.35); vec3 base=c; vec3 nb=mix(c,vec3(dot(c,vec3(.33))),.45)*vec3(.27,.345,.50); nb+=vec3(.010,.014,.026); c=mix(c,nb,am); vec3 emi=vec3(1.,.66,.30)*ext.r*(1.-mist)*max(uNight,uDusk*.3); c+=base*lit+lit*.05+base*emi*1.15; c=mix(c,c/(1.+max(c-.85,0.)),max(uNight,uDusk)); }
  // 雨雪
  if(uRain>0.){ vec2 rp=vec2(q.x*uAsp,q.y); float ra=0.; for(int i=0;i<4;i++){ float f=float(i); float sc=16.+f*9.; vec2 g=rp*sc; g.x+=g.y*.16; g.y=g.y*.16+uT*(3.2+f*.5); float cx=floor(g.x); g.y+=h21(vec2(cx,f))*17.; vec2 fr=fract(g); float hh=h21(vec2(cx,floor(g.y))+f*7.); float ln=(1.-smoothstep(.02,.055,abs(fr.x-.5)))*smoothstep(.0,.35,fr.y)*smoothstep(.75,.45,fr.y)*step(.55,hh); ra+=ln*(.34-f*.05); } c=mix(c,mix(vec3(.30,.32,.33),vec3(.75,.8,.9),uNight),clamp(ra*uRain,0.,.6)*mix(1.,.45,uNight)); c=mix(c,c*vec3(.86,.90,.93),uRain*.65);
     if(ext.b>.5){ vec2 g=wp.xz*1.4; vec2 ce=floor(g),f2=fract(g)-.5; float tt=fract(uT*.9+h21(ce)); float rr=length(f2-(vec2(h21(ce+3.),h21(ce+5.))-.5)*.5); c*=1.-.4*uRain*(1.-smoothstep(.0,.05,abs(rr-tt*.38)))*(1.-tt); } }
  if(uSnow>0.){ vec2 rp=vec2(q.x*uAsp,q.y); float s=0.; for(int i=0;i<5;i++){ float f=float(i); float sc=5.+f*4.5; vec2 g=rp*sc+vec2(sin(uT*.35+f)*.7+uT*.12,uT*(.75+f*.12)); vec2 ce=floor(g),fr=fract(g)-.5; vec2 of=(vec2(h21(ce+f*3.),h21(ce+f*5.+9.))-.5)*.7; float rr=(.035+.05*h21(ce+f))*1.; s=max(s,(1.-smoothstep(rr*.4,rr,length(fr-of)))*step(.35,h21(ce*1.7+f))*(1.-f*.1)); } c=mix(c,mix(vec3(.985,.98,.96),vec3(.62,.69,.85),uNight),s*uSnow*.92); c=mix(c,c*vec3(.95,.98,1.03),uSnow*.6); }
  // 做旧
  float cr=crack(P)*flat3*mix(1.,.16,live); c=mix(c,c*vec3(.66,.56,.45),cr); c*=1.+front*vec3(-.25,-.27,-.30);
  vec2 vq=q; c*=1.-.20*uT3*dot(vq,vq)*.6;
  // ------- 裱件与卷轴 -------
  if(uT3<.999){ vec3 m=c; float ax=P.x; bool inside=P.y>0.&&P.y<28.;
    float nightM=mix(1.,.42,uNight);
    if(ax>300.||ax<-300.){ float e=ax>0.?ax-300.:-300.-ax; vec2 tu; vec3 sheet=vec3(.90,.835,.70)*(.93+.10*fbm(P*.25))*(.975+.04*nz(vec2(P.x*2.,P.y*40.))); sheet=mix(sheet,sheet*vec3(.92,.84,.70),1.-live);
      if(e<5.) sheet=vec3(.70,.60,.42)*(.92+.12*nz(P*.8))*(1.-.10*Ln(P.x+P.y,.5,.05)); else if(e<62.){ tu=vec2((e-5.)/57.,P.y/28.); if(ax<0.) tu.x=1.-tu.x; vec4 tx=ax>0.?texture(uTxR,vec2(tu.x,1.-tu.y)):texture(uTxL,vec2(tu.x,1.-tu.y)); sheet=mix(sheet,tx.rgb,tx.a*(.90+.1*nz(P*6.))); } else sheet=brocade(P,pxm);
      sheet*=1.-.5*(1.-smoothstep(0.,.10,min(e,abs(e-5.)))); m=sheet*nightM; }
    if(!inside){ m=brocade(P,pxm)*nightM; float e=P.y<0.?-P.y:P.y-28.; m*=1.-.45*exp(-e*3.); if(e>.18&&e<.34) m=vec3(.72,.60,.34)*nightM; if(e>3.0) { m=table(uv); float sh=e-3.0; m*=1.-.6*exp(-sh*1.3); } }
    vec2 f=uv*uRes; float mh=3.0; float yy=P.y<14.?-P.y:P.y-28.; vec3 tb=table(uv);
    for(int s=0;s<2;s++){ float cx=s==0?uRollL:uRollR,sg=s==0?-1.:1.; float dx=(f.x-cx)/uRollRad; if(dx*sg>0.&&abs(dx)>=1.) m=tb*(1.-.5*exp(-(abs(dx)-1.)*1.6)*step(yy,3.4)); else if(dx*sg<0.&&abs(dx)>=1.) m*=1.-.55*exp(-(abs(dx)-1.)*2.2)*step(yy,3.0);
      if(abs(dx)<1.){ if(yy<3.35){ float a=asin(dx),sh=cos(a); float u=uC.x+(a+sg*2.)*uRollRad*pxm*1.; vec3 rc=vec3(.80,.72,.56)*(.92+.12*nz(vec2(u*.9,P.y*.9)))*(.97+.05*nz(vec2(u*30.,P.y*3.))); rc=mix(rc,brocade(vec2(u,P.y),pxm)*1.05,smoothstep(1.6,1.75,yy)+0.); float sp=0.; for(int k=0;k<4;k++){ sp+=1.-smoothstep(0.,.02,abs(abs(dx)-(.80+float(k)*.055))); } rc*=1.-.28*clamp(sp,0.,1.); m=rc*(.20+.95*pow(sh,.75))*nightM; m+=vec3(.10,.08,.05)*pow(max(0.,cos(a+.55*1.)),18.)*nightM; }
        else if(yy<5.6){ float rr=yy>4.9?.62:.42; float ddx=dx/rr; if(abs(ddx)<1.){ float sh=sqrt(1.-ddx*ddx); vec3 k=yy>4.9?vec3(.86,.82,.70):vec3(.30,.15,.08); m=k*(.18+.85*sh)*nightM+vec3(.35)*pow(max(0.,1.-abs(ddx+.45)*2.6),3.)*sh*.8*nightM; } else m=tb*.8; } else m=tb; } }
    c=mix(m,c,smoothstep(.15,.85,uT3)); }
  c=pow(max(c,0.),vec3(1.0)); o=vec4(c,1.);
}`;

// 收尾：FXAA + 缩放；静态时累积多帧，得到印刷级线条
S.finFS = `
in vec2 vUv; out vec4 o; uniform sampler2D uTex; uniform vec2 uSrc; uniform float uAcc;
float lm(vec3 c){ return dot(c,vec3(.3,.59,.11)); }
void main(){ vec2 p=1./uSrc; if(uAcc>.5){ o=vec4(texture(uTex,vUv).rgb,1.); return; }
  vec3 m=texture(uTex,vUv).rgb; float a=lm(texture(uTex,vUv+vec2(-1,-1)*p).rgb),b=lm(texture(uTex,vUv+vec2(1,-1)*p).rgb),c=lm(texture(uTex,vUv+vec2(-1,1)*p).rgb),d=lm(texture(uTex,vUv+vec2(1,1)*p).rgb),l=lm(m);
  float mn=min(l,min(min(a,b),min(c,d))),mx=max(l,max(max(a,b),max(c,d))); vec2 dir=vec2(-((a+b)-(c+d)),((a+c)-(b+d))); float rd=max((a+b+c+d)*.03125,.0078); float rc=1./(min(abs(dir.x),abs(dir.y))+rd); dir=clamp(dir*rc,-6.,6.)*p;
  vec3 A=.5*(texture(uTex,vUv+dir*(1./3.-.5)).rgb+texture(uTex,vUv+dir*(2./3.-.5)).rgb); vec3 B=A*.5+.25*(texture(uTex,vUv-dir*.5).rgb+texture(uTex,vUv+dir*.5).rgb); float lb=lm(B); o=vec4((lb<mn||lb>mx)?A:B,1.); }`;
S.copyFS = `in vec2 vUv; out vec4 o; uniform sampler2D uTex; uniform float uA; void main(){ o=vec4(texture(uTex,vUv).rgb,uA); }`;
