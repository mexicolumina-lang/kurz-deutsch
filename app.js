const K='kd1',LV={1:'A2.2',2:'B1',3:'B1+/B2'},I=[0,1,2,4,8,16],DAY=864e5;
const CN=/^(weil|obwohl|dass|trotzdem|während|falls|wenn|als|ob|bevor|indem|solange|sobald)$/;
const SUB=/^(weil|obwohl|dass|während|falls|wenn|als|ob|bevor|indem|solange|sobald)$/;
const PR={mit:'Dativ',nach:'Dativ',von:'Dativ',bei:'Dativ',aus:'Dativ',seit:'Dativ',für:'Akk',durch:'Akk',ohne:'Akk',gegen:'Akk',um:'Akk'};
let S={xp:0,streak:0,last:'',done:{},words:[],lv:{1:1,2:1,3:1},rate:1,goal:3,lf:0,vl:{},nl:{},sr:{}},cur=null,cw=null;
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

(function(){
  const P={r19:{ein:"art|un, una|al final de «Ruhe kehrt … ein» es el prefijo separable de einkehren"},
    r20:{zu:"adv / prep|demasiado (zu viel) · para / de + Infinitiv (zu üben)",sprechen:"n|das Sprechen|—|hablar, expresión oral"}};
  CARDS.forEach(c=>{if(P[c.id]&&c.d)Object.assign(c.d,P[c.id])});
  CARDS.sort((a,b)=>a.lv-b.lv);
  MAP.forEach(m=>m.ids=m.ids.filter(i=>CARDS.some(c=>c.id==i)));
})();

function tok(s){
  const p=s.split(/(\s+)/),ws=[],q=/\?\s*$/.test(s);
  p.forEach((t,i)=>{const c=cl(t);if(c)ws.push({i,c})});
  let st=0;
  ws.forEach((w,j)=>{
    const t=p[w.i];
    if(/[,.!?;]$/.test(t)||j==ws.length-1){
      let f=ws[st];if(f&&f.c=='auch')f=ws[st+1];
      if(f&&CN.test(f.c))f.cn=1;if(f&&(SUB.test(f.c)||(f.c=='wie'&&!q)))w.vf=1;st=j+1;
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
  cur.es=e?es:'';cur.l=e&&(e[0]=='n'||e[0]=='v')?e[1]:'';
  const sv=S.words.some(x=>x.c==cur.c&&x.s==cur.s),sh=$('#sheet');
  sh.hidden=false;
  sh.innerHTML=`<div class="hd"><b>${cur.raw}</b><button data-a="sw">🔊</button><button data-a="cs">✕</button></div><div class="es">${es}</div><div class="gr">${g}</div><button data-a="sv"${sv?' disabled':''}>${sv?'Guardada ✓':'Guardar palabra'}</button>`;
}

function blank(w){return w.s.split(/(\s+)/).map(t=>cl(t)==w.c?t.replace(/[A-Za-zäöüÄÖÜß]+/,'_____'):t).join('')}

let VM='cz',PRAC=false,OPTS=[],hint=0,vst=0;
const MODES={mix:'Mixto',cz:'Frase',es:'ES→DE',op:'Opciones',dc:'Dictado'};
const norm=s=>cl((s||'').replace(/^(der|die|das|sich)\s+/i,''));
const okAns=(w,a)=>{const f=[w.c,cl(w.l||''),norm(w.l)].filter(Boolean);return [cl(a),norm(a)].some(x=>x&&f.includes(x))};
const tgt=(w,m)=>m=='es'&&w.l?w.l.replace(/^(der|die|das|sich)\s+/i,''):w.w;
const shuf=a=>a.map(x=>[Math.random(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
function grade(w,ok){w.box=ok?Math.min(5,(w.box||0)+1):0;w.due=ok?Date.now()+I[w.box]*DAY:0;save()}
function fin(ok){
  vst=1;grade(cw,ok);
  const a=(cw.l||cw.w)+(cw.l&&cl(cw.l)!=cw.c?' · en el texto: '+cw.w:'');
  $('#res').innerHTML=(ok?'✓ Correcto · ':'Era: ')+'<b>'+a+'</b> <button data-a="nx">Siguiente</button>';
  speak(ok?cw.s:cw.w);
}
function exo(w,m){
  const inp='<input type="text" id="ans" autocomplete="off" autocapitalize="off" placeholder="Tu respuesta"><div class="chips"><button data-a="ck">Comprobar</button><button data-a="hn">Pista</button><button data-a="rv2">Revelar</button></div><p id="hint" class="m"></p><p id="res"></p>';
  if(m=='es')return `<p class="m">Traduce al alemán</p><p class="cz"><b>${w.es}</b></p>${inp}`;
  if(m=='dc')return `<p class="m">Escucha y escribe la palabra</p><button data-a="sp">🔊 Escuchar</button>${inp}`;
  if(m=='op')return `<p class="m">¿Qué significa?</p><p class="cz"><b>${w.w}</b></p><div class="opts">${OPTS.map((o,i)=>`<button data-a="vo" data-i="${i}">${o.t}</button>`).join('')}</div><p id="res"></p>`;
  return `<p class="m">Completa la palabra que falta</p><p class="cz">${blank(w)}</p><p class="m">${w.es||''}</p><button data-a="sp">🔊</button>${inp}`;
}
function vocab(){
  const now=Date.now(),due=S.words.filter(w=>w.due<=now),pool=PRAC?S.words:due;let auto=false;
  let h=`<div class="pad"><h2>Vocabulario</h2><p class="m">${S.words.length} guardadas · ${due.length} para repasar</p>`;
  if(!S.words.length)h+='<p>Toca una palabra en el feed y pulsa «Guardar palabra» para empezar tu mazo.</p>';
  else{
    h+='<div class="chips">'+Object.keys(MODES).map(k=>`<button data-a="vm" data-k="${k}" class="${(S.vm||'mix')==k?'on':''}">${MODES[k]}</button>`).join('')+'</div>';
    if(!pool.length)h+='<p>Nada pendiente por hoy.</p><button data-a="pr">Practicar de todos modos</button>';
    else{
      cw=pool[Math.random()*pool.length|0];vst=0;hint=0;
      let m=S.vm||'mix';if(m=='mix')m=['cz','es','op','dc'][Math.random()*4|0];
      const ot=S.words.filter(x=>x!==cw&&x.es&&x.es!=cw.es);
      if((m=='es'||m=='op')&&!cw.es)m='cz';
      if(m=='op'){if(!ot.length)m='es';else OPTS=shuf([{t:cw.es,ok:1},...shuf(ot).slice(0,3).map(x=>({t:x.es}))])}
      VM=m;auto=m=='dc';h+=exo(cw,m);
    }
    h+=`<button data-a="dk">${S.dk?'Ocultar mazo':'Mostrar mazo'}</button><div id="deck"${S.dk?'':' hidden'}><ul>`+S.words.map((w,i)=>`<li>${w.w} — ${w.es||'sin traducción'} <span class="m">(nivel ${w.box||0}/5)</span><button data-a="dw" data-i="${i}">✕</button></li>`).join('')+'</ul></div>';
  }
  $('#v-vocab').innerHTML=h+'</div>';
  if(auto)setTimeout(()=>speak(cw.w),200);
}

function prog(){
  const rd=CARDS.filter(c=>!c.g);
  $('#v-prog').innerHTML=`<div class="pad"><h2>Progreso</h2>
  <p>${S.xp} XP · racha ${S.streak} día${S.streak==1?'':'s'} · ${S.words.filter(w=>w.box>=4).length} palabras dominadas</p>
  <p>Verbos aprendidos: ${Object.keys(S.vl).length}/${gl('v').length} · Sustantivos: ${Object.keys(S.nl).length}/${gl('n').length}</p>
  <h3>Niveles activos</h3>${[1,2,3].map(l=>`<label><input type="checkbox" data-l="${l}" ${S.lv[l]?'checked':''}> ${LV[l]} — ${rd.filter(c=>c.lv==l&&S.done[c.id]).length}/${rd.filter(c=>c.lv==l).length} leídas</label>`).join('')}
  <h3>Meta diaria</h3><div>hoy ${gn().n}/${S.goal} tarjetas · <button data-a="g-">−</button> <button data-a="g+">+</button></div>
  <h3>Mapa gramatical</h3><ul>${MAP.map(m=>`<li>${LV[m.lv]} · ${m.t} ${m.ids.every(i=>S.done[i])?'✓':''}</li>`).join('')}</ul>
  <h3>Copia de seguridad</h3><div><button data-a="ex">Exportar JSON</button> <button data-a="im">Importar</button></div><input type="file" id="imp" accept=".json" hidden></div>`;
}

function lib(){
  const d=CARDS.filter(c=>S.done[c.id]);
  $('#v-lib').innerHTML=`<div class="pad"><h2>Leídas</h2><p class="m">${d.length} completada${d.length==1?'':'s'}</p>${d.length?d.map(c=>`<div class="row"><div><b>${c.title}</b><div class="m">${c.g?'Grammar Snack':LV[c.lv]}</div></div><button data-a="rd" data-id="${c.id}">Releer</button><button data-a="un" data-id="${c.id}">Al feed</button></div>`).join(''):'<p>Aquí aparecerán las tarjetas que marques como «Entendido al 100%».</p>'}</div>`;
}

const LD={v:'vl',n:'nl'},LK={v:'inf',n:'sg'};
const gl=k=>k=='v'?(typeof VERBS!='undefined'?VERBS:[]):(typeof NOUNS!='undefined'?NOUNS:[]);
function lcard(k,it,n,t,rv){const v=k=='v';
  return `<section class="card" data-k="${k}" data-key="${it[LK[k]]}"><div class="bar"><span class="tag">${v?'Verbo':'Sustantivo'} · ${n}/${t} aprendidos</span><button data-a="rate">${S.rate}x</button><button data-a="la">🔊</button></div><h2 class="big">${v?it.inf:col(it.sg)}</h2><p class="es">${it.es}</p><p class="gr">${v?'Perfekt: <b>'+it.pf+'</b>':'Plural: <b>'+col(it.pl)+'</b>'}</p><div class="exs">${it.ex.map(e=>`<p data-a="sx" data-t="${e[0]}">${e[0]}<br><span class="m">${e[1]}</span></p>`).join('')}</div>${rv?'<button class="ok" data-a="lback" data-k="'+k+'">Volver a la lista</button>':'<button class="ok" data-a="lok">100% aprendido</button>'}</section>`}
const LM={v:'new',n:'new'},LP={v:false,n:false};let LR=null,lst=0,lh=0,LT='';
const sk=(k,it)=>k+':'+it[LK[k]],strip=s=>s.replace(/^(der|die|das)\s+/,'');
const lkey=(k,i)=>S[LD[k]][i[LK[k]]];
function lgrade(k,it,ok){const key=sk(k,it),r=S.sr[key]||{b:0,due:0};r.b=ok?Math.min(5,r.b+1):0;r.due=ok?Date.now()+I[r.b]*DAY:0;S.sr[key]=r;save()}
function subbar(k){
  const A=gl(k),L=S[LD[k]],n=Object.keys(L).length,now=Date.now(),d=A.filter(x=>L[x[LK[k]]]&&(S.sr[sk(k,x)]||{due:0}).due<=now).length;
  $('#sub').hidden=false;
  $('#sub').innerHTML=[['new','Aprender ('+(A.length-n)+')'],['rev','Repasar ('+d+')'],['all','Aprendidos ('+n+')']].map(m=>`<button data-a="lm" data-k="${k}" data-m="${m[0]}" class="${LM[k]==m[0]?'on':''}">${m[1]}</button>`).join('')}
function allv(k,el){
  const x=gl(k).filter(i=>lkey(k,i));
  el.innerHTML='<div class="pad">'+(x.length?x.map(i=>{const r=S.sr[sk(k,i)]||{b:0};return `<div class="row"><div><b>${k=='v'?i.inf:col(i.sg)}</b><div class="m">${i.es} · nivel ${r.b}/5</div></div><button data-a="lsee" data-k="${k}" data-key="${i[LK[k]]}">Ver</button><button data-a="lun" data-k="${k}" data-key="${i[LK[k]]}">Quitar</button></div>`}).join(''):'<p>Aquí aparecerán los que marques como «100% aprendido». No desaparecen: los practicas en «Repasar».</p>')+'</div>';el.scrollTop=0}
function rev(k,el){
  const A=gl(k),lr=A.filter(i=>lkey(k,i)),now=Date.now(),due=lr.filter(i=>(S.sr[sk(k,i)]||{due:0}).due<=now),pool=LP[k]?lr:due;
  if(!pool.length){el.innerHTML=`<div class="pad"><h2>Repaso</h2><p>${lr.length?'Nada pendiente por hoy. Tus aprendidos siguen guardados en «Aprendidos».':'Todavía no has marcado ninguno como aprendido.'}</p>${lr.length?`<button data-a="lpr" data-k="${k}">Practicar de todos modos</button>`:''}</div>`;return}
  const it=LR=pool[Math.random()*pool.length|0];lst=0;lh=0;
  LT=k=='n'?['art','es'][Math.random()*2|0]:['inf','pf'][Math.random()*2|0];
  const inp=`<input type="text" id="lans" autocomplete="off" autocapitalize="off" placeholder="Tu respuesta"><div class="chips"><button data-a="lck" data-k="${k}">Comprobar</button><button data-a="lhn">Pista</button><button data-a="lrv" data-k="${k}">Revelar</button></div><p id="lhint" class="m"></p><p id="lres"></p>`;
  let h='<div class="pad"><h2>Repaso</h2>';
  if(LT=='art')h+=`<p class="m">¿Qué artículo lleva?</p><p class="big">${strip(it.sg)}</p><p class="es">${it.es}</p><div class="chips">${['der','die','das'].map(a=>`<button class="${a}" data-a="lart" data-g="${a}">${a}</button>`).join('')}</div><p id="lres"></p>`;
  else if(LT=='es')h+=`<p class="m">Escríbelo en alemán</p><p class="big">${it.es}</p>${inp}`;
  else if(LT=='inf')h+=`<p class="m">¿Cuál es el verbo en alemán?</p><p class="big">${it.es}</p>${inp}`;
  else h+=`<p class="m">Escribe el Perfekt de</p><p class="big">${it.inf}</p><p class="es">${it.es}</p>${inp}`;
  el.innerHTML=h+'</div>';el.scrollTop=0}
const lpart=it=>it.pf.split(' ').slice(1).join(' ');
const lforms=()=>LT=='es'?[cl(LR.sg),cl(strip(LR.sg))]:LT=='inf'?[cl(LR.inf)]:[cl(LR.pf),cl(lpart(LR))];
function lfin(k,ok){
  lst=1;if(ok){S.xp+=2;bump()}lgrade(k,LR,ok);const it=LR;
  $('#lres').innerHTML=(ok?'✓ Correcto · ':'Era: ')+`<b>${k=='n'?col(it.sg)+', '+col(it.pl):it.inf+' · '+it.pf}</b><div class="exs">${it.ex.map(e=>`<p data-a="sx" data-t="${e[0]}">${e[0]}<br><span class="m">${e[1]}</span></p>`).join('')}</div><button data-a="lnx" data-k="${k}">Siguiente</button>`;
  speak(k=='n'?it.sg:it.inf)}
function list(k){
  const el=$('#v-'+(k=='v'?'verbs':'nouns'));subbar(k);
  if(LM[k]=='rev')return rev(k,el);
  if(LM[k]=='all')return allv(k,el);
  const A=gl(k),L=S[LD[k]],p=A.filter(x=>!L[x[LK[k]]]);
  el.innerHTML=p.length?p.slice(0,15).map(x=>lcard(k,x,A.length-p.length,A.length)).join(''):`<section class="card"><h2>¡Nada nuevo por aprender!</h2><p class="m">Ya marcaste los ${A.length}. Sigue con «Repasar» para no olvidarlos.</p></section>`;
  el.scrollTop=0}
function advance(cd,reload){const nx=cd.nextElementSibling,v=cd.parentNode;
  if(nx){nx.scrollIntoView({behavior:'smooth'});setTimeout(()=>{const h=cd.offsetHeight;v.style.scrollSnapType='none';cd.remove();v.scrollTop-=h;requestAnimationFrame(()=>v.style.scrollSnapType='')},600)}else reload()}

function go(v){
  document.querySelectorAll('.view').forEach(x=>x.classList.toggle('on',x.id=='v-'+v));
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v==v));
  $('#sheet').hidden=true;
  $('#sub').hidden=true;stopA();
  ({feed,vocab,prog,lib,verbs:()=>list('v'),nouns:()=>list('n')})[v]();
}

function bump(){
  const d=td(),y=td(DAY);
  if(S.last!==d){S.streak=S.last===y?S.streak+1:1;S.last=d}
}

document.addEventListener('click',e=>{
  const t=e.target,n=t.closest('nav button');
  if(n){PRAC=false;go(n.dataset.v);return}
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
    case 'sv':S.words.push({c:cur.c,w:cur.raw,es:cur.es,s:cur.s,l:cur.l,box:0,due:0});save();showSheet();break;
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
    case 'ck':{if(vst||!$('#ans').value.trim())break;fin(okAns(cw,$('#ans').value));break}
    case 'rv2':if(!vst)fin(false);break;
    case 'hn':{const a=tgt(cw,VM);hint=Math.min(a.length,hint+1);$('#hint').textContent=a.slice(0,hint)+(hint<a.length?' '+'_ '.repeat(a.length-hint):'');break}
    case 'vo':{if(vst)break;vst=1;const ok=!!OPTS[b.dataset.i].ok,k=b.parentNode.children;grade(cw,ok);k[b.dataset.i].classList.add(ok?'good':'bad');OPTS.forEach((o,j)=>{if(o.ok)k[j].classList.add('good')});$('#res').innerHTML='<button data-a="nx">Siguiente</button>';speak(cw.w);break}
    case 'sp':speak(VM=='dc'?cw.w:cw.s);break;
    case 'nx':vocab();break;
    case 'vm':S.vm=b.dataset.k;save();vocab();break;
    case 'pr':PRAC=true;vocab();break;
    case 'la':{const k=cd.dataset.k,it=gl(k).find(x=>x[LK[k]]==cd.dataset.key);speak([k=='v'?it.inf:it.sg,...it.ex.map(e=>e[0])].join('. '));break}
    case 'sx':speak(b.dataset.t);break;
    case 'lok':{const k=cd.dataset.k;S[LD[k]][cd.dataset.key]=1;S.sr[k+':'+cd.dataset.key]={b:1,due:Date.now()+DAY};S.xp+=5;bump();save();stopA();advance(cd,()=>list(k));subbar(k);break}
    case 'lm':LM[b.dataset.k]=b.dataset.m;LP[b.dataset.k]=false;list(b.dataset.k);break;
    case 'lpr':LP[b.dataset.k]=true;list(b.dataset.k);break;
    case 'lsee':{const k=b.dataset.k,A=gl(k),it=A.find(x=>x[LK[k]]==b.dataset.key);$('#v-'+(k=='v'?'verbs':'nouns')).innerHTML=lcard(k,it,Object.keys(S[LD[k]]).length,A.length,1);break}
    case 'lback':list(b.dataset.k);break;
    case 'lun':{const k=b.dataset.k;delete S[LD[k]][b.dataset.key];delete S.sr[k+':'+b.dataset.key];save();list(k);break}
    case 'lck':{const v=$('#lans').value;if(lst||!v.trim())break;lfin(b.dataset.k,[cl(v),norm(v)].some(x=>x&&lforms().includes(x)));break}
    case 'lart':if(!lst)lfin('n',LR.sg.split(' ')[0]==b.dataset.g);break;
    case 'lrv':if(!lst)lfin(b.dataset.k,false);break;
    case 'lhn':{const a=LT=='es'?strip(LR.sg):LT=='inf'?LR.inf:lpart(LR);lh=Math.min(a.length,lh+1);$('#lhint').textContent=a.slice(0,lh)+(lh<a.length?' '+'_ '.repeat(a.length-lh):'');break}
    case 'lnx':list(b.dataset.k);break;
    case 'lrs':S[LD[b.dataset.k]]={};save();list(b.dataset.k);break;
    case 'dk':S.dk=!S.dk;save();$('#deck').hidden=!S.dk;b.textContent=S.dk?'Ocultar mazo':'Mostrar mazo';break;
    case 'dw':S.words.splice(+b.dataset.i,1);save();vocab();break;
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

document.addEventListener('keydown',e=>{if(e.key=='Enter'&&(e.target.id=='ans'||e.target.id=='lans')){const b=document.querySelector(e.target.id=='ans'?'[data-a=ck]':'[data-a=lck]');if(b)b.click()}});
