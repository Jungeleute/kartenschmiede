// Grundbaukasten (Wände, Türen, Treppen); wird von kit3.js in 3D übersetzt
function bmKit(LV=0,gm=true){
 // W Wände, D Türen, B Gitter, R Räume: daraus entstehen Lichtgrenzen und Türen
 const b={s:'',L:[],K:[],W:[],D:[],B:[],R:[],S:[]};let T=(x,y)=>[x,y],A=0,SEC;
 const n=v=>+(+v).toFixed(3),P=a=>a.map(q=>n(q[0])+','+n(q[1])).join(' '),G=(x,y,a,s)=>`<g transform="translate(${n(x)} ${n(y)})${a?` rotate(${n(a)})`:''}">${s}</g>`;
 const add=s=>{b.s+=s};b.add=add;
 // Gebäude im eigenen Koordinatensystem: Ursprung x,y, um a Grad gedreht
 b.at=(x,y,a,fn)=>{const T0=T,A0=A,r=a*Math.PI/180,c=Math.cos(r),s=Math.sin(r);add(`<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})">`);T=(u,v)=>T0(x+u*c-v*s,y+u*s+v*c);A=A0+a;fn();add('</g>');T=T0;A=A0};
 // Verborgener Bereich (gehört zur i-ten Geheimtür der Ebene): für die Spieler unsichtbar, bis die Tür offen ist oder dort ein Licht steht
 b.sec=(P0,fn)=>{SEC=b.S.length;b.S.push(P0.map(p=>T(p[0],p[1])));add(`<g class="bmSec" data-i="${SEC}">`);fn();add('</g>');SEC=undefined};
 const seg=(x1,y1,x2,y2,w)=>{const p=T(x1,y1),q=T(x2,y2);b.W.push([p[0],p[1],q[0],q[1],w])};
 const segs=(pts,w,closed)=>{for(let i=0;i<pts.length-(closed?0:1);i++){const p=pts[i],q=pts[(i+1)%pts.length];seg(p[0],p[1],q[0],q[1],w)}};
 const light=(x,y,r)=>{const p=T(x,y);b.L.push([p[0],p[1],r])};b.light=light;
 const link=(x,y,r,to)=>{if(to==null)return;const p=T(x,y);b.K.push({x:p[0],y:p[1],r,to})};
 // Zeichen für den Ebenenwechsel: Dreieck nach oben = hinauf, nach unten = hinab
 const badge=(x,y,to,a=0)=>`<g transform="translate(${n(x)} ${n(y)}) rotate(${n(-A-a)})"><circle r=".5" fill="#1f2830" stroke="#f3e3b8" stroke-width=".09"/><path d="${to>LV?'M0 -.3L.28 .18H-.28Z':'M0 .3L.28 -.18H-.28Z'}" fill="#f3e3b8"/></g>`;
 const arrow=(x1,y1,x2,y2)=>`<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="#1f2830" stroke-width=".22" stroke-linecap="round"/><line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="#f3e3b8" stroke-width=".1" marker-end="url(#bmArr)"/>`;
 // Flächen
 b.area=(pts,f,o)=>add(`<polygon points="${P(pts)}" fill="${f}"${o!=null?` opacity="${o}"`:''}/>`);
 b.rect=(x,y,w,h,f,o)=>add(`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${f}"${o!=null?` opacity="${o}"`:''}/>`);
 b.ell=(x,y,rx,ry,f,o)=>f==='url(#bmSnowM)'?add([[0,0,1.15,1.1],[-.45,.2,.7,.8],[.5,-.15,.65,.85],[.2,.35,.7,.7]].map(q=>`<ellipse cx="${n(x+q[0]*rx)}" cy="${n(y+q[1]*ry)}" rx="${n(rx*q[2])}" ry="${n(ry*q[3])}" fill="url(#bmSnowG)" opacity="${o??1}"/>`).join('')):add(`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${f}"${o!=null?` opacity="${o}"`:''}/>`);
 b.path=(d,st,w,o,da)=>add(`<path d="${d}" fill="none" stroke="${st}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o!=null?` opacity="${o}"`:''}${da?` stroke-dasharray="${da}"`:''}/>`);
 // Hangkante (Höhenunterschied): Linie mit Schraffur zur tieferen Seite
 b.cliff=(pts)=>add(`<polyline points="${P(pts)}" fill="none" stroke="#3a4550" stroke-width=".7" stroke-dasharray=".1 .28" opacity=".7"/><polyline points="${P(pts)}" fill="none" stroke="#1f2830" stroke-width=".14"/>`);
 // Mauern: s = Stein, h = Holz
 const WC={s:['#1a2128','#6f7883'],h:['#2a1b10','#6b4a2e'],r:['#1a2128','#3a4550']};
 b.wall=(pts,w=.5,t='s',closed)=>{segs(pts,w,closed);const c=WC[t]||WC.s,tag=closed?'polygon':'polyline';add(`<${tag} points="${P(pts)}" fill="none" stroke="${c[0]}" stroke-width="${n(w+.14)}" stroke-linejoin="miter"/><${tag} points="${P(pts)}" fill="none" stroke="${c[1]}" stroke-width="${n(w)}" stroke-linejoin="miter"/>`)};
 b.room=(pts,f,w=.5,t='s')=>{b.R.push(T(pts.reduce((q,p)=>q+p[0],0)/pts.length,pts.reduce((q,p)=>q+p[1],0)/pts.length));b.area(pts,f);b.wall(pts,w,t,true)};
 b.box=(x,y,w,h,f,ww=.5,t='s')=>b.room([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],f,ww,t);
 b.round=(x,y,r,f,w=.6,t='s')=>{const o=T(x,y);b.R.push(o);b.W=b.W.flatMap(g=>{const dx=g[2]-g[0],dy=g[3]-g[1],ex=g[0]-o[0],ey=g[1]-o[1],R=r-.05,qa=dx*dx+dy*dy,qb=2*(ex*dx+ey*dy),qc=ex*ex+ey*ey-R*R,q=qb*qb-4*qa*qc;if(qa<1e-9||q<=0)return[g];const t0=(-qb-Math.sqrt(q))/2/qa,t1=(-qb+Math.sqrt(q))/2/qa;if(t1<=0||t0>=1)return[g];const L=[];if(t0>.001)L.push([g[0],g[1],g[0]+dx*t0,g[1]+dy*t0,g[4]]);if(t1<.999)L.push([g[0]+dx*t1,g[1]+dy*t1,g[2],g[3],g[4]]);return L});
  segs([...Array(24)].map((_,i)=>[x+r*Math.cos(i*Math.PI/12),y+r*Math.sin(i*Math.PI/12)]),w,true);add(`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="none" stroke="${WC[t][0]}" stroke-width="${n(w+.14)}"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="none" stroke="${WC[t][1]}" stroke-width="${n(w)}"/>`)};
 // Zinnen oben auf Mauern
 b.merlons=(pts)=>add(`<polyline points="${P(pts)}" fill="none" stroke="#9aa6b2" stroke-width=".42" stroke-dasharray=".5 .4"/><polyline points="${P(pts)}" fill="none" stroke="#e8eef2" stroke-width=".18" stroke-dasharray=".5 .4" opacity=".8"/>`);
 b.palisade=(pts,closed)=>{segs(pts,.7,closed);const tag=closed?'polygon':'polyline';add(`<${tag} points="${P(pts)}" fill="none" stroke="#2f2117" stroke-width=".75"/><${tag} points="${P(pts)}" fill="none" stroke="#6b4a2e" stroke-width=".6"/><${tag} points="${P(pts)}" fill="none" stroke="#d9e4ea" stroke-width=".16" stroke-linecap="round" stroke-dasharray="0 .38"/>`)};
 b.fence=(pts)=>add(`<polyline points="${P(pts)}" fill="none" stroke="#5a4630" stroke-width=".14"/><polyline points="${P(pts)}" fill="none" stroke="#c9d3da" stroke-width=".1" stroke-dasharray=".08 .9"/>`);
 b.chain=(pts)=>add(`<polyline points="${P(pts)}" fill="none" stroke="#2c333a" stroke-width=".14" stroke-dasharray=".14 .08"/>`);
 b.rail=(pts)=>add(`<polyline points="${P(pts)}" fill="none" stroke="#4a3524" stroke-width=".12"/>`);
 // Türen: x,y Mitte, a = Richtung der Wand in Grad, w = Breite, ww = Wandstärke. t: d Tür, g Tor, p Fallgitter, b Gittertür, a Bogen, s Geheimtür; op = von Anfang an offen
 b.door=(x,y,a,w=1,t='d',ww=.6,op=false,f='#8d8478')=>{const p=T(x,y);b.D.push({x:p[0],y:p[1],a:A+a,w,t,ww,op,f,sec:SEC})};
 b.win=(x,y,a,w=1)=>add(G(x,y,a,`<rect x="${n(-w/2)}" y="-.09" width="${n(w)}" height=".18" fill="#bfe0f0" stroke="#1a2128" stroke-width=".04"/>`));
 b.bars=(x1,y1,x2,y2)=>{{const p=T(x1,y1),q=T(x2,y2);b.B.push([p[0],p[1],q[0],q[1],.1])}add(`<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="#2c333a" stroke-width=".18" stroke-dasharray=".07 .18"/><line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="#7d8792" stroke-width=".04"/>`)};
 // Treppen: x,y Mitte, w Breite, l Länge, a Richtung nach oben (Grad). to = Ziel-Ebene
 // Treppe, die auf einem fertigen Plan schon gezeichnet ist: nur Pfeilmarke und Sprung
 b.mark=(x,y,r,to)=>{add(`<g transform="translate(${n(x)} ${n(y)}) scale(1.15)">${badge(0,0,to)}</g>`);link(x,y,r,to)};
 b.stair=(x,y,w,l,a,to,f='#8d939a')=>{const k=Math.max(2,Math.round(l/.3));let s=`<rect x="${n(-l/2)}" y="${n(-w/2)}" width="${n(l)}" height="${n(w)}" fill="${f}" stroke="#1f2830" stroke-width=".07"/>`;
  for(let i=1;i<k;i++){const xx=-l/2+i*l/k;s+=`<line x1="${n(xx)}" y1="${n(-w/2)}" x2="${n(xx)}" y2="${n(w/2)}" stroke="#3e4650" stroke-width=".05"/>`}
  s+=`<rect x="${n(l/2-l/k)}" y="${n(-w/2)}" width="${n(l/k)}" height="${n(w)}" fill="#fff" opacity=".25"/>`+arrow(-l/2+.2,0,l/2-.25,0);
  if(to!=null)s+=badge(l/2-.35,0,to,a);add(G(x,y,a,s));link(x,y,Math.max(w,l)/2+.2,to)};
 // Außentreppe, die sich um einen runden Turm windet (a0 unten, a1 oben)
 b.arcStair=(cx,cy,r1,r2,a0,a1,to,am=(a0+a1)/2)=>{const p=(r,t)=>[cx+r*Math.cos(t*Math.PI/180),cy+r*Math.sin(t*Math.PI/180)],k=Math.max(3,Math.round(Math.abs(a1-a0)/6)),L=[];for(let i=0;i<=k;i++)L.push(p(r2,a0+(a1-a0)*i/k));for(let i=k;i>=0;i--)L.push(p(r1,a0+(a1-a0)*i/k));let s=`<polygon points="${P(L)}" fill="#8d939a" stroke="#1f2830" stroke-width=".07"/>`;for(let i=1;i<k;i++){const q=p(r1,a0+(a1-a0)*i/k),e=p(r2,a0+(a1-a0)*i/k);s+=`<line x1="${n(q[0])}" y1="${n(q[1])}" x2="${n(e[0])}" y2="${n(e[1])}" stroke="#3e4650" stroke-width=".05"/>`}
  const m=p((r1+r2)/2,am);s+=badge(m[0],m[1],to);add(s);link(m[0],m[1],1.1,to)};
 b.spiral=(x,y,r,to,dir=1)=>{let s=`<circle r="${n(r)}" fill="#8d939a" stroke="#1f2830" stroke-width=".07"/>`;for(let i=0;i<10;i++){const t=i*Math.PI/5;s+=`<line x1="0" y1="0" x2="${n(r*Math.cos(t))}" y2="${n(r*Math.sin(t))}" stroke="#3e4650" stroke-width=".05"/>`}
  s+=`<circle r="${n(r*.22)}" fill="#5d6670" stroke="#1f2830" stroke-width=".05"/><path d="M${n(r*.72)} 0A${n(r*.72)} ${n(r*.72)} 0 1 ${dir>0?1:0} ${n(-r*.72*.5)} ${n(dir*r*.72*.866)}" fill="none" stroke="#1f2830" stroke-width=".2"/><path d="M${n(r*.72)} 0A${n(r*.72)} ${n(r*.72)} 0 1 ${dir>0?1:0} ${n(-r*.72*.5)} ${n(dir*r*.72*.866)}" fill="none" stroke="#f3e3b8" stroke-width=".09" marker-end="url(#bmArr)"/>`;
  if(to!=null)s+=badge(0,0,to);add(G(x,y,0,s));link(x,y,r+.1,to)};
 b.ladder=(x,y,l,a,to)=>{let s=`<line x1="${n(-l/2)}" y1="-.25" x2="${n(l/2)}" y2="-.25" stroke="#4a3524" stroke-width=".09"/><line x1="${n(-l/2)}" y1=".25" x2="${n(l/2)}" y2=".25" stroke="#4a3524" stroke-width=".09"/>`;for(let xx=-l/2+.15;xx<l/2;xx+=.3)s+=`<line x1="${n(xx)}" y1="-.25" x2="${n(xx)}" y2=".25" stroke="#7a5536" stroke-width=".07"/>`;
  if(to!=null)s+=badge(0,0,to,a);add(G(x,y,a,s));link(x,y,l/2+.2,to)};
 // sec: geheime Luke, nur die Spielleitung sieht sie
 b.hatch=(x,y,s0,a,to,sec)=>{if(sec&&!gm){link(x,y,s0/2+.3,to);return}let s=`<rect x="${n(-s0/2)}" y="${n(-s0/2)}" width="${n(s0)}" height="${n(s0)}" fill="#5e4630" stroke="#2a1b10" stroke-width=".07"/><line x1="${n(-s0/2)}" y1="0" x2="${n(s0/2)}" y2="0" stroke="#2a1b10" stroke-width=".05"/><circle cx="${n(s0*.25)}" cy="${n(s0*.25)}" r=".1" fill="none" stroke="#9aa6b2" stroke-width=".05"/>`;
  if(sec)s+=`<rect x="${n(-s0/2-.12)}" y="${n(-s0/2-.12)}" width="${n(s0+.24)}" height="${n(s0+.24)}" fill="none" stroke="#c9a227" stroke-width=".07" stroke-dasharray=".14 .1"/>`;
  if(to!=null)s+=badge(0,0,to,a);add(G(x,y,a,s));link(x,y,s0/2+.3,to)};
 // Einrichtung
 const wood=(w,h,c='#7a5536')=>`<rect x="${n(-w/2)}" y="${n(-h/2)}" width="${n(w)}" height="${n(h)}" fill="${c}" stroke="#2a1b10" stroke-width=".05"/>`;
 b.table=(x,y,w,h,a=0)=>add(G(x,y,a,wood(w,h)+`<rect x="${n(-w/2+.08)}" y="${n(-h/2+.08)}" width="${n(w-.16)}" height="${n(Math.min(.12,h/4))}" fill="#9a7552" opacity=".7"/>`));
 b.bench=(x,y,l,a=0)=>add(G(x,y,a,wood(l,.32,'#6b4a2e')));
 b.bed=(x,y,a=0,c='#7d5a8c')=>add(G(x,y,a,wood(1,2,'#5e4630')+`<rect x="-.42" y="-.36" width=".84" height="1.26" fill="${c}" stroke="#2a1b10" stroke-width=".03"/><rect x="-.36" y="-.88" width=".72" height=".38" rx=".1" fill="#e9e1cf"/>`));
 b.chest=(x,y,a=0)=>add(G(x,y,a,wood(.9,.55,'#6b4a2e')+`<line x1="-.45" y1="0" x2=".45" y2="0" stroke="#9aa6b2" stroke-width=".06"/><rect x="-.07" y="-.07" width=".14" height=".14" fill="#c9a227"/>`));
 b.barrel=(x,y,r=.38)=>add(`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="#7a5536" stroke="#2f2117" stroke-width=".05"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r*.62)}" fill="none" stroke="#3a2a1c" stroke-width=".04"/>`);
 b.barrels=(x,y,k=3)=>{for(let i=0;i<k;i++)b.barrel(x+(i%2)*.8,y+Math.floor(i/2)*.75+(i%2)*.15)};
 b.crate=(x,y,s0=.7,a=0)=>add(G(x,y,a,wood(s0,s0)+`<path d="M${n(-s0/2)} ${n(-s0/2)}L${n(s0/2)} ${n(s0/2)}M${n(s0/2)} ${n(-s0/2)}L${n(-s0/2)} ${n(s0/2)}" stroke="#3a2a1c" stroke-width=".04"/>`));
 b.crates=(x,y,k=3,a=0)=>{for(let i=0;i<k;i++)b.crate(x+(i%2)*.75,y+Math.floor(i/2)*.75,.7,a+(i*7)%15-7)};
 b.shelf=(x,y,l,a=0)=>add(G(x,y,a,wood(l,.45,'#5e4630')+[...Array(Math.max(1,Math.floor(l/.35)))].map((_,i)=>`<rect x="${n(-l/2+.08+i*.35)}" y="-.14" width=".22" height=".28" fill="${['#9a7552','#b8432f','#c8b27d','#7d8792'][i%4]}"/>`).join('')));
 b.rug=(x,y,w,h,a=0,c='#7a2f2a')=>add(G(x,y,a,`<rect x="${n(-w/2)}" y="${n(-h/2)}" width="${n(w)}" height="${n(h)}" fill="${c}" opacity=".85"/><rect x="${n(-w/2+.15)}" y="${n(-h/2+.15)}" width="${n(w-.3)}" height="${n(h-.3)}" fill="none" stroke="#c9a227" stroke-width=".06"/>`));
 b.chair=(x,y,a=0,big)=>add(G(x,y,a,big?wood(.9,.9,'#5e4630')+`<rect x="-.45" y="-.45" width=".9" height=".25" fill="#7a2f2a"/>`:wood(.45,.45,'#6b4a2e')));
 b.hearth=(x,y,w=1.6,h=.8,a=0,r=6)=>{add(G(x,y,a,`<rect x="${n(-w/2)}" y="${n(-h/2)}" width="${n(w)}" height="${n(h)}" fill="#5d6670" stroke="#1a2128" stroke-width=".08"/><rect x="${n(-w/2+.2)}" y="${n(-h/2+.12)}" width="${n(w-.4)}" height="${n(h-.3)}" fill="#2a2018"/><ellipse cx="0" cy=".05" rx="${n(w/2-.35)}" ry="${n(h/2-.22)}" fill="#f0962e"/><ellipse cx="0" cy=".05" rx="${n(w/4)}" ry="${n(h/6)}" fill="#ffe2a1"/>`));light(x,y,r)};
 b.fire=(x,y,r0=.7,r=6)=>{add(`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r0*3.2)}" fill="url(#bmGlowM)"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r0)}" fill="#2a2018" stroke="#5d6670" stroke-width=".18"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r0*.62)}" fill="#f0962e"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r0*.3)}" fill="#ffe2a1"/>`);light(x,y,r)};
 b.brazier=(x,y,r=4.5)=>{add(`<circle cx="${n(x)}" cy="${n(y)}" r="2.2" fill="url(#bmGlowM)"/><circle cx="${n(x)}" cy="${n(y)}" r=".38" fill="#2a2018" stroke="#140f0b" stroke-width=".06"/><circle cx="${n(x)}" cy="${n(y)}" r=".22" fill="#f0962e"/>`);light(x,y,r)};
 b.torch=(x,y,r=3)=>{add(`<circle cx="${n(x)}" cy="${n(y)}" r="1.2" fill="url(#bmGlowM)"/><circle cx="${n(x)}" cy="${n(y)}" r=".14" fill="#f0962e" stroke="#3a2412" stroke-width=".05"/>`);light(x,y,r)};
 b.lantern=(x,y,r=3.5)=>{add(`<circle cx="${n(x)}" cy="${n(y)}" r="1.4" fill="url(#bmGlowM)"/>`+G(x,y,45,`<rect x="-.14" y="-.14" width=".28" height=".28" fill="#ffd27a" stroke="#2a2018" stroke-width=".05"/>`));light(x,y,r)};
 b.stall=(x,y,w,h,a=0,c='#b8432f')=>add(G(x,y,a,`<rect x="${n(-w/2)}" y="${n(-h/2)}" width="${n(w)}" height="${n(h)}" fill="#7a5536" stroke="#2a1b10" stroke-width=".05"/>`+[...Array(Math.max(1,Math.floor(w/.45)))].map((_,i)=>`<circle cx="${n(-w/2+.25+i*.45)}" cy="0" r=".14" fill="${['#c8b27d','#9aa6b2','#b8432f','#7a9a5a'][i%4]}"/>`).join('')+`<rect x="${n(-w/2-.1)}" y="${n(-h/2-.5)}" width="${n(w+.2)}" height="${n(h*.6+.5)}" fill="${c}" opacity=".35" stroke="${c}" stroke-width=".05"/>`));
 b.pillar=(x,y,s0=.8)=>add(G(x,y,0,`<rect x="${n(-s0/2)}" y="${n(-s0/2)}" width="${n(s0)}" height="${n(s0)}" fill="#6f7883" stroke="#1a2128" stroke-width=".08"/><rect x="${n(-s0/2+.1)}" y="${n(-s0/2+.1)}" width="${n(s0-.2)}" height="${n(s0-.2)}" fill="#e8eef2" opacity=".55"/>`));
 b.post=(x,y,r=.16)=>add(`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="#6b4a2e" stroke="#2f2117" stroke-width=".05"/>`);
 b.rack=(x,y,l,a=0)=>add(G(x,y,a,`<line x1="${n(-l/2)}" y1="0" x2="${n(l/2)}" y2="0" stroke="#4a3524" stroke-width=".14"/><circle cx="${n(-l/2)}" cy="0" r=".14" fill="#4a3524"/><circle cx="${n(l/2)}" cy="0" r=".14" fill="#4a3524"/>`+[...Array(Math.max(1,Math.floor(l/.4)-1))].map((_,i)=>`<ellipse cx="${n(-l/2+.4+i*.4)}" cy=".18" rx=".1" ry=".26" fill="#9aa6b2" stroke="#4b525a" stroke-width=".03"/>`).join('')));
 b.weapons=(x,y,l,a=0)=>add(G(x,y,a,wood(l,.3,'#5e4630')+[...Array(Math.max(1,Math.floor(l/.25)))].map((_,i)=>`<line x1="${n(-l/2+.12+i*.25)}" y1="-.5" x2="${n(-l/2+.12+i*.25)}" y2=".3" stroke="#c9d3da" stroke-width=".05"/>`).join('')));
 b.fountain=(x,y,r)=>add(`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="#6f7883" stroke="#1a2128" stroke-width=".1"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r-.4)}" fill="#a9c7d6"/><path d="M${n(x-r+.6)} ${n(y)}L${n(x+r-.7)} ${n(y+.3)}M${n(x)} ${n(y-r+.6)}L${n(x-.4)} ${n(y+r-.7)}" stroke="#7fa4b8" stroke-width=".06"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r*.36)}" fill="#8d939a" stroke="#1a2128" stroke-width=".08"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r*.16)}" fill="#d7f0ff" stroke="#7fa4b8" stroke-width=".05"/>`);
 b.cart=(x,y,a=0)=>add(G(x,y,a,`<rect x="-1" y="-.75" width="2" height="1.5" fill="#7a5536" stroke="#2a1b10" stroke-width=".06"/><path d="M-.85 -.75V.75M-.3 -.75V.75M.3 -.75V.75" stroke="#4a3524" stroke-width=".04"/><rect x="-.35" y="-.98" width=".7" height=".2" fill="#3a2a1c"/><rect x="-.35" y=".78" width=".7" height=".2" fill="#3a2a1c"/><line x1="1" y1="-.3" x2="2.6" y2="-.15" stroke="#4a3524" stroke-width=".09"/><line x1="1" y1=".3" x2="2.6" y2=".15" stroke="#4a3524" stroke-width=".09"/>`));
 b.rocks=(x,y,r,k=7,seed=1)=>{let p=[];for(let i=0;i<k;i++){const t=i/k*Math.PI*2,q=r*(.75+.25*Math.sin(seed*7.3+i*2.1));p.push([x+q*Math.cos(t),y+q*Math.sin(t)])}add(`<polygon points="${P(p)}" fill="url(#bmRockM)" stroke="#1a2128" stroke-width=".08"/>`)};
 b.boat=(x,y,a=0,l=4)=>add(G(x,y,a,`<path d="M${n(-l/2)} 0Q${n(-l/4)} -.8 ${n(l/2)} -.3L${n(l/2)} .3Q${n(-l/4)} .8 ${n(-l/2)} 0Z" fill="#5e4630" stroke="#2a1b10" stroke-width=".06"/><path d="M${n(-l/4)} -.45V.45M0 -.5V.5M${n(l/4)} -.4V.4" stroke="#3a2a1c" stroke-width=".06"/>`));
 b.woodpile=(x,y,w,h,a=0)=>add(G(x,y,a,`<rect x="${n(-w/2)}" y="${n(-h/2)}" width="${n(w)}" height="${n(h)}" fill="#6b4a2e" stroke="#2a1b10" stroke-width=".05"/>`+[...Array(Math.max(1,Math.floor(w/.3)))].map((_,i)=>`<circle cx="${n(-w/2+.15+i*.3)}" cy="0" r=".12" fill="#c8a77a" stroke="#4a3524" stroke-width=".03"/>`).join('')));
 b.anvil=(x,y,a=0)=>add(G(x,y,a,`<path d="M-.45 -.18H.3L.5 0L.3 .18H-.45Z" fill="#3e4650" stroke="#1a2128" stroke-width=".05"/>`));
 b.well=(x,y)=>add(`<circle cx="${n(x)}" cy="${n(y)}" r=".9" fill="#6f7883" stroke="#1a2128" stroke-width=".1"/><circle cx="${n(x)}" cy="${n(y)}" r=".55" fill="#0e1a22"/><line x1="${n(x-1.1)}" y1="${n(y)}" x2="${n(x+1.1)}" y2="${n(y)}" stroke="#4a3524" stroke-width=".12"/>`);
 b.lamp=(x,y,r0,r)=>{add(`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r0*3)}" fill="url(#bmGlowM)"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r0)}" fill="#ffd27a" stroke="#8a6a2e" stroke-width=".08"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r0*.45)}" fill="#fff6d8"/>`);light(x,y,r)};
 b.scaffold=(x,y,w,h,a=0)=>add(G(x,y,a,`<rect x="${n(-w/2)}" y="${n(-h/2)}" width="${n(w)}" height="${n(h)}" fill="none" stroke="#6b4a2e" stroke-width=".16"/><path d="M${n(-w/2)} ${n(-h/2)}L${n(w/2)} ${n(h/2)}M${n(w/2)} ${n(-h/2)}L${n(-w/2)} ${n(h/2)}" stroke="#6b4a2e" stroke-width=".1"/>`));
 // Schneebedecktes Dach (Häuser am Kartenrand)
 b.roof=(x,y,w,h,a=0)=>{add(G(x,y,a,`<rect x="${n(-w/2)}" y="${n(-h/2)}" width="${n(w)}" height="${n(h)}" fill="#4a3524" stroke="#1a2128" stroke-width=".12"/><rect x="${n(-w/2+.15)}" y="${n(-h/2+.15)}" width="${n(w-.3)}" height="${n(h-.3)}" fill="#e6edf2" opacity=".8"/><line x1="${n(-w/2)}" y1="0" x2="${n(w/2)}" y2="0" stroke="#7d8792" stroke-width=".12"/>`));b.at(x,y,a,()=>segs([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],.2,true))};
 b.hut=(x,y,w,h,a,o={})=>b.at(x,y,a||0,()=>{const t=o.t||'h',f=o.f||'url(#bmEarthM)';
  b.room([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],f,.35,t);const d=o.door||'s';const dp={s:[0,h/2,0],n:[0,-h/2,0],e:[w/2,0,90],w:[-w/2,0,90]}[d];b.door(dp[0]+(o.dx||0),dp[1],dp[2],1,'d',.35);
  if(o.fill!==false){b.fire(o.fx??0,o.fy??0,.4,4);if(w*h>9){b.bed(-w/2+.7,-h/2+1.2,0);b.table(w/2-1,-h/2+.8,1.1,.7);b.barrel(w/2-.6,h/2-.6)}else b.barrel(w/2-.55,-h/2+.55)}});
 return b}
function bmCut(W,D){for(const d of D){const r=d.a*Math.PI/180,c=Math.cos(r),s=Math.sin(r),h=d.w/2,tol=d.ww/2+.4,out=[];for(const g of W){const u1=(g[0]-d.x)*c+(g[1]-d.y)*s,v1=(g[1]-d.y)*c-(g[0]-d.x)*s,u2=(g[2]-d.x)*c+(g[3]-d.y)*s,v2=(g[3]-d.y)*c-(g[2]-d.x)*s,L=Math.hypot(u2-u1,v2-v1);if(L<1e-6)continue;if(Math.abs(v2-v1)/L>.5){out.push(g);continue}let t0=(-h-u1)/(u2-u1),t1=(h-u1)/(u2-u1);if(t0>t1)[t0,t1]=[t1,t0];t0=Math.max(0,t0);t1=Math.min(1,t1);if(t1<=t0||Math.abs(v1+(v2-v1)*(t0+t1)/2)>tol){out.push(g);continue}const q=t=>[g[0]+(g[2]-g[0])*t,g[1]+(g[3]-g[1])*t];if(t0*L>.02)out.push([g[0],g[1],...q(t0),g[4]]);if((1-t1)*L>.02)out.push([...q(t1),g[2],g[3],g[4]])}W=out}return W}
