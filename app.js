const K='kd1',LV={1:'A2.2',2:'B1',3:'B1+/B2'},I=[0,1,2,4,8,16],DAY=864e5;
const CN=/^(weil|obwohl|dass|trotzdem|während|falls|wenn|als|ob|bevor|indem|solange|sobald)$/;
const SUB=/^(weil|obwohl|dass|während|falls|wenn|als|ob|bevor|indem|solange|sobald)$/;
const PR={mit:'Dativ',nach:'Dativ',von:'Dativ',bei:'Dativ',aus:'Dativ',seit:'Dativ',für:'Akk',durch:'Akk',ohne:'Akk',gegen:'Akk',um:'Akk'};
let S={xp:0,streak:0,last:'',done:{},words:[],lv:{1:1,2:1,3:1},rate:1,goal:3,lf:0,vl:{},nl:{},sr:{},errors:{},stats:{}},cur=null,cw=null;
try{Object.assign(S,JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){}
if(!S.errors||typeof S.errors!=='object')S.errors={};if(!S.stats||typeof S.stats!=='object')S.stats={};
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
  $('#v-feed').innerHTML=it.length?it.map(c=>card(c)).join(''):`<section class="card"><h2>Todo al día</h2><p class="m">Repasa tu vocabulario, activa más niveles en Progreso o vuelve a empezar.</p><button data-a="rs">Repetir todas las tarjetas</button></section>`;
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
  vst=1;trackWord(cw,ok);grade(cw,ok);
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
  let h=`<div class="pad"><h2>Vocabulario</h2><div class="chips"><button data-a="go-search">Buscar palabras</button><button data-a="go-practice">Practicar</button></div><p class="m">${S.words.length} guardadas · ${due.length} para repasar</p>`;
  if(!S.words.length)h+='<p>Toca una palabra en el feed y pulsa «Guardar palabra» para empezar tu mazo.</p>';
  else{
    h+='<div class="chips">'+Object.keys(MODES).map(k=>`<button data-a="vm" data-k="${k}" class="${(S.vm||'mix')==k?'on':''}">${MODES[k]}</button>`).join('')+'</div>';
    if(!pool.length&&!forcedWord)h+='<p>Nada pendiente por hoy.</p><button data-a="pr">Practicar de todos modos</button>';
    else{
      cw=forcedWord||pool[Math.random()*pool.length|0];forcedWord=null;vst=0;hint=0;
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
  ${statsHTML()}<h3>Niveles activos</h3>${[1,2,3].map(l=>`<label><input type="checkbox" data-l="${l}" ${S.lv[l]?'checked':''}> ${LV[l]} — ${rd.filter(c=>c.lv==l&&S.done[c.id]).length}/${rd.filter(c=>c.lv==l).length} leídas</label>`).join('')}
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
// Tabla de conjugación reutilizada en aprendizaje, consulta y repaso.
function conjugation(it,tense='Präsens'){
 const f=formsFor(it,tense),spoken=['ich','du','er','wir','ihr','sie','Sie'];
  const note=tense==='Konjunktiv II'?'Situaciones hipotéticas y peticiones. Se usa la forma propia o würde + infinitivo.':tense==='Perfekt'&&['können','müssen','wollen','dürfen','sollen','mögen'].includes(it.inf)?'Con otro infinitivo, los modales usan normalmente el doble infinitivo: Ich habe arbeiten müssen.':tense==='Perfekt'&&['fahren','fliegen','laufen','ziehen','stehen','sitzen','liegen'].includes(it.inf)?'Se muestra el auxiliar del sentido indicado; otros usos o variedades regionales pueden emplear otro auxiliar.':'';
 return `<div class="conj" data-inf="${esc(it.inf)}"><div class="chips tense-tabs">${TENSES.map(t=>`<button data-a="tense" data-t="${t}" class="${t===tense?'on':''}" aria-pressed="${t===tense}">${t}</button>`).join('')}</div><table><caption>${tense} · ${({'Präsens':'Presente','Präteritum':'Pasado simple','Perfekt':'Pasado compuesto','Konjunktiv II':'Irreal / cortesía'})[tense]}</caption><thead><tr><th scope="col">Pronombre</th><th scope="col">Conjugación</th></tr></thead><tbody>${PRON.map((p,i)=>`<tr><th scope="row">${p}</th><td><button class="conj-audio" lang="de" data-a="sx" data-t="${esc(spoken[i]+' '+f[PI[i]])}" aria-label="Escuchar ${esc(spoken[i]+' '+f[PI[i]])}">${f[PI[i]]} <span aria-hidden="true">🔊</span></button></td></tr>`).join('')}</tbody></table>${note?`<p class="m">${note}</p>`:''}${tenseExample(it,tense)}</div>`;
}
function declension(it){return `<div class="conj"><table><caption>Deklination · Artículo definido</caption><thead><tr><th scope="col">Caso</th><th scope="col">Singular</th><th scope="col">Plural</th></tr></thead><tbody>${nounForms(it).map((r,i)=>`<tr><th scope="row">${['Nominativ','Akkusativ','Dativ','Genitiv'][i]}</th>${r.map(x=>`<td lang="de">${x==='—'?x:`<button class="conj-audio" data-a="sx" data-t="${esc(x)}">${esc(x)}</button>`}</td>`).join('')}</tr>`).join('')}</tbody></table>${WEAK_NOUN.has(it.sg.slice(4))?'<p class="m">Declinación débil: -n / -en también en singular, salvo nominativo.</p>':''}${it.pl==='—'?'<p class="m">Sin plural habitual en este significado.</p>':''}</div>`}
function lcard(k,it,n,t,rv){const v=k=='v';
  return `<section class="card" data-k="${k}" data-key="${it[LK[k]]}"><div class="bar"><span class="tag">${v?'Verbo':'Sustantivo'} · ${n}/${t} aprendidos</span><button data-a="rate">${S.rate}x</button><button data-a="la">🔊</button></div><h2 class="big">${v?it.inf:col(it.sg)}</h2><p class="es">${it.es}</p><p class="gr">${v?'Perfekt: <b>'+it.pf+'</b>':'Plural: <b>'+col(it.pl)+'</b>'}</p>${v?conjugation(it):declension(it)}<div class="exs"><h3 class="m">Ejemplos de uso</h3>${it.ex.map(e=>`<p data-a="sx" data-t="${esc(e[0])}">${e[0]}<br><span class="m">${e[1]}</span></p>`).join('')}</div>${rv?'<button class="ok" data-a="lback" data-k="'+k+'">Volver a la lista</button>':'<button class="ok" data-a="lok">100% aprendido</button>'}</section>`}
const LM={v:'new',n:'new'},LP={v:false,n:false};let LR=null,lst=0,lh=0,LT='';
const sk=(k,it)=>k+':'+it[LK[k]],strip=s=>s.replace(/^(der|die|das)\s+/,'');
const lkey=(k,i)=>S[LD[k]][i[LK[k]]];
function lgrade(k,it,ok){const key=sk(k,it),r=S.sr[key]||{b:0,due:0};r.b=ok?Math.min(5,r.b+1):0;r.due=ok?Date.now()+I[r.b]*DAY:0;S.sr[key]=r;save()}
function subbar(k){
  const A=gl(k),L=S[LD[k]],n=Object.keys(L).length,now=Date.now(),d=A.filter(x=>L[x[LK[k]]]&&(S.sr[sk(k,x)]||{due:0}).due<=now).length;
  $('#sub').hidden=false;
  $('#sub').innerHTML=[['new','Aprender ('+(A.length-n)+')'],['rev','Repasar ('+d+')'],['all','Aprendidos ('+n+')']].map(m=>`<button data-a="lm" data-k="${k}" data-m="${m[0]}" class="${LM[k]==m[0]?'on':''}">${m[1]}</button>`).join('')+'<button data-a="go-search">Buscar</button>'}
function allv(k,el){
  const x=gl(k).filter(i=>lkey(k,i));
  el.innerHTML='<div class="pad">'+(x.length?x.map(i=>{const r=S.sr[sk(k,i)]||{b:0};return `<div class="row"><div><b>${k=='v'?i.inf:col(i.sg)}</b><div class="m">${i.es} · nivel ${r.b}/5</div></div><button data-a="lsee" data-k="${k}" data-key="${i[LK[k]]}">Ver</button><button data-a="lun" data-k="${k}" data-key="${i[LK[k]]}">Quitar</button></div>`}).join(''):'<p>Aquí aparecerán los que marques como «100% aprendido». No desaparecen: los practicas en «Repasar».</p>')+'</div>';el.scrollTop=0}
function rev(k,el){
  const A=gl(k),lr=A.filter(i=>lkey(k,i)),now=Date.now(),due=lr.filter(i=>(S.sr[sk(k,i)]||{due:0}).due<=now),pool=LP[k]?lr:due;
  if(!pool.length&&!forcedList){el.innerHTML=`<div class="pad"><h2>Repaso</h2><p>${lr.length?'Nada pendiente por hoy. Tus aprendidos siguen guardados en «Aprendidos».':'Todavía no has marcado ninguno como aprendido.'}</p>${lr.length?`<button data-a="lpr" data-k="${k}">Practicar de todos modos</button>`:''}</div>`;return}
  const it=LR=forcedList&&forcedList.k===k?forcedList.it:pool[Math.random()*pool.length|0];lst=0;lh=0;
  LT=forcedList&&forcedList.k===k?forcedList.mode:k=='n'?['art','es','case'][Math.random()*3|0]:['inf','pf','conj'][Math.random()*3|0];LINDEX=forcedList?.index??(Math.random()*6|0); LCASE=forcedList?.caseIndex??(1+(Math.random()*3|0));forcedList=null;
  const inp=`<input type="text" id="lans" autocomplete="off" autocapitalize="off" placeholder="Tu respuesta"><div class="chips"><button data-a="lck" data-k="${k}">Comprobar</button><button data-a="lhn">Pista</button><button data-a="lrv" data-k="${k}">Revelar</button></div><p id="lhint" class="m"></p><div id="lres"></div>`;
  let h='<div class="pad"><h2>Repaso</h2>';
  if(LT=='art')h+=`<p class="m">¿Qué artículo lleva?</p><p class="big">${strip(it.sg)}</p><p class="es">${it.es}</p><div class="chips">${['der','die','das'].map(a=>`<button class="${a}" data-a="lart" data-g="${a}">${a}</button>`).join('')}</div><div id="lres"></div>`;
  else if(LT=='es')h+=`<p class="m">Escríbelo en alemán</p><p class="big">${it.es}</p>${inp}`;
  else if(LT=='inf')h+=`<p class="m">¿Cuál es el verbo en alemán?</p><p class="big">${it.es}</p>${inp}`;
  else if(LT==='case')h+=`<p class="m">Escribe la forma de la tabla (singular, artículo definido) en ${['Nominativ','Akkusativ','Dativ','Genitiv'][LCASE]}</p><p class="big">${col(it.sg)}</p>${inp}`;
  else if(LT==='conj')h+=`<p class="m">Conjuga en Präsens · ${PRON[LINDEX]}</p><p class="big">${it.inf}</p>${inp}`;
  else h+=`<p class="m">Escribe el Perfekt de</p><p class="big">${it.inf}</p><p class="es">${it.es}</p>${inp}`;
  el.innerHTML=h+'</div>';el.scrollTop=0}
const lpart=it=>it.pf.split(' ').slice(1).join(' ');
const lforms=()=>LT==='case'?[answerNorm(nounForms(LR)[LCASE][0])]:LT==='conj'?[answerNorm(formsFor(LR,'Präsens')[LINDEX])]:LT==='es'?[answerNorm(LR.sg),answerNorm(strip(LR.sg))]:LT==='inf'?[answerNorm(LR.inf)]:[answerNorm(LR.pf),answerNorm(lpart(LR))];
function lfin(k,ok){
  lst=1;record('list:'+k+':'+LR[LK[k]]+':'+LT+(LT==='conj'?':'+LINDEX:LT==='case'?':'+LCASE:''),ok,{type:'list',k,key:LR[LK[k]],mode:LT,index:LINDEX,caseIndex:LCASE,title:LR[LK[k]],topic:LT==='case'?'Declinación':LT==='conj'?'Conjugación':LT==='art'?'Artículos':'Vocabulario'});if(ok){S.xp+=2;bump()}lgrade(k,LR,ok);const it=LR;
  $('#lres').innerHTML=(ok?'✓ Correcto · ':'Era: ')+`<b>${k=='n'?col(it.sg)+', '+col(it.pl):it.inf+' · '+it.pf}</b>${k=='v'?conjugation(it):declension(it)}<div class="exs"><h3 class="m">Ejemplos de uso</h3>${it.ex.map(e=>`<p data-a="sx" data-t="${esc(e[0])}">${e[0]}<br><span class="m">${e[1]}</span></p>`).join('')}</div><button data-a="lnx" data-k="${k}">Siguiente</button>`;
  speak(k=='n'?it.sg:it.inf)}
function list(k){
  const el=$('#v-'+(k=='v'?'verbs':'nouns'));subbar(k);
  if(LM[k]=='rev')return rev(k,el);
  if(LM[k]=='all')return allv(k,el);
  const A=gl(k),L=S[LD[k]],p=A.filter(x=>!L[x[LK[k]]]);
  el.innerHTML=p.length?p.slice(0,15).map(x=>lcard(k,x,A.length-p.length,A.length)).join(''):`<section class="card"><h2>¡Nada nuevo por aprender!</h2><p class="m">Ya marcaste los ${A.length}. Sigue con «Repasar» para no olvidarlos.</p></section>`;
  el.scrollTop=0}
function advance(cd,reload){const nx=cd.nextElementSibling,v=cd.parentNode;if(nx){cd.remove();v.scrollTop=0}else reload()}

function go(v){
  document.querySelectorAll('.view').forEach(x=>{const active=x.id==='v-'+v;x.classList.toggle('on',active);if(!active)x.innerHTML=''});
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v==(v==='search'?'practice':v)));
  $('#sheet').hidden=true;
  $('#sub').hidden=true;stopA();
  ({feed,vocab,prog,lib,verbs:()=>list('v'),nouns:()=>list('n'),practice,search:searchView})[v]();
}

function bump(){
  const d=td(),y=td(DAY);
  if(S.last!==d){S.streak=S.last===y?S.streak+1:1;S.last=d}
}

// Contenido estático y estado local: sin cuentas, APIs ni servicios externos.
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const answerNorm=x=>String(x??'').normalize('NFC').trim().toLowerCase().replace(/\s+/g,' ');
let forcedWord=null,forcedList=null,LINDEX=0,LCASE=1;
function record(key,ok,info){
 const date=td(),r=S.stats[date]||{ok:0,total:0};r.total++;if(ok)r.ok++;S.stats[date]=r;
 if(ok){if(S.errors[key])delete S.errors[key]}else{const old=S.errors[key];S.errors[key]={...info,count:(old?.count||0)+1,last:Date.now()};}save();
}
function trackWord(w,ok){record('word:'+w.c+':'+w.s,ok,{type:'word',c:w.c,s:w.s,title:w.w,topic:'Vocabulario guardado'})}
function statsHTML(){const all=Object.values(S.stats),total=all.reduce((a,r)=>a+r.total,0),ok=all.reduce((a,r)=>a+r.ok,0),days=Array.from({length:7},(_,i)=>{const d=td((6-i)*DAY);return [d,S.stats[d]?.total||0]});const max=Math.max(1,...days.map(d=>d[1]));return `<h3>Actividad</h3><div class="stats"><div><b>${total?Math.round(ok/total*100)+'%':'—'}</b><span>Precisión</span></div><div><b>${total}</b><span>Respuestas</span></div><div><b>${Object.keys(S.errors).length}</b><span>Errores pendientes</span></div></div><div class="week" aria-label="Respuestas de los últimos siete días">${days.map(([d,n])=>`<div><span>${n}</span><i style="height:${Math.max(3,Math.round(n/max*54))}px"></i><span>${d.slice(8)}</span></div>`).join('')}</div><p class="m">Últimos 7 días · estadísticas desde esta actualización.</p>`}
let SQ='',SF='all';
const searchNorm=x=>String(x).toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/ß/g,'ss');
function searchView(){ $('#v-search').innerHTML=`<div class="pad"><div class="bar"><h2>Buscar</h2><button data-a="go-practice">Práctica</button></div><input id="search-q" type="text" placeholder="Alemán o español…" value="${esc(SQ)}" autocomplete="off"><select id="search-filter" aria-label="Categoría">${[['all','Todo'],['v','Verbos'],['n','Sustantivos'],['x','Expresiones y otras palabras'],['r','Lecturas y gramática']].map(([k,t])=>`<option value="${k}" ${k===SF?'selected':''}>${t}</option>`).join('')}</select><div id="search-results"></div></div>`;searchResults();$('#v-search').scrollTop=0;}
function searchResults(){const q=searchNorm(SQ.trim()),items=[];VERBS.forEach((v,i)=>items.push({k:'v',i,t:v.inf,es:v.es,hay:[v.inf,v.es,v.pf,...TENSES.flatMap(t=>formsFor(v,t))].join(' ')}));NOUNS.forEach((n,i)=>items.push({k:'n',i,t:n.sg,es:n.es,hay:[n.sg,n.es,n.pl,...nounForms(n).flat()].join(' ')}));EXTRA_WORDS.forEach((w,i)=>items.push({k:'x',i,t:w[0],es:w[1],hay:w.slice(0,2).join(' ')}));CARDS.forEach((c,i)=>items.push({k:'r',i,t:c.title,es:c.g?'Gramática':LV[c.lv],hay:[c.title,...(c.t||[]),c.rule||''].join(' ')}));const found=items.filter(x=>(SF==='all'||SF===x.k)&&(!q||searchNorm(x.hay).includes(q)));$('#search-results').innerHTML=`<p class="m">${found.length} resultados${found.length>100?' · primeros 100':''}</p>`+found.slice(0,100).map(x=>`<div class="row"><div><b>${esc(x.t)}</b><div class="m">${esc(x.es)}</div></div><button data-a="search-open" data-k="${x.k}" data-i="${x.i}">Ver</button></div>`).join('')||'<p>Sin resultados.</p>';}
function openSearch(k,i){const el=$('#v-search');if(k==='v'||k==='n'){const it=gl(k)[i];if(!it)return;el.innerHTML=lcard(k,it,Object.keys(S[LD[k]]).length,gl(k).length,1);el.querySelector('[data-a=lback]').dataset.a='search-back';el.querySelector('[data-a=search-back]').textContent='Volver a buscar';}else if(k==='x'){const w=EXTRA_WORDS[i];el.innerHTML=`<div class="pad"><button data-a="search-back">Volver a buscar</button><h2 lang="de">${esc(w[0])}</h2><p class="es">${esc(w[1])}</p><button data-a="sx" data-t="${esc(w[0])}">🔊 Palabra</button><p lang="de">${esc(w[2])}</p><p class="m">${esc(w[3])}</p><button data-a="sx" data-t="${esc(w[2])}">🔊 Ejemplo</button></div>`;}else{const c=CARDS[i];el.innerHTML=card(c,true);el.querySelector('[data-a=lb]').dataset.a='search-back';el.querySelector('[data-a=search-back]').textContent='Volver a buscar';gUpd()}el.scrollTop=0;}
let PM='sentence',PL='all',PS=null,DI=0,LA=null,LSHOW=false;
function practice(){const tabs=[['sentence','Frases'],['listen','Escucha · Alltag'],['errors','Errores']];$('#v-practice').innerHTML=`<div class="pad"><div class="bar"><h2>Práctica</h2><button data-a="go-search">Buscar</button></div><div class="chips">${tabs.map(([k,t])=>`<button data-a="practice-mode" data-m="${k}" class="${k===PM?'on':''}">${t}</button>`).join('')}</div><div id="practice-body"></div></div>`;if(PM==='sentence'){if(!PS)newSentence();else renderSentence()}else if(PM==='listen')renderListen();else renderErrors();}
function newSentence(force){const available=PRACTICE.map((_,i)=>i).filter(i=>PL==='all'||PRACTICE[i][0]===PL);const candidates=available.filter(i=>i!==PS?.id);const id=force??(candidates.length?candidates[Math.random()*candidates.length|0]:available[0]);const row=PRACTICE[id],words=row[3].split(' ');const order=shuf(words.map((_,i)=>i));if(order.every((x,i)=>x===i)&&order.length>1)order.push(order.shift());PS={id,words,order,selected:[],finished:false,ok:false};renderSentence()}
function renderSentence(){const r=PRACTICE[PS.id];$('#practice-body').innerHTML=`<div class="stack"><label class="m" for="practice-level">Nivel</label><select id="practice-level">${['all','A2','B1','B2'].map(x=>`<option value="${x}" ${PL===x?'selected':''}>${x==='all'?'Todos':x}</option>`).join('')}</select><p class="m">${r[0]} · ${r[1]} · Ordena las fichas según la frase propuesta</p><p class="es">${esc(r[2])}</p><div class="word-tray chips" aria-label="Tu frase">${PS.selected.length?PS.selected.map((n,i)=>`<button data-a="unpick" data-i="${i}" ${PS.finished?'disabled':''}>${esc(PS.words[n])}</button>`).join(''):'<span class="m">Pulsa las palabras para formar la frase.</span>'}</div><div class="chips word-bank">${PS.order.map(i=>`<button data-a="pick" data-i="${i}" ${PS.finished||PS.selected.includes(i)?'disabled':''}>${esc(PS.words[i])}</button>`).join('')}</div>${PS.finished?`<p class="${PS.ok?'good':'bad'} feedback">${PS.ok?'✓ Correcto':'Solución propuesta'}: <b>${esc(r[3])}</b></p><p class="m">${esc(r[4])}</p><button data-a="sx" data-t="${esc(r[3])}">🔊 Escuchar</button><button class="ok" data-a="p-next">Siguiente</button>`:`<div class="chips"><button data-a="p-reset">Reiniciar</button><button data-a="p-reveal">Ver solución</button><button data-a="p-check" ${PS.selected.length!==PS.words.length?'disabled':''}>Comprobar</button></div>`}</div>`}
function pickWord(i){if(!PS.finished&&!PS.selected.includes(i)){PS.selected.push(i);renderSentence()}}
function unpickWord(i){if(!PS.finished){PS.selected.splice(i,1);renderSentence()}}
function checkSentence(reveal){if(PS.finished||(!reveal&&PS.selected.length!==PS.words.length))return;const r=PRACTICE[PS.id],answer=PS.selected.map(i=>PS.words[i]).join(' ');PS.ok=!reveal&&answer===r[3];PS.finished=true;record('sentence:'+PS.id,PS.ok,{type:'sentence',id:PS.id,title:r[2],topic:r[1]});if(PS.ok){S.xp+=2;bump();save()}renderSentence()}
function renderListen(){const d=DIALOGUES[DI];$('#practice-body').innerHTML=`<div class="stack"><p class="m">${d.level} · Diálogo ${DI+1}/${DIALOGUES.length}</p><h3 lang="de">${d.title}</h3><p class="m">Escucha antes de leer la transcripción.</p><div class="chips"><button data-a="listen-play">🔊 Escuchar</button><button data-a="rate">${S.rate}x</button></div><p>${esc(d.q)}</p><div class="opts">${d.opts.map((o,i)=>`<button data-a="listen-answer" data-i="${i}" ${LA!==null?'disabled':''} class="${LA!==null?(i===d.a?'good':i===LA?'bad':''):''}">${esc(o)}</button>`).join('')}</div>${LA!==null||LSHOW?`<p class="m">${LA===d.a?'✓ Correcto':LA===null?'Transcripción':'Respuesta correcta: '+esc(d.opts[d.a])}</p><div class="exs">${d.lines.map((l,i)=>`<p data-a="sx" data-t="${esc(l)}">${esc(l)}<br><span class="m">${esc(d.es[i])}</span></p>`).join('')}</div>`:'<button data-a="listen-show">Mostrar transcripción</button>'}<button data-a="listen-next">Siguiente diálogo</button></div>`}
function listenAnswer(i){if(LA!==null)return;LA=i;const d=DIALOGUES[DI];record('listen:'+DI,i===d.a,{type:'listen',id:DI,title:d.title,topic:'Comprensión auditiva'});if(i===d.a){S.xp+=2;bump();save()}renderListen()}
function listenReveal(){LSHOW=true;renderListen()}
function renderErrors(){const entries=Object.entries(S.errors).sort((a,b)=>b[1].count-a[1].count||b[1].last-a[1].last);$('#practice-body').innerHTML=`<div class="stack"><p class="m">${entries.length} pendientes · al acertar el ejercicio se elimina de esta lista.</p>${entries.length?entries.map(([key,r])=>`<div class="row"><div><b>${esc(r.title)}</b><div class="m">${esc(r.topic)} · ${r.count} fallo${r.count===1?'':'s'}</div></div><button data-a="error-retry" data-key="${esc(key)}">Repasar</button><button data-a="error-delete" data-key="${esc(key)}" aria-label="Quitar error">×</button></div>`).join(''):'<p>No hay errores pendientes. Practica para detectar lo que necesitas reforzar.</p>'}</div>`}
function retryError(key){const r=S.errors[key];if(!r)return;if(r.type==='sentence'){PM='sentence';PL='all';practice();newSentence(r.id)}else if(r.type==='listen'){PM='listen';DI=r.id;LA=null;LSHOW=false;practice()}else if(r.type==='grammar'){const c=CARDS.find(x=>x.id===r.id);if(!c)return;go('search');$('#v-search').innerHTML=card(c,true);const b=$('#v-search [data-a=lb]');b.dataset.a='go-practice';b.textContent='Volver a errores';gUpd()}else if(r.type==='word'){const w=S.words.find(w=>w.c===r.c&&w.s===r.s);if(w){forcedWord=w;PRAC=true;go('vocab')}else{delete S.errors[key];save();practice()}}else if(r.type==='list'){const it=gl(r.k).find(x=>x[LK[r.k]]===r.key);if(it){forcedList={k:r.k,it,mode:r.mode,index:r.index,caseIndex:r.caseIndex};LM[r.k]='rev';go(r.k==='v'?'verbs':'nouns')}}}
// Ejemplos adicionales por tiempo para verbos frecuentes; el resto conserva sus ejemplos de uso.
const TENSE_EXAMPLES={gehen:[['Ich gehe zur Arbeit.','Voy al trabajo.'],['Ich ging zur Arbeit.','Fui al trabajo.'],['Ich bin zur Arbeit gegangen.','He ido al trabajo.'],['Ich ginge gern mit dir.','Me gustaría ir contigo.']],sein:[['Ich bin müde.','Estoy cansado.'],['Ich war gestern krank.','Ayer estaba enfermo.'],['Ich bin krank gewesen.','He estado enfermo.'],['Ich wäre gern zu Hause.','Me gustaría estar en casa.']],haben:[['Ich habe Zeit.','Tengo tiempo.'],['Ich hatte keine Zeit.','No tenía tiempo.'],['Ich habe Glück gehabt.','He tenido suerte.'],['Ich hätte gern einen Kaffee.','Quisiera un café.']],fahren:[['Ich fahre mit dem Zug.','Voy en tren.'],['Ich fuhr nach Berlin.','Fui a Berlín.'],['Ich bin nach Berlin gefahren.','He ido a Berlín.'],['Ich würde mit dem Zug fahren.','Iría en tren.']],anrufen:[['Ich rufe dich an.','Te llamo.'],['Ich rief dich an.','Te llamé.'],['Ich habe dich angerufen.','Te he llamado.'],['Ich würde dich anrufen.','Te llamaría.']]};
function tenseExample(it,t){const e=TENSE_EXAMPLES[it.inf]?.[TENSES.indexOf(t)];return e?`<div class="tense-example"><button data-a="sx" data-t="${esc(e[0])}" lang="de">${esc(e[0])} 🔊</button><p class="m">${esc(e[1])}</p></div>`:''}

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
      const r=q.a==b.dataset.j;record('grammar:'+c.id+':'+b.dataset.i,r,{type:'grammar',id:c.id,i:+b.dataset.i,title:q.q,topic:c.title});b.classList.add(r?'good':'bad');
      if(!r)g.children[q.a+1].classList.add('good');
      cd.dataset.sc=(+cd.dataset.sc||0)+(r?1:0);break}
    case 'ok':{
      const id=cd.dataset.id,c=CARDS.find(x=>x.id==id);
      if(!S.done[id]){S.done[id]=1;S.xp+=c.g?5+5*(+cd.dataset.sc||0):10;bump();const t=gn();t.n++;save();gUpd();if(t.n==S.goal)toast('¡Meta del día cumplida! 🎉')}
      stopA();
      advance(cd,feed);break}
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
    case 'vo':{if(vst)break;vst=1;const ok=!!OPTS[b.dataset.i].ok,k=b.parentNode.children;trackWord(cw,ok);grade(cw,ok);k[b.dataset.i].classList.add(ok?'good':'bad');OPTS.forEach((o,j)=>{if(o.ok)k[j].classList.add('good')});$('#res').innerHTML='<button data-a="nx">Siguiente</button>';speak(cw.w);break}
    case 'sp':speak(VM=='dc'?cw.w:cw.s);break;
    case 'nx':vocab();break;
    case 'vm':S.vm=b.dataset.k;save();vocab();break;
    case 'pr':PRAC=true;vocab();break;
    case 'la':{const k=cd.dataset.k,it=gl(k).find(x=>x[LK[k]]==cd.dataset.key);speak([k=='v'?it.inf:it.sg,...it.ex.map(e=>e[0])].join('. '));break}
    case 'sx':speak(b.dataset.t);break;
    case 'lok':{const k=cd.dataset.k;if(S[LD[k]][cd.dataset.key])break;S[LD[k]][cd.dataset.key]=1;S.sr[k+':'+cd.dataset.key]={b:1,due:Date.now()+DAY};S.xp+=5;bump();save();stopA();advance(cd,()=>list(k));subbar(k);break}
    case 'lm':LM[b.dataset.k]=b.dataset.m;LP[b.dataset.k]=false;list(b.dataset.k);break;
    case 'lpr':LP[b.dataset.k]=true;list(b.dataset.k);break;
    case 'lsee':{const k=b.dataset.k,A=gl(k),it=A.find(x=>x[LK[k]]==b.dataset.key);$('#v-'+(k=='v'?'verbs':'nouns')).innerHTML=lcard(k,it,Object.keys(S[LD[k]]).length,A.length,1);break}
    case 'lback':list(b.dataset.k);break;
    case 'tense':{const el=b.closest('.conj');const it=VERBS.find(v=>v.inf===el.dataset.inf);if(it){const box=el.parentNode;el.outerHTML=conjugation(it,b.dataset.t);const replacement=Array.from(box.querySelectorAll('[data-a=tense]')).find(x=>x.dataset.t===b.dataset.t&&x.getAttribute('aria-pressed')==='true');replacement?.focus({preventScroll:true})}break;}
    case 'go-search':go('search');break;
    case 'go-practice':go('practice');break;
    case 'search-open':openSearch(b.dataset.k,+b.dataset.i);break;
    case 'search-back':searchView();break;
    case 'practice-mode':PM=b.dataset.m;practice();break;
    case 'pick':pickWord(+b.dataset.i);break;
    case 'unpick':unpickWord(+b.dataset.i);break;
    case 'p-check':checkSentence(false);break;
    case 'p-reveal':checkSentence(true);break;
    case 'p-next':newSentence();break;
    case 'p-reset':if(!PS.finished){PS.selected=[];renderSentence()}break;
    case 'listen-play':speak(DIALOGUES[DI].lines.join(' '));break;
    case 'listen-answer':listenAnswer(+b.dataset.i);break;
    case 'listen-show':listenReveal();break;
    case 'listen-next':DI=(DI+1)%DIALOGUES.length;LA=null;LSHOW=false;renderListen();break;
    case 'error-retry':retryError(b.dataset.key);break;
    case 'error-delete':delete S.errors[b.dataset.key];save();practice();break;
    case 'lun':{const k=b.dataset.k;delete S[LD[k]][b.dataset.key];delete S.sr[k+':'+b.dataset.key];save();list(k);break}
    case 'lck':{const v=$('#lans').value;if(lst||!v.trim())break;lfin(b.dataset.k,lforms().includes(answerNorm(v)));break}
    case 'lart':if(!lst)lfin('n',LR.sg.split(' ')[0]==b.dataset.g);break;
    case 'lrv':if(!lst)lfin(b.dataset.k,false);break;
    case 'lhn':{const a=LT==='case'?nounForms(LR)[LCASE][0]:LT==='conj'?formsFor(LR,'Präsens')[LINDEX]:LT=='es'?strip(LR.sg):LT=='inf'?LR.inf:lpart(LR);lh=Math.min(a.length,lh+1);$('#lhint').textContent=a.slice(0,lh)+(lh<a.length?' '+'_ '.repeat(a.length-lh):'');break}
    case 'lnx':list(b.dataset.k);break;
    case 'lrs':S[LD[b.dataset.k]]={};save();list(b.dataset.k);break;
    case 'dk':S.dk=!S.dk;save();$('#deck').hidden=!S.dk;b.textContent=S.dk?'Ocultar mazo':'Mostrar mazo';break;
    case 'dw':{const w=S.words[+b.dataset.i];if(w)delete S.errors['word:'+w.c+':'+w.s];S.words.splice(+b.dataset.i,1);save();vocab();break;}
    case 'ex':{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='kurz-deutsch-progreso.json';a.click();break}
    case 'im':$('#imp').click();break;
  }
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='practice-level'){PL=t.value;newSentence();return}
  if(t.id==='search-filter'){SF=t.value;searchResults();return}
  if(t.dataset.l){S.lv[t.dataset.l]=t.checked?1:0;save()}
  if(t.id=='imp'&&t.files[0]){
    const r=new FileReader();
    r.onload=()=>{try{Object.assign(S,JSON.parse(r.result));save();prog();alert('Progreso importado')}catch(x){alert('Archivo no válido')}};
    r.readAsText(t.files[0]);
  }
});
document.addEventListener('input',e=>{if(e.target.id==='search-q'){SQ=e.target.value;searchResults()}});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
feed();

document.addEventListener('keydown',e=>{if(e.key=='Enter'&&(e.target.id=='ans'||e.target.id=='lans')){const b=document.querySelector(e.target.id=='ans'?'[data-a=ck]':'[data-a=lck]');if(b)b.click()}});
