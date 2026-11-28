/* Formato de diccionario por tarjeta (clave = palabra en minúsculas, sin puntuación):
   sustantivo: "n|der Zug|die Züge|tren"
   verbo:      "v|infinitivo|Perfekt|traducción|nota opcional"
   otros:      "categoría|traducción|nota opcional"                                  */
const GL={
 ich:"pron|yo",du:"pron|tú",sie:"pron|ella / ellos",ihr:"pron|su / vosotros",mein:"pron|mi",meinen:"pron|mi",
 und:"conj|y",aber:"conj|pero",auch:"adv|también",nicht:"adv|no",ein:"art|un, una",keine:"art|ningún, ninguna",kein:"art|ningún",
 viele:"adj|muchos",in:"prep|en",mit:"prep|con|+ Dativ",auf:"prep|sobre, en|+ Akk / Dativ",an:"prep|a, en|+ Akk / Dativ",bis:"prep|hasta",
 durch:"prep|a través de|+ Akk",zu:"prep|a, para|zu + Infinitiv",ins:"prep|al (in das)",
 ist:"v|sein|ist gewesen|es, está",bin:"v|sein|ist gewesen|soy, estoy",sind:"v|sein|ist gewesen|son, están",
 habe:"v|haben|hat gehabt|he, tengo (auxiliar)",haben:"v|haben|hat gehabt|tienen, haber",hast:"v|haben|hat gehabt|has, tienes",
 wird:"v|werden|ist geworden|se (pasiva) / será",kann:"v|können|hat gekonnt|puede, puedo",
 weil:"conj|porque|el verbo conjugado va al final",dass:"conj|que|el verbo conjugado va al final",
 wenn:"conj|si, cuando (presente / hábito)|verbo al final",als:"conj|cuando (una vez en el pasado)|verbo al final",
 obwohl:"conj|aunque, a pesar de que|verbo al final",trotzdem:"adv|sin embargo, aun así|conector; el verbo va en 2.ª posición",
 während:"conj|mientras|verbo al final",wie:"conj|cómo|verbo al final",das:"art|el / eso (neutro)",die:"art|la / las",der:"art|el (masc.)",
 heute:"adv|hoy",damals:"adv|en aquella época",so:"adv|tan, así",viel:"adj|mucho"
};
const CARDS=[
{id:'r1',lv:1,title:'Dormir con el móvil',t:[
"Gestern habe ich bis zwei Uhr nachts auf mein Handy geschaut, weil ich nicht schlafen konnte.",
"Heute bin ich müde und kann mich nicht konzentrieren.",
"Forscher sagen, dass blaues Licht das Gehirn wach hält."],
d:{gestern:"adv|ayer",nachts:"adv|de noche",uhr:"n|die Uhr|die Uhren|hora / reloj",handy:"n|das Handy|die Handys|móvil",geschaut:"v|schauen|hat geschaut|mirado (Partizip II)|auf + Akk",schlafen:"v|schlafen|hat geschlafen|dormir",konnte:"v|können|hat gekonnt|pude (Präteritum)",müde:"adj|cansado",konzentrieren:"v|sich konzentrieren|hat sich konzentriert|concentrarse|reflexivo",forscher:"n|der Forscher|die Forscher|investigadores",sagen:"v|sagen|hat gesagt|decir",blaues:"adj|azul",licht:"n|das Licht|die Lichter|luz",gehirn:"n|das Gehirn|die Gehirne|cerebro",wach:"adj|despierto",hält:"v|halten|hat gehalten|mantiene"}},
{id:'r2',lv:1,title:'¿Por qué esperan en el semáforo?',t:[
"In Deutschland wartet man an der roten Ampel, auch wenn keine Autos kommen.",
"Viele Touristen finden das komisch.",
"Aber Kinder lernen früh, dass Regeln wichtig sind, weil Erwachsene ein Vorbild sein wollen."],
d:{wartet:"v|warten|hat gewartet|espera|auf + Akk",roten:"adj|rojo",ampel:"n|die Ampel|die Ampeln|semáforo",autos:"n|das Auto|die Autos|coches",kommen:"v|kommen|ist gekommen|venir, pasar",touristen:"n|der Tourist|die Touristen|turistas",finden:"v|finden|hat gefunden|encontrar, opinar",komisch:"adj|raro, extraño",kinder:"n|das Kind|die Kinder|niños",lernen:"v|lernen|hat gelernt|aprender",früh:"adv|desde pronto",regeln:"n|die Regel|die Regeln|reglas",wichtig:"adj|importante",erwachsene:"n|der Erwachsene|die Erwachsenen|adultos",vorbild:"n|das Vorbild|die Vorbilder|modelo a seguir",wollen:"v|wollen|hat gewollt|querer"}},
{id:'g1',g:1,lv:1,title:'wenn vs. als',rule:"<b>als</b> → un evento único en el pasado.<br><b>wenn</b> → presente, futuro o hábito (cada vez que).<br>Als ich zehn war… · Wenn ich müde bin…",q:[
{q:"___ ich Kind war, wohnte ich in Köln.",o:["Wenn","Als"],a:1},
{q:"Jedes Mal, ___ es regnet, bleibe ich zu Hause.",o:["wenn","als"],a:0},
{q:"Gestern, ___ ich ankam, war niemand da.",o:["wenn","als"],a:1}]},
{id:'r3',lv:1,title:'Los domingos con la abuela',t:[
"Als Kind musste ich jeden Sonntag meine Großmutter besuchen.",
"Ich wollte lieber mit Freunden spielen, aber ich durfte nicht.",
"Heute bin ich froh, dass ich damals so viel Zeit mit ihr verbracht habe."],
d:{kind:"n|das Kind|die Kinder|niño",musste:"v|müssen|hat gemusst|tuve que (Präteritum)",sonntag:"n|der Sonntag|die Sonntage|domingo",großmutter:"n|die Großmutter|die Großmütter|abuela",besuchen:"v|besuchen|hat besucht|visitar",wollte:"v|wollen|hat gewollt|quería (Präteritum)",lieber:"adv|preferiblemente",freunden:"n|der Freund|die Freunde|amigos",spielen:"v|spielen|hat gespielt|jugar",durfte:"v|dürfen|hat gedurft|podía, tenía permiso (Präteritum)",froh:"adj|contento",zeit:"n|die Zeit|die Zeiten|tiempo",verbracht:"v|verbringen|hat verbracht|pasado (Partizip II)|inseparable"}},
{id:'r4',lv:2,title:'Si tuviera más tiempo…',t:[
"Wenn ich mehr Zeit hätte, würde ich einen Monat lang durch Portugal reisen.",
"Obwohl ich wenig Geld habe, könnte ich in kleinen Hostels übernachten.",
"Trotzdem fehlt mir der Mut, meinen Job zu kündigen."],
d:{hätte:"v|haben|hat gehabt|tuviera (Konjunktiv II)|irreal",würde:"v|werden|ist geworden|haría (würde + Infinitiv = Konjunktiv II)",mehr:"adv|más",monat:"n|der Monat|die Monate|mes",portugal:"nombre propio|Portugal",reisen:"v|reisen|ist gereist|viajar",wenig:"adj|poco",geld:"n|das Geld|die Gelder|dinero",könnte:"v|können|hat gekonnt|podría (Konjunktiv II)",kleinen:"adj|pequeños",hostels:"n|das Hostel|die Hostels|albergues",übernachten:"v|übernachten|hat übernachtet|pasar la noche",fehlt:"v|fehlen|hat gefehlt|falta|+ Dativ: mir fehlt der Mut",mut:"n|der Mut|—|valor",job:"n|der Job|die Jobs|trabajo",kündigen:"v|kündigen|hat gekündigt|renunciar a"}},
{id:'r5',lv:2,title:'El pulpo, subestimado',t:[
"Oktopusse haben drei Herzen, und ihr Blut ist blau.",
"Lange wurde ihre Intelligenz unterschätzt.",
"Heute wird in Laboren erforscht, wie sie Probleme lösen, während sie scheinbar spielen."],
d:{oktopusse:"n|der Oktopus|die Oktopusse|pulpos",drei:"num|tres",herzen:"n|das Herz|die Herzen|corazones",blut:"n|das Blut|—|sangre",blau:"adj|azul",lange:"adv|durante mucho tiempo",wurde:"v|werden|ist geworden|fue (auxiliar de pasiva, Präteritum)",intelligenz:"n|die Intelligenz|—|inteligencia",unterschätzt:"v|unterschätzen|hat unterschätzt|subestimada (Passiv: wurde … unterschätzt)|inseparable",laboren:"n|das Labor|die Labore|laboratorios",erforscht:"v|erforschen|hat erforscht|investigado (Passiv: wird erforscht)",probleme:"n|das Problem|die Probleme|problemas",lösen:"v|lösen|hat gelöst|resolver",scheinbar:"adv|aparentemente",spielen:"v|spielen|hat gespielt|jugar"}},
{id:'g2',g:1,lv:2,title:'Verbos con preposición fija',rule:"Cada verbo exige su preposición y su caso.<br>warten <b>auf</b> + Akk · denken <b>an</b> + Akk<br>sich freuen <b>auf</b> (futuro) / <b>über</b> (presente) + Akk<br>Angst haben <b>vor</b> + Dativ",q:[
{q:"Ich warte ___ den Bus.",o:["auf","für","an"],a:0},
{q:"Ich denke oft ___ dich.",o:["über","an","auf"],a:1},
{q:"Sie hat Angst ___ Hunden.",o:["für","vor","auf"],a:1}]},
{id:'r6',lv:3,title:'Plan de cine, versión calle',t:[
"– Hast du eigentlich Lust, mal ins Kino zu gehen?",
"– Na klar, aber ich bin halt total pleite.",
"– Komm schon, ich lade dich ein! Das ist doch kein Problem."],
d:{eigentlich:"partícula|en realidad, por cierto|suaviza la pregunta",lust:"n|die Lust|—|ganas (Lust haben zu…)",mal:"partícula|alguna vez, un rato|suaviza la propuesta",kino:"n|das Kino|die Kinos|cine",gehen:"v|gehen|ist gegangen|ir",na:"interjección|bueno, vamos|na klar = ¡claro!",klar:"adj|claro",halt:"partícula|pues, es que|resignación: «es lo que hay»",total:"adv|totalmente",pleite:"adj|sin blanca (coloquial)",komm:"v|kommen|ist gekommen|ven",schon:"partícula|¡anda!, ¡vamos!|komm schon = ¡venga ya!",lade:"v|einladen|hat eingeladen|invito|separable: ein|laden",ein:"prefijo separable|parte de «einladen»: ich lade … ein",doch:"partícula|¡pero si…!|refuerza lo obvio",problem:"n|das Problem|die Probleme|problema"}}
];
const MAP=[{lv:1,t:'Nebensätze con weil / dass',ids:['r1']},{lv:1,t:'Präteritum de modales',ids:['r3']},{lv:1,t:'wenn vs. als',ids:['g1']},{lv:2,t:'Verbos con preposición fija',ids:['g2']},{lv:2,t:'Konjunktiv II',ids:['r4']},{lv:2,t:'Passiv',ids:['r5']},{lv:3,t:'Modalpartikeln (doch, mal, halt…)',ids:['r6']}];
