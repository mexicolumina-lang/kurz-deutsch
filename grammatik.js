/* Flexión: las formas de presente originales se conservan; el pasado se basa en raíces revisadas. */
const PAST = Object.fromEntries(`sein:war haben:hatte werden:wurde können:konnte müssen:musste wollen:wollte dürfen:durfte machen:machte gehen:ging kommen:kam sagen:sagte sehen:sah geben:gab nehmen:nahm wissen:wusste finden:fand denken:dachte essen:aß trinken:trank schlafen:schlief arbeiten:arbeitete lernen:lernte spielen:spielte fahren:fuhr kaufen:kaufte brauchen:brauchte bleiben:blieb wohnen:wohnte sprechen:sprach fragen:fragte helfen:half lesen:las schreiben:schrieb kochen:kochte warten:wartete treffen:traf mögen:mochte anrufen:rief/an aufstehen:stand/auf anfangen:fing/an verstehen:verstand bekommen:bekam bringen:brachte suchen:suchte zeigen:zeigte öffnen:öffnete bezahlen:bezahlte vergessen:vergaß hören:hörte`.split(' ').map(s=>s.split(':')));
const MODAL_K2={sein:'wäre',haben:'hätte',werden:'würde',können:'könnte',müssen:'müsste',wollen:'wollte',dürfen:'dürfte',mögen:'möchte',sollen:'sollte',wissen:'wüsste'};
const K2_STRONG={gehen:'ginge',kommen:'käme',geben:'gäbe',finden:'fände',bleiben:'bliebe',lassen:'ließe',wissen:'wüsste'};
const REF=['mich','dich','sich','uns','euch','sich'];
const PRON=['ich','du','er / sie / es','wir','ihr','sie','Sie'], PI=[0,1,2,3,4,5,5];
const TENSES=['Präsens','Präteritum','Perfekt','Konjunktiv II'];
const weakPast=s=>[s,s+'st',s,s+'n',s+'t',s+'n'];
function pastForms(s){const [root,sep]=s.split('/');const f=root.endsWith('te')&& !['hielt','riet','trat'].includes(root)?weakPast(root):[root,root+(/[dtsßz]$/.test(root)?'est':'st'),root,root+'en',root+(/[dt]$/.test(root)?'et':'t'),root+'en'];return f.map(x=>x+(sep?' '+sep:''))}
function formsFor(it,tense){const inf=it.inf, reflex=inf.startsWith('sich '), bare=inf.replace(/^sich /,'');let f;
 if(tense==='Präsens')f=PRESENT[inf];
 else if(tense==='Präteritum')f=pastForms(PAST[inf]);
 else if(tense==='Perfekt'){const [aux,...p]=it.pf.split(' ');const part=p.filter(x=>x!=='sich').join(' ');return PRESENT[aux==='ist'?'sein':'haben'].map((a,i)=>a+(reflex?' '+REF[i]:'')+' '+part)}
 else if(MODAL_K2[inf]||K2_STRONG[inf])f=weakPast(MODAL_K2[inf]||K2_STRONG[inf]);
 else return weakPast('würde').map((x,i)=>x+(reflex?' '+REF[i]:'')+' '+bare);
 return reflex?f.map((x,i)=>{const [v,...rest]=x.split(' ');return [v,REF[i],...rest].join(' ')}):f;
}
// La forma de genitivo se registra explícitamente para cada masculino/neutro.
const GEN = Object.fromEntries(`Stuhl:Stuhls Tisch:Tisches Haus:Hauses Zimmer:Zimmers Fenster:Fensters Tag:Tages Freund:Freundes Kind:Kindes Mann:Mannes Auto:Autos Zug:Zuges Bus:Busses Geld:Geldes Essen:Essens Wasser:Wassers Brot:Brotes Kaffee:Kaffees Handy:Handys Schlüssel:Schlüssels Buch:Buches Termin:Termins Wetter:Wetters`.split(' ').map(s=>s.split(':')));
const WEAK_NOUN=new Set();
function nounForms(it){const [art,...parts]=it.sg.split(' '),n=parts.join(' '),pl=it.pl==='—'?null:it.pl.slice(4),weak=WEAK_NOUN.has(n),oblique=weak?GEN[n]:n;
 const sg={der:['der '+n,'den '+oblique,'dem '+oblique,'des '+GEN[n]],die:['die '+n,'die '+n,'der '+n,'der '+n],das:['das '+n,'das '+n,'dem '+n,'des '+GEN[n]]}[art];
 const plural=pl?['die '+pl,'die '+pl,'den '+pl+(/[ns]$/.test(pl)?'':'n'),'der '+pl]:Array(4).fill('—');return sg.map((s,i)=>[s,plural[i]]);
}
// Infinitivo | español | Perfekt | Präteritum (barra = prefijo separable) | presente (6 formas) | ejemplos.
function moreV(rows){rows.trim().split('\n').forEach(row=>{const [inf,es,pf,pt,pr,...ex]=row.split('|');addV([[inf,es,pf,...ex].join('|')]);PAST[inf]=pt;PRESENT[inf]=pr.split(',')})}
moreV(`
sollen|deber|hat gesollt|sollte|soll,sollst,soll,sollen,sollt,sollen|Du sollst mehr Wasser trinken.=Debes beber más agua.|Was soll ich tun?=¿Qué debo hacer?
laufen|correr, caminar|ist gelaufen|lief|laufe,läufst,läuft,laufen,lauft,laufen|Ich laufe jeden Morgen im Park.=Corro cada mañana en el parque.|Der Hund läuft schnell.=El perro corre rápido.
fliegen|volar|ist geflogen|flog|fliege,fliegst,fliegt,fliegen,fliegt,fliegen|Wir fliegen morgen nach Wien.=Mañana volamos a Viena.|Sie ist nach Spanien geflogen.=Ella ha volado a España.
fallen|caer|ist gefallen|fiel|falle,fällst,fällt,fallen,fallt,fallen|Die Blätter fallen im Herbst.=Las hojas caen en otoño.|Das Glas ist auf den Boden gefallen.=El vaso se ha caído al suelo.
halten|sostener, parar|hat gehalten|hielt|halte,hältst,hält,halten,haltet,halten|Der Bus hält hier.=El autobús para aquí.|Halt bitte meine Tasche.=Sujeta mi bolso, por favor.
lassen|dejar, permitir|hat gelassen|ließ|lasse,lässt,lässt,lassen,lasst,lassen|Lass die Tür offen.=Deja la puerta abierta.|Ich lasse dich in Ruhe.=Te dejo en paz.
heißen|llamarse, significar|hat geheißen|hieß|heiße,heißt,heißt,heißen,heißt,heißen|Wie heißt du?=¿Cómo te llamas?|Was heißt dieses Wort?=¿Qué significa esta palabra?
stehen|estar de pie|hat gestanden|stand|stehe,stehst,steht,stehen,steht,stehen|Ich stehe an der Haltestelle.=Estoy de pie en la parada.|Die Flasche steht auf dem Tisch.=La botella está sobre la mesa.
sitzen|estar sentado|hat gesessen|saß|sitze,sitzt,sitzt,sitzen,sitzt,sitzen|Wir sitzen im Garten.=Estamos sentados en el jardín.|Wo sitzt du?=¿Dónde estás sentado?
liegen|estar tumbado, encontrarse|hat gelegen|lag|liege,liegst,liegt,liegen,liegt,liegen|Das Buch liegt auf dem Tisch.=El libro está sobre la mesa.|Ich liege im Bett.=Estoy tumbado en la cama.
tragen|llevar, vestir|hat getragen|trug|trage,trägst,trägt,tragen,tragt,tragen|Er trägt eine blaue Jacke.=Él lleva una chaqueta azul.|Kannst du die Tasche tragen?=¿Puedes llevar la bolsa?
waschen|lavar|hat gewaschen|wusch|wasche,wäschst,wäscht,waschen,wascht,waschen|Ich wasche meine Hände.=Me lavo las manos.|Sie wäscht das Auto.=Ella lava el coche.
ziehen|tirar de, trasladar|hat gezogen|zog|ziehe,ziehst,zieht,ziehen,zieht,ziehen|Er zieht den Wagen.=Él tira del carro.|Zieh nicht so fest!=¡No tires tan fuerte!
umziehen|mudarse|ist umgezogen|zog/um|ziehe um,ziehst um,zieht um,ziehen um,zieht um,ziehen um|Wir ziehen nächsten Monat um.=Nos mudamos el mes que viene.|Sie ist nach Köln umgezogen.=Ella se ha mudado a Colonia.
ankommen|llegar|ist angekommen|kam/an|komme an,kommst an,kommt an,kommen an,kommt an,kommen an|Der Zug kommt um acht an.=El tren llega a las ocho.|Wann bist du angekommen?=¿Cuándo llegaste?
abfahren|salir (transporte)|ist abgefahren|fuhr/ab|fahre ab,fährst ab,fährt ab,fahren ab,fahrt ab,fahren ab|Der Bus fährt gleich ab.=El autobús sale enseguida.|Wann fährt der Zug ab?=¿Cuándo sale el tren?
einsteigen|subir a un vehículo|ist eingestiegen|stieg/ein|steige ein,steigst ein,steigt ein,steigen ein,steigt ein,steigen ein|Wir steigen vorne ein.=Subimos por delante.|Bitte steigen Sie ein.=Por favor, suba.
aussteigen|bajarse de un vehículo|ist ausgestiegen|stieg/aus|steige aus,steigst aus,steigt aus,steigen aus,steigt aus,steigen aus|Ich steige hier aus.=Me bajo aquí.|Wo müssen wir aussteigen?=¿Dónde tenemos que bajarnos?
einkaufen|hacer la compra|hat eingekauft|kaufte/ein|kaufe ein,kaufst ein,kauft ein,kaufen ein,kauft ein,kaufen ein|Ich kaufe samstags ein.=Hago la compra los sábados.|Wir haben schon eingekauft.=Ya hemos hecho la compra.
mitbringen|traer consigo|hat mitgebracht|brachte/mit|bringe mit,bringst mit,bringt mit,bringen mit,bringt mit,bringen mit|Bring bitte Wasser mit.=Trae agua, por favor.|Ich bringe einen Kuchen mit.=Traigo un pastel.
aufhören|dejar de, terminar|hat aufgehört|hörte/auf|höre auf,hörst auf,hört auf,hören auf,hört auf,hören auf|Es hört auf zu regnen.=Deja de llover.|Hör bitte damit auf.=Deja eso, por favor.
aufmachen|abrir|hat aufgemacht|machte/auf|mache auf,machst auf,macht auf,machen auf,macht auf,machen auf|Mach das Fenster auf.=Abre la ventana.|Der Laden macht um neun auf.=La tienda abre a las nueve.
zumachen|cerrar|hat zugemacht|machte/zu|mache zu,machst zu,macht zu,machen zu,macht zu,machen zu|Mach bitte die Tür zu.=Cierra la puerta, por favor.|Ich mache das Fenster zu.=Cierro la ventana.
anmelden|inscribir, registrar|hat angemeldet|meldete/an|melde an,meldest an,meldet an,melden an,meldet an,melden an|Ich melde mein Kind an.=Inscribo a mi hijo.|Sie hat ihren Sohn angemeldet.=Ella ha inscrito a su hijo.
sich anmelden|inscribirse|hat sich angemeldet|meldete/an|melde an,meldest an,meldet an,melden an,meldet an,melden an|Ich melde mich online an.=Me inscribo por internet.|Hast du dich schon angemeldet?=¿Ya te has inscrito?
sich freuen|alegrarse|hat sich gefreut|freute|freue,freust,freut,freuen,freut,freuen|Ich freue mich auf den Urlaub.=Espero las vacaciones con ilusión.|Wir freuen uns über die Nachricht.=Nos alegramos por la noticia.
sich erinnern|acordarse|hat sich erinnert|erinnerte|erinnere,erinnerst,erinnert,erinnern,erinnert,erinnern|Ich erinnere mich an dich.=Me acuerdo de ti.|Er erinnert sich an den Tag.=Él recuerda aquel día.
sich interessieren|interesarse|hat sich interessiert|interessierte|interessiere,interessierst,interessiert,interessieren,interessiert,interessieren|Ich interessiere mich für Musik.=Me interesa la música.|Interessierst du dich für Politik?=¿Te interesa la política?
sich entschuldigen|disculparse|hat sich entschuldigt|entschuldigte|entschuldige,entschuldigst,entschuldigt,entschuldigen,entschuldigt,entschuldigen|Ich entschuldige mich für die Verspätung.=Me disculpo por el retraso.|Er hat sich entschuldigt.=Él se ha disculpado.
sich fühlen|sentirse|hat sich gefühlt|fühlte|fühle,fühlst,fühlt,fühlen,fühlt,fühlen|Ich fühle mich besser.=Me siento mejor.|Wie fühlst du dich heute?=¿Cómo te sientes hoy?
sich beeilen|darse prisa|hat sich beeilt|beeilte|beeile,beeilst,beeilt,beeilen,beeilt,beeilen|Wir müssen uns beeilen.=Tenemos que darnos prisa.|Beeil dich bitte!=¡Date prisa, por favor!
besuchen|visitar|hat besucht|besuchte|besuche,besuchst,besucht,besuchen,besucht,besuchen|Ich besuche meine Eltern.=Visito a mis padres.|Wir haben das Museum besucht.=Hemos visitado el museo.
erklären|explicar|hat erklärt|erklärte|erkläre,erklärst,erklärt,erklären,erklärt,erklären|Kannst du mir das erklären?=¿Puedes explicármelo?|Sie erklärt die Regel.=Ella explica la regla.
erzählen|contar, narrar|hat erzählt|erzählte|erzähle,erzählst,erzählt,erzählen,erzählt,erzählen|Er erzählt eine Geschichte.=Él cuenta una historia.|Erzähl mir davon.=Cuéntame sobre eso.
antworten|responder|hat geantwortet|antwortete|antworte,antwortest,antwortet,antworten,antwortet,antworten|Bitte antworte mir.=Por favor, respóndeme.|Sie antwortet auf die Frage.=Ella responde a la pregunta.
entscheiden|decidir|hat entschieden|entschied|entscheide,entscheidest,entscheidet,entscheiden,entscheidet,entscheiden|Das entscheidest du.=Eso lo decides tú.|Wir haben das gemeinsam entschieden.=Lo hemos decidido juntos.
empfehlen|recomendar|hat empfohlen|empfahl|empfehle,empfiehlst,empfiehlt,empfehlen,empfehlt,empfehlen|Ich empfehle dieses Buch.=Recomiendo este libro.|Was empfiehlst du mir?=¿Qué me recomiendas?
versuchen|intentar|hat versucht|versuchte|versuche,versuchst,versucht,versuchen,versucht,versuchen|Ich versuche, Deutsch zu sprechen.=Intento hablar alemán.|Versuch es noch einmal.=Inténtalo otra vez.
planen|planificar|hat geplant|plante|plane,planst,plant,planen,plant,planen|Wir planen eine Reise.=Planeamos un viaje.|Was planst du für morgen?=¿Qué planeas para mañana?
bestellen|pedir, encargar|hat bestellt|bestellte|bestelle,bestellst,bestellt,bestellen,bestellt,bestellen|Ich bestelle eine Suppe.=Pido una sopa.|Haben Sie schon bestellt?=¿Ya ha pedido?
reservieren|reservar|hat reserviert|reservierte|reserviere,reservierst,reserviert,reservieren,reserviert,reservieren|Ich reserviere einen Tisch.=Reservo una mesa.|Wir haben ein Zimmer reserviert.=Hemos reservado una habitación.
reisen|viajar|ist gereist|reiste|reise,reist,reist,reisen,reist,reisen|Ich reise gern mit dem Zug.=Me gusta viajar en tren.|Wir sind nach Italien gereist.=Hemos viajado a Italia.
fehlen|faltar|hat gefehlt|fehlte|fehle,fehlst,fehlt,fehlen,fehlt,fehlen|Du fehlst mir.=Te echo de menos.|Hier fehlt ein Stuhl.=Aquí falta una silla.
passieren|suceder|ist passiert|passierte|passiere,passierst,passiert,passieren,passiert,passieren|Was ist passiert?=¿Qué ha pasado?|So etwas passiert manchmal.=Eso ocurre a veces.
verlieren|perder|hat verloren|verlor|verliere,verlierst,verliert,verlieren,verliert,verlieren|Ich habe meinen Schlüssel verloren.=He perdido mi llave.|Verlier nicht den Mut.=No pierdas el ánimo.
gewinnen|ganar|hat gewonnen|gewann|gewinne,gewinnst,gewinnt,gewinnen,gewinnt,gewinnen|Unsere Mannschaft gewinnt oft.=Nuestro equipo gana a menudo.|Wer hat gewonnen?=¿Quién ha ganado?
bezweifeln|dudar de|hat bezweifelt|bezweifelte|bezweifle,bezweifelst,bezweifelt,bezweifeln,bezweifelt,bezweifeln|Ich bezweifle das.=Lo dudo.|Sie bezweifelt seine Aussage.=Ella duda de su declaración.
vergleichen|comparar|hat verglichen|verglich|vergleiche,vergleichst,vergleicht,vergleichen,vergleicht,vergleichen|Wir vergleichen die Preise.=Comparamos los precios.|Vergleiche bitte beide Angebote.=Compara ambas ofertas, por favor.
benutzen|utilizar|hat benutzt|benutzte|benutze,benutzt,benutzt,benutzen,benutzt,benutzen|Darf ich dein Handy benutzen?=¿Puedo usar tu móvil?|Ich benutze diese App jeden Tag.=Uso esta aplicación cada día.
ändern|cambiar, modificar|hat geändert|änderte|ändere,änderst,ändert,ändern,ändert,ändern|Ich ändere meine Meinung.=Cambio de opinión.|Wir müssen den Plan ändern.=Tenemos que cambiar el plan.
verbessern|mejorar|hat verbessert|verbesserte|verbessere,verbesserst,verbessert,verbessern,verbessert,verbessern|Ich möchte mein Deutsch verbessern.=Quiero mejorar mi alemán.|Die Lage hat sich verbessert.=La situación ha mejorado.
`);
// Singular | plural | español | genitivo (sin artículo; * = declinación débil) | ejemplos.
function moreN(rows){rows.trim().split('\n').forEach(row=>{const [sg,pl,es,g,...ex]=row.split('|');addN([[sg,pl,es,...ex].join('|')]);const n=sg.slice(4);if(g.startsWith('*'))WEAK_NOUN.add(n);if(g!=='—')GEN[n]=g.replace(/^\*/,'')})}
moreN(`
der Hund|die Hunde|perro|Hundes|Der Hund schläft.=El perro duerme.|Ich gehe mit dem Hund spazieren.=Salgo a pasear con el perro.
die Katze|die Katzen|gato, gata|—|Die Katze sitzt am Fenster.=La gata está sentada junto a la ventana.|Ich füttere die Katze.=Le doy de comer a la gata.
der Apfel|die Äpfel|manzana|Apfels|Ich esse einen Apfel.=Me como una manzana.|Die Äpfel sind frisch.=Las manzanas están frescas.
die Banane|die Bananen|plátano|—|Die Banane ist reif.=El plátano está maduro.|Ich kaufe zwei Bananen.=Compro dos plátanos.
die Milch|—|leche|—|Die Milch steht im Kühlschrank.=La leche está en la nevera.|Ich trinke Milch.=Bebo leche.
der Tee|die Tees|té|Tees|Möchtest du einen Tee?=¿Quieres un té?|Der Tee ist heiß.=El té está caliente.
der Saft|die Säfte|zumo|Saftes|Ich trinke einen Saft.=Bebo un zumo.|Der Saft schmeckt gut.=El zumo está rico.
das Gemüse|—|verdura|Gemüses|Wir kaufen frisches Gemüse.=Compramos verdura fresca.|Das Gemüse ist im Kühlschrank.=La verdura está en la nevera.
das Obst|—|fruta|Obstes|Ich esse viel Obst.=Como mucha fruta.|Das Obst ist frisch.=La fruta está fresca.
das Fleisch|—|carne|Fleisches|Ich esse kein Fleisch.=No como carne.|Das Fleisch ist im Ofen.=La carne está en el horno.
der Fisch|die Fische|pez, pescado|Fisches|Der Fisch schwimmt im Wasser.=El pez nada en el agua.|Wir essen heute Fisch.=Hoy comemos pescado.
das Ei|die Eier|huevo|Eies|Ich koche ein Ei.=Cuezo un huevo.|Die Eier sind im Kühlschrank.=Los huevos están en la nevera.
die Kartoffel|die Kartoffeln|patata|—|Wir kochen Kartoffeln.=Cocemos patatas.|Die Kartoffel ist noch roh.=La patata aún está cruda.
die Tomate|die Tomaten|tomate|—|Ich schneide eine Tomate.=Corto un tomate.|Die Tomaten sind rot.=Los tomates son rojos.
der Käse|die Käse|queso|Käses|Ich esse Brot mit Käse.=Como pan con queso.|Der Käse schmeckt gut.=El queso está rico.
die Suppe|die Suppen|sopa|—|Die Suppe ist heiß.=La sopa está caliente.|Ich bestelle eine Suppe.=Pido una sopa.
der Laden|die Läden|tienda|Ladens|Der Laden ist geschlossen.=La tienda está cerrada.|Ich gehe in den Laden.=Voy a la tienda.
der Supermarkt|die Supermärkte|supermercado|Supermarkts|Der Supermarkt ist in der Nähe.=El supermercado está cerca.|Ich kaufe im Supermarkt ein.=Hago la compra en el supermercado.
der Preis|die Preise|precio|Preises|Der Preis ist fair.=El precio es justo.|Wir vergleichen die Preise.=Comparamos los precios.
die Rechnung|die Rechnungen|factura, cuenta|—|Die Rechnung, bitte.=La cuenta, por favor.|Ich bezahle die Rechnung.=Pago la factura.
die Kasse|die Kassen|caja|—|Ich stehe an der Kasse.=Estoy en la caja.|Die Kasse ist geschlossen.=La caja está cerrada.
die Tasche|die Taschen|bolsa, bolso|—|Meine Tasche ist schwer.=Mi bolso pesa mucho.|Der Schlüssel ist in der Tasche.=La llave está en el bolso.
der Rucksack|die Rucksäcke|mochila|Rucksacks|Mein Rucksack ist voll.=Mi mochila está llena.|Ich packe den Rucksack.=Preparo la mochila.
der Koffer|die Koffer|maleta|Koffers|Ich packe meinen Koffer.=Hago mi maleta.|Der Koffer ist schwer.=La maleta pesa mucho.
die Kleidung|—|ropa|—|Die Kleidung ist sauber.=La ropa está limpia.|Ich brauche warme Kleidung.=Necesito ropa de abrigo.
die Jacke|die Jacken|chaqueta|—|Zieh deine Jacke an.=Ponte la chaqueta.|Die Jacke ist zu klein.=La chaqueta es demasiado pequeña.
der Schuh|die Schuhe|zapato|Schuhs|Der Schuh passt mir.=El zapato me queda bien.|Meine Schuhe sind nass.=Mis zapatos están mojados.
die Hose|die Hosen|pantalón|—|Die Hose ist bequem.=El pantalón es cómodo.|Ich kaufe eine neue Hose.=Compro un pantalón nuevo.
das Hemd|die Hemden|camisa|Hemdes|Das Hemd ist weiß.=La camisa es blanca.|Er trägt ein Hemd.=Él lleva una camisa.
die Uhr|die Uhren|reloj, hora|—|Meine Uhr geht falsch.=Mi reloj no marca bien la hora.|Es ist acht Uhr.=Son las ocho.
die Minute|die Minuten|minuto|—|Warte eine Minute.=Espera un minuto.|Der Zug kommt in fünf Minuten.=El tren llega en cinco minutos.
die Stunde|die Stunden|hora|—|Ich lerne eine Stunde.=Estudio una hora.|Der Kurs dauert zwei Stunden.=El curso dura dos horas.
der Monat|die Monate|mes|Monats|Der Monat ist fast vorbei.=El mes casi ha terminado.|Ich bleibe drei Monate hier.=Me quedo aquí tres meses.
das Jahr|die Jahre|año|Jahres|Das Jahr hat zwölf Monate.=El año tiene doce meses.|Ich wohne seit einem Jahr hier.=Vivo aquí desde hace un año.
der Morgen|die Morgen|mañana (parte del día)|Morgens|Am Morgen trinke ich Kaffee.=Por la mañana bebo café.|Der Morgen ist ruhig.=La mañana es tranquila.
der Abend|die Abende|tarde, noche|Abends|Ich bleibe heute Abend zu Hause.=Esta noche me quedo en casa.|Wir verbringen den Abend zusammen.=Pasamos la tarde juntos.
die Nacht|die Nächte|noche|—|Die Nacht war kalt.=La noche fue fría.|Ich habe die ganze Nacht geschlafen.=He dormido toda la noche.
der Bahnhof|die Bahnhöfe|estación de tren|Bahnhofs|Wo ist der Bahnhof?=¿Dónde está la estación?|Wir treffen uns am Bahnhof.=Quedamos en la estación.
die Haltestelle|die Haltestellen|parada|—|Die Haltestelle ist dort.=La parada está allí.|Ich warte an der Haltestelle.=Espero en la parada.
das Ticket|die Tickets|billete, entrada|Tickets|Ich kaufe ein Ticket.=Compro un billete.|Zeigen Sie bitte Ihr Ticket.=Muestre su billete, por favor.
die Fahrt|die Fahrten|trayecto|—|Die Fahrt dauert eine Stunde.=El trayecto dura una hora.|Gute Fahrt!=¡Buen viaje!
die Reise|die Reisen|viaje|—|Wir planen eine Reise.=Planeamos un viaje.|Die Reise war schön.=El viaje fue bonito.
der Urlaub|die Urlaube|vacaciones|Urlaubs|Ich freue mich auf den Urlaub.=Espero las vacaciones con ilusión.|Wir machen Urlaub am Meer.=Pasamos las vacaciones junto al mar.
der Flughafen|die Flughäfen|aeropuerto|Flughafens|Wir fahren zum Flughafen.=Vamos al aeropuerto.|Der Flughafen ist weit weg.=El aeropuerto está lejos.
das Fahrrad|die Fahrräder|bicicleta|Fahrrads|Ich fahre mit dem Fahrrad.=Voy en bicicleta.|Mein Fahrrad ist kaputt.=Mi bicicleta está rota.
die Schule|die Schulen|escuela|—|Die Kinder gehen zur Schule.=Los niños van a la escuela.|Die Schule beginnt um acht.=La escuela empieza a las ocho.
der Kurs|die Kurse|curso|Kurses|Ich besuche einen Deutschkurs.=Asisto a un curso de alemán.|Der Kurs beginnt morgen.=El curso empieza mañana.
die Prüfung|die Prüfungen|examen|—|Ich lerne für die Prüfung.=Estudio para el examen.|Die Prüfung war schwierig.=El examen fue difícil.
die Aufgabe|die Aufgaben|tarea, ejercicio|—|Die Aufgabe ist einfach.=El ejercicio es sencillo.|Ich löse die Aufgabe.=Resuelvo el ejercicio.
die Antwort|die Antworten|respuesta|—|Ich kenne die Antwort.=Conozco la respuesta.|Danke für deine Antwort.=Gracias por tu respuesta.
das Wort|die Wörter|palabra (unidad léxica)|Wortes|Was bedeutet dieses Wort?=¿Qué significa esta palabra?|Ich lerne neue Wörter.=Aprendo palabras nuevas.
der Satz|die Sätze|frase, oración|Satzes|Lies den Satz laut vor.=Lee la oración en voz alta.|Der Satz ist richtig.=La oración es correcta.
die Sprache|die Sprachen|idioma, lengua|—|Deutsch ist eine Sprache.=El alemán es una lengua.|Ich lerne zwei Sprachen.=Aprendo dos idiomas.
der Fehler|die Fehler|error|Fehlers|Ich habe einen Fehler gemacht.=He cometido un error.|Wir korrigieren die Fehler.=Corregimos los errores.
die Regel|die Regeln|regla|—|Kennst du diese Regel?=¿Conoces esta regla?|Die Regel ist wichtig.=La regla es importante.
der Lehrer|die Lehrer|profesor|Lehrers|Der Lehrer erklärt die Regel.=El profesor explica la regla.|Ich frage den Lehrer.=Pregunto al profesor.
die Lehrerin|die Lehrerinnen|profesora|—|Die Lehrerin hilft mir.=La profesora me ayuda.|Ich spreche mit der Lehrerin.=Hablo con la profesora.
der Student|die Studenten|estudiante universitario|*Studenten|Der Student lernt viel.=El estudiante estudia mucho.|Ich spreche mit dem Studenten.=Hablo con el estudiante.
der Mensch|die Menschen|persona, ser humano|*Menschen|Jeder Mensch ist anders.=Cada persona es diferente.|Ich helfe einem Menschen.=Ayudo a una persona.
der Kollege|die Kollegen|compañero de trabajo|*Kollegen|Mein Kollege ist nett.=Mi compañero es amable.|Ich arbeite mit dem Kollegen.=Trabajo con el compañero.
die Kollegin|die Kolleginnen|compañera de trabajo|—|Meine Kollegin ist im Urlaub.=Mi compañera está de vacaciones.|Ich rufe meine Kollegin an.=Llamo a mi compañera.
der Kunde|die Kunden|cliente|*Kunden|Der Kunde wartet.=El cliente espera.|Ich helfe dem Kunden.=Ayudo al cliente.
der Patient|die Patienten|paciente|*Patienten|Der Patient wartet beim Arzt.=El paciente espera en la consulta.|Die Ärztin untersucht den Patienten.=La médica examina al paciente.
der Arzt|die Ärzte|médico|Arztes|Ich gehe zum Arzt.=Voy al médico.|Der Arzt hilft mir.=El médico me ayuda.
die Ärztin|die Ärztinnen|médica|—|Die Ärztin hat Zeit.=La médica tiene tiempo.|Ich spreche mit der Ärztin.=Hablo con la médica.
die Apotheke|die Apotheken|farmacia|—|Wo ist die nächste Apotheke?=¿Dónde está la farmacia más cercana?|Ich gehe zur Apotheke.=Voy a la farmacia.
das Krankenhaus|die Krankenhäuser|hospital|Krankenhauses|Das Krankenhaus ist groß.=El hospital es grande.|Er arbeitet im Krankenhaus.=Él trabaja en el hospital.
die Gesundheit|—|salud|—|Gesundheit ist wichtig.=La salud es importante.|Ich achte auf meine Gesundheit.=Cuido mi salud.
der Kopf|die Köpfe|cabeza|Kopfes|Mein Kopf tut weh.=Me duele la cabeza.|Er schüttelt den Kopf.=Él niega con la cabeza.
die Hand|die Hände|mano|—|Meine Hand ist kalt.=Mi mano está fría.|Ich wasche meine Hände.=Me lavo las manos.
der Fuß|die Füße|pie|Fußes|Mein Fuß tut weh.=Me duele el pie.|Ich gehe zu Fuß.=Voy a pie.
das Problem|die Probleme|problema|Problems|Wir haben ein Problem.=Tenemos un problema.|Ich löse das Problem.=Resuelvo el problema.
die Lösung|die Lösungen|solución|—|Wir suchen eine Lösung.=Buscamos una solución.|Die Lösung ist einfach.=La solución es sencilla.
die Meinung|die Meinungen|opinión|—|Was ist deine Meinung?=¿Cuál es tu opinión?|Ich habe eine andere Meinung.=Tengo otra opinión.
die Erfahrung|die Erfahrungen|experiencia|—|Sie hat viel Erfahrung.=Ella tiene mucha experiencia.|Das war eine gute Erfahrung.=Fue una buena experiencia.
der Vertrag|die Verträge|contrato|Vertrags|Ich lese den Vertrag.=Leo el contrato.|Wir unterschreiben den Vertrag.=Firmamos el contrato.
die Miete|die Mieten|alquiler, renta|—|Die Miete ist hoch.=El alquiler es caro.|Ich bezahle die Miete.=Pago el alquiler.
die Nachricht|die Nachrichten|mensaje, noticia|—|Ich habe eine Nachricht bekommen.=He recibido un mensaje.|Ich lese die Nachrichten.=Leo las noticias.
das Angebot|die Angebote|oferta|Angebots|Das Angebot ist günstig.=La oferta es económica.|Wir prüfen das Angebot.=Revisamos la oferta.
die Bewerbung|die Bewerbungen|solicitud de empleo|—|Ich schreibe eine Bewerbung.=Escribo una solicitud de empleo.|Sie hat ihre Bewerbung abgeschickt.=Ella ha enviado su solicitud de empleo.
`);
// Ejercicios con una solución canónica; se permite comprobar variantes explícitas.
const PRACTICE = [
['A2','Orden verbal','Estoy cansado porque trabajo mucho.','Ich bin müde, weil ich viel arbeite.','Con weil, el verbo conjugado cierra la subordinada.'],
['A2','Orden verbal','Mañana voy al médico.','Morgen gehe ich zum Arzt.','El verbo conjugado ocupa la segunda posición.'],
['A2','Verbos separables','Me levanto a las siete.','Ich stehe um sieben Uhr auf.','El prefijo separable va al final de la oración principal.'],
['A2','Verbos modales','Hoy tengo que trabajar.','Heute muss ich arbeiten.','El modal se conjuga y el infinitivo queda al final.'],
['A2','Perfekt','Ayer compré pan.','Gestern habe ich Brot gekauft.','El participio se coloca al final de la oración principal.'],
['A2','Dativ / Akkusativ','Pongo el libro sobre la mesa.','Ich lege das Buch auf den Tisch.','Auf + acusativo cuando se expresa un destino.'],
['A2','Dativ / Akkusativ','El libro está sobre la mesa.','Das Buch liegt auf dem Tisch.','Auf + dativo para expresar ubicación.'],
['A2','Dativ','Ayudo a mi hermano.','Ich helfe meinem Bruder.','Helfen rige dativo.'],
['B1','Conectores','Aunque llueve, salimos a pasear.','Obwohl es regnet, gehen wir spazieren.','Obwohl introduce una subordinada; después de ella va el verbo de la principal.'],
['B1','Conectores','Está lloviendo. Aun así, salgo.','Es regnet. Trotzdem gehe ich raus.','Trotzdem ocupa la primera posición y el verbo la segunda.'],
['B1','Reflexivos','Me alegro por la noticia.','Ich freue mich über die Nachricht.','Sich freuen über + acusativo.'],
['B1','Konjunktiv II','Si tuviera tiempo, viajaría más.','Wenn ich Zeit hätte, würde ich mehr reisen.','Hätte y würde expresan una situación hipotética.'],
['B1','Relativos','Este es el hombre al que ayudo.','Das ist der Mann, dem ich helfe.','Dem es dativo masculino porque helfen exige dativo.'],
['B1','Infinitivo con zu','Intento aprender alemán.','Ich versuche, Deutsch zu lernen.','Versuchen admite una construcción de infinitivo con zu.'],
['B1','Infinitivo con zu','Me olvido de cerrar la puerta.','Ich vergesse, die Tür zuzumachen.','Con un verbo separable, zu se inserta entre prefijo y raíz.'],
['B1','Preposiciones','Espero el autobús.','Ich warte auf den Bus.','Warten auf + acusativo.'],
['B1','Preposiciones','Me interesa la política.','Ich interessiere mich für Politik.','Sich interessieren für + acusativo.'],
['B1','Conectores','Cuando era niño, vivía en Colonia.','Als ich ein Kind war, wohnte ich in Köln.','Als introduce aquí una etapa única del pasado.'],
['B2','Conectores','Cuanto más practico, mejor hablo.','Je mehr ich übe, desto besser spreche ich.','Je introduce una subordinada; desto introduce la comparación correlativa.'],
['B2','Conectores','Ahorro dinero para poder viajar.','Ich spare Geld, um reisen zu können.','Um ... zu expresa finalidad con el mismo sujeto.'],
['B2','Genitiv','A pesar de la lluvia, vamos a pasear.','Trotz des Regens gehen wir spazieren.','Trotz suele regir genitivo en el alemán estándar.'],
['B2','Pasiva','El contrato se firma mañana.','Der Vertrag wird morgen unterschrieben.','Pasiva de proceso: werden + participio II.'],
['B2','Conectores','Antes de que salgas, cierra la ventana.','Bevor du gehst, mach das Fenster zu.','Bevor sitúa el verbo conjugado al final de la subordinada.'],
['B2','Conectores','Aprendo mientras escucho música.','Ich lerne, während ich Musik höre.','Während introduce una acción simultánea.'],
['B2','Conectores','Si tienes preguntas, llámame.','Falls du Fragen hast, ruf mich an.','Falls introduce una condición; ruf ... an es un imperativo separable.'],
['B1','Präteritum','Ayer no tenía tiempo.','Gestern hatte ich keine Zeit.','El Präteritum de haben es frecuente en la conversación.'],
['A2','Artículo','Compro una manzana.','Ich kaufe einen Apfel.','El objeto directo masculino lleva einen.'],
['B1','Dativ plural','Hablo con los niños.','Ich spreche mit den Kindern.','Mit rige dativo; el plural Kinder añade -n.'],
['B2','Declinación débil','La médica examina al paciente.','Die Ärztin untersucht den Patienten.','Patient pertenece a la declinación débil.'],
['B1','Konjunktiv II','¿Podría ayudarme, por favor?','Könnten Sie mir bitte helfen?','Könnten Sie es una petición cortés.']
];
const DIALOGUES=[
 {title:'Beim Arzt',level:'A2',lines:['Guten Morgen. Was fehlt Ihnen?','Ich habe seit zwei Tagen Kopfschmerzen.','Haben Sie auch Fieber?','Nein, zum Glück nicht.'],q:'¿Desde cuándo tiene dolor de cabeza?',opts:['Desde hace dos días','Desde ayer','Desde hace una semana'],a:0,es:['Buenos días. ¿Qué le pasa?','Tengo dolor de cabeza desde hace dos días.','¿Tiene también fiebre?','No, por suerte.']},
 {title:'Am Bahnhof',level:'A2',lines:['Entschuldigung, wann fährt der nächste Zug nach Köln?','Um zehn Uhr fünfzehn, von Gleis drei.','Muss ich umsteigen?','Nein, der Zug fährt direkt nach Köln.'],q:'¿Tiene que hacer transbordo?',opts:['Sí, una vez','No','No se menciona'],a:1,es:['Disculpe, ¿cuándo sale el próximo tren a Colonia?','A las diez y cuarto, del andén tres.','¿Tengo que hacer transbordo?','No, el tren va directamente a Colonia.']},
 {title:'Bei der Arbeit',level:'B1',lines:['Könnten wir den Termin auf Donnerstag verschieben?','Donnerstag passt mir leider nicht.','Wie wäre es mit Freitag um neun?','Das passt gut. Ich schicke Ihnen eine Einladung.'],q:'¿Cuándo se reúnen finalmente?',opts:['El jueves','El viernes a las nueve','El viernes a las diez'],a:1,es:['¿Podríamos aplazar la cita al jueves?','El jueves no me viene bien, por desgracia.','¿Qué tal el viernes a las nueve?','Me viene bien. Le envío una invitación.']},
 {title:'Wohnungssuche',level:'B1',lines:['Ist die Wohnung noch frei?','Ja, aber die Miete ist ohne Heizkosten angegeben.','Kann ich die Wohnung besichtigen?','Natürlich. Am Mittwoch hätten wir noch einen Termin frei.'],q:'¿Qué no está incluido en el precio indicado?',opts:['El agua','La calefacción','El alquiler'],a:1,es:['¿Sigue libre el piso?','Sí, pero el alquiler se indica sin gastos de calefacción.','¿Puedo visitar el piso?','Por supuesto. El miércoles aún tendríamos una cita libre.']},
 {title:'Im Restaurant',level:'A2',lines:['Haben Sie schon gewählt?','Ja, ich hätte gern die Suppe und ein Wasser.','Möchten Sie noch etwas?','Nein, danke. Das ist alles.'],q:'¿Qué pide el cliente?',opts:['Sopa y agua','Ensalada y zumo','Solo agua'],a:0,es:['¿Ya ha elegido?','Sí, quisiera la sopa y un agua.','¿Desea algo más?','No, gracias. Eso es todo.']},
 {title:'Beim Amt',level:'B2',lines:['Welche Unterlagen muss ich mitbringen?','Ihren Ausweis und die ausgefüllten Formulare.','Kann ich die Unterlagen auch online einreichen?','Ja, sofern Sie bereits ein Benutzerkonto haben.'],q:'¿Con qué condición puede presentar los documentos en línea?',opts:['Si tiene una cuenta de usuario','Si ya tiene una cita','Si paga en efectivo'],a:0,es:['¿Qué documentos tengo que llevar?','Su documento de identidad y los formularios cumplimentados.','¿Puedo presentar los documentos también por internet?','Sí, siempre que ya tenga una cuenta de usuario.']}
];
const EXTRA_WORDS=`wichtig|importante|Das ist wichtig.|Eso es importante.
schwierig|difícil|Die Prüfung ist schwierig.|El examen es difícil.
einfach|sencillo|Das ist ganz einfach.|Eso es muy sencillo.
zuverlässig|fiable|Sie ist sehr zuverlässig.|Ella es muy fiable.
verfügbar|disponible|Der Termin ist noch verfügbar.|La cita aún está disponible.
notwendig|necesario|Das ist notwendig.|Eso es necesario.
zufrieden|satisfecho|Ich bin mit dem Ergebnis zufrieden.|Estoy satisfecho con el resultado.
ähnlich|parecido|Die beiden Wörter sind ähnlich.|Las dos palabras son parecidas.
anders|diferente|Das ist heute anders.|Hoy es diferente.
wahrscheinlich|probablemente|Er kommt wahrscheinlich morgen.|Probablemente venga mañana.
leider|por desgracia|Ich habe leider keine Zeit.|Por desgracia no tengo tiempo.
vorhin|hace un rato|Ich habe ihn vorhin gesehen.|Lo vi hace un rato.
unterwegs|de camino|Ich bin noch unterwegs.|Todavía estoy de camino.
regelmäßig|regularmente|Ich übe regelmäßig.|Practico regularmente.
allerdings|sin embargo, eso sí|Das ist möglich, allerdings teuer.|Es posible, aunque caro.
außerdem|además|Außerdem brauche ich Milch.|Además necesito leche.
deshalb|por eso|Ich bin krank, deshalb bleibe ich zu Hause.|Estoy enfermo, por eso me quedo en casa.
trotzdem|aun así|Es regnet, trotzdem gehen wir raus.|Llueve, aun así salimos.
obwohl|aunque|Ich gehe raus, obwohl es regnet.|Salgo aunque llueve.
falls|en caso de que|Ruf mich an, falls du Hilfe brauchst.|Llámame si necesitas ayuda.
sobald|en cuanto|Ich rufe dich an, sobald ich da bin.|Te llamo en cuanto llegue.
solange|mientras|Du kannst bleiben, solange du willst.|Puedes quedarte mientras quieras.
bevor|antes de que|Ruf an, bevor du kommst.|Llama antes de venir.
nachdem|después de que|Nachdem ich gegessen hatte, ging ich spazieren.|Después de haber comido, salí a pasear.
indem|mediante, al|Ich lerne, indem ich viel lese.|Aprendo leyendo mucho.
auf jeden Fall|en cualquier caso, sin duda|Ich komme auf jeden Fall.|Iré sin falta.
Bescheid sagen|avisar|Sag mir bitte Bescheid.|Avísame, por favor.
keine Ahnung|ni idea|Ich habe keine Ahnung.|No tengo ni idea.
Es kommt darauf an.|Depende.|Es kommt auf das Wetter an.|Depende del tiempo.
Das macht nichts.|No pasa nada.|Das macht nichts, wir haben Zeit.|No pasa nada, tenemos tiempo.
Wie wäre es mit ...?|¿Qué tal ...?|Wie wäre es mit einem Kaffee?|¿Qué tal un café?
Ich bin einverstanden.|Estoy de acuerdo.|Ich bin damit einverstanden.|Estoy de acuerdo con eso.
Meiner Meinung nach|en mi opinión|Meiner Meinung nach ist das richtig.|En mi opinión, eso es correcto.
im Voraus|de antemano|Vielen Dank im Voraus.|Muchas gracias de antemano.
auf keinen Fall|de ninguna manera|Das mache ich auf keinen Fall.|De ninguna manera hago eso.
auf dem Weg|de camino|Ich bin auf dem Weg zur Arbeit.|Estoy de camino al trabajo.
in der Nähe|cerca|Gibt es hier in der Nähe eine Apotheke?|¿Hay una farmacia cerca de aquí?
Es tut mir leid.|Lo siento.|Es tut mir leid, dass ich zu spät bin.|Siento llegar tarde.
Gute Besserung!|¡Que te mejores!|Ich wünsche dir gute Besserung.|Te deseo una pronta recuperación.
Vielen Dank für Ihre Hilfe.|Muchas gracias por su ayuda.|Vielen Dank für Ihre Hilfe.|Muchas gracias por su ayuda.`.split('\n').map(s=>s.split('|'));
