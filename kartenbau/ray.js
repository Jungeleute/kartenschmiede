// Strahlenzeichner: Draufsicht mit leichter Perspektive. Läuft in mehreren Arbeitern.
window.RAYFN=function(){
let S,P,N,W,H,idm,idW,idH,idR,snow,F,G0,G1,GC,GX,GY,GS=.6,stamp,sid=0,zmax,L,LC,LCi,LX,LY,LS=2;
const ST=24;
// ---- Rauschen ----
const PT=new Uint8Array(512),RV=new Float32Array(256);{let s=1234567;const r=()=>(s=(s*16807)%2147483647)/2147483647;const a=[...Array(256).keys()];for(let i=255;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}for(let i=0;i<512;i++)PT[i]=a[i&255];for(let i=0;i<256;i++)RV[i]=r()}
let rs=99;const rnd=()=>{rs^=rs<<13;rs^=rs>>>17;rs^=rs<<5;return(rs>>>0)/4294967296};
const h2=(a,b)=>RV[PT[(a&255)+PT[b&255]]],h3=(a,b,c)=>RV[PT[(a&255)+PT[(b&255)+PT[c&255]]]];
function n2(x,y){const a=Math.floor(x),b=Math.floor(y);let f=x-a,g=y-b;f=f*f*(3-2*f);g=g*g*(3-2*g);return(h2(a,b)*(1-f)+h2(a+1,b)*f)*(1-g)+(h2(a,b+1)*(1-f)+h2(a+1,b+1)*f)*g}
function n3(x,y,z){const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z);let f=x-a,g=y-b,h=z-c;f=f*f*(3-2*f);g=g*g*(3-2*g);h=h*h*(3-2*h);const q=k=>(h3(a,b,c+k)*(1-f)+h3(a+1,b,c+k)*f)*(1-g)+(h3(a,b+1,c+k)*(1-f)+h3(a+1,b+1,c+k)*f)*g;return q(0)*(1-h)+q(1)*h}
const fb=(x,y)=>n2(x,y)*.5+n2(x*2.13+7,y*2.13+3)*.27+n2(x*4.4+1,y*4.4+9)*.15+n2(x*9.1,y*9.1)*.08;
const cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
// ---- Schnitt mit einem Körper (Ergebnis t, Normale lokal in nx,ny,nz) ----
let nx=0,ny=0,nz=0;
function hit(i,ox,oy,oz,dx,dy,dz,tm){const o=i*ST,X=ox-P[o+1],Y=oy-P[o+2],Z=oz-P[o+3];
 const a=P[o+4]*X+P[o+5]*Y+P[o+6]*Z,b=P[o+7]*X+P[o+8]*Y+P[o+9]*Z,c=P[o+10]*X+P[o+11]*Y+P[o+12]*Z,u=P[o+4]*dx+P[o+5]*dy+P[o+6]*dz,v=P[o+7]*dx+P[o+8]*dy+P[o+9]*dz,w=P[o+10]*dx+P[o+11]*dy+P[o+12]*dz,p=P[o+13],q=P[o+14],r=P[o+15];
 const ty=P[o];
 if(ty===0){let t0=-1e9,t1=1e9,ax=0,k,m,n;
  if(u>1e-9||u<-1e-9){k=1/u;m=(-p-a)*k;n=(p-a)*k;if(m>n){const e=m;m=n;n=e}t0=m;t1=n;ax=0}else if(a<-p||a>p)return-1;
  if(v>1e-9||v<-1e-9){k=1/v;m=(-q-b)*k;n=(q-b)*k;if(m>n){const e=m;m=n;n=e}if(m>t0){t0=m;ax=1}if(n<t1)t1=n}else if(b<-q||b>q)return-1;
  if(w>1e-9||w<-1e-9){k=1/w;m=(-r-c)*k;n=(r-c)*k;if(m>n){const e=m;m=n;n=e}if(m>t0){t0=m;ax=2}if(n<t1)t1=n}else if(c<-r||c>r)return-1;
  if(t0>t1||t0<1e-4||t0>=tm)return-1;nx=ny=nz=0;if(ax===0)nx=u>0?-1:1;else if(ax===1)ny=v>0?-1:1;else nz=w>0?-1:1;return t0}
 if(ty===1){// Kegelstumpf: p unten, q oben, r halbe Höhe
  const rm=(p+q)/2,k=(q-p)/2/r,R=rm+k*c,A=u*u+v*v-k*k*w*w,B=a*u+b*v-R*k*w,C=a*a+b*b-R*R;let best=-1;
  if(A>1e-12||A<-1e-12){const D=B*B-A*C;if(D>0){const s=Math.sqrt(D);for(const t of A>0?[(-B-s)/A,(-B+s)/A]:[(-B+s)/A,(-B-s)/A]){if(t<1e-4||t>=tm)continue;const z=c+w*t;if(z<-r||z>r||rm+k*z<0)continue;const X1=a+u*t,Y1=b+v*t;if(X1*u+Y1*v-(rm+k*z)*k*w>0)continue;best=t;const l=Math.hypot(X1,Y1)||1,g=Math.sqrt(1+k*k);nx=X1/l/g;ny=Y1/l/g;nz=-k/g;break}}}
  if(w<-1e-9||w>1e-9){const z=w<0?r:-r,t=(z-c)/w,rr=w<0?q:p;if(t>1e-4&&t<tm&&(best<0||t<best)){const X1=a+u*t,Y1=b+v*t;if(X1*X1+Y1*Y1<=rr*rr){best=t;nx=ny=0;nz=w<0?1:-1}}}return best}
 if(ty===2){const a1=a/p,b1=b/q,c1=c/r,u1=u/p,v1=v/q,w1=w/r,A=u1*u1+v1*v1+w1*w1,B=a1*u1+b1*v1+c1*w1,C=a1*a1+b1*b1+c1*c1-1,D=B*B-A*C;if(D<=0)return-1;const t=(-B-Math.sqrt(D))/A;if(t<1e-4||t>=tm)return-1;nx=(a1+u1*t)/p;ny=(b1+v1*t)/q;nz=(c1+w1*t)/r;const l=Math.hypot(nx,ny,nz);nx/=l;ny/=l;nz/=l;return t}
 // Giebel: |y|<=q, -r<=z<=r-|x|*2r/p
 {let t0=-1e9,t1=1e9,A=0,B=0,C=0;const pl=(d,e,f,g,h)=>{const den=d*u+e*v+f*w,s=g-(d*a+e*b+f*c);if(den<1e-9&&den>-1e-9)return s>=0;const t=s/den;if(den<0){if(t>t0){t0=t;A=d;B=e;C=f}}else if(t<t1)t1=t;return true};const l=Math.hypot(2*r,p),sx=2*r/l,sz=p/l;if(!pl(0,1,0,q)||!pl(0,-1,0,q)||!pl(0,0,-1,r)||!pl(sx,0,sz,r*sz)||!pl(-sx,0,sz,r*sz))return-1;if(t0>t1||t0<1e-4||t0>=tm)return-1;nx=A;ny=B;nz=C;return t0}}
// ---- Gitterlauf ----
let hT=0,hI=-1,hx=0,hy=0,hz=0;
function walk(ox,oy,oz,dx,dy,dz,tm,any,skip){sid++;hI=-1;hT=tm;if(dz>1e-9){const t=(zmax-oz)/dz;if(t<tm)tm=t;if(tm<=0)return false}
 let x=ox-G0,y=oy-G1,cx=Math.floor(x/GS),cy=Math.floor(y/GS);const sx=dx>0?1:-1,sy=dy>0?1:-1,ix=dx!==0?Math.abs(GS/dx):1e9,iy=dy!==0?Math.abs(GS/dy):1e9;let mx=dx!==0?((dx>0?(cx+1)*GS:cx*GS)-x)/dx:1e9,my=dy!==0?((dy>0?(cy+1)*GS:cy*GS)-y)/dy:1e9,t=0;
 for(let g=0;g<400;g++){if(cx>=0&&cy>=0&&cx<GX&&cy<GY){const c=cy*GX+cx;for(let j=GC[c],e=GC[c+1];j<e;j++){const i=stamp.list[j];if(stamp.m[i]===sid)continue;stamp.m[i]=sid;if(any&&(P[i*ST+22]&1))continue;const q=hit(i,ox,oy,oz,dx,dy,dz,any?tm:hT);if(q>0){if(any)return true;hT=q;hI=i;hx=nx;hy=ny;hz=nz}}}
  if(mx<my){t=mx;mx+=ix;cx+=sx}else{t=my;my+=iy;cy+=sy}if(t>tm||(!any&&hI>=0&&t>hT))break}
 return hI>=0}
// ---- Oberflächen: setzt R,Gr,B (linear), E (Leuchten), bx,by (Neigung) ----
let R=0,Gr=0,B=0,E=0,bx=0,by=0,sp=0;
const col=(r,g,b,k)=>{R=r*k;Gr=g*k;B=b*k};
function bump(f,x,y,s,e=.02){const h=f(x,y);bx=(h-f(x+e,y))/e*s;by=(h-f(x,y+e))/e*s;return h}
const look=(x,y)=>{let px=Math.floor(x*idR),py=Math.floor(y*idR);if(px<0||py<0||px>=idW||py>=idH){if(!S.out)return 0;px=cl(px,0,idW-1);py=cl(py,0,idH-1)}return idm[py*idW+px]},NAT=[0,0,0,0,0,1,1,1,1,1,1,1,1];
function ground(gx,gy){E=0;bx=by=0;sp=0;let id=look(gx,gy);if(NAT[F[id].m]){const j=look(gx+(fb(gx*.9+3,gy*.9)-.5)*1.5+(n2(gx*7,gy*7)-.5)*.16,gy+(fb(gx*.9+40,gy*.9+9)-.5)*1.5+(n2(gx*7+5,gy*7)-.5)*.16);if(NAT[F[j].m])id=j}const f=F[id],m=f.m;let x=gx-f.x,y=gy-f.y;const u=x*f.c+y*f.s,v=y*f.c-x*f.s;
 if(m===0){R=.0033;Gr=.003;B=.0027;return 0}
 if(m===1){// Steinplatten, unregelmäßig
  const rw=.62,ro=Math.floor(v/rw),of=h2(ro,71)*3;let c=(u+of)/.95,k=Math.floor(c),sp0=h2(k,ro+9);const cut=.25+h2(k,ro)*.5;const fr=c-k,half=fr>cut&&sp0>.35;const a0=half?(fr-cut)*.95:fr*.95,a1=(half?1-cut:(sp0>.35?cut:1))*.95,vv=(v/rw-ro)*rw,e=Math.min(a0,a1-a0,vv,rw-vv)+(fb(u*7,v*7)-.5)*.03;const s=h2(k*2+(half?1:0),ro+33);const g=ss(.0,.03,e),nn=fb(u*3+s*30,v*3),fi=fb(u*14,v*14);const l=(.085+.075*s)*(.62+.8*nn)*(.75+.5*fi)*(.35+.65*g);bump((a,b)=>fb(a*5,b*5),u,v,.1);R=l*1.0;Gr=l*.985;B=l*.95;sp=.12*g;return 1}
 if(m===2||m===3){// Dielen
  const pw=m===2?.27:.36,ro=Math.floor(v/pw),of=h2(ro,17)*4,ln=2.1,k=Math.floor((u+of)/ln),s=h2(k,ro+5),vv=(v/pw-ro)*pw,uu=((u+of)/ln-k)*ln,e=Math.min(vv,pw-vv),e2=Math.min(uu,ln-uu);const gr=n2(u*1.6+s*40,v*34+s*9)*.6+n2(u*4,v*80)*.4,kn=n2(u*1.1+s*9,v*5);let l=(.7+.5*s)*(.62+.66*gr)*(.85+.3*kn)*ss(0,.016,e)*(.55+.45*ss(0,.014,e2));if(m===3)l*=.8;R=(f.r)*l;Gr=(f.g)*l;B=(f.b)*l;by=(vv/pw-.5)*.1;sp=.18;return 1}
 if(m===4){const q=.375,a=Math.floor(u/q),b=Math.floor(v/q),w=((a+b)&1)===0,e=Math.min(u-a*q,(a+1)*q-u,v-b*q,(b+1)*q-v),n=fb(u*4,v*4),l=(w?.42:.022)*(.6+.75*n)*(.5+.5*ss(0,.012,e))*(.85+.3*h2(a,b));R=l;Gr=l*.96;B=l*.87;sp=.3;return 1}
 if(m===5){// Schnee
  const g=(a,b)=>fb(a*.55,b*.55)*1.2+fb(a*2.3,b*2.3)*.28+n2(a*9,b*9)*.03;const n=bump(g,gx,gy,.55,.06);const l=.47+.22*n;R=l*.88;Gr=l*.95;B=l*1.06;return 1}
 if(m===6){// zertretener Schnee, Matsch
  const g=(a,b)=>fb(a*1.6,b*1.6)+n2(a*7,b*7)*.18;const n=bump(g,gx,gy,.5,.04),q=ss(.35,.72,fb(gx*1.1+9,gy*1.1)+(n2(gx*6,gy*6)-.5)*.3);R=(.22*(1-q)+.5*q)*(.7+.5*n);Gr=(.175*(1-q)+.5*q)*(.7+.5*n);B=(.13*(1-q)+.5*q)*(.7+.5*n);return 1}
 if(m===7){// Kopfstein: nächste Zelle
  const q=.36,a=Math.floor(u/q),b=Math.floor(v/q);let d1=9,d2=9,ca=0,cb=0,px=0,py=0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const X=(a+i+.5+(h2(a+i,b+j)-.5)*.62)*q,Y=(b+j+.5+(h2(a+i+40,b+j)-.5)*.62)*q,d=Math.hypot(u-X,v-Y);if(d<d1){d2=d1;d1=d;ca=a+i;cb=b+j;px=u-X;py=v-Y}else if(d<d2)d2=d}const e=ss(0,.05,d2-d1),s=h2(ca+3,cb+8),n=fb(u*5,v*5),l=(.1+.13*s)*(.6+.8*n)*(.22+.78*e);bx=px*2.2*e;by=py*2.2*e;R=l;Gr=l*.98;B=l*.95;sp=.1;return 1}
 if(m===8||m===17){const n=bump((a,b)=>fb(a*1.7,b*1.7)+n2(a*8,b*8)*.12,gx,gy,.4,.04),q=n2(gx*13,gy*13),l=(.5+.9*n)*(.8+.4*q);R=f.r*l;Gr=f.g*l;B=f.b*l;return 1}
 if(m===9){const w=(a,b)=>fb(a*.9+fb(a*.5,b*.5)*2,b*1.6);const n=bump(w,gx,gy,.35,.05),q=fb(gx*.35,gy*.35);R=.008+.018*n;Gr=.03+.045*n+.02*q;B=.048+.062*n+.03*q;sp=.9;return 1}
 if(m===10){const n=fb(gx*.8,gy*.8),c1=Math.abs(fb(gx*.7+30,gy*.7)-.5),c2=Math.abs(fb(gx*1.3+3,gy*1.3+50)-.5),k=Math.max(1-ss(0,.012,c1),(1-ss(0,.008,c2))*.6),s=ss(.5,.7,fb(gx*.6+70,gy*.6));R=.2+.16*n+k*.3+s*.3;Gr=.36+.18*n+k*.26+s*.22;B=.46+.18*n+k*.22+s*.18;sp=.7;return 1}
 if(m===11){const n=fb(gx*2.2,gy*2.2),q=n2(gx*19,gy*19)*.6+n2(gx*37,gy*31)*.4;bx=(n2(gx*24,gy*24)-.5)*.9;by=(n2(gx*24+9,gy*24)-.5)*.9;R=.05*(.5+n)*(.55+q);Gr=.068*(.5+n)*(.55+q);B=.024*(.5+n)*(.6+q);return 1}
 if(m===12){const n=bump((a,b)=>fb(a*.8,b*.8)*1.4+fb(a*3,b*3)*.5,gx,gy,.9,.05),q=fb(gx*6,gy*6),l=(.05+.1*n)*(.6+.8*q);R=l*.98;Gr=l;B=l*1.05;return 1}
 if(m===13){// Treppe hinab: u zeigt nach oben, wird nach unten dunkel
  const t=cl(u/f.l+.5,0,1),st=Math.floor(t*f.k),fr=t*f.k-st,n=fb(u*4,v*18),d=.05+.95*Math.pow((st+.5)/f.k,1.5),e=fr>.86?1.35:.75+.25*fr;const l=d*e*(.65+.6*n);R=f.r*l;Gr=f.g*l;B=f.b*l;return 2}
 if(m===14){// Schindeln
  const rw=.3,ro=Math.floor(v/rw),of=(ro&1)*.12+h2(ro,3)*.05,k=Math.floor((u+of)/.24),s=h2(k,ro),fr=v/rw-ro,e=Math.min((u+of)/.24-k,1-(u+of)/.24+k);const l=(.55+.7*s)*(.45+.65*fr)*(.6+.4*ss(0,.08,e))*(.7+.5*fb(u*5,v*5));R=f.r*l;Gr=f.g*l;B=f.b*l;return 1}
 if(m===15){// Stroh
  let q=0;for(let i=0;i<3;i++){const a=i*1.05+.3+n2(gx*.8+i*7,gy*.8)*1.6;q=Math.max(q,n2((gx*Math.cos(a)+gy*Math.sin(a))*3+i*9,(gy*Math.cos(a)-gx*Math.sin(a))*46))}const l=(.25+.95*q);R=.42*l;Gr=.3*l;B=.11*l;return 1}
 if(m===16){// Fischgrät
  const q=.24,r2=Math.SQRT1_2,a=(u+v)*r2,b=(v-u)*r2;const k=Math.floor(a/(q*4)),d=((Math.floor(a/q)+Math.floor(b/q))%8+8)%8,ho=d<4;const p=ho?a:b,w=ho?b:a,ro=Math.floor(w/q),e=Math.min(w-ro*q,(ro+1)*q-w),s=h2(ro+(ho?0:50),Math.floor(p/(q*4)));const l=(.6+.6*s)*(.6+.7*n2(p*2,w*40))*ss(0,.012,e);R=f.r*l;Gr=f.g*l;B=f.b*l;sp=.2;return 1}
 {const n=fb(gx*2,gy*2);col(f.r,f.g,f.b,.6+.7*n);return 1}}
function surf(i,lx,ly,lz,X,Y,Z,WX,WY,WZ){const o=i*ST,m=P[o+16]|0,r=P[o+17],g=P[o+18],b=P[o+19],s=P[o+20],fl=P[o+22]|0,ty=P[o],hxx=P[o+13],hyy=P[o+14],hzz=P[o+15];E=0;bx=by=0;sp=0;
 if(m===20){// Holz: Maserung längs der längsten Seite
  let u,v,w;const ax=P[o+21];if(ax===0){u=lx;v=ly;w=lz}else if(ax===1){u=ly;v=lx;w=lz}else{u=lz;v=lx;w=ly}const gr=n3(u*1.4+s*31,v*26+s*7,w*26)*.6+n3(u*3.5+s*5,v*60,w*60)*.4,l=(.55+.8*gr)*(.8+.4*n3(u*.9+s*77,v*4,w*4));R=r*l;Gr=g*l;B=b*l;sp=.16}
 else if(m===21){// Mauerwerk
  const top=WZ>.6,al=Math.abs(hx)>.5?ly:lx,rw=.32;if(top){const q=.62,k=Math.floor(lx/q+h2(s*255|0,3)),e=Math.min(lx/q+h2(s*255|0,3)-k,1-(lx/q+h2(s*255|0,3)-k))*q,l=(.75+.35*h2(k,s*200|0))*(.62+.7*fb(X*4,Y*4))*(.55+.45*ss(0,.025,e));R=r*1.55*l;Gr=g*1.55*l;B=b*1.55*l;bx=(n2(X*9,Y*9)-.5)*.35}else{const ro=Math.floor(Z/rw),q=.6,p=(al+(ro&1)*.3+s)/q,k=Math.floor(p),e=Math.min((p-k)*q,(k+1-p)*q,Z-ro*rw,(ro+1)*rw-Z)+(fb(al*8,Z*8)-.5)*.02,l=(.6+.7*h2(k,ro+(s*99|0)))*(.55+.8*fb(al*3+s*20,Z*3))*(.35+.65*ss(0,.028,e));R=r*l;Gr=g*l;B=b*l}}
 else if(m===22){const n=fb((lx+ly)*2+s*30,Z*2+ly),l=(.72+.5*n)*(.85+.15*ss(0,.5,Z));R=r*l;Gr=g*l;B=b*l}
 else if(m===23){const n=n3(X*9,Y*9,Z*9),l=.55+.8*n;R=r*l;Gr=g*l;B=b*l;sp=.9}
 else if(m===24){// Stoff
  const w=(Math.sin(lx*160)*Math.sin(ly*160+lz*160))*.08,n=fb(lx*2.2+s*9,ly*2.2+lz*2),l=(.62+.75*n)*(1+w);bx=(n2(lx*5+s*50,ly*5)-.5)*1.1;by=(n2(lx*5+s*50+9,ly*5)-.5)*1.1;R=r*l;Gr=g*l;B=b*l;if((fl&8)&&(Math.floor((lx+50)/.42)&1)){R=.5*l;Gr=.46*l;B=.38*l}}
 else if(m===25){// Fels
  const n=n3(X*1.6+s*9,Y*1.6,Z*1.6)*.6+n3(X*5,Y*5,Z*5)*.4,l=.45+1.05*n;bx=(n3(X*3.1,Y*3.1,Z*3.1+7)-.5)*1.5;by=(n3(X*3.1+9,Y*3.1,Z*3.1)-.5)*1.5;R=r*l;Gr=g*l;B=b*l}
 else if(m===26){const q=.75+.5*n3(X*14,Y*14,Z*14);E=1;R=r*q;Gr=g*q;B=b*q;return}
 else if(m===27){// Teppich
  const dx=hxx-Math.abs(lx),dy=hyy-Math.abs(ly),e=Math.min(dx,dy),z=.8+.35*n2(lx*60,ly*60);const k=e<.07?1:e<.12?2:e<.3?3:0;let q=0;if(!k){const d=Math.hypot(lx/hxx,ly/hyy)*1.25,a=Math.atan2(ly/hyy,lx/hxx);q=Math.sin(d*17+Math.cos(a*8)*1.6)>.25?1:Math.sin(lx*9)*Math.sin(ly*9)>.55?2:0}else if(k===3)q=Math.sin((dx<dy?ly:lx)*14)>.3?1:0;if(k===1){R=.03;Gr=.022;B=.02}else if(k===2){R=.35;Gr=.24;B=.08}else if(q===1){R=.36;Gr=.27;B=.13}else if(q===2){R=.03;Gr=.05;B=.09}else{R=r;Gr=g;B=b}R*=z;Gr*=z;B*=z}
 else if(m===28){// Schindeldach, y längs First
  const a=Math.abs(hx)>.5&&Math.abs(hz)<.3?0:1,v=(lz+9)*1.25,rw=.3,ro=Math.floor(v/rw),k=Math.floor((ly+(ro&1)*.13)/.26),sh=h2(k,ro+(s*99|0)),fr=v/rw-ro;const l=(.55+.7*sh)*(1.1-.55*fr)*(.7+.5*fb(ly*5,v*5));R=r*l;Gr=g*l;B=b*l}
 else if(m===29){// Laub, Nadeln
  const n=n3(X*11,Y*11,Z*11)*.55+n3(X*24,Y*24,Z*24)*.45,l=.25+1.35*n;bx=(n3(X*17,Y*17,Z*17)-.5)*2.4;by=(n3(X*17+5,Y*17,Z*17)-.5)*2.4;R=r*l;Gr=g*l;B=b*l}
 else if(m===30){const n=n3(X*3,Y*3,Z*3);R=.42+.3*n;Gr=.6+.25*n;B=.72+.2*n;sp=.9}
 else if(m===31){let q=0;for(let j=0;j<3;j++){const a=j*1.05+n2(X*1.5+j*5,Y*1.5)*2;q=Math.max(q,n2((X*Math.cos(a)+Y*Math.sin(a))*4,(Y*Math.cos(a)-X*Math.sin(a))*44+j*9))}const l=.3+1.0*q;R=.44*l;Gr=.32*l;B=.12*l;bx=(q-.5)*.8}
 else{const n=.8+.4*n3(X*7,Y*7,Z*7);R=r*n;Gr=g*n;B=b*n;sp=m===33?.6:.08}
 if((fl&20)&&WZ>.35){const k=ss(.5,.62,fb(X*(fl&16?.8:1.3)+s*3,Y*(fl&16?.8:1.3))*1.25-.1+WZ*(fl&16?(m===25?.2:.34):.03)-(fl&16?.08:.03)+(n2(X*9,Y*9)-.5)*.2);if(k>0){const n=.66+.2*fb(X*2,Y*2);R+=(n*.9-R)*k;Gr+=(n*.955-Gr)*k;B+=(n*1.04-B)*k;sp*=1-k;bx=bx*(1-k)+(n2(X*3,Y*3)-.5)*.4*k;by=by*(1-k)+(n2(X*3+7,Y*3)-.5)*.4*k}}}
// ---- Zeilen rechnen ----
function rows(y0,y1,sc,N0){const w=S.pw,out=new Uint8ClampedArray(w*(y1-y0)*4),C=S.cam,zt=C.zt,D=C.D,cxx=C.x,cyy=C.y,oz=zt+D,A=S.amb,SU=S.sun,SD=S.sd,NN=N0*N0,ex=S.exp;
 for(let py=y0;py<y1;py++)for(let px=0;px<w;px++){rs=(px*73856093^py*19349663^0x5bd1e995)|1;rnd();rnd();let sr=0,sg=0,sb=0;
  for(let q=0;q<NN;q++){const X=(px+((q%N0)+rnd())/N0)/sc,Y=(py+(((q/N0)|0)+rnd())/N0)/sc;let dx=X-cxx,dy=Y-cyy,dz=-D;const l=1/Math.hypot(dx,dy,dz);dx*=l;dy*=l;dz*=l;
   const t0=Math.max(0,(zmax+.01-oz)/dz),ax=cxx+dx*t0,ay=cyy+dy*t0,az=oz+dz*t0,tg=-az/dz;walk(ax,ay,az,dx,dy,dz,tg,false);
   let wx,wy,wz,NX=0,NY=0,NZ=1,isG=false;if(hI>=0){const o=hI*ST;wx=ax+dx*hT;wy=ay+dy*hT;wz=az+dz*hT;NX=P[o+4]*hx+P[o+7]*hy+P[o+10]*hz;NY=P[o+5]*hx+P[o+8]*hy+P[o+11]*hz;NZ=P[o+6]*hx+P[o+9]*hy+P[o+12]*hz;const a=wx-P[o+1],b=wy-P[o+2],c=wz-P[o+3];surf(hI,P[o+4]*a+P[o+5]*b+P[o+6]*c,P[o+7]*a+P[o+8]*b+P[o+9]*c,P[o+10]*a+P[o+11]*b+P[o+12]*c,wx,wy,wz,NX,NY,NZ);if(E){sr+=R*ex;sg+=Gr*ex;sb+=B*ex;continue}}
   else{wx=ax+dx*tg;wy=ay+dy*tg;wz=0;isG=true;const k=ground(wx,wy);if(k===0){sr+=R;sg+=Gr;sb+=B;continue}
    if(snow){const a=Math.floor(wx*idR),b=Math.floor(wy*idR);if(a>=0&&b>=0&&a<idW&&b<idH){const v=snow[b*idW+a]/255;if(v>0){const q2=ss(.35,.62,v*.9+(fb(wx*1.7,wy*1.7)-.5)*.7);if(q2>0){const r1=R,g1=Gr,b1=B,ox=bx,oy=by;const n=bump((a,b)=>fb(a*.55,b*.55)*1.2+fb(a*2.3,b*2.3)*.3,wx,wy,.6,.06),l2=.47+.22*n;R=r1+(l2*.9-r1)*q2;Gr=g1+(l2*.955-g1)*q2;B=b1+(l2*1.04-b1)*q2;bx=ox*(1-q2)+bx*q2;by=oy*(1-q2)+by*q2;sp*=1-q2}}}}
    if(k===1&&S.grid){const a=wx/1.5-Math.round(wx/1.5),b=wy/1.5-Math.round(wy/1.5),e=Math.min(Math.abs(a),Math.abs(b))*1.5,g=S.grid*(1-ss(.012,.034,e));R*=1-g;Gr*=1-g;B*=1-g}}
   // Neigung aufprägen
   if(bx||by){NX+=bx*.5;NY+=by*.5;const n=1/Math.hypot(NX,NY,NZ);NX*=n;NY*=n;NZ*=n}
   const ox=wx+NX*.012,oy=wy+NY*.012,o3=wz+NZ*.012+.002;
   // Umgebungslicht mit Verdeckung
   let u1=rnd(),u2=rnd()*6.2832,rr=Math.sqrt(u1),lx=rr*Math.cos(u2),ly=rr*Math.sin(u2),lz=Math.sqrt(1-u1);
   let tx,ty2,tz;if(Math.abs(NZ)<.9){const n=1/Math.hypot(NX,NY);tx=-NY*n;ty2=NX*n;tz=0}else{const n=1/Math.hypot(NZ,NX);tx=NZ*n;ty2=0;tz=-NX*n}const sx=NY*tz-NZ*ty2,sy=NZ*tx-NX*tz,sz=NX*ty2-NY*tx;
   let ddx=tx*lx+sx*ly+NX*lz,ddy=ty2*lx+sy*ly+NY*lz,ddz=tz*lx+sz*ly+NZ*lz,vis=1;
   if(ddz<0&&o3+ddz*S.aod<0)vis=.35;else if(walk(ox,oy,o3,ddx,ddy,ddz,S.aod,true))vis=.12;
   let cr=A[0]*vis,cg=A[1]*vis,cb=A[2]*vis,spc=0;
   const nl=NX*SD[0]+NY*SD[1]+NZ*SD[2];if(nl>0){const j=S.soft,ax2=SD[0]+(rnd()-.5)*j,ay2=SD[1]+(rnd()-.5)*j,az2=SD[2];if(!walk(ox,oy,o3,ax2,ay2,az2,12,true)){cr+=SU[0]*nl;cg+=SU[1]*nl;cb+=SU[2]*nl;if(sp){const hh=Math.pow(cl((NX*SD[0]+NY*SD[1]+NZ*(SD[2]+1))/Math.hypot(SD[0],SD[1],SD[2]+1),0,1),40);spc+=hh*sp*.35}}}
   const lc=Math.floor(wy/LS)*LX+Math.floor(wx/LS);if(wx>=0&&wy>=0&&wx<LX*LS&&wy<LY*LS)for(let j=LC[lc],e=LC[lc+1];j<e;j++){const k=LCi[j]*8,ax2=L[k]+(rnd()-.5)*.12-ox,ay2=L[k+1]+(rnd()-.5)*.12-oy,az2=L[k+2]+(rnd()-.5)*.1-o3,d2=ax2*ax2+ay2*ay2+az2*az2,rad=L[k+3];if(d2>rad*rad)continue;const d=Math.sqrt(d2),n=(NX*ax2+NY*ay2+NZ*az2)/d;if(n<=0)continue;const f0=1-d2/(rad*rad),at=L[k+4]*n*f0*f0/(d2+.35);if(at<.004)continue;if(walk(ox,oy,o3,ax2/d,ay2/d,az2/d,d-.16,true))continue;cr+=at*L[k+5];cg+=at*L[k+6];cb+=at*L[k+7];if(sp)spc+=at*.25*sp*Math.pow(n,12)}
   sr+=R*cr*ex+spc*.6;sg+=Gr*cg*ex+spc*.55;sb+=B*cb*ex+spc*.45}
  const k=((py-y0)*w+px)*4,tm=v=>{v/=NN;v=v*(1+v*.18)/(1+v*.82);return Math.pow(v<0?0:v,1/2.2)*255};out[k]=tm(sr);out[k+1]=tm(sg);out[k+2]=tm(sb);out[k+3]=255}
 return out}
onmessage=e=>{const m=e.data;if(m.scene){S=m.scene;P=S.P;N=P.length/ST;idm=S.id;idW=S.idW;idH=S.idH;idR=S.idR;snow=S.snow;F=S.F;zmax=.1;G0=-4;G1=-4;GX=Math.ceil((S.W+8)/GS);GY=Math.ceil((S.H+8)/GS);
  const cnt=new Uint32Array(GX*GY+1),bb=[];for(let i=0;i<N;i++){const o=i*ST,t=P[o];let p=P[o+13],q=P[o+14],r=P[o+15];if(t===1)p=q=Math.max(p,q);const ex=Math.abs(P[o+4])*p+Math.abs(P[o+7])*q+Math.abs(P[o+10])*r,ey=Math.abs(P[o+5])*p+Math.abs(P[o+8])*q+Math.abs(P[o+11])*r,ez=Math.abs(P[o+6])*p+Math.abs(P[o+9])*q+Math.abs(P[o+12])*r;zmax=Math.max(zmax,P[o+3]+ez);const a=cl(Math.floor((P[o+1]-ex-G0)/GS),0,GX-1),b=cl(Math.floor((P[o+1]+ex-G0)/GS),0,GX-1),c=cl(Math.floor((P[o+2]-ey-G1)/GS),0,GY-1),d=cl(Math.floor((P[o+2]+ey-G1)/GS),0,GY-1);bb.push([a,b,c,d]);for(let y=c;y<=d;y++)for(let x=a;x<=b;x++)cnt[y*GX+x+1]++}
  for(let i=1;i<cnt.length;i++)cnt[i]+=cnt[i-1];const pos=cnt.slice(),li=new Uint32Array(cnt[GX*GY]);bb.forEach(([a,b,c,d],i)=>{for(let y=c;y<=d;y++)for(let x=a;x<=b;x++)li[pos[y*GX+x]++]=i});GC=cnt;stamp={list:li,m:new Int32Array(N)};sid=0;zmax+=.01;
  L=S.L;LX=Math.ceil(S.W/LS);LY=Math.ceil(S.H/LS);const lc=[...Array(LX*LY)].map(()=>[]);for(let i=0;i<L.length/8;i++){const x=L[i*8],y=L[i*8+1],r=L[i*8+3];for(let b=Math.max(0,Math.floor((y-r)/LS));b<=Math.min(LY-1,Math.floor((y+r)/LS));b++)for(let a=Math.max(0,Math.floor((x-r)/LS));a<=Math.min(LX-1,Math.floor((x+r)/LS));a++)lc[b*LX+a].push(i)}LC=new Uint32Array(LX*LY+1);LCi=[];lc.forEach((a,i)=>{LCi.push(...a);LC[i+1]=LCi.length});postMessage({ready:1});return}
 const o=rows(m.y0,m.y1,S.sc,m.n);postMessage({y0:m.y0,y1:m.y1,o},[o.buffer])}};
// Szene auf Arbeiter verteilen; liefert eine Leinwand
window.rayRender=async function(S,n=2){const url=URL.createObjectURL(new Blob(['('+RAYFN+')()'],{type:'text/javascript'})),K=11;S.pw=Math.round(S.W*S.sc);const ph=Math.round(S.H*S.sc),c=document.createElement('canvas');c.width=S.pw;c.height=ph;const x=c.getContext('2d');let y=0;const st=24;await Promise.all([...Array(K)].map(()=>new Promise((ok,no)=>{const w=new Worker(url);const next=()=>{if(y>=ph){w.terminate();ok();return}const y0=y,y1=Math.min(ph,y+st);y=y1;w.postMessage({y0,y1,n})};w.onerror=e=>no(new Error(e.message+' '+e.lineno));w.onmessage=e=>{const m=e.data;if(!m.ready)x.putImageData(new ImageData(m.o,S.pw,m.y1-m.y0),0,m.y0);next()};w.postMessage({scene:S})})));URL.revokeObjectURL(url);
 // Lichthöfe
 x.globalCompositeOperation='lighter';for(const h of S.halo){const f=S.cam,k=(f.D)/(f.D+f.zt-h[2]),X=(f.x+(h[0]-f.x)*k)*S.sc,Y=(f.y+(h[1]-f.y)*k)*S.sc,r=h[3]*S.sc,g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,`rgba(255,196,110,${h[4]})`);g.addColorStop(.35,`rgba(255,150,60,${h[4]*.35})`);g.addColorStop(1,'rgba(255,120,30,0)');x.fillStyle=g;x.fillRect(X-r,Y-r,2*r,2*r)}x.globalCompositeOperation='source-over';return c};
0
