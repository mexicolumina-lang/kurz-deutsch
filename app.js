const K='kd1',LV={1:'A2.2',2:'B1',3:'B1+/B2'},I=[0,1,2,4,8,16],DAY=864e5;
const CN=/^(weil|obwohl|dass|trotzdem|während|falls|wenn|als|ob|damit|bevor)$/;
const SUB=/^(weil|obwohl|dass|während|falls|wenn|als|ob|damit|bevor|wie)$/;
const PR={mit:'Dativ',nach:'Dativ',von:'Dativ',bei:'Dativ',aus:'Dativ',seit:'Dativ',für:'Akk',durch:'Akk',ohne:'Akk',gegen:'Akk',um:'Akk'};
let S={xp:0,streak:0,last:'',done:{},words:[],lv:{1:1,2:1,3:1},rate:1,goal:3,lf:0},cur=null,cw=null;
try{Object.assign(S,JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};const K='kd1',LV={1:'A2.2',2:'B1',3:'B1+/B2'},I=[0,1,2,4,8,16],DAY=864e5;
const CN=/^(weil|obwohl|dass|trotzdem|während|falls|wenn|als|ob|damit|bevor)$/;
const SUB=/^(weil|obwohl|dass|während|falls|wenn|als|ob|damit|bevor|wie)$/;
const PR={mit:'Dativ',nach:'Dativ',von:'Dativ',bei:'Dativ',aus:'Dativ',seit:'Dativ',für:'Akk',durch:'Akk',ohne:'Akk',gegen:'Akk',um:'Akk'};
let S={xp:0,streak:0,last:'',done:{},words:[],lv:{1:1,2:1,3:1},rate:1,goal:3,lf:0},cur=null,cw=null;
try{Object.assign(S,JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
const $=s=>document.querySelector(s),cl=w=>w.toLowerCase().replace(/[^a-zäöüß]/g,'');
const col=s=>s.replace(/^(der|die|das)\b/,'<span class="$1">$1</span>');
const td=(o=0)=>{const x=new Date(Date.now()-o);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const gn=()=>{const d=td();if(!S.today||S.today.d!==d)S.today={d,n:0};return S.today};
function gUpd(){const t=gn();$('#goal i').style.width=Math.min(100,t.n/S.goal*100)+'%';document.querySelectorAll('.gl').forEach(x=>x.textContent='hoy '+t.n+'/'+S.goal)}
function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;setTimeout(()=>t.hidden=true,2600)}

const BK='<button class="ok" data-a="lb">Volver a las leídas</button>';
let A={st:'',tok:0,id:null,i:0,off:0,pos:0,ss:[],b:null};
function ui(){if(A.b)A.b.textContent=A.st=='play'?'⏸':A.st=='pause'?'▶':'🔊'}
function stopA(){A.tok++;A.st='';ui();A.b=null;if(window.speechSynthesis)speechSynthesis.cancel()}
function pauseA(){A.tok++;A.off=A.pos||0;A.st='pause';speechSynthesis.cancel();ui()}
function say(t){const u=new SpeechSynthesisUtterance(t);u.lang='de-DE';u.rate=S.rate;const v=speechSynthesis.getVoices().find(v=>v.lang&&v.lang.startsWith('de'));if(v)u.voice=v;return u}
function playA(){
  if(A.st!='play')return;
  if(A.i>=A.ss.length){A.st='';A.i=0;A.off=0;ui();return}
  const tok=++A.tok,base=A.off,u=say(A.ss[A.i].slice(base));A.pos=base;
  u.onboundary=e=>{if(tok==A.tok)A.pos=base+e.charIndex};
  u.onend=()=>{if(tok==A.tok){A.i++;A.off=0;playA()}};
  u.onerror=()=>{if(tok==A.tok){A.st='';ui()}};
  speechSynthesis.resume();speechSynthesis.speak(u)}
function startA(cd){if(!window.speechSynthesis)return;stopA();A.id=cd.dataset.id;A.b=cd.querySelector('[data-a=all]');A.ss=CARDS.find(x=>x.id==A.id).t;A.i=0;A.off=0;A.pos=0;A.st='play';ui();setTimeout(playA,80)}
function resumeA(){A.st='play';ui();setTimeout(playA,80)}
function speak(t){if(!window.speechSynthesis)return;if(A.st=='play')pauseA();speechSynthesis.cancel();speechSynthesis.speak(say(t))}

function tok(s){
  const p=s.split(/(\s+)/),ws=[];
  p.forEach((t,i)=>{const c=cl(t);if(c)ws.push({i,c})});
  let st=0;
  ws.forEach((w,j)=>{
    const t=p[w.i];w.cn=CN.test(w.c);
    if(/[,.!?;]$/.test(t)||j==ws.length-1){
      let f=ws[st];if(f&&f.c=='auch')f=ws[st+1];
      if(f&&SUB.test(f.c))w.vf=1;st=j+1;
    }
  });
  const m={};ws.forEach(w=>m[w.i]=w);
  return p.map((t,i)=>{const w=m[i];if(!w)return t;
    return `<span class="w${w.cn?' cn':''}${w.vf?' vf':''}${PR[w.c]?' pp':''}" data-c="${w.c}" data-p="${PR[w.c]||''}">${t}</span>`}).join('');
}

function card(c,rv){
  if(c.g)return `<section class="card" data-id="${c.id}"><div class="bar"><span class="tag">Grammar Snack · <span class="gl"></span></span></div><h2>${c.title}</h2><p class="rule">${c.rule}</p>${c.q.map((q,i)=>`<div class="q"><p>${q.q}</p>${q.o.map((o,j)=>`<button class="op" data-a="q" data-i="${i}" data-j="${j}">${o}</button>`).join('')}</div>`).join('')}${rv?BK:'<button class="ok" data-a="ok">Continuar</button>'}</section>`;
  return `<section class="card${S.lf?' lf':''}" data-id="${c.id}"><div class="bar"><span class="tag">${LV[c.lv]} · <span class="gl"></span></span><button data-a="lf" class="${S.lf?'on':''}">Oído</button><button data-a="xr">Rayos X</button><button data-a="rate">${S.rate}x</button><button data-a="ra" aria-label="Desde el principio">⏮</button><button data-a="all" aria-label="Escuchar">🔊</button></div><h2>${c.title}</h2><div class="rv"><p class="m">Escucha primero (pulsa 🔊) y luego muestra el texto.</p><button data-a="rv">Mostrar texto</button></div><p class="txt">${c.t.map((s,i)=>`<span class="s" data-i="${i}">${tok(s)}</span>`).join(' ')}</p>${rv?BK:'<button class="ok" data-a="ok">Entendido al 100%</button>'}</section>`;
}

function feed(){
  const it=CARDS.filter(c=>!S.done[c.id]&&(c.g||S.lv[c.lv]));
  $('#v-feed').innerHTML=it.length?it.map(card).join(''):`<section class="card"><h2>Todo al día</h2><p class="m">Repasa tu vocabulario, activa más niveles en Progreso o vuelve a empezar.</p><button data-a="rs">Repetir todas las tarjetas</button></section>`;
  $('#v-feed').scrollTop=0;gUpd();
}

function showSheet(){
  const e=cur.e&&cur.e.split('|');let es='Sin entrada para esta palabra',g='';
  if(e){
    if(e[0]=='n'){es=e[3];g=`${col(e[1])}, ${col(e[2])}`}
    else if(e[0]=='v'){es=e[3];g=`verbo · ${e[1]} → <b>${e[2]}</b>${e[4]?' · '+e[4]:''}`}
    else{es=e[1];g=e[0]+(e[2]?' · '+e[2]:'')}
  }
  cur.es=e?es:'';
  const sv=S.words.some(x=>x.c==cur.c&&x.s==cur.s),sh=$('#sheet');
  sh.hidden=false;
  sh.innerHTML=`<div class="hd"><b>${cur.raw}</b><button data-a="sw">🔊</button><button data-a="cs">✕</button></div><div class="es">${es}</div><div class="gr">${g}</div><button data-a="sv"${sv?' disabled':''}>${sv?'Guardada ✓':'Guardar palabra'}</button>`;
}

function blank(w){return w.s.split(/(\s+)/).map(t=>cl(t)==w.c?t.replace(/[A-Za-zäöüÄÖÜß]+/,'_____'):t).join('')}

function vocab(){
  const now=Date.now(),due=S.words.filter(w=>w.due<=now);
  let h=`<div class="pad"><h2>Vocabulario</h2><p class="m">${S.words.length} guardadas · ${due.length} para repasar</p>`;
  if(!S.words.length)h+='<p>Toca una palabra en el feed y pulsa «Guardar palabra» para empezar tu mazo.</p>';
  else if(!due.length)h+='<p>Nada pendiente por hoy. Vuelve mañana o lee más en el feed.</p>';
  else{cw=due[Math.random()*due.length|0];h+=`<p class="cz">${blank(cw)}</p><p class="m">${cw.es||''}</p><input type="text" id="ans" autocomplete="off" autocapitalize="off" placeholder="Palabra que falta"><div><button data-a="ck">Comprobar</button> <button data-a="sp">🔊</button></div><p id="res"></p>`}
  if(S.words.length)h+='<h3>Mazo</h3><ul>'+S.words.map(w=>`<li>${w.w} — ${w.es||'sin traducción'} <span class="m">(nivel ${w.box}/5)</span></li>`).join('')+'</ul>';
  $('#v-vocab').innerHTML=h+'</div>';
}

function prog(){
  const rd=CARDS.filter(c=>!c.g);
  $('#v-prog').innerHTML=`<div class="pad"><h2>Progreso</h2>
  <p>${S.xp} XP · racha ${S.streak} día${S.streak==1?'':'s'} · ${S.words.filter(w=>w.box>=4).length} palabras dominadas</p>
  <h3>Niveles activos</h3>${[1,2,3].map(l=>`<label><input type="checkbox" data-l="${l}" ${S.lv[l]?'checked':''}> ${LV[l]} — ${rd.filter(c=>c.lv==l&&S.done[c.id]).length}/${rd.filter(c=>c.lv==l).length} leídas</label>`).join('')}
  <h3>Meta diaria</h3><div>hoy ${gn().n}/${S.goal} tarjetas · <button data-a="g-">−</button> <button data-a="g+">+</button></div>
  <h3>Mapa gramatical</h3><ul>${MAP.map(m=>`<li>${LV[m.lv]} · ${m.t} ${m.ids.every(i=>S.done[i])?'✓':''}</li>`).join('')}</ul>
  <h3>Copia de seguridad</h3><div><button data-a="ex">Exportar JSON</button> <button data-a="im">Importar</button></div><input type="file" id="imp" accept=".json" hidden></div>`;
}

function lib(){
  const d=CARDS.filter(c=>S.done[c.id]);
  $('#v-lib').innerHTML=`<div class="pad"><h2>Leídas</h2><p class="m">${d.length} completada${d.length==1?'':'s'}</p>${d.length?d.map(c=>`<div class="row"><div><b>${c.title}</b><div class="m">${c.g?'Grammar Snack':LV[c.lv]}</div></div><button data-a="rd" data-id="${c.id}">Releer</button><button data-a="un" data-id="${c.id}">Al feed</button></div>`).join(''):'<p>Aquí aparecerán las tarjetas que marques como «Entendido al 100%».</p>'}</div>`;
}

function go(v){
  document.querySelectorAll('.view').forEach(x=>x.classList.toggle('on',x.id=='v-'+v));
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v==v));
  $('#sheet').hidden=true;
  stopA();
  ({feed,vocab,prog,lib})[v]();
}

function bump(){
  const d=td(),y=td(DAY);
  if(S.last!==d){S.streak=S.last===y?S.streak+1:1;S.last=d}
}

document.addEventListener('click',e=>{
  const t=e.target,n=t.closest('nav button');
  if(n){go(n.dataset.v);return}
  const w=t.closest('.w');
  if(w){
    const cd=w.closest('.card'),c=CARDS.find(x=>x.id==cd.dataset.id),si=w.closest('.s').dataset.i;
    cur={c:w.dataset.c,raw:w.textContent.replace(/[^A-Za-zäöüÄÖÜß]/g,''),s:c.t[si],e:(c.d&&c.d[w.dataset.c])||GL[w.dataset.c]};
    showSheet();speak(cur.raw);return;
  }
  const b=t.closest('[data-a]');if(!b)return;
  const cd=b.closest('.card');
  switch(b.dataset.a){
    case 'xr':cd.classList.toggle('x');b.classList.toggle('on');break;
    case 'rate':S.rate=S.rate==1?.75:1;document.querySelectorAll('[data-a=rate]').forEach(x=>x.textContent=S.rate+'x');save();break;
    case 'all':{const id=cd.dataset.id;if(A.id==id&&A.st=='play')pauseA();else if(A.id==id&&A.st=='pause'){A.b=b;resumeA()}else startA(cd);break}
    case 'ra':startA(cd);break;
    case 'sw':speak(cur.raw);break;
    case 'cs':$('#sheet').hidden=true;break;
    case 'sv':S.words.push({c:cur.c,w:cur.raw,es:cur.es,s:cur.s,box:0,due:0});save();showSheet();break;
    case 'q':{
      const c=CARDS.find(x=>x.id==cd.dataset.id),q=c.q[b.dataset.i],g=b.parentNode;
      if(g.dataset.d)break;g.dataset.d=1;
      const r=q.a==b.dataset.j;b.classList.add(r?'good':'bad');
      if(!r)g.children[q.a+1].classList.add('good');
      cd.dataset.sc=(+cd.dataset.sc||0)+(r?1:0);break}
    case 'ok':{
      const id=cd.dataset.id,c=CARDS.find(x=>x.id==id);
      if(!S.done[id]){S.done[id]=1;S.xp+=c.g?5+5*(+cd.dataset.sc||0):10;bump();const t=gn();t.n++;save();gUpd();if(t.n==S.goal)toast('¡Meta del día cumplida! 🎉')}
      stopA();
      const nx=cd.nextElementSibling;
      if(nx){nx.scrollIntoView({behavior:'smooth'});setTimeout(()=>{const v=$('#v-feed'),h=cd.offsetHeight;v.style.scrollSnapType='none';cd.remove();v.scrollTop-=h;requestAnimationFrame(()=>v.style.scrollSnapType='')},600)}else feed();break}
    case 'rd':$('#v-lib').innerHTML=card(CARDS.find(x=>x.id==b.dataset.id),1);gUpd();break;
    case 'lb':lib();break;
    case 'un':delete S.done[b.dataset.id];save();lib();break;
    case 'lf':S.lf=S.lf?0:1;save();document.querySelectorAll('.card .txt').forEach(x=>x.closest('.card').classList.toggle('lf',!!S.lf));document.querySelectorAll('[data-a=lf]').forEach(x=>x.classList.toggle('on',!!S.lf));break;
    case 'rv':cd.classList.remove('lf');break;
    case 'g+':S.goal=Math.min(10,S.goal+1);save();prog();gUpd();break;
    case 'g-':S.goal=Math.max(1,S.goal-1);save();prog();gUpd();break;
    case 'rs':S.done={};save();feed();break;
    case 'ck':{
      const ok=cl($('#ans').value)==cw.c;
      cw.box=ok?Math.min(5,cw.box+1):0;cw.due=ok?Date.now()+I[cw.box]*DAY:0;save();
      $('#res').innerHTML=(ok?'✓ Correcto':'✗ Era: <b>'+cw.w+'</b>')+' <button data-a="nx">Siguiente</button>';
      if(ok)speak(cw.s);break}
    case 'sp':speak(cw.s);break;
    case 'nx':vocab();break;
    case 'ex':{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='kurz-deutsch-progreso.json';a.click();break}
    case 'im':$('#imp').click();break;
  }
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.dataset.l){S.lv[t.dataset.l]=t.checked?1:0;save()}
  if(t.id=='imp'&&t.files[0]){
    const r=new FileReader();
    r.onload=()=>{try{Object.assign(S,JSON.parse(r.result));save();prog();alert('Progreso importado')}catch(x){alert('Archivo no válido')}};
    r.readAsText(t.files[0]);
  }
});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
feed();
const $=s=>document.querySelector(s),cl=w=>w.toLowerCase().replace(/[^a-zäöüß]/g,'');
const col=s=>s.replace(/^(der|die|das)\b/,'<span class="$1">$1</span>');
const td=(o=0)=>{const x=new Date(Date.now()-o);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const gn=()=>{const d=td();if(!S.today||S.today.d!==d)S.today={d,n:0};return S.today};
function gUpd(){const t=gn();$('#goal i').style.width=Math.min(100,t.n/S.goal*100)+'%';document.querySelectorAll('.gl').forEach(x=>x.textContent='hoy '+t.n+'/'+S.goal)}
function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;setTimeout(()=>t.hidden=true,2600)}

const BK='<button class="ok" data-a="lb">Volver a las leídas</button>';
function rst(b){b.dataset.st='';b.textContent='🔊'}
function speak(t,b){if(!window.speechSynthesis)return;speechSynthesis.cancel();speechSynthesis.resume();const u=new SpeechSynthesisUtterance(t);u.lang='de-DE';u.rate=S.rate;const v=speechSynthesis.getVoices().find(v=>v.lang&&v.lang.startsWith('de'));if(v)u.voice=v;if(b){b.dataset.st='play';b.textContent='⏸';u.onend=u.onerror=()=>rst(b)}speechSynthesis.speak(u)}

function tok(s){
  const p=s.split(/(\s+)/),ws=[];
  p.forEach((t,i)=>{const c=cl(t);if(c)ws.push({i,c})});
  let st=0;
  ws.forEach((w,j)=>{
    const t=p[w.i];w.cn=CN.test(w.c);
    if(/[,.!?;]$/.test(t)||j==ws.length-1){
      let f=ws[st];if(f&&f.c=='auch')f=ws[st+1];
      if(f&&SUB.test(f.c))w.vf=1;st=j+1;
    }
  });
  const m={};ws.forEach(w=>m[w.i]=w);
  return p.map((t,i)=>{const w=m[i];if(!w)return t;
    return `<span class="w${w.cn?' cn':''}${w.vf?' vf':''}${PR[w.c]?' pp':''}" data-c="${w.c}" data-p="${PR[w.c]||''}">${t}</span>`}).join('');
}

function card(c,rv){
  if(c.g)return `<section class="card" data-id="${c.id}"><div class="bar"><span class="tag">Grammar Snack · <span class="gl"></span></span></div><h2>${c.title}</h2><p class="rule">${c.rule}</p>${c.q.map((q,i)=>`<div class="q"><p>${q.q}</p>${q.o.map((o,j)=>`<button class="op" data-a="q" data-i="${i}" data-j="${j}">${o}</button>`).join('')}</div>`).join('')}${rv?BK:'<button class="ok" data-a="ok">Continuar</button>'}</section>`;
  return `<section class="card${S.lf?' lf':''}" data-id="${c.id}"><div class="bar"><span class="tag">${LV[c.lv]} · <span class="gl"></span></span><button data-a="lf" class="${S.lf?'on':''}">Oído</button><button data-a="xr">Rayos X</button><button data-a="rate">${S.rate}x</button><button data-a="all">🔊</button></div><h2>${c.title}</h2><div class="rv"><p class="m">Escucha primero (pulsa 🔊) y luego muestra el texto.</p><button data-a="rv">Mostrar texto</button></div><p class="txt">${c.t.map((s,i)=>`<span class="s" data-i="${i}">${tok(s)}</span>`).join(' ')}</p>${rv?BK:'<button class="ok" data-a="ok">Entendido al 100%</button>'}</section>`;
}

function feed(){
  const it=CARDS.filter(c=>!S.done[c.id]&&(c.g||S.lv[c.lv]));
  $('#v-feed').innerHTML=it.length?it.map(card).join(''):`<section class="card"><h2>Todo al día</h2><p class="m">Repasa tu vocabulario, activa más niveles en Progreso o vuelve a empezar.</p><button data-a="rs">Repetir todas las tarjetas</button></section>`;
  $('#v-feed').scrollTop=0;gUpd();
}

function showSheet(){
  const e=cur.e&&cur.e.split('|');let es='Sin entrada para esta palabra',g='';
  if(e){
    if(e[0]=='n'){es=e[3];g=`${col(e[1])}, ${col(e[2])}`}
    else if(e[0]=='v'){es=e[3];g=`verbo · ${e[1]} → <b>${e[2]}</b>${e[4]?' · '+e[4]:''}`}
    else{es=e[1];g=e[0]+(e[2]?' · '+e[2]:'')}
  }
  cur.es=e?es:'';
  const sv=S.words.some(x=>x.c==cur.c&&x.s==cur.s),sh=$('#sheet');
  sh.hidden=false;
  sh.innerHTML=`<div class="hd"><b>${cur.raw}</b><button data-a="sw">🔊</button><button data-a="cs">✕</button></div><div class="es">${es}</div><div class="gr">${g}</div><button data-a="sv"${sv?' disabled':''}>${sv?'Guardada ✓':'Guardar palabra'}</button>`;
}

function blank(w){return w.s.split(/(\s+)/).map(t=>cl(t)==w.c?t.replace(/[A-Za-zäöüÄÖÜß]+/,'_____'):t).join('')}

function vocab(){
  const now=Date.now(),due=S.words.filter(w=>w.due<=now);
  let h=`<div class="pad"><h2>Vocabulario</h2><p class="m">${S.words.length} guardadas · ${due.length} para repasar</p>`;
  if(!S.words.length)h+='<p>Toca una palabra en el feed y pulsa «Guardar palabra» para empezar tu mazo.</p>';
  else if(!due.length)h+='<p>Nada pendiente por hoy. Vuelve mañana o lee más en el feed.</p>';
  else{cw=due[Math.random()*due.length|0];h+=`<p class="cz">${blank(cw)}</p><p class="m">${cw.es||''}</p><input type="text" id="ans" autocomplete="off" autocapitalize="off" placeholder="Palabra que falta"><div><button data-a="ck">Comprobar</button> <button data-a="sp">🔊</button></div><p id="res"></p>`}
  if(S.words.length)h+='<h3>Mazo</h3><ul>'+S.words.map(w=>`<li>${w.w} — ${w.es||'sin traducción'} <span class="m">(nivel ${w.box}/5)</span></li>`).join('')+'</ul>';
  $('#v-vocab').innerHTML=h+'</div>';
}

function prog(){
  const rd=CARDS.filter(c=>!c.g);
  $('#v-prog').innerHTML=`<div class="pad"><h2>Progreso</h2>
  <p>${S.xp} XP · racha ${S.streak} día${S.streak==1?'':'s'} · ${S.words.filter(w=>w.box>=4).length} palabras dominadas</p>
  <h3>Niveles activos</h3>${[1,2,3].map(l=>`<label><input type="checkbox" data-l="${l}" ${S.lv[l]?'checked':''}> ${LV[l]} — ${rd.filter(c=>c.lv==l&&S.done[c.id]).length}/${rd.filter(c=>c.lv==l).length} leídas</label>`).join('')}
  <h3>Meta diaria</h3><div>hoy ${gn().n}/${S.goal} tarjetas · <button data-a="g-">−</button> <button data-a="g+">+</button></div>
  <h3>Mapa gramatical</h3><ul>${MAP.map(m=>`<li>${LV[m.lv]} · ${m.t} ${m.ids.every(i=>S.done[i])?'✓':''}</li>`).join('')}</ul>
  <h3>Copia de seguridad</h3><div><button data-a="ex">Exportar JSON</button> <button data-a="im">Importar</button></div><input type="file" id="imp" accept=".json" hidden></div>`;
}

function lib(){
  const d=CARDS.filter(c=>S.done[c.id]);
  $('#v-lib').innerHTML=`<div class="pad"><h2>Leídas</h2><p class="m">${d.length} completada${d.length==1?'':'s'}</p>${d.length?d.map(c=>`<div class="row"><div><b>${c.title}</b><div class="m">${c.g?'Grammar Snack':LV[c.lv]}</div></div><button data-a="rd" data-id="${c.id}">Releer</button><button data-a="un" data-id="${c.id}">Al feed</button></div>`).join(''):'<p>Aquí aparecerán las tarjetas que marques como «Entendido al 100%».</p>'}</div>`;
}

function go(v){
  document.querySelectorAll('.view').forEach(x=>x.classList.toggle('on',x.id=='v-'+v));
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v==v));
  $('#sheet').hidden=true;
  if(window.speechSynthesis)speechSynthesis.cancel();
  ({feed,vocab,prog,lib})[v]();
}

function bump(){
  const d=td(),y=td(DAY);
  if(S.last!==d){S.streak=S.last===y?S.streak+1:1;S.last=d}
}

document.addEventListener('click',e=>{
  const t=e.target,n=t.closest('nav button');
  if(n){go(n.dataset.v);return}
  const w=t.closest('.w');
  if(w){
    const cd=w.closest('.card'),c=CARDS.find(x=>x.id==cd.dataset.id),si=w.closest('.s').dataset.i;
    cur={c:w.dataset.c,raw:w.textContent.replace(/[^A-Za-zäöüÄÖÜß]/g,''),s:c.t[si],e:(c.d&&c.d[w.dataset.c])||GL[w.dataset.c]};
    showSheet();speak(cur.raw);return;
  }
  const b=t.closest('[data-a]');if(!b)return;
  const cd=b.closest('.card');
  switch(b.dataset.a){
    case 'xr':cd.classList.toggle('x');b.classList.toggle('on');break;
    case 'rate':S.rate=S.rate==1?.75:1;document.querySelectorAll('[data-a=rate]').forEach(x=>x.textContent=S.rate+'x');save();break;
    case 'all':{const st=b.dataset.st;
      if(st=='play'){speechSynthesis.pause();b.dataset.st='pause';b.textContent='▶'}
      else if(st=='pause'){speechSynthesis.resume();b.dataset.st='play';b.textContent='⏸'}
      else speak(CARDS.find(x=>x.id==cd.dataset.id).t.join(' '),b);break}
    case 'sw':speak(cur.raw);break;
    case 'cs':$('#sheet').hidden=true;break;
    case 'sv':S.words.push({c:cur.c,w:cur.raw,es:cur.es,s:cur.s,box:0,due:0});save();showSheet();break;
    case 'q':{
      const c=CARDS.find(x=>x.id==cd.dataset.id),q=c.q[b.dataset.i],g=b.parentNode;
      if(g.dataset.d)break;g.dataset.d=1;
      const r=q.a==b.dataset.j;b.classList.add(r?'good':'bad');
      if(!r)g.children[q.a+1].classList.add('good');
      cd.dataset.sc=(+cd.dataset.sc||0)+(r?1:0);break}
    case 'ok':{
      const id=cd.dataset.id,c=CARDS.find(x=>x.id==id);
      if(!S.done[id]){S.done[id]=1;S.xp+=c.g?5+5*(+cd.dataset.sc||0):10;bump();const t=gn();t.n++;save();gUpd();if(t.n==S.goal)toast('¡Meta del día cumplida! 🎉')}
      if(window.speechSynthesis)speechSynthesis.cancel();
      const nx=cd.nextElementSibling;
      if(nx){nx.scrollIntoView({behavior:'smooth'});setTimeout(()=>{const v=$('#v-feed'),h=cd.offsetHeight;v.style.scrollSnapType='none';cd.remove();v.scrollTop-=h;requestAnimationFrame(()=>v.style.scrollSnapType='')},600)}else feed();break}
    case 'rd':$('#v-lib').innerHTML=card(CARDS.find(x=>x.id==b.dataset.id),1);gUpd();break;
    case 'lb':lib();break;
    case 'un':delete S.done[b.dataset.id];save();lib();break;
    case 'lf':S.lf=S.lf?0:1;save();document.querySelectorAll('.card .txt').forEach(x=>x.closest('.card').classList.toggle('lf',!!S.lf));document.querySelectorAll('[data-a=lf]').forEach(x=>x.classList.toggle('on',!!S.lf));break;
    case 'rv':cd.classList.remove('lf');break;
    case 'g+':S.goal=Math.min(10,S.goal+1);save();prog();gUpd();break;
    case 'g-':S.goal=Math.max(1,S.goal-1);save();prog();gUpd();break;
    case 'rs':S.done={};save();feed();break;
    case 'ck':{
      const ok=cl($('#ans').value)==cw.c;
      cw.box=ok?Math.min(5,cw.box+1):0;cw.due=ok?Date.now()+I[cw.box]*DAY:0;save();
      $('#res').innerHTML=(ok?'✓ Correcto':'✗ Era: <b>'+cw.w+'</b>')+' <button data-a="nx">Siguiente</button>';
      if(ok)speak(cw.s);break}
    case 'sp':speak(cw.s);break;
    case 'nx':vocab();break;
    case 'ex':{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='kurz-deutsch-progreso.json';a.click();break}
    case 'im':$('#imp').click();break;
  }
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.dataset.l){S.lv[t.dataset.l]=t.checked?1:0;save()}
  if(t.id=='imp'&&t.files[0]){
    const r=new FileReader();
    r.onload=()=>{try{Object.assign(S,JSON.parse(r.result));save();prog();alert('Progreso importado')}catch(x){alert('Archivo no válido')}};
    r.readAsText(t.files[0]);
  }
});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
feed();
