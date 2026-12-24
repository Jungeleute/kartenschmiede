window.expo=async()=>{const nm={uebungsplatz:0,basar:0,anwesen:0,leuchtturm:0,mauer:0,dorf:0};
 const one=(k,i,q,W,H)=>{const s=JSON.stringify(q).replace(/"([a-zA-Z]+)":/g,'$1:');return` bmBild('strat_${k}_${i}.jpg',${W},${H},${s})`};
 let t='// Strategiekarten passend zu den Ortsbildern; g = Stand des Grundrisses\n';
 for(const k in nm){const m=M3[k];t+=`BMD.${k}={W:${m.W},H:${m.H},st:${m.st|0},g:2,lv:[\n`+OUTD[k].map((q,i)=>one(k,i,q,m.W,m.H)).join(',\n')+']};\n'}
 const a=M3.taverne_aussen,q=OUTD.taverne_aussen[0];q.K=q.K.map(z=>[z[0],z[1],z[2],1,2]);t+='// Taverne von außen: Umriss und Türen passen auf den Plan des Erdgeschosses\nBMD.taverne.lv.push('+one('taverne_aussen',0,q,a.W,a.H).trim()+');\nBMD.taverne.lv[3].W='+a.W+';BMD.taverne.lv[3].H='+a.H+';\n';
 await fetch('/save/data_all.jpg',{method:'POST',body:new Blob([t])});return t.length};0
