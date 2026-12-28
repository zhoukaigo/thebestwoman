// 2026 award ceremony. Run via remaster.py. World units are metres, Y is up, +Z faces the audience.
#include <cmath>
#include <vector>
#include <array>
#include <string>
#include <algorithm>
#include <fstream>
#include <cstdio>
#include <chrono>
#include <omp.h>
using namespace std;
using F=float;
const F pi=3.14159265f,tw=2*pi;
F sq(F x){return x*x;}
F sat(F x){return max(0.f,min(1.f,x));}
F smooth(F x){x=sat(x);return x*x*(3-2*x);}
F S(F x,F a,F b){return smooth((x-a)/(b-a));}
F mix(F a,F b,F k){return a+(b-a)*k;}
F rnd(int i){unsigned a=i*7919U+2103;a^=a<<13;a^=a>>17;a*=2246822519u;return (a>>8)/16777216.f;}
struct V {
 F x,y,z;
 V(F a=0,F b=0,F c=0):x(a),y(b),z(c){}
 V operator+(V a)const{return {x+a.x,y+a.y,z+a.z};}
 V operator-(V a)const{return {x-a.x,y-a.y,z-a.z};}
 V operator-()const{return {-x,-y,-z};}
 V operator*(F s)const{return {x*s,y*s,z*s};}
 V operator*(V s)const{return {x*s.x,y*s.y,z*s.z};}
 V operator/(F s)const{return (*this)*(1/s);}
 V &operator+=(V v){x+=v.x;y+=v.y;z+=v.z;return *this;}
 F d(V a)const{return x*a.x+y*a.y+z*a.z;}
 V c(V a)const{return {y*a.z-z*a.y,z*a.x-x*a.z,x*a.y-y*a.x};}
 F len()const{return sqrtf(d(*this));}
 V n()const{return *this/max(1e-7f,len());}
};
V mix(V a,V b,F k){return a+(b-a)*k;}
const V X(1,0,0),Y(0,1,0),Z(0,0,1),one(1,1,1),gold(217,154,70),cream(240,226,197),coal(20,23,33),light(255,202,129),red(103,15,37);
struct Basis{
 V p,a=X,b=Y,c=Z;
 Basis(V q={},V x=X,V y=Y,V z=Z):p(q),a(x),b(y),c(z){}
 V vec(V u)const{return a*u.x+b*u.y+c*u.z;}
 V operator()(V v)const{return p+vec(v);}
 V operator()(F x,F y=0,F z=0)const{return p+a*x+b*y+c*z;}
 Basis shift(V v)const{return {(*this)(v),a,b,c};}
 Basis yaw(F r)const{return {p,a*cosf(r)-c*sinf(r),b,c*cosf(r)+a*sinf(r)};}
 Basis tilt(F r)const{return {p,a,b*cosf(r)+c*sinf(r),c*cosf(r)-b*sinf(r)};}
 Basis roll(F r)const{return {p,a*cosf(r)+b*sinf(r),b*cosf(r)-a*sinf(r),c};}
 Basis size(F r)const{return {p,a*r,b*r,c*r};}
};
struct Tex{
 int w,h; vector<unsigned char> rgb;
 void open(string s){ifstream f(s,ios::binary);string a;int m;f>>a>>w>>h>>m;f.get();rgb.resize(w*h*3);f.read((char*)rgb.data(),rgb.size());if(!f)abort();}
 V get(F u,F v)const{
   F U=sat(u)*(w-1.01f),W=sat(v)*(h-1.01f);int x=U,y=W;U-=x;W-=y;
   auto p=rgb.data()+(x+y*w)*3;
   auto t=[&](int i){return V(p[i],p[i+1],p[i+2]);};return mix(mix(t(0),t(3),U),mix(t(w*3),t(w*3+3),U),W);
 }
} tex[4];
int W=1280,H=720;constexpr bool female=true;
F lips[1440];
struct Pr{F x,y,d;V col;};
struct Frame{
 vector<V> pix;vector<F> dep;vector<unsigned char> bytes;
 V camera,rt,up,look,key,fill,rim;
 F lens,t,lip,focus,spot=1,dim=1;
 int id,lod=0;bool crowdshot=false;
 V house,house2,floorC,hair;int pattern=-1;
 Frame(int i):pix(W*H),dep(W*H),bytes(W*H*3){
   id=i;t=id/24.f;lip=lips[id];house=female?V(16,34,86):V(94,10,32);house2=female?V(45,82,145):V(152,46,42);floorC=female?V(72,58,61):V(104,59,36);
   key=V(-.53,.75,.74).n();fill=V(1,.23,.5).n();rim=V(.58,.7,-.75).n();
 }
 void cameraAt(V pos,V at,F height){camera=pos;look=(at-pos).n();rt=look.c(Y).n();up=rt.c(look);focus=(at-pos).len();lens=H*focus/height;}
 Pr proj(V p,V col){V v=p-camera;F z=look.d(v),d=1/max(.01f,z);return {W*.5f+lens*d*v.d(rt),H*.5f-lens*d*v.d(up),z<.04f?-1.f:d,col};}
 void tri(Pr a,Pr b,Pr c,int texture=-1){
    if(a.d<=0||b.d<=0||c.d<=0)return;
    if(b.y<a.y)swap(a,b);
    if(c.y<a.y)swap(c,a);
    if(c.y<b.y)swap(c,b);
    int r=max(0,(int)ceilf(a.y)),rEnd=min(H,(int)ceilf(c.y));if(r>=rEnd||min({a.x,b.x,c.x})>=W||max({a.x,b.x,c.x})<0)return;
    F t0=1/(c.y-a.y),x0=(c.x-a.x)*t0;
    F den=(b.x-a.x)-(b.y-a.y)*x0;if(fabsf(den)<1e-5)return;
    F dd=(c.d-a.d)*t0,dx=((b.d-a.d)-(b.y-a.y)*dd)/den;
    V dc=(c.col-a.col)*t0,cx=((b.col-a.col)-dc*(b.y-a.y))/den;
    F ab=(b.x-a.x)/max(1e-7f,b.y-a.y),bc=(c.x-b.x)/max(1e-7f,c.y-b.y);
    for(int y=r;y<rEnd;y++){
       F u=a.x+(y-a.y)*x0,v=y<b.y?a.x+(y-a.y)*ab:b.x+(y-b.y)*bc;
       int l=max(0,(int)ceilf(min(u,v))),h=min(W,(int)ceilf(max(u,v)));if(h<=l)continue;
       V m=a.col+dc*(y-a.y)+cx*(l-u);
       F d=a.d+dd*(y-a.y)+dx*(l-u);
       for(int i=y*W+l,e=y*W+h;i<e;i++,d+=dx,m+=cx){
          if(d>dep[i]){dep[i]=d;pix[i]=texture<0?m:tex[texture].get(m.x/d,m.y/d)*(m.z/d);}
       }
    }
 }
 void quad(V a,V b,V c,V d,V color){
    Pr i=proj(a,color),j=proj(b,color),k=proj(c,color),l=proj(d,color);tri(i,j,k);tri(i,k,l);
 }
 void label(Basis q,F w,F h,int idx,F bright=1){
    auto f=[&](F u,F v){Pr p=proj(q((u-.5f)*w,(.5f-v)*h,0),{});p.col=V(u,v,bright)*p.d;return p;};
    Pr a=f(0,0),b=f(1,0),c=f(1,1),d=f(0,1);tri(a,b,c,idx);tri(a,c,d,idx);
 }
 V shade(V p,V n,V col,F gloss){
    if(gloss<0)return col*(-gloss);
    V view=(camera-p).n();
    F k=max(0.f,key.d(n)),l=max(0.f,n.d(fill)),h=max(0.f,n.d(rim)),fr=sq(1-sat(view.d(n)));
    V c=col*(V(.34,.33,.39)+V(.77,.69,.60)*k+V(.34,.38,.45)*l+V(.72,.46,.24)*h);
    F a=max(0.f,n.d((view+key).n())),b=max(0.f,n.d((view+rim).n()));
    F g=sq(sq(sq(a))),j=sq(sq(sq(b)));
    c+=V(1,.83,.63)*(fr*(5+101*h*h)+gloss*(sq(sq(g))+sq(j)*1.5f));
    c+=V(.44,.57,.99)*(fr*(9+20*l*l));
    return c*dim;
 }
 void box(Basis q,V d,V col,F gloss=0){
    V a=q.a*d.x,b=q.b*d.y,c=q.c*d.z,o=q.p;
    auto side=[&](V n,V x,V y){if((camera-o-n).d(n)<0)return;V m=o+n;quad(m-x-y,m+x-y,m+x+y,m-x+y,shade(m,n.n(),col,gloss));};
    side(a,b,c);side(-a,b,c);side(b,a,c);side(-b,a,c);side(c,a,b);side(-c,a,b);
 }
 template<class T> void mesh(int m,int n,T vertex){
    Pr a[160],b[160];Pr *l=a,*r=b;
    for(int j=0;j<=n;j++){
       for(int i=0;i<=m;i++)r[i]=vertex(F(i)/m,F(j)/n);
       if(j)for(int i=0;i<m;i++){tri(l[i],l[i+1],r[i]);tri(r[i],l[i+1],r[i+1]);}
       swap(l,r);
    }
 }
 void orb(Basis q,V radii,V col,F gloss=4,int m=16){
    if(lod)m=min(m,lod==2?6:10);
    mesh(m,max(4,m*5/8),[&](F u,F v){
       F h=pi*(v-.5f),a=tw*u;V o(cosf(h)*sinf(a),sinf(h),cosf(h)*cosf(a));
       V p=q(o*radii),n=q.vec({o.x/radii.x,o.y/radii.y,o.z/radii.z}).n();return proj(p,shade(p,n,col,gloss));
    });
 }
 void ball(V p,F r,V color,F g=10,int m=12){orb(Basis(p),one*r,color,g,m);}
 void rod(V a,V b,F w,F v,V color,F g=4,int m=10){
    V axis=(b-a).n();if(axis.len()<.1)return;V rt=(fabsf(axis.y)>.92f?Z:Y).c(axis).n(),out=rt.c(axis);
    if(lod)m=min(m,6);
    mesh(m,1,[&](F s,F k){V n=rt*cosf(tw*s)+out*sinf(tw*s),p=mix(a,b,k)+n*mix(w,v,k);return proj(p,shade(p,n,color,g));});
 }
 void tube(V a,V b,F w,V col,F g=5,int m=9){rod(a,b,w,w,col,g,m);}
 template<typename T>void strand(int n,T fn,F width,V c,F g=12,int s=7){
    V p=fn(0.f);for(int i=1;i<=n;i++){F u=F(i)/n;V v=fn(u);rod(p,v,width*(.38f+.68f*sinf(pi*(i-1)/n)),width*(.38f+.68f*sinf(pi*u)),c,g,s);p=v;}
 }
 struct Slice{F y,w,d,z=0;};
 void form(Basis q,const vector<Slice>&a,V color,F gloss=4,int m=32,F pleat=0){
    if(lod)m=lod==2?8:14;
    int count=a.size()-1;
    mesh(m,count,[&](F s,F v){
       int j=round(v*count);auto p=a[j],p0=a[max(0,j-1)],p1=a[min(count,j+1)];
       F ang=tw*s,h=sinf(ang),f=cosf(ang),k=cosf(14*ang+t*2+v*2),r=1+pleat*k*(1-v);
       V pos=q(p.w*h*r,p.y,p.z+p.d*f*r);
       F da=ang-pleat*10*(1-v)*sinf(14*ang+t*2+v*2);
       V n=q.vec(V(p.w*cosf(da),0,-p.d*sinf(da)).c(V((p1.w-p0.w)*h,p1.y-p0.y,p1.z-p0.z+(p1.d-p0.d)*f))).n();
       return proj(pos,shade(pos,n,color*(1+pleat*k*1.5f),gloss));
    });
 }
 void glow(V pos,F size,V col,F power=1){
    Pr p=proj(pos,col);if(p.d<=0)return;
    F r=size*lens*p.d;int u=max(0,(int)(p.x-r)),v=min(W,(int)(p.x+r+1));if(u>=v)return;
    for(int j=max(0,(int)(p.y-r));j<min(H,(int)(p.y+r+1));j++)for(int i=u;i<v;i++){
       F z=(sq(j-p.y)+sq(i-p.x))/sq(r);
       if(z<1&&dep[j*W+i]<p.d*1.15f)pix[j*W+i]+=col*(power*sq(1-z)/(.8f+z*10));
    }
 }
 void soften(int r){
    if(r<1)return;
    vector<V> temp(pix.size());
    for(int j=0;j<2;j++){
       for(int y=0;y<H;y++){
         int i=y*W; V sum=pix[i]*r;for(int k=0;k<=r;k++)sum+=pix[i+k];
         for(int x=0;x<W;x++){temp[i+x]=sum/(2*r+1);sum+=pix[i+min(W-1,x+r+1)]-pix[i+max(0,x-r)];}
       }
       vector<V> sum(W);
       for(int k=-r;k<=r;k++)for(int x=0;x<W;x++)sum[x]+=temp[max(0,k)*W+x];
       for(int y=0;y<H;y++)for(int x=0;x<W;x++){pix[y*W+x]=sum[x]/(2*r+1);sum[x]+=temp[min(H-1,y+r+1)*W+x]-temp[max(0,y-r)*W+x];}
    }
 }


 void face(Basis q,bool girl,bool senior,V skin,int seed,F talk,F smile,F gaze){
   F s=seed*1.334f,phase=fmodf(t+s,3.72f);
   F blink=1-S(phase,0,.115)*S(phase,3.72f,3.625f);
   V ink(27,15,20),hair=senior?V(115,105,96):V(30,19,24);
   if(seed>5){V colors[]={{55,31,23},{22,17,24},{112,68,40},{37,20,19},{164,130,82},{12,10,18}};hair=colors[seed%6];}
   F rx=girl?.109f:.116f,ry=.155f;
   F chin=girl?.235f:.071f;
   auto width=[=](F h){return rx*(1-chin*S(-h,.08f,.96f));};
   auto coord=[&](F u,F v){
     F h=sinf(pi*(v-.5)),z=cosf(pi*(v-.5)),a=tw*u,front=cosf(a);
     F x=z*sinf(a)*width(h),y=h*ry,depth=z*front*.128f;
     F lower=S(-h,.18,1);
     depth+=lower*.058;
     F bump=expf(-sq((fabsf(x)-.057f)/.036f)-sq((y+.026f)/.032f));
     depth+=sat(front)*(.009f*bump-.005f*expf(-sq((y-.014f)/.02f)));
     return V(x,y,depth);
   };
   auto surface=[&](F x,F y,F ext=0){
     F h=y/ry,v=.5f+asinf(clamp(h,-1.f,1.f))/pi;
     F u=asinf(clamp(x/(width(h)*sqrtf(max(.001f,1-h*h))),-.999f,.999f))/tw;
     return coord(u,v)+Z*ext;
   };
   int m=lod?14:56;
   mesh(m,m*3/4,[&](F u,F v){
     V a=coord(u,v),p=q(a);
     V n=q.vec((coord(u+.001,v)-coord(u-.001,v)).c(coord(u,v+.001)-coord(u,v-.001))).n();
     F blush=expf(-sq((fabsf(a.x)-.057)/.036)-sq((a.y+.032)/.029))*sat(a.z*11);
     F shadow=.8f+.2f*S(a.y,-.144f,-.05f)-.21f*S(a.y,.081,.12);
     V c=mix(skin,skin*V(1,.62,.66),blush*(girl?.46f:.31f));
     return proj(p,shade(p,n,c*shadow,11));
   });
   for(int j:{-1,1}){
     orb(q.shift({j*rx*.956f,-.013,-.005}),{.021,.037,.023},skin,5,14);
     if(!lod)orb(q.shift({j*rx,-.013,.012}),{.012,.022,.007},skin*V(.8,.58,.62));
     if(girl){
       ball(q(j*rx,-.042,.016),.0085,cream,110);
       if(!lod){tube(q(j*rx,-.046,.016),q(j*rx,-.068,.017),.00155,gold,62);orb(q.shift({j*rx,-.07,.017}),{.007,.011,.007},cream,120);}
     }
   }
   // Hair follows a swept elliptical cap, each lock takes its own path from the part to the nape.
   auto hc=[&](F a,F v,F extra=0){
      F front=cosf(a),side=sinf(a);
      F line= mix(-.94f,.74f,S(front,-.6f,.96f))-.18f*expf(-sq((side+.39)/.2))*sat(front);
      if(girl)line+=.085f*front;
      if(!girl&&!senior)line-=.17f*sat(front)+.09f*side;
      if(senior)line+=.133f*sat(front);
      F h=mix(line,pi*.5f,v);
      F r=1+extra+.058f*sinf(v*pi)*sat(front);
      F curl=(girl?0.f:senior?.023f:.048f)*expf(-sq((side-.32f)/.62f))*sat(front)*sinf(pi*v);
      return V((rx+.012f)*sinf(a)*cosf(h)*r,.163f*sinf(h)*(1+(r+curl-1)*sq(cosf(h)))+.006f,.146f*cosf(a)*cosf(h)*(r+curl)-.007f);
   };
   mesh(m, lod?6:19,[&](F a,F b){
     V p=hc(tw*a,b),n=q.vec(p+V(0,-.015,-.002)).n();
     return proj(q(p),shade(q(p),n,hair*(.93f+.085f*cosf(a*tw*12)),22));
   });
   if(girl){
      orb(q.shift({0,-.014,-.139}),{.094,.076,.069},hair,21,lod?12:32);
      if(!lod)for(int i=0;i<9;i++)ball(q(.073*cosf(i*.46),.024+.04*sinf(i*.46),-.165),.007,cream,110);
   }
   if(lod==0){
     for(int j=0;j<44;j++){
       F a=tw*j/44;
       strand(9,[&](F u){F x=a+.29f*sinf(pi*u)*cosf(a);return q(hc(x,u,.017f));},.002f+.0015f*rnd(j),hair*(.76f+.45f*rnd(j+2)),24);
     }
     for(int j=0;j<13;j++){
       F a=j/12.f;
       strand(22,[&](F u){F f=mix(-.47f,1.53f,u),v=.012f+.55f*a+.21f*sinf(u*pi);V p=hc(f,v,.045f);p.y-=(girl?.025f:senior?.008f:.044f)*(1-a)*sinf(u*pi);p.z+=(!girl&&!senior?.022f:.004f)*sinf(u*pi);return q(p);},.011f,hair*(1.13f-.19f*rnd(j)),24);
     }
     for(int j=0;j<6;j++){
       F a=j/6.f;
       strand(10,[&](F u){F f=mix(-.48f,-1.4f,u);return q(hc(f,.02f+.34f*a+.11f*sinf(u*pi),.04f));},.008,hair*(1.1f-.21f*rnd(j)),22);
     }
   }
   if(lod==2){
       for(int s:{-1,1})orb(q.shift(surface(s*.047,.01,.009)),{.019,.007,.006},ink);
       orb(q.shift(surface(0,-.064,.009)),{.024,.006,.006},red);return;
   }
   for(int j:{-1,1}){
     F x=j*.046f,y=.009,ew=.023f,eh=(girl?.0105f:.0095f)*(1-blink)*(1-.18f*smile);
     if(lod){
       orb(q.shift(surface(x,y,.002)),{.019,.007,.006},cream*.68f);
       ball(q(surface(x,y,.008)),.0085,ink);
       tube(q(surface(j*.023,.031,.005)),q(surface(j*.068,.039,.005)),.004,hair);
       continue;
     }
     auto edge=[&](F v,int side){
       F k=v*2-1;V pt=surface(x+ew*k,y+(side==1?1:-.58f)*eh*(1-k*k)+.002f*j*k+.003f*smile*k*k,.002);
       return pt;
     };
     mesh(22,4,[&](F u,F w){V p=mix(edge(u,-1),edge(u,1),w);p.z+=.002*sinf(pi*w);return proj(q(p),V(225,201,184)*dim);});
     F irisX=x+gaze*.006f,irisY=y+.0015f;
     if(eh>.001f){
       for(int layer:{0,1,2}){
         F r=(layer==0?.009:layer==1?.0077:.0049);
         mesh(20,4,[&](F u,F w){
           F i=irisX+r*cosf(u*tw)*w,o=irisY+r*sinf(u*tw)*w,k=(i-x)/ew;
           o=clamp(o,edge(.5f+k/2,-1).y,edge(.5f+k/2,1).y);
           V col=layer==0?ink:layer==1?mix(V(84,44,29),ink,S(o,y-.008,y+.004)):V(14,8,16);
           return proj(q(surface(i,o,.0043f+layer*.0003f)),col*dim);
         });
       }
       if(eh>.004f)ball(q(surface(irisX-.003f,y+.003f,.006)),.0019,one*250,-1);
     }
     for(int k:{1,-1})strand(16,[&](F u){return q(edge(u,k)+Z*.003f);},k==1?(girl?.0026f:.0019f):.0008f,k==1?ink:skin*.51f,0);
     F browUp=.0035f*(sinf(t*3.5f)+talk);
     strand(14,[&](F u){V p=surface(j*(.021f+.057f*u),.035f+.008f*sinf(pi*u)-.004f*u+browUp+.002f*j,.0025f);return q(p);},girl?.0038f:.0057f,senior?V(73,56,50):hair,1);
     if(girl)strand(7,[&](F u){return q(surface(x+j*(ew-.005f+.011f*u),y+.004f+u*.004f,.004f));},.00165,ink);
   }
   if(lod){orb(q.shift(surface(0,-.065,.003)),{.024,.005,.004},red);
     orb(q.shift(surface(0,-.018,.003)),{.015,.025,.023},skin,9);return;}
   form(q,{{-.043,.004,.002,.138},{-.037,.016,.011,.139},{-.029,.015,.017,.141},{-.019,.011,.017,.134},{.009,.009,.011,.124},{.031,.012,.008,.120}},skin,9,22);
   for(int j:{-1,1}){
     orb(q.shift({j*.012f,-.034,.14}),{.009,.006,.008},skin*.94,7);
     orb(q.shift({j*.009f,-.038,.146}),{.0041,.0017,.002},skin*.37,0);
   }
   F sw=.025f+.007f*smile-.005f*talk,opening=.0008f+talk*.0121f;
   V lipstick=girl?V(157,41,54):V(135,65,54);
   auto lipline=[&](F u,F w,F extr){F k=2*u-1,v=1-k*k;return surface(sw*k,-.067f+.009f*smile*k*k-.0036f*talk+w*v,.003f+extr*v);};
   mesh(24,4,[&](F u,F w){return proj(q(lipline(u,(2*w-1)*opening,.003)),V(44,11,19)*dim);});
   if(talk>.09f)mesh(18,2,[&](F u,F w){return proj(q(lipline(.1f+u*.8f,opening*(.331f+.677f*w),.0034f)),V(222,193,167)*dim);});
   for(int s:{-1,1})mesh(24,5,[&](F u,F w){F rr=s==-1?.0065f:.005f+.0025f*sinf(pi*4*abs(u-.5f));V p=q(lipline(u,s*(opening+rr*w),.004f+.001f*sinf(pi*w)));
      return proj(p,lipstick*((s==1?.89f:1.18f)+.15f*sinf(pi*w))*dim);
   });
 }


 V joint(V a,V b,F len1,F len2,V out){
   V d=(b-a).n();F h=max((b-a).len(),.001f);F w=(sq(len1)-sq(len2)+sq(h))/(2*h);
   return a+d*w+(out-d*d.d(out)).n()*sqrtf(max(0.f,sq(len1)-sq(w)));
 }
 F stair(F x){return x< -3.63?-.51f:x< -3.21?-.34f:x< -2.79?-.17f:0;}
 F stepTime(){return (t-21.5f)/.56f;}
 F walkX(){return -4.68f+.42f*clamp(stepTime()-.5f,0.f,10.f);}
 V foot(int s){
   F a=stepTime();int k=2*int(floorf((a+(s==1?1:0))*.5f))-(s==1?1:0);
   auto pos=[](int i){return -4.68f+.42f*clamp(i,0,10);};
   F x=pos(k),z=pos(k+2),u=sat(a-k-1);
   F hi=stair(z)-stair(x);
   return V(mix(x,z,S(u,.09,.97)),stair(x)+hi*S(u,0,.54)+.13f*sinf(pi*u)*sat((z-x)*2.2f),-.108f*s);
 }
 Basis document(){
   F handover=S(t,27.9,29.6),take=S(t,30,31.35),show=S(t,31.45,33.1);
   V p=mix({.21,1.08,.20},{0,1.205,.22},handover);
   p=mix(p,{-.34,1.13,.235},take);p=mix(p,{-.475,1.225,.31},show);
   p.y+=.006f*sinf(t*4);
   return Basis(p).yaw(-.51f+.55f*handover+.33f*take-.36f*show).tilt(-.22f+.16f*show).roll(.025f*sinf(t*3));
 }
 Basis cue(Basis base){return base.shift({0,1.208f+.018f*sinf(2*t)+.043f*S(t,11,12)-.082f*S(t,16.8f,18.1f),.311}).tilt(-.62f+.09f*sinf(2*t));}
 void person(Basis loc,int role,int seed=1){
   // Presenter, laureate, second presenter or member of the audience.
   bool extra=role==3,host=role==0||role==2,win=role==1;
   bool girl=extra?(seed%3==0||seed%7==1):(host?role==2:female);
   bool senior=extra?seed%7==0:role==0;
   bool walking=win&&t<27.8,receiving=!extra&&t>=19.54&&t<34.8;
   bool speaking=!extra&&((host&&t<19.5f&&(role==2?t<15.47f:!female||t>=15.47f))||(win&&t>=35.8f));
   F swing=sin(pi*stepTime()),walk=walking?S(t,21.5,22.3)*S(t,27.8,26.8):0.f;
   F bow=extra?0:win?.29*S(t,28.2,28.85)*S(t,29.5,28.9)+.57*S(t,55.7,56.64)*S(t,57.9,56.68):.135*S(t,28.23,28.9)*S(t,29.8,29);
   F turnTorso=.018f*sinf(t*1.76f+seed)+walk*swing*.074f;
   F breath=.004f*sinf(t*3+seed);
   F clap=extra?(.5f+.5f*sinf(t*tw*(2.5f+1.3f*rnd(seed))+seed*7.1f)):(host?S(t,31.38,32):0);
   bool clapHost=host&&t>31.52;
   Basis q=loc.shift({0,.952f,0}).tilt(bow+.043f*walk).yaw(turnTorso).shift({0,-.952f+breath,0});
   V skin=senior?V(214,152,114):girl?V(235,174,137):V(221,156,113);
   V suit=win?V(22,33,53):V(28,26,33),dress=win?V(218,184,135):V(24,80,90);
   if(extra){V sk[]={V(218,147,104),V(127,75,54),V(236,184,154),V(182,116,80),V(226,163,130)};
     skin=sk[(seed*3+seed/4)%5];V dcols[]={{25,79,78},{140,29,48},{36,51,94},{134,80,63},{74,29,79},{150,103,58}};dress=dcols[seed%6];suit=coal*(.73f+1.14f*rnd(seed+8));}
   if(!extra){
     for(int s:{-1,1}){
       V a=q(.093*s,.91,0),b=walking?foot(s)+Y*.086f:loc(.103*s,.086,s*.023);
       V k=joint(a,b,.423,.410,loc.c);V leg=girl?skin:suit;
       if(!girl){rod(a,k,.103,.078,leg,6,18);ball(k,.078,leg,6);rod(k,b,.079,.069,leg,6,18);}
       else {rod(b,mix(b,k,.31),.031,.046,leg,5,13);}
       Basis shoe(b-Y*.041f,loc.a,loc.b,loc.c);shoe=shoe.yaw(.095f*s);
       orb(shoe.shift({0,0,.049}),{.07,.047,.149},girl?gold:V(13,14,22),45);
       orb(shoe.shift({0,.025,.001}),{.064,.057,.08},girl?gold:V(13,14,22),25);
     }
   }
   tube(q(0,1.414,-.007),q(0,1.64,-.011),girl?.066:.072,skin*.83,7,20);
   if(!girl){
      form(q,{{.796,.194,.104},{.84,.209,.137},{1.023,.186,.136},{1.16,.181,.127},{1.35,.217,.14},{1.428,.246,.121,-.009},{1.474,.182,.099,-.005},{1.51,.077,.074}},suit,8);
      V ivory(234,227,213);V coat=senior?V(52,49,55):V(39,50,70);
      for(int s:{-1,1}){
        quad(q(0,1.51,.095),q(s*.116,1.459,.102),q(s*.075,1.341,.147),q(0,1.14,.156),ivory*.91);
        V bottom=q(0,1.126,.16),edge=q(s*.171,1.387,.108),top=q(s*.089,1.5,.074);
        quad(bottom,edge,q(s*.123,1.419,.132),q(s*.114,1.416,.139),coat*.93);
        quad(bottom,q(s*.114,1.416,.139),top,q(s*.063,1.434,.15),coat*1.18);
        quad(q(s*.012,1.495,.118),top,q(s*.091,1.411,.16),q(s*.026,1.441,.166),ivory);
        orb(q.shift({s*.031f,1.447,.175}).roll(s*.14f),{.039,.023,.015},win?V(26,22,32):V(29,20,28),19);
      }
      ball(q(0,1.447,.183),.019,coal,17);
      for(int i=0;i<3;i++)ball(q(0,1.35-i*.056,.159),.006,coal,28,7);
      for(int i=0;i<2;i++)ball(q(0,1.082-i*.115,.14),.011,V(34,27,25),44);
      quad(q(.108,1.296,.131),q(.14,1.321,.12),q(.182,1.306,.094),q(.177,1.293,.095),cream);
      ball(q(.118,1.399,.144),.014,gold,51);
      if(senior&&!extra){
        for(int s:{-1,1})strand(12,[&](F u){return q(s*(.102f-.098f*u),1.466f-.24f*u,.152f+.028f*u);},.0045,gold,45);
        orb(q.shift({0,1.212,.174}),{.032,.032,.008},gold,66);
      }
   }else{
      if(!extra){
        F lift=walk*(.091+.057*fabsf(swing)),reach=walk*(.12f+.052f*fabsf(swing));
        form(q,{{.063f+lift,.29f,.273f+reach,-.04f},{.11f+lift,.283f,.268f+reach,-.04f},{.34f+lift*.5f,.245f,.228f+reach,.013f},{.58,.224f,.202f+reach*.71f,.013f},{.72,.201f,.18f+reach*.38f,.003f},{.91,.195,.151,0},{1.04,.167,.128},{1.11,.149,.119}},dress,24,84,.058);
      }
      form(q,{{.87,.191,.144},{.977,.181,.144},{1.109,.143,.117},{1.19,.154,.13},{1.29,.179,.162,.017},{1.359,.183,.148,.011},{1.414,.199,.106,-.005},{1.44,.176,.094}},dress,26);
      form(q,{{1.386,.128,.098,.007},{1.435,.198,.099},{1.466,.16,.092},{1.496,.073,.062}},skin,7);
      for(int s:{-1,1}){
         strand(14,[&](F u){return q(s*(.022f+.16f*u),1.324f+.107f*u,.171f-.073f*u*u);},.0031f,gold,49);
         for(int i=0;i<14;i++){F u=i/14.f;ball(q(s*.081f*cosf(u*pi/2),1.486-.097*sinf(u*pi/2),.072+.079*sinf(u*pi/2)),.0068,cream,81,lod?6:9);}
      }
      ball(q(0,1.382,.159),.012,gold,91);
      rod(q(0,1.083,0),q(0,1.1,0),.15,.144,dress*.74,27,30);
      if(win)for(int i=0;i<20;i++){F a=i*tw/20;ball(q(.151*sinf(a),1.105,.125*cosf(a)),.006,gold,54);}
   }
   F nod=.034f*sinf(3.54f*t+seed)+.022f*cosf(6.2f*t+seed);
   F yaw=.114f*sinf(1.09f*t+seed)+.057f*cosf(1.8f*t);
   F gaze=sin(t*2.21+seed);
   if(host&&t<19.55){
       F glance=S(t,10.8f,11.9f)*S(t,17.36f,16.67f);
       nod+=.31f*glance-.058f*S(t,16.94,18.35);yaw-=.09f;
   }
   if(receiving&&t>27){nod+=.235f*S(t,27.5,29.1)*S(t,32.1,30.5);yaw+=(win?.15f:-.16f)*S(t,32,31);}
   if(extra){nod*=1.8f;yaw*=.82f;}
   if(win&&t>36)nod+=.18f*S(t,44.6,45.1)*S(t,46.2,45.2)+.095f*S(t,53.6,54)*S(t,54.8,54.1);
   Basis head=q.shift({0,1.572,-.002}).yaw(yaw).tilt(nod).roll(.034*sinf(t*1.9+seed)).shift({0,.11,.014});
   face(head.size(girl?1.045:1.03),girl,senior,skin,seed,speaking?lip:0,extra?.91f:win?.7f:host&&t<16?.24f:.74f,gaze);
   if(senior&&!lod){
     for(int s:{-1,1}){
        strand(26,[&](F u){F x=.048f+.037f*cosf(tw*u);return head(s*x,.008+.026*sinf(tw*u),.145f-.35f*(x-.046f));},.0029,gold*.64f,63);
        tube(head(s*.085,.014,.13),head(s*.118,.016,.0),.0026,gold*.67,33);
     }
     tube(head(-.014,.017,.157),head(.014,.017,.157),.0027,gold*.72,38);
   }
   for(int s:{-1,1}){
     V a=q(s*(girl?.188:.214),1.404,0),b=loc(s*.251,.848+.012f*sinf(t*2),.102f),axis=loc.b*(-1);
     if(walking)b+=loc.c*(.224f*walk*swing*s)+Y*(.07f*walk*abs(swing));
     if(extra||clapHost){
       F gap=extra?clap:.5f+.5f*sinf(t*tw*3.1);
       V goal=q(s*(.027f+.126f*gap),1.274+.032f*sinf(t*6+seed)+.034f*s,.367+.036f*s);
       b=mix(b,goal,extra?1.f:clap);axis=(q.c*.47f+q.b).n();
     }
     if(host&&t<19.55){
        b=cue(loc)(s*.15,-.038,-.024);axis=(loc.b+loc.c*.3f).n();
     }
     if(receiving){
       F amount=win?S(t,28.4f-(s==1?.6:0),s==1?29.7f:31.1f)*S(t,35,34.5):S(t,s==1?30.98f:30.4f,s==1?30.1f:29.f);
       V goal=document()(s*.216,-.084,-.029);
       if(host)goal=document()(s==1?.224:.102,s==1?-.069f:-.152f,-.023f);
       if(win&&s==1)goal=mix(document()(-.191,-.139,-.032),document()(.217,-.091,-.025),S(t,29.97,31.48));
       b=mix(b,goal,amount);axis=mix(axis,Y+Z*.25,amount).n();
     }
     if(win&&t>=34.8){
       F gesture=(s==1?S(t,37,38.9)*S(t,42.75,41.5):S(t,47,48)*S(t,50.5,49.4));
       b=mix(loc(s*.23,1.112,.323),loc(s*.206,1.304f+.039f*sinf(t*4),.362),gesture);
       axis=(loc.c*.7f+loc.b*gesture).n();
     }
     V e=joint(a,b,.305,.316,loc.a*s*.4f-Y-loc.c*.47f),cloth=girl?dress:suit;
     F radius=girl?.057f:.075f;
     rod(a,e,radius,radius*.76f,cloth,10,14);ball(a,radius,cloth,12,16);ball(e,radius*.778f,cloth,9);
     V wrist=mix(e,b,.865f);
     rod(e,wrist,radius*.793f,girl?.036:.052,cloth,10,14);
     rod(wrist,b,girl?.034:.045,girl?.028:.035,girl?skin:cream,9);
     if(girl)rod(mix(wrist,b,.2),mix(wrist,b,.52),.036,.035,gold,54);
     V side=axis.c(loc.c).n();if(side.len()<.9)side=loc.a;
     if(extra||clapHost)side=(loc.c-axis*axis.d(loc.c)).n();
     if((receiving&&!clapHost&&((win&&t>29.8)||(!win&&t<30)))||(host&&t<19.55)){
       Basis prop=receiving?document():cue(loc);
       orb(Basis(b,prop.a,prop.b,prop.c),{.036,.052,.024},skin,7,17);
       V tip=b-prop.a*(s*.018f)+prop.c*.042+prop.b*.026;
       V root=b+prop.c*.028f;
       rod(root,tip,.014,.011,skin,5,10);ball(tip,.011,skin);
       for(int j=0;j<4;j++){
          V pad=b+prop.b*(.043f-.017f*j)+prop.a*(s*.01);
          orb(Basis(pad,prop.a,prop.b,prop.c),{.034,.008,.015},skin,5,10);
       }
       continue;
     }
     Basis palm(b,side,axis,side.c(axis).n());
     orb(palm.shift({0,.02,0}),{.038,.062,.025},skin,7,lod?8:12);
     if(!lod){
       for(int j=0;j<4;j++){
         F dx=(j-1.5f)*.016f;
         V u=palm(dx,.052,0),v=palm(dx, .093-.007f*abs(j-1),.006);
         rod(u,v,.009,.007,skin,4);ball(v,.007,skin);
       }
       V a=palm(-s*.021,.021,.005),m=palm(-s*.042,.059,.019);rod(a,m,.016,.01,skin);ball(m,.01,skin);
     }
   }
 }


 void auditorium(){
    // Pleated velvet, illuminated organ pipes, arched proscenium and brass trim.
    F heat=female?.14f:.21f;
    V brass(183,109,48);
    for(int j=0;j<H;j++)for(int i=0;i<W;i++)pix[j*W+i]=house*.17f;
    for(int j=-110;j<110;j++){
      F x=j*.127f,z=-3.74f+.07f*abs(x);
      F a=.39f+.59f*rnd(j+77);
      V c=house*(.39f+.35f*rnd(j+1));
      for(int i=0;i<2;i++){
        F u=x+i*.0635f,v=u+.0635f,p=z+i*.094f,h=z+(1-i)*.094f;
        quad({u,-1,p},{v,-1,h},{v,10,h},{u,10,p},c*(i?1.12:.6));
      }
      if(abs(x)>2.4f&&j%2==0){
         F height=3.9f+1.18f*cosf(x*1.92)+(female?sin(x*2.7f):0);
         rod({x,0,z+.28f},{x,height,z+.28f},.067,.067,brass*.6,46,12);
         for(int k=1;k<4;k++)tube({x,height-.09f*k,z+.28f},{x,height-.09f*k+.024f,z+.28f},.081,brass,25);
         if(j%4==0)quad({x-.03f,0,z+.36f},{x+.03f,0,z+.36f},{x+.03f,4,z+.36f},{x-.03f,4,z+.36f},light*(.5f+heat*sinf(t*1.71+j)));
      }
    }
    // Backdrop
    for(int k=0;k<=5;k++){
      F r=3.2f+k*.16f,y=.46f,z=-2.65f+.042*k;
      V col=k==3?light*1.5f:k==0?brass:brass*.78f;
      V last;
      for(int i=0;i<=74;i++){
        F a=i*pi/74;V p(r*cosf(a),y+r*sinf(a),z);
        if(i)tube(last,p,k%2==0?.032:.010,col,55);
        if(k==4)ball(p,.034,light*1.62f,-1,6);
        last=p;
      }
    }
    label(Basis(V{0,2.46,-2.765}),4.32,1.944,0,1.08f);
    for(int s:{-1,1}){
      box(Basis(V{s*4.888f,2.4f,-2.32f}),{.72,2.59,.18},house);
      for(int k:{-1,1})for(int i=0;i<3;i++)box(Basis(V{s*4.888f+k*(.64f+i*.064f),2.4f,-2.117f}),{.012f,2.59f,.052f},gold,45);
      label(Basis(V{s*4.888f,2.226,-2.087}),1.29,1.29,1);
      for(int i=0;i<24;i++){
        F u=i*.41,v=-2.83f+.02f*i;
        ball({s*(4.024f+.145f*i),3.77f+.57f*cosf(u),v},.044,light*1.7,-1,7);
      }
    }
    for(int i=0;i<180;i++){
      F x=rnd(i+861)*25-12.5f,y=.26f+rnd(i+201)*5.4f,z=-2.8f+rnd(i+93)*.2f;
      if(fabsf(x)<2.45f&&y>1.39f)continue;
      F b=.26+.65*rnd(i+37)+.12*sinf(i+t*.8f);
      ball({x,y,z},.015f+.025f*rnd(i),light*b,-1,5);
    }
    for(int j=-14;j<=14;j++){
       F x=j*.47f;
       for(F y:{.20f,.67f,4.6f})ball({x,y,-2.21},.033,light,-1,7);
       if(j%3==0){
          box(Basis(V{x,.134,-2.19}),{.17,.10,.081},coal);
          V p(x,.23,-2.16);
          glow(p,1.02,light,.58);
          V last=p;
          for(int k=0;k<8;k++){
            F y=k*.455f+.16f;V r=p+V(y*.34*sinf(j*.7f+t*.49f),y,.042);
            glow(r,.31f+y*.16f,(j%2)?V(123,136,204):light,.29f/(1+.21f*y));
          }
       }
    }
    for(int j:{0,1,2,3})box(Basis(V{0,.031f+j*.037f,-2.39}),{8,.009,.055},j%2?light:gold,19);
 }
 void floor(){
    box(Basis(V{0,-.67,0}),{10,.16,4},floorC*.55);
    box(Basis(V{1.8,-.28,.02}),{4.59,.28,2.21},floorC*.64f);
    for(int i=0;i<2;i++){
       F xx=-3.63f+.42f*i,y=-.34f+.17f*i;
       box(Basis(V{xx+.21f,y-.255f,.02}),{.21,.255,2.21},floorC*.88f);
       box(Basis(V{xx+.01f,y-.012f,.02}),{.012,.015,2.21},light);
       box(Basis(V{xx+.21f,y-.018f,2.237f}),{.21,.013,.011},light);
    }
    for(int j=0;j<2;j++){
       box(Basis(V{1.8f,-.022f-j*.078f,2.242f}),{4.59,.011,.012},gold,46);
       box(Basis(V{-2.788f,-.022f-j*.078f,.02}),{.012,.011,2.21},gold,45);
    }
    for(int j=-7;j<8;j++){
       F z=j*.271;
       quad({-2.782,.0007f,z},{6,.0007f,z},{6,.0007f,z+.266f},{-2.782,.0007f,z+.266f},floorC*(.74f+.096f*rnd(j)));
    }
    for(int j=-7;j<=6;j++){
       F x=j*.745f;V p(x,.049,-1.92);
       glow(p,.6,light,.32);
    }
    for(int j:{0,1,2}){
      F r=1.838f+j*.044f;
      for(int k=0;k<85;k++){
         F a=k*tw/85,b=a+tw/85;
         auto g=[](F a,F r){return V(r*cosf(a),.002f,r*sinf(a));};
         quad(g(a,r),g(a,r+.012f),g(b,r+.012f),g(b,r),gold*.84f);
      }
    }
 }
 void shadow(V p,F r){
    for(int j=0;j<7;j++){
       F a=.016f+(j+1)*.053*r;
       V d=p+Y*(.004f+(6-j)*.0001f);
       for(int k=0;k<24;k++){
        F u=k*tw/24,v=(k+1)*tw/24;
        V c=floorC*(.18f+.069f*j);
        tri(proj(d,c),proj(d+V(cosf(u)*a,0,sinf(u)*a*.6),c),proj(d+V(cosf(v)*a,0,sinf(v)*a*.6),c));
       }
    }
 }
 void lectern(V pos,bool emblem=true){
    Basis q(pos);
    V wood=female?V(22,33,55):V(66,24,20);
    if(emblem){
       box(q.shift({0,.51,.412}),{.28,.52,.088},wood,11);
       box(q.shift({0,1.048,.373}).tilt(.131),{.365,.044,.217},wood*1.32f,12);
       for(int k:{-1,1})box(q.shift({k*.269f,.51,.509}),{.007,.511,.009},gold,20);
       for(F k:{.983f,.235f})box(q.shift({0,k,.509}),{.272,.005,.009},gold,27);
       label(q.shift({0,.72,.505}),.362,.362,1);
       box(q.shift({0,.047,.392}),{.363,.047,.179},wood,11);
    }
    for(int i:{-1,1}){
       V a=q(i*.234f,1.07,.398),b=q(i*.208f,1.361,.343),c=q(i*.104f,1.501,.244);
       if(!emblem)tube(q(i*.234f,0,.398),a,.011,coal,16);
       tube(a,b,.007,coal,21);tube(b,c,.006,coal,18);ball(b,.009,coal);
       rod(mix(b,c,.74f),c,.012,.015,coal,28,12);
       V k=c+(c-b).n()*.036;
       tube(c,k,.018,V(38,41,44),18,12);ball(k,.018,V(38,41,44),9);
       tube(mix(b,c,.91f),mix(b,c,.96f),.016,gold,34);
    }
 }
 void seated(){
    dim=.67;
    for(int j=-12;j<=12;j++){
      F x=j*.81f;
      box(Basis(V{x,2.26,8.65}),{.401,3.65,.28},house*.54);
      rod({x,0,8.26},{x,6,8.26},.093,.086,gold*.69,46);
      for(int y=0;y<5;y++)ball({x+.18f,1.664f+.39f*y,8.2f},.045,light,-1,8);
      for(F y:{3.1f,3.22f,3.4f})box(Basis(V{0,y,8.15}),{12,.04,.06},gold,45);
    }
    for(int j=5;j>=0;j--){
       dim=.86f-j*.083f;lod=j>=2?2:1;key=V(.5,.79,-.64).n();fill=V(-1,.42,-.48).n();
       for(int i=-9;i<=9;i++){
         F x=i*.698f+(j%2?.314f:0),y=j*.24f-.384f,z=3.52f+j*.782f;
         if(abs(x)<.28)continue;
         int seed=(j+1)*33+i;
         Pr point=proj({x,y+1.52f,z},{});
         if(point.x< -W*.2f||point.x>W*1.2f)continue;
         Basis q=Basis(V{x,y,z}).yaw(pi+.06f*x+.16f*(rnd(seed)-.5f));
         box(q.shift({0,1.10,-.189}),{.311,.398,.105},red*.56f);
         orb(q.shift({0,1.493,-.189}),{.311,.116,.105},red*.58f);
         int ll=lod;
         if(j<2&&abs(x)<2.9)lod=0;
         if(j<4){box(q.shift({0,.473,.017}),{.212,.33,.133},V(30,23,34));orb(q.shift({0,.813,.113}),{.21,.128,.218},V(38,28,39));}person(q.size(.95f+.085f*rnd(seed+14)),3,seed);lod=ll;
       }
       if(j==2)soften(W/440);
    }
    dim=1;lod=0;
 }
 void flash(){
    // Warm lens halation
    int step=8,ww=W/step,hh=H/step;
    vector<V> b(ww*hh),a(ww*hh);
    for(int j=0;j<hh;j++)for(int i=0;i<ww;i++){
       V avg;
       for(int v=1;v<step;v+=2)for(int u=1;u<step;u+=2){
         V p=pix[(j*step+v)*W+i*step+u]; avg+=p*(.0625f*S(p.x+p.y*.6f,211.f,390.f));
       }b[j*ww+i]=avg;
    }
    for(int j=0;j<hh;j++)for(int i=0;i<ww;i++){
       V q;for(int k=-4;k<=4;k++)q+=b[j*ww+clamp(i+k,0,ww-1)]*((5-abs(k))*.04f);
       a[j*ww+i]=q;
    }
    for(int j=0;j<hh;j++)for(int i=0;i<ww;i++){
       V q;for(int k=-4;k<=4;k++)q+=a[clamp(j+k,0,hh-1)*ww+i]*((5-abs(k))*.04f);
       b[j*ww+i]=q;
    }
    for(int j=4;j<(hh-1)*8+4;j++)for(int i=4;i<(ww-1)*8+4;i++){
       int l=((j-4)/8)*ww+(i-4)/8;
       F u=((i-4)%8)*.125f,v=((j-4)%8)*.125f;
       pix[j*W+i]+=mix(mix(b[l],b[l+1],u),mix(b[l+ww],b[l+ww+1],u),v)*.116f;
    }
    for(int j=0;j<5;j++){
       F secs[]={19.96,26.77,30.125,31.793,55.67};F a=max(0.f,1-abs(t-secs[j])/.153f);
       if(a>0)for(auto &p:pix)p+=V(95,107,132)*(a*a);
    }
 }
 void render(){
    F e=t;bool audience=(e>=19.54f&&e<22.33f);
    F hostX=female?-.58f:0.f;
    V hostPos(hostX,0,0),other(.6,0,0);
    F bl=0;
    if(e<3.8)cameraAt({1.61f-.32f*e,1.88f+.10f*e,10.95f-e*.84f},{0,1.83,0},5.69f-.45f*e);
    else if(e<10.4){
       F h=e-3.8;cameraAt(hostPos+V(-1.43f+.083f*h,1.642f,3.98),hostPos+V(.019,1.459,.07),1.104f-.043f*h);bl=4;
    }else if(e<15.44){
       F h=e-10.4;
       cameraAt({2.08f-.109f*h,1.447,4.15},{0,1.395,.08},female?1.274:1.305);bl=3;
    }else if(e<19.54){
       V p=female?other:hostPos;
       cameraAt(p+V(.41f-(e-15.43f)*.09f,1.599,3.15),p+V(0,1.545,.09),.811f-.034f*(e-15.44));bl=6;
    }else if(audience){
       cameraAt({-2.1f+.39f*(t-19.5f),1.42f,.026f},{.37f,1.41,4.17},1.66f);
    }else if(e<27.87){
       F a=sat((e-22.33f)/5.54f),x=walkX();
       cameraAt({x-.974f+.68f*a,1.05f+.35f*a,4.89},{x+.36f,.588f+.423f*S(a,.12,.5),0},2.499f-.155f*a);bl=2;
    }else if(e<32.43){
       F u=e-27.87;
       cameraAt({.766f-.201f*u,1.428,3.72},{-.026f,1.289,.07},1.605f-.094f*u);bl=5;
    }else if(e<34.8){
       F u=e-32.43f;
       cameraAt({-.706f+.136f*u,1.404,1.954},document().p,.397f+.045f*u);bl=5;
    }else if(e<42.16){
       F u=e-34.8;
       cameraAt({-1.305f+.17f*u,1.501,4.41},{.037,1.356f+.018f*u,.04},1.457f-.080f*u);bl=4;
    }else if(e<47.83){
       F u=e-42.16f;
       cameraAt({2.742f-.115f*u,1.676,3.146},{-.08,1.495,.062},.923f);bl=6;
    }else if(e<55.79){
       F u=e-47.83f;
       cameraAt({-.473f+.083f*u,1.63,3.568},{0,1.56,.079},.781f-.014f*u);bl=6;
    }else {
       F u=e-55.79f;cameraAt({.29f+.312f*u,1.53f+.335f*u,4.254f+u*1.3f},{0,1.282f+.146f*u,0},2.05f+.756f*u);bl=0;
    }
    if(audience)seated();
    else {
       auditorium();floor();
       if(bl)soften(max(1,int(bl*W/1040)));
       if(e<19.54){
          for(int j=0;j<=int(female);j++){
             V p=j?other:hostPos;Basis q(p);
             shadow(p,1.18);person(q,female&&!j?2:0,2+j);
             Basis b=cue(q);
             box(b,{.152,.089,.003},gold);label(b.shift({0,0,.004}),.295,.169,2);
             lectern(p);
          }
       }else if(e<34.8){
          F x=walkX(),a=stepTime();
          V f1=foot(-1),f2=foot(1);
          F y=-.51f+.17f*(S(a,2.60f,3.71f)+S(a,3.6f,4.71f)+S(a,4.6f,5.71f))-.038f*sq(cosf(a*pi))*S(a,0,1)*S(a,11,10);
          F yaw=1.53-.48*S(e,26.6,27.92)-1.03*S(e,30.58,32.56);
          Basis win=Basis(V{x,y,0}).yaw(yaw);
          if(e<27.5){shadow(f1,.48);shadow(f2,.48);}else shadow({x,0,0},1.22);
          shadow({.504,0,0},1.22);
          person(win,1,1);
          person(Basis(V{.504,0,0}).yaw(-1.02f+.633f*S(e,30.6,32.36)),0,3);
          Basis d=document();
          
          box(d,{.223,.162,.007},house*.93,14);
          box(d.shift({0,0,.008}),{.217,.155,.002},gold,52);
          label(d.shift({0,0,.011}),.408,.288,3,.988);
       }else{
          shadow({},1.42f);
          person(Basis(V{0,0,0}),1,1);
          lectern({});
       }
    }
    flash();
    F fade=S(t,0,.44)*S(t,59.98,59.25);
    for(int j=0;j<H;j++)for(int i=0;i<W;i++){
       int k=j*W+i;
       F x=i/F(W)-.5,y=j/F(H)-.5;
       V p=pix[k]*(1.022f-.75f*(x*x+y*y));
       p+=V(-1,0,4);
       auto channel=[&](F z){if(z>190)z=190+65*(z-190)/(z-125);return (unsigned char)clamp(z*fade,0.f,255.f);};
       bytes[3*k]=channel(p.x);bytes[3*k+1]=channel(p.y);bytes[3*k+2]=channel(p.z);
    }
 }
};
int main(int argc,char**argv){
 if(argc<3)return 1;
 string n=argv[1];W=atoi(argv[2]);
 if(W<128||W>3840||W%16)return 1;
 H=W*9/16;
 string files[]={"panel","seal","card","cert"};for(int i=0;i<4;i++)tex[i].open(n+files[i]+".ppm");
 ifstream l(n+".lip");for(auto& x:lips)if(!(l>>x))return 1;
 if(argc>3&&string(argv[3])=="stills"){
   #pragma omp parallel for schedule(dynamic,1)
   for(int i=4;i<argc;i++){
     Frame f(clamp(int(atof(argv[i])*24),0,1439));f.render();
     ofstream o(n+argv[i]+".ppm",ios::binary);o<<"P6\n"<<W<<" "<<H<<"\n255\n";o.write((char*)f.bytes.data(),W*H*3);
   }
   return 0;
 }
 int start=argc>3?atoi(argv[3]):0,end=argc>4?atoi(argv[4]):1440;
 if(start<0||end>1440||end<=start)return 1;
 for(int i=start;i<end;i+=12){
    vector<vector<unsigned char>> data(12);
    #pragma omp parallel for schedule(dynamic,1)
    for(int k=0;k<min(end-i,12);k++){Frame f(k+i);f.render();data[k].swap(f.bytes);}
    for(auto& x:data)if(!x.empty())fwrite(x.data(),1,x.size(),stdout);
    if(i%120==0)fprintf(stderr,"%d/1440\n",i);
 }
}
