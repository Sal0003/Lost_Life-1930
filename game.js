"use strict";
/* INDICE MODULI (cerca "//#### MODULO: nome ####" per trovare ogni parte):
 - PERSISTENZA (versionata, con migrazioni)
 - MONDO: dati
 - PNG: personaggi
 - STATO
 - NAVIGAZIONE (griglia + A*)
 - SIMULAZIONE: tempo, bisogni
 - voci e memoria
 - PNG: obiettivi e movimento
 - giocatore
 - ATTIVITÀ A TEMPO
 - TICK PRINCIPALE
 - UI: pannelli
 - DIALOGHI
 - GRAFICA: mappa statica illustrata
 - GRAFICA: persone, auto, frame
 - HUD e input
 - v0.2: pad, minimappa, vita dal vivo, scenografia
 - minimappa e mappa grande
 - vita dal vivo: elemosina e riposo in strada, con passanti veri
 - tram, piccioni, monete, fumetti
 - scenografia aggiuntiva sulla mappa statica
 - AVVIO E CICLO
 - v0.3: città viva
 - cittadini con nome (la folla di Ashport)
 - polizia: pattuglie, allarme, inseguimento, arresto
 - meteo
 - traffico con semafori, svolte, code
 - tram: due linee, fermate, salita, controllore
 - auto parcheggiate, furto e guida
 - v0.3 parte 2: interazioni, dialoghi, loop
 - dialoghi ramificati
 - la folla: conversazioni, indicazioni, elemosina, borseggio
 - interazioni: tram, auto, officina
 - tick e loop
 - v0.3 parte 3: grafica dei mezzi, pioggia, render
 - NAVIGAZIONE: costi strada, strisce pedonali, percorsi pedonali
 - MOVIMENTO: collisioni con i mezzi, pedoni che aspettano il traffico
 - SOCIALITÀ: chiacchiere tra passanti, saluti
 - DIALOGHI: motore di conversazione senza vicoli ciechi
 - INTERNI: stanze con clienti e lavoro dal vivo (bar, panetteria)
 - REALISMO: orari di apertura, inviti, acquisti
 - GRAFICA: automobili anni Trenta, carri, lampioni, strade, targhe orari
 - INTERNI: arredi e merce visibile
 - LAVORO AL BAR: lavare bicchieri o servire, con memoria dei turni
 - INTERFACCIA: mappa dall'interno, versione, sovrapposizioni
 - TRAFFICO: guida fluida con distanze di sicurezza e fermate fuori dagli incroci
 - ELEMOSINA: sul marciapiede, mai sulla carreggiata
 - INTERNI: sedersi, alzarsi, ospiti che entrano con te
 - FISICO: muscoli, resistenza, allenamento e combattimento
 - PALESTRA: Boxing Club, istruttore e malavita
 - RISTORANTE: Da Vincenzo, clientela di rango, lavoro in sala
 - CARBURANTE: serbatoio, benzinaio e lavoro al rifornimento
 - BENZINAIO: stazione di servizio anni Trenta (tettoia, pompe a globo)
 - MISSIONI: incarichi variabili per difficoltà e importanza
*/

const $=id=>document.getElementById(id),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const CFG={ver:1,key:'lostlife2.save',mps:1/3,offCap:480};
function rngf(s){return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}

//#### MODULO: PERSISTENZA (versionata, con migrazioni) ####

const Save={migs:{},
 load(){try{let s=JSON.parse(localStorage.getItem(CFG.key));if(!s)return null;while(s.v<CFG.ver){const m=this.migs[s.v];if(!m)return null;s=m(s)}return s}catch(e){return null}},
 
 wipe(){try{localStorage.removeItem(CFG.key)}catch(e){}}};

//#### MODULO: MONDO: dati ####

const WW=2340,WH=1150,FH=42,CELL=20,QY=190;
const HS=[190,560,920],VS=[270,870,1470,1850],SW=70;
const BLD=[];
function bl(id,n,x,y,w,h,rc,wc,ac,o){BLD.push(Object.assign({id,n,x,y,w,h,rc,wc,ac,it:0,kind:'flat'},o||{}))}
bl('magazzino','MAGAZZINO DEL PORTO',352,272,300,90,'#6f7378','#7a5a44',null,{it:1,kind:'wh',sc:'#2a2f33',dc:'#3a3a3a'});
bl('circolo','CIRCOLO ITALIANO',668,272,190,90,'#7a4a3a','#c9b48a','#2f6a3a',{it:1,sc:'#2f3a2a',dc:'#2f6a3a'});
bl('pensione','PENSIONE MARCONI',352,444,230,60,'#5a5f6a','#a8a090','#1f2f4a',{it:1,sc:'#1c2b44',dc:'#24402e'});
bl('rigattiere','ROBA USATA',598,444,130,60,'#6a4a38','#8a6a4a','#a8362a',{it:1,sc:'#3a2a1c'});
bl('casaA','',744,444,114,60,'#5a4a44','#9a8e7a',null);
bl('bar','BAR · DA NINO',952,272,210,90,'#7a3a2a','#5a2a20','#a8362a',{it:1,sc:'#1a0e0c',dc:'#2a1a12'});
bl('panetteria','PANETTERIA',1178,272,140,90,'#b89a5a','#e0cf9a','#2f6a3a',{it:1,sc:'#2f6a3a',dc:'#2f6a3a'});
bl('ambulatorio','AMBULATORIO',1334,272,124,90,'#c8ccc4','#e8ece4',null,{it:1,sc:'#2f7a5a',dc:'#2f7a5a'});
bl('officina','OFFICINA GRECO',952,444,230,60,'#555a5a','#5a4638',null,{it:1,sc:'#d9a620',dc:'#333a40'});
bl('emporio','EMPORIO LOMBARDI',1198,444,150,60,'#7a6a4a','#b89a62','#d8c070',{it:1,sc:'#4a3a22'});
bl('casaB','',1364,444,94,60,'#5a4a44','#a8a090',null);
bl('giornale','LA VOCE DI ASHPORT',1552,272,230,90,'#4a5a6a','#cdbf96','#1f2f4a',{it:1,sc:'#1f2f4a'});
bl('casaC','',1552,444,230,60,'#6a5a4a','#9a8e7a',null);
bl('casaD','',12,272,246,90,'#5a4a44','#a8946a',null);
bl('casaD2','',12,444,246,60,'#6a5a50','#8e8a7a',null);
bl('chiesa','CHIESA DI SAN GENNARO',352,642,260,90,'#8a8478','#c9c0a8',null,{it:1,kind:'church',sc:'#4a4438',dc:'#4a3320'});
bl('biliardi','SALA BILIARDI',628,642,230,90,'#3a3a3e','#3a2a2a','#222222',{it:1,sc:'#14100c',dc:'#1a1410'});
bl('casaE','',952,642,250,90,'#6a5a4a','#a89e86',null);
bl('casaE2','',1218,642,252,90,'#5a5248','#9a8e7a',null);
bl('casaG','',1552,642,230,90,'#5a4a44','#a8a090',null);
bl('casaH','',12,642,246,90,'#6a5a50','#9a8a6a',null);
bl('pegni','BANCO PEGNI',352,814,150,54,'#5a4a3a','#6a5a3a','#2f2f2f',{it:1,sc:'#2a2218'});
bl('casaF','',518,814,340,54,'#5a5a5e','#a8a090',null);
bl('casaF2','',952,814,250,54,'#6a5a4a','#9a8e7a',null);
bl('casaF3','',1218,814,252,54,'#5a4a44','#a8946a',null);
bl('casaG2','',1552,814,230,54,'#5a5248','#8e8a7a',null);
bl('casaH2','',12,814,246,54,'#6a5a50','#a89e86',null);
bl('stazione','STAZIONE CENTRALE',1000,1005,340,40,'#6a6a66','#b8ae94','#1f2f4a',{sc:'#1f2f4a'});
[['ferramenta',1936,272,90],['farmacia',2136,272,90],['calzolaio',1936,444,60],['latteria',2136,444,60],['osteria',1936,642,90],['cinema',2136,642,90],['casaN1',1936,814,54],['casaN2',2136,814,54]].forEach(([id,x,y,h],i)=>bl(id,'',x,y,184,h,['#5a4a44','#5a5f6a','#6a3a2a'][i%3],['#a8946a','#9a8e7a','#a05a46','#c9bc96'][i%4],null));
const BI={};BLD.forEach(b=>{b.door=[b.x+b.w/2,b.y+b.h+FH+10];BI[b.id]=b});
const CRATES=[[520,198,34,26],[560,200,28,24],[600,198,34,26],[1010,200,40,26],[1060,202,30,22]];
const SP={ingaggio:[510,430],molo:[905,205],piazza:[840,550],piazza2:[990,550],vicolo:[610,430],ovest:[420,550],alleyB:[1180,430],alleyC:[1660,430],sagrato:[470,790],banchina:[700,205],porto:[1250,550]};
const SPK=Object.keys(SP);
const PATROL=['piazza','vicolo','banchina','ovest','alleyB','piazza2','porto'];
const OPEN={panetteria:[6,20],bar:[6,26],ambulatorio:[9,17],emporio:[7,20],rigattiere:[8,19],giornale:[6,22],pensione:[0,24],circolo:[8,21],chiesa:[6,21],biliardi:[14,27],pegni:[9,18],magazzino:[0,24],officina:[8,18]};
const RANKS=['Immigrato','Sopravvissuto','Contatto criminale','Scagnozzo (affiliato)','Uomo fidato','Caporegime','Boss','Grande boss'];

//#### MODULO: PNG: personaggi ####

const NPCD={
 nino:{n:'Nino',r:'barista e proprietario del bar',st:{coat:'#e8e4d8',hair:'#2a2018',skin:'#d9a87c',pants:'#2a2a2a',apron:1},sch:[[0,'bar']]},
 rosa:{n:'Rosa',r:'panettiera',st:{coat:'#b86a6a',hair:'#2a1c14',skin:'#e4be9c',fem:1,apron:1},sch:[[0,'casaB'],[5.5,'panetteria'],[20,'casaB']]},
 lombardi:{n:'Signora Lombardi',r:'bottegaia',st:{coat:'#6a5a7a',hair:'#8a8a8a',skin:'#e0b894',fem:1},sch:[[0,'casaB'],[6.5,'emporio'],[20,'casaB']]},
 ferri:{n:'Dottor Ferri',r:'medico',st:{coat:'#e8e8e0',hair:'#6a6a6a',skin:'#e0b894',pants:'#3a3a3a',hat:'#2a2a2a',tie:'#2a4a6a'},sch:[[0,'casaB'],[8.5,'ambulatorio'],[17.5,'casaB']]},
 vito:{n:'Vito',r:'caposquadra al porto',st:{coat:'#6a7f9a',hair:'#3a2a20',skin:'#d9a87c',pants:'#3a3a3a',hat:'#3a3a3a'},sch:[[0,'casaA'],[5.5,'ingaggio'],[9,'magazzino'],[17.5,'bar'],[21,'casaA']]},
 assunta:{n:'Assunta',r:'segretaria del Circolo Italiano',st:{coat:'#4a3a4a',hair:'#3a3a3a',skin:'#dcb490',fem:1},sch:[[0,'casaD'],[8,'circolo'],[21,'casaD']]},
 salvo:{n:'Salvo',r:'uomo di malavita',mala:1,st:{coat:'#2c3440',hair:'#101010',skin:'#e0b894',pants:'#1e222a',hat:'#161616',band:'#444',tie:'#7a1a1a'},sch:[[0,'biliardi'],[3,'casaE'],[14,'biliardi']]},
 gino:{n:'Gino',r:'bullo di quartiere',mala:1,st:{coat:'#6a3a3a',hair:'#181210',skin:'#e0b894',pants:'#2a2a2a',hat:'#2a2a2a'},sch:[[0,'casaD'],[10,'piazza'],[14,'vicolo'],[20,'piazza2'],[23.5,'casaD']]},
 tommaso:{n:'Tommaso',r:'operaio',st:{coat:'#7a6a5a',hair:'#3a2a1c',skin:'#d4a070',pants:'#4a4238',hat:'#55483c'},sch:[[0,'casaB'],[7,'ovest'],[12,'bar'],[13.5,'ovest'],[19,'bar'],[23,'casaB']]},
 lucia:{n:'Lucia',r:'sarta, figlia del rigattiere',st:{coat:'#8a9a6a',hair:'#4a2a1c',skin:'#e4be9c',fem:1},sch:[[0,'casaA'],[7.5,'rigattiere'],[19,'piazza'],[21,'casaA']]},
 moretti:{n:'Moretti',r:'giornalaio',st:{coat:'#5a6a7a',hair:'#8a8a8a',skin:'#dcb490',pants:'#3a3a3a',hat:'#4a4a4a',tie:'#6a2a2a'},sch:[[0,'casaC'],[5.5,'giornale'],[22,'casaC']]},
 anselmo:{n:'Padre Anselmo',r:'parroco',st:{coat:'#1c1c1c',hair:'#8a8a8a',skin:'#e0b894',pants:'#1c1c1c'},sch:[[0,'chiesa']]},
 bianchi:{n:'Signor Bianchi',r:'gestore del banco dei pegni',st:{coat:'#6a6a4a',hair:'#5a5a5a',skin:'#dcb490',pants:'#3a3a2a',hat:'#3a3a2a'},sch:[[0,'casaF'],[9,'pegni'],[18,'casaF']]},
 brannigan:{n:'Agente Brannigan',r:'poliziotto di quartiere',st:{coat:'#1f2f4a',hair:'#3a2a20',skin:'#e0b894',pants:'#1f2f4a',hat:'#1f2f4a',band:'#d2aa55'},sch:'patrol'}};
for(let i=1;i<=6;i++)NPCD['a'+i]={n:'Passante',r:'passante',amb:1,st:{coat:['#7a6a5a','#5a6a7a','#8a6a6a','#6a7a5a','#7a5a6a','#6a6a6a'][i-1],hair:'#2a2018',skin:['#d9a87c','#e0b894','#d4a070','#e4be9c','#dcb490','#d9a87c'][i-1],pants:'#33363c',hat:i%2?'#4a4036':0,fem:i%3===0?1:0},sch:'wander',wi:i};

//#### MODULO: STATO ####

function newState(name){const S={v:CFG.ver,t:5.5*60,saved:Date.now(),name,acc:0,
 p:{x:905,y:78,money:20,food:62,energy:55,health:92,hyg:40,cloth:8,alc:0,wound:0,str:8,sta:10,box:0,sore:0,inv:{orologio:1}},
 rep:{rispetto:0,paura:0,fiducia:0,notorieta:0},heat:0,rank:0,cred:0,st:{forza:1,astuzia:1,freddo:1},
 npc:{},rum:[],news:[],log:[],fl:{},cnt:{nights:0,jobs:0,earned:0},pawn:null};return S}
let S=null,started=false;
const hour=()=>(S.t/60)%24,day=()=>Math.floor(S.t/1440);
const aspetto=()=>clamp(S.p.cloth*(.55+.45*S.p.hyg/100),0,100);
const fmt=c=>c>=100?'$'+(c/100).toFixed(2):c+'¢';
function isOpen(id){if(!OPEN[id])return true;const h=hour(),[a,b]=OPEN[id];return b>24?(h>=a||h<b-24):(h>=a&&h<b)}

//#### MODULO: NAVIGAZIONE (griglia + A*) ####

const GW=Math.ceil(WW/CELL),GH=Math.ceil(WH/CELL),grid=new Uint8Array(GW*GH);
(function(){for(let cy=0;cy<GH;cy++)for(let cx=0;cx<GW;cx++){const x=cx*CELL+CELL/2,y=cy*CELL+CELL/2;let ok=y>=QY&&y<1000;
 if(y<QY&&x>880&&x<930&&y>20)ok=true;
 for(const b of BLD)if(x>b.x-3&&x<b.x+b.w+3&&y>b.y-3&&y<b.y+b.h+FH+3)ok=false;
 for(const c of CRATES)if(x>c[0]-4&&x<c[0]+c[2]+4&&y>c[1]-4&&y<c[1]+c[3]+4)ok=false;
 if(Math.hypot(x-905,y-595)<34)ok=false;grid[cy*GW+cx]=ok?1:0}})();
const walk=(cx,cy)=>cx>=0&&cy>=0&&cx<GW&&cy<GH&&grid[cy*GW+cx]===1;
const cellOf=(x,y)=>[clamp(Math.floor(x/CELL),0,GW-1),clamp(Math.floor(y/CELL),0,GH-1)];
function nearestWalk(cx,cy){if(walk(cx,cy))return[cx,cy];for(let r=1;r<40;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;if(walk(cx+dx,cy+dy))return[cx+dx,cy+dy]}return[cx,cy]}
function los(x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/8);for(let i=1;i<n;i++){const t=i/n,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t;if(!walk(Math.floor(x/CELL),Math.floor(y/CELL)))return false}return true}

//#### MODULO: SIMULAZIONE: tempo, bisogni ####

function adv(min,off){S.t+=min;const p=S.p,h0=p.health,hr=min/60;
 let f=p.food-.06*min,e=p.energy-.035*min*(1-(p.sta||0)/220);
 if(off){f=Math.max(f,Math.min(p.food,30));e=Math.max(e,Math.min(p.energy,30))}
 p.food=clamp(f,0,100);p.energy=clamp(e,0,100);p.hyg=clamp(p.hyg-.012*min,0,100);p.alc=Math.max(0,p.alc-8*hr);
 if(p.wound>0){if(p.wound>40)p.health=Math.max(5,p.health-p.wound/100*1.5*hr);if(p.energy>40&&p.food>30)p.wound=Math.max(0,p.wound-.3*hr)}
 else if(p.food>40&&p.energy>30)p.health=Math.min(100,p.health+hr);
 if(p.food<8)p.health=Math.max(5,p.health-2*hr);if(p.food<22&&p.str>6)p.str=Math.max(6,p.str-.004*hr);
 if(off)p.health=h0;
 S.heat=Math.max(0,S.heat-1.5*hr);S.acc+=min;while(S.acc>=60){S.acc-=60;spread()}}

//#### MODULO: voci e memoria ####

const EFF={rubato:[-2,-.3],aiutato:[1.5,.5],lavora:[.8,0],rissa_vinta:[-.3,1.5],rissa_persa:[0,-.3],arresto:[-2,-.5],favore:[-1.5,2]};
const REPG={rubato:{fiducia:-3,notorieta:1},aiutato:{fiducia:3},lavora:{fiducia:1},rissa_vinta:{paura:5,rispetto:3,notorieta:3},rissa_persa:{rispetto:-3,notorieta:1},arresto:{fiducia:-4,notorieta:3},favore:{paura:5,rispetto:3,notorieta:2,fiducia:-2}};
function repAdd(o){for(const k in o)S.rep[k]=clamp(S.rep[k]+o[k],-30,100)}
function learn(id,r,k){const n=S.npc[id];if(n.know[r.id])return;n.know[r.id]=S.t;const e=EFF[r.type];if(e){n.trust=clamp(n.trust+(NPCD[id].mala?e[1]:e[0])*(k||1),-10,10)}}
function rumor(type,text,wit,pub){const r={id:S.rum.length+1,type,text,t:S.t};S.rum.push(r);if(REPG[type])repAdd(REPG[type]);for(const id of wit)learn(id,r);if(pub&&wit.length>=1)S.news.push({d:day(),text});return r}
function knows(id,type){return S.rum.some(r=>r.type===type&&S.npc[id].know[r.id])}
function spread(){const ids=Object.keys(S.npc);for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const a=S.npc[ids[i]],b=S.npc[ids[j]];
 const same=(a.in&&a.in===b.in)||(!a.in&&!b.in&&Math.hypot(a.x-b.x,a.y-b.y)<100);if(!same)continue;
 for(const r of S.rum){if(a.know[r.id]&&!b.know[r.id]&&Math.random()<.35)learn(ids[j],r,.6);else if(b.know[r.id]&&!a.know[r.id]&&Math.random()<.35)learn(ids[i],r,.6)}}}
const trustAdd=(id,d)=>{S.npc[id].trust=clamp(S.npc[id].trust+d,-10,10)};
const trustOf=id=>S.npc[id].trust;
const mem=(id,k)=>{S.npc[id].mem.push(k)},has=(id,k)=>S.npc[id].mem.includes(k);
function witnesses(x,y,r,ex){const a=[];for(const id in S.npc){const n=S.npc[id];if(n.in||(ex&&ex.includes(id)))continue;if(Math.hypot(n.x-x,n.y-y)<r&&los(n.x,n.y,x,y))a.push(id)}return a}
const inBld=b=>Object.keys(S.npc).filter(id=>S.npc[id].in===b);
function note(m){say(m);S.log.unshift({t:S.t,m});if(S.log.length>60)S.log.pop()}

//#### MODULO: PNG: obiettivi e movimento ####

//#### MODULO: giocatore ####

const P={path:[],goal:null,ph:0,mv:false,fx:0,fy:1};
function goTo(x,y,goal){if(INT&&!JOB)exitInterior();const p=S.p,pa=findPath(p.x,p.y,x,y);if(!pa.length){say('Non riesco ad arrivarci.');return}P.path=pa;P.goal=goal||null}

//#### MODULO: ATTIVITÀ A TEMPO ####

let ACT=null;
// L'esito di ogni attività è ricostruibile da chiave + dati, così sopravvive alla chiusura del gioco
const ACT_DONE={
 porto:({})=>p=>{if(!p){S.cnt.jobs++;gainStr(.9);trustAdd('vito',.8);const wit=inBld('magazzino').concat(['vito']);rumor('lavora',S.name+' lavora sodo al magazzino.',wit);if(Math.random()<.1){S.p.wound=cl(S.p.wound+18);S.p.health=cl(S.p.health-8);note('Una cassa ti schiaccia una mano. Ferite: '+woundL()+'.')}else note('Giornata finita. Sei sfinito ma hai la paga.')}},
 medico:({w})=>p=>{if(!p){S.p.wound=w>=55?10:0;S.p.health=cl(S.p.health+25);note('Curato.')}},
 carretto:({})=>p=>{if(!p)S.cnt.jobs++},
 chiesa:({})=>p=>{if(!p)S.p.energy=cl(S.p.energy+10)},
 sonno:({rest,cost})=>p=>{if(!p){S.p.energy=cl(S.p.energy+rest);S.p.hyg=cl(S.p.hyg+(cost>25?12:0));S.p.wound=Math.max(0,S.p.wound-12);S.p.health=cl(S.p.health+8);S.cnt.nights++;S.p.food=Math.max(S.p.food,15);note('Ti svegli dopo una notte vera.')}},
 guardia:({fre})=>p=>{if(p)return;if(Math.random()<clamp(.75+fre*.03,.4,.92)){S.p.money+=80;S.cnt.earned+=80;S.cred+=1;trustAdd('salvo',.7);S.st.freddo+=.3;note('Una notte tranquilla: +80¢.')}else{S.p.wound=cl(S.p.wound+22);S.p.health=cl(S.p.health-12);S.heat+=8;note('Due sconosciuti ti prendono a sprangate e fuggono. Ferite: '+woundL()+'.')}},
 cella:({})=>()=>note('Esci all’alba con la schiena a pezzi e il nome sulla bocca di tutti.'),
 registri:({})=>p=>{if(!p){S.st.astuzia+=.1;trustAdd('assunta',.4)}},
 palo:({})=>p=>{if(!p){S.heat=clamp(S.heat+4,0,100);S.cred+=1}},
 annuncio:({})=>p=>{if(!p){S.cnt.jobs++;trustAdd('moretti',.3)}},
 paloNino:({})=>p=>{if(p)return;const risk=clamp(.22-S.st.astuzia*.02,.05,.3);if(Math.random()<risk){trustAdd('nino',-1);S.heat=clamp(S.heat+8,0,100);note('La pattuglia è arrivata senza che tu fischiassi in tempo. Nino ha dovuto sgomberare tutto.');return}S.p.money+=35;S.cnt.earned+=35;trustAdd('nino',.5);S.st.astuzia+=.15;note('Hai fischiato in tempo quando è passata la pattuglia. Nino ti paga 35¢.')},
 casseNino:({})=>p=>{if(!p){S.p.str=Math.min(100,S.p.str+.3);trustAdd('nino',.4);if(Math.random()<.12){S.heat=clamp(S.heat+4,0,100);note('Un vicino ti ha visto scaricare di notte. Meglio non ripeterlo troppo spesso.')}}},
 botola:({noisy,id})=>p=>{const b=BI[id];if(p)return;
  let cop=false;for(const id in COP){const n=S.npc[id];if(!n.in&&Math.hypot(n.x-b.x-b.w/2,n.y-b.y-b.h)<260)cop=true}
  const ps=clamp(.38+S.st.astuzia*.05+S.st.freddo*.03+(noisy?-.12:.14)-(cop?.35:0),.08,.88);
  if(Math.random()<ps){S.st.astuzia+=.3;let m='Scivoli dentro, al buio, tra scaffali e polvere.';S.p.loot=S.p.loot||[];
   if(b.id==='pegni'){const n=2+Math.floor(Math.random()*2);for(let i=0;i<n;i++){const it=LOOT.pick[Math.floor(Math.random()*3)];S.p.loot.push({n:it[0],v:Math.round((it[1]+Math.random()*(it[2]-it[1]))*1.4),d:day(),src:'pegni'})}const c=15+Math.floor(Math.random()*30);S.p.money+=c;m+=' Dai cassetti prendi '+n+' oggetti di valore e '+fmt(c)+' dal cassetto del banco.';trustAdd('bianchi',-.5)}
   else if(b.id==='rigattiere'){ensureWd();const U=Object.values(CAT).filter(x=>!S.p.own[x.id]&&x.p<=300);if(U.length){const g=U[Math.floor(Math.random()*U.length)];S.p.own[g.id]=1;m+=' Rubi un capo: '+g.n.toLowerCase()+'. Lo trovi ora nel guardaroba.'}}
   else{const c=10+Math.floor(Math.random()*18);S.p.money+=c;S.p.food=clamp(S.p.food+18,0,100);m+=' Mangi qualcosa al volo e svuoti il cassetto: '+fmt(c)+'.'}
   S.heat=clamp(S.heat+(noisy?8:3),0,100);note(m)}
  else{S.heat=clamp(S.heat+18,0,100);ALERTS.push({t:3,sev:3,x:b.x+b.w/2,y:b.y+b.h+FH,car:null,foot:true,coat:pStyle().coat});note('Scatta un campanello d’allarme! Dal basso senti gridare. Devi andartene subito.')}}
};
function showAct(){ACT.done=ACT_DONE[ACT.k](ACT.a||{});$('ap').style.display='block';$('bd').style.display='block'}
function startAct(o){closePanel(true);ACT=S.act=Object.assign({left:o.min,total:o.min,rate:o.min/o.sec},o);showAct();Save.write(S)}
function tickAct(m){const f=m/ACT.total,fx=ACT.fx||{},p=S.p;p.food=clamp(p.food-(fx.food||0)*f,0,100);p.energy=clamp(p.energy-(fx.energy||0)*f,0,100);p.hyg=clamp(p.hyg-(fx.hyg||0)*f,0,100)}
function endAct(partial){const a=ACT;ACT=null;delete S.act;$('ap').style.display='none';$('bd').style.display='none';
 if(a.pay){const g=Math.round(a.pay*(partial?1-a.left/a.total:1));S.p.money+=g;S.cnt.earned+=g;if(g)say('Guadagni '+fmt(g)+'.')}
 if(a.done)a.done(partial);Save.write(S)}

//#### MODULO: TICK PRINCIPALE ####

//#### MODULO: UI: pannelli ####

let PN=null,tt=0;
function say(m){const e=$('toast');e.textContent=m;e.style.display='block';clearTimeout(tt);tt=setTimeout(()=>e.style.display='none',4200)}
const btn=(l,f,d)=>({l,f,d});
function openPanel(c){if(CUR&&c.opts&&c.opts.length===0&&!c.nohub&&!/^(Rissa|Borseggio|Controllore|Agente|Incrocio)/.test(c.title||''))c.opts=[btn('Continua a parlare',()=>convHub(CUR))];PN=c;$('pt').textContent=c.title;$('px').textContent=c.text||'';const o=$('po');o.innerHTML='';
 const art=$('art');if(c.art&&BI[c.art]){art.style.display='block';drawArt(art,BI[c.art])}else art.style.display='none';
 for(const x of c.opts.concat([{l:'Chiudi'}])){const b=document.createElement('button');b.textContent=x.l;b.disabled=!!x.d;
  b.onclick=()=>{if(x.f){const r=x.f();if(r){openPanel(r);return}}closePanel()};o.appendChild(b)}
 $('pn').style.display='block';$('bd').style.display='block';$('pn').scrollTop=0}
$('pnx').onclick=()=>closePanel();$('bd').onclick=()=>{if(!ACT)closePanel()};$('stx').onclick=$('stc').onclick=()=>closePanel();
function spend(c){if(S.p.money<c){say('Non hai abbastanza soldi: servono '+fmt(c)+'.');return false}S.p.money-=c;return true}
const cl=(v,a,b)=>clamp(v,a||0,b||100);
function eat(cost,food,en,msg,extra){return()=>{if(!spend(cost))return PLC[PN.pid]();S.p.food=cl(S.p.food+food);S.p.energy=cl(S.p.energy+(en||0));if(extra)extra();say(msg);return PLC[PN.pid]()}}
function steal(id,loot,owner,label){return()=>{const w=inBld(id).filter(i=>!NPCD[i].amb);
 const pn=.45+(w.length>1?.2:0)-S.st.astuzia*.03-S.st.freddo*.02;
 if(Math.random()<clamp(pn,.2,.85)){const wit=w.concat(witnesses(S.p.x,S.p.y,120));trustAdd(owner,-4);mem(owner,'ladro');S.heat+=14;
  rumor('rubato',S.name+' è stato sorpreso a rubare '+label+'.',wit,true);S.p.food=cl(S.p.food+loot);note('Ti hanno visto! '+NPCD[owner].n+' grida: “Al ladro!” La voce si sparge in fretta.');return null}
 S.p.food=cl(S.p.food+loot);S.st.astuzia+=.2;say('Nessuno ti ha visto. La coscienza però pesa.');return PLC[PN.pid]()}}
const PLC={
 pensione(){return{pid:'pensione',art:'pensione',title:'Pensione Marconi',text:'Un portone scrostato, odore di cavolo e sapone. La signora Marconi affitta letti a ore e a notti.',opts:[
  btn('Dormitorio comune: 25¢ (8 ore di sonno)',()=>sleepAt(25,70)),btn('Camera privata: 60¢ (sonno migliore, più in ordine)',()=>sleepAt(60,100)),
  btn('Lavarti con acqua calda: 5¢',()=>{if(!spend(5))return PLC.pensione();S.p.hyg=cl(S.p.hyg+50);say('Ti senti un altro.');return PLC.pensione()})]}},
 magazzino(){const h=hour(),o=present('magazzino');const hiring=h>=6&&h<9;
  o.unshift(btn('Presentati per l’ingaggio a giornata (6–9)',()=>{if(S.fl['i'+day()])return{title:'Magazzino',text:'Ci hai già provato oggi. Torna domani all’alba.',opts:[]};S.fl['i'+day()]=1;
   const ch=clamp(.32+S.st.forza*.05+(aspetto()-25)/250+trustOf('vito')*.05-(S.p.energy<30?.2:0),.1,.9);
   if(Math.random()<ch){startAct({label:'Scarichi casse al porto…',min:480,sec:12,fx:{food:35,energy:55,hyg:15},pay:120,k:'porto'});return null}
   mem('vito','scartato');return{title:'Magazzino',text:'Vito ti squadra e scuote la testa: “Oggi no.” Chi si presenta in ordine, in forze e con una buona parola ha più possibilità.',opts:[]}},hiring?0:1));
  return{pid:'magazzino',art:'magazzino',title:'Magazzino del porto',text:hiring?'All’alba una piccola folla aspetta davanti al cancello. Il caposquadra sceglie chi lavora oggi.':'Il cancello è chiuso fuori dall’orario di ingaggio. Gli uomini scaricano casse dalle navi.',opts:o}},
 circolo(){const o=present('circolo');
  if(!isOpen('circolo'))return{pid:'circolo',art:'circolo',title:'Circolo Italiano',text:'Chiuso. Orario: 8–21.',opts:[]};
  if(!S.fl.aiuto&&day()-0<=5)o.push(btn('Chiedi aiuto: sei appena sbarcato',()=>{S.fl.aiuto=1;S.p.money+=15;S.fl.buono=1;trustAdd('assunta',2);trustAdd('nino',1);trustAdd('rosa',1);note('Assunta ti dà 15¢, un buono per una notte alla pensione e ti presenta a Nino e a Rosa.');return PLC.circolo()}));
  if(!S.fl.socio)o.push(btn('Iscriviti come socio: 10¢',()=>{if(!spend(10))return PLC.circolo();S.fl.socio=1;repAdd({fiducia:3});trustAdd('assunta',1);note('Ora sei socio del Circolo: i paesani ti guardano diversamente.');return PLC.circolo()}));
  return{pid:'circolo',art:'circolo',title:'Circolo Italiano di Mutuo Soccorso',text:'Sale spoglie, ritratti del Re, tavoli di carte. Qui i paesani si aiutano e si controllano a vicenda.',opts:o}},
 
 bar(){const o=present('bar');
  o.push(btn('Ordina da mangiare o da bere',()=>barMenu()),btn('Chiedi un turno da fare (4 ore, 60¢)',()=>barWork()));
  return{pid:'bar',art:'bar',title:'Bar · Da Nino',text:'Fumo, voci e bicchieri. Dietro al banco Nino ascolta tutto e dimentica poco.',opts:o}},
 panetteria(){if(!isOpen('panetteria'))return{pid:'panetteria',art:'panetteria',title:'Panetteria',text:'Chiusa. Apre alle 6, chiude alle 20.',opts:[]};
  const o=present('panetteria');
  o.push(btn('Pagnotta: 5¢ (+22 sazietà)',eat(5,22,0,'Il pane è ancora caldo.')),btn('Biscotti: 3¢ (+8)',eat(3,8,0,'Biscotti all’anice.')),btn('Pane e frittata: 12¢ (+38)',eat(12,38,2,'Un pasto vero.')));
  o.push(btn('Chiedi un pezzo di pane di ieri',()=>{if(S.fl['pb'+day()])return{title:'Rosa',text:'Per oggi ti ho già dato il pane, non posso fare di più.',opts:[]};
   const ch=clamp(.35+trustOf('rosa')*.07+(aspetto()-15)/200,.1,.85);S.fl['pb'+day()]=1;
   if(has('rosa','ladro')||trustOf('rosa')<-2)return{title:'Rosa',text:'Da uno che ruba non voglio vedere neppure la faccia.',opts:[]};
   if(Math.random()<ch){S.p.food=cl(S.p.food+20);trustAdd('rosa',.5);note('Rosa ti avvolge un pane secco in un foglio. “Non dirlo a nessuno.”');return PLC.panetteria()}
   return{title:'Rosa',text:'Oggi no, ragazzo. Ho poco anch’io.',opts:[]}}));
  o.push(btn('Rubare una pagnotta dal banco',steal('panetteria',22,'rosa','pane alla panetteria')));
  return{pid:'panetteria',art:'panetteria',title:'Panetteria di Rosa',text:'Profumo di lievito e farina. Il banco è pieno di pagnotte appena sfornate.',opts:o}},
 ambulatorio(){if(!isOpen('ambulatorio'))return{pid:'ambulatorio',art:'ambulatorio',title:'Ambulatorio',text:'Chiuso. Orario: 9–17.',opts:[]};
  const o=present('ambulatorio'),w=S.p.wound,c=w<1?0:w<25?80:w<55?200:400;
  o.push(btn('Fatti curare: '+fmt(c)+' (2 ore)',()=>{if(w<1&&S.p.health>=95)return{title:'Dott. Ferri',text:'Stai bene. Non hai bisogno di me.',opts:[]};if(!spend(c))return PLC.ambulatorio();
   startAct({label:'Il dottore ti medica…',min:120,sec:5,k:'medico',a:{w}});return null}));
  return{pid:'ambulatorio',art:'ambulatorio',title:'Ambulatorio del dottor Ferri',text:'Ferite: '+woundL()+'. Salute '+Math.round(S.p.health)+'%.',opts:o}},
 emporio(){if(!isOpen('emporio'))return{pid:'emporio',art:'emporio',title:'Emporio',text:'Chiuso. Orario: 7–20.',opts:[]};
  const o=present('emporio');o.push(btn('Mele: 3¢ (+10)',eat(3,10,0,'Due mele acerbe.')),btn('Sardine in scatola: 8¢ (+25)',eat(8,25,0,'Sardine e pane secco.')),btn('Formaggio: 12¢ (+30)',eat(12,30,0,'Un tocco di pecorino.')));
  o.push(btn('Rubare una scatoletta',steal('emporio',25,'lombardi','una scatoletta all’emporio')));
  return{pid:'emporio',art:'emporio',title:'Emporio Lombardi',text:'Scaffali stretti, barili e salumi. La signora Lombardi conta anche i fagioli.',opts:o}},
 giornale(){if(!isOpen('giornale'))return{pid:'giornale',art:'giornale',title:'La Voce di Ashport',text:'Chiuso.',opts:[]};
  const o=present('giornale');o.push(btn('Compra il giornale: 2¢',()=>{if(!spend(2))return PLC.giornale();return{title:'La Voce di Ashport',text:newsText(),opts:[btn('Rispondi a un annuncio: scaricare un carretto (2 ore, 35¢)',()=>{if(S.fl['an'+day()])return{title:'Annuncio',text:'Per oggi quell’annuncio è già coperto.',opts:[]};S.fl['an'+day()]=1;startAct({label:'Scarichi un carretto per un commerciante…',min:120,sec:6,fx:{food:10,energy:18,hyg:5},pay:35,k:'carretto'});return null})]}}));
  return{pid:'giornale',art:'giornale',title:'La Voce di Ashport',text:'Odore d’inchiostro e carta umida. Il giornale racconta quello che succede e, a volte, chi lo fa succedere.',opts:o}},
 chiesa(){const o=present('chiesa'),h=hour();
  o.push(btn('Mensa dei poveri (12–14): zuppa gratis',()=>{if(h<12||h>=14)return{title:'Mensa',text:'La zuppa si distribuisce dalle 12 alle 14.',opts:[]};if(S.fl['m'+day()])return{title:'Mensa',text:'Oggi hai già mangiato qui.',opts:[]};S.fl['m'+day()]=1;S.p.food=cl(S.p.food+38);note('Mangi una zuppa calda tra altri disperati.');return PLC.chiesa()}),
   btn('Siediti a riposare un’ora',()=>{startAct({label:'Riposi in fondo alla chiesa…',min:60,sec:3,k:'chiesa'});return null}),
   btn('Lascia un’offerta: 5¢',()=>{if(!spend(5))return PLC.chiesa();trustAdd('anselmo',1);repAdd({fiducia:1});say('Padre Anselmo annuisce.');return PLC.chiesa()}));
  return{pid:'chiesa',art:'chiesa',title:'Chiesa di San Gennaro',text:'Navata fresca e profumo di cera. Qui nessuno chiede chi sei, almeno finché non ti siedi.',opts:o}},
 biliardi(){if(!isOpen('biliardi'))return{pid:'biliardi',art:'biliardi',title:'Sala Biliardi',text:'Chiusa. Apre nel pomeriggio.',opts:[]};
  if(aspetto()<10&&S.rank<2)return{pid:'biliardi',art:'biliardi',title:'Sala Biliardi',text:'Il buttafuori ti squadra dalla testa ai piedi: “Qui non si entra conciati così.”',opts:[]};
  const o=present('biliardi');
  o.push(btn('Gioca una partita: scommetti 10¢',()=>{if(!spend(10))return PLC.biliardi();const w=Math.random()<clamp(.42+S.st.astuzia*.03,.2,.7);if(w){S.p.money+=20;S.st.astuzia+=.15;say('Vinci la partita: +20¢.')}else say('Perdi la partita.');return PLC.biliardi()}));
  return{pid:'biliardi',art:'biliardi',title:'Sala Biliardi',text:'Luce verde sui tavoli, fumo di sigaro. Gli uomini parlano piano e guardano la porta.',opts:o}},
 pegni(){if(!isOpen('pegni'))return{pid:'pegni',art:'pegni',title:'Banco dei pegni',text:'Chiuso. Orario: 9–18.',opts:[]};
  const o=present('pegni');
  if(S.p.inv.orologio)o.push(btn('Impegna l’orologio di tuo padre: 200¢',()=>{delete S.p.inv.orologio;S.p.money+=200;S.pawn={d:day()};note('Lasci l’orologio di tuo padre. Hai 20 giorni per riscattarlo (250¢).');return PLC.pegni()}));
  else if(S.pawn){const left=20-(day()-S.pawn.d);if(left>0)o.push(btn('Riscatta l’orologio: 250¢ (restano '+left+' giorni)',()=>{if(!spend(250))return PLC.pegni();S.p.inv.orologio=1;S.pawn=null;note('Riprendi l’orologio di tuo padre.');return PLC.pegni()}))}
  return{pid:'pegni',art:'pegni',title:'Banco dei pegni Bianchi',text:'Orologi, anelli, violini: ogni oggetto è la storia di qualcuno che non ce l’ha fatta. Per ora.',opts:o}},
 officina(){return{pid:'officina',art:'officina',title:'Officina Greco',text:'Un cartello dice: “Cercasi meccanico esperto. Non si assumono apprendisti.” Per ora non puoi entrare.',opts:[]}}};
function woundL(){const w=S.p.wound;return w<1?'nessuna':w<25?'lieve':w<55?'media':'grave'}
function sleepAt(cost,rest){if(S.fl.buono&&cost===25){S.fl.buono=0;say('Usi il buono del Circolo: dormi gratis.')}else if(!spend(cost))return PLC.pensione();
 startAct({label:'Dormi…',min:480,sec:10,fx:{food:12},k:'sonno',a:{rest,cost}});return null}
//#### MODULO: DIALOGHI ####

function gossip(id,lines){const t=trustOf(id);if(t<1)return{title:NPCD[id].n,text:'Non ti conosco abbastanza per parlare. Torna quando avremo scambiato due parole in più.',opts:[]};
 const out=lines.filter((l,i)=>t>=1+i*1.5);return{title:NPCD[id].n,text:out.join('\n\n'),opts:[]}}

const meet=id=>{const n=S.npc[id];const f=!n.met;n.met++;if(f)trustAdd(id,.3);return f};
const TK={};
function favor(k){const astu=S.st.astuzia,forza=S.st.forza,fre=S.st.freddo;
 if(k==='busta'){const p=clamp(.78+astu*.02-S.heat/300,.4,.95);adv(40,false);
  if(Math.random()<p){S.p.money+=50;S.cnt.earned+=50;S.cred+=1;trustAdd('salvo',.7);S.st.astuzia+=.25;note('Consegni la busta senza domande: +50¢. Salvo annuisce.');rumor('favore','qualcuno recapita buste per Salvo.',[],0);return{title:'Salvo',text:'Bene. Sai tacere.',opts:[]}}
  S.heat+=10;note('Un agente ti guarda troppo a lungo. Consegni, ma ti hanno notato.');return{title:'Salvo',text:'Ti hanno guardato. Non è un buon segno.',opts:[]}}
 if(k==='guardia'){startAct({label:'Fai la guardia al deposito…',min:240,sec:10,fx:{energy:25,food:10},pay:0,k:'guardia',a:{fre}});return null}
 adv(60,false);const wit=witnesses(S.p.x,S.p.y,90);
 if(Math.random()<clamp(.5+forza*.04+fre*.03-S.heat/400,.25,.88)){S.p.money+=150;S.cnt.earned+=150;S.cred+=2;trustAdd('salvo',1);S.heat+=10;gainStr(.15);rumor('favore',S.name+' è stato visto “convincere” un debitore.',wit,wit.length>1);note('Il debitore paga, tremando: +150¢. La gente ti guarda con paura e rispetto.');return{title:'Salvo',text:'Pulito. Così si fa.',opts:[]}}
 S.p.wound=cl(S.p.wound+20);S.p.health=cl(S.p.health-10);S.heat+=15;repAdd({rispetto:-4});note('Il debitore ha amici. Ti buttano fuori a calci: ferite '+woundL()+'.');return{title:'Salvo',text:'Hai fallito, e mi fai fare brutta figura.',opts:[]}}

$('bMe').onclick=()=>{if(!ACT){$('menu').style.display='block'}};$('mClose').onclick=()=>{$('menu').style.display='none'};
$('mSave').onclick=()=>{Save.write(S);say('Salvato.');$('menu').style.display='none'};
$('mNew').onclick=()=>{if(confirm('Cancellare i progressi e ricominciare?')){started=false;S=null;Save.wipe();location.reload()}};

//#### MODULO: GRAFICA: mappa statica illustrata ####

const SC=2;let MAP=null,LIT=null,Z=1.25;const ZS=[.9,1.25,1.7];
function shade(hex,a){const n=parseInt(hex.slice(1),16);return'rgb('+clamp((n>>16)+a,0,255)+','+clamp((n>>8&255)+a,0,255)+','+clamp((n&255)+a,0,255)+')'}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function drawArt(cv,b){const g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);const s=Math.min(1.4,300/b.w);
 g.fillStyle='#a9a190';g.fillRect(0,0,cv.width,cv.height);g.setTransform(s,0,0,s,cv.width/2-(b.x+b.w/2)*s,cv.height-14-(b.y+b.h+FH)*s);paintB(g,null,b,rngf(5))}
function paintMap(){
 const mk=()=>{const c=document.createElement('canvas');c.width=WW*SC;c.height=WH*SC;const g=c.getContext('2d');g.scale(SC,SC);return[c,g]};
 const[mc,g]=mk(),[lc,lg]=mk();MAP=mc;LIT=lc;const R=rngf(11);
 let gr=g.createLinearGradient(0,0,0,QY);gr.addColorStop(0,'#1b3646');gr.addColorStop(1,'#2f5a66');g.fillStyle=gr;g.fillRect(0,0,WW,QY);
 for(let i=0;i<300;i++){g.strokeStyle='rgba(255,255,255,'+(.04+R()*.07)+')';g.lineWidth=1;const x=R()*WW,y=R()*QY;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+10,y-3,x+22,y);g.stroke()}
 g.fillStyle='#a9a190';g.fillRect(0,QY,WW,1000-QY);
 g.strokeStyle='rgba(0,0,0,.07)';g.lineWidth=1;for(let x=0;x<WW;x+=22){g.beginPath();g.moveTo(x,QY);g.lineTo(x,1000);g.stroke()}for(let y=QY;y<1000;y+=22){g.beginPath();g.moveTo(0,y);g.lineTo(WW,y);g.stroke()}
 const blocks=[[0,270],[340,870],[940,1470],[1540,1850],[1920,2340]],rows=[[260,560],[630,920]];
 for(const[a,b]of blocks)for(const[c,d]of rows){g.fillStyle='#8f8570';g.fillRect(a,c,b-a,d-c)}
 for(const[a,b]of blocks)for(const ay of[404,774]){g.fillStyle='#7a6048';g.fillRect(a,ay,b-a,40);g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=1;for(let x=a;x<b;x+=12){g.beginPath();g.moveTo(x,ay);g.lineTo(x,ay+40);g.stroke()}for(let y=ay;y<ay+40;y+=8){g.beginPath();g.moveTo(a,y);g.lineTo(b,y);g.stroke()}}
 const street=(x,y,w,h)=>{g.fillStyle='#69665e';g.fillRect(x,y,w,h);for(let i=0;i<w*h/7;i++){g.fillStyle=R()<.5?'rgba(255,255,255,.04)':'rgba(0,0,0,.07)';g.fillRect(x+R()*w,y+R()*h,1.3,1.3)}for(const o of[.28,.72]){g.fillStyle='rgba(0,0,0,.05)';if(w>h)g.fillRect(x,y+h*o-4,w,8);else g.fillRect(x+w*o-4,y,8,h)}};
 for(const y of HS)street(0,y,WW,SW);for(const x of VS)street(x,190,SW,810);
 g.strokeStyle='#c9c2ae';g.lineWidth=3;for(const y of HS){g.beginPath();g.moveTo(0,y);g.lineTo(WW,y);g.moveTo(0,y+SW);g.lineTo(WW,y+SW);g.stroke()}
 for(const x of VS){g.beginPath();g.moveTo(x,260);g.lineTo(x,1000);g.moveTo(x+SW,260);g.lineTo(x+SW,1000);g.stroke()}
 g.strokeStyle='rgba(230,215,160,.45)';g.lineWidth=2;g.setLineDash([18,16]);for(const y of HS){g.beginPath();g.moveTo(0,y+35);g.lineTo(WW,y+35);g.stroke()}for(const x of VS){g.beginPath();g.moveTo(x+35,190);g.lineTo(x+35,1000);g.stroke()}g.setLineDash([]);
 g.fillStyle='rgba(235,228,205,.55)';for(const y of HS)for(const x of VS){for(let i=0;i<7;i++){g.fillRect(x+4+i*9,y-14,5,12);g.fillRect(x+4+i*9,y+SW+2,5,12);g.fillRect(x-14,y+4+i*9,12,5);g.fillRect(x+SW+2,y+4+i*9,12,5)}}
 g.fillStyle='#8a8374';g.fillRect(0,QY-9,WW,9);g.fillStyle='rgba(255,255,255,.2)';g.fillRect(0,QY-9,WW,2);for(let x=60;x<WW;x+=120){g.fillStyle='#2a2a2a';g.beginPath();g.arc(x,QY-4,3.5,0,6.3);g.fill()}
 g.fillStyle='#7a5a3a';g.fillRect(880,20,50,172);for(let y=20;y<190;y+=7){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(880,y,50,1)}g.fillStyle='rgba(0,0,0,.35)';g.fillRect(878,20,3,172);g.fillRect(929,20,3,172);for(let y=30;y<190;y+=40){g.fillStyle='#2a2a2a';g.beginPath();g.arc(884,y,3,0,6.3);g.arc(926,y,3,0,6.3);g.fill()}
 g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.moveTo(514,70);g.lineTo(854,70);g.lineTo(874,105);g.lineTo(854,140);g.lineTo(514,140);g.lineTo(484,105);g.closePath();g.fill();
 g.fillStyle='#26323f';g.beginPath();g.moveTo(500,60);g.lineTo(840,60);g.lineTo(860,95);g.lineTo(840,130);g.lineTo(500,130);g.lineTo(470,95);g.closePath();g.fill();g.fillStyle='#8a6a42';g.beginPath();g.moveTo(508,66);g.lineTo(834,66);g.lineTo(850,95);g.lineTo(834,124);g.lineTo(508,124);g.lineTo(482,95);g.closePath();g.fill();
 for(let x=510;x<850;x+=9){g.fillStyle='rgba(0,0,0,.14)';g.fillRect(x,66,1,58)}g.fillStyle='#d8d4c4';g.fillRect(580,78,160,34);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(580,108,160,4);g.fillStyle='#16160f';g.beginPath();g.arc(620,95,15,0,6.3);g.arc(690,95,15,0,6.3);g.fill();g.fillStyle='#a8362a';g.beginPath();g.arc(620,95,15,0,6.3);g.arc(690,95,15,0,6.3);g.stroke();g.fillStyle='#2a2f35';g.beginPath();g.arc(620,95,10,0,6.3);g.arc(690,95,10,0,6.3);g.fill();
 g.fillStyle='#f0e2b0';g.font='italic bold 9px Georgia';g.textAlign='center';g.fillText('REGINA MARIS',760,98);g.fillStyle='#8a6a42';g.fillRect(860,92,22,8);
 for(const c of CRATES){g.fillStyle='rgba(0,0,0,.3)';g.fillRect(c[0]+5,c[1]+5,c[2],c[3]);g.fillStyle='#9a7a4a';g.fillRect(c[0],c[1],c[2],c[3]);g.strokeStyle='#5a4228';g.lineWidth=1.2;g.strokeRect(c[0]+1,c[1]+1,c[2]-2,c[3]-2);g.beginPath();g.moveTo(c[0],c[1]);g.lineTo(c[0]+c[2],c[1]+c[3]);g.moveTo(c[0]+c[2],c[1]);g.lineTo(c[0],c[1]+c[3]);g.stroke()}
 g.fillStyle='#5a5a52';g.fillRect(0,1000,WW,150);for(let x=0;x<WW;x+=14){g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x,1100,6,40);g.fillRect(x,1088,6,10)}g.fillStyle='#8a8a86';g.fillRect(0,1096,WW,3);g.fillRect(0,1108,WW,3);g.fillRect(0,1124,WW,3);
 g.fillStyle='#3a3a38';g.fillRect(180,1048,420,34);g.fillStyle='#6a2a22';g.fillRect(184,1052,100,26);g.fillRect(292,1052,100,26);g.fillRect(400,1052,100,26);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(184,1070,316,8);
 /* fontana e panchine */
 g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.arc(910,600,30,0,6.3);g.fill();g.fillStyle='#b8b09a';g.beginPath();g.arc(905,595,30,0,6.3);g.fill();g.fillStyle='#4a7a8a';g.beginPath();g.arc(905,595,22,0,6.3);g.fill();g.fillStyle='#d8d4c0';g.beginPath();g.arc(905,595,6,0,6.3);g.fill();
 for(const[bx,by]of[[840,520],[970,520],[840,670],[970,670]]){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(bx+3,by+3,28,8);g.fillStyle='#6a4a2a';g.fillRect(bx,by,28,8);g.fillStyle='#3a2a1a';g.fillRect(bx,by,28,2)}
 for(const b of BLD)paintB(g,lg,b,R);
 /* lampioni */
 const lamp=(x,y)=>{g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(x+3,y+3,4,2,0,0,6.3);g.fill();g.fillStyle='#1d1f22';g.beginPath();g.arc(x,y,3,0,6.3);g.fill();g.fillStyle='#f0d890';g.beginPath();g.arc(x,y,1.6,0,6.3);g.fill();const rg=lg.createRadialGradient(x,y,2,x,y,95);rg.addColorStop(0,'rgba(255,205,120,.55)');rg.addColorStop(1,'rgba(255,205,120,0)');lg.fillStyle=rg;lg.fillRect(x-95,y-95,190,190)};
 for(const y of HS)for(let x=120;x<WW;x+=190){lamp(x,y-3);lamp(x+95,y+SW+3)}for(const x of VS)for(let y=330;y<1000;y+=190){lamp(x-3,y);lamp(x+SW+3,y+95)}
 /* ombra di chiusura dei bordi */
 const vg=g.createLinearGradient(0,QY,0,QY+10);vg.addColorStop(0,'rgba(0,0,0,.25)');vg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=vg;g.fillRect(0,QY,WW,10)}

//#### MODULO: GRAFICA: persone, auto, frame ####

const faceOf=(fx,fy)=>Math.abs(fx)>Math.abs(fy)?(fx>0?'e':'w'):(fy>0?'s':'n');
const carCols=['#5a2a22','#2a3a52','#3a4a3a','#6a5a2a','#2a2a2e'];

let cv,ctx,DPR=1,cam={x:0,y:0},lastT=0,hq=0,fr=0,ft=0,fps=0;
function resize(){DPR=Math.min(devicePixelRatio||1,2);cv.width=innerWidth*DPR;cv.height=innerHeight*DPR}
function nightF(){const h=hour();let n=h<5?1:h<7?1-(h-5)/2:h<18?0:h<20?(h-18)/2:1;return clamp(n,0,.92)}

//#### MODULO: HUD e input ####

function setBar(i,v,inv){const e=$('b'+i);e.style.width=v+'%';e.style.background=(inv?v>70:v<25)?'#c0392b':['','#d2aa55','#6f93ad','#b5473a','#7ab06a','#9a5a8a'][i];$('v'+i).textContent=Math.round(v)}
const WRN={};function warn(k,c,m){if(c&&!WRN[k]){WRN[k]=1;say(m)}if(!c)WRN[k]=0}
//#### MODULO: v0.2: pad, minimappa, vita dal vivo, scenografia ####

EFF.mendica=[.2,-.5];REPG.mendica={rispetto:-1};
const CARTS=[[640,421,34,16],[1250,421,36,16],[1700,421,34,16]];
const MANH=[[420,595],[1210,595],[905,330],[905,820]],CHIMS=[];
const JOY={x:0,y:0};
let LIVE=null;const WALK=[],COINS=[],TXT=[];
function stepPlayer(dt){const p=S.p,mag=Math.hypot(JOY.x,JOY.y);P.mv=false;
 if(mag>.18){P.path=[];P.goal=null;const sp=(p.energy<10||p.health<20?58:100)*Math.min(1,mag)*(mag>.92?1.32:1)*(1-p.alc/300);
  moveFree(JOY.x/mag*sp*dt,JOY.y/mag*sp*dt);P.fx=JOY.x;P.fy=JOY.y;P.mv=true;P.ph+=dt*(7+sp/18);return}
 let bud=(p.energy<10||p.health<20?58:96)*dt;
 while(bud>0&&P.path.length){const q=P.path[0],ex=q[0]-p.x,ey=q[1]-p.y,e=Math.hypot(ex,ey);P.mv=true;
  if(e<=bud){p.x=q[0];p.y=q[1];bud-=e;P.path.shift()}else{p.x+=ex/e*bud;p.y+=ey/e*bud;bud=0}if(e>.5){P.fx=ex;P.fy=ey}}
 if(P.mv)P.ph+=dt*10;
 if(!P.path.length&&P.goal){const g=P.goal;P.goal=null;if(g.type==='b')openPlace(g.id);else if(g.type==='n')talkTo(g.id)}}
function closePanel(q){CUR=null;PN=null;['pn','stp','mp'].forEach(i=>$(i).style.display='none');if(!ACT)$('bd').style.display='none';if(!q)Save.write(S)}
function bindInput(){const pad=$('pad'),kn=$('knob');let id=null;const R=44;
 const set=e=>{const r=pad.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const l=Math.hypot(dx,dy);if(l>R){dx*=R/l;dy*=R/l}kn.style.transform='translate('+dx+'px,'+dy+'px)';JOY.x=dx/R;JOY.y=dy/R};
 pad.addEventListener('pointerdown',e=>{id=e.pointerId;try{pad.setPointerCapture(id)}catch(x){}set(e)});
 pad.addEventListener('pointermove',e=>{if(e.pointerId===id)set(e)});
 const end=e=>{if(e.pointerId===id){id=null;JOY.x=JOY.y=0;kn.style.transform='translate(0,0)'}};
 pad.addEventListener('pointerup',end);pad.addEventListener('pointercancel',end);
 const K={};const kj=()=>{if(id!==null)return;const x=(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0),y=(K.s||K.arrowdown?1:0)-(K.w||K.arrowup?1:0),l=Math.hypot(x,y)||1;JOY.x=x/l;JOY.y=y/l};
 addEventListener('keydown',e=>{K[e.key.toLowerCase()]=1;kj()});addEventListener('keyup',e=>{K[e.key.toLowerCase()]=0;kj()});
 $('bZ').onclick=()=>{Z=ZS[(ZS.indexOf(Z)+1)%ZS.length]};addEventListener('resize',resize);
 $('mm').onclick=()=>{if(started&&!PN&&!ACT&&!LIVE)openBigMap()}}

$('mpx').onclick=()=>closePanel();

//#### MODULO: minimappa e mappa grande ####

function pathLen(pa){let l=0,x=S.p.x,y=S.p.y;for(const q of pa){l+=Math.hypot(q[0]-x,q[1]-y);x=q[0];y=q[1]}return l}
function goPlace(b){closePanel(true);goTo(b.door[0],b.door[1],{type:'b',id:b.id})}
function openBigMap(){const c=$('bm'),g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.drawImage(MAP,0,0,WW*SC,WH*SC,0,0,c.width,c.height);
 const sx=c.width/WW,sy=c.height/WH,p=S.p,list=BLD.filter(b=>b.it&&PLC[b.id]);
 list.forEach((b,i)=>{const x=b.door[0]*sx,y=b.door[1]*sy;g.fillStyle=(S.fl.hm&&S.fl.hm.b===b.id)?'#4caf50':isOpen(b.id)?'#d2aa55':'#8a8a8a';g.strokeStyle='#14110d';g.lineWidth=2;g.beginPath();g.arc(x,y,9,0,6.3);g.fill();g.stroke();g.fillStyle='#14110d';g.font='bold 11px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillText(String(i+1),x,y+.5)});
 g.fillStyle='#c0392b';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(p.x*sx,p.y*sy,7,0,6.3);g.fill();g.stroke();
 $('bm').onclick=e=>{const r=c.getBoundingClientRect(),wx=(e.clientX-r.left)/r.width*WW,wy=(e.clientY-r.top)/r.height*WH;let best=null,bd=55;for(const b of list){const d=Math.hypot(b.door[0]-wx,b.door[1]-wy);if(d<bd){bd=d;best=b}}
  if(best)goPlace(best);else{closePanel(true);goTo(wx,wy,null)}};
 const o=$('mpl');o.innerHTML='';
 list.map((b,i)=>({b,i,l:pathLen(findPath(p.x,p.y,b.door[0],b.door[1]))})).sort((a,c2)=>a.l-c2.l).forEach(it=>{const bt=document.createElement('button'),sec=Math.round(it.l/100);
  bt.textContent=(it.i+1)+'. '+((S.fl.hm&&S.fl.hm.b===it.b.id)?'🏠 La tua casa':it.b.n.replace(/ ·.*/,''))+' · '+(isOpen(it.b.id)?'aperto':'chiuso')+' · circa '+(sec<60?sec+' s':Math.round(sec/60)+' min')+' a piedi';bt.onclick=()=>goPlace(it.b);o.appendChild(bt)});
 PN={title:'mappa',opts:[]};$('mp').style.display='block';$('bd').style.display='block';$('mp').scrollTop=0}

//#### MODULO: vita dal vivo: elemosina e riposo in strada, con passanti veri ####

const WTYPES=[
 {k:'operaio',w:28,give:.22,ins:.06,oth:0,a:[1,2],fem:0,coats:['#6a5a4a','#5a5a60','#7a6a50','#4a5a6a'],hat:.8},
 {k:'signora',w:22,give:.2,ins:.1,oth:0,a:[1,4],fem:1,coats:['#8a5a6a','#5a6a8a','#7a7a5a','#6a4a5a'],hat:0},
 {k:'signore',w:18,give:.1,ins:.18,oth:0,a:[2,5],fem:0,coats:['#2c3440','#3a3a40','#4a3a2a'],hat:1,tie:1},
 {k:'ragazzo',w:12,give:.08,ins:.1,oth:.35,a:[1,1],fem:0,coats:['#7a6a4a','#6a7a6a'],hat:.5},
 {k:'ubriaco',w:6,give:.22,ins:.3,oth:0,a:[1,5],fem:0,coats:['#5a4a3a'],hat:.7},
 {k:'prete',w:3,give:.6,ins:0,oth:0,a:[3,5],fem:0,coats:['#1c1c1c'],hat:0},
 {k:'agente',w:4,give:0,ins:0,oth:.6,a:[0,0],fem:0,coats:['#1f2f4a'],hat:1}];
const pk=a=>a[Math.floor(Math.random()*a.length)];
function pickW(){let t=WTYPES.reduce((s2,x)=>s2+x.w,0)*Math.random();for(const x of WTYPES){t-=x.w;if(t<=0)return x}return WTYPES[0]}
function mkStyle(T){const st={coat:pk(T.coats),hair:pk(['#2a2018','#3a2a1c','#5a4a3a','#8a8a8a','#181210']),skin:pk(['#d9a87c','#e0b894','#d4a070','#e4be9c','#dcb490']),pants:T.k==='agente'?'#1f2f4a':pk(['#33363c','#4a4238','#2a2d33']),fem:T.fem};
 if(!T.fem&&Math.random()<T.hat)st.hat=T.k==='agente'?'#1f2f4a':pk(['#4a4036','#3a3a3a','#55483c','#2a2a2a']);
 if(T.tie)st.tie='#6a2a2a';if(T.k==='agente')st.band='#d2aa55';if(T.k==='prete'){st.hair='#8a8a8a';st.hat='#1c1c1c'}return st}
function spotInfo(){const p=S.p;let best={d:1e9,axis:'x',c:0};
 for(const y of HS){const d=Math.abs(p.y-(y+35));if(d<best.d)best={d,axis:'x',c:y+35}}
 for(const x of VS){const d=Math.abs(p.x-(x+35));if(d<best.d&&p.y>QY&&p.y<1000)best={d,axis:'y',c:x+35}}return best}
function foot(p){if(Math.hypot(p.x-905,p.y-595)<170)return 1.7;if(Math.hypot(p.x-480,p.y-790)<150)return 1.35;if(Math.hypot(p.x-1057,p.y-415)<150)return 1.25;return 1}
function updLive(){const L=LIVE;if(!L)return;const h=((S.t-L.t0)/60).toFixed(1);$('apt').textContent=(L.kind==='beg'?'Chiedi l’elemosina':'Riposi')+' · '+h+' h'+(L.kind==='beg'?' · raccolto '+fmt(L.got):'')}
function endLive(why){const L=LIVE;if(!L)return;LIVE=null;$('ap').style.display='none';$('apb').style.display='block';$('apx').textContent='Interrompi';$('pad').style.display='block';
 const h=((S.t-L.t0)/60).toFixed(1);
 if(L.kind==='beg'){const w=Object.keys(L.wit);if(w.length&&L.n>0)rumor('mendica',S.name+' chiede l’elemosina per strada.',w,0);
  if(why==='agente'){S.heat+=4;note('L’agente ti manda via. Hai raccolto '+fmt(L.got)+'.')}else note('Dopo '+h+' ore hai raccolto '+fmt(L.got)+' da '+L.n+' passanti.')}
 else{if((hour()>=22||hour()<5)&&Math.random()<.35&&S.p.money>0){const l=S.p.money;S.p.money=0;note('Ti svegli: qualcuno ti ha rubato '+fmt(l)+'.')}else note('Hai riposato '+h+' ore all’aperto.')}
 Save.write(S)}
function spawnWalker(){const L=LIVE,p=S.p,dir=Math.random()<.5?1:-1,T=pickW();let ax,ay,bx,by;
 if(L.axis==='x'){const lat=(L.c>p.y?1:-1)*(8+Math.random()*28);ax=p.x-dir*380;bx=p.x+dir*380;ay=by=p.y+lat}
 else{const lat=(L.c>p.x?1:-1)*(8+Math.random()*28);ay=p.y-dir*380;by=p.y+dir*380;ax=bx=p.x+lat}
 ax=clamp(ax,30,WW-30);bx=clamp(bx,30,WW-30);ay=clamp(ay,QY+10,985);by=clamp(by,QY+10,985);
 const path=findPath(ax,ay,bx,by);if(!path.length)return;
 WALK.push({x:ax,y:ay,path,type:T,st:mkStyle(T),sp:52+Math.random()*30,ph:0,fx:1,fy:0,done:0})}
function throwCoin(from,a){COINS.push({fx:from.x,fy:from.y-20,a,t:0})}
function react(w){const L=LIVE,T=w.type,p=S.p;L.n++;if(L.kind!=='beg')return;
 const pity=1+clamp((30-aspetto())/120,-.3,.4),give=T.give*pity*(S.rep.notorieta>20?.6:1),ins=T.ins*(1+Math.max(0,S.rep.notorieta)/60),r=Math.random();
 const say2=t=>TXT.push({o:w,text:t,t:2.6});
 if(T.k==='agente'){if(r<T.oth){say2('Circolare! Qui non si chiede.');L.kick=1.5}else say2('Lavorare, ci vuole.');return}
 if(r<give){const a=T.a[0]+Math.floor(Math.random()*(T.a[1]-T.a[0]+1));say2(T.k==='prete'?'Dio ti benedica, figliolo.':pk(['Tieni, amico.','Dio ti aiuti.','Per un pasto.','Non è molto…']));throwCoin(w,a);
  if(T.k==='prete'){S.p.food=cl(S.p.food+10);note('Il prete ti lascia anche un tozzo di pane.')}return}
 if(r<give+ins){say2(pk(['Vai a lavorare!','Fannullone!','Che vergogna…','Levati dai piedi!','Straccione!','Qui non si chiede!']));S.rep.rispetto=clamp(S.rep.rispetto-.2,-30,100);return}
 if(r<give+ins+T.oth&&T.k==='ragazzo'){if(Math.random()<.5)say2('Ah ah! Pezzente!');else{say2('Piglia!');S.p.health=cl(S.p.health-1);TXT.push({o:{x:p.x,y:p.y-24},text:'-1 salute',t:1.6,fl:1})}return}
 if(T.k==='ubriaco'&&Math.random()<.4)say2('Hic… buonanotte!')}
function knownReact(id){const n=S.npc[id],L=LIVE;L.wit[id]=1;const say2=t=>TXT.push({o:n,text:t,t:2.8}),give=(a,t)=>{say2(t);throwCoin(n,a)};
 switch(id){
  case'rosa':give(3,'Poverino… tieni.');if(Math.random()<.6){S.p.food=cl(S.p.food+12);trustAdd('rosa',.3);note('Rosa ti lascia anche un pezzo di pane.')}break;
  case'vito':give(2,'Fatti vedere all’alba.');break;
  case'assunta':give(5,'Vieni al Circolo, figliolo.');break;
  case'nino':say2('Passa dal bar: una minestra te la do.');break;
  case'lucia':give(2,'Mi dispiace…');break;
  case'tommaso':give(1,'Ho solo questo.');break;
  case'anselmo':give(4,'Dio ti benedica.');break;
  case'gino':say2('Guardate il pezzente!');trustAdd('gino',-.2);S.rep.rispetto=clamp(S.rep.rispetto-.5,-30,100);break;
  case'brannigan':if(Math.random()<.6){say2('Circolare! Qui non si chiede.');L.kick=1.5}else say2('Ti tengo d’occhio.');break;
  case'salvo':say2(S.rank>=2?'Non ti ci vedo, qui.':'…');break;
  default:break}}
function liveTick(dt){const L=LIVE,m=dt*CFG.mps*5,p=S.p;adv(m,false);for(const id in NPCD)stepNpc(id,dt);
 L.next-=dt;if(L.next<=0){spawnWalker();L.next=(3+Math.random()*4.5)/L.traffic}
 if(L.kind==='rest')p.energy=cl(p.energy+m*.18);else p.energy=cl(p.energy-m*.01);
 if(L.kind==='beg')for(const id in NPCD){const n=S.npc[id];if(n.in||NPCD[id].amb||L.seen[id])continue;if(Math.hypot(n.x-p.x,n.y-p.y)<46){L.seen[id]=1;knownReact(id)}}
 if(L.kick>0){L.kick-=dt;if(L.kick<=0){endLive('agente');return}}
 updLive();if(S.t-L.t0>=180||p.food<4){endLive('fine')}}
function streetCfg(){const o=[],nearPlaza=Math.hypot(S.p.x-905,S.p.y-595)<130;
 o.push(btn('Chiedi l’elemosina sul ciglio della strada',()=>{closePanel(true);startLive('beg');return null}));
 o.push(btn('Siediti a riposare sul bordo della strada',()=>{closePanel(true);startLive('rest');return null}));
 if(nearPlaza)o.push(btn('Lavati alla fontana',()=>{S.p.hyg=cl(S.p.hyg+22);S.p.energy=cl(S.p.energy-1);say('Acqua gelida, ma ti fa bene.');return null}));
 return{title:'Azioni in strada',text:'Ashport non ti deve niente. Per chiedere l’elemosina devi stare dove passa gente: vicino alla piazza, alla chiesa o al bar si raccoglie di più.',opts:o}}

//#### MODULO: tram, piccioni, monete, fumetti ####

const PIG=[];for(let i=0;i<9;i++)PIG.push({x:905+(Math.random()-.5)*160,y:640+(Math.random()-.5)*60,tx:905,ty:640,fly:0,wait:Math.random()*3});
function stepPig(dt){const ents=[[S.p.x,S.p.y]];for(const w of WALK)ents.push([w.x,w.y]);for(const id in S.npc){const n=S.npc[id];if(!n.in)ents.push([n.x,n.y])}
 for(const b of PIG){let sc=false;for(const q of ents)if(Math.hypot(q[0]-b.x,q[1]-b.y)<34){sc=true;break}
  if(sc&&b.fly<=0){b.fly=1.1;const a=Math.random()*6.28;b.tx=clamp(b.x+Math.cos(a)*110,780,1030);b.ty=clamp(b.y+Math.sin(a)*70,500,700)}
  if(b.fly>0){b.fly-=dt;b.x+=(b.tx-b.x)*dt*2.2;b.y+=(b.ty-b.y)*dt*2.2}
  else{b.wait-=dt;if(b.wait<=0){b.wait=1+Math.random()*3;b.tx=clamp(b.x+(Math.random()-.5)*30,780,1030);b.ty=clamp(b.y+(Math.random()-.5)*20,500,700)}b.x+=(b.tx-b.x)*dt*1.2;b.y+=(b.ty-b.y)*dt*1.2}}}
function stepWalkers(dt){const p=S.p;for(let i=WALK.length-1;i>=0;i--){const w=WALK[i];let bud=w.sp*dt;
 while(bud>0&&w.path.length){const q=w.path[0],ex=q[0]-w.x,ey=q[1]-w.y,e=Math.hypot(ex,ey);if(e<=bud){w.x=q[0];w.y=q[1];bud-=e;w.path.shift()}else{w.x+=ex/e*bud;w.y+=ey/e*bud;bud=0}if(e>.5){w.fx=ex;w.fy=ey}}
 w.ph+=dt*9;if(LIVE&&!w.done&&Math.hypot(w.x-p.x,w.y-p.y)<46){w.done=1;react(w)}
 if(!w.path.length)WALK.splice(i,1)}}
function stepFx(dt){stepPig(dt);
 for(let i=COINS.length-1;i>=0;i--){const c=COINS[i];c.t+=dt/.6;if(c.t>=1){const p=S.p;p.money+=c.a;S.cnt.earned+=c.a;if(LIVE)LIVE.got+=c.a;TXT.push({o:{x:p.x,y:p.y-26},text:'+'+c.a+'¢',t:1.8,fl:1});if(Math.random()<.5)TXT.push({o:p,text:'Grazie…',t:1.8});COINS.splice(i,1)}}
 for(let i=TXT.length-1;i>=0;i--){const t=TXT[i];t.t-=dt;if(t.fl)t.o.y-=14*dt;if(t.t<=0)TXT.splice(i,1)}}
function bubble(c,x,y,t,al){c.font='bold 10.5px Georgia';c.textAlign='center';const w=c.measureText(t).width+12;c.globalAlpha=al;
 c.fillStyle='#f4ecd4';rr(c,x-w/2,y-18,w,17,6);c.fill();c.strokeStyle='#3a2e1c';c.lineWidth=1;c.stroke();
 c.beginPath();c.moveTo(x-3,y-1);c.lineTo(x+1,y+5);c.lineTo(x+3,y-1);c.fillStyle='#f4ecd4';c.fill();c.fillStyle='#2a1c10';c.fillText(t,x,y-6);c.globalAlpha=1}
function drawFx(c,now){
 if(P.path.length){c.strokeStyle='rgba(210,170,85,.9)';c.lineWidth=2.5;c.setLineDash([6,6]);c.beginPath();c.moveTo(S.p.x,S.p.y);for(const q of P.path)c.lineTo(q[0],q[1]);c.stroke();c.setLineDash([]);
  const e=P.path[P.path.length-1];c.fillStyle='#d2aa55';c.beginPath();c.arc(e[0],e[1],5+Math.sin(now/200)*1.5,0,6.3);c.fill()}
 for(const ch of CHIMS)for(let k=0;k<4;k++){const ph=((now/2400)+k/4+ch[2])%1;c.fillStyle='rgba(205,203,196,'+(.2*(1-ph))+')';c.beginPath();c.arc(ch[0]+6+ph*22,ch[1]-ph*44,2+ph*6,0,6.3);c.fill()}
  for(const mh of MANH)for(let k=0;k<3;k++){const ph=((now/3200)+k/3+mh[0]*.001)%1;c.fillStyle='rgba(220,220,214,'+(.16*(1-ph))+')';c.beginPath();c.arc(mh[0]+Math.sin(ph*5+k)*3,mh[1]-ph*34,2.5+ph*8,0,6.3);c.fill()}
  drawRoofItems(c,now);
 for(const m of MANH)for(let k=0;k<3;k++){const ph=((now/2200)+k/3+m[0]*.01)%1;c.fillStyle='rgba(235,235,230,'+(.3*(1-ph))+')';c.beginPath();c.arc(m[0]+Math.sin(ph*5+k)*4,m[1]-ph*34,3+ph*8,0,6.3);c.fill()}
 for(const b of PIG){c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(b.x+1,b.y+1,4,2,0,0,6.3);c.fill();const y=b.y-(b.fly>0?6+Math.sin(now/60)*2:0);
  c.fillStyle='#7c7c84';c.beginPath();c.ellipse(b.x,y-3,4,2.6,0,0,6.3);c.fill();c.fillStyle='#a4a4ac';c.beginPath();c.arc(b.x+(b.tx>b.x?3:-3),y-5,1.8,0,6.3);c.fill();
  if(b.fly>0){c.fillStyle='rgba(120,120,128,.8)';c.beginPath();c.ellipse(b.x,y-4+Math.sin(now/40)*2,6,1.6,0,0,6.3);c.fill()}}
 for(const k of COINS){const p=S.p,x=k.fx+(p.x-k.fx)*k.t,y=k.fy+((p.y-16)-k.fy)*k.t-26*Math.sin(Math.PI*k.t);c.fillStyle='#f0d070';c.strokeStyle='#8a6a20';c.lineWidth=1;c.beginPath();c.arc(x,y,2.6,0,6.3);c.fill();c.stroke()}
 for(const t of TXT){const o=t.o;if(t.fl){c.font='bold 13px Georgia';c.textAlign='center';c.lineWidth=3;c.strokeStyle='rgba(20,14,8,.8)';c.strokeText(t.text,o.x,o.y);c.fillStyle=t.text[0]==='-'?'#e07060':'#f0d070';c.fillText(t.text,o.x,o.y)}
  else bubble(c,o.x,o.y-42,t.text,Math.min(1,t.t*2))}}

//#### MODULO: scenografia aggiuntiva sulla mappa statica ####

function paintExtra(){const g=MAP.getContext('2d'),R=rngf(23);
 g.fillStyle='rgba(30,28,24,.35)';for(let x=0;x<WW;x+=14)g.fillRect(x,944,6,22);
 g.fillStyle='#9a9a96';g.fillRect(0,946,WW,1.6);g.fillRect(0,964,WW,1.6);g.fillStyle='rgba(255,255,255,.22)';g.fillRect(0,946,WW,.6);g.fillRect(0,964,WW,.6);
 for(const m of MANH){g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.arc(m[0],m[1],9,0,6.3);g.fill();g.strokeStyle='#4a4a46';g.lineWidth=1;g.beginPath();g.arc(m[0],m[1],7,0,6.3);g.stroke();for(let i=-4;i<=4;i+=3){g.beginPath();g.moveTo(m[0]-5,m[1]+i);g.lineTo(m[0]+5,m[1]+i);g.stroke()}}
 for(const ay of[404,774])for(const ab of[[340,870],[940,1470],[1540,1800],[0,270]])for(let x=ab[0]+40;x<ab[1]-60;x+=150+Math.floor(R()*50)){const y=ay+12+R()*8,len=60+R()*30;g.strokeStyle='rgba(30,25,20,.6)';g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+len,y+3);g.stroke();for(let k=0;k<5;k++){g.fillStyle=['#e8e0d0','#b8473a','#4a6a8a','#d8c070','#f0f0e8'][Math.floor(R()*5)];g.fillRect(x+4+k*(len/5.5),y+1,7,9+R()*5)}}
 for(const c of CARTS){g.fillStyle='rgba(0,0,0,.3)';g.fillRect(c[0]+4,c[1]+4,c[2],c[3]);g.fillStyle='#14110d';g.fillRect(c[0]+4,c[1]-2,6,3);g.fillRect(c[0]+c[2]-10,c[1]-2,6,3);g.fillRect(c[0]+4,c[1]+c[3]-1,6,3);g.fillRect(c[0]+c[2]-10,c[1]+c[3]-1,6,3);
  g.fillStyle='#7a5a34';g.fillRect(c[0],c[1],c[2],c[3]);g.fillStyle='#5a3e22';g.fillRect(c[0],c[1],c[2],2);
  for(let i=0;i<9;i++){g.fillStyle=['#b8473a','#d8a030','#6a9a3a'][i%3];g.beginPath();g.arc(c[0]+5+(i%5)*6,c[1]+5+Math.floor(i/5)*6,2.7,0,6.3);g.fill()}
  for(let cy=Math.floor(c[1]/CELL);cy<=Math.floor((c[1]+c[3])/CELL);cy++)for(let cx=Math.floor(c[0]/CELL);cx<=Math.floor((c[0]+c[2])/CELL);cx++)if(cx>=0&&cy>=0&&cx<GW&&cy<GH)grid[cy*GW+cx]=0}
 for(const b of BLD){if(!b.it)continue;const dx=b.door[0],fy=b.y+b.h+FH;
  [-46,46].forEach(o=>{const x=dx+o,y=fy+7;g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(x+2,y+2,7,3,0,0,6.3);g.fill();
   if(b.id==='bar'||b.id==='officina'||b.id==='magazzino'){g.fillStyle='#6a4a28';g.beginPath();g.arc(x,y-2,6,0,6.3);g.fill();g.strokeStyle='#2a1a0c';g.lineWidth=1.2;g.beginPath();g.arc(x,y-2,4,0,6.3);g.stroke()}
   else{g.fillStyle='#8a4a2a';g.beginPath();g.arc(x,y,5,0,6.3);g.fill();g.fillStyle='#3f7a3a';for(let k=0;k<4;k++){g.beginPath();g.arc(x+Math.cos(k*1.6)*3,y-3+Math.sin(k*1.6)*2,2.6,0,6.3);g.fill()}g.fillStyle=['#d8a030','#c04040','#e8e0d0'][b.x%3];g.beginPath();g.arc(x,y-4,1.6,0,6.3);g.fill()}})}
 const ch=[['bar',40,14],['panetteria',28,16],['officina',180,10],['pensione',60,12],['magazzino',260,12],['circolo',30,14]];
 ch.forEach((q,i)=>{const b=BI[q[0]],x=b.x+q[1],y=b.y+q[2];g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x+4,y+4,13,13);g.fillStyle='#74503e';g.fillRect(x,y,13,13);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x,y,13,2);g.fillStyle='#241810';g.fillRect(x+3,y+3,7,7);CHIMS.push([x,y,i*.17])})}

//#### MODULO: AVVIO E CICLO ####

function begin(s,offline){S=s;if(offline&&!S.act){const a=Math.min((Date.now()-S.saved)/60000*20,CFG.offCap);if(a>5){adv(a,true);setTimeout(()=>say('Sei stato via: il mondo è avanzato di '+Math.round(a/60)+' ore, con protezione.'),600)}}
 try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}famSync();if(S.fl.tl){const T=S.fl.tl;T.last=T.lb=0;T.nextLb=RNOW()+9000;if(T.until)T.until=RNOW()+16000}initNpcs();if(S.act){ACT=S.act;showAct()}started=true;$('intro').style.display='none';cam.x=S.p.x-300;cam.y=S.p.y-200;
 if(!offline&&firstRunHint())setTimeout(()=>say('Muoviti con il joystick. Vicino a una porta compare «Entra»: toccalo. «Azioni» mostra cosa puoi fare qui.'),800);
 setInterval(()=>Save.write(S),6000);addEventListener('visibilitychange',()=>{if(document.hidden)Save.write(S)});addEventListener('pagehide',()=>Save.write(S))}

//#### MODULO: v0.3: città viva ####

const ob=btn,cvx=(who,lines,opts)=>({title:who,text:Array.isArray(lines)?lines.join('\n\n'):lines,opts:opts||[]}),ex=(who,me,lines,opts)=>cvx(who,['Tu: «'+me+'»'].concat(lines),opts);
const HC=[225,595,955],VC=[305,905,1505,1885],LO=20;

//#### MODULO: cittadini con nome (la folla di Ashport) ####

for(let i=1;i<=6;i++)delete NPCD['a'+i];
const CITD=[
 {id:'c1',n:'Giuseppina',r:'lavandaia',fem:1,tone:'gentile',coat:'#7a6a8a',hair:'#4a3a2a',skin:'#e4be9c'},
 {id:'c2',n:'Calogero',r:'venditore di castagne',tone:'chiacchierone',coat:'#6a5a3a',hair:'#3a2a1c',skin:'#d4a070',hat:'#4a4036'},
 {id:'c3',n:'Mimì',r:'stiratrice',fem:1,tone:'sospettosa',coat:'#8a5a5a',hair:'#2a1c14',skin:'#e0b894'},
 {id:'c4',n:'Ettore',r:'ferroviere',tone:'rude',coat:'#3a4a5a',hair:'#2a2018',skin:'#d9a87c',hat:'#2a3a4a',pants:'#2a2a30'},
 {id:'c5',n:'Concetta',r:'casalinga',fem:1,tone:'triste',coat:'#4a4a52',hair:'#5a5a5a',skin:'#dcb490'},
 {id:'c6',n:'Rocco',r:'scaricatore',tone:'rude',coat:'#6a5a4a',hair:'#181210',skin:'#d4a070',hat:'#3a3a3a'},
 {id:'c7',n:'Pina',r:'cameriera',fem:1,tone:'gentile',coat:'#5a7a8a',hair:'#3a2a1c',skin:'#e4be9c'},
 {id:'c8',n:'Don Gaetano',r:'commerciante in pensione',tone:'chiacchierone',coat:'#4a4040',hair:'#8a8a8a',skin:'#dcb490',hat:'#2a2a2a',tie:'#6a2a2a'},
 {id:'c9',n:'Teresa',r:'operaia',fem:1,tone:'sospettosa',coat:'#6a6a5a',hair:'#2a2018',skin:'#d9a87c'},
 {id:'c10',n:'Turi',r:'lustrascarpe',tone:'chiacchierone',coat:'#7a6a4a',hair:'#3a2a1c',skin:'#d4a070',hat:'#5a4a3a'},
 {id:'c11',n:'Mr Hargrove',r:'impiegato di banca',tone:'sdegnoso',coat:'#2c3038',hair:'#6a5a4a',skin:'#e8c8a8',hat:'#1c1c1c',tie:'#3a3a6a',pants:'#2c3038'},
 {id:'c12',n:'Miss Doyle',r:'maestra',fem:1,tone:'gentile',coat:'#5a6a7a',hair:'#8a5a3a',skin:'#f0d0b8'},
 {id:'c13',n:'Leo',r:'garzone di bottega',tone:'gentile',coat:'#7a7a6a',hair:'#2a2018',skin:'#dcb490',hat:'#4a4036'},
 {id:'c14',n:'Nonna Carmela',r:'vedova',fem:1,tone:'chiacchierone',coat:'#2a2a2e',hair:'#9a9a9a',skin:'#d8b890'},
 {id:'c15',n:'Isidoro',r:'reduce di guerra',tone:'triste',coat:'#5a5a4a',hair:'#4a4a4a',skin:'#d0a880',hat:'#4a4a3a'},
 {id:'c16',n:'Bruno',r:'bulletto',tone:'rude',coat:'#6a4a3a',hair:'#181210',skin:'#e0b894',hat:'#2a2a2a'}];
CITD.forEach((c,i)=>{NPCD[c.id]={n:c.n,r:c.r,cit:1,tone:c.tone,st:{coat:c.coat,hair:c.hair,skin:c.skin,fem:c.fem||0,pants:c.pants||'#33363c',hat:c.hat||0,tie:c.tie||0},sch:'wander',wi:i+1}});
NPCD.brannigan.cop=1;
NPCD.doyle={n:'Agente Doyle',r:'poliziotto di quartiere',cop:1,st:{coat:'#1f2f4a',hair:'#5a3a20',skin:'#e0b894',pants:'#1f2f4a',hat:'#1f2f4a',band:'#d2aa55'},sch:'patrol2'};
const PATROL2=['porto','alleyC','sagrato','banchina','molo','piazza2'];
const COP={brannigan:{mode:'patrol',lost:0,t:0},doyle:{mode:'patrol',lost:0,t:0}};
[[380,550],[520,550],[660,550],[780,550],[1000,550],[1100,550],[1210,550],[1330,550],[1420,550],[1600,550],[1720,550],[100,550],[200,550],
 [400,430],[760,430],[1000,430],[1400,430],[1600,430],[100,430],[400,800],[760,800],[1000,800],[1400,800],[1650,800],[100,800],
 [400,923],[1000,923],[1400,923],[870,640],[940,640],[870,545],[940,545],[2100,430],[2100,550],[2100,800],[2200,923]].forEach((q,i)=>{SP['s'+i]=q;SPK.push('s'+i)});
function initNpcs(){for(const id of Object.keys(S.npc))if(!NPCD[id])delete S.npc[id];
 for(const id in NPCD){if(!S.npc[id]){const w=want(id);S.npc[id]={x:w.pt[0],y:w.pt[1],in:w.in,trust:0,mem:[],know:{},met:0,pk:null,path:[],wallet:Math.round(5+Math.random()*130)}}
  else{const n=S.npc[id];n.path=[];n.pk=null;if(n.wallet===undefined)n.wallet=Math.round(5+Math.random()*130)}}
 for(const k in COP)COP[k]={mode:'patrol',lost:0,t:0}}

//#### MODULO: polizia: pattuglie, allarme, inseguimento, arresto ####

let CHASE=0;
function say2(o,t,s){TXT.push({o,text:t,t:s||2.6})}
function startChase(id){const c=COP[id],n=S.npc[id];if(c.mode==='chase')return;c.mode='chase';c.lost=0;c.t=0;n.in=null;say2(n,pk(['Alt! Fermo lì!','Fermati, in nome della legge!','Ehi, tu! Ferma!']),2.4);CHASE=1}
function alertCops(x,y,sev){S.heat=clamp(S.heat+sev*10,0,100);S.wanted={until:S.t+300+sev*60,x,y,car:DRIVE&&DRIVE.stolen?DRIVE.col:null,foot:!DRIVE,coat:pStyle().coat};
 for(const id in COP){const n=S.npc[id];if(n.in)continue;const d=Math.hypot(n.x-x,n.y-y);
  if(d<280&&los(n.x,n.y,x,y))startChase(id);else if(d<1100&&COP[id].mode==='patrol'){const c=COP[id];c.mode='respond';c.rx=x;c.ry=y;c.rt=0}}}
const ALERTS=[];
function crime(kind,sev,x,y,text){const wit=witnesses(x,y,170).filter(i=>!NPCD[i].cop),cops=Object.keys(COP).filter(id=>{const n=S.npc[id];return!n.in&&Math.hypot(n.x-x,n.y-y)<240&&los(n.x,n.y,x,y)});
 if(text&&wit.length)rumor(kind,text,wit,sev>=2);
 if(cops.length){alertCops(x,y,sev+1)}else if(wit.length){ALERTS.push({t:4+Math.random()*3,sev,x,y,car:DRIVE&&DRIVE.stolen?DRIVE.col:null,foot:!DRIVE,coat:pStyle().coat});for(const id of wit.slice(0,2))say2(S.npc[id],pk(['Al ladro!','Polizia!','Aiuto!','Ehi, voi! L’ho visto!']),2.4)}
 return{wit,cops}}
function stepAlerts(dt){for(let i=ALERTS.length-1;i>=0;i--){const a=ALERTS[i];a.t-=dt;if(a.t<=0){reportCrime(a);ALERTS.splice(i,1)}}}
function stepCop(id,dt){const n=S.npc[id],c=COP[id],p=S.p;c.t-=dt;
 if(n.in){const b=BI[n.in];n.x=b.door[0];n.y=b.door[1];n.in=null}
 const ch=c.mode==='chase',lk=ch&&c.lost>1.2&&c.lx!==undefined,tx=lk?c.lx:ch?p.x:c.rx,ty=lk?c.ly:ch?p.y:c.ry;
 if(c.t<=0){c.t=.55;n.path=findPath(n.x,n.y,tx,ty)}
 let bud=(c.mode==='chase'?116:98)*dt,mv=false;
 while(bud>0&&n.path.length){const q=n.path[0],ex2=q[0]-n.x,ey=q[1]-n.y,e=Math.hypot(ex2,ey);mv=true;
  if(e<=bud){n.x=q[0];n.y=q[1];bud-=e;n.path.shift()}else{n.x+=ex2/e*bud;n.y+=ey/e*bud;bud=0}if(e>.5){n.fx=ex2;n.fy=ey}}
 n.mv=mv;if(mv)n.ph=(n.ph||0)+dt*11;
 const d=Math.hypot(n.x-p.x,n.y-p.y),see=(p.roof?d<48:p.hid?d<45:d<320)&&los(n.x,n.y,p.x,p.y);
 if(c.mode==='chase'){if(see){c.lost=0;c.lx=p.x;c.ly=p.y}else c.lost+=dt*(p.roof?1.8:(p.hid&&d>40)?4:(inAlley()?2:1));
  if(c.lost>14){c.mode='patrol';n.pk=null;n.path=[];say2(n,'Dove è finito?',2);if(!Object.values(COP).some(q=>q.mode==='chase'))CHASE=0}
  else if(d<26&&!p.roof&&!PN&&!ACT&&!RIDE){P.path=[];JOY.x=JOY.y=0;busted(id)}}
 else{c.rt=(c.rt||0)+dt;if(see&&copKnows(id))startChase(id);else if(see&&d<150&&copStopOk(id))copStop(id);else if(Math.hypot(n.x-tx,n.y-ty)<30||c.rt>40){c.mode='patrol';n.pk=null}}}
function busted(id){const driving=!!DRIVE;if(driving)DRIVE.v=0;
 openPanel(cvx('Agente '+NPCD[id].n.replace('Agente ',''),[driving?'La volante ti blocca. L’agente spalanca la portiera: «Fuori. Subito.»':'L’agente ti afferra per il braccio. «Adesso mi segui, amico. Niente scherzi.»'],arrestOpts(id)))}
function arrestOpts(id){const fine=Math.min(S.p.money,Math.round(40+S.heat*2.5)),o2=[];
 o2.push(ob('Paga la multa ('+fmt(fine)+')',()=>{S.p.money-=fine;endArrest(false);return ex(NPCD[id].n,'Ecco i soldi.',['«La prossima volta non ti libero così. Sparisci.»'],[])}));
 if(S.p.money>=40)o2.push(ob('Prova a corromperlo (40¢)',()=>{const ok=Math.random()<clamp(.25+S.st.astuzia*.05+(S.rep.paura>15?.1:0),.1,.7);S.p.money-=40;
  if(ok){endArrest(false);S.heat=Math.max(0,S.heat-10);return ex(NPCD[id].n,'Forse possiamo accordarci…',['L’agente intasca i soldi senza guardarti. «Non ti ho mai visto.»'],[])}
  S.heat+=15;S.rep.rispetto-=2;return ex(NPCD[id].n,'Forse possiamo accordarci…',['«Tentata corruzione di pubblico ufficiale, eh?» Ti ammanetta.'],[ob('Segui l’agente',()=>{cell();return null})])}));
 o2.push(ob('Tenta la fuga',()=>{const ok=Math.random()<clamp(.2+S.p.energy/300+S.st.forza*.03,.1,.55);
  if(ok&&!DRIVE){endArrest(true);return ex(NPCD[id].n,'Lasciami!',['Ti divincoli e scatti via. Dietro di te il fischietto trilla.'],[])}
  S.p.health=cl(S.p.health-6);S.p.wound=cl(S.p.wound+8);S.heat+=15;return ex(NPCD[id].n,'Lasciami!',['Un manganello ti prende alla schiena. Cadi.','«Adesso ti insegno io.»'],[ob('Segui l’agente',()=>{cell();return null})])}));
 o2.push(ob('Passa la notte in cella',()=>{cell();return null}));return o2}
function endArrest(flee){for(const k in COP){COP[k].mode='patrol';COP[k].lost=0;S.npc[k].pk=null}CHASE=0;
 if(DRIVE){DRIVE=null;$('ap').style.display='none';$('apb').style.display='block';$('apx').textContent='Interrompi';$('pad').style.display='block'}
 if(!flee)S.heat=Math.max(0,S.heat-20);else{S.heat=Math.min(100,S.heat+10);for(const k in COP){COP[k].mode='chase';COP[k].lost=6}CHASE=1}}
function cell(){endArrest(false);S.heat=Math.max(0,S.heat-30);rumor('arresto',S.name+' è finito in cella.',['brannigan','doyle'],1);
 startAct({label:'Notte in cella…',min:600,sec:10,fx:{food:25,energy:-20},k:'cella'})}
function interrogate(id){const known=S.rum.some(r=>S.npc[id].know[r.id]&&(r.type==='rubato'||r.type==='favore'||r.type==='rissa_vinta'));
 return cvx('Agente '+NPCD[id].n.replace('Agente ',''),['L’agente '+NPCD[id].n.replace('Agente ','')+' ti ferma e si pianta davanti.','«Dov’eri ieri sera? Ho sentito certe cose su di te.»'],[
  ob('«Lavoravo, agente. Chieda in giro.»',()=>{const ok=!known||Math.random()<.35+S.st.astuzia*.05;if(ok){S.heat=Math.max(0,S.heat-6);return ex(NPCD[id].n,'Lavoravo, agente. Chieda in giro.',['Ti studia a lungo. «Va bene. Ma ti tengo d’occhio.»'],[])}S.heat+=10;return ex(NPCD[id].n,'Lavoravo, agente. Chieda in giro.',['«Strano. A me risulta altro.» Ti afferra per la giacca.'],arrestOpts(id))}),
  ob('«Non ho niente da dirle.»',()=>{S.heat+=6;trustAdd(id,-1);return ex(NPCD[id].n,'Non ho niente da dirle.',['«Allora lo diciamo al commissariato.»'],arrestOpts(id))}),
  ob('Offri 20¢ «per il disturbo»',()=>{if(S.p.money<20)return ex(NPCD[id].n,'Per il disturbo…',['«Non hai neanche quello. Fila via.»'],[]);S.p.money-=20;if(Math.random()<.45){S.heat=Math.max(0,S.heat-10);return ex(NPCD[id].n,'Per il disturbo…',['L’agente fa sparire la moneta. «Circolare.»'],[])}S.heat+=12;return ex(NPCD[id].n,'Per il disturbo…',['«Mi offri soldi? Adesso sì che mi incuriosisci.»'],arrestOpts(id))})])}

//#### MODULO: meteo ####

function wet(){const d=day(),h=hour(),r=((d*2654435761)>>>0)%10;if(r>2)return 0;return clamp((h-12)/1.5,0,1)*clamp((20-h)/1.5,0,1)}

//#### MODULO: traffico con semafori, svolte, code ####

const LT={ph:0,t:0},greenFor=a=>a==='h'?LT.ph===0:LT.ph===2;
function stepLights(dt){LT.t+=dt;if(LT.t>=[12,2.5,12,2.5][LT.ph]){LT.t=0;LT.ph=(LT.ph+1)%4}}
const VK={sedan:{len:40,wid:18,vmax:72},taxi:{len:40,wid:18,vmax:78},truck:{len:62,wid:22,vmax:54},van:{len:46,wid:20,vmax:60},cart:{len:54,wid:20,vmax:38},police:{len:42,wid:18,vmax:84}};
const VEH=[];
function addVeh(k,axis,idx,dir,pos,col){const K=VK[k],v={k,axis,idx,dir,len:K.len,wid:K.wid,vmax:K.vmax*(.9+Math.random()*.2),v:K.vmax*.7,col,turn:null,pass:null,x:0,y:0,ang:0,chase:0,ph:Math.random()*6};
 if(axis==='h'){v.y=HC[idx]+(dir>0?LO:-LO);v.x=pos;v.ang=dir>0?0:Math.PI}else{v.x=VC[idx]+(dir>0?-LO:LO);v.y=pos;v.ang=dir>0?Math.PI/2:-Math.PI/2}VEH.push(v);return v}
[['sedan','h',0,1,200,'#2a3a52'],['truck','h',0,-1,1200,'#5a4a2a'],['cart','h',0,1,900,'#7a5a34'],['taxi','h',1,1,500,'#d9b020'],['sedan','h',1,-1,1500,'#5a2a22'],['van','h',1,1,1400,'#e8dcc0'],['police','h',1,-1,300,'#1c1c20'],
 ['sedan','v',0,1,400,'#3a4a3a'],['van','v',0,-1,800,'#7a6a4a'],['taxi','v',1,1,300,'#d9b020'],['truck','v',1,-1,700,'#3a3a40'],['sedan','v',2,1,500,'#6a5a2a'],['sedan','v',2,-1,900,'#2a2a2e'],['cart','v',1,-1,420,'#6a4a2a']].forEach(a=>addVeh(...a));
function angd(a,b){let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d}
function stepCopCar(v,dt){const p=S.p;v.t=(v.t||0)-dt;if(v.t<=0){v.t=.5;v.path=findPath(v.x,v.y,p.x,p.y)}
 let bud=178*dt;while(bud>0&&v.path&&v.path.length){const q=v.path[0],ex2=q[0]-v.x,ey=q[1]-v.y,e=Math.hypot(ex2,ey);if(e<=bud){v.x=q[0];v.y=q[1];bud-=e;v.path.shift()}else{v.x+=ex2/e*bud;v.y+=ey/e*bud;bud=0}if(e>.5)v.ang+=clamp(angd(v.ang,Math.atan2(ey,ex2)),-6*dt,6*dt)}
 v.v=178;const d=Math.hypot(v.x-p.x,v.y-p.y);
 if(d<34&&DRIVE&&!PN){DRIVE.v=0;busted('brannigan')}else if(d<26&&!DRIVE&&!PN&&!ACT&&!RIDE)busted('doyle');
 if(!CHASE||(d>520&&(v.lost=(v.lost||0)+dt)>10)){v.chase=0;v.lost=0;snapLane(v)}}
function snapLane(v){let best=1e9,b=null;for(let i=0;i<3;i++)for(const dir of[1,-1]){const hy=HC[i]+dir*LO,dh=Math.abs(v.y-hy);if(dh<best){best=dh;b={axis:'h',idx:i,dir,y:hy,ang:dir>0?0:Math.PI}}const vx=VC[i]-dir*LO,dv=Math.abs(v.x-vx);if(dv<best){best=dv;b={axis:'v',idx:i,dir,x:vx,ang:dir>0?Math.PI/2:-Math.PI/2}}}
 Object.assign(v,b);v.turn=null;v.pass=null}

//#### MODULO: tram: due linee, fermate, salita, controllore ####

const STOPS=[305,905,1505];
const TR=[{id:'E',x:-200,y:964,dir:1,len:124,sp:50,wait:0,st:-1,riders:0},{id:'W',x:2000,y:946,dir:-1,len:124,sp:50,wait:0,st:-1,riders:0}];
let RIDE=null;
function stepTram(T,dt,peds){if(T.wait>0){T.wait-=dt;return}let stop=false;const fx=T.x+T.dir*T.len/2;
 for(const q of peds){const rx=(q[0]-fx)*T.dir,ry=Math.abs(q[1]-T.y);if(rx>0&&rx<90&&ry<26)stop=true}
 for(const v of VEH){const rx=(v.x-fx)*T.dir,ry=Math.abs(v.y-T.y);if(rx>0&&rx<80&&ry<28)stop=true}
 if(stop)return;const px=T.x;T.x+=T.dir*T.sp*dt;
 for(const sx of STOPS)if((px-sx)*(T.x-sx)<=0&&T.st!==sx){T.wait=9;T.st=sx;T.x=sx}
 if(T.dir>0&&T.x>WW+140){T.x=-200;T.st=-1}if(T.dir<0&&T.x<-140){T.x=WW+200;T.st=-1}}
function tramAt(){const p=S.p;for(const T of TR)if(T.wait>0&&Math.abs(T.x-T.st)<6&&Math.abs(p.x-T.x)<95&&Math.abs(p.y-955)<75)return T;return null}
function boardTram(T,paid){RIDE={t:T,paid,chk:0};P.path=[];$('ap').style.display='block';$('apb').style.display='none';$('apx').textContent='Scendi qui';$('pad').style.display='none';T.riders++;updRide()}
function updRide(){if(!RIDE)return;const T=RIDE.t;$('apt').textContent=T.wait>0?'Il tram è fermo alla fermata. Puoi scendere.':'Sei sul tram'+(RIDE.paid?'':' (senza biglietto)')+'…';$('apx').style.display=T.wait>0?'block':'none'}
function endRide(){const T=RIDE.t;T.riders--;S.p.x=T.x;S.p.y=T.y<955?915:995;RIDE=null;$('ap').style.display='none';$('apb').style.display='block';$('apx').textContent='Interrompi';$('apx').style.display='block';$('pad').style.display='block'}
function rideTick(dt){const T=RIDE.t;S.p.x=T.x;S.p.y=T.y;adv(dt*CFG.mps*1.5,false);for(const id in NPCD)stepNpc(id,dt);
 if(!RIDE.paid&&T.wait>0&&!RIDE.chk&&Math.random()<dt*.8){RIDE.chk=1;rideCtrl();return}if(T.wait<=0)RIDE.chk=0;updRide()}
function rideCtrl(){openPanel(cvx('Controllore',['Un uomo in divisa sale e ti punta il biglietto.','«Biglietto, giovanotto.»'],[
 ob('Paga la multa: 30¢',()=>{if(S.p.money<30){S.heat+=6;return ex('Controllore','Non ho niente…',['«Allora scendi e lascia stare i tram.» Ti spinge fuori.'],[ob('Scendi',()=>{endRide();return null})])}S.p.money-=30;RIDE.paid=1;return ex('Controllore','Ecco la multa.',['Intasca i soldi e ti stacca un biglietto. «La prossima volta paga prima.»'],[])}),
 ob('Scappa dalla porta',()=>{if(Math.random()<.5){endRide();return ex('Controllore','…',['Salti giù dal predellino. Nessuno ti insegue.'],[])}S.p.health=cl(S.p.health-4);endRide();S.heat+=8;return ex('Controllore','…',['Inciampi sul marciapiede. Il controllore grida: «Fermatelo!»'],[])})]))}

//#### MODULO: auto parcheggiate, furto e guida ####

const PARK=[{x:420,y:432,ang:0,col:'#3a4a5a',k:'sedan'},{x:830,y:432,ang:0,col:'#6a2a22',k:'sedan'},{x:1130,y:432,ang:0,col:'#2a2a2e',k:'sedan'},{x:1480,y:432,ang:0,col:'#5a5a3a',k:'van'},{x:560,y:802,ang:0,col:'#4a3a2a',k:'sedan'},{x:1120,y:802,ang:0,col:'#2a3a52',k:'sedan'},{x:1700,y:432,ang:0,col:'#7a6a3a',k:'sedan'},{x:340,y:802,ang:0,col:'#3a3a3e',k:'truck'}];
let DRIVE=null,CRIME=null;
function carNear(){const p=S.p;let b=null,bd=44;for(const c of PARK){if(c.gone)continue;const d=Math.hypot(c.x-p.x,c.y-p.y);if(d<bd){bd=d;b=c}}return b}
function startCarjack(c){P.path=[];CRIME={k:'carjack',c,t:0,dur:4.5};P.fx=c.x>S.p.x?1:-1;P.fy=0;$('pad').style.display='none';$('ap').style.display='block';$('apb').style.display='none';$('apx').textContent='Lascia perdere';$('apt').textContent='Armeggi con la serratura…'}
function crimeTick(dt){const C=CRIME,p=S.p;C.t+=dt;adv(dt*CFG.mps,false);
 const seen=witnesses(p.x,p.y,175).concat(Object.keys(COP).filter(id=>!S.npc[id].in&&Math.hypot(S.npc[id].x-p.x,S.npc[id].y-p.y)<230&&los(S.npc[id].x,S.npc[id].y,p.x,p.y)));
 if(seen.length&&Math.random()<dt*.9){say2(S.npc[seen[0]],pk(['Ehi! Che fai lì?','Quello sta rubando la macchina!','Polizia!']),2.2);endCrime(false,seen);return}
 if(C.t>=C.dur){if(Math.random()<clamp(.55+S.st.astuzia*.04+S.st.freddo*.03-S.heat/400,.25,.9))endCrime(true,[]);else{say('La serratura non cede. Troppo rumore.');endCrime(false,[])}}}
function endCrime(ok,seen){const C=CRIME;CRIME=null;$('ap').style.display='none';$('apb').style.display='block';$('apx').textContent='Interrompi';$('pad').style.display='block';
 if(ok){C.c.gone=1;DRIVE={x:C.c.x,y:C.c.y,ang:C.c.ang,v:0,col:C.c.col,k:C.c.k,len:VK[C.c.k].len,wid:VK[C.c.k].wid,fuel:C.c.fuel,stolen:1,rep:S.t+40+Math.random()*90};lootRoll(.35,'auto');startDrive()}
 else if(seen.length){S.st.astuzia+=.1;S.rep.notorieta=clamp(S.rep.notorieta+1,-30,100);crime('rubato',3,S.p.x,S.p.y,S.name+' è stato visto forzare un’auto.');for(const id of seen)if(COP[id])startChase(id)}}
function startDrive(){$('pad').style.display='block';$('ap').style.display='block';$('apb').style.display='none';$('apx').textContent='Scendi dall’auto';$('apt').textContent='Sei al volante di un’auto rubata.';S.p.x=DRIVE.x;S.p.y=DRIVE.y;note('Giri i fili in corto. Il motore tossisce e parte.');
 for(const id in COP){const n=S.npc[id];if(!n.in&&Math.hypot(n.x-DRIVE.x,n.y-DRIVE.y)<260&&los(n.x,n.y,DRIVE.x,DRIVE.y))startChase(id)}}
function exitDrive(){if(!DRIVE)return;if(Math.abs(DRIVE.v)>25){say('Rallenta prima di scendere.');return}PARK.push({x:DRIVE.x,y:DRIVE.y,ang:DRIVE.ang,col:DRIVE.col,k:DRIVE.k,fuel:DRIVE.fuel,len2:VK[DRIVE.k].len/2,stolen:1});DRIVE=null;$('ap').style.display='none';$('apb').style.display='block';$('apx').textContent='Interrompi'}
function driveTickBase(dt){const D=DRIVE,p=S.p,mag=Math.hypot(JOY.x,JOY.y);adv(dt*CFG.mps,false);for(const id in NPCD)stepNpc(id,dt);
 if(D.fuel===undefined)D.fuel=40;const maxv=190*clamp(1-p.alc/250,.5,1)*(D.fuel>0?1:0);
 if(mag>.2){const w2=Math.atan2(JOY.y,JOY.x),da=angd(D.ang,w2),tr=3.1*clamp((Math.abs(D.v)+45)/130,.35,1);if(Math.abs(da)>2.5&&D.v<60){D.v=Math.max(D.v-300*dt,-55)}else{D.ang+=clamp(da,-tr*dt,tr*dt);D.v+=(mag*maxv-D.v)*Math.min(1,dt*1.5)}}
 else D.v+=(0-D.v)*Math.min(1,dt*2.6);
 const nx=D.x+Math.cos(D.ang)*D.v*dt,ny=D.y+Math.sin(D.ang)*D.v*dt,ca=Math.cos(D.ang),sa=Math.sin(D.ang);let ok=true;
 for(const q of[[D.len/2,0],[-D.len/2,0],[D.len/2-4,D.wid/2],[D.len/2-4,-D.wid/2],[-D.len/2+4,D.wid/2],[-D.len/2+4,-D.wid/2]]){if(!free(nx+ca*q[0]-sa*q[1],ny+sa*q[0]+ca*q[1])){ok=false;break}}
 if(ok){D.x=nx;D.y=ny}else{if(Math.abs(D.v)>90){say2(p,'Crash!',1.2);crime('rubato',1,D.x,D.y,'')}D.v*=-.3}
 for(const v of VEH){if(Math.hypot(v.x-D.x,v.y-D.y)<(v.len+D.len)/2*.62&&Math.abs(D.v)>10){D.v*=-.2;v.v=0;say2(v,'Ma sei pazzo?!',1.6);if(Math.random()<.2)crime('rubato',1,D.x,D.y,'')}}
 for(const id in S.npc){const n=S.npc[id];if(n.in)continue;if(Math.hypot(n.x-D.x,n.y-D.y)<14&&Math.abs(D.v)>50){say2(n,pk(['Attento, pazzo!','Aiuto!','Ma dove guidi?!']),1.6);n.x+=Math.cos(D.ang+1.57)*20;n.y+=Math.sin(D.ang+1.57)*20;D.v*=.5;crime('rubato',2,D.x,D.y,S.name+' ha quasi investito qualcuno con un’auto rubata.')}}
 D.fuel=Math.max(0,D.fuel-Math.abs(D.v)*dt/300);if(D.fuel<=0&&!D.dead){D.dead=1;say('Il motore tossisce e si spegne: hai finito la benzina!')}if(D.fuel>0)D.dead=0;if(D.fuel<12&&D.fuel>0&&!D.warn){D.warn=1;say('Spia della benzina accesa: cerca un benzinaio.')}if(D.fuel>20)D.warn=0;
 p.x=D.x;p.y=D.y;P.fx=ca;P.fy=sa;stolenTick();
 for(const id in COP){const c=COP[id],n=S.npc[id];if(c.mode==='patrol'&&!n.in&&Math.hypot(n.x-D.x,n.y-D.y)<300&&los(n.x,n.y,D.x,D.y)&&D.stolen&&copKnows(id))startChase(id)}
 if(CHASE){const pc=VEH.find(v=>v.k==='police');if(pc&&!pc.chase){pc.chase=1;pc.path=[];say2(pc,'Wiiuu!',2)}}
 $('apt').textContent='Auto rubata · '+Math.round(Math.abs(D.v)/190*100)+' km/h · benzina '+Math.round(D.fuel)+'%'+(CHASE?' · TI INSEGUONO':'')}
function sellCarCfg(){const ok=S.rank>=2||trustOf('salvo')>=1;return ok?cvx('Greco, meccanico',['Un uomo con le mani nere d’olio sbircia nell’auto.','«Bella macchina. Non domando di chi è. Ottocento, e la porto dentro adesso.»'],[
  ob('«Affare fatto.»',()=>{S.p.money+=800;S.cnt.earned+=800;S.cred+=1;trustAdd('salvo',.5);DRIVE=null;$('ap').style.display='none';$('apb').style.display='block';$('apx').textContent='Interrompi';rumor('favore','qualcuno ha portato un’auto rubata da Greco.',['salvo'],0);note('Greco ti conta $8. L’auto sparisce in officina.');return null}),
  ob('«Mi dia mille.»',()=>{if(Math.random()<.35+S.st.astuzia*.04){S.p.money+=1000;S.cnt.earned+=1000;DRIVE=null;$('ap').style.display='none';$('apb').style.display='block';$('apx').textContent='Interrompi';note('Greco sbuffa ma paga $10.');return null}return ex('Greco','Mi dia mille.',['«Ottocento. Oppure te la riporti dove l’hai presa.»'],[])})]):
  cvx('Greco, meccanico',['Greco guarda l’auto, poi te.','«Non so da dove arrivi, ma qui certe cose non si comprano. Sparisci prima che chiami qualcuno.»'],[])}

//#### MODULO: v0.3 parte 2: interazioni, dialoghi, loop ####

function free(x,y){if(x<6||x>WW-6)return false;if(y<QY){if(!(y>24&&x>884&&x<926))return false}else if(y>=998)return false;
 for(const b of BLD)if(b.id!=='benzinaio'&&x>b.x-2&&x<b.x+b.w+2&&y>b.y-2&&y<b.y+b.h+FH+2)return false;
 for(const o of GSOBS)if(x>o[0]-2&&x<o[0]+o[2]+2&&y>o[1]-2&&y<o[1]+o[3]+2)return false;
 for(const c of CRATES)if(x>c[0]-3&&x<c[0]+c[2]+3&&y>c[1]-3&&y<c[1]+c[3]+3)return false;
 for(const c of CARTS)if(x>c[0]-3&&x<c[0]+c[2]+3&&y>c[1]-3&&y<c[1]+c[3]+3)return false;
 for(const c of PARK)if(!c.gone&&Math.abs(x-c.x)<c.len2+2&&Math.abs(y-c.y)<12)return false;
 return Math.hypot(x-905,y-595)>=13}
PARK.forEach(c=>{c.len2=(VK[c.k].len)/2});
(function(){for(let cy=0;cy<GH;cy++)for(let cx=0;cx<GW;cx++){const x=cx*CELL+CELL/2,y=cy*CELL+CELL/2;if(y>=QY&&y<1000&&Math.hypot(x-905,y-595)<34&&Math.hypot(x-905,y-595)>=15){let ok=true;for(const b of BLD)if(x>b.x-3&&x<b.x+b.w+3&&y>b.y-3&&y<b.y+b.h+FH+3)ok=false;grid[cy*GW+cx]=ok?1:0}}
 const blk=(x0,y0,w,h)=>{for(let cy=Math.floor((y0-2)/CELL);cy<=Math.floor((y0+h+2)/CELL);cy++)for(let cx=Math.floor((x0-2)/CELL);cx<=Math.floor((x0+w+2)/CELL);cx++)if(cx>=0&&cy>=0&&cx<GW&&cy<GH)grid[cy*GW+cx]=0};
 for(const c of CARTS)blk(c[0],c[1],c[2],c[3]);for(const c of PARK)blk(c.x-c.len2,c.y-9,c.len2*2,18)})();
function stepCars(dt){stepLights(dt);const peds=[];if(!DRIVE&&!RIDE)peds.push([S.p.x,S.p.y]);for(const w of WALK)peds.push([w.x,w.y]);for(const id in S.npc){const n=S.npc[id];if(!n.in)peds.push([n.x,n.y])}
 for(const v of VEH)stepVeh(v,dt,peds);for(const T of TR)stepTram(T,dt,peds)}

//#### MODULO: dialoghi ramificati ####

const first=id=>{const n=S.npc[id],f=!n.met;n.met++;trustAdd(id,f?.3:.05);return f};
function ninoMenu(){const o2=[ob('«Cerco lavoro, signor Nino.»',ninoLavoro),ob('«Come funziona questo quartiere?»',ninoQuartiere),ob('«Una cosa da bere o da mangiare.»',barMenu)];
 if(trustOf('nino')>=3&&S.rank>=1&&!S.fl.vouchNino)o2.push(ob('«Mi serve una presentazione con la gente giusta.»',ninoVouch));return o2}
TK.nino=()=>{const f=first('nino'),L=[];
 if(f)L.push('Nino posa il canovaccio e ti squadra dalla testa ai piedi.','«Sei nuovo, si vede dalle scarpe. Siediti dove vuoi: qui nessuno morde. Almeno finché si paga.»');
 else L.push(trustOf('nino')>=3?'«Eccolo, il ragazzo che non si tira indietro! Che ti porto?»':'«Ancora tu. Dimmi pure.»');
 if(knows('nino','aiutato'))L.push('Mentre lucida un bicchiere aggiunge: «Mi hanno detto che dai una mano alla gente. Qui le voci girano più veloci del vino.»');
 if(knows('nino','rubato'))L.push('Abbassa la voce, gelido: «Ho sentito che hai le mani lunghe. Non nel mio locale.»');
 if(knows('nino','mendica'))L.push('«Ti hanno visto chiedere l’elemosina. Non è una vergogna, finché non diventa un mestiere.»');
 return cvx('Nino, barista',L,ninoMenu())};
function ninoQuartiere(){const t=trustOf('nino');return ex('Nino','Come funziona questo quartiere?',['«Piccolo, ma con molte teste.» Conta sulle dita. «Rosa fa il pane migliore e non dimentica un torto. Il Circolo aiuta i paesani, ma tiene un registro di chi aiuta. Il dottor Ferri cura chi può pagare. E in piazza c’è Gino, che si fa pagare il passaggio dai nuovi.»','Poi abbassa la voce: «E c’è Brannigan, il poliziotto. Onesto a metà. Che qui è già tanto.»'],[
 ob('«E Gino?»',()=>ex('Nino','E Gino?',['«Gino è uno che alza la voce perché ha paura del silenzio.» Si stringe nelle spalle. «La prima volta paga i dieci centesimi, oppure rompigli il naso con la testa a posto. Non fare scene da stanco: ti spezza.»'],[ob('«Grazie del consiglio.»',()=>TK.nino())])),
 ob('«Chi comanda davvero, qui?»',()=>t>=2?ex('Nino','Chi comanda davvero, qui?',['Nino guarda la porta, poi te. «Ci sono uomini che risolvono le cose. Non te ne dico i nomi al banco. Se un giorno ti serve uno, si chiama Salvo, e al pomeriggio gioca a biliardi. Ma ricordati che non si va da lui a mani vuote.»'],[ob('«Capito.»',()=>TK.nino())]):ex('Nino','Chi comanda davvero, qui?',['Nino riprende il canovaccio. «Comanda chi paga l’affitto. Altro non so.»','Non ti guarda più.'],[ob('«Scusi.»',()=>TK.nino())])),
 ob('«Dove si dorme senza rischiare?»',()=>ex('Nino','Dove si dorme senza rischiare?',['«Alla pensione Marconi. Venticinque centesimi per un letto, sessanta per una stanza.» Scuote la testa. «Non dormire fuori la notte: ti rubano anche le scarpe, e a volte ti portano via con quelle.»'],[ob('«Grazie.»',()=>TK.nino())]))])}
function ninoVouch(){return ex('Nino','Mi serve una presentazione con la gente giusta.',['Nino posa il bicchiere. Il silenzio dura un attimo di troppo.','«Chi mette una parola ci mette la faccia. Se sbagli, la faccia la perdo io.»'],[
 ob('«Non vi deluderò.»',()=>{S.fl.vouchNino=1;trustAdd('nino',.3);note('Nino farà il tuo nome a Salvo. È un debito di fiducia, ora.');return cvx('Nino','«Allora tienilo a mente.»')}),ob('«Forse è meglio aspettare.»',()=>TK.nino())])}
TK.rosa=()=>{const f=first('rosa'),L=[f?'Rosa ti sorride mentre si asciuga le mani nel grembiule. «Ciao, ragazzo. Hai la faccia di uno che non mangia da due giorni.»':(trustOf('rosa')>=3?'«Ma guarda chi si vede! Siediti un momento, ti taglio una fetta.»':'«Dimmi, ragazzo.»')];
 if(knows('rosa','rubato'))L.push('Poi si fa seria. «Ho sentito che qualcuno ruba pane nel quartiere. Se sei tu, ti conviene dirmelo adesso.»');
 return cvx('Rosa, panettiera',L,[ob('«Da dove viene, signora Rosa?»',()=>ex('Rosa','Da dove viene, signora Rosa?',['«Trapani. Mio marito faceva il marinaio, il mare se l’è preso nel ’24.» Impasta in silenzio. «Il pane mi ha tenuta in piedi.»'],[
   ob('«Mi dispiace.»',()=>{trustAdd('rosa',.7);return ex('Rosa','Mi dispiace.',['Si ferma, ti guarda. «Sei un bravo ragazzo. Si vede da come lo dici.»'],[ob('«Come fa un pane così buono?»',()=>{trustAdd('rosa',.3);return ex('Rosa','Come fa un pane così buono?',['«Lievito madre di mia nonna. Non si vende, non si regala.» Sorride per la prima volta. «Ma l’odore sì, quello è per tutti.»'],[])})])}),
   ob('«Anche a me manca casa.»',()=>{trustAdd('rosa',.5);return ex('Rosa','Anche a me manca casa.',['«Lo so. Si vede dalla valigia che porti.» Ti allunga una pagnotta di ieri. «Mangia. Poi dimmi dove dormi.»'],[ob('«Alla pensione, forse.»',()=>cvx('Rosa','«Brava gente la Marconi. Non lasciar chiudere la porta senza pagare.»'))])})])),
  ob('«Come sta il quartiere?»',()=>ex('Rosa','Come sta il quartiere?',['«Come un vecchio cane: abbaia ma non morde. Quasi.» Sporge il mento verso la piazza. «Gino chiede soldi ai nuovi. Brannigan fa finta di non vedere. E un uomo con un anello d’oro viene a comprare il pane ma non paga mai: lo offro io.»'],[ob('«Perché non paga?»',()=>ex('Rosa','Perché non paga?',['Rosa cambia tono. «Perché certe cose si offrono. E certe domande non si fanno, ragazzo.»'],[]))])),
  ob('«Ho fame, non ho un soldo.»',()=>{if(has('rosa','ladro')||trustOf('rosa')<-2)return ex('Rosa','Ho fame, non ho un soldo.',['«Da uno che ruba non voglio vedere nemmeno la faccia.»'],[]);if(S.fl['pb'+day()])return ex('Rosa','Ho fame, non ho un soldo.',['«Oggi te l’ho già dato, ragazzo. Non posso fare di più.»'],[]);
   S.fl['pb'+day()]=1;if(Math.random()<clamp(.4+trustOf('rosa')*.07+(aspetto()-15)/200,.15,.9)){S.p.food=cl(S.p.food+20);trustAdd('rosa',.4);note('Rosa ti avvolge un pane secco in un foglio. «Non dirlo a nessuno.»');return ex('Rosa','Ho fame, non ho un soldo.',['Rosa sospira e si volta verso gli scaffali. Quando si gira hai un pane in mano.','«Non dirlo a nessuno. Il mio bilancio non regge i buoni propositi.»'],[])}
   return ex('Rosa','Ho fame, non ho un soldo.',['«Oggi no, ragazzo. Ho poco anch’io.»'],[])})])};
TK.vito=()=>{const f=first('vito'),L=[],t=trustOf('vito');
 L.push(has('vito','aiutato')?'Vito sorride, per una volta. «Quello dell’incrocio! Non scordo chi mi dà una mano.»':f?'Vito sistema un gancio alla cintura e ti squadra.':'«Ancora tu.»');
 if(f)L.push('«Scarico casse. All’alba, davanti al cancello, prendo uno o due uomini. Servono schiena e puntualità.»');
 return cvx('Vito, caposquadra',L,[ob('«Come si lavora al porto?»',()=>ex('Vito','Come si lavora al porto?',['«Otto ore, un dollaro e venti. Non ci si lamenta, non si arriva tardi, non si tocca niente che non sia da caricare.» Si pulisce le mani. «Chi ruba dal carico lo caccio. Chi parla troppo, peggio.»'],[
   ob('«Chi parla troppo?»',()=>t>=2?ex('Vito','Chi parla troppo?',['Vito si china. «Certe casse non si aprono, ragazzo. Se vedi qualcosa, non hai visto. Chi lo capisce lavora a lungo.»'],[ob('«Non ho visto niente.»',()=>{trustAdd('vito',.5);return cvx('Vito','«Così si fa.»')})]):ex('Vito','Chi parla troppo?',['«Non sei qui da abbastanza per saperlo.»'],[])),
   ob('«Posso venire domani?»',()=>cvx('Vito','«All’alba. Davanti al cancello. In ordine.»'))])),
  ob('«Chi è Salvo?»',()=>t>=2?ex('Vito','Chi è Salvo?',['«Uno che risolve. A modo suo.» Vito evita il tuo sguardo. «Se ti manda qualcuno di cui mi fido, ti presento. Altrimenti, non so niente.»'],[]):ex('Vito','Chi è Salvo?',['«Non so di chi parli.»'],[])),
  ob('«Grazie, caposquadra.»',()=>{trustAdd('vito',.1);return null})].concat(t>=3&&S.rank>=1&&!S.fl.vouchVito?[ob('«Può fare il mio nome a Salvo?»',()=>{S.fl.vouchVito=1;note('Vito: «Ti presento io, ma se sbagli ci rimetto anch’io.»');return cvx('Vito','«Non farmi pentire.»')})]:[]))};
TK.assunta=()=>{const f=first('assunta');return cvx('Assunta, Circolo Italiano',[f?'Assunta alza gli occhi da un registro. «Siamo tutti figli di qualcuno e lontani da casa. Siediti, figliolo.»':'«Dimmi, figliolo.»'],[
 ob('«Come ci si presenta, qui?»',()=>ex('Assunta','Come ci si presenta, qui?',['«Ognuno ha un nome per quel che vale: rispetto, paura, fiducia. Per sopravvivere basta la fiducia. Per comandare ne serve altro.» Ti guarda grave. «Ma non cominciare dalla fine.»'],[])),
 ob('«Parlami di Salvo.»',()=>trustOf('assunta')>=2?ex('Assunta','Parlami di Salvo.',['«Con Salvo stai attento. Non è un uomo da deludere, e non perdona.»'],[]):ex('Assunta','Parlami di Salvo.',['«Non è un nome da dire ad alta voce in questa stanza.»'],[])),
 ob('«Ho scritto a casa, ma nessuno risponde.»',()=>{trustAdd('assunta',.4);return ex('Assunta','Ho scritto a casa, ma nessuno risponde.',['«Le lettere ci mettono mesi.» Ti sfiora la mano. «Tornerà una risposta. Intanto mangia, dormi, lavora.»'],[])})])};
TK.salvo=()=>{
 if(S.rank<2){const ok=S.fl.vouchNino||S.fl.vouchVito||S.fl.vouchToro||S.fl.vouchBianchi||knows('salvo','rissa_vinta');
  if(!ok)return cvx('Salvo',['Un uomo in gilet stecca a una palla senza guardarti.','«Non ti conosco. Qui si entra con una parola buona, non con le scarpe rotte.»'],[ob('«Cerco solo lavoro.»',()=>ex('Salvo','Cerco solo lavoro.',['Ride piano. «Il lavoro sta al porto, ragazzo.»'],[])),ob('«Mi chiamo '+S.name+'. Voglio parlare.»',()=>ex('Salvo','Mi chiamo '+S.name+'. Voglio parlare.',['«Parlare è gratis. Ascoltare costa.» Torna al tavolo. «Torna con qualcuno che garantisca per te.»'],[]))]);
  return ex('Salvo','Mi manda qualcuno.',['Salvo posa la stecca. «Mi hanno parlato di te. Tre domande. Se sbagli, non ci vediamo più.»'],[ob('«Sono pronto.»',()=>salvoQ(1,0))])}
 return cvx('Salvo',['Salvo ti fa cenno di sedere. «Se vuoi farti un nome, qui i nomi si guadagnano con i fatti. Cosa sai fare?»'],[
  ob('«Posso consegnare una busta.»',()=>ex('Salvo','Posso consegnare una busta.',['«Facile e utile.» Ti passa una busta sigillata e un indirizzo. «Non guardare dentro.»'],[ob('Parti',()=>favorCall('busta'))])),
  ob('«Posso fare la guardia a un deposito.»',()=>ex('Salvo','Posso fare la guardia a un deposito.',['«Una notte, quattro ore. Se senti rumore, non fare l’eroe.»'],[ob('Accetta',()=>favorCall('guardia'))])),
  ob('«Posso parlare con un debitore.»',()=>ex('Salvo','Posso parlare con un debitore.',['Salvo si fa serio. «Un uomo è in ritardo. Digli che è ora di mettersi in pari. Con le buone, se possibile.»'],[ob('Vai',()=>favorCall('debitore'))])),
  ob('«Ho una macchina da piazzare.»',()=>cvx('Salvo','«Allora parla con Greco, dietro l’officina. Digli che ti manda Salvo.»'))])};
function favorCall(k){if(S.fl['f'+k+day()])return cvx('Salvo','«Per oggi hai già dato. Torna domani.»');if(S.p.energy<30||S.p.health<25)return cvx('Salvo','«Sei ridotto male. Torna quando stai in piedi.»');S.fl['f'+k+day()]=1;const r=favor(k);return r}
function salvoQ(n,sc){const Q={1:['«Un uomo ti deve soldi e ha tre figli. Che fai?»',[['«Lo lascio stare, ha già abbastanza guai.»',-1],['«Gli do tempo, ma il prezzo sale.»',1],['«Prendo quello che si può prendere.»',1]]],
 2:['«Se ti prendono, che dici?»',[['«Niente. Mai.»',2],['«Faccio il nome di chi mi ha mandato.»',-9],['«Che ero ubriaco e da solo.»',1]]],
 3:['«Perché vuoi stare con noi?»',[['«Ho fame e nessuno mi aspetta.»',1],['«Voglio fare strada.»',1],['«Per i soldi.»',0]]]}[n];
 return cvx('Salvo',Q[0],Q[1].map(a=>ob(a[0],()=>{const s=sc+a[1];if(a[1]<=-9)return ex('Salvo',a[0].replace(/[«»]/g,''),['Salvo ti fissa a lungo. «Allora non ci siamo capiti.»','Torna al tavolo. Non ti guarderà più per un po’.'],[]);
  if(n<3)return ex('Salvo',a[0].replace(/[«»]/g,''),['Annuisce lento.'],[ob('Continua',()=>salvoQ(n+1,s))]);
  if(s>=2+(S.st.astuzia>2?0:1)){S.rank=2;trustAdd('salvo',1);note('Salvo ti accetta: sei un contatto dell’ambiente. Ora i favori possono cambiarti la vita, o rovinartela.');return ex('Salvo',a[0].replace(/[«»]/g,''),['«Va bene. Ti darò qualcosa da fare. Poco, all’inizio. Se funziona, vedremo.»'],[])}
  S.fl.salvoNo=day();return ex('Salvo',a[0].replace(/[«»]/g,''),['Ti studia. «Non mi convinci. Torna quando sai cosa vuoi.»'],[])})))}

for(const[id,lines]of Object.entries({
 tommaso:['Tommaso sorseggia il vino guardando il fondo del bicchiere.','«Dodici ore in fabbrica e la paga è sempre quella. Se dico una parola in più, mi sbattono fuori.»'],
 anselmo:['Padre Anselmo si ferma e ti sorride, stanco.','«Il pane si divide, figliolo. Il peccato si porta da soli.»'],
 lucia:['Lucia solleva lo sguardo dall’ago.','«Se vuoi trovare lavoro, vestiti meglio. La gente giudica dalle scarpe, prima ancora che dalle mani.»'],
 ferri:['Il dottor Ferri si toglie gli occhiali.','«Curo tutti, ma non faccio credito. Ho un figlio all’università e un’infermiera da pagare.»'],
 moretti:['Moretti piega un giornale con cura.','«Le notizie costano due centesimi. Le voci sono gratis, ma valgono meno.»'],
 bianchi:['Il signor Bianchi sistema un orologio sul bancone.','«Ogni oggetto ha un prezzo. Anche i ricordi. Soprattutto quelli.»'],
 lombardi:['La signora Lombardi ti guarda le mani prima del viso.','«Qui si paga prima di toccare. Non è sfiducia, è metodo.»'],
 brannigan:['L’agente Brannigan ti scruta da sotto il cappello.','«Io controllo il quartiere. Se sei uno tranquillo, non hai niente da temere.»'],
 doyle:['L’agente Doyle ti rivolge un cenno brusco.','«Documenti in regola, giovanotto? Sono nuovo, ma l’occhio ce l’ho.»']}))TK[id]=()=>{const f=first(id),n=NPCD[id];
 if(n.cop&&S.heat>25)return interrogate(id);
 const extra=[];if(id==='lucia'&&S.fl.c_giacca&&!S.fl.rammendo)extra.push(ob('«Può rammendarmi la giacca? Pago 20¢.»',()=>{if(!spend(20))return null;S.fl.rammendo=1;S.p.cloth=cl(S.p.cloth+5);trustAdd('lucia',.5);return ex('Lucia','Può rammendarmi la giacca?',['«Dammela.» In dieci minuti la giacca ha un’altra dignità.'],[])}));
 if(id==='anselmo')extra.push(ob('«Padre, ho fatto cose che non vanno.»',()=>ex('Anselmo','Padre, ho fatto cose che non vanno.',['«Dio vede tutto, ma io ascolto soltanto.» Si siede accanto a te. «Dimmi, quel che vuoi.»'],[ob('«Ho rubato per fame.»',()=>{S.heat=Math.max(0,S.heat-3);trustAdd('anselmo',.5);return ex('Anselmo','Ho rubato per fame.',['«Chi ha fame non è un ladro: è un uomo affamato.» Ti stringe la spalla. «Ma non ripeterlo se puoi evitarlo.»'],[])}),ob('«Ho fatto del male a qualcuno.»',()=>{trustAdd('anselmo',.3);return ex('Anselmo','Ho fatto del male a qualcuno.',['Resta in silenzio un lungo momento. «Allora ricorda il suo volto. Quel peso ti farà diventare migliore, se non lo butti via.»'],[])})])));
 if(id==='moretti')extra.push(ob('«Cosa dice il giornale oggi?»',()=>cvx('La Voce di Ashport',newsText())));
 if(id==='bianchi'&&S.p.inv.orologio)extra.push(ob('«Quanto mi dà per questo orologio?»',()=>pawnTalk()));
 if(id==='ferri')extra.push(ob('«Qualche consiglio per stare bene?»',()=>ex('Ferri','Qualche consiglio per stare bene?',['«Mangia, dormi, lavati. Tre cose che sembrano ovvie finché non le perdi.» Sorride. «E non fare a botte con gli sbandati: ti curo, ma mi fai perdere tempo.»'],[])));
 return cvx(n.n+', '+n.r,f?lines:[lines[1]],extra.concat([ob('«Cosa si dice in giro?»',()=>gossip2(id)),ob('«Buona giornata.»',()=>null)]))};
function gossip2(id){const t=trustOf(id),G={tommaso:['In fabbrica dicono che assumeranno ancora, ma non è vero.','Brannigan chiude un occhio sui deboli e due sui forti.'],anselmo:['Il Circolo aiuta chi ha un nome da difendere. La chiesa aiuta tutti, anche chi non ne ha.','Ci sono uomini che mi chiedono preghiere ma non entrano mai.'],lucia:['Gino è meno cattivo di quel che sembra: ha paura di suo padre.','La signora Marconi lascia dormire gratis chi le porta legna.'],ferri:['Ho curato uomini con ferite che non si fanno cadendo da una scala.','Salvo non è mio paziente. E per fortuna.'],moretti:['Si dice che in porto ci sia stato un furto grosso.','Gino ha picchiato un garzone la settimana scorsa.'],bianchi:['Un orologio d’oro è passato da qui, con l’incisione cancellata. Non domando.','Il tram è l’unico mezzo che non chiede nulla.'],lombardi:['Un ragazzo mi ha portato via una scatoletta ieri. Lo riconoscerei.','Brannigan viene a comprare sempre le stesse sigarette.'],brannigan:['In piazza c’è sempre qualcuno che non dovrebbe esserci.','Il sabato notte il porto è più nervoso del solito.'],doyle:['Sono qui da tre mesi. Il quartiere sembra tranquillo ma non lo è.','I miei colleghi hanno certe abitudini sui regali.']};
 const g=G[id]||[],out=g.filter((l,i)=>t>=.5+i*1.5);return t<.5?cvx(NPCD[id].n,'«Non ti conosco abbastanza per parlare. Torna quando avremo scambiato due parole in più.»'):cvx(NPCD[id].n,out.length?out:['«Niente di nuovo.»'])}
function pawnTalk(){return ex('Bianchi','Quanto mi dà per questo orologio?',['Lo gira tra le dita. «Oro basso, buona fattura. Centocinquanta.»'],[
 ob('«Accetto.»',()=>pawnDone(150)),ob('«È l’orologio di mio padre, vale molto di più.»',()=>{const ok=Math.random()<clamp(.3+S.st.astuzia*.06,.1,.75);return ok?ex('Bianchi','È l’orologio di mio padre, vale molto di più.',['Bianchi sospira. «Duecento. Ma solo perché ti guardo in faccia.»'],[ob('«Affare fatto.»',()=>pawnDone(200))]):ex('Bianchi','È l’orologio di mio padre, vale molto di più.',['«Allora tienilo.» Lo restituisce con un gesto secco. «Il mio prezzo resta quello.»'],[ob('«Va bene, cento e cinquanta.»',()=>pawnDone(150))])}),ob('«Ci penso.»',()=>null)])}
function pawnDone(c){delete S.p.inv.orologio;S.p.money+=c;S.pawn={d:day()};note('Lasci l’orologio di tuo padre. Hai 20 giorni per riscattarlo.');return null}

//#### MODULO: la folla: conversazioni, indicazioni, elemosina, borseggio ####

const CT={
 gentile:{hi:['«Buongiorno, giovanotto.»','«Oh, ciao! Posso aiutarti?»'],work:['«Prova al Circolo Italiano: Assunta conosce tutti.»','«In fabbrica no, ma alla panetteria a volte cercano una mano.»'],gos:['«Dicono che al porto sia successo qualcosa. Io non so niente.»','«C’è un bullo in piazza, stai attento.»'],yes:['«Tieni, poverino.»','«Non è molto, ma Dio ti aiuti.»'],no:['«Mi dispiace, non ho spiccioli oggi.»']},
 chiacchierone:{hi:['«Ah, una faccia nuova! Siediti un attimo che ti racconto…»','«Vieni, vieni, facciamo due chiacchiere.»'],work:['«Il porto! Prima dell’alba, come i gabbiani.»','«Alla stazione cercano facchini, ma pagano poco.»'],gos:['«Sai che il fratello di Rosa vuole tornare a Trapani? Non lo dire in giro.»','«Gino lo conoscevo da piccolo: faceva il chierichetto.»'],yes:['«Prendi, prendi, tanto domani lavoro.»'],no:['«Aspetta che ho lasciato il portafoglio a casa!»']},
 sospettosa:{hi:['Ti guarda di traverso. «Che vuoi?»','«Non ho tempo. Che c’è?»'],work:['«Non lo so. Chiedi a qualcun altro.»'],gos:['«Io non parlo di nessuno.»','«Qui i muri hanno orecchie.»'],yes:['«Solo perché sembri affamato.»'],no:['«Non do soldi agli sconosciuti.»','«Fila via.»']},
 rude:{hi:['«Eh? Che vuoi?»','Ti squadra. «Parla, sbrigati.»'],work:['«Il porto. All’alba. O non rompere.»'],gos:['«Non sono affari tuoi.»','«Se vuoi sapere qualcosa, vai al bar.»'],yes:['«Tieni, e levati.»'],no:['«Lavora, no?»','«Fila!»']},
 triste:{hi:['Alza appena lo sguardo. «…Sì?»','«Dimmi pure. Non ho molto da dare.»'],work:['«Non c’è lavoro per nessuno, ormai.»'],gos:['«{Msp}… non è tornat{so}. Ma ho smesso di aspettare.»','«Il quartiere è vuoto di brave persone.»'],yes:['«Prendi. A me serve meno che a te.»'],no:['«Mi dispiace. Non ne ho.»']},
 sdegnoso:{hi:['«Yes? Be quick.»','«I have a meeting. What is it?»'],work:['«I don’t know. Try the docks, perhaps.»'],gos:['«Gossip is not my business.»'],yes:['«Here. Don’t spend it on drink.»'],no:['«I don’t give money to strangers.»']}};
function citTalk(id){const d=NPCD[id],n=S.npc[id],f=!n.met;n.met++;trustAdd(id,.15);const T=CT[d.tone];
 const L=[d.n+', '+d.r+'.',f?pk(T.hi):'«Ci siamo già parlati. '+pk(['Dimmi.','Cosa c’è?','Che vuoi ancora?'])+'»'];
 if(knows(id,'mendica'))L.push('Ti guarda con un misto di pietà e imbarazzo: «Ti ho visto in strada con il cappello…»');
 if(knows(id,'rubato'))L.push('Si stringe la borsa al fianco. «Ho sentito che girano ladri.»');
 return cvx(d.n,L,[ob('Chiedi indicazioni',()=>citDir(id)),ob('Chiedi se c’è lavoro',()=>ex(d.n,'Sa di lavoro?',[pk(T.work)],[])),ob('Chiedi cosa si dice in giro',()=>citGos(id)),ob('Chiedi qualche spicciolo',()=>citAsk(id)),ob('Frugagli di nascosto in tasca',()=>citPick(id)),ob('Saluta e vai',()=>null)])}
function citGos(id){const d=NPCD[id],T=CT[d.tone],L=[gx(pk(T.gos),d)];const r=S.rum.filter(r=>S.npc[id].know[r.id]&&r.type!=='lavora');if(r.length&&Math.random()<.7)L.push('«'+('Ho sentito che '+r[r.length-1].text.replace(S.name,'qualcuno')).replace(/^./,c=>c)+'»');return ex(d.n,'Cosa si dice in giro?',L,[])}
function citAsk(id){const d=NPCD[id],n=S.npc[id],T=CT[d.tone],p=clamp((d.tone==='gentile'?.45:d.tone==='chiacchierone'?.3:d.tone==='triste'?.3:.1)+(30-aspetto())/200,.05,.7);
 if(n.wallet>2&&Math.random()<p){const a=Math.min(n.wallet,1+Math.floor(Math.random()*4));n.wallet-=a;S.p.money+=a;note(d.n+' ti dà '+fmt(a)+'.');return ex(d.n,'Ha qualche spicciolo?',[pk(T.yes)],[])}
 return ex(d.n,'Ha qualche spicciolo?',[pk(T.no)],[]);}
function citDir(id){const d=NPCD[id],t=[['panetteria','la panetteria'],['bar','il bar'],['magazzino','il magazzino del porto'],['circolo','il Circolo'],['pensione','la pensione'],['chiesa','la chiesa']];
 return ex(d.n,'Può darmi un’indicazione?',['«Certo. Dove vuoi andare?»'],t.map(a=>ob('«'+a[1].replace(/^./,c=>c.toUpperCase())+'?»',()=>{const b=BI[a[0]],dx=b.door[0]-S.p.x,dy=b.door[1]-S.p.y,dir=(Math.abs(dx)>Math.abs(dy)?(dx>0?'est':'ovest'):(dy>0?'sud':'nord')),dist=Math.round(Math.hypot(dx,dy)/10);return ex(d.n,a[1]+'?',['«Vai verso '+dir+', saranno circa '+dist+' passi. Tocca la mappa in alto a destra, ti aiuta.»'],[])})))}
function citPick(id){const d=NPCD[id],n=S.npc[id],p=S.p,wit=witnesses(n.x,n.y,150,[id]);
 const pr=clamp(.4+S.st.astuzia*.05+S.st.freddo*.03-wit.length*.18-(d.tone==='sospettosa'?.15:0)-S.heat/300,.08,.85);
 if(Math.random()<pr&&n.wallet>0){const a=Math.min(n.wallet,Math.max(2,Math.round(n.wallet*(.4+Math.random()*.6))));n.wallet-=a;p.money+=a;S.cnt.earned+=a;S.st.astuzia+=.2;note('Ti infili in tasca '+fmt(a)+' senza che se ne accorga.');lootRoll(.3,'pick');return cvx('Borseggio','Le dita sfiorano il portafoglio senza rumore. Ti allontani con calma.')}
 S.st.astuzia+=.08;trustAdd(id,-3);S.rep.notorieta=clamp(S.rep.notorieta+1,-30,100);say2(n,pk(['Al ladro!','Fermatelo!','Aiuto!']),2.6);crime('rubato',2,n.x,n.y,S.name+' è stato sorpreso a frugare nelle tasche di '+d.n+'.');
 n.angry=S.t+180;CUR=null;n.chat=null;let hit='';if(d.tone==='rude'){S.p.health=cl(S.p.health-6);S.p.wound=cl(S.p.wound+6);hit=' Prima che tu possa scappare ti molla un pugno nello stomaco.'}
 return cvx('Borseggio fallito',[d.n+' ti afferra il polso. «Al ladro! Fermatelo!»'+hit,'La gente si volta. Se qualcuno ha visto la scena, la polizia lo saprà presto. Meglio sparire.'])}
for(const c of CITD)TK[c.id]=()=>citTalk(c.id);

//#### MODULO: interazioni: tram, auto, officina ####

function tramPanel(T){return cvx('Fermata del tram',['Un tram rosso e crema sbuffa alla fermata. Una campanella suona.','Il bigliettaio sporge la testa: «Cinque centesimi, signore!»'],[
 ob('Paga 5¢ e sali',()=>{if(!spend(5))return tramPanel(T);closePanel(true);boardTram(T,true);return null}),ob('Sali di nascosto, senza biglietto',()=>{closePanel(true);boardTram(T,false);return null})])}
function carPanel(c){if(c.stolen)return cvx('Auto',['È l’auto che hai lasciato qui.'],[ob('Risali e guida',()=>{c.gone=1;DRIVE={x:c.x,y:c.y,ang:c.ang,v:0,col:c.col,k:c.k,len:VK[c.k].len,wid:VK[c.k].wid,fuel:c.fuel,stolen:1};closePanel(true);startDrive();return null})]);
 return cvx('Auto parcheggiata',['Una '+(c.k==='van'?'furgoncino':c.k==='truck'?'motrice':'berlina')+' parcheggiata nel vicolo. Nessuno nei paraggi? Non ne sei sicuro.','Con una sbarra e un po’ di calma potresti aprirla. Ma se qualcuno guarda, la polizia lo saprà in fretta.'],[ob('Forza la portiera (rischioso)',()=>{closePanel(true);startCarjack(c);return null}),ob('Lascia stare',()=>null)])}

//#### MODULO: tick e loop ####

function tick(dt,m,f){adv(m,false);ensurePhys();S.st.forza=1+S.p.str/22*(1-S.p.sore/300);S.p.sore=Math.max(0,S.p.sore-m*.1);for(const id in NPCD)stepNpc(id,dt*f);stepAlerts(dt);stepSocial(dt);const p=S.p;
 if(S.rank===0&&S.cnt.nights>=2&&S.cnt.earned>=200&&aspetto()>=20){S.rank=1;note('Hai trovato un po’ di stabilità: un letto, un guadagno, un’aria più decente. Non sei più solo un immigrato sbarcato.')}
 relDaily();ginoAuto();wantedTick();roofTick();homeBind();dailyExtras();
 for(const id in COP){const c=COP[id],n=S.npc[id];if(c.mode!=='patrol'||n.in||INT)continue;const d=Math.hypot(n.x-p.x,n.y-p.y);
  if(d<120&&los(n.x,n.y,p.x,p.y)){if(S.heat>=45)startChase(id);else if(S.heat>25&&!S.fl['q'+id+Math.floor(S.t/180)]&&!PN&&!ACT){S.fl['q'+id+Math.floor(S.t/180)]=1;P.path=[];JOY.x=JOY.y=0;openPanel(interrogate(id))}}}}
function loop(now){requestAnimationFrame(loop);const dt=Math.min((now-lastT)/1000,.06);lastT=now;CLK=now;
 if(started){const menuOpen=$('menu').style.display==='block';
  if(ACT){const m=Math.min(ACT.left,ACT.rate*dt);ACT.left-=m;tickAct(m);tick(dt,m,Math.min(25,m/(dt*CFG.mps)));ACT.left>0.01?($('apt').textContent=ACT.label+' '+Math.round(100*(1-ACT.left/ACT.total))+'%',$('api').style.width=100*(1-ACT.left/ACT.total)+'%'):endAct(false)}
  else if(!PN&&!menuOpen){
   if(LIVE){stepCars(dt);stepWalkers(dt);stepFx(dt);stepAlerts(dt);liveTick(dt)}
   else if(RIDE){stepCars(dt);stepFx(dt);stepWalkers(dt);rideTick(dt)}
   else if(CRIME){stepCars(dt);stepFx(dt);crimeTick(dt)}
   else if(DRIVE){stepCars(dt);stepFx(dt);stepAlerts(dt);driveTick(dt)}
   else if(INT){stepFx(dt);intTick(dt)}
   else{stepPlayer(dt);stepCars(dt);stepWalkers(dt);stepFx(dt);tick(dt,dt*CFG.mps,1)}}}
 hq+=dt;if(started&&hq>.25){hq=0;hud()}
 render(now);if(started&&(fr&1))drawMini(now);fr++;ft+=dt;if(ft>=2){fps=Math.round(fr/ft);$('perf').textContent='LOST LIFE · versione '+GAME_VERSION+' · FPS '+fps;fr=0;ft=0}}
function hud(){const p=S.p;$('clk').textContent=new Date(Date.UTC(1930,2,14)+S.t*60000).toLocaleString('it-IT',{timeZone:'UTC',weekday:'short',day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
 $('mny').textContent=fmt(p.money);setBar(1,p.food);setBar(2,p.energy);setBar(3,p.health);setBar(4,aspetto());$('r5').style.display=p.alc>.5?'flex':'none';if(p.alc>.5)setBar(5,p.alc,1);
 warn('f',p.food<15,'Hai fame. Il pane costa 5¢; la mensa della chiesa dà zuppa gratis dalle 12 alle 14.');warn('e',p.energy<15,'Sei esausto: cerca un letto alla pensione.');warn('h',p.health<30,'Salute bassa: il dottor Ferri ti può curare.');
 warn('ch',!!CHASE,'La polizia ti sta inseguendo! Scappa, nasconditi o arrenditi.');
 const a=$('act'),a2=$('act2'),t=nearTarget(),show=t&&!PN&&!ACT&&!LIVE&&!RIDE&&!CRIME;if(show){a.style.display='block';a.textContent=t.l;a.onclick=t.f}else a.style.display='none';
 if(show&&t.alt){a2.style.display='block';a2.textContent=t.alt.l;a2.onclick=t.alt.f}else a2.style.display='none'}
$('apx').onclick=()=>{if(INT&&INT.train){endTrain(true);return}if(JOB){endJob(true);return}if(LIVE)endLive('stop');else if(RIDE){if(RIDE.t.wait>0)endRide()}else if(CRIME)endCrime(false,[]);else if(DRIVE)exitDrive();else if(ACT)endAct(true)};

function drawMini(now){const c=$('mm'),g=c.getContext('2d'),W=c.width,R=300,s=W/(R*2),p=S.p,ox=p.x-R,oy=p.y-R;
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,W);g.save();g.beginPath();g.arc(W/2,W/2,W/2-3,0,6.3);g.clip();g.fillStyle='#1b3646';g.fillRect(0,0,W,W);
 const sx0=Math.max(0,ox),sy0=Math.max(0,oy),sx1=Math.min(WW,p.x+R),sy1=Math.min(WH,p.y+R);
 if(sx1>sx0&&sy1>sy0)g.drawImage(MAP,sx0*SC,sy0*SC,(sx1-sx0)*SC,(sy1-sy0)*SC,(sx0-ox)*s,(sy0-oy)*s,(sx1-sx0)*s,(sy1-sy0)*s);
 const nf=nightF();if(nf>.05){g.fillStyle='rgba(10,20,50,'+nf*.45+')';g.fillRect(0,0,W,W)}
 const pt=(x,y)=>[(x-ox)*s,(y-oy)*s];
 for(const b of BLD){if(!b.it||!PLC[b.id])continue;const q=pt(b.door[0],b.door[1]);g.fillStyle=(S.fl.hm&&S.fl.hm.b===b.id)?'#4caf50':isOpen(b.id)?'#d2aa55':'#8a8a8a';g.strokeStyle='#14110d';g.lineWidth=2;g.beginPath();g.arc(q[0],q[1],7,0,6.3);g.fill();g.stroke()}
 for(const T of TR){const q=pt(T.x,T.y);g.fillStyle='#b8423a';g.fillRect(q[0]-12,q[1]-3,24,6)}
 for(const id in S.npc){const n=S.npc[id];if(n.in||Math.hypot(n.x-p.x,n.y-p.y)>170)continue;const q=pt(n.x,n.y);g.fillStyle=NPCD[id].cop?(Math.floor(now/250)%2&&COP[id].mode==='chase'?'#e04040':'#4a7ad0'):'#e8e0cc';g.beginPath();g.arc(q[0],q[1],NPCD[id].cop?4.5:3,0,6.3);g.fill()}
 if(P.path.length){g.strokeStyle='#d2aa55';g.lineWidth=2.5;g.setLineDash([5,5]);g.beginPath();let q=pt(p.x,p.y);g.moveTo(q[0],q[1]);for(const w of P.path){q=pt(w[0],w[1]);g.lineTo(q[0],q[1])}g.stroke();g.setLineDash([])}
 g.translate(W/2,W/2);g.rotate(Math.atan2(P.fy||1,P.fx||0));g.fillStyle='#c0392b';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(11,0);g.lineTo(-7,-7);g.lineTo(-3,0);g.lineTo(-7,7);g.closePath();g.fill();g.stroke();
 g.restore();g.strokeStyle=CHASE?'#d04040':'#d2aa55';g.lineWidth=5;g.beginPath();g.arc(W/2,W/2,W/2-3,0,6.3);g.stroke()}

//#### MODULO: v0.3 parte 3: grafica dei mezzi, pioggia, render ####

function paintFix(){const g=MAP.getContext('2d');
 g.fillStyle='#8a867a';g.beginPath();g.arc(905,595,38,0,6.3);g.fill();
 for(let a=0;a<24;a++){g.strokeStyle='rgba(0,0,0,.14)';g.lineWidth=1;g.beginPath();g.moveTo(905+Math.cos(a*.2618)*14,595+Math.sin(a*.2618)*14);g.lineTo(905+Math.cos(a*.2618)*38,595+Math.sin(a*.2618)*38);g.stroke()}
 g.strokeStyle='rgba(0,0,0,.14)';for(const r of[22,30]){g.beginPath();g.arc(905,595,r,0,6.3);g.stroke()}
 g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.arc(908,598,12,0,6.3);g.fill();g.fillStyle='#b8b09a';g.beginPath();g.arc(905,595,11,0,6.3);g.fill();g.fillStyle='#4a7a8a';g.beginPath();g.arc(905,595,8,0,6.3);g.fill();g.fillStyle='#d8d4c0';g.beginPath();g.arc(905,595,2.5,0,6.3);g.fill();
 for(const T of[946,964]){g.fillStyle='rgba(20,18,14,.25)';g.fillRect(0,T-5,WW,10)}
 /* fermate del tram */
 for(const sx of STOPS){g.fillStyle='rgba(0,0,0,.3)';g.fillRect(sx-30,912,64,9);g.fillStyle='#3a3a3e';g.fillRect(sx-32,909,64,8);g.fillStyle='#d2aa55';g.fillRect(sx-32,909,64,2);g.fillStyle='#e8dcc0';g.font='bold 7px Georgia';g.textAlign='center';g.fillText('TRAM',sx,916)}}
function drawTramV(c,T){c.save();c.translate(T.x,T.y);if(T.dir<0)c.scale(-1,1);const L=T.len;
 c.fillStyle='rgba(0,0,0,.3)';rr(c,-L/2+3,-8,L,22,5);c.fill();c.fillStyle='#8a2a22';rr(c,-L/2,-11,L,22,5);c.fill();c.fillStyle='#e8dcc0';c.fillRect(-L/2,-3,L,6);c.fillStyle='rgba(255,255,255,.14)';rr(c,-L/2+4,-10,L-8,5,3);c.fill();
 c.fillStyle='#2a3238';for(let i=0;i<7;i++){c.fillRect(-L/2+8+i*16,-9,11,4);c.fillRect(-L/2+8+i*16,5,11,4)}
 if(T.riders>0||RIDE&&RIDE.t===T){c.fillStyle='#e8d8a8';for(let i=0;i<4;i++)c.fillRect(-L/2+12+i*24,-8,4,3)}
 c.fillStyle='#2a2a2a';c.fillRect(-1,-14,2,28);c.fillRect(-6,-1,12,2);c.fillStyle='#f4e6a8';c.fillRect(L/2-2,-8,3,4);c.fillRect(L/2-2,4,3,4);c.restore()}
function drawRain(c,cw,ch,now,w){c.strokeStyle='rgba(200,215,235,'+(.25+.25*w)+')';c.lineWidth=1;c.beginPath();const n=Math.round(70+120*w);for(let i=0;i<n;i++){const x=(i*97.3+now*.5*(i%3+1))%cw,y=(i*61.7+now*(.9+(i%5)*.12))%ch;c.moveTo(x,y);c.lineTo(x-4,y+14)}c.stroke();
 c.fillStyle='rgba(30,40,60,'+.18*w+')';c.fillRect(0,0,cw,ch)}
function render(now){if(INT&&started){renderInt(now);return}const cw=cv.width,ch=cv.height,z=Z*DPR;ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#14110d';ctx.fillRect(0,0,cw,ch);
 if(!started)return;const vw=cw/z,vh=ch/z,p=S.p;let tx=p.x-vw/2,ty=p.y-vh/2-20;tx=vw>=WW?(WW-vw)/2:clamp(tx,0,WW-vw);ty=vh>=WH?(WH-vh)/2:clamp(ty,0,WH-vh);
 cam.x+=(tx-cam.x)*.18;cam.y+=(ty-cam.y)*.18;
 ctx.setTransform(z,0,0,z,-cam.x*z,-cam.y*z);
 const x0=Math.max(0,cam.x),y0=Math.max(0,cam.y),x1=Math.min(WW,cam.x+vw),y1=Math.min(WH,cam.y+vh);
 const layer=img=>{if(x1>x0&&y1>y0)ctx.drawImage(img,x0*SC,y0*SC,(x1-x0)*SC,(y1-y0)*SC,x0,y0,x1-x0,y1-y0)};
 layer(MAP);
 if(cam.y<QY){ctx.strokeStyle='rgba(255,255,255,.07)';ctx.lineWidth=1;for(let i=0;i<22;i++){const yy=((i*37+now/60)%180)+4,xx=((i*131+now/25)%WW);ctx.beginPath();ctx.moveTo(xx,yy);ctx.quadraticCurveTo(xx+9,yy-3,xx+20,yy);ctx.stroke()}}
 /* semafori */
 for(const ic of[[305,225],[905,225],[1505,225],[305,595],[905,595],[1505,595],[305,955],[905,955],[1505,955]]){if(ic[0]<cam.x-60||ic[0]>cam.x+vw+60||ic[1]<cam.y-60||ic[1]>cam.y+vh+60)continue;
  const hg=LT.ph===0?'#40d060':LT.ph===1?'#e0b030':'#e04040',vg=LT.ph===2?'#40d060':LT.ph===3?'#e0b030':'#e04040';
  for(const q of[[-38,-38,hg],[38,38,hg],[-38,38,vg],[38,-38,vg]]){ctx.fillStyle='#14110d';ctx.fillRect(ic[0]+q[0]-2,ic[1]+q[1]-4,4,8);ctx.fillStyle=q[2];ctx.beginPath();ctx.arc(ic[0]+q[0],ic[1]+q[1],2,0,6.3);ctx.fill()}}
 for(const c2 of PARK)if(!c2.gone)drawVeh(ctx,{x:c2.x,y:c2.y,ang:c2.ang,len:VK[c2.k].len,wid:VK[c2.k].wid,k:c2.k,col:c2.col,ph:0},now);
 for(const T of TR)drawTramV(ctx,T);
 for(const v of VEH)drawVeh(ctx,v,now);
 if(DRIVE)drawVeh(ctx,DRIVE,now);
 const ents=[];for(const id in S.npc){const n=S.npc[id];if(!n.in)ents.push({y:n.y,id,n})}if(!DRIVE&&!RIDE)ents.push({y:p.y,pl:1});for(const w of WALK)ents.push({y:w.y,w});
 ents.sort((a,b)=>a.y-b.y);
 for(const e of ents){if(e.pl){const sty=pStyle();
   (LIVE||CRIME?personSit:person)(ctx,p.x,p.y,sty,faceOf(P.fx,P.fy),P.ph,P.mv)}
  else if(e.w){person(ctx,e.w.x,e.w.y,e.w.st,faceOf(e.w.fx,e.w.fy),e.w.ph,true)}
  else{const n=e.n,d=NPCD[e.id];person(ctx,n.x,n.y,d.st,faceOf(n.fx||0,n.fy||1),n.ph||0,n.mv)}}
 for(const e of ents){if(e.pl||e.w)continue;const n=e.n,d=NPCD[e.id];if(Math.hypot(n.x-p.x,n.y-p.y)<115){const lab=d.cit&&!n.met?d.r:d.n;ctx.font='bold 10px Georgia';ctx.textAlign='center';ctx.fillStyle='rgba(20,14,8,.7)';const w=ctx.measureText(lab).width+8;rr(ctx,n.x-w/2,n.y-52,w,13,4);ctx.fill();ctx.fillStyle=d.cop?'#9ab8ff':'#f0e2b0';ctx.fillText(lab,n.x,n.y-42)}}
 for(const b of BLD){if(!b.it||!PLC[b.id]||Math.hypot(b.door[0]-p.x,b.door[1]-p.y)>260||DRIVE)continue;const bob=Math.sin(now/260)*2,open=isOpen(b.id);ctx.fillStyle=open?'#d2aa55':'#8a8a8a';ctx.beginPath();ctx.moveTo(b.door[0],b.door[1]-52+bob);ctx.lineTo(b.door[0]+5,b.door[1]-60+bob);ctx.lineTo(b.door[0],b.door[1]-68+bob);ctx.lineTo(b.door[0]-5,b.door[1]-60+bob);ctx.fill()}
 drawFx(ctx,now);
 const nf=nightF(),wt=wet();ctx.setTransform(1,0,0,1,0,0);
 const h=hour(),dusk=(h>=17&&h<19.5)?1-Math.abs(h-18.2)/1.3:(h>=5&&h<7.5)?1-Math.abs(h-6.2)/1.3:0;
 ctx.globalCompositeOperation='multiply';const r=Math.round(255-nf*190+(-18)*Math.max(0,dusk)),g2=Math.round(255-nf*172-30*Math.max(0,dusk)),b2=Math.round(255-nf*98-62*Math.max(0,dusk));ctx.fillStyle='rgb('+r+','+g2+','+b2+')';ctx.fillRect(0,0,cw,ch);
 if(nf>.05){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.min(.8,nf*.9);ctx.setTransform(z,0,0,z,-cam.x*z,-cam.y*z);layer(LIT);
  for(const k of VEH.concat(DRIVE?[DRIVE]:[])){const fx=Math.cos(k.ang),fy=Math.sin(k.ang),g3=ctx.createRadialGradient(k.x+fx*42,k.y+fy*42,3,k.x+fx*42,k.y+fy*42,62);g3.addColorStop(0,'rgba(255,230,160,.36)');g3.addColorStop(1,'rgba(255,230,160,0)');ctx.fillStyle=g3;ctx.fillRect(k.x+fx*42-62,k.y+fy*42-62,124,124)}ctx.globalAlpha=1}
 ctx.globalCompositeOperation='source-over';ctx.setTransform(1,0,0,1,0,0);
 if(wt>.02)drawRain(ctx,cw,ch,now,wt);
 if(CHASE){const f=Math.floor(now/260)%2;ctx.fillStyle=f?'rgba(200,30,30,.10)':'rgba(30,60,200,.10)';ctx.fillRect(0,0,cw,ch)}}

//#### MODULO: NAVIGAZIONE: costi strada, strisce pedonali, percorsi pedonali ####
const COSTV=new Uint8Array(GW*GH).fill(1);
function xwalk(x,y){for(const cy of HC)for(const cx of VC){const ax=Math.abs(x-cx),ay=Math.abs(y-cy);if((ax<=35&&ay>35&&ay<=52)||(ay<=35&&ax>35&&ax<=52))return true}return false}
function onRoad(x,y){if(y<QY||y>=1000)return false;for(const t of HS)if(y>t&&y<t+SW)return true;for(const t of VS)if(x>t&&x<t+SW)return true;return false}
(function(){for(let cy=0;cy<GH;cy++)for(let cx=0;cx<GW;cx++){const x=cx*CELL+CELL/2,y=cy*CELL+CELL/2;COSTV[cy*GW+cx]=onRoad(x,y)&&!xwalk(x,y)?6:1}})();
function losPath(x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/8);for(let i=1;i<n;i++){const t=i/n,cx=Math.floor((x0+(x1-x0)*t)/CELL),cy=Math.floor((y0+(y1-y0)*t)/CELL);if(!walk(cx,cy)||COSTV[cy*GW+cx]>2)return false}return true}
function findPath(x0,y0,x1,y1){
 const[sx,sy]=nearestWalk(...cellOf(x0,y0)),[tx,ty]=nearestWalk(...cellOf(x1,y1)),s=sy*GW+sx,t=ty*GW+tx;
 if(s===t)return[[x1,y1]];
 const N=GW*GH,gs=new Float32Array(N).fill(1e9),par=new Int32Array(N).fill(-1),cl=new Uint8Array(N),heap=[];
 const push=(f,i)=>{heap.push([f,i]);let k=heap.length-1;while(k>0){const p=(k-1)>>1;if(heap[p][0]<=heap[k][0])break;[heap[p],heap[k]]=[heap[k],heap[p]];k=p}};
 const pop=()=>{const top=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let k=0;for(;;){const a=2*k+1,b=a+1;let m=k;if(a<heap.length&&heap[a][0]<heap[m][0])m=a;if(b<heap.length&&heap[b][0]<heap[m][0])m=b;if(m===k)break;[heap[m],heap[k]]=[heap[k],heap[m]];k=m}}return top};
 const hf=i=>{const dx=Math.abs(i%GW-tx),dy=Math.abs(Math.floor(i/GW)-ty);return Math.max(dx,dy)+.414*Math.min(dx,dy)};
 gs[s]=0;push(hf(s),s);let found=false;
 while(heap.length){const[,i]=pop();if(cl[i])continue;cl[i]=1;if(i===t){found=true;break}
  const cx=i%GW,cy=Math.floor(i/GW);
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=cx+dx,ny=cy+dy;if(!walk(nx,ny))continue;
   if(dx&&dy&&(!walk(cx+dx,cy)||!walk(cx,cy+dy)))continue;const j=ny*GW+nx,c=gs[i]+(dx&&dy?1.414:1)*COSTV[j];if(c<gs[j]){gs[j]=c;par[j]=i;push(c+hf(j),j)}}}
 if(!found)return[];
 const pts=[];for(let i=t;i!==-1;i=par[i])pts.push([(i%GW)*CELL+CELL/2,Math.floor(i/GW)*CELL+CELL/2]);pts.reverse();
 const outp=[];let cur=[x0,y0],k=0;
 while(k<pts.length){let far=k;for(let m=pts.length-1;m>k;m--){if(losPath(cur[0],cur[1],pts[m][0],pts[m][1])){far=m;break}}outp.push(pts[far]);cur=pts[far];k=far+1}
 if(walk(...cellOf(x1,y1)))outp.push([x1,y1]);return outp}
//#### MODULO: MOVIMENTO: collisioni con i mezzi, pedoni che aspettano il traffico ####
function vehBlock(x,y,pad){for(const v of VEH){const dx=x-v.x,dy=y-v.y;if(Math.abs(dx)>v.len||Math.abs(dy)>v.len)continue;const c=Math.cos(v.ang),s=Math.sin(v.ang),lx=dx*c+dy*s,ly=-dx*s+dy*c;if(Math.abs(lx)<v.len/2+pad&&Math.abs(ly)<v.wid/2+pad)return true}
 for(const T of TR)if(Math.abs(x-T.x)<T.len/2+pad&&Math.abs(y-T.y)<12+pad)return true;return false}
const freeP=(x,y)=>free(x,y)&&!vehBlock(x,y,3);
function trafficClose(x,y){for(const v of VEH){if(v.v<6)continue;const c=Math.cos(v.ang),s=Math.sin(v.ang),dx=x-v.x,dy=y-v.y,lx=dx*c+dy*s,ly=-dx*s+dy*c;if(lx>-v.len/2-6&&lx<v.len/2+70&&Math.abs(ly)<v.wid/2+14)return true}
 for(const T of TR)if(T.wait<=0&&Math.abs(y-T.y)<20&&(x-T.x)*T.dir>-T.len/2&&(x-T.x)*T.dir<T.len/2+80)return true;return false}
function want(id){const d=NPCD[id],h=hour();let key;
 const nv=S.npc[id];if(nv&&nv.inv){if(S.t>nv.inv.until)nv.inv=null;else if(nv.inv.follow){if(Math.hypot(nv.x-S.p.x,nv.y-S.p.y)>700&&!nv.in)nv.inv=null;else return{key:'fol'+Math.floor(CLK/800),in:null,pt:[S.p.x,S.p.y]}}else if(isOpen('bar'))return{key:'bar',in:'bar',pt:BI.bar.door}}
 if(d.cop){const c=COP[id];if(c.mode==='chase')return{key:'chase',in:null,pt:[S.p.x,S.p.y]};if(c.mode==='respond')return{key:'resp',in:null,pt:[c.rx,c.ry]};
  if(h<6||h>=22)return{key:'casaF',in:'casaF',pt:BI.casaF.door};const R=d.sch==='patrol2'?PATROL2:PATROL,i=(Math.floor(S.t/25)+(d.sch==='patrol2'?2:0))%R.length;key=R[i];return{key,in:null,pt:SP[key]}}
 if(d.bar&&((h>=18&&h<23)||(d.lunch&&h>=12&&h<13.5)))return{key:'bar',in:'bar',pt:BI.bar.door};
 if(d.shop&&((h>=7&&h<9)||(h>=12&&h<13)||(h>=17&&h<18.5)))return{key:d.shop,in:d.shop,pt:BI[d.shop].door};
 if(d.gym&&h>=17&&h<19.5)return{key:'palestra',in:'palestra',pt:BI.palestra.door};
 if(d.rest&&h>=12.5&&h<13.7)return{key:'ristorante',in:'ristorante',pt:BI.ristorante.door};
 if(d.sch==='wander'){const i=(Math.floor(S.t/14)+Math.ceil(d.wi/2)*5)%SPK.length;key=SPK[i]+(d.wi%2);const q=SP[SPK[i]];return{key,in:null,pt:[q[0]+(d.wi%2?-12:12),q[1]]}}
 key=d.sch[0][1];for(const f of d.sch)if(h>=f[0])key=f[1];
 if(BI[key])return{key,in:key,pt:BI[key].door};return{key,in:null,pt:SP[key]}}
['c2','c4','c6','c8','c16'].forEach(i=>NPCD[i].bar=1);['c4','c6'].forEach(i=>NPCD[i].lunch=1);['c1','c3','c5','c7','c14'].forEach(i=>NPCD[i].shop='panetteria');
function stepNpc(id,dt){const n=S.npc[id],d=NPCD[id];
 if(d.cop&&COP[id].mode!=='patrol'){stepCop(id,dt);return}
 if(n.chat){n.chat.t-=dt;if(n.chat.t<=0)n.chat=null;else{n.mv=false;return}}
 if(n.in==='prigione')return;
 const w=want(id);if(n.in&&n.in===w.in)return;
 if(n.in){const b=BI[n.in];n.x=b.door[0];n.y=b.door[1];n.in=null;n.pk=null}
 if(n.pk!==w.key){n.pk=w.key;n.path=findPath(n.x,n.y,w.pt[0],w.pt[1])}
 let bud=((n.inv&&n.inv.follow)?(Math.hypot(n.x-S.p.x,n.y-S.p.y)>90?125:(Math.hypot(n.x-S.p.x,n.y-S.p.y)>45?95:0)):(d.cop?92:d.cit?62:70))*dt,mv=false;
 while(bud>0&&n.path.length){const q=n.path[0],ex2=q[0]-n.x,ey=q[1]-n.y,e=Math.hypot(ex2,ey)||.001,st=Math.min(bud,e),nx=n.x+ex2/e*st,ny=n.y+ey/e*st;
  if(vehBlock(nx,ny,6)||(onRoad(nx,ny)&&trafficClose(nx,ny))){n.blk=(n.blk||0)+dt;if(n.blk<3)break}else n.blk=0;
  mv=true;if(e<=bud){n.x=q[0];n.y=q[1];bud-=e;n.path.shift()}else{n.x+=ex2/e*bud;n.y+=ey/e*bud;bud=0}if(e>.5){n.fx=ex2;n.fy=ey}}
 n.mv=mv;if(mv)n.ph=(n.ph||0)+dt*9;if(!n.path.length&&w.in)n.in=w.in}
//#### MODULO: SOCIALITÀ: chiacchiere tra passanti, saluti ####
const CHAT_L={gentile:['Che bella giornata, vero?','Mia figlia mi ha scritto ieri.','Il pane di Rosa è il migliore.','Dio ci aiuti.'],chiacchierone:['Hai sentito cos’è successo al porto?','Ai miei tempi…','Ti racconto una cosa che non sai.','Ma lo sai chi ho visto?'],sospettosa:['Parla piano…','Non mi fido di nessuno.','Hai visto quello?','Guarda che i muri hanno orecchie.'],rude:['Che prezzi, maledizione.','Il lavoro è una miseria.','Non rompere.','Sempre le stesse storie.'],triste:['Non è più come una volta…','{Msp}…','Che pena.','Passa tutto, dicono.'],sdegnoso:['Dreadful weather.','These streets are a disgrace.']};
const CHAT_R=['Eh già.','Hai ragione.','Poveri noi.','Dipende.','Lo dicevo io!','Mah.','Sì, sì.'];
const SOC={t:0};
function greetLine(id){const d=NPCD[id],n=S.npc[id],h=hour(),w=wet(),T=d.tone||'gentile';{const br=bubbleRecall(id);if(br)return br}
 if(d.cop)return pk(['Buongiorno.','Tutto in ordine?','Circolare, circolare.']);
 if((n.fr||0)>=2)return pk(['Ehi, '+S.name+'!','Ciao, amico!','Ben trovato!']);
 if(w>.3)return pk(['Che tempaccio…','Prendi l’ombrello, giovanotto.']);
 if(aspetto()<12&&Math.random()<.4)return pk(T==='rude'?['Che schifo.','Fatti un bagno.']:['Poverino…','Sembri stanco.']);
 if(S.heat>30&&Math.random()<.4)return pk(['Ho sentito parlare di te…','Stai attento, ragazzo.']);
 if(T==='rude'&&Math.random()<.5)return null;
 return pk(h<12?['Buongiorno!','Buon giorno.']:h<18?['Buon pomeriggio.','Salve.']:['Buonasera.','Sera.'])}
function stepSocial(dt){SOC.t-=dt;const p=S.p;
 for(const id in S.npc){const n=S.npc[id];if(n.chat){n.chat.bt-=dt;if(n.chat.bt<=0){const o=S.npc[n.chat.with];n.chat.bt=3.5+Math.random()*2.5;
   if(n.chat.lead){say2(n,gx(pk(CHAT_L[NPCD[id].tone||'gentile']),NPCD[id]),2.6);if(o&&o.chat)o.chat.bt=1.5}else say2(n,pk(CHAT_R),2)}}
  n.gr=(n.gr||0)-dt}
 if(SOC.t>0)return;SOC.t=1.2;
 const idle=[];for(const id in S.npc){const n=S.npc[id],d=NPCD[id];if(d.cit&&!n.in&&!n.mv&&!n.chat&&(!n.path||!n.path.length))idle.push(id)}
 for(let i=0;i<idle.length;i++)for(let j=i+1;j<idle.length;j++){const a=S.npc[idle[i]],b=S.npc[idle[j]];if(a.chat||b.chat)continue;
  if(Math.hypot(a.x-b.x,a.y-b.y)<46&&Math.random()<.6){const T=8+Math.random()*9;a.chat={t:T,bt:1,with:idle[j],lead:1};b.chat={t:T,bt:99,with:idle[i],lead:0};a.fx=b.x-a.x;a.fy=b.y-a.y;b.fx=a.x-b.x;b.fy=a.y-b.y}}
 if(INT||PN)return;
 for(const id in S.npc){const n=S.npc[id];if(n.in||n.chat||n.gr>0)continue;if(Math.hypot(n.x-p.x,n.y-p.y)<55&&!ACT){n.gr=70+Math.random()*70;const g=greetLine(id);if(g)say2(n,g,2.4)}}}
//#### MODULO: DIALOGHI: motore di conversazione senza vicoli ciechi ####
let CUR=null;
const frAdd=(id,x)=>{const n=S.npc[id];n.fr=Math.min(8,(n.fr||0)+x)};
function gx(t,d){const f=d&&d.st&&d.st.fem;return t.replace(/\{o\}/g,f?'a':'o').replace(/\{Msp\}/g,f?'Mio marito':'Mia moglie').replace(/\{msp\}/g,f?'mio marito':'mia moglie').replace(/\{sx\}/g,f?'lui':'lei').replace(/\{so\}/g,f?'o':'a').replace(/\{uno\}/g,f?'una':'uno')}
const REL=n=>{const f=n.fr||0;return f>=6?'amico fidato':f>=4?'amico':f>=2?'conoscente':'sconosciuto'};
const tp=(id,l,n,r,req)=>({id,l,n,r,req});
const TOPT={
 gentile:[
  tp('fam','«Ha famiglia qui ad Ashport?»',['«Un figlio al porto e una figlia sarta. E tu, c’è qualcuno che ti aspetta?»'],[{l:'«No, sono solo.»',n:['Ti posa una mano sul braccio. «Allora quando passi dal Circolo, di’ che ti manda {n}. Una minestra non si nega a nessuno.»'],f:i=>frAdd(i,.7)},{l:'«Ho lasciato mia madre al paese.»',n:['«Che Dio la protegga. Scrivile, anche poche righe: le mamme leggono con il cuore.»']}]),
  tp('cibo','«Dove si mangia bene spendendo poco?»',['«Il pane di Rosa consola. Se hai pochi soldi, la zuppa della chiesa a mezzogiorno è gratis.»']),
  tp('pol','«Com’è la polizia, qui?»',['«Brannigan è giusto, per quel che può. Il nuovo, Doyle, fa zelo.»','Abbassa la voce. «Non andare in giro con la faccia di chi nasconde qualcosa.»']),
  tp('sogni','«Cosa desidera uno come lei?»',['Ride piano. «Una casa col balcone e un geranio. Piccolo, ma mio.»'],[{l:'«Ce la farà.»',n:['«Dalla tua bocca a Dio.»'],f:i=>frAdd(i,.4)}])],
 chiacchierone:[
  tp('storia','«Da quanto vive qui?»',['«Venticinque anni! Sono sbarcat{o} con una valigia di cartone e mezza pagnotta.»','Ride da solo. «La città è una madre severa: ti dà poco, ma se sopravvivi ti insegna tutto.»']),
  tp('voci','«Cosa sa sulla gente del quartiere?»',['«Ah, ne so una per ciascuno!» Si guarda intorno. «Il poliziotto beve, il bullo ha paura, e l’uomo con l’anello d’oro non aspetta mai in fila.»'],[{l:'«Quale uomo?»',n:['Si fa serio di colpo. «Ecco, ho parlato troppo. Dimentica.»']}]),
  tp('cibo','«Qual è il segreto del buon pane?»',['«Il pane è fatto di silenzio, farina e fortuna. A Rosa il silenzio riesce meglio che a tutti.»']),
  tp('consiglio','«Che consiglio darebbe a uno appena sbarcato?»',['«Tre. Lavora, taci, sorridi. Se le fai tutte insieme ti prendono per un santo.»'])],
 sospettosa:[
  tp('chi','«Posso chiederle di lei?»',['Ti scruta. «Perché?»'],[{l:'«Per scambiare due parole, nient’altro.»',n:['«Due parole. Va bene. Ma le tue per prime.»'],f:i=>frAdd(i,.2)},{l:'«Forse ha ragione a diffidare.»',n:['«Finalmente uno che lo capisce.»'],f:i=>frAdd(i,.5)}]),
  tp('voci','«Cosa si dice in giro?»',['«Non sono {uno} che parla. Ma ho occhi.» Fa una pausa. «Chi guarda sempre per terra, di solito ha qualcosa da nascondere.»']),
  tp('citta','«Ashport è una città difficile?»',['«È onesta con chi non ha niente da perdere. Gli altri, no.»'])],
 rude:[
  tp('lavoro','«Com’è il lavoro, qui?»',['«Una miseria. Dodici ore, e la paga è scesa da quando sono arrivato.»'],[{l:'«È un’ingiustizia.»',n:['«Almeno uno che lo dice. Resta così e forse ci intendiamo.»'],f:i=>frAdd(i,.5)},{l:'«Meglio di niente.»',n:['«Parli come chi non ha mai avuto fame vera.»']}]),
  tp('rissa','«Si litiga spesso da queste parti?»',['«Ogni sabato. Se vuoi evitare guai non guardare in faccia nessuno.»']),
  tp('rispetto','«Come si guadagna rispetto?»',['Ti guarda un attimo di più. «Rispetto? Non si guadagna chiedendolo.»'])],
 triste:[
  tp('perdita','«Sembra stanc{o}, sta bene?»',['Sorride senza allegria. «{Msp}… non c’è più. E il mio lavoro è sparito con {sx}.»'],[{l:'«Mi dispiace molto.»',n:['«Grazie. Sei il primo che lo dice senza fretta.»'],f:i=>frAdd(i,.8)},{l:'«Ci vuole forza.»',n:['«La forza finisce. Resta l’abitudine.»']}]),
  tp('speranza','«C’è qualcosa che le dà speranza?»',['«I bambini che giocano in strada. Quando li sento non penso a niente.»']),
  tp('citta','«Com’è la vita qui?»',['«Lenta, come il tram del mattino. Ma non cambia mai direzione.»'])],
 sdegnoso:[
  tp('banca','«Che lavoro fa?»',['«I work at the bank. Numbers don’t lie, unlike people.»'],[{l:'«Posso imparare da lei?»',n:['«You? Perhaps. If you learn English, there will be a place.»'],f:i=>frAdd(i,.4)}]),
  tp('quartiere','«Non le piace il quartiere?»',['«It’s noisy, crowded, and everyone shouts. But it pays well to those who live outside it.»'])]};
const TOPX={
 nino:[tp('storia','«Com’è finito a fare il barista?»',['«Mio padre aveva una cantina in Calabria. Il vino lo so fare. La gente, ho imparato qui.»','Asciuga un bicchiere con cura. «Ho aperto il bar con quello che avevo e una cambiale. L’ho pagata in sette anni.»'],[{l:'«Sette anni?»',n:['«Sette anni, ragazzo. Un bicchiere alla volta.»'],f:i=>frAdd(i,.6)}]),
  tp('rissa','«Qui scoppiano risse?»',['«Spesso, ma poche. Chi alza le mani nel mio locale resta senza bere per un mese. Sai cos’è un uomo senza bere? Un uomo senza amici.»']),
  tp('moglie','«E la sua famiglia?»',['Si ferma. «Una moglie in cielo e un figlio che non scrive. Il bar è la mia famiglia.»'],[{l:'«Mi dispiace.»',n:['«Non dispiacerti. Qui trovo gente da ascoltare, e a volte qualcuno ascolta me.»'],f:i=>frAdd(i,.8)}],n=>(n.fr||0)>=2),
  tp('segreto','«Ha mai visto cose che non doveva vedere?»',['Nino abbassa la voce. «Un barista vede tutto e ricorda il giusto. Ho imparato quando dire: “non c’ero”.»','«Chi viene qui il martedì sera non ha mai la stessa faccia del lunedì.»'],[],n=>(n.fr||0)>=3)],
 rosa:[tp('pane','«Come si fa un pane così?»',['«Lievito madre di mia nonna. Non si vende, non si regala.» Sorride. «Ma l’odore sì, quello è per tutti.»']),
  tp('marito','«Suo marito faceva il marinaio?»',['«Sì. Partì un mattino di febbraio con una tazza di caffè nella tasca. Il mare non me l’ha restituita.»'],[{l:'«Mi dispiace.»',n:['«Il pane mi ha tenuta in piedi.»'],f:i=>frAdd(i,.7)}]),
  tp('anello','«Chi è l’uomo con l’anello d’oro?»',['Rosa cambia tono. «Uno che non paga mai. Un po’ perché glielo offro, un po’ perché ho paura.»'],[],n=>(n.fr||0)>=2)],
 vito:[tp('porto','«Com’è la vita al porto?»',['«Si arriva col buio e si esce col buio. Si respira catrame e pesce.» Si stropiccia le mani. «Ma è l’unico posto dove un uomo vale per quanto porta.»']),
  tp('famiglia','«Ha figli, Vito?»',['«Due. Uno vuole fare l’avvocato. Gli ho detto: vai, ma poi non guardarmi con la faccia di chi ha vergogna.»'],[{l:'«Sarà orgoglioso di lei.»',n:['«Speriamo.»'],f:i=>frAdd(i,.6)}]),
  tp('carico','«Sono vere le voci sul carico?»',['Vito si guarda attorno. «Certe casse non si aprono. Chi lo sa lavora a lungo.»'],[],n=>(n.fr||0)>=3)],
 assunta:[tp('paese','«Di dov’è, Assunta?»',['«Di un paese che non c’è più nelle carte. Ho il paese in una scatola di fotografie.»'],[{l:'«Posso vederle?»',n:['«Un giorno. Quando ci conosciamo meglio.»'],f:i=>frAdd(i,.5)}]),
  tp('circolo','«Come funziona il Circolo?»',['«Mutuo soccorso. Se oggi dai, domani ricevi. Chi prende senza dare finisce su un registro vecchio, ma ben tenuto.»'])],
 tommaso:[tp('fabbrica','«Com’è la fabbrica?»',['«Rumore e polvere. Tre morti l’anno scorso. Il padrone manda fiori.»']),
  tp('sciopero','«Si parla di sciopero?»',['«Si parla. Ma chi parla troppo perde il posto. Io ho tre figli.»'],[{l:'«Fa bene a stare attento.»',n:['«Quando sei padre la prudenza è un obbligo.»'],f:i=>frAdd(i,.4)}])],
 anselmo:[tp('fede','«Padre, la fede aiuta qui?»',['«Aiuta a svegliarsi la mattina. Il resto lo fa il pane.»']),
  tp('peccato','«Quali peccati sente più spesso?»',['«La fame, mascherata da furto. La paura, mascherata da rabbia. E poi quelli veri.»'])],
 lucia:[tp('sartoria','«Cuce lei i vestiti che vendono?»',['«Quasi tutti. Ogni cappotto che passa di qui ha già avuto due padroni.»']),
  tp('moda','«Si può essere eleganti con pochi soldi?»',['«Basta la cura. Un colletto stirato vale più di una giacca nuova.»'])]};
const ACC={gentile:['«Che gentile! Dio ti renda merito.»','«Non dovevi… ma grazie di cuore.»'],chiacchierone:['«Ah, un uomo di mondo! Ti racconto una storia che vale il caffè.»'],sospettosa:['Ti guarda, poi accetta. «Va bene. Ma non mi devi niente.»'],rude:['«Eh. Grazie.» Beve in silenzio, ma ti fa posto accanto.'],triste:['«Non lo facevano da tanto…» Gli si inumidiscono gli occhi.'],sdegnoso:['«Thank you. That’s… unexpected.»']};
const REF={gentile:['«Grazie, sono a posto.»'],chiacchierone:['«Offri a me? Domani, domani!»'],sospettosa:['«Non accetto niente dagli sconosciuti.»'],rude:['«Non ho bisogno di elemosine.»'],triste:['«Non ho appetito. Grazie lo stesso.»'],sdegnoso:['«No, thank you.»']};
function playTopic(id,t){const n=S.npc[id],d=NPCD[id],sb=x=>gx(x.replace('{n}',d.n),d);n.topics[t.id]=1;trustAdd(id,.15);frAdd(id,.3);
 const opts=(t.r||[]).map(r=>btn(r.l,()=>{if(r.f)r.f(id);return ex(d.n,r.l.replace(/[«»]/g,''),(r.n||[]).map(sb),[])}));if(opts.length)opts.push(btn('Cambiare discorso',()=>convHub(id)));
 return ex(d.n,gx(t.l,d).replace(/[«»]/g,''),t.n.map(sb),opts)}
function offer(id,kind,cost){const d=NPCD[id],n=S.npc[id],T=d.tone||'gentile',key='of'+kind+day();
 if(n.mem.includes(key))return ex(d.n,'Offro '+kind+'.',['«Me l’hai già offerto oggi, basta così, davvero!»'],[]);
 if(!spend(cost))return convHub(id);n.mem.push(key);
 const p=clamp({gentile:.85,chiacchierone:.9,sospettosa:.45,rude:.55,triste:.7,sdegnoso:.4}[T]+trustOf(id)*.04,.15,.97);
 if(Math.random()<p){frAdd(id,1);trustAdd(id,.6);remember(id,'offerta',kind);say2(n,pk(['Grazie!','Alla salute!','Gentile.']),2.2);note(d.n+' accetta volentieri. Un passo verso l’amicizia.');return ex(d.n,'Ti offro '+(kind==='sigaretta'?'una sigaretta':'un '+kind)+'.',[pk(ACC[T])],[])}
 S.p.money+=cost;return ex(d.n,'Ti offro '+(kind==='sigaretta'?'una sigaretta':'un '+kind)+'.',[pk(REF[T])],[])}
function friendFavor(id){const d=NPCD[id],n=S.npc[id];return ex(d.n,'Mi serve un favore.',['«Dimmi, tra amici si fa.»'],[
 btn('«Mi presti qualche spicciolo?»',()=>{if(S.fl['pr'+id+Math.floor(day()/3)])return ex(d.n,'Mi presti qualche spicciolo?',['«Te li ho già dati poco fa, amico. Aspetta qualche giorno.»'],[]);const a=Math.min(n.wallet||0,10);if(a<3)return ex(d.n,'Mi presti qualche spicciolo?',['«Vorrei, ma sono al verde anch’io.»'],[]);S.fl['pr'+id+Math.floor(day()/3)]=1;n.wallet-=a;S.p.money+=a;n.loan={a,due:day()+4};remember(id,'prestito',String(a));return ex(d.n,'Mi presti qualche spicciolo?',['Ti mette in mano '+fmt(a)+'. «Restituiscili quando puoi. O non farlo, a me basta che tu stia bene.»'],[])}),
 btn('«Parlami bene di me in giro.»',()=>{rumor('aiutato',d.n+' parla bene di '+S.name+' in tutto il quartiere.',[id].concat(Object.keys(S.npc).filter(i=>i!==id&&!S.npc[i].in&&Math.hypot(S.npc[i].x-n.x,S.npc[i].y-n.y)<160)),0);return ex(d.n,'Parlami bene di me in giro.',['«Contaci. Una buona parola non costa niente e vale molto.»'],[])})])}
function talkTo(id){P.path=[];JOY.x=JOY.y=0;if(S.npc[id]&&S.npc[id].angry>S.t){say2(S.npc[id],pk(['Sparisci, ladro!','Non ti parlo!','Chiamo la polizia!']),2.4);return}if(NPCD[id]&&NPCD[id].elite&&!JOB&&aspetto()<40&&(S.npc[id].fr||0)<2){say2(S.npc[id],pk(['Non ho tempo.','Chi lascia entrare certa gente?','Il personale si occupa di queste cose.']),2.4);return}CUR=id;openPanel(talkCfg(id))}
function present(id){return inBld(id).map(i=>btn('Parla con '+NPCD[i].n+' ('+NPCD[i].r+')',()=>{CUR=i;return talkCfg(i)}))}
//#### MODULO: INTERNI: stanze con clienti e lavoro dal vivo (bar, panetteria) ####
let INT=null,JOB=null;const ROOMC={};
const IC={'caffè':'☕',birra:'🍺',vino:'🍷',panino:'🥪',pagnotta:'🍞',biscotti:'🍪','pane e frittata':'🍳'};
const INTR={
 bar:{name:'Bar da Nino',w:360,h:290,door:[180,282],spawn:[180,258],keeper:'nino',kp:[145,52],jb:[311,70],
  solid:[[40,62,210,22],[0,0,360,28],[296,48,32,32],[44,150,64,34],[148,150,64,34],[252,150,64,34]],
  slots:[[70,102,'s'],[110,102,'s'],[150,102,'s'],[190,102,'s'],[230,102,'s'],[40,168,'c'],[112,168,'c'],[144,168,'c'],[216,168,'c'],[248,168,'c'],[320,168,'c']],
  cust:[[70,106],[110,106],[150,106],[190,106],[230,106]],
  stations:[{x:62,y:46,l:'Macchina del caffè',item:'caffè'},{x:128,y:46,l:'Spina della birra',item:'birra'},{x:190,y:46,l:'Scaffale del vino',item:'vino'},{x:240,y:46,l:'Piatto dei panini',item:'panino'}],
  menu:['caffè','birra','vino','panino'],paint:()=>paintBarFancy()},
 panetteria:{name:'Panetteria di Rosa',w:320,h:270,door:[160,262],spawn:[160,238],keeper:'rosa',kp:[150,48],
  solid:[[0,0,320,28],[20,62,240,24],[120,150,80,34],[20,150,24,28],[44,160,24,28],[280,150,24,28]],
  slots:[],cust:[[60,106],[110,106],[160,106],[210,106],[250,106]],
  stations:[{x:60,y:46,l:'Forno',item:'pagnotta'},{x:130,y:46,l:'Vetrina dei biscotti',item:'biscotti'},{x:200,y:46,l:'Teglia di frittata',item:'pane e frittata'}],
  menu:['pagnotta','biscotti','pane e frittata'],paint:()=>paintBakeryFancy()}};
const RM=()=>INTR[INT.id];
function posList(R){return R.slots.length?R.slots:R.cust.map(c=>[c[0],c[1]+4,'t'])}
function roomPatrons(){const k=INT.id,R=INTR[k];return Object.keys(S.npc).filter(id=>S.npc[id].in===k&&id!==R.keeper).sort()}
function slotMap(){const R=RM(),P2=posList(R),ids=JOB?[]:roomPatrons(),used={},map={};if(INT.seat>=0)used[INT.seat]=1;
 for(const id of ids){let h=0;for(const ch of id)h=(h*31+ch.charCodeAt(0))>>>0;let s=h%P2.length,k=0;while(used[s]&&k<P2.length){s=(s+1)%P2.length;k++}used[s]=1;map[id]=s}return map}
function intFree(x,y){const R=RM();if(x<14||x>R.w-14||y<30||y>R.h-14)return false;for(const s of R.solid)if(x>s[0]-4&&x<s[0]+s[2]+4&&y>s[1]-4&&y<s[1]+s[3]+4)return false;
 const sm=slotMap(),P2=posList(R);for(const id in sm){const q=P2[sm[id]];if(Math.hypot(q[0]-x,q[1]-y)<10)return false}
 if(JOB)for(const cu of JOB.cust)if(Math.hypot(cu.x-x,cu.y-y)<10)return false;if(JOB&&JOB.cars)for(const c of JOB.cars)if(!c.gone&&Math.abs(x-c.x)<14&&Math.abs(y-c.y)<26)return false;return true}
function jukebox(){if(!spend(1))return;INT.mt=10;for(const id of roomPatrons())trustAdd(id,.05);say('Parte un disco di Caruso. Qualcuno tamburella sul tavolo.')}
/* ---- lavoro al banco: ordini, mance, pazienza dei clienti ---- */
function jobTick(dt,m){const J=JOB,R=RM(),p=S.p;J.t+=dt;J.gm+=m;
 J.next-=dt;if(J.next<=0&&J.cust.filter(c=>!c.out).length<R.cust.length){spawnCust();J.next=5+Math.random()*6}
 for(const c of J.cust){if(c.out){c.out-=dt;continue}c.pat-=dt;if(c.pat<=0){c.out=1.6;J.failed++;say2(c.o,pk(['Ma quanto ci vuole?!','Me ne vado!','Servizio pessimo!']),1.6);if(c.reg)trustAdd(c.reg,-.3)}}
 J.cust=J.cust.filter(c=>c.out===0||c.out>0);
 J.nag-=dt;if(J.nag<=0){J.nag=18+Math.random()*10;const k=S.npc[R.keeper];if(k)say2(k,J.failed>J.served?'Più svelto, per carità!':pk(['Bravo, continua così.','Il prossimo, forza.','Guarda che c’è fila.']),2.4)}
 p.energy=cl(p.energy-m*.06);p.food=cl(p.food-m*.04);updJob();if(J.gm>=J.total)endJob(false)}
function jobTake(item){if(JOB.carry){say('Hai già le mani occupate: consegna prima ciò che porti.');return}JOB.carry=item;say('Prendi: '+item+'.')}
function jobServe(c){const J=JOB;if(J.carry!==c.order){J.carry=null;c.pat=Math.max(0,c.pat-8);say2(c.o,pk(['Non è quello che ho chiesto!','Ma io volevo '+c.order+'!']),1.8);return}
 J.carry=null;J.served++;const r=c.pat/c.max,tip=(r>.6?2:r>.3?1:0)+(c.reg?2:0);J.tips+=tip;c.out=1.4;c.served=1;say2(c.o,pk(['Grazie!','Ottimo!','Giusto in tempo.']),1.4);if(tip)TXT.push({o:{x:c.x,y:c.y-26},text:'+'+tip+'¢',t:1.6,fl:1});
 if(c.reg){trustAdd(c.reg,.4);frAdd(c.reg,NPCD[c.reg].elite?.8:.4);if(NPCD[c.reg].elite){J.tips+=3;TXT.push({o:{x:c.x,y:c.y-40},text:'+3¢',t:1.6,fl:1})}}}
function jobTalk(c){if(c.talked){say2(c.o,pk(CHAT_R),1.6);return}c.talked=1;c.pat=Math.min(c.max,c.pat+8);if(c.reg){talkTo(c.reg);return}say2(c.o,pk(['Che giornata, eh?','Un caffè e due chiacchiere, ecco cosa serve.','Si lavora, si campa.']),2.2)}
function rosaJob(){const h=hour();if(h<6||h>=19)return cvx('Rosa','«A quest’ora non servo più nessuno. Torna domani mattina.»');if(aspetto()<10)return cvx('Rosa','«Vestito così mi spaventi i clienti. Datti una lavata e torna.»');
 if(S.p.energy<25||S.p.alc>35)return cvx('Rosa','«Sei troppo stanco, ragazzo. Prima riposa.»');
 return ex('Rosa','Le serve una mano al banco?',['«Una mano la prendo volentieri. Quattro ore, cinquanta centesimi e le mance, se sai sorridere.»','Ti porge un grembiule. «Prendi dal forno, dalla vetrina, dalla teglia. E non sbagliare i clienti.»'],[btn('«Va bene.»',()=>{startJob(50);return null}),btn('«Più tardi.»',()=>null)])}
function paintBarRoom(){const R=INTR.bar,c=document.createElement('canvas');c.width=R.w*2;c.height=R.h*2;const g=c.getContext('2d');g.scale(2,2);const rn=rngf(3);
 g.fillStyle='#6a4a2c';g.fillRect(0,0,R.w,R.h);for(let y=0;y<R.h;y+=10){for(let x=((y/10)%2)*18;x<R.w;x+=36){const v=rn()*18-9;g.fillStyle=v>0?'rgba(255,235,200,'+v/80+')':'rgba(0,0,0,'+(-v/80)+')';g.fillRect(x,y,35,9.5)}g.fillStyle='rgba(0,0,0,.28)';g.fillRect(0,y,R.w,.8)}
 g.fillStyle='rgba(0,0,0,.18)';g.fillRect(36,30,258,34);
 g.fillStyle='#5a2a22';g.fillRect(0,0,R.w,28);for(let x=0;x<R.w;x+=14){g.fillStyle='rgba(210,170,85,.12)';g.fillRect(x,0,5,28)}g.fillStyle='#3a2418';g.fillRect(0,20,R.w,10);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,28,R.w,3);
 g.fillStyle='#2a1a10';g.fillRect(44,10,206,3);g.fillRect(44,22,206,3);const cols=['#2f6b3a','#8a3b2e','#b08a3a','#3a4a8a','#6a2a4a','#c8b890'];for(let i=0;i<22;i++){g.fillStyle=cols[i%6];g.fillRect(48+i*9.2,3,4,8);g.fillRect(48+i*9.2,15,4,8)}
 g.fillStyle='#d2aa55';g.fillRect(256,2,36,22);g.fillStyle='#8aa0a8';g.fillRect(258,4,32,18);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(260,5,10,6);
 g.save();g.translate(0,20);
 g.fillStyle='#7a2a24';rr(g,130,216,100,52,6);g.fill();g.strokeStyle='#d2aa55';g.lineWidth=1.5;rr(g,134,220,92,44,4);g.stroke();
 g.fillStyle='rgba(0,0,0,.3)';rr(g,43,46,212,24,4);g.fill();g.fillStyle='#4a2c18';rr(g,40,42,210,22,4);g.fill();g.fillStyle='#8a5a30';rr(g,40,42,210,6,3);g.fill();g.fillStyle='rgba(255,255,255,.12)';g.fillRect(44,43,202,1.5);
 g.fillStyle='rgba(220,230,235,.8)';for(let i=0;i<7;i++){g.beginPath();g.arc(170+i*10,52,2.2,0,6.3);g.fill()}
 for(const q of R.slots)if(q[2]==='s'){g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(q[0]+2,q[1]-10,8,4,0,0,6.3);g.fill();g.fillStyle='#6a2a24';g.beginPath();g.arc(q[0],q[1]-14,7,0,6.3);g.fill();g.fillStyle='#8a3a30';g.beginPath();g.arc(q[0]-1,q[1]-15,5,0,6.3);g.fill()}
 for(const t of[[44,130,64,34],[148,130,64,34],[252,130,64,34]]){g.fillStyle='rgba(0,0,0,.3)';rr(g,t[0]+3,t[1]+4,t[2],t[3],5);g.fill();g.fillStyle='#e8dcc0';rr(g,t[0],t[1],t[2],t[3],5);g.fill();for(let i=0;i<8;i++)for(let j=0;j<4;j++)if((i+j)%2===0){g.fillStyle='rgba(168,54,42,.55)';g.fillRect(t[0]+i*8,t[1]+j*8.5,8,8.5)}g.fillStyle='#3a2a1a';g.beginPath();g.arc(t[0]+t[2]/2,t[1]+t[3]/2,3,0,6.3);g.fill()}
 for(const q of R.slots)if(q[2]==='c'){g.fillStyle='rgba(0,0,0,.3)';rr(g,q[0]-4,q[1]-24,13,13,3);g.fill();g.fillStyle='#5a3a20';rr(g,q[0]-6,q[1]-26,13,13,3);g.fill();g.fillStyle='#7a5230';rr(g,q[0]-4,q[1]-24,9,9,2);g.fill()}
 g.fillStyle='rgba(0,0,0,.35)';rr(g,298,28,30,30,6);g.fill();g.fillStyle='#8a2a24';rr(g,296,24,30,30,6);g.fill();g.fillStyle='#e8c860';rr(g,300,28,22,12,5);g.fill();g.fillStyle='#2a2a2a';g.fillRect(300,44,22,6);
 g.restore();
 g.fillStyle='#b8b8b8';rr(g,52,34,20,12,2);g.fill();g.fillStyle='#2a2a2a';g.fillRect(58,40,8,5);g.fillStyle='#d2aa55';for(const x of[120,134,148])g.fillRect(x,38,3,6);
 g.fillStyle='#e8d8b0';for(const q of[[224,40],[236,40],[248,40]]){g.beginPath();g.ellipse(q[0],q[1],5,3,0,0,6.3);g.fill()}
 g.fillStyle='#14110d';g.fillRect(150,R.h-8,60,8);g.fillStyle='#6a5a3a';rr(g,155,R.h-24,50,12,3);g.fill();
 g.fillStyle='#1a2a38';g.fillRect(0,110,6,40);g.fillRect(R.w-6,110,6,40);g.fillStyle='#d2aa55';g.fillRect(0,110,2,40);g.fillRect(R.w-2,110,2,40);
 g.fillStyle='#3a2418';g.fillRect(0,28,5,R.h);g.fillRect(R.w-5,28,5,R.h);g.fillRect(0,R.h-8,150,8);g.fillRect(210,R.h-8,150,8);return c}
function paintBakery(){const R=INTR.panetteria,c=document.createElement('canvas');c.width=R.w*2;c.height=R.h*2;const g=c.getContext('2d');g.scale(2,2);
 for(let y=0;y<R.h;y+=20)for(let x=0;x<R.w;x+=20){g.fillStyle=((x+y)/20)%2?'#d8cfb8':'#c4b898';g.fillRect(x,y,20,20)}
 g.fillStyle='rgba(60,40,20,.16)';g.fillRect(10,30,300,32);
 g.fillStyle='#e8d9a2';g.fillRect(0,0,R.w,28);g.fillStyle='#2f6a3a';g.fillRect(0,22,R.w,6);
 g.fillStyle='#6a5a4a';rr(g,14,2,64,28,10);g.fill();g.fillStyle='#14110d';rr(g,24,8,44,18,8);g.fill();g.fillStyle='rgba(255,140,40,.85)';rr(g,30,13,32,10,5);g.fill();
 g.fillStyle='#6a4a2a';g.fillRect(96,10,200,3);for(let i=0;i<9;i++){g.fillStyle=['#d9a24a','#c58a38','#e6b85a'][i%3];g.beginPath();g.ellipse(106+i*22,6,9,4,0,0,6.3);g.fill()}
 g.fillStyle='rgba(0,0,0,.3)';rr(g,23,66,242,26,4);g.fill();g.fillStyle='#e8e0cc';rr(g,20,62,240,24,4);g.fill();g.globalAlpha=.5;g.fillStyle='#8aa0a8';rr(g,28,64,224,12,3);g.fill();g.globalAlpha=1;
 for(let i=0;i<9;i++){g.fillStyle=['#d9a24a','#c58a38','#e6b85a','#8a5a2a'][i%4];g.beginPath();g.ellipse(40+i*24,71,8,4,0,0,6.3);g.fill()}
 g.fillStyle='#2a2a2a';rr(g,270,38,28,18,2);g.fill();g.fillStyle='#d2aa55';g.fillRect(274,42,20,6);
 for(const q of[[20,150],[44,160],[280,150]]){g.fillStyle='rgba(0,0,0,.3)';rr(g,q[0]+2,q[1]+3,22,26,4);g.fill();g.fillStyle='#e8e0cc';rr(g,q[0],q[1],22,26,4);g.fill();g.fillStyle='#8a5a2a';g.fillRect(q[0]+3,q[1]+8,16,5)}
 g.fillStyle='#6a4a2a';rr(g,120,150,80,34,5);g.fill();for(let i=0;i<6;i++){g.fillStyle=['#d9a24a','#c58a38'][i%2];g.beginPath();g.ellipse(134+i*12,167,5,7,0,0,6.3);g.fill()}
 g.fillStyle='#14110d';g.fillRect(130,R.h-8,60,8);g.fillStyle='#6a5a3a';rr(g,135,R.h-24,50,12,3);g.fill();
 g.fillStyle='#8a6a3a';g.fillRect(0,28,5,R.h);g.fillRect(R.w-5,28,5,R.h);g.fillRect(0,R.h-8,130,8);g.fillRect(190,R.h-8,130,8);return c}

$('bAz').onclick=()=>{if(ACT||PN||LIVE||RIDE||CRIME||DRIVE||INT)return;openPanel(streetCfg())};
$('bSt').onclick=()=>{if(ACT||PN||LIVE||RIDE||CRIME||DRIVE||INT)return;$('stt').innerHTML=statusHtml();$('stp').style.display='block';$('bd').style.display='block';PN={title:'stato',opts:[]}};

//#### MODULO: REALISMO: orari di apertura, inviti, acquisti ####
let CLK=0;
const fh=x=>{const h=Math.floor(x%24),m=Math.round((x%1)*60);return h+':'+String(m).padStart(2,'0')};
function hoursOf(id){const o=OPEN[id];return o?fh(o[0])+'–'+fh(o[1]>24?o[1]-24:o[1]):''}
function closedMsg(id){const o=OPEN[id],b=BI[id].n.replace(/ ·.*/,'');return b+': chiuso. Apre alle '+fh(o[0])+' (orario '+hoursOf(id)+').'}
function openPlace(id){if(CHASE){hideTry(id);return}if(id==='banca'&&!bOpen()){say('Banca di Ashport: chiusa. Aperta dal lunedì al venerdì, 9–15.');return}if(OPEN[id]&&!isOpen(id)){say(closedMsg(id));return}if(INTR[id]){if(id==='ristorante'&&!ristoranteAccess())return;enterInterior(id);return}if(!PLC[id]){say(BI[id].n?BI[id].n+': non è aperto a te.':'Una casa. Non è tua.');return}openPanel(PLC[id]())}
function nearTarget(){if(INT)return intTarget();const p=S.p;
 if(DRIVE){for(const q of PUMPS)if(Math.hypot(q.x-p.x,q.y-p.y)<75&&Math.abs(DRIVE.v)<25&&!DRIVE.fuelFill)return{l:'Fai rifornimento (benzina '+Math.round(DRIVE.fuel||0)+'%)',f:()=>openPanel(fuelPanel())};const b=BI.officina;if(Math.hypot(b.door[0]-p.x,b.door[1]-p.y)<80&&Math.abs(DRIVE.v)<30)return{l:'Parla con Greco',f:()=>openPanel(sellCarCfg())};return null}
 if(RIDE||CRIME)return null;let best=null,bd=50;
 const T=tramAt();if(T)return{l:'Sali sul tram',f:()=>openPanel(tramPanel(T))};
 for(const b of BLD){if(!b.it)continue;const d=Math.hypot(b.door[0]-p.x,b.door[1]-p.y);if(d<bd){bd=d;const cl2=OPEN[b.id]&&!isOpen(b.id);best={l:cl2?b.n.replace(/ ·.*/,'')+': chiuso · apre alle '+fh(OPEN[b.id][0]):'Entra: '+b.n.replace(/ ·.*/,''),f:()=>openPlace(b.id)}}}
 for(const id in S.npc){const n=S.npc[id],d=NPCD[id];if(n.in)continue;const dd=Math.hypot(n.x-p.x,n.y-p.y);if(dd<bd){bd=dd;best={l:'Parla con '+d.n,f:()=>talkTo(id)}}}
 const c=carNear();if(c){const dd=Math.hypot(c.x-p.x,c.y-p.y);if(dd<bd){bd=dd;best={l:c.stolen?'Sali in macchina':'Auto: forza la portiera',f:()=>openPanel(carPanel(c))}}}
 return best}
/* offrire da bere: solo nel posto giusto e alle persone giuste */
function offerOpts(id){const d=NPCD[id],o2=[];if(d.cop)return o2;
 if(INT&&INT.id==='bar'){if(id!==INTR.bar.keeper&&roomPatrons().includes(id)){o2.push(btn('Offri un caffè (5¢)',()=>offer(id,'caffè',5)))}if(speakeasyOK()&&id!==INTR.bar.keeper&&roomPatrons().includes(id))o2.push(btn('Offri un bicchiere «di quello buono» (15¢)',()=>offer(id,'vino',15)));return o2}
 if(INT)return o2;
 if(!NPCD[id].bar0)o2.push(btn('Offri una sigaretta (3¢)',()=>offer(id,'sigaretta',3)));
 if(isOpen('bar')&&hour()>=11)o2.push(btn('«Le va di andare a bere qualcosa al bar?»',()=>inviteBar(id)));
 return o2}
function inviteBar(id){const d=NPCD[id],n=S.npc[id],T=d.tone||'gentile';
 const p=clamp({gentile:.8,chiacchierone:.9,sospettosa:.35,rude:.5,triste:.6,sdegnoso:.25}[T]+trustOf(id)*.05+(n.fr||0)*.06,.1,.95);
 if(n.inv&&S.t<n.inv.until)return ex(d.n,'Andiamo al bar?',['«Ma ti sto già seguendo!»'],[]);
 if(Math.random()<p){n.inv={until:S.t+180,follow:true};say2(n,'Andiamo, ti seguo.',2.4);return ex(d.n,'Le va di andare a bere qualcosa al bar?',[pk(['«Volentieri! Fai strada, ti seguo.»','«Perché no? Mezz’ora la trovo. Andiamo.»','«Una proposta onesta, accetto.»']),'(Ti segue. Quando siete dentro, offri tu.)'],[])}
 return ex(d.n,'Le va di andare a bere qualcosa al bar?',[pk(REF[T]||['«No, grazie.»'])],[])}
//#### MODULO: GRAFICA: automobili anni Trenta, carri, lampioni, strade, targhe orari ####
function drawCartV(c,v,now){const L=v.len,W=v.wid,sw=Math.sin(now/170+v.ph)*2.4;
 c.fillStyle='#4a2c18';rr(c,L/2-8,-5,20,10,5);c.fill();c.fillStyle='#3a2414';c.beginPath();c.ellipse(L/2+13,0,5,3.2,0,0,6.3);c.fill();c.fillStyle='#1a1008';c.fillRect(L/2+6,-4,6,1.6);
 c.fillStyle='#2a1a10';c.fillRect(L/2-4,-6+sw*.5,4,2);c.fillRect(L/2-4,4-sw*.5,4,2);c.fillRect(L/2+6,-6-sw*.5,4,2);c.fillRect(L/2+6,4+sw*.5,4,2);
 c.strokeStyle='#5a3a22';c.lineWidth=1.4;c.beginPath();c.moveTo(L/2-8,-3);c.lineTo(-L/2+16,-W/2+4);c.moveTo(L/2-8,3);c.lineTo(-L/2+16,W/2-4);c.stroke();
 c.fillStyle='#14110d';for(const x of[-L/2+6,-L/2+24]){c.fillRect(x,-W/2-1.5,9,3.5);c.fillRect(x,W/2-2,9,3.5)}
 c.fillStyle=v.col;rr(c,-L/2,-W/2+2,L-16,W-4,3);c.fill();c.fillStyle='rgba(0,0,0,.22)';for(let i=0;i<7;i++)c.fillRect(-L/2+3+i*5.5,-W/2+2,.8,W-4);
 c.fillStyle='#6a4a2a';for(const q of[[-L/2+8,-3],[-L/2+20,3],[-L/2+30,-2]]){c.beginPath();c.arc(q[0],q[1],4,0,6.3);c.fill();c.strokeStyle='#2a1a0c';c.lineWidth=.8;c.beginPath();c.arc(q[0],q[1],2.6,0,6.3);c.stroke()}
 c.fillStyle='#3a4a5a';rr(c,L/2-20,-4,8,8,3);c.fill();c.fillStyle='#d9a87c';c.beginPath();c.arc(L/2-16,0,3,0,6.3);c.fill();c.fillStyle='#4a4036';c.beginPath();c.ellipse(L/2-16,0,5,3,0,0,6.3);c.fill()}
function drawVeh(c,v,now){c.save();c.translate(v.x,v.y);c.rotate(v.ang);const L=v.len,W=v.wid,k=v.k;
 c.fillStyle='rgba(0,0,0,.32)';rr(c,-L/2+3,-W/2+4,L,W,6);c.fill();
 if(k==='cart'){drawCartV(c,v,now);c.restore();return}
 const col=(v.col&&v.col.length===7)?v.col:'#444444',dk=shade(col,-34),lt=shade(col,24),x0=-L/2+8,x1=L/2-17,blink=v.turn&&Math.floor(now/320)%2,side=v.turn?(angd(v.ang,v.turn.ang)>0?1:-1):0;
 c.fillStyle='#0e0e0e';for(const sx of[-L/2+9,L/2-10]){c.fillRect(sx-5,-W/2-1.5,10,3.5);c.fillRect(sx-5,W/2-2,10,3.5)}
 c.fillStyle='#b8b8b0';for(const sx of[-L/2+9,L/2-10]){c.fillRect(sx-1,-W/2-1,2,2);c.fillRect(sx-1,W/2-1,2,2)}
 c.fillStyle=dk;for(const sx of[-L/2+9,L/2-10]){rr(c,sx-7,-W/2-.5,14,5,2.5);c.fill();rr(c,sx-7,W/2-4.5,14,5,2.5);c.fill()}
 c.fillStyle='#262626';c.fillRect(-L/2+14,-W/2+.6,L-34,2);c.fillRect(-L/2+14,W/2-2.6,L-34,2);
 if(k==='truck'){c.fillStyle=col;rr(c,L/2-21,-W/2+1.5,21,W-3,4);c.fill();c.fillStyle='rgba(20,28,36,.85)';rr(c,L/2-18,-W/2+3.5,8,W-7,2);c.fill();c.fillStyle='rgba(170,200,220,.55)';c.fillRect(L/2-11,-W/2+4,2.4,W-8);
  c.fillStyle='#8a6a3a';rr(c,-L/2,-W/2+1.5,L-24,W-3,2);c.fill();c.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<9;i++)c.fillRect(-L/2+2+i*5.6,-W/2+1.5,.7,W-3);c.strokeStyle='#3a2a14';c.lineWidth=1.2;c.strokeRect(-L/2+.6,-W/2+2,L-25,W-4);
  const kk=Math.floor(v.ph*10)%3;for(let i=0;i<3;i++){if((i+kk)%3===0){c.fillStyle='#6a4a2a';c.beginPath();c.arc(-L/2+10+i*12,0,4.4,0,6.3);c.fill();c.strokeStyle='#2a1a0c';c.lineWidth=.9;c.beginPath();c.arc(-L/2+10+i*12,0,3,0,6.3);c.stroke()}else{c.fillStyle='#a8845a';rr(c,-L/2+5+i*12,-5,10,10,1.5);c.fill();c.strokeStyle='#5a4228';c.lineWidth=.8;c.strokeRect(-L/2+5.5+i*12,-4.5,9,9)}}}
 else if(k==='van'){c.fillStyle=col;rr(c,-L/2+1,-W/2+1.5,L-16,W-3,3);c.fill();c.fillStyle=lt;rr(c,-L/2+4,-W/2+4,L-22,W-8,2);c.fill();c.fillStyle='rgba(0,0,0,.25)';c.fillRect(-L/2+4,-1,L-22,.8);c.fillStyle='#8a3a2a';c.font='bold 6px Georgia';c.textAlign='center';c.fillText('PANE',-L/2+(L-16)/2+1,2);
  c.fillStyle=col;rr(c,L/2-16,-W/2+3,15,W-6,4);c.fill();c.fillStyle='rgba(20,28,36,.85)';rr(c,L/2-13,-W/2+4.5,5,W-9,1.5);c.fill();c.fillStyle='rgba(170,200,220,.55)';c.fillRect(L/2-9,-W/2+5,2,W-10)}
 else{c.fillStyle=col;rr(c,-L/2+1,-W/2+2,L-2,W-4,5);c.fill();
  {const gg=c.createLinearGradient(0,-W/2,0,W/2);gg.addColorStop(0,'rgba(255,255,255,.2)');gg.addColorStop(.5,'rgba(255,255,255,0)');gg.addColorStop(1,'rgba(0,0,0,.24)');c.fillStyle=gg;rr(c,-L/2+1,-W/2+2,L-2,W-4,5);c.fill()}c.fillStyle=lt;rr(c,L/2-17,-W/2+3,15,W-6,4);c.fill();c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=.7;for(const o of[-4,-1.5,1.5,4]){c.beginPath();c.moveTo(L/2-15,o);c.lineTo(L/2-4,o);c.stroke()}
  c.fillStyle='rgba(20,28,36,.82)';rr(c,x0,-W/2+3.5,L-25,W-7,3);c.fill();c.fillStyle=shade(col,-6);rr(c,x0+3,-W/2+5,L-31,W-10,3);c.fill();
  c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=.6;c.beginPath();c.moveTo(x0+(L-25)/2,-W/2+5);c.lineTo(x0+(L-25)/2,W/2-5);c.stroke();
  c.fillStyle='rgba(170,200,220,.55)';c.fillRect(x1-3,-W/2+4,3,W-8);
  if(k==='taxi'){c.fillStyle='#14110d';for(let i=0;i<8;i++)if(i%2===0){c.fillRect(-L/2+10+i*3.2,-W/2+1.4,3.2,1.6);c.fillRect(-L/2+10+i*3.2,W/2-3,3.2,1.6)}c.fillStyle='#f4e6a8';c.fillRect(-3,-2.5,7,5);c.fillStyle='#14110d';c.font='bold 3.5px Georgia';c.textAlign='center';c.fillText('TAXI',.5,1)}
  if(k==='police'){c.fillStyle='#ececec';rr(c,-L/2+14,-W/2+1.5,13,W-3,2);c.fill();const fl=v.chase&&Math.floor(now/160)%2;c.fillStyle=fl?'#e03030':'#701818';c.fillRect(-3,-W/2+4,5,5);c.fillStyle=fl?'#3050e0':'#182060';c.fillRect(-3,W/2-9,5,5)}
  c.fillStyle='#161616';c.beginPath();c.arc(-L/2+3.5,0,3,0,6.3);c.fill();c.fillStyle='#b8b8b0';c.beginPath();c.arc(-L/2+3.5,0,1.2,0,6.3);c.fill()}
 c.fillStyle='#d8d8d0';rr(c,L/2-3,-W/2+5,3,W-10,1);c.fill();c.fillStyle='#f4ecc0';c.beginPath();c.arc(L/2-5,-W/2+3.5,2.6,0,6.3);c.arc(L/2-5,W/2-3.5,2.6,0,6.3);c.fill();
 c.fillStyle='#c8c8c0';c.fillRect(L/2-.5,-W/2+3,1.8,W-6);c.fillRect(-L/2-1,-W/2+3,1.8,W-6);
 c.fillStyle=v.braking?'#ff3030':'#7a1818';c.fillRect(-L/2-.5,-W/2+3,2.2,2.6);c.fillRect(-L/2-.5,W/2-5.6,2.2,2.6);
 if(blink){c.fillStyle='#ffb020';c.fillRect(L/2-2,side*(W/2-2.2)-1,2.6,2.6);c.fillRect(-L/2-.5,side*(W/2-2.2)-1,2.6,2.6)}
 if(v.v>22&&Math.floor(now/140+v.ph*7)%3===0){c.fillStyle='rgba(205,205,205,.22)';c.beginPath();c.arc(-L/2-5-((now/40)%7),W/4,1.6+((now/40)%7)/3,0,6.3);c.fill()}
 c.restore()}
function lampOrn(g,x,y){g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(x+4,y+4,6,3,0,0,6.3);g.fill();g.fillStyle='#14161a';g.beginPath();g.arc(x,y,4.2,0,6.3);g.fill();g.fillStyle='#2a2e36';g.beginPath();g.arc(x,y,3,0,6.3);g.fill();
 g.strokeStyle='#14161a';g.lineWidth=1.6;for(const a of[0,1.57,3.14,4.71]){g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*8,y+Math.sin(a)*8);g.stroke()}
 g.fillStyle='#f4d890';g.beginPath();g.arc(x,y,2.4,0,6.3);g.fill();g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.arc(x-.7,y-.7,.9,0,6.3);g.fill()}
function paintExtra2(){const g=MAP.getContext('2d'),R=rngf(41);
 /* tracce delle ruote, macchie, crepe */
 for(const c of HC)for(const o of[-LO,LO]){g.fillStyle='rgba(20,18,14,.10)';for(const w of[-5,5])g.fillRect(0,c+o+w-1.4,WW,2.8)}
 for(const c of VC)for(const o of[-LO,LO]){g.fillStyle='rgba(20,18,14,.10)';for(const w of[-5,5])g.fillRect(c+o+w-1.4,190,2.8,810)}
 for(let i=0;i<260;i++){const h=R()<.5,c=pk([...HC,...VC]);const x=h?R()*WW:c+(R()-.5)*60,y=h?c+(R()-.5)*60:190+R()*810;g.fillStyle=R()<.5?'rgba(15,12,8,.16)':'rgba(255,255,255,.05)';g.beginPath();g.ellipse(x,y,2+R()*6,1+R()*3,R()*3,0,6.3);g.fill()}
 g.strokeStyle='rgba(20,16,12,.25)';g.lineWidth=.8;for(let i=0;i<70;i++){const h=R()<.5,c=pk(h?HC:VC);let x=h?R()*WW:c+(R()-.5)*50,y=h?c+(R()-.5)*50:190+R()*810;g.beginPath();g.moveTo(x,y);for(let k=0;k<4;k++){x+=(R()-.5)*14;y+=(R()-.5)*14;g.lineTo(x,y)}g.stroke()}
 /* tombini di scolo lungo i cordoli */
 for(const t of HS)for(let x=60;x<WW;x+=150)for(const yy of[t+6,t+SW-6]){g.fillStyle='#2a2a28';g.fillRect(x,yy-2,12,4);g.fillStyle='#55554e';for(let k=0;k<4;k++)g.fillRect(x+1+k*3,yy-1.4,1.6,2.8)}
 /* pali del tram e fili aerei lungo Via della Ferrovia */
 g.strokeStyle='rgba(30,28,26,.55)';g.lineWidth=.8;g.beginPath();g.moveTo(0,955);g.lineTo(WW,955);g.stroke();
 for(let x=80;x<WW;x+=200)for(const yy of[916,996]){g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.arc(x+2,yy+2,2.6,0,6.3);g.fill();g.fillStyle='#1c1e22';g.beginPath();g.arc(x,yy,2.6,0,6.3);g.fill();g.strokeStyle='rgba(30,28,26,.5)';g.lineWidth=.7;g.beginPath();g.moveTo(x,yy);g.lineTo(x,955);g.stroke()}
 /* lampioni a gas ornati */
 for(const y of HS)for(let x=120;x<WW;x+=190){lampOrn(g,x,y-3);lampOrn(g,x+95,y+SW+3)}for(const x of VS)for(let y=330;y<1000;y+=190){lampOrn(g,x-3,y);lampOrn(g,x+SW+3,y+95)}
 /* targhe con gli orari accanto alle porte */
 for(const b of BLD){if(!b.it||!OPEN[b.id])continue;const x=b.door[0]+13,y=b.y+b.h+FH-38;g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x+1,y+1,28,13);g.fillStyle='#1c2b1c';g.fillRect(x,y,28,13);g.strokeStyle='#d2aa55';g.lineWidth=.7;g.strokeRect(x+.5,y+.5,27,12);g.fillStyle='#d2aa55';g.font='bold 5px Georgia';g.textAlign='center';g.fillText('ORARIO',x+14,y+5);g.fillStyle='#f0e2b0';g.font='bold 5.2px Georgia';g.fillText(hoursOf(b.id).replace(/:00/g,''),x+14,y+11)}}
//#### MODULO: INTERNI: arredi e merce visibile ####
function loafG(g,x,y,s){g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(x+1.5,y+2,9*s,4.6*s,0,0,6.3);g.fill();g.fillStyle='#c98a3a';g.beginPath();g.ellipse(x,y,9*s,4.6*s,0,0,6.3);g.fill();g.fillStyle='#e0a850';g.beginPath();g.ellipse(x-1,y-1,6.5*s,2.8*s,0,0,6.3);g.fill();g.strokeStyle='rgba(120,70,20,.7)';g.lineWidth=.9;for(let i=-1;i<=1;i++){g.beginPath();g.moveTo(x+i*3.5*s-1.2,y-2.2*s);g.lineTo(x+i*3.5*s+1.2,y+2.2*s);g.stroke()}}
function paintBarFancy(){const c=paintBarRoom(),g=c.getContext('2d');
 g.fillStyle='#14281c';g.fillRect(300,3,54,22);g.strokeStyle='#8a6a30';g.lineWidth=1.5;g.strokeRect(300,3,54,22);g.fillStyle='rgba(255,255,255,.85)';g.font='bold 5.4px Georgia';g.textAlign='left';[['Caffè 5¢',9],['Birra 10¢',14.5],['Vino 8¢',20],['Panino 12¢',25]].forEach((q,i)=>{if(i<3)g.fillText(q[0],304,q[1]+0);else g.fillText(q[0],304,q[1]-1)});
 g.fillStyle='#d2aa55';g.beginPath();g.arc(20,12,8,0,6.3);g.fill();g.fillStyle='#efe4c8';g.beginPath();g.arc(20,12,6.5,0,6.3);g.fill();g.strokeStyle='#2a2a2a';g.lineWidth=.8;g.beginPath();g.moveTo(20,12);g.lineTo(20,7);g.moveTo(20,12);g.lineTo(24,13);g.stroke();
 for(const q of[[300,36],[330,36]]){g.fillStyle='#6a4a2a';g.fillRect(q[0],q[1],20,14);g.fillStyle='#a89870';g.fillRect(q[0]+2,q[1]+2,16,10)}
 g.strokeStyle='#b8943a';g.lineWidth=2;g.beginPath();g.moveTo(44,86);g.lineTo(248,86);g.stroke();
 for(const q of[[24,260],[336,260]]){g.fillStyle='#4a4a3a';g.beginPath();g.ellipse(q[0],q[1],6,4,0,0,6.3);g.fill()}
 g.fillStyle='rgba(255,230,160,.12)';for(const q of[[90,150],[180,150],[270,150]]){g.beginPath();g.arc(q[0],q[1],38,0,6.3);g.fill()}
 return c}
function paintBakeryFancy(){const c=paintBakery(),g=c.getContext('2d');
 for(let i=0;i<8;i++)loafG(g,108+i*24,7+(i%2)*2,.8);for(let i=0;i<7;i++)loafG(g,112+i*26,20,.7);
 const tray=(x,y,w,l)=>{g.fillStyle='rgba(0,0,0,.25)';rr(g,x+2,y+2,w,16,3);g.fill();g.fillStyle='#7a5a2e';rr(g,x,y,w,16,3);g.fill();g.fillStyle='#e8e0cc';g.fillRect(x+2,y+14,w-4,8);g.fillStyle='#3a2a14';g.font='bold 5.4px Georgia';g.textAlign='center';g.fillText(l,x+w/2,y+20)};
 tray(36,66,70,'PANE 5¢');tray(116,66,70,'BISCOTTI 3¢');tray(196,66,56,'FRITTATA 12¢');
 for(let i=0;i<3;i++)loafG(g,52+i*18,74,1.0);
 g.fillStyle='#e0a850';for(let i=0;i<12;i++){g.beginPath();g.arc(124+(i%6)*10,70+Math.floor(i/6)*7,2.6,0,6.3);g.fill();g.fillStyle='#8a5a2a';g.beginPath();g.arc(124+(i%6)*10,70+Math.floor(i/6)*7,1,0,6.3);g.fill();g.fillStyle='#e0a850'}
 g.fillStyle='#e8c860';rr(g,204,70,40,9,3);g.fill();g.fillStyle='#c8902a';for(let i=0;i<4;i++)g.fillRect(208+i*9,71,.8,7);
 g.fillStyle='#173a22';g.fillRect(240,2,74,22);g.strokeStyle='#8a6a30';g.lineWidth=1.5;g.strokeRect(240,2,74,22);g.fillStyle='rgba(255,255,255,.9)';g.font='bold 5.6px Georgia';g.textAlign='left';g.fillText('Pane          5¢',244,9);g.fillText('Biscotti     3¢',244,15);g.fillText('Frittata    12¢',244,21);
 g.fillStyle='#d2aa55';g.beginPath();g.arc(86,14,7,0,6.3);g.fill();g.fillStyle='#efe4c8';g.beginPath();g.arc(86,14,5.6,0,6.3);g.fill();g.strokeStyle='#2a2a2a';g.lineWidth=.7;g.beginPath();g.moveTo(86,14);g.lineTo(86,10);g.moveTo(86,14);g.lineTo(89,15);g.stroke();
 return c}

//#### MODULO: LAVORO AL BAR: lavare bicchieri o servire, con memoria dei turni ####
const GAME_VERSION='3.7.0';
INTR.bar.sink=[96,46];INTR.bar.rack=[214,46];INTR.bar.dirtyPts=[[76,167],[180,167],[284,167],[110,94],[190,94]];
function lastJob(kind,type){const h=(S.jobHist||[]).filter(j=>j.k===kind&&(!type||j.type===type));return h[h.length-1]||null}
function ninoLavoro(){const lw=lastJob('bar','wash'),ls=lastJob('bar','serve'),last=(S.jobHist||[]).filter(j=>j.k==='bar').slice(-1)[0],L=['Nino smette di asciugare e ti guarda con attenzione.'];
 if(last&&last.day===day()&&last.skill<.35)return ex('Nino','Cerco lavoro, signor Nino.',['«Dopo come è andata oggi? Torna domani, e vedi di svegliarti.»'],[]);
 if(!last)L.push('«Lavoro. Tutti cercano lavoro, e vedo che ti serve.» Si asciuga le mani. «Posso darti un turno a lavare i bicchieri: sessanta centesimi per quattro ore. Non è un granché, ma è un inizio.»');
 else if(last.skill>=.7)L.push('«Ti ricordo. L’ultima volta hai lavorato bene.» Annuisce. «Sai cosa? Se vuoi, ho bisogno di qualcuno al banco. Più soldi, più responsabilità.»');
 else if(last.skill>=.4)L.push('«L’ultima volta non è stato un granché, ma ti ho visto impegnarti. Posso rimetterti a lavare i bicchieri.»');
 else L.push('«L’ultima volta non è andata bene. Posso darti ancora i bicchieri, ma stavolta voglio vederti attento.»');
 const o2=[btn('«Lavo i bicchieri, va bene.» (60¢ per 4 ore)',()=>barWork('wash'))];
 const canServe=(lw&&lw.skill>=.65)||(ls&&ls.skill>=.5)||S.fl.ninoConti||trustOf('nino')>=3;
 if(canServe)o2.push(btn('«Preferirei stare al banco e servire.» ('+(S.fl.ninoConti?80:70)+'¢ più mance)',()=>barWork('serve')));
 else o2.push(btn('«Posso stare al banco a servire?»',()=>ex('Nino','Posso stare al banco a servire?',['«Al banco ci metto chi ho già visto lavorare. Dimostrami con i bicchieri, poi ne parliamo.»'],[])));
 if(!S.fl.ninoConti)o2.push(btn('«So leggere e far di conto.»',()=>{S.fl.ninoConti=1;trustAdd('nino',.5);return ex('Nino','So leggere e far di conto.',['Alza un sopracciglio. «Un istruito. Ne vedo uno l’anno. Se sai tenere in ordine il quaderno delle scorte, al banco ti pago meglio.»'],[btn('«Allora il banco.»',()=>barWork('serve'))])}));
 o2.push(btn('«Ci penso.»',()=>TK.nino()));return ex('Nino','Cerco lavoro, signor Nino.',L,o2)}
const _ninoOld=TK.nino;
TK.nino=()=>{const c=_ninoOld(),last=(S.jobHist||[]).filter(j=>j.k==='bar').slice(-1)[0];
 if(last&&c.text){c.text+='\n\n'+(last.skill>=.7?'Ti dice: «L’ultima volta lavoravi bene. Qui lo ricordiamo.»':last.skill>=.4?'Ti dice: «L’ultima volta me la sei cavata. Si può migliorare.»':'Ti guarda con freddezza: «Quella volta mi hai fatto perdere clienti. Non l’ho dimenticato.»')}return c};
function barWork(kind){kind=kind||'wash';if(trustOf('nino')<-1)return cvx('Nino','«Non ho lavoro per te. Mi hanno parlato male di te.»');
 if(aspetto()<12)return cvx('Nino','«Con questi stracci non ti metto davanti ai clienti. Datti una sistemata.»');
 if(S.p.energy<25||S.p.alc>35)return cvx('Nino','«Sei troppo stanco o troppo brillo: torna quando stai in piedi.»');
 if(!INT||INT.id!=='bar'){if(INT)exitInterior();enterInterior('bar')}
 startJob(kind==='wash'?60:(S.fl.ninoConti?80:70),kind);return null}
function startJob(base,type){type=type||'serve';const R=RM();JOB={kind:INT.id,type,base,t:0,gm:0,total:240,cust:[],next:1.2,served:0,failed:0,tips:0,carry:null,nag:12,dirty:[],stack:0,clean:0,done:0,spawned:0,piled:0,washing:null,over:0};INT.seat=-1;
 if(type==='wash'){INT.x=R.js?R.js[0]:R.sink[0]+30;INT.y=R.js?R.js[1]:46;for(let i=0;i<3;i++){const q=pk(R.dirtyPts),e=JOB.dirty.find(d=>d.x===q[0]&&d.y===q[1]);if(e)e.n++;else JOB.dirty.push({x:q[0],y:q[1],n:1});JOB.spawned++}}
 else{INT.x=R.js?R.js[0]:R.stations[0].x+28;INT.y=R.js?R.js[1]:46}
 $('ap').style.display='block';$('apb').style.display='none';$('apx').textContent='Interrompi il turno';updJob();
 say(type==='wash'?'Ti dai da fare con i bicchieri: raccoglili dai tavoli, lavali al lavello e riponili sullo scaffale.':'Sei dietro al banco. Prendi ciò che ordinano e portalo al cliente giusto.')}
function updJob(){const J=JOB;if(!J)return;const left=Math.max(0,J.total-J.gm),tm=Math.floor(left/60)+'h '+Math.round(left%60)+'m';
 $('apt').textContent=J.type==='fuel'?'Benzinaio · '+tm+' · rifornimenti '+J.served+' · mance '+fmt(J.tips):J.type==='wash'?'Lavare bicchieri · '+tm+' · riposti '+J.done+' · da lavare '+J.dirty.reduce((a,d)=>a+d.n,0):'Al banco · '+tm+' · serviti '+J.served+' · mance '+fmt(J.tips)+(J.carry?' · porti: '+J.carry:'')}
function washTake(d){const J=JOB,t=Math.min(d.n,6-J.stack);if(t<=0){say('Hai le mani piene: vai a lavarli.');return}J.stack+=t;d.n-=t;if(d.n<=0)J.dirty.splice(J.dirty.indexOf(d),1);say('Raccogli '+t+' bicchieri. Portali al lavello.')}
function washStart(){const J=JOB;J.washing={t:0,dur:1.2*J.stack,n:J.stack};J.stack=0}
function washStore(){const J=JOB;J.done+=J.clean;say('Riponi '+J.clean+' bicchieri puliti sullo scaffale.');J.clean=0}
function washTick(dt,m){const J=JOB,R=RM(),p=S.p;J.t+=dt;J.gm+=m;J.next-=dt;
 if(J.next<=0){J.next=5+Math.random()*5;const q=pk(R.dirtyPts),e=J.dirty.find(d=>d.x===q[0]&&d.y===q[1]);if(e)e.n=Math.min(5,e.n+1);else J.dirty.push({x:q[0],y:q[1],n:1});J.spawned++}
 const tot=J.dirty.reduce((a,d)=>a+d.n,0)+J.stack;if(tot>9&&!J.over){J.over=1;J.piled++;const k=S.npc[R.keeper];if(k)say2(k,'Bicchieri dappertutto! Datti una mossa!',2.6)}if(tot<=6)J.over=0;
 if(J.washing){J.washing.t+=dt;if(J.washing.t>=J.washing.dur){J.clean+=J.washing.n;J.washing=null;say('Bicchieri lavati. Ora riponili sullo scaffale.')}}
 J.nag-=dt;if(J.nag<=0){J.nag=20+Math.random()*10;const k=S.npc[R.keeper];if(k)say2(k,J.piled>1?'Così non va. I clienti non hanno più dove bere.':pk(['Bravo, continua così.','Quel tavolo là in fondo è un disastro.','Presto, finiscono i bicchieri puliti.']),2.4)}
 p.energy=cl(p.energy-m*.05);p.food=cl(p.food-m*.035);updJob();if(J.gm>=J.total)endJob(false)}
function endJob(early){const J=JOB;if(!J)return;JOB=null;$('ap').style.display='none';$('apb').style.display='block';$('apx').textContent='Interrompi';
 let skill,pay,did;
 if(J.type==='wash'){did=J.done;skill=clamp(J.done/Math.max(J.spawned,1)-J.piled*.12,0,1);pay=J.done?Math.round(J.base*(.35+.65*skill)*(early?Math.min(1,J.gm/J.total+.15):1)):0}
 else{const tot=J.served+J.failed;did=J.served;skill=tot?J.served/tot:0;const part=early?Math.min(1,J.gm/J.total+.15):1;pay=J.served?Math.round(J.base*(.4+.6*skill)*part)+J.tips:0}
 S.p.money+=pay;S.cnt.earned+=pay;S.jobHist=S.jobHist||[];S.jobHist.push({k:J.kind,type:J.type,day:day(),skill:Math.round(skill*100)/100,pay,early:!!early});if(S.jobHist.length>30)S.jobHist.shift();
 const kp=INTR[J.kind].keeper,who=NPCD[kp].n;
 if(did){S.cnt.jobs++;S.st.astuzia+=.1;trustAdd(kp,skill>.7?1:skill>.4?.3:-.2);remember(kp,'lavoro_'+(skill>.7?'bene':skill>.4?'medio':'male'),J.kind);rumor('lavora',S.name+' lavora '+(skill>.6?'bene':'senza troppa cura')+' '+(({bar:'da Nino',panetteria:'alla panetteria',benzinaio:'al benzinaio',ristorante:'al ristorante'})[J.kind]||'')+'.',[kp].concat(inBld(J.kind)),0)}
 else trustAdd(kp,-.3);
 note((early?'Interrompi il turno. ':'Turno finito. ')+(J.type==='wash'?'Bicchieri riposti: '+J.done+' su '+J.spawned+'. ':'Serviti '+J.served+', abbandoni/errori '+J.failed+'. ')+'Guadagni '+fmt(pay)+(J.tips?' (di cui '+fmt(J.tips)+' di mance)':'')+'. '+(did?(who+(skill>.7?' è soddisfatto.':skill>.4?' ha visto di meglio.':' non è contento.')):who+' scuote la testa.'))}
function intTarget(){const I=INT,R=RM(),J=JOB;if(I.train)return{l:'Allenamento in corso…',f:()=>{}};let best=null,bd=I.seat>=0?80:46;const cand=(l,x,y,f)=>{const d=Math.hypot(x-I.x,y-I.y);if(d<bd){bd=d;best={l,f}}};
 if(J&&J.type==='wash'){if(J.washing)return{l:'Stai lavando i bicchieri…',f:()=>{}};
  if(J.stack<6)for(const d of J.dirty)cand('Raccogli '+d.n+(d.n>1?' bicchieri sporchi':' bicchiere sporco'),d.x,d.y,()=>washTake(d));
  if(J.stack>0)cand('Lava '+J.stack+' bicchieri',R.sink[0],R.sink[1],()=>washStart());
  if(J.clean>0)cand('Riponi '+J.clean+' bicchieri puliti',R.rack[0],R.rack[1],()=>washStore());return best}
 if(J&&J.type==='fuel'){if(J.washing)return{l:J.washing.l||'Al lavoro…',f:()=>{}};let bc=null;for(const c of J.cars){if(c.gone)continue;const dd=Math.hypot(c.x-I.x,146-I.y);cand(c.state==='wait'?'Rifornimento: '+c.want:c.state==='fill'?'Rifornimento…':'Incassa dal cliente',c.x,146,c.state==='wait'?()=>fuelStart(c):c.state==='done'?()=>fuelCollect(c):()=>{});if(best&&dd<=bd+.01)bc=c}if(best&&bc&&!bc.clean&&bc.state!=='fill')best.alt={l:'Pulisci il parabrezza',f:()=>fuelClean(bc)};return best}
 if(J){for(const s of R.stations)cand(s.l+': prendi '+s.item,s.x,s.y,()=>jobTake(s.item));
  for(const c of J.cust){if(c.out)continue;cand(J.carry?'Servi '+J.carry+' a '+c.name:(c.talked?'Ordine di '+c.name+': '+c.order:'Scambia due parole con '+c.name),c.x,c.sy||60,J.carry?()=>jobServe(c):()=>jobTalk(c))}
  if(J.carry)cand('Rimetti a posto: '+J.carry,R.stations[0].x+30,38,()=>{J.carry=null});return best}
 if(I.seat>=0){const sm=slotMap(),P2=posList(R);if(INT.id==='ristorante')cand('Ordina un pasto',I.x,I.y,()=>openPanel(ristMenu()));for(const id in sm){const q=P2[sm[id]];cand('Parla con '+NPCD[id].n,q[0],q[1],()=>talkTo(id))}cand('Parla con '+NPCD[R.keeper].n,R.kp[0],R.kp[1]+34,()=>talkTo(R.keeper));const stand=()=>standUp();if(best)best.alt={l:'Alzati',f:stand};return best||{l:'Alzati',f:stand}}
 cand('Esci',R.door[0],R.door[1]-6,()=>exitInterior());
 const kp=S.npc[R.keeper];if(kp&&kp.in===INT.id)cand('Parla con '+NPCD[R.keeper].n,R.kp[0],R.kp[1]+36,()=>talkTo(R.keeper));
 if(INT.id==='panetteria')for(const x of[60,110,160,210,250])cand('Compra pane e dolci',x,100,()=>openPanel(PLC.panetteria()));
 if(R.acts)for(const a of R.acts())cand(a.l,a.x,a.y,a.f);if(R.jb)cand('Juke-box (1¢)',R.jb[0]-6,R.jb[1]+30,()=>jukebox());
 if(R.train)for(const t of R.train)cand(gymPaid()?t.l:t.l+' (paga prima a Tony)',t.x,t.y,gymPaid()?()=>startTrain(t.k):()=>say('Paga prima l’ingresso a Tony (8¢ al giorno).'));
 const sm=slotMap(),P2=posList(R);for(const id in sm){const q=P2[sm[id]];cand('Parla con '+(NPCD[id].cit&&!S.npc[id].met?NPCD[id].r:NPCD[id].n),q[0],q[1]+6,()=>talkTo(id))}
 const taken=Object.values(sm);if(R.slots.length)for(let i=0;i<R.slots.length;i++){if(taken.includes(i))continue;const q=R.slots[i];cand('Siediti',q[0],q[1]+8,()=>{I.seat=i;I.x=q[0];I.y=q[1]})}
 return best}
function drawWash(c,now){const J=JOB,R=RM(),I=INT;
 c.fillStyle='#b8c0c4';rr(c,R.sink[0]-12,R.sink[1]-8,24,14,3);c.fill();c.fillStyle='#6a8aa0';rr(c,R.sink[0]-9,R.sink[1]-5,18,8,2);c.fill();c.fillStyle='#d8d8d0';c.fillRect(R.sink[0]-1,R.sink[1]-12,2,5);
 if(J.washing)for(let k=0;k<5;k++){const ph=((now/300)+k/5)%1;c.fillStyle='rgba(200,230,255,.85)';c.beginPath();c.arc(R.sink[0]-6+k*3,R.sink[1]-3-ph*8,1.2,0,6.3);c.fill()}
 c.fillStyle='#6a4a2a';rr(c,R.rack[0]-18,R.rack[1]-6,36,9,2);c.fill();c.fillStyle='rgba(220,235,240,.95)';for(let i=0;i<Math.min(8,J.done);i++){c.beginPath();c.arc(R.rack[0]-14+i*4,R.rack[1]-2,1.6,0,6.3);c.fill()}
 for(const d of J.dirty){for(let i=0;i<d.n;i++){c.fillStyle='rgba(235,240,240,.9)';c.beginPath();c.arc(d.x-6+i*5,d.y+Math.sin(i)*2,2.4,0,6.3);c.fill();c.fillStyle='rgba(150,90,40,.85)';c.beginPath();c.arc(d.x-6+i*5,d.y+Math.sin(i)*2,1.2,0,6.3);c.fill()}
  c.font='9px serif';c.textAlign='center';c.fillText('🥃',d.x,d.y-9)}
 c.font='13px serif';c.textAlign='center';if(J.stack)c.fillText('🥃×'+J.stack,I.x+10,I.y-28);if(J.clean)c.fillText('✨×'+J.clean,I.x+10,I.y-28)}
//#### MODULO: INTERFACCIA: mappa dall'interno, versione, sovrapposizioni ####
$('mm').onclick=()=>{if(!started||PN||ACT||LIVE)return;if(JOB){say('Sei di turno: interrompi prima il turno per uscire.');return}openBigMap()};
setInterval(()=>{document.body.classList.toggle('apv',$('ap').style.display==='block')},250);

//#### MODULO: TRAFFICO: guida fluida con distanze di sicurezza e fermate fuori dagli incroci ####
STOPS.length=0;STOPS.push(605,1205,1670,2150);
const IDM={a:55,b:80,T:1.15,s0:8};
function inBox(x,y){for(const cy of HC)for(const cx of VC)if(Math.abs(x-cx)<42&&Math.abs(y-cy)<42)return true;return false}
function spawnFree(x,y,ax){for(const o of VEH){if(ax==='h'?(Math.abs(o.y-y)<12&&Math.abs(o.x-x)<80):(Math.abs(o.x-x)<12&&Math.abs(o.y-y)<80))return false}return true}
function stepVeh(v,dt,peds){
 if(v.chase){stepCopCar(v,dt);return}
 const c=Math.cos(v.ang),s=Math.sin(v.ang);let gap=1e9,lv=0,byLight=false,v0=v.vmax;
 const obs=(dx,dy,len,wid,ang,spd,ped)=>{const rx=dx*c+dy*s,ry=-dx*s+dy*c;if(rx<=0||rx>150)return;const hd=Math.abs(angd(v.ang,ang)),lat=(v.wid+wid)/2+(ped?2:1.5);if(Math.abs(ry)>=lat)return;
  if(!ped&&hd>.6&&!(inBox(v.x,v.y)||inBox(v.x+dx,v.y+dy)))return;const g=rx-v.len/2-len/2;if(g<gap){gap=g;lv=ped?0:Math.max(0,spd*Math.cos(hd));byLight=false}};
 if(!v.ghost)for(const o of VEH)if(o!==v)obs(o.x-v.x,o.y-v.y,o.len,o.wid,o.ang,o.v,false);
 if(DRIVE)obs(DRIVE.x-v.x,DRIVE.y-v.y,DRIVE.len,DRIVE.wid,DRIVE.ang,Math.abs(DRIVE.v),false);
 for(const T of TR)obs(T.x-v.x,T.y-v.y,T.len,22,T.dir>0?0:Math.PI,T.wait>0?0:T.sp,false);
 for(const q of peds)obs(q[0]-v.x,q[1]-v.y,0,10,v.ang,0,true);
 if(!v.turn){const ax=v.axis,front=(ax==='h'?v.x:v.y)+v.dir*v.len/2,pos=ax==='h'?v.x:v.y,cs=ax==='h'?VC:HC;
  for(let i=0;i<3;i++){const dist=(cs[i]-front)*v.dir;
   if(dist>36&&dist<130&&!greenFor(ax)){const g=dist-38;if(g<gap){gap=g;lv=0;byLight=true}}
   if(dist>78&&dist<118&&v.pass!==ax+i&&!(v.plan&&v.plan.i===i)){if(Math.random()<.22&&!(ax==='v'&&i===2))v.plan={i};else v.pass=ax+i}
   if(v.plan&&v.plan.i===i&&dist<80)v0=Math.min(v0,26);
   if(Math.abs(pos-cs[i])<4&&v.pass!==ax+i){v.pass=ax+i;if(v.plan&&v.plan.i===i){const nax=ax==='h'?'v':'h',ndir=ax==='h'?(v.dir>0?1:-1):(v.dir>0?-1:1);
     const cx=ax==='h'?cs[i]:VC[v.idx],cy=ax==='h'?HC[v.idx]:cs[i];let busy=false;for(const o of VEH){if(o===v||o.axis!==nax||o.dir!==ndir)continue;const d=nax==='v'?(o.y-cy)*ndir:(o.x-cx)*ndir;if(Math.abs(nax==='v'?o.x-cx:o.y-cy)<40&&d>-55&&d<75){busy=true;break}}
     if(busy){v.plan=null}else
     v.turn={ang:nax==='h'?(ndir>0?0:Math.PI):(ndir>0?Math.PI/2:-Math.PI/2),axis:nax,dir:ndir,idx:i};v.plan=null}}}}
 const dv=v.v-lv,sstar=IDM.s0+Math.max(0,v.v*IDM.T+v.v*dv/(2*Math.sqrt(IDM.a*IDM.b)));
 let acc=IDM.a*(1-Math.pow(v.v/Math.max(v0,1),4)-Math.pow(sstar/Math.max(gap,.5),2));acc=Math.max(acc,-140);v.braking=acc<-25;
 v.v=Math.max(0,v.v+acc*dt);if(gap<1.5&&v.v>0)v.v=0;
 if(v.v<1&&gap<14&&!byLight){v.sw=(v.sw||0)+dt;if(v.sw>9){v.ghost=4;v.sw=0}}else v.sw=0;if(v.ghost){v.ghost-=dt;if(v.ghost<0)v.ghost=0}
 if(v.turn){const da=angd(v.ang,v.turn.ang),rate=clamp(v.v/14,.5,2.4);v.ang+=clamp(da,-rate*dt,rate*dt);if(Math.abs(da)<.04){v.ang=v.turn.ang;v.axis=v.turn.axis;v.dir=v.turn.dir;v.idx=v.turn.idx;v.turn=null}}
 v.x+=Math.cos(v.ang)*v.v*dt;v.y+=Math.sin(v.ang)*v.v*dt;
 if(!v.turn){if(v.axis==='h'){const L=HC[v.idx]+(v.dir>0?LO:-LO);v.y+=(L-v.y)*Math.min(1,dt*4)}else{const L=VC[v.idx]+(v.dir>0?-LO:LO);v.x+=(L-v.x)*Math.min(1,dt*4)}}
 if(v.axis==='h'){if(v.x>WW+90){if(spawnFree(-90,v.y,'h')){v.x=-90;v.pass=null}else{v.x=WW+90;v.v=0}}if(v.x<-90){if(spawnFree(WW+90,v.y,'h')){v.x=WW+90;v.pass=null}else{v.x=-90;v.v=0}}}
 else{if(v.y>1010){if(spawnFree(v.x,180,'v')){v.y=180;v.pass=null}else{v.y=1010;v.v=0}}if(v.y<180){if(spawnFree(v.x,1010,'v')){v.y=1010;v.pass=null}else{v.y=180;v.v=0}}}}
//#### MODULO: ELEMOSINA: sul marciapiede, mai sulla carreggiata ####
function startLive(kind){const p=S.p,si=spotInfo();P.path=[];P.goal=null;
 if(onRoad(p.x,p.y)){say('Sei in mezzo alla strada. Spostati sul marciapiede, lontano dalle auto.');return}
 if(si.d>66){say('Qui non passa nessuno. Cerca il marciapiede di una strada trafficata, meglio vicino alla piazza, alla chiesa o al bar.');return}
 const ox=si.axis==='x'?18:0,oy=si.axis==='y'?18:0;let hat=[ox,oy];if(onRoad(p.x+hat[0],p.y+hat[1]))hat=[-ox,-oy];
 if(onRoad(p.x+hat[0],p.y+hat[1])){say('Qui il marciapiede è troppo stretto: la strada è a pochi passi. Cerca un punto più largo.');return}
 LIVE={kind,t0:S.t,got:0,n:0,axis:si.axis,c:si.c,next:1.2,traffic:foot(p),wit:{},seen:{},kick:0,hat};
 if(si.axis==='x'){P.fx=0;P.fy=si.c>p.y?1:-1}else{P.fx=si.c>p.x?1:-1;P.fy=0}
 $('ap').style.display='block';$('apb').style.display='none';$('apx').textContent='Alzati e smetti';$('pad').style.display='none';updLive();
 say(kind==='beg'?'Ti fermi sul marciapiede con il cappello davanti. Ora aspetti…':'Ti siedi a riposare sul marciapiede.')}
function personSit(c,x,y,st,face,ph,mv){const H=LIVE&&LIVE.hat?LIVE.hat:[20,0];c.save();c.translate(x,y);
 c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(2,1,12,4,0,0,6.3);c.fill();
 c.fillStyle=st.pants||'#4a4036';c.beginPath();c.ellipse(-5,-3,6,3.2,.3,0,6.3);c.ellipse(5,-3,6,3.2,-.3,0,6.3);c.fill();
 c.fillStyle=st.coat;rr(c,-7,-17,14,13,4);c.fill();
 c.fillStyle=st.coat;c.fillRect(5,-14,10,3.5);c.fillStyle=st.skin;c.fillRect(14,-14,3,3.5);
 c.fillStyle=st.skin;c.beginPath();c.arc(0,-21,5.4,0,6.3);c.fill();c.fillStyle=st.hair;c.beginPath();c.arc(0,-22.5,5.4,3.14,6.28);c.fill();
 if(st.hat&&!(LIVE&&LIVE.kind==='beg')){c.fillStyle=st.hat;c.beginPath();c.ellipse(0,-24,8,3,0,0,6.3);c.fill();rr(c,-4.4,-30,8.8,6.5,2);c.fill()}
 if(LIVE&&LIVE.kind==='beg'){c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(H[0]+1,H[1]+3,9,3,0,0,6.3);c.fill();c.fillStyle=st.hat||'#4a4036';c.beginPath();c.ellipse(H[0],H[1],9,4,0,0,6.3);c.fill();c.fillStyle='#14110d';c.beginPath();c.ellipse(H[0],H[1]-.5,6.5,2.6,0,0,6.3);c.fill();
  const n=Math.min(7,LIVE.got);c.fillStyle='#e0b850';for(let i=0;i<n;i++){c.beginPath();c.arc(H[0]-4+(i%4)*2.6,H[1]-1.4+Math.floor(i/4)*1.6,1.1,0,6.3);c.fill()}}
 c.restore()}
//#### MODULO: INTERNI: sedersi, alzarsi, ospiti che entrano con te ####
function enterInterior(id){P.path=[];JOY.x=JOY.y=0;const R=INTR[id];INT={id,x:R.spawn[0],y:R.spawn[1],fx:0,fy:-1,ph:0,mv:false,seat:-1,mt:0,sp:3,walk:{},leave:{},seen:{},last:{}};if(!ROOMC[id])ROOMC[id]=R.paint();
 const k=S.npc[R.keeper];if(k&&k.in===id)say2(k,id==='bar'?'Benvenuto!':'Buongiorno!',2.4);
 if(id==='bar')for(const q in S.npc){const n=S.npc[q];if(n.inv&&n.inv.follow&&!n.in&&q!=='nino'&&Math.hypot(n.x-S.p.x,n.y-S.p.y)<340){n.inv.follow=false;n.in='bar';n.x=BI.bar.door[0];n.y=BI.bar.door[1];INT.walk[q]={t:0,dur:3};say2(n,'Dopo di te.',2.4)}}
 for(const q of roomPatrons())INT.seen[q]=1}
function exitInterior(){INT=null;JOB=null;JOY.x=JOY.y=0;$('ap').style.display='none';$('apb').style.display='block'}
function standUp(){const I=INT,R=RM();if(I.seat<0)return;I.x=posList(R)[I.seat][0];I.y=posList(R)[I.seat][1]+16;I.seat=-1}
function walkPos(from,to,r,door){const w=[from,[from[0],Math.max(from[1],to[1])>215?215:Math.min(215,Math.max(from[1],to[1]))],[to[0],215],to],segs=[];let tot=0;for(let i=0;i<w.length-1;i++){const d=Math.hypot(w[i+1][0]-w[i][0],w[i+1][1]-w[i][1]);segs.push(d);tot+=d}let t=clamp(r,0,1)*tot,i=0;while(i<segs.length-1&&t>segs[i]){t-=segs[i];i++}const f=segs[i]?t/segs[i]:1;return[w[i][0]+(w[i+1][0]-w[i][0])*f,w[i][1]+(w[i+1][1]-w[i][1])*f,w[i+1][0]-w[i][0],w[i+1][1]-w[i][1]]}
function renderInt(now){const cw=cv.width,ch=cv.height,I=INT,R=RM(),sc=Math.min(cw/R.w,ch*.40/R.h),ox=(cw-R.w*sc)/2,oy=ch*.375+(ch*.40-R.h*sc)/2,c=ctx,J=JOB;
 c.setTransform(1,0,0,1,0,0);c.fillStyle='#0e0a06';c.fillRect(0,0,cw,ch);c.setTransform(sc,0,0,sc,ox,oy);c.drawImage(ROOMC[I.id],0,0,R.w,R.h);
 const sm=slotMap(),P2=posList(R),kn=S.npc[R.keeper],ents=[],door=[R.door[0],R.door[1]-14];
 if(kn&&kn.in===I.id)ents.push({y:R.kp[1]+6,t:'k'});
 for(const id in sm){if(I.walk[id]){const w=I.walk[id],q=P2[sm[id]],pp=walkPos(door,[q[0],q[1]+8],w.t/w.dur);ents.push({y:pp[1]+8,t:'w',id,pp})}else ents.push({y:P2[sm[id]][1]+8,t:'p',id})}
 for(const id in I.leave){const l=I.leave[id],pp=walkPos([l.from[0],l.from[1]+8],door,l.t/l.dur);ents.push({y:pp[1]+8,t:'w',id,pp})}
 if(J)for(const cu of J.cust)ents.push({y:cu.y+8,t:'c',cu});ents.push({y:I.y+8,t:'u'});ents.sort((a,b)=>a.y-b.y);
 const sprite=(f,x,y,st,face,ph,mv)=>{c.save();c.translate(x,y);c.scale(.82,.82);f(c,0,0,st,face,ph,mv);c.restore()};
 for(const e of ents){if(e.t==='k')sprite(person,R.kp[0],R.kp[1]+8,NPCD[R.keeper].st,'s',0,false);
  else if(e.t==='w')sprite(person,e.pp[0],e.pp[1],NPCD[e.id].st,faceOf(e.pp[2],e.pp[3]),now/70,true);
  else if(e.t==='p'){const q=P2[sm[e.id]],st=NPCD[e.id].st;if(q[2]==='t')sprite(person,q[0],q[1]+4,st,'n',0,false);else sprite(personSit,q[0],q[1]+(q[2]==='s'?-4:9),st,'s',0,false);c.fillStyle='#f0e8d0';c.beginPath();c.arc(q[0]+11,q[1]-3+Math.sin(now/600+q[0])*1.2,2.4,0,6.3);c.fill()}
  else if(e.t==='c'){const cu=e.cu;c.globalAlpha=cu.out?Math.max(.2,cu.out/1.6):1;sprite(person,cu.x,cu.y+8,cu.st,'n',0,false);c.globalAlpha=1}
  else{if(I.seat>=0)sprite(personSit,I.x,I.y+9,pStyle(),'s',0,false);else sprite(person,I.x,I.y+8,pStyle(),faceOf(I.fx,I.fy),I.ph,I.mv);
   if(J&&J.carry){c.font='14px serif';c.textAlign='center';c.fillText(IC[J.carry]||'•',I.x+8,I.y-26)}}}
 if(J)for(const cu of J.cust){if(cu.out)continue;bubble(c,cu.x,cu.y-30,(IC[cu.order]||'')+' '+cu.order,1);const r=clamp(cu.pat/cu.max,0,1);c.fillStyle='rgba(0,0,0,.5)';c.fillRect(cu.x-14,cu.y-27,28,3);c.fillStyle=r>.6?'#5ab05a':r>.3?'#d8b030':'#d04040';c.fillRect(cu.x-14,cu.y-27,28*r,3)}
 if(JOB&&JOB.type==='wash')drawWash(c,now);
 if(INT.train)drawTrain(c,now);
 if(JOB&&JOB.type==='fuel')drawFuel(c,now);
 if(INT.id==='bar'){c.fillStyle='rgba(230,230,230,.5)';for(let k=0;k<3;k++){const ph=((now/1700)+k/3)%1;c.beginPath();c.arc(62+Math.sin(ph*6+k)*2,32-ph*18,1.6+ph*2.4,0,6.3);c.fill()}}
 if(I.mt>0&&R.jb){c.font='bold 11px Georgia';c.fillStyle='#e8c860';for(let k=0;k<4;k++){const ph=((now/1200)+k/4)%1;c.fillText(k%2?'♪':'♫',R.jb[0]-6+Math.sin(ph*5+k)*7,R.jb[1]+4-ph*26)}}
 for(const t of TXT){const o=t.o;let x=null,y=null;if(o===S.p){x=I.x;y=I.y-30}else if(kn&&o===kn){x=R.kp[0];y=R.kp[1]-22}else{for(const id in sm)if(S.npc[id]===o){x=P2[sm[id]][0];y=P2[sm[id]][1]-30}if(J)for(const cu of J.cust)if(o===cu.o){x=cu.x;y=cu.y-44}if(x===null&&t.fl&&J)for(const cu of J.cust)if(o.x===cu.x){x=cu.x;y=cu.y-40}}
  if(x!==null){if(t.fl){c.font='bold 12px Georgia';c.textAlign='center';c.fillStyle='#f0d070';c.fillText(t.text,x,y)}else bubble(c,x,y,t.text,Math.min(1,t.t*2))}}
 c.globalCompositeOperation='lighter';for(const q of[[90,120],[R.w-90,120],[R.w/2,200]]){const g=c.createRadialGradient(q[0],q[1],4,q[0],q[1],120);g.addColorStop(0,'rgba(255,190,100,.20)');g.addColorStop(1,'rgba(255,190,100,0)');c.fillStyle=g;c.fillRect(0,0,R.w,R.h)}
 c.globalCompositeOperation='multiply';const vg=c.createRadialGradient(R.w/2,R.h/2,70,R.w/2,R.h/2,250);vg.addColorStop(0,'rgb(255,255,255)');vg.addColorStop(1,'rgb(90,70,60)');c.fillStyle=vg;c.fillRect(0,0,R.w,R.h);c.globalCompositeOperation='source-over';c.setTransform(1,0,0,1,0,0)}

//#### MODULO: FISICO: muscoli, resistenza, allenamento e combattimento ####
function ensurePhys(){const p=S.p;if(p.str===undefined){p.str=8;p.sta=10;p.box=0;p.sore=0}}
function physBuild(){ensurePhys();return clamp(1+(S.p.str-20)/160,.88,1.3)}
function physLabel(){ensurePhys();const x=S.p.str;return x<12?'gracile e denutrito':x<25?'magro':x<40?'normale':x<58?'robusto':x<78?'muscoloso':'atletico'}
function gainStr(x){ensurePhys();const p=S.p,f=(p.food>35?1:.4)*(1-p.sore/140);p.str=clamp(p.str+x*f*.6*(1-p.str/110),0,100)}
function fightChance(opp){ensurePhys();const p=S.p;return clamp(.46+(p.str+p.box*.7-opp)/85+(p.health-70)/300+(p.energy-50)/320-p.wound/300-p.alc/400-p.sore/400,.05,.9)}
//#### MODULO: PALESTRA: Boxing Club, istruttore e malavita ####
Object.assign(BI.casaG,{id:'palestra',n:'PALESTRA · BOXING CLUB',it:1,sc:'#2a1c14',ac:'#8a2a24',dc:'#3a2418',rc:'#6a5a50',wc:'#7a4a3a'});BI.palestra=BI.casaG;delete BI.casaG;OPEN.palestra=[9,21];
PLC.palestra=()=>cvx('Palestra',['Ingresso: 8¢ al giorno, 120¢ al mese. Orario '+hoursOf('palestra')+'.'],[]);
NPCD.tony={n:'Maestro Tony',r:'istruttore di pugilato',st:{coat:'#e8e4d8',hair:'#8a8a8a',skin:'#d9a87c',pants:'#2a2a2a',build:1.15},sch:[[0,'casaH'],[9,'palestra'],[21,'casaH']]};
NPCD.toro={n:'Toro',r:'picchiatore al soldo della malavita',mala:1,st:{coat:'#3a2a2a',hair:'#181210',skin:'#d4a070',pants:'#2a2a30',build:1.3},sch:[[0,'casaE'],[15.5,'palestra'],[19.5,'biliardi'],[23,'casaE']]};
['c6','c16'].forEach(i=>NPCD[i].gym=1);
INTR.palestra={name:'Palestra',w:360,h:270,door:[180,262],spawn:[180,238],keeper:'tony',kp:[312,186],
 solid:[[0,0,360,28],[196,38,140,96],[24,170,130,34],[282,196,58,40]],slots:[],cust:[[140,100],[150,214],[250,170],[70,238],[320,120]],
 train:[{k:'sacco',x:100,y:100,l:'Sacco da pugilato'},{k:'pesi',x:90,y:216,l:'Sollevamento pesi'},{k:'corda',x:240,y:214,l:'Salto con la corda'},{k:'spar',x:186,y:92,l:'Sparring sul ring'}],
 stations:[],menu:[],paint:()=>paintGym()};
function gymPaid(){return S.fl.gymDay===day()||(S.fl.gymUntil||0)>=day()}
const TRAINS={sacco:{l:'Sacco da pugilato',u:'colpi',dur:9,str:.5,box:1.6,sta:.5,en:16,food:8,sore:18,tip:['Alza la guardia!','Ruota i fianchi!','Colpisci, non spingere!']},
 pesi:{l:'Sollevamento pesi',u:'ripetizioni',dur:10,str:1.1,box:0,sta:.2,en:18,food:10,sore:26,tip:['Schiena dritta!','Respira!','Ancora una, forza!']},
 corda:{l:'Salto con la corda',u:'salti',dur:8,str:.2,box:.3,sta:1.2,en:20,food:8,sore:10,tip:['Più leggero sui piedi!','Mantieni il ritmo!']},
 spar:{l:'Sparring sul ring',u:'round',dur:12,str:.5,box:2.4,sta:.6,en:22,food:12,sore:24,tip:['Guardia alta!','Muoviti!','Incassa e rispondi!']}};
function startTrain(k){const T=TRAINS[k],p=S.p;ensurePhys();
 if(p.energy<T.en+8){say('Sei troppo stanco per allenarti. Riposa e mangia qualcosa.');return}if(p.food<22){say('Hai troppa fame per reggere l’allenamento.');return}if(p.sore>65){say('Sei troppo indolenzito: i muscoli hanno bisogno di riposo.');return}
 if(k==='spar'){const o=S.npc.toro&&S.npc.toro.in==='palestra'?'toro':(S.npc.tony&&S.npc.tony.in==='palestra'?'tony':null);if(!o){say('Non c’è nessuno con cui fare sparring.');return}INT.opp=o}
 INT.train={k,t:0,dur:T.dur,tip:2.2,before:physLabel()};INT.mv=true;JOY.x=JOY.y=0;$('ap').style.display='block';$('apb').style.display='none';$('apx').textContent='Smetti';updTrain()}
function updTrain(){const T=INT.train,d=TRAINS[T.k];$('apt').textContent=d.l+' · '+Math.floor(T.t*(T.k==='corda'?5:T.k==='sacco'?3:T.k==='pesi'?.8:.3))+' '+d.u}
function trainTick(dt){const T=INT.train;T.t+=dt;INT.ph+=dt*11;INT.mv=true;T.tip-=dt;if(T.tip<=0){T.tip=2.6;const ck=S.npc.tony;if(ck&&ck.in==='palestra')say2(ck,pk(TRAINS[T.k].tip),2)}updTrain();if(T.t>=T.dur)endTrain(false)}
function endTrain(early){const T=INT.train,d=TRAINS[T.k],p=S.p;INT.train=null;INT.mv=false;$('ap').style.display='none';$('apb').style.display='block';$('apx').textContent='Interrompi';
 const f=early?clamp(T.t/T.dur,.15,1)*.6:1,m=1-p.sore/140;let extra='';
 if(T.k==='spar'&&!early){const opp=INT.opp==='toro'?70:45,ch=fightChance(opp),win=Math.random()<ch;
  if(win){p.box=clamp(p.box+d.box*.9,0,70);extra=' Metti a segno colpi puliti.';if(INT.opp==='toro'){rumor('rissa_vinta',S.name+' ha tenuto testa a Toro in palestra.',['toro'].concat(roomPatrons()),0);trustAdd('toro',1);extra+=' Toro annuisce: «Non male.»'}}
  else{p.health=cl(p.health-6-Math.random()*8);p.wound=cl(p.wound+8);p.box=clamp(p.box+d.box*.5,0,70);extra=' Ne prendi parecchie. Ferite: '+woundL()+'.';if(INT.opp==='toro'&&Math.random()<.4){trustAdd('toro',.4);extra+=' Toro: «Ci metti il cuore, almeno.»'}}}
 else{p.box=clamp(p.box+d.box*f*m*.6,0,70)}
 gainStr(d.str*f);p.sta=clamp(p.sta+d.sta*f*m*(1-p.sta/110),0,100);p.energy=cl(p.energy-d.en*f);p.food=cl(p.food-d.food*f);p.sore=clamp(p.sore+d.sore*f,0,100);
 const now=physLabel();note(d.l+(early?' interrotto. ':' finito. ')+'Sei stanco e indolenzito.'+extra+(now!==T.before?' Il tuo fisico ora è: '+now+'.':''));}
function intTick(dt){const I=INT,R=RM(),m=JOB?dt*1.6:(I.train?dt*4.4:dt*CFG.mps);tick(dt,m,1);if(INT!==I)return;I.mt=Math.max(0,I.mt-dt);I.sp-=dt;const busy=(JOB&&JOB.washing)||I.train,mag=Math.hypot(JOY.x,JOY.y);
 if(I.seat>=0&&mag>.5)standUp();if(I.seat>=0)S.p.energy=cl(S.p.energy+m*.05);
 if(I.seat<0&&!busy){I.mv=false;if(mag>.18){const sp=82*Math.min(1,mag),vx=JOY.x/mag*sp*dt,vy=JOY.y/mag*sp*dt,stk=!intFree(I.x,I.y);
   if(stk||intFree(I.x+vx,I.y+vy)){I.x+=vx;I.y+=vy}else if(intFree(I.x+vx,I.y))I.x+=vx;else if(intFree(I.x,I.y+vy))I.y+=vy;I.x=clamp(I.x,14,R.w-14);I.y=clamp(I.y,30,R.h-14);I.fx=JOY.x;I.fy=JOY.y;I.mv=true;I.ph+=dt*9}}
 const cur=roomPatrons(),sm=slotMap(),P2=posList(R);
 for(const id of cur){if(!I.seen[id]){I.seen[id]=1;if(!I.walk[id])I.walk[id]={t:0,dur:2.6}}if(sm[id]!==undefined)I.last[id]=P2[sm[id]]}
 for(const id of Object.keys(I.seen))if(!cur.includes(id)){delete I.seen[id];if(I.last[id])I.leave[id]={t:0,dur:2.4,from:I.last[id]}}
 for(const id in I.walk){I.walk[id].t+=dt;if(I.walk[id].t>=I.walk[id].dur)delete I.walk[id]}for(const id in I.leave){I.leave[id].t+=dt;if(I.leave[id].t>=I.leave[id].dur)delete I.leave[id]}
 if(I.train)trainTick(dt);
 if(JOB){if(JOB.type==='wash')washTick(dt,m);else if(JOB.type==='fuel')fuelTick(dt,m);else jobTick(dt,m)}
 else if(I.sp<=0){I.sp=4+Math.random()*5;if(cur.length){const id=pk(cur);say2(S.npc[id],gx(pk(CHAT_L[NPCD[id].tone||'gentile']),NPCD[id]),2.6)}}}
function drawTrain(c,now){const T=INT.train,I=INT,ph=now/110;if(!T)return;c.save();
 if(T.k==='sacco'){const bx=I.x,sw=Math.sin(ph*1.6)*5;c.fillStyle='#6a3a22';c.beginPath();c.arc(bx+sw,I.y-26,6,0,6.3);c.fill();c.strokeStyle='rgba(255,255,255,.35)';c.beginPath();c.arc(bx+sw,I.y-26,6,0,3);c.stroke()}
 if(T.k==='pesi'){const up=Math.abs(Math.sin(ph*.35))*10;c.strokeStyle='#2a2a2a';c.lineWidth=2;c.beginPath();c.moveTo(I.x-14,I.y-30-up);c.lineTo(I.x+14,I.y-30-up);c.stroke();c.fillStyle='#3a3a3a';for(const dx of[-14,-11,11,14]){c.beginPath();c.arc(I.x+dx,I.y-30-up,4,0,6.3);c.fill()}}
 if(T.k==='corda'){const a=(ph*.9)%6.28;c.strokeStyle='#d8c890';c.lineWidth=1;c.beginPath();c.ellipse(I.x,I.y-12,13,16,0,a,a+4.2);c.stroke()}
 if(T.k==='spar'){const st=NPCD[INT.opp].st;c.save();c.translate(I.x+24,I.y);c.scale(.82,.82);person(c,0,0,st,'w',ph,true);c.restore();c.fillStyle='#f0d070';c.font='bold 9px Georgia';c.textAlign='center';if(Math.floor(ph/3)%2)c.fillText('💥',I.x+12,I.y-26)}
 c.fillStyle='rgba(170,210,240,.8)';for(let k=0;k<3;k++){const q=((now/400)+k/3)%1;c.beginPath();c.arc(I.x-6+k*6,I.y-34-q*6,.9,0,6.3);c.fill()}c.restore()}
function paintGym(){const R=INTR.palestra,c=document.createElement('canvas');c.width=R.w*2;c.height=R.h*2;const g=c.getContext('2d');g.scale(2,2);const rn=rngf(9);
 g.fillStyle='#a08258';g.fillRect(0,0,R.w,R.h);for(let y=0;y<R.h;y+=12){for(let x=((y/12)%2)*20;x<R.w;x+=40){const v=rn()*16-8;g.fillStyle=v>0?'rgba(255,240,200,'+v/90+')':'rgba(0,0,0,'+(-v/90)+')';g.fillRect(x,y,39,11.5)}g.fillStyle='rgba(0,0,0,.22)';g.fillRect(0,y,R.w,.7)}
 g.fillStyle='#7a4a3a';g.fillRect(0,0,R.w,28);for(let y=0;y<28;y+=5)for(let x=(y/5%2)*8;x<R.w;x+=16){g.fillStyle='rgba(0,0,0,'+(.06+rn()*.1)+')';g.fillRect(x,y,15,4)}g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,28,R.w,3);
 g.fillStyle='#e8dcc0';g.fillRect(22,4,22,18);g.fillStyle='#8a2a24';g.font='bold 5px Georgia';g.textAlign='center';g.fillText('RING',33,13);g.fillStyle='#14281c';g.fillRect(150,3,90,21);g.strokeStyle='#8a6a30';g.lineWidth=1.4;g.strokeRect(150,3,90,21);g.fillStyle='rgba(255,255,255,.9)';g.font='bold 5.3px Georgia';g.textAlign='left';g.fillText('INGRESSO 8¢ · MENSILE 120¢',154,11);g.fillText('ORARIO 9–21 · SI SUDA',154,19);
 g.fillStyle='#d2aa55';g.beginPath();g.arc(285,12,8,0,6.3);g.fill();g.fillStyle='#efe4c8';g.beginPath();g.arc(285,12,6.5,0,6.3);g.fill();g.strokeStyle='#2a2a2a';g.lineWidth=.8;g.beginPath();g.moveTo(285,12);g.lineTo(285,7);g.moveTo(285,12);g.lineTo(289,13);g.stroke();
 for(let i=0;i<6;i++){g.fillStyle='#2f4a3a';g.fillRect(2,40+i*18,12,16);g.fillStyle='#8a8a7a';g.fillRect(11,46+i*18,2,3)}
 for(const x of[70,100,130]){g.strokeStyle='#2a2a2a';g.lineWidth=1;g.beginPath();g.moveTo(x,28);g.lineTo(x,56);g.stroke();g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.arc(x+3,66,9,0,6.3);g.fill();g.fillStyle='#6a3a22';g.beginPath();g.arc(x,63,9,0,6.3);g.fill();g.fillStyle='#8a5232';g.beginPath();g.arc(x-2,61,5,0,6.3);g.fill()}
 g.fillStyle='rgba(0,0,0,.28)';rr(g,199,42,136,92,4);g.fill();g.fillStyle='#2a4a7a';rr(g,196,38,136,92,4);g.fill();g.strokeStyle='#e8e0cc';g.lineWidth=1.2;g.strokeRect(204,46,120,76);
 g.strokeStyle='#c83a2a';g.lineWidth=1.8;for(const o of[0,3,6]){g.beginPath();g.rect(196+o,38+o,136-o*2,92-o*2);g.stroke()}g.fillStyle='#d8d8d0';for(const q of[[196,38],[332,38],[196,130],[332,130]]){g.beginPath();g.arc(q[0],q[1],3.4,0,6.3);g.fill()}
 g.fillStyle='#e8e0cc';g.font='bold 7px Georgia';g.textAlign='center';g.fillText('ASHPORT BOXING',264,86);
 g.fillStyle='rgba(0,0,0,.3)';rr(g,26,174,130,34,3);g.fill();g.fillStyle='#6a4a2a';rr(g,24,170,130,34,3);g.fill();for(let i=0;i<4;i++){const x=40+i*28;g.fillStyle='#2a2a2a';g.fillRect(x-12,182,24,3);for(const dx of[-12,-8,8,12]){g.fillStyle='#3a3a3a';g.beginPath();g.arc(x+dx,183.5,3.6,0,6.3);g.fill()}}
 g.fillStyle='#4a3a2a';rr(g,50,222,50,14,3);g.fill();g.fillStyle='#8a2a24';rr(g,52,224,46,10,2);g.fill();for(let i=0;i<5;i++){g.fillStyle='#2a2a2a';g.beginPath();g.arc(116+i*10,238,3,0,6.3);g.fill()}
 g.fillStyle='#3a6a4a';rr(g,200,196,80,40,6);g.fill();g.strokeStyle='#e8e0cc';g.lineWidth=1;g.strokeRect(206,202,68,28);
 g.fillStyle='rgba(0,0,0,.3)';rr(g,285,200,58,40,3);g.fill();g.fillStyle='#5a3a22';rr(g,282,196,58,40,3);g.fill();g.fillStyle='#e8dcc0';g.fillRect(290,202,18,12);g.fillStyle='#2a2a2a';g.fillRect(320,204,10,10);
 g.fillStyle='#3a3a3a';rr(g,300,150,18,24,3);g.fill();g.fillStyle='#d8d8d0';g.beginPath();g.arc(309,158,5,0,6.3);g.fill();
 g.fillStyle='#14110d';g.fillRect(150,R.h-8,60,8);g.fillStyle='#6a5a3a';rr(g,155,R.h-24,50,12,3);g.fill();
 g.fillStyle='#4a2a1c';g.fillRect(0,28,5,R.h);g.fillRect(R.w-5,28,5,R.h);g.fillRect(0,R.h-8,150,8);g.fillRect(210,R.h-8,150,8);return c}
TK.tony=()=>{const f=first('tony'),L=[f?'Un uomo con le mani come badili ti squadra da capo a piedi. «Ehi, magrolino. Cerchi un posto dove diventare uomo?»':'«Allora, ci alleniamo oggi?»'],o2=[];
 if(!gymPaid())o2.push(btn('Paga l’ingresso del giorno (8¢)',()=>{if(!spend(8))return null;S.fl.gymDay=day();return ex('Tony','Ecco gli otto centesimi.',['«Sacco, pesi, corda. Niente stupidaggini.»'],[])}),btn('Iscrizione mensile (120¢)',()=>{if(!spend(120))return null;S.fl.gymUntil=day()+30;return ex('Tony','Voglio iscrivermi per un mese.',['«Bravo. Un mese di sudore e vedremo cosa esce.»'],[])}));
 o2.push(btn('«Come mi alleno?»',()=>coachAdvice()),btn('«Chi è quel tipo grosso?»',()=>ex('Tony','Chi è quel tipo grosso?',['Tony abbassa la voce. «Toro. Un bravo ragazzo con un brutto mestiere. Non fare domande, se non vuoi risposte.»'],[])));
 return cvx('Maestro Tony',L,o2)};
function coachAdvice(){const p=S.p;ensurePhys();const t=p.str<15?'«Sei pelle e ossa. Mangia, ragazzo: pane, carne, uova. I muscoli si fanno anche a tavola. Poi pesi leggeri e corda.»':p.str<40?'«Stai mettendo su qualcosa. Sacco e pesi a giorni alterni, e riposa quando sei indolenzito.»':'«Hai un buon fisico. Se vuoi migliorare ancora, sparring. Ma impara a incassare.»';return ex('Tony','Come mi alleno?',[t],[])}
TK.toro=()=>{first('toro');const p=S.p;ensurePhys();const L=p.str<20?['Un tipo enorme smette di colpire il sacco e ti squadra.','«Che vuoi, scheletro? Qui si suda, non si guarda.»']:p.str<45?['Toro ti studia mentre si asciuga il collo.','«Non sei più lo stecco di prima. Continua così.»']:['Toro sorride appena.','«Ti ho visto sul sacco. Hai mani da lavoro serio.»'];
 const o2=[btn('«Chi sei?»',()=>ex('Toro','Chi sei?',['«Uno che risolve problemi per chi può pagare. Non tutti i problemi sono legali.»'],[]))];
 if(p.str>=35&&p.box>=10&&!S.fl.vouchToro)o2.push(btn('«Cerco lavoro serio.»',()=>ex('Toro','Cerco lavoro serio.',['Toro ti fissa a lungo. «Lavoro serio. Capisci cosa vuol dire?»','«Ti metto una parola con Salvo, ai biliardi. Ma se fai il furbo, il furbo sono io.»'],[btn('«Capisco.»',()=>{S.fl.vouchToro=1;trustAdd('toro',1);note('Toro farà il tuo nome a Salvo. Hai un appoggio nell’ambiente.');return null})])));
 return cvx('Toro',L,o2)};

//#### MODULO: RISTORANTE: Da Vincenzo, clientela di rango, lavoro in sala ####
Object.assign(BI.casaF2,{id:'ristorante',n:'RISTORANTE · DA VINCENZO',it:1,sc:'#1f2a1c',ac:'#1f3a2a',dc:'#2a1a10',rc:'#5a4a3a',wc:'#e6dcc4'});BI.ristorante=BI.casaF2;delete BI.casaF2;OPEN.ristorante=[11.5,24];
PLC.ristorante=()=>cvx('Ristorante',['Orario '+hoursOf('ristorante')+'. Ci si presenta in ordine.'],[]);
IC.spaghetti='🍝';IC.bistecca='🥩';IC.dolce='🍰';
NPCD.vincenzo={n:'Vincenzo',r:'proprietario del ristorante',st:{coat:'#f0ece0',hair:'#2a2018',skin:'#d9a87c',pants:'#1c1c20',tie:'#1c1c1c',apron:1,build:1.1},sch:[[0,'casaF'],[10,'ristorante']]};
NPCD.mancuso={n:'Don Ettore Mancuso',r:'uomo di rispetto',mala:1,elite:1,tone:'sdegnoso',st:{coat:'#1c1c24',hair:'#8a8a8a',skin:'#dcb490',pants:'#1c1c24',hat:'#1c1c1c',band:'#444',tie:'#7a1a1a',build:1.12},sch:[[0,'casaE2'],[12,'ristorante'],[14.2,'casaE2'],[20,'ristorante'],[23,'casaE2']]};
NPCD.pellegrino={n:'Avvocato Pellegrino',r:'avvocato',elite:1,tone:'sdegnoso',st:{coat:'#2c3038',hair:'#4a4a4a',skin:'#e0b894',pants:'#2c3038',hat:'#2a2a2a',tie:'#3a3a6a'},sch:[[0,'casaE2'],[12,'ristorante'],[14,'casaE2']]};
NPCD.rossi={n:'Cavalier Rossi',r:'industriale',elite:1,tone:'sdegnoso',st:{coat:'#4a4040',hair:'#6a6a6a',skin:'#dcb490',pants:'#3a3a3a',hat:'#2a2a2a',tie:'#6a2a2a',build:1.2},sch:[[0,'casaE2'],[12.4,'ristorante'],[14.4,'casaE2'],[20.5,'ristorante'],[22.5,'casaE2']]};
NPCD.c11.rest=1;
INTR.ristorante={name:'Ristorante da Vincenzo',w:380,h:290,door:[190,282],spawn:[190,258],keeper:'vincenzo',kp:[330,76],js:[190,76],
 solid:[[0,0,380,28],[60,40,260,18],[28,100,52,30],[134,100,52,30],[240,100,52,30],[28,180,52,30],[134,180,52,30],[240,180,52,30],[320,196,52,64],[14,236,56,30]],
 slots:[[18,114,'c'],[96,114,'c'],[124,114,'c'],[202,114,'c'],[230,114,'c'],[308,114,'c'],[18,194,'c'],[96,194,'c'],[124,194,'c'],[202,194,'c'],[230,194,'c'],[308,194,'c']],
 cust:[[54,152],[160,152],[266,152],[54,232],[160,232],[266,232]],svc:34,
 stations:[{x:100,y:44,l:'Passe della cucina',item:'spaghetti'},{x:170,y:44,l:'Passe della cucina',item:'bistecca'},{x:240,y:44,l:'Cantina',item:'vino'},{x:300,y:44,l:'Dolci',item:'dolce'}],
 sink:[150,48],rack:[250,48],dirtyPts:[[54,116],[160,116],[266,116],[54,196],[160,196],[266,196]],
 menu:['spaghetti','bistecca','vino','dolce'],paint:()=>paintRistorante()};
function paintRistorante(){const R=INTR.ristorante,c=document.createElement('canvas');c.width=R.w*2;c.height=R.h*2;const g=c.getContext('2d');g.scale(2,2);
 for(let y=0;y<R.h;y+=20)for(let x=0;x<R.w;x+=20){g.fillStyle=((x+y)/20)%2?'#e4dccb':'#b8b0a0';g.fillRect(x,y,20,20)}
 g.fillStyle='#6a1c1c';g.fillRect(168,70,44,R.h-70);g.strokeStyle='#d2aa55';g.lineWidth=1.2;g.strokeRect(170,72,40,R.h-74);
 g.fillStyle='#1f3a2a';g.fillRect(0,0,R.w,28);for(let x=0;x<R.w;x+=22){g.fillStyle='rgba(210,170,85,.14)';g.fillRect(x,0,2,28)}g.fillStyle='#d2aa55';g.fillRect(0,24,R.w,2);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,28,R.w,3);
 for(const x of[16,330]){g.fillStyle='#6a4a2a';g.fillRect(x,3,34,20);g.fillStyle='#8aa0a8';g.fillRect(x+3,6,28,14)}
 g.fillStyle='#3a2418';g.fillRect(120,4,14,20);g.fillStyle='#d9b060';for(let i=0;i<4;i++){g.beginPath();g.arc(127,8+i*5,2,0,6.3);g.fill()}
 g.fillStyle='rgba(0,0,0,.3)';rr(g,63,44,262,20,4);g.fill();g.fillStyle='#8a867a';rr(g,60,40,260,18,4);g.fill();g.fillStyle='#e8e0cc';for(let i=0;i<9;i++){g.beginPath();g.ellipse(76+i*28,49,8,4,0,0,6.3);g.fill();g.fillStyle='#d9a24a';g.beginPath();g.arc(76+i*28,49,2.4,0,6.3);g.fill();g.fillStyle='#e8e0cc'}
 g.fillStyle='#f4e6a8';g.font='bold 6px Georgia';g.textAlign='center';g.fillText('CUCINA',190,34);
 for(const t of[[28,100],[134,100],[240,100],[28,180],[134,180],[240,180]]){g.fillStyle='rgba(0,0,0,.3)';rr(g,t[0]+3,t[1]+4,52,30,6);g.fill();g.fillStyle='#f4f0e6';rr(g,t[0],t[1],52,30,6);g.fill();g.strokeStyle='rgba(180,170,140,.7)';g.lineWidth=1;g.strokeRect(t[0]+3,t[1]+3,46,24);
  g.fillStyle='#d9b060';g.beginPath();g.arc(t[0]+26,t[1]+15,2.4,0,6.3);g.fill();g.fillStyle='#fff8e0';g.beginPath();g.arc(t[0]+26,t[1]+15,1.1,0,6.3);g.fill();g.fillStyle='#e8e0d0';for(const dx of[10,42]){g.beginPath();g.arc(t[0]+dx,t[1]+15,4,0,6.3);g.fill();g.strokeStyle='#8a8a80';g.stroke()}g.fillStyle='rgba(140,30,40,.7)';g.beginPath();g.arc(t[0]+26,t[1]+8,2,0,6.3);g.fill()}
 for(const q of R.slots){g.fillStyle='rgba(0,0,0,.28)';rr(g,q[0]-5,q[1]-5,14,14,3);g.fill();g.fillStyle='#4a2a1c';rr(g,q[0]-6,q[1]-6,14,14,3);g.fill();g.fillStyle='#7a1c24';rr(g,q[0]-4,q[1]-4,10,10,2);g.fill()}
 g.fillStyle='rgba(0,0,0,.3)';rr(g,324,200,52,64,6);g.fill();g.fillStyle='#14110d';rr(g,320,196,52,64,8);g.fill();g.fillStyle='#e8e0cc';for(let i=0;i<12;i++)g.fillRect(324+i*4,200,3,16);g.fillStyle='#1c1c1c';for(let i=0;i<9;i++)g.fillRect(326+i*5,200,2,10);
 g.fillStyle='rgba(0,0,0,.3)';rr(g,17,240,56,30,3);g.fill();g.fillStyle='#4a2a1c';rr(g,14,236,56,30,3);g.fill();g.fillStyle='#e8dcc0';g.fillRect(20,242,18,12);g.fillStyle='#d2aa55';g.fillRect(46,244,14,3);
 for(const q of[[360,60],[20,262],[360,268]]){g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.arc(q[0]+3,q[1]+3,10,0,6.3);g.fill();g.fillStyle='#6a3a22';g.beginPath();g.arc(q[0],q[1],6,0,6.3);g.fill();g.fillStyle='#2f6a3a';for(let k=0;k<6;k++){g.beginPath();g.ellipse(q[0]+Math.cos(k)*6,q[1]+Math.sin(k)*6,6,2.5,k,0,6.3);g.fill()}}
 g.fillStyle='#14110d';g.fillRect(160,R.h-8,60,8);g.fillStyle='#d2aa55';g.fillRect(160,R.h-8,60,1.4);
 g.fillStyle='#1f3a2a';g.fillRect(0,28,5,R.h);g.fillRect(R.w-5,28,5,R.h);g.fillRect(0,R.h-8,160,8);g.fillRect(220,R.h-8,160,8);return c}
function ristoranteAccess(){if(S.fl.ristStaff===day()||aspetto()>=40)return true;
 openPanel(cvx('Il maître',['Un uomo in frac ti sbarra la porta del ristorante. Squadra le tue scarpe, poi la giacca.','«Mi dispiace. Questo non è posto per lei.»'],[btn('«Cerco lavoro: avete bisogno di personale?»',()=>ristLavoroEsterno()),btn('Te ne vai',()=>null)]));return false}
function ristLavoroEsterno(){const last=lastJob('ristorante','wash');
 if(aspetto()<12)return ex('Vincenzo','Cerco lavoro.',['Dalla porta di servizio appare Vincenzo, grembiule bianco, sguardo severo. «Così? Fatti almeno lavare, ragazzo. In cucina la pulizia è tutto.»'],[]);
 if(last&&last.day===day()&&last.skill<.35)return ex('Vincenzo','Cerco lavoro.',['«Dopo come hai lavorato oggi? Torna domani.»'],[]);
 return ex('Vincenzo','Cerco lavoro.',['Dalla porta di servizio appare un uomo con il grembiule bianco. «Lavapiatti. Settanta centesimi per quattro ore, e un pasto caldo a fine turno.»','«Non è un posto per tutti: qui mangiano persone che contano. Se ti comporti bene, qualcuno ti nota.»'],[btn('«Ci sto.»',()=>{if(S.p.energy<25||S.p.alc>35)return cvx('Vincenzo','«Sei in condizioni pessime. Torna riposato.»');S.fl.ristStaff=day();enterInterior('ristorante');startJob(70,'wash');return null}),btn('«Ci penso.»',()=>null)])}
TK.vincenzo=()=>{const f=first('vincenzo'),L=[f?'Vincenzo si ferma accanto al tavolo con le mani dietro la schiena. «Benvenuto da me. Cerca un tavolo o cerca altro?»':'«Ancora lei. Tutto bene?»'],last=lastJob('ristorante'),o2=[];
 if(last)L.push(last.skill>=.7?'«Ricordo come ha lavorato. Qui lo si nota.»':'«L’ultima volta non è andata granché. Si può migliorare.»');
 o2.push(btn('«Cerco lavoro.»',()=>ristLavoro()),btn('«Chi frequenta il suo locale?»',()=>ex('Vincenzo','Chi frequenta il suo locale?',['«Uomini d’affari, avvocati, qualche uomo di rispetto. Gente che paga bene e vuole non essere disturbata.»','Abbassa la voce. «Don Mancuso ha il tavolo in fondo. Non si saluta per primi: si aspetta che ti guardi.»'],[])));
 return cvx('Vincenzo, ristoratore',L,o2)};
function ristLavoro(){const lw=lastJob('ristorante','wash'),ls=lastJob('ristorante','serve'),canServe=(lw&&lw.skill>=.65)||(ls&&ls.skill>=.5),o2=[];
 if(aspetto()<12)return ex('Vincenzo','Cerco lavoro.',['«Fatti prima una lavata e vestiti decentemente. Qui si lavora in ordine.»'],[]);
 o2.push(btn('«Lavo i piatti.» (70¢ per 4 ore)',()=>{if(S.p.energy<25||S.p.alc>35)return cvx('Vincenzo','«Torna riposato.»');if(!INT||INT.id!=='ristorante'){if(INT)exitInterior();enterInterior('ristorante')}startJob(70,'wash');return null}));
 if(canServe&&aspetto()>=35)o2.push(btn('«Preferirei servire in sala.» (90¢ più mance)',()=>{if(S.p.energy<25||S.p.alc>35)return cvx('Vincenzo','«Torna riposato.»');if(!INT||INT.id!=='ristorante'){if(INT)exitInterior();enterInterior('ristorante')}startJob(90,'serve');return null}));
 else o2.push(btn('«Posso servire in sala?»',()=>ex('Vincenzo','Posso servire in sala?',[aspetto()<35?'«In sala si va vestiti da signore. Compra una giacca decente.»':'«In sala metto chi ho visto lavorare in cucina. Dimostrami che sai farlo.»'],[])));
 return ex('Vincenzo','Cerco lavoro.',[lw||ls?'«Ti ricordo. Vediamo cosa posso darti.»':'«Lavoro ce n’è, se non ti spaventa il sudore.»'],o2)}
TOPX.vincenzo=[tp('storia','«Come ha aperto questo ristorante?»',['«Sono arrivato nel ’04 con un coltello da cucina e dodici dollari. Ho servito ai tavoli per undici anni, poi ho comprato questo locale.»'],[{l:'«Un esempio per me.»',n:['«L’esempio è la schiena. Non il portafoglio.»'],f:i=>frAdd(i,.5)}]),
 tp('clienti','«Come ci si fa notare dai suoi clienti?»',['«Si servono in silenzio, senza sbagliare. Chi non si fa notare, lavora a lungo. Chi sbaglia, non lavora più.»'],[],n=>(n.fr||0)>=1)];
TOPX.mancuso=[tp('sguardo','«Mi scusi, Don Ettore. Non volevo disturbare.»',['Alza lo sguardo dal piatto, senza fretta. «Chi è questo ragazzo che serve con tanta attenzione?»','«Non si disturba mai chi sa quando parlare. Siediti un momento.»'],[],n=>(n.fr||0)>=1),
 tp('rispetto','«Come si guadagna rispetto, Don Ettore?»',['«Non si guadagna: si merita. E lo si riconosce quando nessuno ti guarda in faccia mentre decidi.»','Sorride appena. «La fame insegna. La pazienza vince.»'],[],n=>(n.fr||0)>=2),
 tp('incarico','«Se avesse bisogno di qualcuno di fidato…»',['Mancuso posa le posate. «Chi chiede lavoro all’uomo sbagliato lo trova. Parla con Salvo. Digli che ti ho notato.»','«Se ti comporti bene, ci rivedremo in un’altra occasione.»'],[{l:'«Non la deluderò.»',n:['«Lo spero per te.»'],f:i=>{S.fl.mancusoOK=1;S.cred+=2;note('Don Mancuso ha notato il tuo nome. Salvo lo saprà presto.')}}],n=>(n.fr||0)>=4)];
TOPX.pellegrino=[tp('legge','«Avvocato, come funziona la giustizia qui?»',['«Con le prove, i testimoni e, soprattutto, l’avvocato.» Sorride. «Un buon difensore vale più di un alibi.»']),
 tp('consulenza','«Se avessi problemi con la polizia…»',['«Una buona parola si compra, se si sa a chi.» Prende un biglietto. «Cento centesimi, e Brannigan dimentica certe sviste. Una volta ogni cinque giorni.»'],[{l:'«Accetto. (100¢)»',n:['Intasca i soldi. «Ora ti ricordi che ieri eri in chiesa.»'],f:i=>{if(S.p.money>=100&&(S.fl.avvDay===undefined||day()-S.fl.avvDay>=5)){S.p.money-=100;S.heat=Math.max(0,S.heat-30);S.fl.avvDay=day();note('L’avvocato sistema le cose. L’attenzione della polizia cala.')}else say('Non puoi (soldi o troppo presto).')}}],n=>(n.fr||0)>=2)];
TOPX.rossi=[tp('fabbrica','«Cavaliere, come va la fabbrica?»',['«Produce. Chi lavora ha pane, chi sciopera ha fame.»'],[],n=>true),
 tp('lavoro','«Avrebbe un posto per me?»',['«Un uomo capace e fidato trova sempre posto da me. Ma prima lo devo conoscere.»'],[{l:'«Mi presenterò quando sarò pronto.»',n:['«Bene. Allora ci rivedremo.»'],f:i=>{S.fl.fabbrica=1}}],n=>(n.fr||0)>=2)];
TK.mancuso=()=>cvx('Don Ettore Mancuso',['Don Ettore cena in silenzio, un tovagliolo di lino sul petto. Gli uomini al tavolo accanto parlano a bassa voce.'],[btn('Aspetta che ti guardi',()=>convHub('mancuso'))]);

function spawnCust(){const J=JOB,R=RM(),taken=J.cust.map(c=>c.slot),fre=R.cust.map((q,i)=>i).filter(i=>!taken.includes(i));if(!fre.length)return;
 const slot=pk(fre),q=R.cust[slot];let reg=null;
 if(INT.id==='ristorante'){const el=roomPatrons().filter(id=>!J.cust.some(c=>c.reg===id));if(el.length&&Math.random()<.6)reg=pk(el)}
 else{const regs=CITD.filter(c=>(S.npc[c.id].fr||0)>=1);if(regs.length&&Math.random()<.3)reg=pk(regs).id}
 const T=pickW(),st=reg?NPCD[reg].st:mkStyle(T),nm=reg?NPCD[reg].n:(st.fem?pk(['Una signora','Una ragazza','Una cliente']):pk(['Un operaio','Un cliente','Un signore','Un ragazzo'])),o={x:q[0],y:q[1]},max=reg?44:pk([28,34,40]);
 J.cust.push({slot,x:q[0],y:q[1],sy:R.svc?q[1]-R.svc:60,o,order:pk(R.menu),pat:max,max,name:nm,st,reg,talked:0,out:0});say2(o,pk(['Buongiorno!','C’è da servire?','Scusi!']),1.8)}

//#### MODULO: CARBURANTE: serbatoio, benzinaio e lavoro al rifornimento ####
PARK.forEach(c=>{if(c.fuel===undefined)c.fuel=Math.round(35+Math.random()*55)});
Object.assign(BI.casaC,{id:'benzinaio',n:'BENZINA · GIANNI',it:1,sc:'#8a1c14',ac:'#8a1c14',dc:'#2a2a2a',rc:'#5a5a5a',wc:'#c8b890'});BI.benzinaio=BI.casaC;delete BI.casaC;OPEN.benzinaio=[7,20];
NPCD.moretti.sch=[[0,'casaD2'],[5.5,'giornale'],[22,'casaD2']];
NPCD.gianni={n:'Gianni',r:'benzinaio',st:{coat:'#c8c4b0',hair:'#2a2018',skin:'#d9a87c',pants:'#3a3a3a',hat:'#8a1c14',apron:1,build:1.05},sch:[[0,'casaD2'],[7,'benzinaio'],[20,'casaD2']]};
PLC.benzinaio=()=>cvx('Benzinaio',['Benzina un centesimo ogni cinque punti di serbatoio. Orario '+hoursOf('benzinaio')+'.'],[]);
const PUMPS=[{x:1610,y:553},{x:1725,y:553}];
function fuelPanel(){const D=DRIVE,need=Math.max(0,100-Math.round(D.fuel||0));
 return cvx('Gianni, benzinaio',['Gianni si asciuga le mani su uno straccio e si avvicina al finestrino. «Benzina? Un centesimo ogni cinque punti.»',need<=2?'«Il serbatoio è già pieno, amico.»':'Il serbatoio è al '+Math.round(D.fuel||0)+'%.'],need<=2?[]:[btn('«Il pieno.» ('+fmt(Math.ceil(need/5))+')',()=>fillCar(need)),btn('«Dieci punti.» (2¢)',()=>fillCar(Math.min(10,need)))])}
function fillCar(pts){const D=DRIVE;let cost=Math.ceil(pts/5);if(S.p.money<cost){pts=Math.floor(S.p.money*5);cost=Math.ceil(pts/5);if(pts<=0){say('Non hai soldi per la benzina.');return null}say('Hai soldi solo per una parte del pieno.')}
 S.p.money-=cost;D.fuelFill={to:Math.min(100,(D.fuel||0)+pts),t:0,cost};D.v=0;return null}
function fillTick(dt){const D=DRIVE,F=D.fuelFill;adv(dt*CFG.mps,false);D.v=0;F.t+=dt;D.fuel=Math.min(F.to,(D.fuel||0)+10*dt);$('apt').textContent='Rifornimento in corso… benzina '+Math.round(D.fuel)+'%';
 if(Math.floor(F.t*2)%2===0&&Math.random()<dt*3)say2({x:D.x,y:D.y-14},pk(['Glu glu…','Ancora un po’…']),1);if(D.fuel>=F.to-.01){D.fuelFill=null;D.warn=0;note('Serbatoio al '+Math.round(D.fuel)+'%. Gianni intasca '+fmt(F.cost)+' e ti saluta.')}}
function driveTick(dt){if(DRIVE&&DRIVE.fuelFill){fillTick(dt);return}driveTickBase(dt)}
function startFuelJob(){JOB={kind:INT.id,type:'fuel',base:55,t:0,gm:0,total:240,cars:[],cust:[],next:1.2,served:0,failed:0,tips:0,carry:null,nag:14,washing:null};INT.seat=-1;INT.x=180;INT.y=146;
 $('ap').style.display='block';$('apb').style.display='none';$('apx').textContent='Interrompi il turno';updJob();say('Aiuta gli automobilisti: fai il pieno, incassa e, se puoi, pulisci il parabrezza.')}
function spawnCar(){const J=JOB,R=RM(),taken=J.cars.filter(c=>!c.gone).map(c=>c.slot),fre=R.cust.map((q,i)=>i).filter(i=>!taken.includes(i));if(!fre.length)return;
 const slot=pk(fre),q=R.cust[slot],k=pk(['sedan','sedan','taxi','van','truck']),amt=pk([{n:'il pieno',s:6},{n:'metà serbatoio',s:4},{n:'cinque litri',s:2.5}]);
 J.cars.push({slot,x:q[0],y:q[1],k,col:pk(['#2a3a52','#5a2a22','#3a4a3a','#6a5a2a','#2a2a2e','#7a6a4a']),len:VK[k].len,wid:VK[k].wid,want:amt.n,secs:amt.s,state:'wait',pat:pk([34,40,46]),max:46,fillT:0,clean:0,gone:0,o:{x:q[0],y:q[1]-26}});
 say2(J.cars[J.cars.length-1].o,pk(['Il pieno, per favore!','Mi serve benzina!','Scusi, c’è da fare rifornimento?']),2)}
function fuelTick(dt,m){const J=JOB,R=RM(),p=S.p;J.t+=dt;J.gm+=m;J.next-=dt;
 if(J.next<=0){J.next=6+Math.random()*5;spawnCar()}
 for(const c of J.cars){if(c.gone){c.gone-=dt;continue}
  if(c.state==='wait'){c.pat-=dt;if(c.pat<=0){c.gone=1.3;J.failed++;say2(c.o,pk(['Me ne vado!','Che servizio!','Vado da un altro benzinaio!']),1.6)}}
  else if(c.state==='fill'){c.fillT+=dt;if(c.fillT>=c.secs){c.state='done';c.pat=Math.min(c.max,c.pat+12);J.washing=null;say2(c.o,'Quanto le devo?',1.8)}}
  else if(c.state==='done'){c.pat-=dt*.6;if(c.pat<=0){c.gone=1.3;J.failed++;say2(c.o,'Eh, ho fretta, torno dopo!',1.6)}}}
 J.cars=J.cars.filter(c=>!(c.gone&&c.gone<=0));
 if(J.washing&&J.washing.kind==='clean'){J.washing.t+=dt;if(J.washing.t>=J.washing.dur){J.washing=null}}
 J.nag-=dt;if(J.nag<=0){J.nag=20+Math.random()*10;const k=S.npc[R.keeper];if(k)say2(k,J.failed>J.served?'Così mi scappano tutti i clienti!':pk(['Bravo, continua.','Quello laggiù aspetta.','Occhio al serbatoio, non farlo traboccare.']),2.4)}
 p.energy=cl(p.energy-m*.05);p.food=cl(p.food-m*.035);updJob();if(J.gm>=J.total)endJob(false)}
function fuelStart(c){const J=JOB;c.state='fill';c.fillT=0;J.washing={t:0,dur:c.secs,kind:'fill',l:'Rifornimento in corso…'}}
function fuelCollect(c){const J=JOB,r=c.pat/c.max,tip=(r>.55?2:1)+(c.clean?1:0);J.served++;J.tips+=tip;c.gone=1.3;say2(c.o,pk(['Grazie, tieni il resto.','Ottimo servizio!','Alla prossima!']),1.6);TXT.push({o:{x:c.x,y:c.y-40},text:'+'+tip+'¢',t:1.6,fl:1})}
function fuelClean(c){const J=JOB;if(c.clean)return;c.clean=1;J.washing={t:0,dur:1.6,kind:'clean',l:'Pulisci il parabrezza…'};say2(c.o,'Che gentile!',1.4)}
function drawFuel(c,now){const J=JOB;for(const k of J.cars){const off=k.gone?(1.3-k.gone)*60:0;c.globalAlpha=k.gone?Math.max(0,k.gone/1.3):1;drawVeh(c,{x:k.x,y:k.y+off,ang:-1.5708,len:k.len,wid:k.wid,k:k.k,col:k.col,v:k.gone?20:0,ph:0},now);c.globalAlpha=1;if(k.gone)continue;
  if(k.state==='fill'){c.strokeStyle='#2a2a2a';c.lineWidth=1.5;c.beginPath();c.moveTo(k.x,121);c.quadraticCurveTo(k.x+14,140,k.x+4,k.y-18);c.stroke();c.fillStyle='#e8c860';c.font='bold 9px Georgia';c.textAlign='center';c.fillText(Math.round(k.fillT/k.secs*100)+'%',k.x,k.y-8)}
  const txt=k.state==='wait'?'⛽ '+k.want:k.state==='fill'?'⛽ in corso':'💲 paga';bubble(c,k.x,k.y-32,txt,1);const r=clamp(k.pat/k.max,0,1);c.fillStyle='rgba(0,0,0,.5)';c.fillRect(k.x-14,k.y-29,28,3);c.fillStyle=r>.6?'#5ab05a':r>.3?'#d8b030':'#d04040';c.fillRect(k.x-14,k.y-29,28*r,3)}}
INTR.benzinaio={name:'Benzinaio',w:360,h:270,door:[180,262],spawn:[180,238],keeper:'gianni',kp:[70,50],
 solid:[[0,0,360,28],[16,32,110,58],[60,112,240,18]],slots:[],cust:[[80,178],[180,182],[280,178]],stations:[],menu:[],paint:()=>paintGasStation()};
function paintGasStation(){const R=INTR.benzinaio,c=document.createElement('canvas');c.width=R.w*2;c.height=R.h*2;const g=c.getContext('2d');g.scale(2,2);const rn=rngf(13);
 g.fillStyle='#55555a';g.fillRect(0,0,R.w,R.h);for(let i=0;i<500;i++){g.fillStyle=rn()<.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.12)';g.fillRect(rn()*R.w,rn()*R.h,2+rn()*3,1+rn()*2)}
 for(let i=0;i<12;i++){g.fillStyle='rgba(15,12,8,.28)';g.beginPath();g.ellipse(40+rn()*280,150+rn()*100,5+rn()*12,3+rn()*6,rn()*3,0,6.3);g.fill()}
 g.strokeStyle='rgba(235,220,150,.6)';g.lineWidth=1.5;for(const x of[40,130,230,320]){g.beginPath();g.moveTo(x,150);g.lineTo(x,232);g.stroke()}
 g.fillStyle='#a89a78';g.fillRect(0,0,R.w,28);g.fillStyle='#8a1c14';g.fillRect(0,22,R.w,6);g.fillStyle='#e8dcc0';g.font='bold 8px Georgia';g.textAlign='center';g.fillText('BENZINA · OLIO · GOMME',R.w/2,16);
 g.fillStyle='rgba(0,0,0,.3)';rr(g,19,36,110,58,3);g.fill();g.fillStyle='#c8b890';rr(g,16,32,110,58,3);g.fill();g.fillStyle='#6a4a2a';g.fillRect(22,38,98,5);g.fillStyle='#2a3a4a';g.fillRect(26,48,34,24);g.fillRect(72,48,34,24);g.fillStyle='rgba(255,230,160,.4)';g.fillRect(26,48,34,24);g.fillStyle='#3a2a1a';g.fillRect(62,56,8,34);
 g.fillStyle='rgba(0,0,0,.3)';rr(g,63,116,240,18,3);g.fill();g.fillStyle='#8a867a';rr(g,60,112,240,18,3);g.fill();g.strokeStyle='#e8c860';g.lineWidth=1;g.strokeRect(62,114,236,14);
 for(const x of[80,180,280]){g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x-7,114,18,16);g.fillStyle='#a82a1c';g.fillRect(x-8,111,16,16);g.fillStyle='#e8e0cc';g.beginPath();g.arc(x,119,6,0,6.3);g.fill();g.fillStyle='#e8c860';g.beginPath();g.arc(x,119,3.4,0,6.3);g.fill();g.fillStyle='#2a2a2a';g.fillRect(x+6,114,3,8)}
 for(const q of[[300,60],[318,62],[336,58]]){g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.arc(q[0]+2,q[1]+2,8,0,6.3);g.fill();g.fillStyle='#1c1c1c';g.beginPath();g.arc(q[0],q[1],7,0,6.3);g.fill();g.fillStyle='#3a3a3a';g.beginPath();g.arc(q[0],q[1],3,0,6.3);g.fill()}
 for(const q of[[330,120],[340,132]]){g.fillStyle='#4a5a7a';g.beginPath();g.arc(q[0],q[1],6,0,6.3);g.fill();g.strokeStyle='#2a3a5a';g.stroke()}
 g.fillStyle='#14281c';g.fillRect(250,36,70,20);g.strokeStyle='#8a6a30';g.lineWidth=1.3;g.strokeRect(250,36,70,20);g.fillStyle='rgba(255,255,255,.9)';g.font='bold 5.6px Georgia';g.textAlign='left';g.fillText('Benzina: 1¢ ogni 5 punti',254,44);g.fillText('Orario 7–20 · Servizio',254,52);
 g.fillStyle='#14110d';g.fillRect(150,R.h-8,60,8);g.fillStyle='#4a4a4e';g.fillRect(0,28,5,R.h);g.fillRect(R.w-5,28,5,R.h);g.fillRect(0,R.h-8,150,8);g.fillRect(210,R.h-8,150,8);return c}
TK.gianni=()=>{const f=first('gianni'),last=lastJob('benzinaio'),L=[f?'Un uomo con il berretto rosso e le mani nere d’olio solleva lo sguardo dal motore. «Benzina, olio, gomme. Che ti serve?»':'«Ancora tu. Dimmi.»'];
 if(last)L.push(last.skill>=.7?'«L’ultima volta mi sei stato utile.»':'«L’ultima volta hai lasciato gente ad aspettare. Mi sono arrabbiato.»');
 return cvx('Gianni, benzinaio',L,[btn('«Cerca un aiutante?»',()=>gianniLavoro()),btn('«Come funziona la benzina?»',()=>ex('Gianni','Come funziona la benzina?',['«Un centesimo ogni cinque punti di serbatoio. Una macchina col serbatoio vuoto non va da nessuna parte, ragazzo, nemmeno se è rubata.»'],[]))])};
function gianniLavoro(){const last=lastJob('benzinaio');if(last&&last.day===day()&&last.skill<.35)return ex('Gianni','Cerca un aiutante?',['«Dopo oggi? Torna domani.»'],[]);
 return ex('Gianni','Cerca un aiutante?',[last&&last.skill>=.7?'«Per uno che sa lavorare, sempre. Cinquantacinque centesimi per quattro ore e le mance.»':'«Mi serve uno che si faccia vedere e non stia con le mani in mano. Cinquantacinque centesimi per quattro ore, e le mance.»','«Fai il pieno, incassi, pulisci i vetri. Se sbagli, i clienti se ne vanno e ci rimetto io.»'],[btn('«Ci sto.»',()=>{if(S.p.energy<25||S.p.alc>35)return cvx('Gianni','«Sei in condizioni pessime. Torna riposato.»');if(!INT||INT.id!=='benzinaio'){if(INT)exitInterior();enterInterior('benzinaio')}startFuelJob();return null}),btn('«Ci penso.»',()=>null)])}
function paintExtra3(){const g=MAP.getContext('2d');for(const q of PUMPS){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(q.x-4,q.y-3,14,10);g.fillStyle='#a82a1c';g.fillRect(q.x-5,q.y-5,10,9);g.fillStyle='#e8e0cc';g.beginPath();g.arc(q.x,q.y-1,3.6,0,6.3);g.fill();g.fillStyle='#e8c860';g.beginPath();g.arc(q.x,q.y-1,1.8,0,6.3);g.fill();g.fillStyle='rgba(15,12,8,.22)';g.beginPath();g.ellipse(q.x,q.y+8,10,4,0,0,6.3);g.fill()}}

//#### MODULO: BENZINAIO: stazione di servizio anni Trenta (tettoia, pompe a globo) ####
const GSOBS=[[1560,452,72,52],[1666,476,8,8],[1768,476,8,8]];
PUMPS.length=0;PUMPS.push({x:1694,y:512},{x:1746,y:512});
(function(){const b=BI.benzinaio;b.door=[1596,512];
 for(let cy=0;cy<GH;cy++)for(let cx=0;cx<GW;cx++){const x=cx*CELL+CELL/2,y=cy*CELL+CELL/2;if(x>b.x+1&&x<b.x+b.w-1&&y>b.y+6&&y<b.y+b.h+FH+8){let ok=true;for(const o of GSOBS)if(x>o[0]-6&&x<o[0]+o[2]+6&&y>o[1]-6&&y<o[1]+o[3]+6)ok=false;grid[cy*GW+cx]=ok?1:0}}})();
function paintGasStationLot(){const b=BI.benzinaio,g=MAP.getContext('2d'),lg=LIT.getContext('2d'),R=rngf(77),H=b.h+FH;
 lg.clearRect(b.x-4,b.y-4,b.w+30,H+30);
 g.fillStyle='#8c897f';g.fillRect(b.x,b.y,b.w,H);for(let i=0;i<800;i++){g.fillStyle=R()<.5?'rgba(255,255,255,.06)':'rgba(0,0,0,.1)';g.fillRect(b.x+R()*b.w,b.y+R()*H,2+R()*4,1+R()*2)}
 g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=1;for(let x=b.x;x<b.x+b.w;x+=26){g.beginPath();g.moveTo(x,b.y);g.lineTo(x,b.y+H);g.stroke()}for(let y=b.y;y<b.y+H;y+=26){g.beginPath();g.moveTo(b.x,y);g.lineTo(b.x+b.w,y);g.stroke()}
 for(let i=0;i<10;i++){g.fillStyle='rgba(20,15,10,.22)';g.beginPath();g.ellipse(b.x+30+R()*(b.w-60),b.y+40+R()*(H-60),4+R()*10,2+R()*5,R()*3,0,6.3);g.fill()}
 g.fillStyle='#6a665c';g.fillRect(b.x,b.y+H-3,b.w,3);
 g.fillStyle='rgba(0,0,0,.32)';g.fillRect(1566,458,76,56);g.fillStyle='#d8cfb4';g.fillRect(1560,452,72,52);g.fillStyle='#8a1c14';g.fillRect(1556,448,80,8);g.fillStyle='#4a4a46';g.fillRect(1560,456,72,46);for(let i=0;i<18;i++){g.fillStyle='rgba(255,255,255,.06)';g.fillRect(1562+i*4,456,1,46)}
 g.fillStyle='#e8dcc0';g.font='bold 7px Georgia';g.textAlign='center';g.fillText('OLIO · GOMME',1596,449);g.fillStyle='#2a3a4a';g.fillRect(1566,490,22,10);g.fillRect(1604,490,22,10);g.fillStyle='rgba(255,230,160,.5)';g.fillRect(1566,490,22,10);g.fillStyle='#3a2a1a';g.fillRect(1590,492,12,12);
 g.fillStyle='rgba(0,0,0,.28)';g.fillRect(1658,482,130,58);g.fillStyle='rgba(235,225,200,.55)';g.fillRect(1652,476,130,58);g.strokeStyle='#8a1c14';g.lineWidth=2.4;g.strokeRect(1652,476,130,58);for(let x=1656;x<1782;x+=9){g.fillStyle='rgba(138,28,20,.28)';g.fillRect(x,476,4,58)}
 g.fillStyle='#e8dcc0';g.font='bold 9px Georgia';g.textAlign='center';g.fillText('BENZINA',1717,474);
 for(const q of[[1666,480],[1770,480],[1666,530],[1770,530]]){g.fillStyle='#d0cbbb';g.beginPath();g.arc(q[0],q[1],3.2,0,6.3);g.fill();g.strokeStyle='#5a564c';g.stroke()}
 g.fillStyle='#a8a498';rr(g,1672,504,92,16,3);g.fill();g.strokeStyle='#e8c860';g.lineWidth=1;g.strokeRect(1674,506,88,12);
 g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.arc(1634,548,3,0,6.3);g.fill();g.strokeStyle='#2a2a2a';g.lineWidth=1.6;g.beginPath();g.moveTo(1634,548);g.lineTo(1634,520);g.stroke();g.fillStyle='#a82a1c';g.beginPath();g.arc(1634,516,8,0,6.3);g.fill();g.fillStyle='#e8dcc0';g.font='bold 5px Georgia';g.textAlign='center';g.fillText('GAS',1634,518);
 for(let k=0;k<3;k++){g.fillStyle='#161616';g.beginPath();g.arc(1620,520+k*0,9-k,0,6.3);g.fill();g.fillStyle='#3a3a3a';g.beginPath();g.arc(1620,520,3,0,6.3);g.fill()}
 for(const q of[[1580,524],[1594,527],[1608,524]]){g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.arc(q[0]+2,q[1]+2,6,0,6.3);g.fill();g.fillStyle='#7a2a1c';g.beginPath();g.arc(q[0],q[1],6,0,6.3);g.fill();g.fillStyle='#a8483a';g.beginPath();g.arc(q[0]-1,q[1]-1,3.4,0,6.3);g.fill()}
 for(const q of[[1666,480],[1770,480],[1596,456]]){const gr=lg.createRadialGradient(q[0],q[1],2,q[0],q[1],70);gr.addColorStop(0,'rgba(255,215,140,.6)');gr.addColorStop(1,'rgba(255,215,140,0)');lg.fillStyle=gr;lg.fillRect(q[0]-70,q[1]-70,140,140)}
 lg.fillStyle='rgba(255,215,140,.8)';lg.fillRect(1566,490,22,10);lg.fillRect(1604,490,22,10)}

//#### MODULO: MISSIONI: incarichi variabili per difficoltà e importanza ####
const ast01=()=>clamp(S.st.astuzia/8,0,1),fre01=()=>clamp(S.st.freddo/8,0,1),str01=()=>clamp((S.p.str||8)/100,0,1),sta01=()=>clamp((S.p.sta||10)/100,0,1),box01=()=>clamp((S.p.box||0)/70,0,1),asp01=()=>aspetto()/100,pau01=()=>clamp(S.rep.paura/40,0,1);
const mrnd=seed=>{let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}};
const SURN=['Caruso','Lombardo','Esposito','Greco','Romano','Costa','Fontana','Marino','Gallo','Ferrara','De Luca','Rizzo','Bruno','Conti'];
const STRS=['in Via Marconi','sul Corso Italia','in Via del Porto','nel Vicolo dei Pescatori','in Via della Ferrovia','dietro la Piazza della Fontana'];
const SHP=['la tipografia','la merceria','il caffè','la ferramenta','la sartoria','la macelleria','la tintoria','il deposito di legname'];
const MT=[
 {k:'busta',lo:1,hi:2,viol:0,title:m=>'Una busta per '+m.who,desc:m=>'«Una busta sigillata per il signor '+m.who+', '+m.st+'. Non si apre, non si perde, non si consegna a nessun altro.»',
  ap:[{l:'Vai a piedi, senza dare nell’occhio',w:()=>.5+ast01()*.3+fre01()*.12,ok:'Ti confondi tra la folla e arrivi senza intoppi.',ko:'Prendi una strada sbagliata e perdi tempo prezioso.'},{l:'Prendi il tram (5¢)',cost:5,w:()=>.62+fre01()*.2,ok:'Il tram ti lascia quasi davanti alla porta.',ko:'Il tram ritarda e arrivi trafelato.'},{l:'Corri per fare in fretta',w:()=>.42+sta01()*.3+str01()*.1,ok:'Corri senza sosta e arrivi in anticipo.',ko:'Il fiatone ti tradisce e attiri sguardi.'}],
  res:['Il destinatario prende la busta senza una parola. «Il signor Salvo sarà contento.»','Arrivi in ritardo ma consegni. Il destinatario ti guarda storto.','Perdi la busta in un parapiglia. Salvo non sarà felice.']},
 {k:'guardia',lo:1,hi:2,viol:1,title:m=>'Sorveglianza notturna '+m.st,desc:m=>'«Un deposito '+m.st+' ha ricevuto visite strane. Stanotte ci stai tu, quattro ore, e mi riferisci tutto.»',
  ap:[{l:'Resta sveglio e osserva da un angolo',w:()=>.5+fre01()*.3+sta01()*.15,ok:'Resti immobile e noti tutto senza farti vedere.',ko:'Ti addormenti per un attimo e perdi dei movimenti.'},{l:'Fai il giro con un bastone in mano',w:()=>.4+str01()*.3+pau01()*.2,ok:'Il tuo passo pesante basta a far desistere gli sconosciuti.',ko:'Il rumore ti rende riconoscibile.'}],
  res:['Una notte tranquilla: Salvo apprezza il resoconto preciso.','Hai visto qualcosa, ma non abbastanza.','Hai chiuso occhio nel momento sbagliato: qualcosa è sparito.']},
 {k:'debitore',lo:2,hi:3,viol:1,title:m=>'Il debito di '+m.who,desc:m=>'«'+m.who+' tiene '+m.shop+' e ha tre rate di ritardo. Fagli ricordare che i debiti si pagano, senza fare scenate.»',
  ap:[{l:'Parlagli con calma e fermezza',w:()=>.4+asp01()*.25+ast01()*.25,ok:'Ascolta, impallidisce e promette di pagare.',ko:'Si fa piccolo e inventa scuse.'},{l:'Fatti vedere: sei più grosso di lui',w:()=>.25+str01()*.35+box01()*.2+pau01()*.2,ok:'Basta il tuo sguardo: tira fuori i soldi.',ko:'Ti sfida con il petto in fuori e perdi la faccia.'},{l:'Gli proponi un piano a rate',w:()=>.5+ast01()*.3,ok:'Accetta con sollievo e tratta con te da persona seria.',ko:'Sospetta una trappola e si chiude in bottega.'}],
  res:['Il debito rientra. Salvo: «Ottimo lavoro, e nessuno ha alzato la voce.»','Ricevi solo una parte: il resto è una promessa.','Il debitore ha chiamato dei parenti: rientri a mani vuote.']},
 {k:'merce',lo:2,hi:4,viol:0,title:m=>'Casse al molo '+m.st,desc:m=>'«Una nave scarica casse che non compaiono su nessun registro. Devi farle arrivare '+m.st+' prima dell’alba, senza che nessuno ficchi il naso.»',
  ap:[{l:'Lavora con la squadra del porto',w:()=>.35+str01()*.3+ast01()*.2,ok:'Le casse spariscono tra le ombre, una dopo l’altra.',ko:'Una cassa cade e fa un rumore che si sente fino al molo.'},{l:'Paga la guardia per guardare altrove (15¢)',cost:15,w:()=>.55+asp01()*.2,ok:'La guardia intasca e si volta con aria assorta.',ko:'La guardia prende i soldi e fa comunque rapporto.'},{l:'Crea un diversivo dall’altra parte del molo',w:()=>.35+ast01()*.4+fre01()*.1,ok:'Il diversivo attira tutti gli sguardi lontano dalle casse.',ko:'Il diversivo viene scoperto e ti ritrovi nei guai.'}],
  res:['Le casse arrivano intatte. Salvo ti passa la busta con un cenno.','Arriva metà del carico: qualcuno ha visto troppo.','Il carico è perso e la guardia è furiosa. Un bel guaio.']},
 {k:'auto',lo:3,hi:4,viol:0,title:m=>'Trasporto con l’auto di '+m.who,desc:m=>'«Un amico mi presta un’auto. Porta questo pacco '+m.st+' e non farti fermare. Se ti ferma la polizia, io non so niente.»',
  ap:[{l:'Guida piano e rispetta ogni regola',w:()=>.5+fre01()*.3,ok:'Sembri il più onesto degli automobilisti. Nessuno ti ferma.',ko:'Un agente ti fa cenno di accostare: una brutta mezz’ora.'},{l:'Prendi le stradine secondarie',w:()=>.4+ast01()*.4,ok:'Conosci i vicoli e arrivi senza incontrare pattuglie.',ko:'Una strada chiusa ti costringe a un lungo giro.'}],
  res:['Il pacco arriva. Salvo: «Hai nervi saldi, bene.»','Arrivi tardi e con la fronte sudata. Salvo non dice nulla.','Il pacco è sequestrato. Tutti si fanno piccoli.']},
 {k:'furto',lo:3,hi:4,viol:1,title:m=>'Il deposito di '+m.who,desc:m=>'«Il deposito di '+m.who+' '+m.st+' tiene roba che non è sua. Voglio che torni da dove è venuta. Piano, senza fare danni.»',
  ap:[{l:'Studia gli orari e agisci con calma',w:()=>.4+ast01()*.35+fre01()*.15,ok:'Il custode passa e tu sei già dentro e fuori.',ko:'Il custode cambia giro all’improvviso.'},{l:'Entra dalla finestra sul retro',w:()=>.35+str01()*.2+sta01()*.2+ast01()*.2,ok:'La finestra cede senza rumore.',ko:'Il vetro si incrina con uno scricchiolio.'}],
  res:['La merce torna al suo posto. Salvo sorride appena.','Prendi solo parte della merce: qualcuno ti ha quasi visto.','Il custode dà l’allarme: scappi a mani vuote.']},
 {k:'sgarro',lo:3,hi:5,viol:1,title:m=>'Una lezione per '+m.who,desc:m=>'«'+m.who+' si è dimenticato con chi parla. Voglio che gli ricordino come si sta al mondo. Non voglio morti.»',
  ap:[{l:'Lo aspetti da solo e parlate chiaro',w:()=>.3+str01()*.3+box01()*.3+pau01()*.1,ok:'Non ha il tempo di reagire: il messaggio è chiaro.',ko:'Si difende meglio del previsto e ti sorprende.'},{l:'Lo fai spaventare con un amico di quartiere',w:()=>.4+pau01()*.3+ast01()*.2,ok:'Capisce senza bisogno di altro.',ko:'L’amico si tira indietro all’ultimo.'}],
  res:['Il messaggio è arrivato. Salvo: «Così si fa.»','Il lavoro è fatto a metà e qualcuno ha visto.','Ne esci pesto e il lavoro non è fatto.']},
 {k:'protezione',lo:4,hi:5,viol:0,title:m=>'Scorta per Don Mancuso',desc:m=>'«Don Ettore cena fuori. Tu sarai tra gli uomini discreti che lo accompagnano. Vestiti bene, parla poco, tieni gli occhi aperti.»',
  ap:[{l:'Stai in ombra, sguardo basso',w:()=>.45+asp01()*.25+fre01()*.2,ok:'Nessuno nota la scorta ma tutti sentono la sua presenza.',ko:'Qualcuno ti guarda male e fai un passo di troppo.'},{l:'Fatti notare come uomo di fiducia',w:()=>.3+asp01()*.3+pau01()*.2+box01()*.1,ok:'Ottieni un cenno di approvazione da qualcuno che conta.',ko:'Vieni scambiato per un arrogante.'}],
  res:['La serata va liscia. Don Ettore chiede il tuo nome.','Tutto fila liscio, ma lui non ti guarda mai in faccia.','Fai una brutta figura davanti a uomini importanti.']},
 {k:'ricatto',lo:4,hi:5,viol:0,title:m=>'Un segreto dell’avvocato '+m.who,desc:m=>'«Il signor '+m.who+' non ha un nome così pulito. Raccogli due o tre dettagli: chi frequenta, dove va. Poi si vedrà.»',
  ap:[{l:'Osserva da lontano per un pomeriggio',w:()=>.4+ast01()*.35+fre01()*.1,ok:'Annoti tutto con precisione senza farti notare.',ko:'Si accorge di essere osservato e cambia itinerario.'},{l:'Avvicina i domestici con una mancia (20¢)',cost:20,w:()=>.5+asp01()*.2+ast01()*.15,ok:'Ottieni più di quanto speravi, in cambio di poche monete.',ko:'Il domestico riferisce tutto al padrone.'}],
  res:['Il fascicolo è prezioso. Salvo sembra quasi impressionato.','Ottieni qualcosa, ma incompleto.','Il tuo nome ora è noto a un avvocato: pessima idea.']},
 {k:'testimone',lo:4,hi:5,viol:0,title:m=>'Convincere '+m.who+' a ricordare male',desc:m=>'«'+m.who+' ha visto una cosa che non doveva. Il giudice lo sentirà fra una settimana. Convincilo che la memoria a volte inganna.»',
  ap:[{l:'Cerca la sua gratitudine con un favore',w:()=>.4+ast01()*.3+asp01()*.2,ok:'Dopo il favore ricorda molto meno di prima.',ko:'Si insospettisce e ne parla alla moglie.'},{l:'Fai in modo che abbia paura',w:()=>.3+pau01()*.4+str01()*.15,ok:'Tace e non ti guarda più negli occhi.',ko:'Sembra irrigidirsi invece di cedere.'}],
  res:['La memoria del testimone si fa vaga. Salvo è più che soddisfatto.','Il testimone esita ma non cede del tutto.','Il testimone va dai poliziotti: guai grossi.']},
 {k:'incontro',lo:5,hi:5,viol:0,title:m=>'Un incontro riservato '+m.st,desc:m=>'«Due famiglie si siedono a un tavolo '+m.st+'. Voglio un uomo mio che stia nella stanza e che non faccia ridere nessuno. Questo è il tuo esame.»',
  ap:[{l:'Parla solo se interpellato',w:()=>.45+asp01()*.25+fre01()*.2,ok:'Il tuo silenzio vale più delle parole.',ko:'Un’occhiata di troppo basta a rompere il clima.'},{l:'Offri una battuta per sciogliere il clima',w:()=>.3+asp01()*.3+ast01()*.3,ok:'La battuta fa sorridere anche i più cupi.',ko:'La battuta cade nel silenzio gelido.'}],
  res:['Gli uomini sembrano soddisfatti. Don Ettore annuisce appena.','L’incontro finisce senza incidenti, ma non senza sguardi.','Hai fatto una pessima impressione davanti a tutti.']}];
const COMP=[
 {text:'Un agente in pattuglia ti guarda troppo a lungo.',ops:[{l:'Cambia strada con calma',w:()=>.5+fre01()*.3},{l:'Salutalo con sicurezza',w:()=>.35+asp01()*.35+fre01()*.2}]},
 {text:'Un tizio ti segue da un isolato: forse un emissario di un’altra banda.',ops:[{l:'Fatti riconoscere come uno che non si tocca',w:()=>.3+pau01()*.4+box01()*.2},{l:'Depistalo tra i vicoli',w:()=>.45+ast01()*.35}]},
 {text:'Una vecchia affacciata alla finestra ti sta osservando.',ops:[{l:'Sorridi e salutala',w:()=>.5+asp01()*.3},{l:'Le lasci una moneta (10¢)',cost:10,w:()=>.82}]},
 {text:'Scivoli su una lastra bagnata e ti fai male alla caviglia.',ops:[{l:'Stringi i denti e vai avanti',w:()=>.35+sta01()*.4+str01()*.15},{l:'Ti fermi a riprendere fiato',w:()=>.55}]},
 {text:'Il passaggio è bloccato da un carro rovesciato.',ops:[{l:'Aggiri l’ostacolo',w:()=>.5+ast01()*.3},{l:'Aiuti il carrettiere a sgombrare',w:()=>.4+str01()*.45}]}];
const LJ=[
 {k:'scarico',lo:1,hi:3,g:{str:.5,sta:.4},title:m=>'Scaricare casse '+m.st,desc:m=>'Un grossista cerca braccia per scaricare un camion di casse '+m.st+'. Il lavoro è pesante e la paga è a giornata.',ap:[{l:'Lavora a testa bassa',w:()=>.45+str01()*.3+sta01()*.2,ok:'Le casse passano di mano senza sosta.',ko:'Il peso ti piega la schiena.'},{l:'Trova un ritmo con i compagni',w:()=>.5+sta01()*.2+ast01()*.1,ok:'Con gli altri trovi un passo regolare.',ko:'Vai fuori tempo e rallenti tutti.'}],res:['Il grossista conta le casse e ti paga senza un lamento.','Ti paga meno: hai rallentato la squadra.','Ti congeda a metà giornata con poche monete.']},
 {k:'fattorino',lo:1,hi:2,g:{sta:.5,ast:.2},title:m=>'Consegne per '+m.shop,desc:m=>'Il titolare di '+m.shop+' cerca un fattorino con una bicicletta e buone gambe, per le consegne in città.',ap:[{l:'Studia il giro più breve',w:()=>.5+ast01()*.3,ok:'Fai il giro in meno tempo del previsto.',ko:'Sbagli un indirizzo e ripeti un tratto.'},{l:'Pedala forte per risparmiare tempo',w:()=>.45+sta01()*.4,ok:'Le gambe reggono e il carico arriva fresco.',ko:'Rallenti nel pomeriggio, stremato.'}],res:['Il titolare è contento e ti saluta con una pacca.','Qualche consegna in ritardo: paga ridotta.','Una consegna sbagliata: il titolare è furioso.']},
 {k:'imbianchino',lo:1,hi:2,g:{ast:.3},title:m=>'Imbiancare '+m.shop,desc:m=>'Il titolare di '+m.shop+' vuole ridipingere la facciata prima dell’inaugurazione di stagione. Serve una mano ferma.',ap:[{l:'Lavora con precisione',w:()=>.5+ast01()*.3+fre01()*.1,ok:'Le linee sono nette e il colore uniforme.',ko:'Una colata di vernice macchia il marciapiede.'},{l:'Lavora rapidamente',w:()=>.4+sta01()*.3,ok:'Finisci in anticipo e senza sbavature.',ko:'Il lavoro risulta frettoloso.'}],res:['Il titolare osserva compiaciuto e ti paga con un sorriso.','Il lavoro è accettabile: paga ridotta.','Devi ridipingere una parte: paga minima.']},
 {k:'sterro',lo:2,hi:3,g:{str:.6,sta:.5},title:m=>'Scavo per le fognature '+m.st,desc:m=>'Il comune cerca uomini robusti per uno scavo '+m.st+'. È fatica vera, pagata a metro.',ap:[{l:'Scava con costanza',w:()=>.35+str01()*.35+sta01()*.25,ok:'Il solco avanza metro dopo metro.',ko:'Le mani si riempiono di vesciche e rallenti.'},{l:'Alterna i turni con un compagno',w:()=>.45+sta01()*.25+ast01()*.1,ok:'A turni riuscite a mantenere un buon ritmo.',ko:'Il compagno si stanca prima di te.'}],res:['Il capo cantiere misura lo scavo e ti paga a metro.','Hai scavato meno del previsto.','La schiena cede: lavori solo mezza giornata.']},
 {k:'tipografia',lo:1,hi:3,g:{ast:.5},title:m=>'Bozze in tipografia '+m.st,desc:m=>'Una tipografia '+m.st+' cerca qualcuno che sappia leggere e controllare le bozze dei manifesti.',ap:[{l:'Controlla riga per riga',w:()=>.45+ast01()*.4,ok:'Trovi tutti gli errori prima della stampa.',ko:'Un errore sfugge e finisce sul manifesto.'},{l:'Chiedi aiuto a un compositore',w:()=>.55,ok:'Il compositore ti spiega i trucchi del mestiere.',ko:'Il compositore ti guarda dall’alto in basso.'}],res:['Il proprietario ti paga e ti dice di ripassare.','Alcuni errori sono sfuggiti: paga ridotta.','Un manifesto va ristampato: ti manda via.']},
 {k:'stazione',lo:1,hi:3,g:{str:.4,sta:.3},title:m=>'Facchino alla stazione',desc:m=>'Alla stazione cercano facchini per i bagagli dei treni della sera. Si guadagna a mance e a chiamata.',ap:[{l:'Offriti ai viaggiatori eleganti',w:()=>.35+asp01()*.35+ast01()*.1,ok:'Un signore ti affida due valigie e una buona mancia.',ko:'I viaggiatori ti ignorano.'},{l:'Prendi il lavoro dei carri merci',w:()=>.5+str01()*.3,ok:'Sposti i colli con regolarità.',ko:'Un collo scivola e si apre.'}],res:['A fine turno hai guadagnato più del previsto.','La serata è stata magra.','Un reclamo ti toglie il turno successivo.']},
 {k:'macellaio',lo:1,hi:2,g:{str:.3,sta:.2},title:m=>'Garzone di macelleria',desc:m=>'Il macellaio cerca un garzone: trasportare carni, lavare il banco, tenere il bancone. Non per stomaci delicati.',ap:[{l:'Impara dal macellaio',w:()=>.5+ast01()*.2+sta01()*.15,ok:'Impari a distinguere i tagli e a lavorare pulito.',ko:'Ti impressioni e rallenti.'},{l:'Lavora senza fare domande',w:()=>.45+sta01()*.25,ok:'Il lavoro scorre e il banco è sempre pulito.',ko:'Il caldo e l’odore ti stendono.'}],res:['Il macellaio ti dà una paga onesta e un pezzo di carne.','Il macellaio brontola: paga ridotta.','Ti rimanda a casa a metà mattina.']}];
const LCOMP=[{text:'Il caposquadra ti tiene d’occhio.',ops:[{l:'Lavora a testa bassa',w:()=>.5+sta01()*.3},{l:'Chiedi un consiglio a un collega',w:()=>.55}]},{text:'Un compagno ti fa uno scherzo pesante.',ops:[{l:'Ridici su',w:()=>.6},{l:'Rispondi per le rime',w:()=>.35+box01()*.4+pau01()*.2}]},COMP[3],COMP[4]];
function misBook(){S.mis=S.mis||{d:-1,offers:[],hist:[],cnt:{},done3:0,fail:0,jobs:[],jd:-1};return S.mis}
function tierCap(){return S.rank<=2?2:S.rank===3?3:5}
function genOffers(legit){const M=misBook(),r=mrnd(day()*7919+(legit?31:13)),cap=legit?3:Math.min(tierCap(),1+Math.floor(S.cred/10)+1),T=legit?LJ:MT,out=[],last=M.hist.slice(-1)[0];
 const tiers=legit?[1,2,pk([1,2,3])]:[cap,Math.max(1,cap-1),1+Math.floor(r()*cap)];
 for(const t of tiers){const pool=T.filter(x=>x.lo<=t&&x.hi>=t&&!out.some(o=>o.k===x.k)&&!(last&&last.k===x.k&&!legit));if(!pool.length)continue;const x=pool[Math.floor(r()*pool.length)];
  out.push({k:x.k,tier:t,imp:legit?1:clamp(t+Math.floor(r()*3)-1,1,5),who:SURN[Math.floor(r()*SURN.length)],st:STRS[Math.floor(r()*STRS.length)],shop:SHP[Math.floor(r()*SHP.length)],done:0})}return out}
function missionOffers(){const M=misBook();if(M.d!==day()){M.d=day();M.offers=genOffers(false)}return M.offers}
function jobOffers(){const M=misBook();if(M.jd!==day()){M.jd=day();M.jobs=genOffers(true)}return M.jobs}
const tmpl=(m,legit)=>(legit?LJ:MT).find(t=>t.k===m.k);
const payRange=(m,legit)=>{const R=legit?[0,40,90,170]:[0,55,140,340,800,2000],b=R[m.tier]*(legit?1:(.8+.1*m.imp));return[Math.round(b*.85),Math.round(b*1.15)]};
function offerBtn(m,legit,back){const t=tmpl(m,legit),pr=payRange(m,legit);return btn((legit?'':'◆'.repeat(m.imp)+' ')+'★'.repeat(m.tier)+' '+t.title(m)+' · '+fmt(pr[0])+'–'+fmt(pr[1]),()=>missionCard(m,legit,back))}
function missionCard(m,legit,back){const t=tmpl(m,legit),pr=payRange(m,legit);const diff=['','facile','accessibile','impegnativa','dura','molto dura'][m.tier];
 return cvx(t.title(m),[t.desc(m),'Difficoltà: '+diff+(legit?'':' · Importanza: '+['','minore','discreta','rilevante','alta','decisiva'][m.imp])+'\nCompenso: circa '+fmt(pr[0])+'–'+fmt(pr[1])],[btn('Accetta l’incarico',()=>acceptMission(m,legit)),btn('Torna indietro',()=>back())])}
function acceptMission(m,legit){const M=misBook();if(m.done)return cvx('Incarico','Questo incarico è già stato svolto.');
 if(S.p.energy<30||S.p.health<25||S.p.alc>35)return cvx('Incarico','«Non sei in condizioni. Riposa, mangia, e torna.»');
 const k=day()+(legit?'l':'c');M.cnt[k]=M.cnt[k]||0;if(M.cnt[k]>=2)return cvx('Incarico','Per oggi hai già fatto abbastanza. Il resto domani.');
 if(legit&&m.k==='sterro'&&S.p.str<18)return cvx('Incarico','«Non reggeresti due ore di scavo. Torna quando avrai messo su un po’ di muscoli.»');
 if(m.k==='protezione'&&aspetto()<50)return cvx('Incarico','«Per quell’incarico serve un abito decente. Torna ben vestito.»');
 const t=tmpl(m,legit);return cvx(t.title(m),[t.desc(m),'Come ti muovi?'],t.ap.map((a,i)=>btn(a.l,()=>stage1(m,legit,i))))}
function stage1(m,legit,i){const t=tmpl(m,legit),a=t.ap[i];if(a.cost&&!spend(a.cost))return cvx(t.title(m),['Non hai abbastanza soldi per questa scelta.']);
 const p=clamp(a.w()-m.tier*.06-S.heat/400-(S.p.sore>40?.05:0),.08,.93),ok=Math.random()<p,c=pk(legit?LCOMP:COMP);
 return ex(t.title(m),a.l,[ok?a.ok:a.ko,'Poi succede qualcosa: '+c.text],c.ops.map(o=>btn(o.l,()=>finishMission(m,legit,ok,c,o))))}
function finishMission(m,legit,s1,c,o){const t=tmpl(m,legit),M=misBook();if(o.cost&&!spend(o.cost))o={l:o.l,w:()=>.25};
 const ok2=Math.random()<clamp(o.w()-m.tier*.05-S.heat/500,.08,.93),res=(s1?1:0)+(ok2?1:0),R=legit?[0,40,90,170]:[0,55,140,340,800,2000],pay=Math.round(R[m.tier]*(legit?1:(.8+.1*m.imp))*(.85+Math.random()*.3)*(res===2?1:res===1?.55:0));
 m.done=1;const k=day()+(legit?'l':'c');M.cnt[k]=(M.cnt[k]||0)+1;S.p.money+=pay;S.cnt.earned+=pay;adv(60+m.tier*25,false);S.p.energy=cl(S.p.energy-8-m.tier*4);S.p.food=cl(S.p.food-6);
 let extra='';
 if(legit){if(res>=1){S.cnt.jobs++;for(const q in t.g){if(q==='str')gainStr(t.g[q]*(res===2?1:.5));else if(q==='sta'){S.p.sta=clamp(S.p.sta+t.g[q]*(1-S.p.sta/110),0,100)}else if(q==='ast')S.st.astuzia+=t.g[q]*.15}}
  if(res===0&&Math.random()<.4){S.p.health=cl(S.p.health-6);S.p.wound=cl(S.p.wound+6);extra=' Ti fai anche male.'}}
 else{S.cred=Math.max(0,S.cred+(res===2?Math.max(1,Math.round(m.tier*m.imp/3.2)):res===1?1:-2));
  S.heat=clamp(S.heat+(res===2?(t.viol?m.tier*3:m.tier*1.5):res===1?m.tier*4:m.tier*7),0,100);trustAdd('salvo',res===2?.6:res===1?.2:-.8);
  if(res===2)repAdd({paura:t.viol?m.tier:0,notorieta:m.tier*.8,rispetto:m.tier*.7});
  if(res===0&&t.viol){S.p.health=cl(S.p.health-8-m.tier*4);S.p.wound=cl(S.p.wound+10+m.tier*3);extra=' Ti fai male: ferite '+woundL()+'.'}
  if(res===2&&m.tier>=3)M.done3++;if(res===0)M.fail++;else M.fail=0;M.hist.push({k:m.k,tier:m.tier,imp:m.imp,res,day:day(),who:m.who});remember('salvo','missione_'+res,m.k);if(M.hist.length>40)M.hist.shift();
  if(res===2)rumor('favore','qualcuno al servizio di Salvo ha eseguito un incarico con efficienza.',['salvo'],0);rankCheck();
  if(res===2&&t.viol)say2(S.p,'Fatto.',1.4)}
 note((legit?'Lavoro':'Incarico')+' '+(res===2?'riuscito':res===1?'riuscito a metà':'fallito')+': '+t.title(m)+'. '+fmt(pay)+'.'+extra);
 return cvx(t.title(m),[t.res[2-res],pay?'Guadagni '+fmt(pay)+'.'+extra:'Non guadagni nulla.'+extra])}
function rankCheck(){const M=misBook();
 if(S.rank===2&&S.cred>=20&&trustOf('salvo')>=4){S.rank=3;note('Salvo ti porta da un uomo con un anello d’oro. Da oggi sei un affiliato. Incarichi più importanti ti aspettano.')}
 else if(S.rank===3&&S.cred>=90&&M.done3>=6&&trustOf('salvo')>=6){S.rank=4;note('Salvo ti stringe la mano davanti a tutti: «Da oggi sei uno di cui ci si fida.» Sei un uomo fidato.')}}
function salvoBoard(){const M=misBook(),o=missionOffers(),L=[],h=M.hist.slice(-1)[0];
 const first2=!S.fl.salvoBoard;S.fl.salvoBoard=1;
 L.push(first2?'Salvo ti fa cenno di sedere e sposta una bottiglia: «Ci sono cose da fare, e persone adatte a farle. Vediamo cosa sai fare.»':h?(h.res===2?'«L’ultima volta hai fatto bene. Ho altro per te.»':h.res===1?'«L’ultima volta non è stato perfetto. Fai meglio.»':'«Non mi hai fatto una bella figura, la volta scorsa. Oggi voglio vedere altro.»'):'«Allora?»');
 if(M.fail>=3){const left=h?h.day+2-day():0;if(left>0)return cvx('Salvo',['«Tre sgarbi di seguito. Torna tra '+(left>1?left+' giorni':'un giorno')+'.»']);M.fail=0}
 const o2=o.filter(m=>!m.done).map(m=>offerBtn(m,false,()=>salvoBoard()));
 if(!o2.length)L.push('«Per oggi non ho altro. Torna domani.»');
 o2.push(btn('Chiedi un consiglio',()=>ex('Salvo','Che consiglio mi dai?',[S.cred<6?'«Comincia dalle cose semplici. Chi vuole correre prima di camminare finisce per terra.»':S.cred<25?'«Ora hai un nome: tienilo pulito. I nomi sporchi non servono a nessuno.»':'«I grandi lavori richiedono pazienza e un buon vestito. Ricordalo.»'],[])));
 return cvx('Salvo',L,o2)}
const _salvoOld=TK.salvo;TK.salvo=()=>S.rank<2?_salvoOld():salvoBoard();
const _pg=PLC.giornale;PLC.giornale=()=>{const c=_pg();if(c.opts)c.opts.unshift(btn('Leggi gli annunci di lavoro di oggi',()=>jobBoard()));return c};

function addTopics(id,...a){TOPX[id]=(TOPX[id]||[]).concat(a)}
//#### MODULO: RAPPORTI: memoria condivisa, evoluzione dei legami, debiti e promesse ####
function remember(id,k,txt){const n=S.npc[id];if(!n)return;n.hist=n.hist||[];n.hist.push({d:day(),k,t:txt||''});if(n.hist.length>25)n.hist.shift()}
const RECALL={
 lavoro_bene:()=>pk(['«Ricordo come hai lavorato: bene, senza lamentarti.»','«Quando hai lavorato per me hai lasciato un buon ricordo.»']),
 lavoro_medio:()=>'«L’ultima volta che hai lavorato qui te la sei cavata. Si può fare meglio.»',
 lavoro_male:()=>'«L’ultima volta che hai lavorato qui è stato un disastro. Non l’ho dimenticato.»',
 offerta:e=>'«Mi ricordo '+(e.t==='caffè'?'del caffè':e.t==='vino'?'del vino':'della sigaretta')+' che mi hai offerto. Gesti così non si dimenticano.»',
 invito:()=>'«Ricordo quando mi hai invitato al bar. È stata una bella serata.»',
 prestito:()=>'«Ti ho dato una mano quando serviva. Me lo ricordo ancora.»',
 restituito:()=>'«Hai restituito tutto, fino all’ultimo centesimo. Un uomo di parola.»',
 borseggio:()=>'«Ti ricordo: hai provato a frugarmi in tasca. Non l’ho dimenticato.»',
 rissa_vinta:()=>'«Mi hai fatto vedere le stelle, la volta scorsa. Non mi fido di te.»',
 rissa_persa:()=>'«L’ultima volta ti ho dato una bella lezione. Spero tu l’abbia capita.»',
 missione_2:()=>'«L’ultimo incarico è andato liscio. Mi piace chi lavora in silenzio.»',
 missione_1:()=>'«L’ultimo incarico è andato così così. Fai meglio.»',
 missione_0:()=>'«L’ultimo incarico è stato un pasticcio. Non farmi pentire di averti dato fiducia.»'};
function recallLine(id){const n=S.npc[id],h=(n.hist||[]).filter(e=>e.d<day()&&day()-e.d<=21);if(!h.length)return null;const e=h[h.length-1-Math.floor(Math.random()*Math.min(3,h.length))],f=RECALL[e.k];return f?f(e):null}
function changeLine(id){const n=S.npc[id];ensurePhys();let L=null;
 if(n.lastStr!==undefined){if(S.p.str-n.lastStr>=6)L='«Ti vedo più in forma dell’ultima volta. Il lavoro, o la palestra, ti fa bene.»';else if(n.lastStr-S.p.str>=4)L='«Ti vedo sciupato. Mangi abbastanza?»'}
 if(!L&&n.lastCloth!==undefined){if(S.p.cloth-n.lastCloth>=10)L='«Ti sei vestito meglio. Si nota, in questa città.»';else if(n.lastCloth-S.p.cloth>=8)L='«Sei ridotto male, dall’ultima volta.»'}
 if(!L&&n.lastRank!==undefined&&S.rank>n.lastRank)L=NPCD[id].mala?'«Ho sentito che sei salito di grado. Bravo.»':'«In giro si parla di te, ragazzo. Spero che tu sappia dove ti stai cacciando.»';
 if(!L&&n.lastMoney!==undefined&&S.p.money-n.lastMoney>=500)L='«Hai le tasche piene, ultimamente. Qualcuno si chiederà come.»';
 n.lastStr=S.p.str;n.lastCloth=S.p.cloth;n.lastRank=S.rank;n.lastMoney=S.p.money;n.lastSeen=day();return L}
function memLines(id){const n=S.npc[id],L=[],ch=changeLine(id);if(ch)L.push(ch);else{const r=recallLine(id);if(r)L.push(r)}
 if(n.loan&&day()>n.loan.due)L.push('«Mi devi ancora '+fmt(n.loan.a)+'. Non farmelo chiedere due volte.»');return L}
function repayLoan(id){const n=S.npc[id];if(!n.loan)return convHub(id);const a=n.loan.a;if(!spend(a))return convHub(id);n.loan=null;trustAdd(id,.8);frAdd(id,.6);remember(id,'restituito',String(a));return ex(NPCD[id].n,'Ecco i soldi che ti devo.',['«Un uomo di parola. Non lo dimentico.»'],[])}
function relDaily(){if(S.fl.rd===day())return;S.fl.rd=day();for(const id in S.npc){const n=S.npc[id];if(NPCD[id]&&!NPCD[id].cop){if((n.fr||0)>0&&n.lastSeen!==undefined&&day()-n.lastSeen>7)n.fr=Math.max(0,n.fr-.15);if(n.loan&&day()>n.loan.due+2){trustAdd(id,-.4);n.fr=Math.max(0,(n.fr||0)-.2)}}}}
function bubbleRecall(id){const n=S.npc[id];if(n.loan&&day()>n.loan.due&&Math.random()<.6)return pk(['Ehi, mi devi dei soldi!','Ricordati il mio prestito!']);return null}
addTopics('nino',
 tp('cambiale','«E la cambiale, chi gliel’ha firmata?»',['«Un uomo che oggi non tocca la mia porta, perché sa che gli ho restituito tutto. Ma certe porte, ragazzo, si riaprono.»'],[],n=>n.topics&&n.topics.storia),
 tp('figlio','«E suo figlio, dov’è?»',['«In California. Dice che laggiù c’è lavoro. Non scrive, ma ogni tanto manda dieci dollari. Basta per non morire di rabbia.»'],[{l:'«Un figlio così ha una buona stella.»',n:['«Lo spero. Io la mia l’ho venduta con la cambiale.»'],f:i=>frAdd(i,.5)}],n=>n.topics&&n.topics.moglie),
 tp('proibizione','«Con il Proibizionismo non è difficile far quadrare i conti?»',['Nino si guarda attorno. «Il caffè, la minestra e qualche cantina sotto il banco. Non fare domande. E se qualcuno bussa tre volte, apri senza dire niente.»','«Chi mi protegge costa. Ma le patate non si coltivano da sole.»'],[],n=>(n.fr||0)>=2),
 tp('aiuto','«Se mi metto nei guai, posso contare su di lei?»',['«Ti darò un tavolo e una minestra. Il resto dipende dai guai. Ma se un giorno ti serve un nome, ricordati che Nino conosce tutti.»'],[{l:'«Non lo dimenticherò.»',n:['«Bene.»'],f:i=>{S.fl.ninoAlleato=1;frAdd(i,.8)}}],n=>(n.fr||0)>=4));
addTopics('rosa',
 tp('figli','«Non ha figli, Rosa?»',['«Una figlia, a Boston. Si è sposata con un irlandese. Mi scrive a Natale.»','Sorride con un po’ di amarezza. «Qui si fanno i figli e poi se ne vanno.»'],[],n=>n.topics&&n.topics.marito),
 tp('lievito','«Mi insegna a fare il pane?»',['Rosa ride piano. «Il pane si impara all’alba, con le mani nella farina. Se vuoi, vieni a darmi una mano: poi vediamo.»'],[{l:'«Ci vengo volentieri.»',n:['«Un giorno di questi, allora.»'],f:i=>frAdd(i,.6)}],n=>(n.fr||0)>=3));
addTopics('vito',
 tp('schiena','«Come si regge la schiena a quel lavoro?»',['«Non si regge. Si piega.» Si stringe i fianchi. «Chi dura vent’anni, dopo cammina come un punto interrogativo.»'],[],n=>n.topics&&n.topics.porto),
 tp('squadra','«Chi sono gli uomini della sua squadra?»',['«Gente di tutti i paesi. C’è Rocco che beve, Ettore che sogna l’America vera, e un ragazzo calabrese che non parla mai. Io li tengo uniti, e loro mi tengono in piedi.»'],[],n=>(n.fr||0)>=2));
addTopics('assunta',
 tp('lettere','«Posso scrivere a casa con il suo aiuto?»',['«Certo. Qui al Circolo scriviamo lettere per chi non sa farlo. Costano un francobollo e un po’ di pazienza.»'],[{l:'«Grazie, ne ho bisogno.»',n:['«Siediti. Dimmi che vuoi dire.»'],f:i=>frAdd(i,.7)}],n=>n.topics&&n.topics.paese));
addTopics('tommaso',
 tp('figli','«Quanti figli ha?»',['«Tre. Il più grande ha dieci anni e vuole fare il pugile. Gli dico: studia. Ma i ragazzi non ascoltano.»'],[],n=>n.topics&&n.topics.fabbrica),
 tp('sindacato','«Ha mai pensato di unirsi a un sindacato?»',['Abbassa la voce. «Ci sono riunioni di notte, in una cantina. Chi ci va rischia il posto. Io ci sono andato una volta. Una sola.»'],[],n=>(n.fr||0)>=3));
addTopics('anselmo',tp('povertà','«Padre, perché ci sono tanti poveri?»',['«Perché il mondo è mal diviso. Ma la zuppa della chiesa nutre, e un pasto condiviso è già una piccola giustizia.»'],[],n=>n.topics&&n.topics.fede));
addTopics('lucia',tp('famiglia','«Suo padre le lascia fare la sarta?»',['«Mio padre dice che una donna deve sposarsi. Ma io cucio e mi pagano. Per ora vince il filo.»'],[],n=>n.topics&&n.topics.sartoria));
addTopics('tony',tp('pugile','«Lei è stato pugile, Maestro?»',['«Trentadue incontri, venti vittorie. Poi un pugno al momento sbagliato e questo naso.» Si tocca il naso storto. «Ora insegno a non fare i miei errori.»'],[],n=>true),
 tp('toro','«Toro è sempre stato così?»',['«Toro ha cominciato come te: magro e affamato. Poi qualcuno gli ha dato qualcosa da mangiare e qualcosa da fare. Non so se sia stato un bene.»'],[],n=>(n.fr||0)>=2));
addTopics('toro',tp('storia','«Come sei finito a lavorare per certa gente?»',['«La fame. Il mio paese era un buco. Qui qualcuno mi ha chiesto se sapevo usare le mani. Ho detto di sì.»'],[],n=>(n.fr||0)>=1),
 tp('regole','«Quali sono le regole, in quell’ambiente?»',['«Poche. Si rispetta chi sta sopra. Non si fanno domande. Non si tradisce. E se sbagli, si paga.»'],[],n=>(n.fr||0)>=2));
addTopics('gianni',tp('mestiere','«Come si fa a fare il benzinaio, Gianni?»',['«Con la schiena dritta e il sorriso pronto. La macchina è la padrona: bisogna trattarla come una signora.»']),tp('clienti','«Chi sono i suoi clienti?»',['«Medici, commercianti, qualche uomo di rispetto. Guai a sbagliare con quelli: non perdonano.»'],[],n=>(n.fr||0)>=1));
addTopics('vincenzo',tp('esilio','«Le manca l’Italia, Vincenzo?»',['«Ogni giorno. Ma l’Italia non mi dava da mangiare. Questa città, sì. A modo suo.»'],[],n=>(n.fr||0)>=2));

//#### MODULO: ABITI: catalogo, guardaroba, negozio con merce che ruota ####
const SLOTS=[['testa','Testa'],['busto','Busto'],['gambe','Gambe'],['piedi','Piedi'],['extra','Accessorio']],CAT={};
[['coppola','Coppola di lana','testa',6,22,'#6a6a5a',90],['feltro_usato','Cappello di feltro usato','testa',10,40,'#3a3a3a',80],['paglietta','Paglietta','testa',9,55,'#c8b27a',35],['feltro_nuovo','Cappello di feltro nuovo','testa',16,130,'#26262c',30],
 ['camicia_sbiadita','Camicia sbiadita','busto',6,30,'#9a9078',95],['camicia_bianca','Camicia bianca stirata','busto',11,70,'#d8d2c0',60],['maglione','Maglione di lana','busto',8,60,'#6a4a3a',60],['giacca_usata','Giacca usata','busto',25,150,'#3a4a5f',75],['giacca_tweed','Giacca di tweed','busto',31,240,'#6a5a3a',35],['cappotto','Cappotto di lana','busto',34,300,'#2a2a30',30],['abito_buono','Abito buono','busto',45,450,'#2a3240',40,1],['doppiopetto','Abito doppiopetto su misura','busto',56,700,'#1c1c24',12,1],
 ['pantaloni_rattoppati','Pantaloni rattoppati','gambe',4,25,'#4a4036',95],['pantaloni_fustagno','Pantaloni di fustagno','gambe',8,60,'#4a4a3c',70],['pantaloni_righe','Pantaloni a righe','gambe',14,130,'#2a2e38',40],
 ['stivali','Stivali da lavoro','piedi',12,90,'#3a2a1a',80],['scarpe_risuolate','Scarpe risuolate','piedi',18,100,'#2a2018',70],['scarpe_nere','Scarpe nere lucide','piedi',24,220,'#141414',30],
 ['cravatta','Cravatta di seta','extra',6,25,'#8a2a2a',70],['sciarpa','Sciarpa di lana','extra',3,20,'#7a3a2a',60]].forEach(a=>CAT[a[0]]={id:a[0],n:a[1],slot:a[2],vis:a[3],p:a[4],col:a[5],av:a[6],suit:a[7]||0});
const idn=s=>[...s].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7),hsh=(a,b)=>{let x=(a*374761393+b*668265263)>>>0;x=((x^(x>>>13))*1274126177)>>>0;return((x^(x>>>16))>>>0)%1000/1000},arrv=()=>Math.floor((day()+2)/3);
function recalcCloth(){const w=S.p.wd;let s=8;for(const k in w){const it=CAT[w[k]];if(!it)continue;if(k==='gambe'&&w.busto&&CAT[w.busto]&&CAT[w.busto].suit)continue;s+=it.vis}if(S.fl.rammendo)s+=5;S.p.cloth=cl(s)}
function wear(id){ensureWd();const it=CAT[id],w=S.p.wd;w[it.slot]=id;if(it.suit)w.gambe=null;else if(it.slot==='gambe'&&w.busto&&CAT[w.busto].suit)w.busto=null;recalcCloth()}
function ensureWd(){const p=S.p;if(p.wd)return;p.own={};p.wd={};const m={c_giacca:'giacca_usata',c_cappello:'feltro_usato',c_scarpe:'scarpe_risuolate',c_abito:'abito_buono'};for(const k in m)if(S.fl[k])p.own[m[k]]=1;for(const k in m)if(p.own[m[k]])wear(m[k]);recalcCloth()}
function pStyle(){ensureWd();const w=S.p.wd,g=k=>w[k]&&CAT[w[k]],b=g('busto'),l=g('gambe'),h=g('testa'),x=g('extra');return{coat:b?b.col:'#5a4a3a',hair:'#2a1c14',skin:'#dcb490',pants:b&&b.suit?b.col:(l?l.col:'#4a4036'),hat:h?h.col:0,band:'#2a2a2a',tie:b&&b.suit?'#8a2a2a':(x&&x.id==='cravatta'?x.col:0),build:physBuild()}}
const priceOf=id=>Math.max(5,Math.round(CAT[id].p*(.9+hsh(arrv(),idn(id)+1)*.25)/5)*5);
const SHOPCAT=[['Cappelli e berretti',['testa']],['Camicie, giacche e cappotti',['busto']],['Pantaloni',['gambe']],['Scarpe e stivali',['piedi']],['Sciarpe e cravatte',['extra']]];
const shopList=sl=>Object.values(CAT).filter(it=>sl.includes(it.slot)&&hsh(arrv(),idn(it.id))*100<it.av&&S.fl['sd_'+it.id]!==arrv());
const SHOPFLAV=['Oggi è arrivato un carico dalla casa di un defunto: giacche, scarpe, qualche cappello.','Esposito ha stirato i colletti sul banco. «Roba lavata, signore, tutta roba lavata.»','Odore di vapore e naftalina: la merce è appena tornata dal tintore.','Pochi pezzi, ma ben tenuti. «Torna fra qualche giorno, qui arriva sempre roba nuova.»'];
PLC.rigattiere=function(){if(!isOpen('rigattiere'))return{pid:'rigattiere',art:'rigattiere',title:'Roba usata Esposito',text:'Chiuso. Orario: 8–19.',opts:[]};ensureWd();const o=present('rigattiere');
 for(const[l,sl]of SHOPCAT){const n=shopList(sl).length;o.push(btn(l+' ('+n+')',()=>shopShelf(l,sl),!n))}
 o.push(btn('Provare i miei abiti (guardaroba)',()=>wardrobePanel('rigattiere')),btn('Chiedere a Esposito cosa mi consiglia',()=>espositoAdvice()));
 return{pid:'rigattiere',art:'rigattiere',title:'Roba usata Esposito',text:SHOPFLAV[arrv()%4]+'\n\nAspetto attuale: '+Math.round(aspetto())+' · Hai '+fmt(S.p.money),opts:o}};
function shopShelf(l,sl,msg){const o=shopList(sl).map(it=>btn(it.n+' — '+fmt(priceOf(it.id))+' (+'+it.vis+')'+(S.p.own[it.id]?' · ne hai già uno':''),()=>buyItem(it.id,l,sl)));o.push(btn('Torna al banco',()=>PLC.rigattiere()));return{pid:'rigattiere',art:'rigattiere',title:l,text:(msg?msg+'\n\n':'')+'Hai '+fmt(S.p.money)+'. Ogni capo è un pezzo unico: se lo prendi tu, non lo trova nessun altro.',opts:o}}
function buyItem(id,l,sl){const it=CAT[id];if(S.fl['sd_'+id]===arrv())return shopShelf(l,sl,'Quel pezzo è appena stato venduto.');if(!spend(priceOf(id)))return shopShelf(l,sl);S.fl['sd_'+id]=arrv();S.p.own[id]=1;wear(id);adv(10,false);note('Compri e indossi: '+it.n.toLowerCase()+'.');return shopShelf(l,sl,'Esposito te lo incarta, poi lo lasci stare: «Lo indossi subito, eh? Ti sta bene.»')}
function espositoAdvice(){ensureWd();const w=S.p.wd,miss=SLOTS.filter(s=>s[0]!=='extra'&&!w[s[0]]&&!(s[0]==='gambe'&&w.busto&&CAT[w.busto].suit)).map(s=>s[1].toLowerCase()),a=aspetto();
 return ex('Esposito','Cosa mi consiglia?',[a<15?'«Con quei cenci nessuno ti dà lavoro. Comincia da una camicia e da scarpe sane.»':a<35?'«Sei decente per il porto, non per un negozio. Una giacca e un cappello fanno la differenza.»':a<60?'«Ti vesti da persona seria. Per le porte importanti serve un abito.»':'«Vestito così ti aprono la porta anche i camerieri.»',miss.length?'«Ti manca ancora qualcosa su: '+miss.join(', ')+'.»':'«Dalla testa ai piedi sei a posto.»','«E ricorda: l’igiene conta quanto la giacca.»'],[btn('Torna al banco',()=>PLC.rigattiere())])}
function wardrobePanel(from){ensureWd();const w=S.p.wd,o=SLOTS.map(([s,l])=>{const it=CAT[w[s]];return btn(l+': '+(it?it.n:(s==='busto'?'camicia da emigrato':s==='gambe'?(w.busto&&CAT[w.busto].suit?'(parte dell’abito)':'pantaloni logori'):'—')),()=>slotPick(s,from))});o.push(btn('Indietro',()=>PLC[from]()));return{pid:from,title:'Guardaroba',text:'Cosa indossi e cosa possiedi. Aspetto: '+Math.round(aspetto())+' (abiti '+Math.round(S.p.cloth)+', igiene '+Math.round(S.p.hyg)+').',opts:o}}
function slotPick(s,from){const own=Object.values(CAT).filter(it=>it.slot===s&&S.p.own[it.id]),w=S.p.wd,o=own.map(it=>btn((w[s]===it.id?'✓ ':'')+it.n+' (+'+it.vis+')',()=>{wear(it.id);adv(3,false);say('Ti cambi.');return wardrobePanel(from)}));if(w[s])o.push(btn('Togliti questo capo',()=>{w[s]=null;recalcCloth();return wardrobePanel(from)}));o.push(btn('Indietro',()=>wardrobePanel(from)));return{pid:from,title:'Guardaroba: '+SLOTS.find(x=>x[0]===s)[1].toLowerCase(),text:own.length?'Scegli cosa indossare.':'Non hai ancora nulla per questa parte del corpo.',opts:o}}
const _pen=PLC.pensione;PLC.pensione=function(){const c=_pen.call(PLC);if(c.opts)c.opts.push(btn('Guardaroba della stanza',()=>wardrobePanel('pensione')));return c};
//#### MODULO: RISTORANTE: menù che cambia ogni giorno ####
const WDN=['lunedì','martedì','mercoledì','giovedì','venerdì','sabato','domenica'],MON=['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'],wdi=()=>(day()+4)%7;
function dateIt(){const d=new Date(1930,2,14+day());return WDN[wdi()]+' '+d.getDate()+' '+MON[d.getMonth()]}
// k,nome,corso,prezzo,sazietà,carne,solo giorno(0-6),solo cena,nota
const DISH=[['salumi','Antipasto di salumi','a',40,25,1,-1,0,'Capocollo, soppressata e olive.'],['acciughe','Olive e acciughe','a',30,15,0,-1,0,'Acciughe sotto sale, pane tostato.'],['zucchine','Frittata di zucchine','a',35,22,0,-1,0,'Dorata e ancora calda.'],['fegatini','Crostini al fegatino','a',38,22,1,-1,0,'Fegatini con salvia e capperi.'],
 ['spaghetti','Spaghetti al pomodoro','p',70,45,0,-1,0,'Pomodoro dell’orto e basilico.'],['minestrone','Minestrone','p',55,40,0,-1,0,'Verdure di stagione, una goccia d’olio.'],['pastafagioli','Pasta e fagioli','p',55,42,0,-1,0,'Densa, con la scorza del formaggio.'],['risotto','Risotto alla milanese','p',80,46,0,-1,1,'Zafferano e midollo.'],['gnocchi','Gnocchi al ragù','p',75,46,1,3,0,'Il piatto del giovedì.'],['lasagne','Lasagne al forno','p',90,55,1,6,0,'La domenica come in Italia.'],
 ['bistecca','Bistecca alla fiorentina','s',150,70,1,-1,1,'Alta tre dita, al sangue.'],['saltimbocca','Saltimbocca alla romana','s',110,55,1,-1,0,'Vitello, prosciutto e salvia.'],['polpette','Polpette al sugo','s',85,48,1,-1,0,'Con il pane raffermo, come le fa la nonna.'],['pollo','Pollo arrosto','s',100,55,1,-1,0,'Pelle croccante e patate.'],['coniglio','Coniglio in umido','s',105,55,1,-1,0,'Con le olive e il vino bianco.'],['trippa','Trippa alla fiorentina','s',70,45,1,-1,0,'Piatto da gente di fatica.'],['baccala','Baccalà in umido','s',95,52,0,4,0,'Il venerdì non si mangia carne.'],['fritto','Fritto di pesce','s',120,55,0,5,1,'Calamari, triglie e limone.'],
 ['cannoli','Cannoli siciliani','d',40,14,0,-1,0,'Ricotta e scorza d’arancia.'],['zuppainglese','Zuppa inglese','d',38,14,0,-1,0,'Con il liquore dolce.'],['tortamele','Torta di mele','d',35,12,0,-1,0,'Ancora tiepida.'],['frutta','Frutta di stagione','d',25,8,0,-1,0,'Mele e arance sbucciate al tavolo.']];
const CRS={a:'Antipasti',p:'Primi',s:'Secondi',d:'Dolci'};
function srnd(s){return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function dayMenu(){if(S.fl.mnu&&S.fl.mnu.d===day())return S.fl.mnu;const r=srnd(day()*7919+13),wd=wdi(),fri=wd===4,m={d:day(),items:{a:[],p:[],s:[],d:[]},out:null,spec:null};
 const ok=x=>(x[6]<0||x[6]===wd)&&!(fri&&x[5]),pick=(c,n)=>{const pool=DISH.filter(x=>x[2]===c&&ok(x)),fixed=pool.filter(x=>x[6]===wd),rest=pool.filter(x=>x[6]<0);while(fixed.length<n&&rest.length)fixed.push(rest.splice(Math.floor(r()*rest.length),1)[0]);return fixed.slice(0,Math.max(n,pool.filter(x=>x[6]===wd).length))};
 m.items.a=pick('a',2);m.items.p=pick('p',2);m.items.s=pick('s',3);m.items.d=pick('d',2);const all=[].concat(m.items.p,m.items.s);m.spec=all[Math.floor(r()*all.length)][0];const o2=[].concat(m.items.a,m.items.p,m.items.s,m.items.d).filter(x=>x[0]!==m.spec);m.out=o2[Math.floor(r()*o2.length)][0];
 m.px={};for(const c in m.items)for(const x of m.items[c])m.px[x[0]]=Math.max(5,Math.round(x[3]*(.94+r()*.12)*(x[0]===m.spec?.85:1)/5)*5);S.fl.mnu=m;return m}
function ristMenu(){const m=dayMenu(),sp=DISH.find(x=>x[0]===m.spec),o=Object.keys(CRS).map(c=>btn(CRS[c],()=>ristCourse(c))).concat([btn('Bevande',()=>ristDrinks())]);
 return cvx('Il cameriere',['Un cameriere ti porge il menù scritto a mano: '+dateIt()+'.','Piatto del giorno: '+sp[1]+' a '+fmt(m.px[sp[0]])+'. '+sp[8]+(wdi()===4?'\nÈ venerdì: niente carne.':'')],o)}
function ristCourse(c){const m=dayMenu(),dn=hour()>=18,o=m.items[c].map(x=>{const lbl=x[1]+' — '+fmt(m.px[x[0]])+(x[0]===m.spec?' ★':'')+(x[0]===m.out?' (finito)':'')+(x[7]&&!dn?' (solo a cena)':'');return btn(lbl,()=>ristOrder(x),x[0]===m.out||(x[7]&&!dn))});o.push(btn('Torna al menù',()=>ristMenu()));return cvx(CRS[c],'Il cameriere attende, la penna sospesa.',o)}
function ristDrinks(){const o=[btn('Caffè — '+fmt(8),()=>ristOrder(['caffe','Caffè','b',8,0,0,-1,0,'Forte e senza zucchero.'])),btn('Acqua e pane — '+fmt(10),()=>ristOrder(['acqua','Acqua e pane','b',10,12,0,-1,0,'Per ingannare l’appetito.']))];
 if(aspetto()>=30)o.push(btn('Vino della casa (in tazza da tè) — '+fmt(60),()=>ristOrder(['vino','Vino della casa','b',60,5,0,-1,0,'Servito in tazzine da tè, senza che nessuno chieda niente.'])));o.push(btn('Torna al menù',()=>ristMenu()));return cvx('Bevande',aspetto()>=30?['«Per i signori che sanno chiedere, c’è anche altro.» Il cameriere abbassa la voce: sono tempi di Proibizione.']:'Il cameriere elenca poche bevande.',o)}
function ristOrder(x){const m=dayMenu(),p=x[2]==='b'?x[3]:(m.px[x[0]]||x[3]);if(S.p.food>92&&x[2]!=='b')return ex('Cameriere',x[1],['Non riesci più a mandare giù un boccone. Il cameriere si ritira con discrezione.'],[btn('Torna al menù',()=>ristMenu())]);
 if(S.p.money<p)return ex('Cameriere',x[1],['Il cameriere tossisce piano. «Mi dispiace, signore, ma questo è fuori dalle sue possibilità.» Se ne va con aria sdegnosa.'],[btn('Torna al menù',()=>ristMenu())]);
 S.p.money-=p;S.p.food=cl(S.p.food+x[4]);if(x[0]==='vino')S.p.alc=cl(S.p.alc+12);if(x[0]==='caffe')S.p.energy=cl(S.p.energy+5);adv(x[2]==='b'?5:20,false);for(const id of (INT?roomPatrons():[]))if(NPCD[id].elite&&Math.random()<.3)trustAdd(id,.1);
 return ex('Cameriere',x[1],[x[8],'Mangi con calma, tra persone che non ti guardano.'],[btn('Ordinare altro',()=>ristMenu())])}
//#### MODULO: GINO: un rapporto che evolve nel tempo ####
function gA(){if(!S.fl.ga)S.fl.ga={st:has('gino','battuto')?'rispetto':'pizzo',paid:0,fdn:0,fds:{},ch:{},vend:0,vn:0,tr:0};const A=S.fl.ga;if(A.st==='tregua'&&day()>A.tr)A.st='pizzo';return A}
const gToll=()=>({pizzo:10,sottomesso:15,tregua:5}[gA().st]||0),gHurt=(a,b)=>{const d=(a+Math.random()*b)*(1-S.p.str/220);S.p.health=cl(S.p.health-d);S.p.wound=cl(S.p.wound+d*.8)};
function ginoFight(opp){const g=S.npc.gino,A=gA(),w=Math.random()<fightChance(opp),wit=witnesses(g.x,g.y,160,['gino']).concat(['gino']);gHurt(w?8:18,w?10:20);
 if(w){mem('gino','battuto');remember('gino','rissa_vinta');A.st='umiliato';A.vend=day()+2+Math.floor(Math.random()*3);A.vn=0;rumor('rissa_vinta',S.name+' ha messo a terra Gino in piazza.',wit,true);S.heat+=6;crime('rubato',1,g.x,g.y,'');note('Lo butti a terra. Ferite: '+woundL()+'. La gente ha visto.');return cvx('Rissa vinta',['Gino si rialza e sputa sangue. Intorno qualcuno ha visto tutto.','«Questa me la segno» sibila, e se ne va zoppicando. Sai che non è finita.'])}
 const l=Math.min(S.p.money,20);S.p.money-=l;mem('gino','perso');remember('gino','rissa_persa');rumor('rissa_persa',S.name+' le ha prese da Gino.',wit);note('Ti riempie di pugni'+(l?' e ti prende '+fmt(l):'')+'. Ferite: '+woundL()+'.');return cvx('Rissa persa','Ti rialzi dolorante. Un dottore può curarti.')}
const GCH=[['padre',1,['Gino si accende una sigaretta. «Mio padre faceva il fabbro. Poi la schiena, poi la bottiglia. Adesso comanda in casa con la cintura.»','«Io la cintura non la prendo più. Preferisco darla agli altri.» Non ride.']],['chicago',2,['«A Chicago dicono che ci sia posto per chi sa usare le mani. Me l’ha scritto un cugino.»','«Ma il biglietto costa '+0+'»']],['debito',3,['«Devo dei soldi a uno peggio di me. Il biglietto non è l’unico problema.»','«Se non pago entro la settimana mi rompono le mani. E a me le mani servono.»']]];
TK.gino=function(auto){const A=gA(),n=S.npc.gino,pre=(S.rank>=3&&['pizzo','sottomesso','tregua'].includes(A.st))?'rispetto':A.st,o=[],hd=auto?'Gino ti sbarra la strada con un mezzo sorriso.':'Gino si dondola contro un muro.';
 const smoke=()=>btn('Offri una sigaretta (3¢)',()=>{if(!spend(3))return TK.gino();const ok=Math.random()<clamp(.5+(n.fr||0)*.06,.3,.9);if(!ok)return ex('Gino','Una sigaretta?',['«Tieniti la tua roba.» Ma ti guarda un attimo di più del solito.'],[]);frAdd('gino',.7);trustAdd('gino',.3);remember('gino','offerta','sigaretta');if(!A.fds[day()]){A.fds[day()]=1;A.fdn++}
   if(pre!=='rispetto'&&pre!=='alleato'&&A.fdn>=3){A.st='rispetto';note('Gino ti guarda in modo diverso: non sei più un pollo da spennare.');return ex('Gino','Una sigaretta?',['Gino la prende e fa tirare il fiammifero a te. «Sai che sei il primo che non mi tratta da cane?»','«Per i dieci centesimi… lasciamo perdere. Tu sei a posto.»'],[])}
   return ex('Gino','Una sigaretta?',['«Passa.» Aspira in silenzio. '+(pre==='pizzo'||pre==='sottomesso'?'«Per oggi non voglio i tuoi soldi.»':'«Grazie. Non lo dico spesso.»')],[])});
 if(pre==='pizzo'||pre==='sottomesso'||pre==='tregua'){const t=gToll(),tx=pre==='sottomesso'?'«Il mio cassiere preferito. Oggi sono '+t+' centesimi: il prezzo sale per chi non protesta.»':pre==='tregua'?'«Cinque, come d’accordo. Ma la tregua dura poco.»':has('gino','perso')?'«Ancora tu? L’ultima volta non ti è bastata. Dieci centesimi e te ne vai.»':A.paid>0?'«Bravo, impari in fretta. Altri dieci centesimi per il disturbo?»':'«Ehi, nuovo. In questa piazza si paga il disturbo: dieci centesimi.»';
  return cvx('Gino, bullo di quartiere',[hd,tx],[
   btn('Paga '+t+'¢',()=>{const x=Math.min(t,S.p.money);S.p.money-=x;mem('gino','pagato');A.paid++;trustAdd('gino',.2);if(A.paid>=4&&A.st==='pizzo'){A.st='sottomesso';repAdd({rispetto:-1});note('Ormai ti considera il suo borsellino. Il prezzo salirà.')}return cvx('Gino',x<t?'«Hai solo '+fmt(x)+'? Tienitelo e sparisci.»':(A.paid>=3?'«Bravo cagnolino.»':'«Bravo. Ci rivediamo.»'))}),
   btn('«Cinque e siamo amici.»',()=>{if(Math.random()<clamp(.35+S.st.astuzia*.05,.1,.75)){const x=Math.min(5,S.p.money);S.p.money-=x;mem('gino','pagato');S.st.astuzia+=.15;A.st='tregua';A.tr=day()+3;return ex('Gino','Cinque e siamo amici.',['Gino ride. «Ma senti questo. Va bene, cinque. Perché mi diverti. Per qualche giorno.»'],[])}S.p.health=cl(S.p.health-3);return ex('Gino','Cinque e siamo amici.',['«Con me non si tratta.» Ti spinge contro il muro. Il fianco ti fa male.'],[])}),
   smoke(),
   btn('«Chi ti manda?»',()=>ex('Gino','Chi ti manda?',['Gino si irrigidisce. «Nessuno mi manda. Io sto qui.»','Poi, a bassa voce: «Chi comanda non sporca le mani con i dieci centesimi.»'],[ob('«E tu li passi a lui?»',()=>ex('Gino','E tu li passi a lui?',['«Tu non sai niente.»','Ti spintona senza forza. Hai toccato un nervo.'],[]))])),
   btn(pre==='sottomesso'?'«Basta. Non pago più.»':'Rifiuta e colpiscilo',()=>ginoFight(pre==='sottomesso'?52:45))])}
 if(pre==='umiliato'){return cvx('Gino',[hd,has('gino','battuto')&&day()<A.vend?'Gino ti guarda da lontano, la mascella gonfia. «Non finisce qui.»':'«Hai fatto il furbo, ma non finisce qui.»'],[btn('«Chiudiamola. Non voglio altri guai.»',()=>{if(Math.random()<clamp(.3+S.st.astuzia*.04+S.rep.rispetto/300,.15,.7)){A.st='rispetto';A.vend=0;frAdd('gino',.6);return ex('Gino','Chiudiamola.',['Gino sputa a terra, ma abbassa la voce. «Hai fegato, a venire a dirmelo in faccia. Va bene. Per ora.»'],[])}return ex('Gino','Chiudiamola.',['«Tu mi hai umiliato davanti a tutti. Non si chiude con due parole.»'],[])}),smoke()])}
 const L=[];let T=(A.st==='alleato')?'«Ehi, amico mio.»':pre==='rispetto'?(A.humil?'«Mi hai fatto vedere chi sono i tuoi amici. Ci sto, ma non mi piace.»':'«Ehi, tu sei a posto. Dopo quella notte… sì, sei a posto.»'):'«Ehi.»';L.push(T);
 if(A.loan&&!A.rep&&day()>=A.loan+5){S.p.money+=75;A.rep=1;frAdd('gino',1);trustAdd('gino',1);remember('gino','restituito','75');L.push('Gino ti mette in mano '+fmt(75)+'. «Ti avevo dato la mia parola. Ecco il tuo prestito, con l’interesse del fratello.»')}
 const fr=n.fr||0,done=day()===A.cd;
 if(!done)for(const[k,f,tx]of GCH){if(!A.ch[k]&&fr>=f){o.push(btn('Parlare di lui ('+k+')',()=>{A.ch[k]=1;A.cd=day();frAdd('gino',.8);trustAdd('gino',.3);const tt=k==='chicago'?['«A Chicago dicono che ci sia posto per chi sa usare le mani. Me l’ha scritto un cugino.»','«Ma il biglietto costa '+fmt(300)+', e io ne ho a malapena trenta.»']:tx;return ex('Gino','Raccontami di te.',tt,[])}));break}}
 if(A.ch.debito&&fr>=3.5&&!A.loan&&!A.noFav)o.push(btn('«Di quanto hai bisogno?»',()=>cvx('Gino',['«Sessanta. Non è un regalo: te li restituisco, ho la mia parola.»','«E se mi dici di no, non ti porto rancore. Ma non dimentico.»'],[btn('Presta 60¢',()=>{if(!spend(60))return TK.gino();A.loan=day();A.st='alleato';frAdd('gino',2);trustAdd('gino',2);remember('gino','prestito','60');rumor('aiutato','Gino parla bene di '+S.name+'.',['gino'],0);note('Hai prestato 60¢ a Gino. Se mantiene la parola, avrai un alleato in piazza.');return ex('Gino','Ecco i soldi.',['Gino resta senza parole per un istante. «Nessuno mi aveva mai… Grazie. Non lo dimenticherò.»'],[])}),btn('«Non mi fido.»',()=>{A.noFav=1;frAdd('gino',-.6);return ex('Gino','Non mi fido.',['«Come vuoi.» Si gira dall’altra parte.'],[])})])));
 o.push(smoke());if(A.st==='alleato'||pre==='rispetto')o.push(btn('Chiedere cosa si dice in piazza',()=>gossip('gino',['Brannigan fa il giro alle sei, mai prima. Se devi fare qualcosa, falla alle cinque.','Doyle è nuovo: sta ancora attento. Il vecchio no.','Certi uomini dell’anello d’oro passano di qui il giovedì sera. Non guardarli in faccia.'])));
 return cvx('Gino',[hd].concat(L),o)};
function ginoAmbush(){const o=[btn('Combatti',()=>ambushFight()),btn('Scappa',()=>ambushRun())];if(S.npc.tony&&(S.npc.tony.fr||0)>=3||S.fl.ninoAlleato)o.push(btn('Chiama aiuto: «Maestro! Nino!»',()=>ambushHelp()));return cvx('Rissa notturna',['Nel buio, tre sagome ti sbarrano la strada. Una è Gino.','«Ti avevo detto che non finiva qui.» Gli altri due si tirano su le maniche.'],o)}
function ambushFight(){const A=gA(),w=Math.random()<fightChance(62);adv(15,false);if(w){gHurt(12,14);A.st='rispetto';A.vend=0;frAdd('gino',1.2);remember('gino','rissa_vinta');rumor('rissa_vinta',S.name+' ha respinto Gino e i suoi due amici, di notte.',['gino'],1);S.heat+=3;note('Resisti ai tre. Ferite: '+woundL()+'.');return cvx('Rissa notturna vinta',['Gino resta a terra, ansimante. Gli altri due scappano.','«Va bene» dice. «Ho capito. Basta.»'])}
 gHurt(24,22);const l=Math.min(S.p.money,30);S.p.money-=l;A.vn++;remember('gino','rissa_persa');if(A.vn>=2){A.st='pizzo';A.vend=0;note('Ti pestano'+(l?' e ti prendono '+fmt(l):'')+'. Ferite: '+woundL()+'. «Adesso siamo pari.»')}else{A.vend=day()+3;note('Ti pestano'+(l?' e ti prendono '+fmt(l):'')+'. Ferite: '+woundL()+'.')}return cvx('Rissa notturna persa','Ti rialzi quando i passi si allontanano. '+(A.vn>=2?'«Adesso siamo pari», ha detto Gino.':'Sai che potrebbero tornare.'))}
function ambushRun(){const A=gA();if(Math.random()<clamp(.35+S.p.sta/150+S.st.astuzia*.03,.2,.8)){A.vend=day()+3;note('Corri tra i vicoli e li semini.');return cvx('Rissa notturna','Gli passi davanti e sparisci tra i vicoli. Per stanotte sei salvo. Ma Gino non dimentica.')}return ambushFight()}
function ambushHelp(){const A=gA();A.st='rispetto';A.vend=0;A.humil=1;frAdd('gino',-.5);note('Qualcuno del quartiere accorre. I tre si dileguano.');return cvx('Rissa notturna',['Una voce conosciuta rompe il buio. Qualcuno che hai aiutato corre verso di voi.','Gino e i suoi se la danno a gambe. «Ti sei fatto degli amici, eh? Allora va bene.»'])}
//#### MODULO: STATO: scheda del personaggio ####
function statusHtml(){ensureWd();const p=S.p,e=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;'),bar=(l,v,c)=>'<div class="sr"><span>'+l+'</span><i class="sb"><b style="width:'+Math.round(clamp(v,0,100))+'%;background:'+c+'"></b></i><em>'+Math.round(v)+'</em></div>',sec=(t,b)=>'<div class="ss"><h4>'+t+'</h4>'+b+'</div>';
 const w=p.wd,worn=SLOTS.map(s=>w[s[0]]&&CAT[w[s[0]]]?CAT[w[s[0]]].n:null).filter(Boolean),own=Object.keys(p.own||{}).length,inv=Object.keys(p.inv).map(k=>({orologio:'orologio del padre'}[k]||k));
 const rel=Object.keys(S.npc).filter(i=>NPCD[i]&&!NPCD[i].amb&&S.npc[i].met).map(i=>{const n=S.npc[i];return'<div class="sp"><b>'+e(NPCD[i].n)+'</b> <em>'+REL(n)+(n.trust<=-2?' · diffida':n.trust>=3?' · si fida':'')+'</em>'+(n.loan?'<br><small>Gli devi '+fmt(n.loan.a)+'</small>':'')+'</div>'}).join('');
 const reps=S.rep;return sec('Persona','<b>'+e(S.name)+'</b> — '+RANKS[S.rank]+'<br>Credibilità nell’ambiente: '+S.cred+'<br>Attenzione della polizia: '+(S.heat<10?'nessuna':S.heat<30?'bassa':S.heat<60?'alta':'altissima'))
 +sec('Condizioni',bar('Salute',p.health,'#b04a3a')+bar('Energia',p.energy,'#c8a24a')+bar('Sazietà',p.food,'#7a9a4a')+bar('Igiene',p.hyg,'#5a8aa0')+(p.alc>5?bar('Alcol',p.alc,'#8a5a8a'):'')+(p.wound>3?bar('Ferite',p.wound,'#802a2a'):''))
 +sec('Fisico',bar('Forza',p.str,'#a07040')+bar('Resistenza',p.sta,'#a07040')+bar('Pugilato',p.box,'#a07040')+'<small>'+physLabel()+(p.sore>25?' · indolenzito':'')+' · Astuzia '+S.st.astuzia.toFixed(1)+' · Sangue freddo '+S.st.freddo.toFixed(1)+'</small>')
 +sec('Aspetto','Aspetto '+Math.round(aspetto())+' (abiti '+Math.round(p.cloth)+', igiene '+Math.round(p.hyg)+')<br><small>Indossi: '+(worn.length?e(worn.join(', ')):'solo i vestiti da emigrato')+'<br>Nel guardaroba: '+own+' capi</small>')
 +sec('Reputazione',bar('Rispetto',reps.rispetto,'#c8a24a')+bar('Paura',reps.paura,'#a04a3a')+bar('Fiducia',reps.fiducia,'#7a9a4a')+bar('Notorietà',reps.notorieta,'#5a8aa0'))
 +sec('Casa',e(homeInfo()))+sec('Possiedi',e(inv.length?inv.join(', '):'solo i vestiti che indossi')+(S.pawn?' · orologio al pegno':''))
 +sec('Persone conosciute',rel||'<small>nessuno, ancora</small>')
 +sec('Diario',S.log.slice(0,6).map(l=>'<div class="sl">• '+e(l.m)+'</div>').join('')||'<small>nulla</small>')}

//#### MODULO: POLIZIA 2: la legge sa solo ciò che qualcuno le dice o che vede ####
function reportCrime(a){S.wanted={until:S.t+240+a.sev*120,x:a.x,y:a.y,car:a.car,foot:a.foot,coat:a.coat};S.heat=clamp(S.heat+a.sev*8,0,100);for(const id in COP){const n=S.npc[id],c=COP[id];if(n.in||c.mode==='chase')continue;if(Math.hypot(n.x-a.x,n.y-a.y)<1100){c.mode='respond';c.rx=a.x;c.ry=a.y;c.rt=0}}}
function copKnows(id){const W=S.wanted;if(!W||S.t>W.until)return false;const n=S.npc[id],d=Math.hypot(n.x-S.p.x,n.y-S.p.y);if(S.p.roof&&d>60)return false;if(DRIVE)return(!!W.car&&DRIVE.col===W.car)||(!!W.foot&&d<60);return!!W.foot&&(W.coat===pStyle().coat||d<70)}
function stolenTick(){const D=DRIVE;if(!D||!D.stolen||D.reported)return;if(D.rep===undefined)D.rep=S.t+60;if(S.t>=D.rep){D.reported=1;S.wanted={until:S.t+360,car:D.col,foot:false,coat:null};S.heat=clamp(S.heat+12,0,100)}}
function wantedTick(){if(S.wanted){if(S.t>S.wanted.until)S.wanted=null;else if(INT)S.wanted.until-=.05;else if(S.p.roof)S.wanted.until-=.12}}
function copStopOk(id){if(PN||ACT||RIDE||S.fl['cs'+day()+id])return false;if(DRIVE?(!DRIVE.stolen&&!carryOn()):(S.heat<20&&!carryOn()))return false;return Math.random()<(DRIVE?.003:.0006)*(1+S.heat/25)*(S.fl.docs&&day()<S.fl.docs?.3:1)}
function copStop(id){S.fl['cs'+day()+id]=1;P.path=[];JOY.x=JOY.y=0;const rep=DRIVE&&DRIVE.reported,o=[];
 o.push(btn(DRIVE?'Mostra il libretto':'Mostra i documenti',()=>{if(carryOn()&&Math.random()<.45)return busted(id);if(DRIVE&&DRIVE.stolen)return Math.random()<.15?ex('Agente','Documenti',['L’agente scorre il libretto con fretta. «Va bene, circolare.»'],[]):busted(id);if(copKnows(id)&&!(S.fl.docs&&day()<S.fl.docs&&Math.random()<.4))return busted(id);S.heat=Math.max(0,S.heat-3);return ex('Agente','Documenti',['L’agente li guarda e te li rende. «Tutto in regola. Buona giornata.»'],[])}));
 if(DRIVE)o.push(btn('«È l’auto dell’officina Greco: la porto a lavare.»',()=>{if(!rep&&Math.random()<clamp(.4+S.st.astuzia*.05,.1,.8)){S.st.astuzia+=.2;return ex('Agente','Officina',['L’agente esita, poi ti fa cenno di andare. «Fila via.»'],[])}return busted(id)}));
 o.push(btn('Offri 30¢ «per il disturbo»',()=>{if(!spend(30))return busted(id);if(Math.random()<(rep?.2:.55)){S.heat=Math.max(0,S.heat-4);return ex('Agente','Per il disturbo',['L’agente intasca. «Non vi ho mai visto.»'],[])}S.heat+=12;return busted(id)}));
 if(DRIVE)o.push(btn('Accelera e scappa',()=>{DRIVE.v=140;startChase(id);S.wanted={until:S.t+360,car:DRIVE.col,foot:false,coat:null};return null}));
 openPanel(cvx('Posto di controllo',['Una pattuglia ti fa segno di fermarti.','«Documenti, prego.»'],o))}
//#### MODULO: BANCA ####
const bk=()=>S.fl.bk=S.fl.bk||{bal:0,loan:0,due:0,last:day(),run:0};
function bankDaily(){const B=bk();if(B.bal>0&&day()-B.last>=7){const w=Math.floor((day()-B.last)/7);B.bal=Math.round(B.bal*Math.pow(1.001,w));B.last+=w*7}if(B.bal<=0)B.last=day();
 if(B.loan>0&&day()>B.due){if(B.bal>=B.loan){B.bal-=B.loan;B.loan=0;note('La banca ha prelevato il prestito dal tuo conto.')}else{B.loan=Math.round((B.loan-B.bal)*1.1);B.bal=0;B.due=day()+7;repAdd({fiducia:-3});note('La banca ti sollecita: debito in ritardo, con le penali.')}}
 if(!B.run&&day()>=272){B.run=day();rumor('crisi','Corsa agli sportelli alla Banca di Ashport.',[],0)}if(B.run&&day()===B.run+3&&B.bal>0){B.bal=Math.round(B.bal*.7);note('La banca ha limitato i prelievi: hai perso il 30% dei risparmi rimasti.');B.run=-1}}
const bOpen=()=>wdi()<5&&hour()>=9&&hour()<15;
PLC.banca=function(){const B=bk();if(!bOpen())return{pid:'banca',art:'pegni',title:'Banca di Ashport',text:'Chiuso. Aperta dal lunedì al venerdì, dalle 9 alle 15.',opts:[]};const o=[];
 o.push(btn('Depositare denaro',()=>bankAmt(1)),btn('Prelevare denaro',()=>bankAmt(0),B.bal<=0));
 o.push(btn(B.loan?'Estinguere il prestito ('+fmt(B.loan)+')':'Chiedere un prestito',()=>B.loan?bankPay():bankLoan()));
 return{pid:'banca',art:'pegni',title:'Banca di Ashport',text:'Marmi, ottone, un cassiere dietro la grata. '+(B.run>0&&B.run!==-1&&day()<=B.run+3?'Fuori dalla porta, una piccola folla preme: voci di fallimento.\n':'')+'Conto: '+fmt(B.bal)+(B.loan?' · Debito: '+fmt(B.loan)+' (scadenza giorno '+B.due+')':'')+' · Contanti: '+fmt(S.p.money),opts:o}};
function bankAmt(dep){const B=bk(),o=[10,50,100,500].map(a=>btn(fmt(a),()=>bankMove(dep,a),dep?S.p.money<a:B.bal<a));o.push(btn('Tutto',()=>bankMove(dep,dep?S.p.money:B.bal),dep?S.p.money<1:B.bal<1),btn('Indietro',()=>PLC.banca()));return{pid:'banca',art:'pegni',title:dep?'Deposito':'Prelievo',text:'Quanto?',opts:o}}
function bankMove(dep,a){const B=bk();if(dep){if(S.p.money<a)return PLC.banca();S.p.money-=a;B.bal+=a;if(B.bal===a)B.last=day();repAdd({fiducia:.2})}else{if(B.run>0&&day()<=B.run+3&&a>200){a=200;note('Allo sportello limitano i prelievi a 200¢.')}a=Math.min(a,B.bal);B.bal-=a;S.p.money+=a}adv(10,false);return PLC.banca()}
function bankPay(){const B=bk();if(!spend(B.loan))return PLC.banca();B.loan=0;repAdd({fiducia:3});return ex('Cassiere','Estinzione',['Il cassiere timbra. «Un cliente puntuale.»'],[btn('Indietro',()=>PLC.banca())])}
//#### MODULO: CASE: stanze in affitto e immobili ####
const HOUSES=[{k:'stanza',n:'Stanza ammobiliata',b:'casaH2',rent:30},{k:'appartamento',n:'Appartamento con cucina',b:'casaA',rent:95,buy:3800},{k:'villino',n:'Villino con giardino',b:'casaD',rent:180,buy:9000}];
function homeBind(){const h=S.fl.hm;for(const H of HOUSES){const b=BI[H.b];if(!b)continue;if(h&&h.b===H.b){b.it=1;b.n='CASA TUA';PLC[H.b]=()=>homePanel()}else if(b.n==='CASA TUA'){b.it=0;b.n='';delete PLC[H.b]}}}
PLC.agenzia=function(){const h=S.fl.hm,o=[];if(!isOpen('agenzia')||wdi()>=6)return{pid:'agenzia',art:'pegni',title:'Agenzia immobiliare',text:'Chiuso. Aperta dal lunedì al sabato, 9–18.',opts:[]};
 for(const H of HOUSES){if(!h||h.k!==H.k){o.push(btn('Affitta: '+H.n+' ('+fmt(H.rent)+' a settimana)',()=>homeTake(H,0)));if(H.buy)o.push(btn('Compra: '+H.n+' ('+fmt(H.buy)+')',()=>homeTake(H,1)))}}
 return{pid:'agenzia',art:'pegni',title:'Agenzia immobiliare Conti',text:'Fogli con piante di case. «Una casa è un posto in cui nessuno può cacciarti.»'+(h?'\nHai già: '+(HOUSES.find(x=>x.k===h.k).n)+(h.own?' (di proprietà)':' (affitto)'):''),opts:o}}
function homeTake(H,buy){const B=bk();if(buy){if(S.p.money+B.bal<H.buy)return ex('Agente','Acquisto',['«Mi dispiace: i soldi, signore, non bastano.»'],[]);let c=H.buy;const a=Math.min(S.p.money,c);S.p.money-=a;c-=a;B.bal-=c}else{if(!spend(H.rent))return ex('Agente','Affitto',['«Serve la prima settimana in anticipo.»'],[])}
 S.fl.hm={k:H.k,b:H.b,own:buy?1:0,due:day()+7,late:0};homeBind();note(buy?'Hai comprato: '+H.n.toLowerCase()+'.':'Hai preso in affitto: '+H.n.toLowerCase()+'.');return ex('Agente',H.n,['Ti consegna la chiave. «Bentornato a casa.»','La tua casa è segnata in verde sulla mappa.'],[btn('Vai a vedere casa tua',()=>{closePanel(true);goPlace(BI[H.b]);return null})])}
function homePanel(){const h=S.fl.hm,H=HOUSES.find(x=>x.k===h.k),o=[];
 o.push(btn('Dormire fino al mattino',()=>{adv(((7-hour()+24)%24||8)*60,false);S.p.energy=100;S.p.health=cl(S.p.health+15);return ex('Casa','Dormi',['Dormi in un letto tuo. Ti svegli riposato.'],[])}),btn('Guardaroba',()=>wardrobePanel(h.b)));
 if(S.wanted)o.push(btn('Restare chiuso in casa per qualche ora',()=>{adv(180,false);S.wanted.until-=180;return ex('Casa','Nascosto',['Tiri le tende e aspetti. Le voci sulla strada si spengono.'],[])}));
 const g=Object.keys(ROMW).find(i=>S.npc[i]&&S.npc[i].rom&&S.npc[i].rom.st==='fidanzata');if(g)o.push(btn('Invitare '+NPCD[g].n+' a cena',()=>{if(!spend(25))return homePanel();S.npc[g].rom.pts+=2;S.npc[g].rom.seen=day();frAdd(g,.8);return ex(NPCD[g].n,'Cena a casa',['Cucinate insieme. Ridete molto, poi si fa tardi.'],[])}));
 o.push(btn(h.own?'Vendere la casa':'Disdire l’affitto',()=>{if(h.own){S.p.money+=Math.round(H.buy*.85)}S.fl.hm=null;homeBind();return ex('Agente','Casa',['Consegni le chiavi.'],[])}));
 return{pid:h.b,title:'La tua casa: '+H.n,text:h.own?'Di tua proprietà.':'Affitto: '+fmt(H.rent)+' a settimana. Prossimo pagamento: giorno '+h.due+'.',opts:o}}
function homeDaily(){const h=S.fl.hm;if(!h||h.own||day()<h.due)return;const H=HOUSES.find(x=>x.k===h.k),B=bk();if(S.p.money>=H.rent){S.p.money-=H.rent}else if(B.bal>=H.rent){B.bal-=H.rent}else{h.late++;note('Non hai pagato l’affitto ('+fmt(H.rent)+').');if(h.late>=3){S.fl.hm=null;homeBind();note('Il padrone di casa ti ha sfrattato.');return}return}h.late=0;h.due=day()+7}
//#### MODULO: CIRCOLO: mutuo soccorso, lavoro, serate e inglese ####
const _circ=PLC.circolo;PLC.circolo=function(){const c=_circ.call(PLC);if(!c.opts||!S.fl.socio)return c;const o=c.opts,h=hour();
 if(h>=12&&h<14)o.push(btn('Minestra dei soci (5¢)',()=>{if(!spend(5))return PLC.circolo();S.p.food=cl(S.p.food+30);adv(20,false);return ex('Assunta','Minestra',['Mangi accanto ad altri compaesani. Nessuno chiede niente.'],[])}));
 o.push(btn('Cassa di mutuo soccorso',()=>circCassa()),btn('Copiare i registri del Circolo (2 ore, 35¢)',()=>{startAct({label:'Copi i registri a mano…',min:120,sec:8,fx:{energy:10,food:6},pay:35,k:'registri'});return null}),btn('Lezione di inglese (5¢, 2 ore)',()=>{if((S.fl.eng||0)>=5)return ex('Maestra','Inglese',['«Ormai parli meglio di me.»'],[]);if(!spend(5))return PLC.circolo();adv(120,false);S.fl.eng=(S.fl.eng||0)+1;S.st.astuzia+=.2;return ex('Maestra','Inglese',['Ripeti frasi che non capisci: '+['«Good morning.»','«How much is it?»','«I am looking for work.»','«Do you have a room?»','«Thank you, officer.»'][S.fl.eng-1]+' ('+S.fl.eng+'/5)'],[])}));
 if(wdi()===5&&h>=20&&h<24)o.push(btn('Serata danzante (3¢)',()=>circBallo()));if(wdi()===6&&h>=15&&h<19)o.push(btn('Tombola della domenica (3¢)',()=>{if(!spend(3))return PLC.circolo();adv(90,false);if(Math.random()<.12){S.p.money+=40;return ex('Circolo','Tombola',['«Tombola!» Vinci '+fmt(40)+'.'],[])}return ex('Circolo','Tombola',['Non esce il tuo numero. Ti consoli con un bicchiere d’acqua.'],[])}));return c};
function circCassa(){const B=S.fl.cm=S.fl.cm||{loan:0,due:0};if(B.loan)return cvx('Cassa di mutuo soccorso',['Devi restituire '+fmt(B.loan)+' entro il giorno '+B.due+'.'],[btn('Restituisci ora',()=>{if(!spend(B.loan))return circCassa();B.loan=0;trustAdd('assunta',1);repAdd({fiducia:2});return ex('Assunta','Cassa',['«La Cassa vive di chi restituisce.»'],[])}),btn('Indietro',()=>PLC.circolo())]);
 return cvx('Cassa di mutuo soccorso',['«Un prestito senza interessi per i soci: cinquanta centesimi, da restituire in dieci giorni.»'],[btn('Chiedi 50¢',()=>{B.loan=50;B.due=day()+10;S.p.money+=50;return ex('Assunta','Cassa',['Scrive il tuo nome sul registro. «Non farmi pentire.»'],[])}),btn('Indietro',()=>PLC.circolo())])}
function circBallo(){if(!spend(3))return PLC.circolo();adv(120,false);const o=['lucia','assunta'].map(id=>btn('Balla con '+NPCD[id].n,()=>{const r=rom(id),ok=(S.npc[id].fr||0)>=1&&Math.random()<clamp(.4+aspetto()/200,.2,.8);if(!ok)return ex(NPCD[id].n,'Ballo',['«Grazie, stasera no.»'],[]);r.pts+=1.2;frAdd(id,.5);return ex(NPCD[id].n,'Ballo',['Ballate una polka, poi un lento. Ti guarda più a lungo del necessario.'],[])}));o.push(btn('Resta a guardare',()=>null));return cvx('Serata danzante',['Una fisarmonica, lampade di carta, famiglie e ragazze con il vestito buono.'],o)}
//#### MODULO: CORTEGGIAMENTO ####
const rom=id=>{const n=S.npc[id];return n.rom=n.rom||{st:'conoscente',pts:0,last:0,seen:day(),first:day(),k:{}}},romOK=id=>!!ROMW[id];
function romMenu(id){const d=NPCD[id],n=S.npc[id],r=rom(id),sev=ROMW[id]||1,o=[],once=k=>r.k[k]===day(),mark=k=>r.k[k]=day();r.seen=day();
 if(r.st==='rifiutata'&&day()-r.last<6)return ex(d.n,'Corteggiare',['«Lasciami in pace, per favore.»'],[]);
 const fail=()=>{r.pts=Math.max(0,r.pts-.6);frAdd(id,-.3);if((r.f=(r.f||0)+1)>=3){r.st='rifiutata';r.last=day()}};
 o.push(btn('Farle un complimento',()=>{if(once('c'))return ex(d.n,'Complimento',['«Me l’hai già detto oggi.»'],[]);mark('c');if(Math.random()<clamp(.3+aspetto()/150+(n.fr||0)*.05,.1,.85)){r.pts+=.5;frAdd(id,.3);return ex(d.n,'Complimento',[pk(['Arrossisce. «Sei gentile.»','Ride, e abbassa lo sguardo. «Non dire sciocchezze.»'])],[])}fail();return ex(d.n,'Complimento',['«Non credere di cavartela con due parole.»'],[])}));
 o.push(btn('Regalarle dei fiori (8¢)',()=>{if(r.k.f&&day()-r.k.f<2)return ex(d.n,'Fiori',['«Ancora? Mi bastano quelli di ieri.»'],[]);if(!spend(8))return romMenu(id);r.k.f=day();r.pts+=1/sev;frAdd(id,.4);remember(id,'offerta','fiori');return ex(d.n,'Fiori',['Li prende con due mani. «Nessuno me ne aveva mai portati.»'],[])}));
 if((n.fr||0)>=2)o.push(btn('Invitarla a fare una passeggiata',()=>{if(once('p'))return ex(d.n,'Passeggiata',['«Domani, magari.»'],[]);mark('p');adv(60,false);r.pts+=.9/sev;frAdd(id,.5);return ex(d.n,'Passeggiata',['Camminate lungo il molo. Parlate del paese, delle famiglie, di cosa vorreste.'],[])}));
 if((n.fr||0)>=3&&aspetto()>=30)o.push(btn('Invitarla a cena (120¢)',()=>{if(once('d'))return ex(d.n,'Cena',['«Una cena al giorno basta.»'],[]);if(!spend(120))return romMenu(id);mark('d');adv(120,false);r.pts+=1.8/sev;frAdd(id,.8);return ex(d.n,'Cena',['Una candela, una tovaglia. Parlate fino alla chiusura.'],[])}));
 if(r.st==='conoscente'&&r.pts>=18*sev&&day()-r.first>=10)o.push(btn('Chiederle di fidanzarsi',()=>{if(Math.random()<clamp(.4+r.pts/30,.3,.9)){r.st='fidanzata';repAdd({fiducia:2});note(d.n+' è la tua ragazza.');return ex(d.n,'Fidanzarsi',['«Sì. Ma non farmi pentire.»'],[])}fail();return ex(d.n,'Fidanzarsi',['«Non sono ancora pronta.»'],[])}));
 if(r.st==='fidanzata'){o.push(btn('Una serata al cinema (20¢)',()=>{if(once('s'))return ex(d.n,'Cinema',['«Domani, amore mio.»'],[]);if(!spend(20))return romMenu(id);mark('s');adv(150,false);r.pts+=2;frAdd(id,.5);return ex(d.n,'Cinema',['Il film parla, finalmente. Lei ti stringe la mano al buio.'],[])}));if(r.pts>=30)o.push(btn('Passare la notte insieme',()=>{if(once('n'))return ex(d.n,'Notte',['«Domani devo lavorare.»'],[]);mark('n');adv(480,false);S.p.energy=cl(S.p.energy+30);r.pts+=1;return ex(d.n,'Notte',['Poi la luce del mattino, il caffè, i suoi capelli sul cuscino. È come stare a casa.'],[])}));o.push(btn('Lasciarla',()=>{r.st='lasciata';frAdd(id,-3);remember(id,'rottura','');return ex(d.n,'Lasciarla',['Lei non risponde. Gira le spalle.'],[])}))}
 o.push(btn('Indietro',()=>convHub(id)));return cvx('Corteggiare '+d.n,['Stato: '+(r.st==='fidanzata'?'fidanzati':r.st==='rifiutata'?'ti ha respinto':r.st==='lasciata'?'lasciata':'ti conosce')+' · Intesa '+Math.round(r.pts)],o)}
function romDaily(){for(const id of Object.keys(ROMW)){const n=S.npc[id];if(!n||!n.rom)continue;const r=n.rom;if(r.st==='fidanzata'&&day()-(r.seen||0)>10){r.st='lasciata';frAdd(id,-2);note(NPCD[id].n+' ti ha lasciato: non ti sei più fatto vedere.')}if(r.st==='fidanzata'&&S.fl.cheat&&S.fl.cheat===day()-1&&Math.random()<.7){r.st='lasciata';frAdd(id,-3);note(NPCD[id].n+' ha saputo di un’altra donna. È finita.')}}}
const GAL=['Gilda','Stella','Dolores','Nettie','Vera','Loretta'];
function barFlirt(){const nm=GAL[day()%GAL.length],o=[];o.push(btn('Offrirle da bere (8¢)',()=>{if(!spend(8))return null;const ok=Math.random()<clamp(.25+aspetto()/130,.15,.8);if(!ok)return ex(nm,'Da bere',['Alza il bicchiere, poi si volta verso un altro.'],[]);S.fl['fl'+day()]=1;return cvx(nm,['«Mi piace chi sa offrire.» Si avvicina. «Hai una stanza, o ti piace stare in piedi?»'],[btn('Salire alla pensione (15¢)',()=>{if(!spend(15))return null;adv(180,false);S.p.energy=cl(S.p.energy-10);S.fl.cheat=day();if(Math.random()<.18){const l=Math.min(S.p.money,30);S.p.money-=l;return ex(nm,'La mattina dopo',['Quando ti svegli lei non c’è più. Nemmeno '+(l?fmt(l)+' dal tuo portafogli.':'il suo profumo.')],[])}return ex(nm,'La mattina dopo',['Ti lascia un bigliettino senza nome e se ne va prima dell’alba.'],[])}),btn('Basta così',()=>null)])}));o.push(btn('Lasciar perdere',()=>null));return cvx('Una donna al bancone',[nm+' gira il bicchiere tra le dita e ti guarda senza fretta.'],o)}
const _bar=PLC.bar;PLC.bar=function(){const c=_bar.call(PLC);if(c.opts&&(hour()>=19||hour()<2)&&!S.fl['fl'+day()])c.opts.push(btn('Avvicinare la donna al bancone',()=>barFlirt()));return c};
//#### MODULO: RAPPORTI CHE CRESCONO: «Come te la passi?» ####
const HAY=[['Si tira avanti.','Il lavoro non manca, i soldi sì.','Non mi lamento: qui ci si abitua a tutto.','Meglio di ieri, peggio di domani.'],['L’affitto sale sempre, non so come faremo.','Mi hanno ridotto le ore. Mangeremo più polenta.','Mia cugina scrive che a casa le cose peggiorano.','Ho una scarpa bucata e un piccolo debito.'],['Ti dico una cosa che non dico a molti: ho paura di perdere tutto.','Certe notti mi chiedo se è stata una buona idea partire.','Ho messo da parte qualcosa, ma non lo dico a nessuno.'],['Ho un fratello in prigione. Qui non lo sa nessuno.','Se mi succede qualcosa, avvisa tu chi di dovere.']];
function howAreYou(id){const n=S.npc[id],d=NPCD[id],f=n.fr||0,st=f>=4?3:f>=2?2:f>=.8?1:0;n.hay=n.hay||{};if(n.hayD===day())return ex(d.n,'Come te la passi?',['«Te l’ho appena detto, no? Domani ne riparliamo.»'],[]);n.hayD=day();let pool=[];for(let s=st;s>=0&&!pool.length;s--)pool=HAY[s].filter(l=>!n.hay[l]);const l=pool.length?pk(pool):'Niente di nuovo, come vedi.';n.hay[l]=1;frAdd(id,.25);return ex(d.n,'Come te la passi?',['«'+l+'»'],[])}
function dailyExtras(){if(S.fl.dx===day())return;S.fl.dx=day();bankDaily();homeDaily();romDaily()}
(function(){const g=BI.casaG2;if(g){delete BI.casaG2;g.id='banca';g.n='BANCA DI ASHPORT';g.rc='#6a6a62';g.wc='#cdc4a4';g.ac='#1f3a2f';g.sc='#1f3a2f';g.it=1;BI.banca=g}const a=BI.casaF3;if(a){delete BI.casaF3;a.id='agenzia';a.n='AGENZIA IMMOBILIARE';a.rc='#5a5a50';a.wc='#bfb69a';a.ac='#7a2f2f';a.sc='#3a2a2a';a.it=1;BI.agenzia=a}OPEN.banca=[9,15];OPEN.agenzia=[9,18]})();

//#### MODULO: GRAFICA 2: facciate, tetti e dettagli urbani ####
//#### MODULO: GRAFICA 3: interni rifiniti ####
function intFloor(c,g,R,x0,y0,pl){const d=g.getImageData(0,0,c.width,c.height),W=c.width,sx=Math.round(pl.sx*2),sy=Math.round(pl.sy*2),i0=(sy*W+sx)*4,br=d.data[i0],bg=d.data[i0+1],bb=d.data[i0+2],near=(px,py)=>{const i=(Math.round(py*2)*W+Math.round(px*2))*4;return Math.abs(d.data[i]-br)<14&&Math.abs(d.data[i+1]-bg)<14&&Math.abs(d.data[i+2]-bb)<14};
 const rn=rngf(pl.s||5);for(let yy=y0;yy<R.h-4;yy+=pl.gap){for(let xx=4;xx<R.w-4;xx+=3){if(near(xx+1,yy)&&near(xx+1,yy+1)){g.fillStyle=pl.l;g.fillRect(xx,yy,3.2,.9);g.fillStyle=pl.h;g.fillRect(xx,yy+.9,3.2,.5)}}
  for(let xx=4+rn()*40;xx<R.w-4;xx+=30+rn()*50)if(near(xx,yy+3)){g.fillStyle=pl.l;g.fillRect(xx,yy+1,.9,pl.gap-1)}}}
function intGlow(g,x,y,r,a,col){const gr=g.createRadialGradient(x,y,1,x,y,r);gr.addColorStop(0,'rgba('+(col||'255,210,130')+','+a+')');gr.addColorStop(1,'rgba('+(col||'255,210,130')+',0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
function intCommon(c,g,R){const rn=rngf(idn(R.name)+3);for(let i=0;i<70;i++){g.fillStyle='rgba(0,0,0,'+(.03+rn()*.05)+')';g.beginPath();g.ellipse(8+rn()*(R.w-16),34+rn()*(R.h-44),1+rn()*5,.8+rn()*2.2,rn()*3,0,6.3);g.fill()}
 g.fillStyle='rgba(0,0,0,.16)';g.fillRect(R.door[0]-26,R.h-46,52,40);for(const o of[[R.w*.2,0],[R.w*.62,0]]){g.fillStyle='rgba(255,236,180,.055)';g.beginPath();g.moveTo(o[0],0);g.lineTo(o[0]+34,0);g.lineTo(o[0]+120,R.h*.8);g.lineTo(o[0]+80,R.h*.8);g.closePath();g.fill()}
 const v=g.createRadialGradient(R.w/2,R.h/2,Math.min(R.w,R.h)*.35,R.w/2,R.h/2,Math.max(R.w,R.h)*.78);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(10,5,0,.34)');g.fillStyle=v;g.fillRect(0,0,R.w,R.h)}
function poster(g,x,y,w,h,f,t){g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x+1.5,y+1.5,w,h);g.fillStyle=f;g.fillRect(x,y,w,h);g.fillStyle='rgba(0,0,0,.45)';g.fillRect(x+2,y+h*.62,w-4,1);g.fillRect(x+3,y+h*.74,w-6,1);g.fillStyle=t;g.fillRect(x+w/2-3,y+3,6,6);g.fillRect(x+w/2-4,y+9,8,h*.3)}
const INTX={
 bar:(c,g,R)=>{intFloor(c,g,R,34,0,{sx:20,sy:150,gap:11,l:'rgba(0,0,0,.14)',h:'rgba(255,255,255,.035)',s:4});
  g.fillStyle='#14281c';g.fillRect(299,2,56,25);g.strokeStyle='#8a6a30';g.lineWidth=1.5;g.strokeRect(300,3,54,22);g.fillStyle='rgba(255,255,255,.88)';g.font='bold 5px Georgia';g.textAlign='left';[['Caffè 5¢',9],['Tè freddo 6¢',14.5],['Panino 12¢',20]].forEach(q=>g.fillText(q[0],304,q[1]));g.fillStyle='rgba(255,255,255,.35)';g.font='italic 3.6px Georgia';g.fillText('altro, a voce',304,24),
  intGlow(g,90,150,44,.1);intGlow(g,180,150,44,.1);intGlow(g,270,150,44,.1)},
 panetteria:(c,g,R)=>{for(const q of[[10,228],[24,238]]){g.fillStyle='rgba(0,0,0,.3)';g.fillRect(q[0]+2,q[1]+2,20,15);g.fillStyle='#d8cfb4';g.fillRect(q[0],q[1],20,14);g.fillStyle='#b8ae92';g.fillRect(q[0],q[1],20,3);g.fillStyle='#2a2a2a';g.fillRect(q[0]+6,q[1]+6,8,3)}
  g.fillStyle='rgba(0,0,0,.28)';g.fillRect(268,236,40,22);g.fillStyle='#8a6a3a';g.fillRect(266,234,40,20);g.fillStyle='#a8844a';g.fillRect(266,234,40,4);for(let i=0;i<4;i++){g.fillStyle='#c8924a';g.beginPath();g.ellipse(274+i*9,246,4,3,0,0,6.3);g.fill()}
  for(let i=0;i<60;i++){g.fillStyle='rgba(255,255,255,'+(.05+Math.random()*.06)+')';g.beginPath();g.arc(70+Math.random()*180,110+Math.random()*50,1+Math.random()*2,0,6.3);g.fill()}intGlow(g,160,120,70,.08)},
 palestra:(c,g,R)=>{intFloor(c,g,R,34,0,{sx:20,sy:120,gap:11,l:'rgba(0,0,0,.13)',h:'rgba(255,255,255,.03)',s:8});poster(g,56,4,15,22,'#a8362a','#f0e0c0');poster(g,76,4,15,22,'#2a4a7a','#f0e0c0');poster(g,96,4,15,22,'#d8c070','#2a1c14');poster(g,116,4,15,22,'#3a6a4a','#f0e0c0');
  g.fillStyle='rgba(255,255,255,.09)';g.beginPath();g.ellipse(180,150,60,34,0,0,6.3);g.fill();for(const q of[[100,40],[190,40],[280,40]])intGlow(g,q[0],q[1]+30,46,.09)},
 ristorante:(c,g,R)=>{for(const q of[[52,114],[158,114],[265,114],[52,194],[158,194],[265,194]])intGlow(g,q[0],q[1],42,.13);intGlow(g,190,150,60,.07);
  for(const x of[20,100,280,360]){g.fillStyle='#b8943a';g.fillRect(x-1,8,2,6);g.fillStyle='#f0d890';g.beginPath();g.ellipse(x,16,3,4,0,0,6.3);g.fill();intGlow(g,x,18,26,.2)}
  for(const q of[[80,6],[270,6]]){g.fillStyle='rgba(0,0,0,.3)';g.fillRect(q[0]+1.5,q[1]+1.5,28,20);g.fillStyle='#8a6a30';g.fillRect(q[0],q[1],28,20);g.fillStyle='#3a5a6a';g.fillRect(q[0]+2,q[1]+2,24,16);g.fillStyle='#6a8a4a';g.beginPath();g.moveTo(q[0]+2,q[1]+18);g.lineTo(q[0]+11,q[1]+9);g.lineTo(q[0]+18,q[1]+14);g.lineTo(q[0]+26,q[1]+8);g.lineTo(q[0]+26,q[1]+18);g.fill()}},
 benzinaio:(c,g,R)=>{for(const x of[90,180,270]){g.fillStyle='#1c1c1e';g.fillRect(x-.5,28,1,16);g.fillStyle='#f0d890';g.beginPath();g.arc(x,46,3,0,6.3);g.fill();intGlow(g,x,50,48,.12)}
  }};
function wrapIntPaint(id){const I=INTR[id];if(!I||I._w)return;I._w=1;const o=I.paint;I.paint=()=>{const c=o(),g=c.getContext('2d');try{intCommon(c,g,I);if(INTX[id])INTX[id](c,g,I)}catch(e){}return c}}
['bar','panetteria','palestra','ristorante','benzinaio'].forEach(wrapIntPaint);

//#### MODULO: PROIBIZIONE E CRONACA D'EPOCA ####
const speakeasyOK=()=>{const n=S.npc.nino;return!!n&&((n.trust||0)>=1||(n.fr||0)>=2||!!S.fl.ninoAlleato)};
function barMenu(){const o=[btn('Caffè: 5¢ (+6 energia)',()=>{if(!spend(5))return barMenu();S.p.energy=cl(S.p.energy+6);S.p.food=cl(S.p.food+2);say('Un caffè bollente.');return barMenu()}),
 btn('Minestra: 15¢ (+40 sazietà)',()=>{if(!spend(15))return barMenu();S.p.food=cl(S.p.food+40);S.p.energy=cl(S.p.energy+4);say('Minestra di verdure.');return barMenu()}),
 btn('Pane e salame: 12¢ (+30)',()=>{if(!spend(12))return barMenu();S.p.food=cl(S.p.food+30);say('Pane e salame.');return barMenu()}),
 btn('Tè freddo: 6¢ (+4 energia)',()=>{if(!spend(6))return barMenu();S.p.energy=cl(S.p.energy+4);S.p.food=cl(S.p.food+1);return barMenu()}),
 btn('Birra leggera: 8¢',()=>{if(!spend(8))return barMenu();S.p.alc=cl(S.p.alc+1);S.p.food=cl(S.p.food+3);say('Birra senza gradazione: così vuole la legge.');return barMenu()})];
 if(speakeasyOK()){o.push(btn('Vino «di quello buono»: 15¢',()=>drinkIll(15,12,.01)),btn('Grappa di contrabbando: 30¢',()=>drinkIll(30,25,.05)),btn('Whisky «d’importazione»: 50¢',()=>drinkIll(50,30,.01)))}
 else o.push(btn('«Hai qualcosa di più forte, Nino?»',()=>{const n=S.npc.nino;n.trust=(n.trust||0)-.1;return ex('Nino','Qualcosa di più forte?',['Nino alza lo sguardo, poi la voce: «Qui si serve caffè e minestra. Per il resto c’è la legge.»','Abbassa il tono: «Torna quando ti conosco meglio.»'],[])}));
 o.push(btn('Indietro',()=>PLC.bar()));return{pid:'bar',art:'bar',title:'Nino, barista',text:'Cosa ti porto?'+(speakeasyOK()?'\nNino ti fa un cenno verso il banco: «Se vuoi altro, chiedi piano.»':''),opts:o}}
function drinkIll(p,a,risk){if(!spend(p))return barMenu();S.p.alc=cl(S.p.alc+a);S.fl.spk=(S.fl.spk||0)+1;if(Math.random()<risk){S.p.health=cl(S.p.health-18);S.p.energy=cl(S.p.energy-20);note('Il liquore era cattivo: passi una notte d’inferno.')}
 if(S.fl.spk>=6&&Math.random()<.2){S.fl.spk=0;return raidPanel()}return barMenu()}
function raidPanel(){const run=()=>{if(Math.random()<clamp(.35+S.p.sta/180+S.st.astuzia*.04-S.p.alc/300,.1,.8)){S.st.astuzia+=.2;note('Scappi dal retro prima che la porta ceda.');return cvx('Retata',['Salti il banco, scivoli nella cantina e sbuchi nel vicolo. Dietro di te: urla e fischietti.'])}return busted('doyle')},
 bluff=()=>{if(Math.random()<clamp(.4+S.st.astuzia*.05-S.p.alc/150,.1,.75)){trustAdd('nino',.6);return cvx('Retata',['Fai scivolare la tazzina verso l’agente: «Tè, signore. Solo tè.»','Doyle annusa, sospira e se ne va. Nino ti guarda con gratitudine.'])}const f=Math.min(40,S.p.money);S.p.money-=f;S.heat+=8;return cvx('Retata',['L’agente annusa la tazza. «Tè, eh?» Ti prende '+fmt(f)+' per «disturbo alla quiete pubblica».'])};
 return cvx('Retata',['La porta si spalanca: «Polizia! Nessuno si muova!»','Gli avventori si gettano sotto i tavoli. Nino ti guarda negli occhi, immobile.'],[btn('Scappare dal retro',run),btn('Fingere di bere tè',bluff),btn('Offrire 40¢ all’agente',()=>{if(!spend(40))return busted('doyle');return Math.random()<.5?cvx('Retata',['L’agente intasca e guarda altrove. «Non c’è niente qui.»']):busted('doyle')})])}
(function(){const I=INTR.bar;I.stations.forEach(s=>{if(s.item==='birra'){s.item='birra leggera';s.l='Boccali di birra leggera'}if(s.item==='vino'){s.item='tè scuro';s.l='Il «tè» sotto il banco'}});I.menu=['caffè','birra leggera','tè scuro','panino'];IC['birra leggera']='🍺';IC['tè scuro']='🍵';
 const o=I.paint;I.paint=()=>{const c=o(),g=c.getContext('2d');try{g.fillStyle='#2b1d11';g.fillRect(42,1,210,27);const col=['#8a2a22','#c8a24a','#2a4a6a','#5a6a3a','#7a5a2a'],rn=rngf(77);for(let x=46;x<248;x+=11){g.fillStyle=col[Math.floor(rn()*5)];g.fillRect(x,4,8,10);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(x+1,7,6,3);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x,12,8,2)}for(let x=48;x<246;x+=14){g.fillStyle='#efe8d6';g.beginPath();g.arc(x+4,21,3.2,0,3.14);g.fill();g.fillRect(x+.8,18.6,6.4,1.4)}g.fillStyle='#5a3a1a';g.fillRect(42,15.5,210,1.4);g.fillRect(42,25.5,210,1.6)}catch(e){}return c}})();
const HIST=[[0,'Wall Street continua a perdere terreno dopo il crollo: i disoccupati crescono.'],[18,'Censimento: da oggi gli incaricati bussano a ogni porta per contare gli abitanti.'],[39,'Firmato a Londra un trattato navale tra le grandi potenze.'],[75,'Il Congresso discute nuove tariffe doganali: i commercianti temono per i prezzi.'],[95,'Il Presidente Hoover firma la nuova legge sulle tariffe doganali.'],[160,'Estate afosa: nei quartieri del porto aumentano i senza lavoro.'],[235,'Oggi si vota per il rinnovo del Congresso.'],[255,'Chiudono altre banche in provincia: i risparmiatori ritirano i depositi.'],[272,'A New York fallisce una grande banca con centinaia di migliaia di correntisti.']];
function newsText(){const d=day(),f=['Il porto lavora a pieno ritmo: sbarcati altri 400 emigranti.','La Prefettura promette più agenti in quartiere.','Sciopero alla fabbrica di scarpe: trattative a oltranza.','Al Circolo Italiano raccolta fondi per i nuovi arrivati.','Nuova retata contro i locali clandestini: sequestrati barili e alambicchi.','Un camion di liquori di contrabbando fermato sulla strada del porto.'],past=HIST.filter(h=>h[0]<=d).slice(-2).reverse();
 let t='Edizione del '+new Date(Date.UTC(1930,2,14)+S.t*60000).toLocaleDateString('it-IT',{timeZone:'UTC',day:'numeric',month:'long'})+'\n\n• '+f[d%f.length]+'\n• '+f[(d+3)%f.length];for(const h of past)t+='\n• '+h[1];
 const rec=S.news.filter(n=>d-n.d<=3).slice(-3);for(const n of rec)t+='\n• Cronaca: '+n.text;return t}

//#### MODULO: GINO 2: eventi di vita e destino ####
function evHalt(){P.path=[];JOY.x=JOY.y=0}
function ginoAuto(){const p=S.p,g=S.npc.gino,A=gA();if(PN||ACT||LIVE||INT)return;A.ev=A.ev||{};
 if(A.st==='umiliato'&&A.vend&&day()>=A.vend&&(hour()>=20||hour()<4)&&!S.fl['gv'+day()]){S.fl['gv'+day()]=1;evHalt();return openPanel(ginoAmbush())}
 if(g.in||Math.hypot(g.x-p.x,g.y-p.y)>=110)return;const h=hour(),d=day(),n=S.npc.gino,pre=A.st;
 if(A.vouch&&!A.vdone&&d>=A.vouch+6){A.vdone=1;evHalt();return openPanel(evSalvoEsito())}
 if(['pizzo','sottomesso'].includes(pre)&&S.rank<3&&h>=7&&h<18&&d-(A.ev.s===undefined?-9:A.ev.s)>=4&&!S.fl['g'+d]&&Math.random()<.5){A.ev.s=d;S.fl['g'+d]=1;evHalt();return openPanel(evStrillone())}
 if(['rispetto','alleato'].includes(pre)&&(n.fr||0)>=3&&A.ch&&A.ch.padre&&!A.ev.p&&(h>=17||h<1)){A.ev.p=1;evHalt();return openPanel(evPadre())}
 if(A.ch&&A.ch.debito&&!A.cdDay)A.cdDay=d;
 if(['rispetto','alleato'].includes(pre)&&A.ch&&A.ch.debito&&!A.loan&&!A.noFav&&!A.ex&&!A.ev.e&&d-(A.cdDay||d)>=4&&h>=8&&h<20){A.ev.e=1;evHalt();return openPanel(evEsattori())}
 if(pre==='alleato'&&A.rep&&S.rank>=2&&!A.ev.v&&!A.vouch){A.ev.v=1;evHalt();return openPanel(evSalvo())}
 if(!S.fl['g'+d]&&['pizzo','sottomesso','tregua'].includes(pre)&&S.rank<3){S.fl['g'+d]=1;evHalt();openPanel(TK.gino(true))}}
function evStrillone(){const A=gA(),end=(t,l)=>ex('Gino',t,l,[]);
 return cvx('Gino e lo strillone',['Dietro l’angolo, Gino ha incastrato un ragazzino con una pila di giornali. Gli sta svuotando le tasche.','«Le monete, moccioso. È la tassa sul marciapiede.» Il bambino tiene gli occhi bassi.'],[
  btn('«Lascialo stare, Gino.»',()=>{if(Math.random()<clamp(.35+S.st.astuzia*.05+S.rep.rispetto/200,.15,.8)){repAdd({rispetto:1});frAdd('gino',-.3);S.fl.strillone=1;return end('Parole',['Gino ti squadra, poi sputa a terra. «Hai fortuna che oggi mi annoio.» Lascia andare il ragazzino, che scappa con un cenno di ringraziamento.'])}A.paid++;S.p.money=Math.max(0,S.p.money-10);return end('Parole',['«Vuoi pagare tu per lui?» Ti spinge una mano in tasca. Perdi 10¢.'])}),
  btn('Affrontalo',()=>{const r=ginoFight(45);if(/vinta/.test(r.title)){S.fl.strillone=1;repAdd({fiducia:2})}return r}),
  btn('Cerca un agente',()=>{if(Math.random()<.55){A.st='umiliato';A.vend=day()+3;A.vn=0;repAdd({fiducia:1});S.fl.strillone=1;remember('gino','denuncia','');return end('Agente',['Un agente arriva di corsa. Gino se la dà a gambe, ma ti ha visto fare il nome. Presto vorrà parlarti.'])}return end('Agente',['Non c’è un agente in vista. Quando torni, Gino e il ragazzino sono spariti.'])}),
  btn('Fai finta di niente',()=>{repAdd({rispetto:-.5});return end('Passi oltre',['Senti il bambino che piange a bassa voce. Non ti volti.'])})])}
function evPadre(){const A=gA();return cvx('Gino e il padre',['Sotto un lampione Gino regge un uomo grosso, ubriaco, che farfuglia insulti.','«Mio padre. Se lo trova il vicinato sono guai. Mi aiuti a portarlo su?»'],[
  btn('Aiuta Gino a portarlo a casa',()=>{adv(40,false);S.p.energy=cl(S.p.energy-8);frAdd('gino',1.5);trustAdd('gino',1);A.ch.padre2=1;remember('gino','offerta','aiuto');return ex('Gino','Scale',['Quattro rampe, il padre che vomita sui gradini. In casa una donna in silenzio apre la porta.','Gino non dice nulla finché siete di nuovo in strada. «Non l’ha mai fatto nessuno.» Poi: «Se qualcuno domani me lo chiede, io non ti ho detto grazie.»'],[])}),
  btn('«Non è affar mio.»',()=>{frAdd('gino',-.6);return ex('Gino','Non è affar mio',['«Già.» Gino se lo carica sulle spalle da solo. Non ti guarda più.'],[])})])}
function evEsattori(){const A=gA();const win=()=>{A.ex=1;frAdd('gino',2);repAdd({rispetto:2});remember('gino','rissa_vinta','esattori');return ex('Gino','Gli esattori',['Due contro due, un cassonetto e una tavola di legno. Gli esattori scappano promettendo di tornare.','Gino si asciuga il sangue: «Mi hai salvato le mani. Ti devo qualcosa.»'],[])};
 return cvx('Gino e gli esattori',['In un vicolo due uomini in cappotto scuro spingono Gino contro il muro.','«Hai tempo fino a domani, ragazzo. Poi non scriverai più nemmeno il tuo nome.»'],[
  btn('Intervieni',()=>{const w=Math.random()<fightChance(48);gHurt(w?10:22,w?12:20);if(w)return win();const l=Math.min(S.p.money,20);S.p.money-=l;frAdd('gino',.5);return ex('Gino','Gli esattori',['Ti rovesciano a terra e ti lasciano il fianco in fiamme.'+(l?' Ti prendono anche '+fmt(l)+'.':''),'Gino si trascina via da solo. «Almeno ci hai provato.»'],[])}),
  btn('Paga tu il debito (60¢)',()=>{if(!spend(60))return ex('Gino','Esattori',['Non hai abbastanza. Gli esattori ridono.'],[]);A.loan=day();A.st='alleato';frAdd('gino',2);trustAdd('gino',2);remember('gino','prestito','60');return ex('Gino','Esattori',['Gli esattori contano i soldi e se ne vanno. Gino resta a guardarti. «Ti restituirò tutto.»'],[])}),
  btn('Scappa',()=>{frAdd('gino',-2);A.noFav=1;return ex('Gino','Scappa',['Corri via. Dietro di te senti un urlo. Ti volti, e lui è già a terra.'],[])})])}
function evSalvo(){const A=gA();return cvx('Gino ti ferma',['Gino ti aspetta con le mani in tasca, meno spavaldo del solito.','«Ho sentito che Salvo cerca gente. Se tu parli per me… sai cosa vuol dire.»'],[
  btn('Garantisci per lui',()=>{A.vouch=day();return ex('Gino','Garanzia',['«Non te ne pentirai.»','Ti stringe la mano. Hai messo il tuo nome nelle sue mani.'],[])}),
  btn('«Non posso, Gino.»',()=>{frAdd('gino',-.5);return ex('Gino','Rifiuto',['«Capisco. Ognuno si tiene i suoi guai.»'],[])})])}
function evSalvoEsito(){const A=gA(),ok=Math.random()<clamp(.55+(S.npc.gino.fr||0)*.05,.4,.85);
 if(ok){A.st='salvo';S.cred+=3;trustAdd('salvo',.8);remember('gino','missione_2','');return cvx('Gino e Salvo',['Gino ti viene incontro con un cappello nuovo. «Salvo mi ha preso. Per i piccoli lavori, per ora.»','«Hai garantito per me, e adesso lo sanno tutti: se ti serve qualcosa, io ci sono.»'])}
 A.st='rispetto';S.cred=Math.max(0,S.cred-3);trustAdd('salvo',-.8);remember('gino','missione_0','');return cvx('Gino e Salvo',['Gino ti cerca a testa bassa. «Ho fatto un casino. Salvo mi ha cacciato, e ha detto che sei tu quello che garantiva.»','Hai perso un po’ di credibilità nell’ambiente.'])}
(function(){const _tk=TK.gino;TK.gino=function(auto){const A=gA();if(A.st!=='salvo')return _tk(auto);const o=[];
 o.push(btn('Chiedere un lavoretto (fare da palo, 2 ore, 40¢)',()=>{startAct({label:'Fai da palo…',min:120,sec:8,fx:{energy:8,food:6},pay:40,k:'palo'});return null}));
 o.push(btn('Chiedere cosa si dice nell’ambiente',()=>gossip('gino',['Salvo vuole chi non parla. Tu sei quel tipo di uomo, per fortuna.','Brannigan ha già fatto il giro. Se hai da fare, fallo adesso.','C’è chi dice che i prezzi del porto cambieranno presto. Meglio non dire niente a nessuno.'])));
 o.push(btn('Offri una sigaretta (3¢)',()=>{if(!spend(3))return TK.gino();frAdd('gino',.4);return ex('Gino','Sigaretta',['«Passa.» Aspira a lungo. «Tu non hai mai chiesto niente in cambio. Non l’ho dimenticato.»'],[])}));
 return cvx('Gino, uomo di Salvo',['Gino si appoggia al muro con il cappello inclinato, sicuro di sé.',pk(['«Ehi, amico. Come stai?»','«Hai bisogno di qualcosa? Qui conosco tutti.»','«Salvo mi tiene d’occhio, ma il tuo nome è pulito.»'])],o)}})();

//#### MODULO: STANZE: banca, Circolo, case ####
NPCD.conti={n:'Signor Conti',r:'cassiere',tone:'sdegnoso',st:{coat:'#2a2a30',hair:'#4a4a4a',skin:'#dcb490',pants:'#1c1c20',hat:0,tie:'#6a1c1c',build:.95},sch:[[0,'casaB'],[8.7,'banca'],[15.2,'casaB']]};
TOPX.conti=[tp('banca','«Com’è lavorare in banca di questi tempi?»',['«Dalle otto di mattina vedo gente che si ricorda dei soldi solo quando mancano.» Sistema il bavero. «Le ultime settimane sono peggiorate.»']),tp('crisi','«Le banche sono davvero in pericolo?»',['«Una banca si regge sulla fiducia: se la gente corre agli sportelli, anche la più solida cade.» Abbassa la voce. «Io tengo i miei risparmi in contanti.»'],[],n=>(n.fr||0)>=1),tp('prestiti','«Come ottengo un prestito più grande?»',['«Con un buon nome, un deposito e una casa a garanzia. Chi non ha nulla, qui, non ottiene nulla.»'],[],n=>(n.fr||0)>=2)];
function roomCanvas(R){const c=document.createElement('canvas');c.width=R.w*2;c.height=R.h*2;const g=c.getContext('2d');g.scale(2,2);return[c,g]}
function plant(g,x,y){g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(x,y+9,8,3,0,0,6.3);g.fill();g.fillStyle='#6a3a22';g.fillRect(x-5,y,10,9);g.fillStyle='#2f6a3a';for(let i=0;i<7;i++){g.beginPath();g.ellipse(x+Math.cos(i)*5,y-5+Math.sin(i*2)*3,4,6,i,0,6.3);g.fill()}}
INTR.banca={name:'Banca di Ashport',w:380,h:290,door:[190,282],spawn:[190,258],keeper:'conti',kp:[190,44],solid:[[0,0,380,30],[24,54,332,22],[300,0,60,48],[6,150,30,16],[344,150,30,16]],slots:[],cust:[[110,130],[270,130],[90,200],[290,205],[190,220]],stations:[],menu:[],
 acts:()=>[{l:'Sportello: operazioni di banca',x:190,y:82,f:()=>{if(S.npc.conti.in!=='banca'){say('Lo sportello è chiuso.');return}openPanel(PLC.banca())}},{l:'Cassa continua: bacheca dei tassi',x:70,y:112,f:()=>say('Conto corrente allo 0,1% a settimana. Prestiti al 2% in 28 giorni, con garanzie.')},{l:'Cassaforte della banca',x:330,y:56,f:()=>say('Una porta d’acciaio da due tonnellate. Meglio non farsi venire idee.')}],
 paint:()=>{const R=INTR.banca,[c,g]=roomCanvas(R),rn=rngf(31);for(let y=0;y<R.h;y+=20)for(let x=0;x<R.w;x+=20){g.fillStyle=((x+y)/20)%2?'#d9d2bd':'#b8b09a';g.fillRect(x,y,20,20);g.fillStyle='rgba(0,0,0,'+rn()*.05+')';g.fillRect(x,y,20,20)}
  g.fillStyle='#3a2a1c';g.fillRect(0,0,R.w,30);for(let x=0;x<R.w;x+=22){g.fillStyle='rgba(255,255,255,.07)';g.fillRect(x+2,3,18,24);g.strokeStyle='#8a6a30';g.lineWidth=.8;g.strokeRect(x+2,3,18,24)}g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,30,R.w,3);
  g.fillStyle='#d2aa55';g.beginPath();g.arc(190,16,11,0,6.3);g.fill();g.fillStyle='#f0e8d0';g.beginPath();g.arc(190,16,9,0,6.3);g.fill();g.strokeStyle='#222';g.lineWidth=1;g.beginPath();g.moveTo(190,16);g.lineTo(190,9);g.moveTo(190,16);g.lineTo(195,18);g.stroke();
  g.fillStyle='rgba(0,0,0,.3)';g.fillRect(304,6,60,46);g.fillStyle='#5a5a58';g.beginPath();g.arc(330,26,22,0,6.3);g.fill();g.fillStyle='#8a8a86';g.beginPath();g.arc(330,26,18,0,6.3);g.fill();g.fillStyle='#d2aa55';g.beginPath();g.arc(330,26,6,0,6.3);g.fill();g.fillStyle='#2a2a28';for(let i=0;i<8;i++){g.fillRect(330+Math.cos(i*.78)*10-1,26+Math.sin(i*.78)*10-1,2,2)}
  g.fillStyle='rgba(0,0,0,.28)';g.fillRect(27,58,332,24);g.fillStyle='#e8e2d2';g.fillRect(24,54,332,22);g.fillStyle='#bdb59e';g.fillRect(24,70,332,6);g.strokeStyle='#d2aa55';g.lineWidth=1.4;for(let x=40;x<350;x+=14){g.beginPath();g.moveTo(x,36);g.lineTo(x,54);g.stroke()}g.beginPath();g.moveTo(24,38);g.lineTo(356,38);g.moveTo(24,52);g.lineTo(356,52);g.stroke();
  g.fillStyle='#2a2a2a';for(const x of[80,190,300]){g.fillRect(x-14,60,28,6);g.fillStyle='#d2aa55';g.fillRect(x-12,61,24,3);g.fillStyle='#2a2a2a'}
  g.fillStyle='#14281c';g.fillRect(40,98,60,26);g.strokeStyle='#8a6a30';g.lineWidth=1.4;g.strokeRect(40,98,60,26);g.fillStyle='rgba(255,255,255,.9)';g.font='bold 5px Georgia';g.textAlign='left';g.fillText('CONTI CORRENTI 0,1%',44,108);g.fillText('PRESTITI 2% · 28 GG',44,116);
  for(const q of[[8,150],[346,150]]){g.fillStyle='#5a3a22';g.fillRect(q[0],q[1],28,14);g.fillStyle='#7a4a2a';g.fillRect(q[0],q[1],28,4)}plant(g,40,240);plant(g,340,240);
  for(const q of[[100,150],[280,150]]){g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.ellipse(q[0],q[1]+4,26,9,0,0,6.3);g.fill();g.fillStyle='#6a1c1c';g.fillRect(q[0]-24,q[1]-6,48,16)}
  g.fillStyle='rgba(0,0,0,.15)';g.fillRect(R.door[0]-26,R.h-46,52,40);g.fillStyle='#2a1c14';g.fillRect(R.door[0]-20,R.h-6,40,6);return c}};
INTR.circolo={name:'Circolo Italiano',w:380,h:290,door:[190,282],spawn:[190,258],keeper:'assunta',kp:[75,52],solid:[[0,0,380,30],[18,56,114,22],[250,0,130,66],[60,148,48,26],[170,170,48,26],[280,148,48,26]],slots:[],cust:[[60,210],[130,120],[230,110],[320,220],[190,130]],stations:[],menu:[],
 acts:()=>{const sat=wdi()===5&&hour()>=20&&hour()<24,sun=wdi()===6&&hour()>=15&&hour()<19,opt=rx=>{const c=PLC.circolo();const o=(c.opts||[]).find(o=>rx.test(o.l));return o?o.f():null};
  return[{l:'Segreteria: iscrizione, cassa di mutuo soccorso',x:75,y:86,f:()=>openPanel(PLC.circolo())},{l:sat?'Pista da ballo: serata danzante':'Pista da ballo (il sabato sera si balla)',x:190,y:118,f:()=>sat&&S.fl.socio?openPanel(circBallo()):say(S.fl.socio?'Qui si balla il sabato sera dalle 20.':'Prima iscriviti al Circolo.')},{l:sun?'Tavolo della tombola':'Tavolo (la domenica pomeriggio si gioca a tombola)',x:194,y:206,f:()=>{if(!S.fl.socio){say('Prima iscriviti al Circolo.');return}const r=opt(/Tombola/);if(r)openPanel(r);else say('La tombola si gioca la domenica dalle 15 alle 19.')}},{l:'Lavagna dei corsi: inglese',x:310,y:112,f:()=>{if(!S.fl.socio){say('Corsi riservati ai soci.');return}const r=opt(/inglese/);if(r)openPanel(r)}},{l:'Registro dei lavori del Circolo',x:340,y:240,f:()=>{if(!S.fl.socio){say('Solo per i soci.');return}const r=opt(/registri/);if(r)openPanel(r);}}]},
 paint:()=>{const R=INTR.circolo,[c,g]=roomCanvas(R),rn=rngf(41);g.fillStyle='#9a7a4a';g.fillRect(0,0,R.w,R.h);for(let y=0;y<R.h;y+=12){for(let x=((y/12)%2)*20;x<R.w;x+=40){const v=rn()*16-8;g.fillStyle=v>0?'rgba(255,240,200,'+v/90+')':'rgba(0,0,0,'+(-v/90)+')';g.fillRect(x,y,39,11.5)}g.fillStyle='rgba(0,0,0,.2)';g.fillRect(0,y,R.w,.7)}
  g.fillStyle='#5a4632';g.fillRect(0,0,R.w,30);for(let x=0;x<R.w;x+=16){g.fillStyle='rgba(0,0,0,.14)';g.fillRect(x,0,1,30)}g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,30,R.w,3);
  for(let x=10;x<250;x+=10){const col=['#2f6a3a','#f0ece0','#a8362a'][(x/10)%3];g.fillStyle=col;g.beginPath();g.moveTo(x,4);g.lineTo(x+8,4);g.lineTo(x+4,13);g.closePath();g.fill()}
  g.fillStyle='rgba(0,0,0,.3)';g.fillRect(150,38,30,26);g.fillStyle='#8a6a30';g.fillRect(148,34,30,26);g.fillStyle='#3a2a20';g.fillRect(151,37,24,20);g.fillStyle='#d8c8a0';g.beginPath();g.arc(163,45,5,0,6.3);g.fill();g.fillRect(158,49,10,8);
  g.fillStyle='rgba(0,0,0,.3)';g.fillRect(252,3,130,66);g.fillStyle='#6a3a22';g.fillRect(250,0,130,66);g.fillStyle='#8a1c24';g.fillRect(250,0,22,62);g.fillRect(358,0,22,62);g.fillStyle='rgba(255,255,255,.08)';for(let x=252;x<272;x+=4)g.fillRect(x,0,1,62);g.fillStyle='#4a2a18';g.fillRect(250,60,130,6);g.fillStyle='#d8c070';g.fillRect(300,28,28,8);g.fillStyle='#2a1c14';g.fillRect(308,22,12,6);
  g.fillStyle='rgba(0,0,0,.28)';g.fillRect(21,60,114,24);g.fillStyle='#5a3a22';g.fillRect(18,56,114,22);g.fillStyle='#7a4a2a';g.fillRect(18,56,114,5);g.fillStyle='#e8e0cc';g.fillRect(26,60,16,8);g.fillStyle='#2a2a2a';g.fillRect(98,60,6,8);
  g.fillStyle='#14281c';g.fillRect(40,90,70,22);g.strokeStyle='#8a6a30';g.lineWidth=1.3;g.strokeRect(40,90,70,22);g.fillStyle='rgba(255,255,255,.88)';g.font='bold 5px Georgia';g.textAlign='left';g.fillText('RISERVATO AI SOCI',44,100);g.fillText('MINESTRA 12–14',44,108);
  for(const q of[[84,161],[194,183],[304,161]]){g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(q[0]+4,q[1]+6,28,12,0,0,6.3);g.fill();g.fillStyle='#f0ece0';g.fillRect(q[0]-22,q[1]-12,44,26);for(let i=0;i<4;i++)for(let j=0;j<3;j++){g.fillStyle=(i+j)%2?'#a8362a':'#f0ece0';g.fillRect(q[0]-22+i*11,q[1]-12+j*8.6,11,8.6)}g.strokeStyle='rgba(0,0,0,.25)';g.strokeRect(q[0]-22,q[1]-12,44,26);for(const o of[[-28,0],[28,0],[0,-18],[0,18]]){g.fillStyle='#5a3a22';g.fillRect(q[0]+o[0]-4,q[1]+o[1]-4,8,8)}}
  g.fillStyle='#14281c';g.fillRect(290,98,50,26);g.strokeStyle='#8a6a30';g.lineWidth=1.3;g.strokeRect(290,98,50,26);g.fillStyle='rgba(255,255,255,.88)';g.fillText('ENGLISH',296,108);g.fillText('Good morning',296,116);
  g.fillStyle='rgba(255,200,80,.07)';g.beginPath();g.ellipse(190,130,70,28,0,0,6.3);g.fill();plant(g,24,240);plant(g,350,236);
  g.fillStyle='rgba(0,0,0,.15)';g.fillRect(R.door[0]-26,R.h-46,52,40);return c}};
function mkHouse(k,w,h,deco){const R={name:'Casa tua',w,h,door:[w/2,h-8],spawn:[w/2,h-32],keeper:'-',kp:[-50,-50],solid:[[0,0,w,26],[14,28,66,44],[w-58,26,46,36],[w/2-24,90,48,26]],slots:[],cust:[[w/2,h-60]],stations:[],menu:[],
 acts:()=>[{l:'Letto: dormire fino al mattino',x:48,y:80,f:()=>openPanel(homePanel())},{l:'Armadio: cambiarsi',x:w-36,y:68,f:()=>openPanel(wardrobePanel(S.fl.hm.b))},{l:'Tavolo di casa',x:w/2,y:124,f:()=>openPanel(homePanel())}].concat(deco?[{l:'Cucina: mangiare qualcosa (5¢)',x:w-100,y:70,f:()=>{if(!spend(5))return;S.p.food=cl(S.p.food+30);adv(20,false);say('Cucini qualcosa di semplice.')}}]:[])};
 R.paint=()=>{const[c,g]=roomCanvas(R),rn=rngf(w*7+h);g.fillStyle='#8a6a42';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=11){for(let x=((y/11)%2)*18;x<w;x+=36){const v=rn()*14-7;g.fillStyle=v>0?'rgba(255,240,200,'+v/90+')':'rgba(0,0,0,'+(-v/90)+')';g.fillRect(x,y,35,10.5)}g.fillStyle='rgba(0,0,0,.2)';g.fillRect(0,y,w,.7)}
  g.fillStyle='#d8cfb4';g.fillRect(0,0,w,26);for(let x=0;x<w;x+=10){g.fillStyle='rgba(0,0,0,.05)';g.fillRect(x,0,5,26)}g.fillStyle='rgba(0,0,0,.3)';g.fillRect(0,26,w,3);g.fillStyle='#5a4632';g.fillRect(0,22,w,4);
  g.fillStyle='#cfe0e8';g.fillRect(w/2-14,4,28,16);g.strokeStyle='#5a4632';g.lineWidth=1.4;g.strokeRect(w/2-14,4,28,16);g.beginPath();g.moveTo(w/2,4);g.lineTo(w/2,20);g.moveTo(w/2-14,12);g.lineTo(w/2+14,12);g.stroke();
  g.fillStyle='rgba(0,0,0,.28)';g.fillRect(17,31,66,46);g.fillStyle='#5a3a22';g.fillRect(14,28,66,44);g.fillStyle='#e8e0cc';g.fillRect(18,40,58,28);g.fillStyle='#8a2a24';g.fillRect(18,40,58,10);g.fillStyle='#f0e8d0';g.fillRect(20,32,18,9);
  g.fillStyle='rgba(0,0,0,.28)';g.fillRect(w-55,29,46,36);g.fillStyle='#6a4a2a';g.fillRect(w-58,26,46,36);g.fillStyle='#4a3220';g.fillRect(w-56,28,21,32);g.fillRect(w-33,28,21,32);g.fillStyle='#d2aa55';g.fillRect(w-37,44,2,5);g.fillRect(w-34,44,2,5);
  g.fillStyle='rgba(0,0,0,.24)';g.beginPath();g.ellipse(w/2,106,34,12,0,0,6.3);g.fill();g.fillStyle='#7a4a2a';g.fillRect(w/2-24,90,48,26);g.fillStyle='#d8c8a0';g.fillRect(w/2-20,94,40,18);for(const o of[-30,30]){g.fillStyle='#5a3a22';g.fillRect(w/2+o-4,98,8,8)}
  g.fillStyle='#8a2a24';const ry=Math.max(h-92,126);g.fillRect(w/2-44,ry,88,40);g.strokeStyle='#d8c070';g.lineWidth=1.4;g.strokeRect(w/2-40,ry+4,80,32);
  if(deco){g.fillStyle='#d8d4c8';g.fillRect(w-110,26,44,40);g.fillStyle='#3a3a38';g.fillRect(w-106,32,36,20);g.fillStyle='#d2aa55';g.fillRect(w-100,56,6,6);g.fillRect(w-88,56,6,6)}
  plant(g,w-24,h-44);g.fillStyle='rgba(255,236,180,.07)';g.beginPath();g.moveTo(w/2-14,26);g.lineTo(w/2+14,26);g.lineTo(w/2+70,h*.7);g.lineTo(w/2-40,h*.7);g.closePath();g.fill();
  g.fillStyle='rgba(0,0,0,.15)';g.fillRect(R.door[0]-26,h-34,52,28);return c};return R}
INTR.casa_stanza=mkHouse('stanza',240,190,0);INTR.casa_appartamento=mkHouse('appartamento',300,230,1);INTR.casa_villino=mkHouse('villino',360,270,1);
(function(){const _hb=homeBind;homeBind=function(){_hb();const h=S.fl.hm;for(const H of HOUSES){if(h&&h.b===H.b)INTR[H.b]=INTR['casa_'+H.k];else if(INTR[H.b]&&INTR[H.b].name==='Casa tua'){if(INT&&INT.id===H.b)exitInterior();delete INTR[H.b];delete ROOMC[H.b]}}}})();

//#### MODULO: SALVATAGGIO SICURO: avvisi, esporta, importa ####
let SAVE_ERR=0,SAVE_T=0;
Save.write=function(s){if(!s)return;try{s.saved=Date.now();localStorage.setItem(CFG.key,JSON.stringify(s));SAVE_ERR=0;SAVE_T=s.saved}catch(e){SAVE_ERR=1}};
function storageState(){try{localStorage.setItem('ll.t','1');const v=localStorage.getItem('ll.t')==='1';localStorage.removeItem('ll.t');return v}catch(e){return false}}
function saveStatus(){const ok=storageState()&&!SAVE_ERR,t=SAVE_T?new Date(SAVE_T).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}):'—';return ok?'Salvataggio automatico attivo · ultimo: '+t:'ATTENZIONE: questo browser non conserva i salvataggi. Usa «Esporta partita» e incolla il codice in Note.'}
function encodeSave(){return'LL1:'+btoa(unescape(encodeURIComponent(JSON.stringify(S))))}
function decodeSave(txt){const t=String(txt||'').replace(/\s+/g,'');if(t.indexOf('LL1:')!==0)throw new Error('Codice non valido: deve iniziare con LL1:');let s=JSON.parse(decodeURIComponent(escape(atob(t.slice(4)))));if(!s||typeof s.v!=='number'||!s.p||!s.npc)throw new Error('Il codice non contiene una partita valida.');while(s.v<CFG.ver){const m=Save.migs[s.v];if(!m)throw new Error('Partita di una versione troppo vecchia.');s=m(s)}return s}
function saveBox(mode){let b=document.getElementById('sbox');if(b)b.remove();b=document.createElement('div');b.id='sbox';const exp=mode==='exp',code=exp?encodeSave():'';
 b.innerHTML='<div class="sbi"><h3>'+(exp?'Esporta partita':'Importa partita')+'</h3><p>'+(exp?'Premi «Copia» e incolla il codice in Note (o dove vuoi). Per ripartire, usa «Importa partita» e incolla il codice.':'Incolla qui il codice che avevi esportato, poi premi «Carica».')+'</p><textarea id="sbt" spellcheck="false" autocapitalize="off" autocorrect="off"'+(exp?' readonly':'')+'></textarea><div id="sbm"></div><div class="sbb">'+(exp?'<button id="sbc">Copia</button>':'<button id="sbl">Carica</button>')+'<button id="sbx">Chiudi</button></div></div>';
 document.body.appendChild(b);const ta=document.getElementById('sbt'),msg=document.getElementById('sbm');ta.value=code;document.getElementById('sbx').onclick=()=>b.remove();
 if(exp)document.getElementById('sbc').onclick=()=>{ta.focus();ta.select();ta.setSelectionRange(0,code.length);let ok=false;try{ok=document.execCommand('copy')}catch(e){}if(!ok&&navigator.clipboard)navigator.clipboard.writeText(code).then(()=>{msg.textContent='Copiato.'},()=>{msg.textContent='Selezionato: tieni premuto e scegli Copia.'});msg.textContent=ok?'Copiato ('+Math.round(code.length/1024)+' KB).':'Selezionato: se serve, tieni premuto e scegli Copia.'};
 else document.getElementById('sbl').onclick=()=>{try{const s=decodeSave(ta.value);if(!confirm('Caricare questa partita al posto di quella attuale?'))return;Save.write(s);started=false;S=null;msg.textContent='Partita caricata.';setTimeout(()=>location.reload(),400)}catch(e){msg.textContent='Errore: '+e.message}}}
(function(){const m=document.getElementById('mSave');if(!m||!m.parentNode)return;const mk=(id,t,f)=>{const x=document.createElement('button');x.id=id;x.textContent=t;x.onclick=()=>{document.getElementById('menu').style.display='none';f()};m.parentNode.insertBefore(x,document.getElementById('mNew'))};mk('mExp','Esporta partita (backup)',()=>saveBox('exp'));mk('mImp','Importa partita',()=>saveBox('imp'));
 const st=document.createElement('div');st.id='mSt';m.parentNode.insertBefore(st,m);const bm=document.getElementById('bMe');if(bm){const o=bm.onclick;bm.onclick=function(){st.textContent=saveStatus();st.style.color=(storageState()&&!SAVE_ERR)?'#9ab08a':'#e0a080';return o&&o.apply(this,arguments)}}
 setInterval(()=>{if(SAVE_ERR&&typeof say==='function')say('Attenzione: la partita non si sta salvando. Menu → Esporta partita.')},45000)})();

//#### MODULO: CASA: segnalazione e correzioni ####
function homeInfo(){const h=S.fl.hm;if(!h)return'Non hai ancora una casa. L’agenzia immobiliare ha stanze e appartamenti.';const H=HOUSES.find(x=>x.k===h.k);return H.n+(h.own?' (tua)':' · affitto '+fmt(H.rent)+'/sett., scadenza giorno '+h.due)+'. È segnata in verde sulla mappa.'}

//#### MODULO: BANCA 2: operazioni dal cassiere, istruzioni chiare ####
function bankIntro(){const B=bk();return 'Conto: '+fmt(B.bal)+' · Contanti: '+fmt(S.p.money)+(B.loan?' · Debito: '+fmt(B.loan)+' (scade il giorno '+B.due+')':'')+'\n\nCome funziona: depositi i tuoi soldi e al tuo conto maturano piccoli interessi. Se sei vestito bene e hai depositato qualcosa, la banca ti presta fino a 4 volte il tuo conto.'}
TK.conti=function(){if(!bOpen()||S.npc.conti.in!=='banca')return cvx('Signor Conti',['«Lo sportello è chiuso.»'],[]);const B=bk(),o=[btn('Depositare denaro',()=>bankAmt(1),S.p.money<1),btn('Prelevare denaro',()=>bankAmt(0),B.bal<=0),btn(B.loan?'Estinguere il prestito ('+fmt(B.loan)+')':'Chiedere un prestito',()=>B.loan?bankPay():bankLoan())];
 return cvx('Signor Conti, cassiere',['Il cassiere ti guarda attraverso la grata dorata.','«Mi dica, signore.»',bankIntro()],o)};
function bankLoan(){const B=bk(),max=Math.min(3000,Math.round(B.bal*4)),ok=aspetto()>=30,why=!ok?'Il cassiere ti squadra: «Mi dispiace, la banca non presta a chi si presenta in questo stato.» (serve un aspetto di almeno 30; ora è '+Math.round(aspetto())+')':max<100?'«Senza un deposito non posso concederle nulla. Prima apra un conto.»':'Con il tuo conto di '+fmt(B.bal)+' puoi chiedere fino a '+fmt(max)+'.';
 const o=[100,300,1000,3000].map(a=>btn('Prestito di '+fmt(a)+' → restituisci '+fmt(Math.round(a*1.02))+' in 28 giorni',()=>{if(!ok||a>max)return ex('Cassiere','Prestito',['«Mi dispiace: non posso.»'],[btn('Indietro',()=>bankLoan())]);B.loan=Math.round(a*1.02);B.due=day()+28;S.p.money+=a;return ex('Cassiere','Prestito',['Firmi un modulo. «La banca si fida di lei. Non la deluda.»','Ricevi '+fmt(a)+'. Dovrai restituire '+fmt(B.loan)+' entro il giorno '+B.due+'.'],[])},a>max||!ok));o.push(btn('Indietro',()=>S.npc.conti.in==='banca'&&INT&&INT.id==='banca'?TK.conti():PLC.banca()));return{pid:'banca',art:'pegni',title:'Prestiti',text:why,opts:o}}
(function(){const I=INTR.banca;I.acts=()=>[{l:'Sportello sinistro: operazioni di banca',x:100,y:82,f:()=>openPanel(TK.conti())},{l:'Sportello destro: operazioni di banca',x:280,y:82,f:()=>openPanel(TK.conti())},{l:'Cassa continua: bacheca dei tassi',x:70,y:112,f:()=>say('Conto corrente allo 0,1% a settimana. Prestiti al 2% in 28 giorni, con garanzie.')},{l:'Cassaforte della banca',x:330,y:56,f:()=>say('Una porta d’acciaio da due tonnellate. Meglio non farsi venire idee.')}]})();

//#### MODULO: GIORNALE: redazione, bacheca, edicola, notizie e rapporto con Moretti ####
const know=()=>S.fl.know=S.fl.know||{};
const LOCS=['via del Molo','Piazza Vecchia','via dei Cantieri','il Vicolo dei Fabbri','Largo della Stazione'];
const LEADS=[[0,'biliardi','Sala Biliardi: partite e buona compagnia dalle 15. Si cercano giovani svegli.'],[3,'palestra','Cercasi giovane robusto e discreto per commissioni. Palestra Boxing Club: chiedere di Tony.'],[5,'nino','Uomo di fiducia cercasi per lavori serali. Bar da Nino, dopo le 21. Niente chiacchiere.'],[7,'pegni','Compro orologi, anelli e ricordi di famiglia. Nessuna domanda. Banco Bianchi.'],[11,'cantina','Tè d’importazione per intenditori. Chiedere al bar, a voce bassa.'],[14,'pellegrino','Avvocato Pellegrino: pratiche di immigrazione, documenti e assistenza legale, discrezione assoluta. Riceve al Circolo Italiano nel pomeriggio.']];
function paperPages(d){const r=srnd(d*977+5),pk2=a=>a[Math.floor(r()*a.length)],past=HIST.filter(h=>h[0]<=d).slice(-2).reverse(),P={};
 const cron=[()=>'Furto di una vettura in '+pk2(LOCS)+': la polizia cerca un giovane con la coppola.',()=>'Rissa davanti al '+pk2(['Circolo Italiano','Sala Biliardi','Bar da Nino'])+': due feriti, nessun arresto.',()=>'Scoperto un alambicco clandestino in una cantina del porto: sequestrati dodici barili.',()=>'Rapina a un commerciante in '+pk2(LOCS)+': il bottino è di pochi dollari, i ladri in fuga.',()=>'Un borseggiatore sorpreso alla stazione: l’agente Doyle lo ha inseguito per tre isolati.',()=>'Incendio in un magazzino del porto: si sospetta il dolo.',()=>'Fermati due uomini con un camion di casse sospette: «Merce di famiglia», dicono.',()=>'Il banco pegni è stato visitato dai ladri nella notte: nulla di prezioso, dice il titolare.'];
 const picked=new Set();while(picked.size<3)picked.add(Math.floor(r()*cron.length));P.cronaca=[...picked].map(i=>cron[i]());S.news.filter(n=>d-n.d<=3).slice(-3).forEach(n=>P.cronaca.push('In città si parla di questo: '+n.text));
 const loc=['Il Sindaco promette lavori al porto: «Il lavoro tornerà».','La Prefettura annuncia più agenti nei quartieri del porto.','Sciopero alla fabbrica di scarpe: trattative a oltranza.','Raccolta di fondi al Circolo Italiano per i nuovi arrivati.','Sbarcati altri 400 emigranti: alloggi al limite.'];P.prima=past.map(h=>h[1]).concat([pk2(loc)]);
 const un=(3.2+d*.005).toFixed(1);P.economia=['Disoccupati: oltre '+un+' milioni nel Paese, secondo i dati più recenti.','La Borsa chiude '+pk2(['in lieve ribasso','in forte ribasso','stabile','in lieve rialzo'])+'.','Il pane costa '+(7+(d%9>6?1:0))+'¢ la pagnotta; il carbone resta caro.'];
 const sh=LEADS.filter((l,i)=>d>=l[0]&&(d+i)%3!==0);P.leads=sh;P.annunci=['Affittasi stanza ammobiliata, 30¢ alla settimana, via dei Cantieri 4.','Vendesi bicicletta in buono stato. Trattare con il fabbro.','Vedovo onesto, 45 anni, cerca compagna per matrimonio serio.'].slice(0,1+Math.floor(r()*3)).concat(sh.map(l=>l[2]));
 P.spettacoli=['Cinema Rex: film parlato, ogni sera alle 20 (10¢).','Al Circolo Italiano serata danzante il sabato alle 20.','Teatro Apollo: operetta, posti da 25¢.'].slice(0,2+Math.floor(r()*2));
 const nm=['Giuseppe Ferrante','Maria Lombardi','Pasquale Conte','Angela De Luca','Rocco Esposito','Concetta Greco'];P.necro=[pk2(nm)+' si è spento serenamente a '+(60+Math.floor(r()*30))+' anni: lo piangono i figli e la comunità.'];return P}
function readPaper(d,sec){const P=paperPages(d),S2={prima:['Prima pagina',P.prima],cronaca:['Cronaca nera e di città',P.cronaca],economia:['Economia',P.economia],annunci:['Piccoli annunci',P.annunci],spettacoli:['Spettacoli',P.spettacoli],necro:['Necrologi',P.necro]},s=S2[sec];S.fl.read=S.fl.read||{};const k=d+sec;if(!S.fl.read[k]){S.fl.read[k]=1;adv(8,false);if(sec==='annunci')for(const l of P.leads)if(!know()[l[1]]){know()[l[1]]=day();note('Hai preso nota di un indirizzo che potrebbe interessarti.')}}
 return cvx('La Voce di Ashport · '+s[0],s[1].map(t=>'• '+t),[btn('Altre sezioni',()=>paperMenu(d))])}
function paperMenu(d){const e=d===day(),o=[['Prima pagina','prima'],['Cronaca nera e di città','cronaca'],['Economia','economia'],['Piccoli annunci','annunci'],['Spettacoli','spettacoli'],['Necrologi','necro']].map(a=>btn(a[0],()=>readPaper(d,a[1])));return cvx('La Voce di Ashport',[(e?'Edizione di oggi, ':'Numero arretrato, ')+new Date(1930,2,14+d).toLocaleDateString('it-IT',{day:'numeric',month:'long'})+'.'],o)}
function buyPaper(){if(S.fl.paperD===day())return paperMenu(day());if(!spend(2))return null;S.fl.paperD=day();const n=S.npc.moretti;if((n.fr||0)<2)frAdd('moretti',.12);return paperMenu(day())}
function jobBoard(){const o=jobOffers(),o2=o.filter(m=>!m.done).map(m=>offerBtn(m,true,()=>jobBoard()));return cvx('Bacheca degli annunci',['Una bacheca di sughero: foglietti, cartoline e offerte di lavoro appuntate con le puntine.',o2.length?'Offerte di oggi:':'Per oggi non c’è altro: le offerte migliori sono già state prese.'],o2)}
function adMenu(){const n=S.npc.moretti,f=n.fr||0,o=[],L=['Moretti sfoglia un registro. «Dimmi che inserzione vuoi, e quanto vuoi spendere.»'];
 o.push(btn('«Cerco lavoro» (5¢)',()=>{if(S.fl.adJ&&day()-S.fl.adJ<3)return ex('Moretti','Inserzione',['«Ne hai già messa una: aspetta che qualcuno risponda.»'],[]);if(!spend(5))return adMenu();S.fl.adJ=day();S.fl.adR=day()+1;return ex('Moretti','Inserzione',['Prende il testo e lo infila nella cassetta della tipografia. «Esce domani. Se risponde qualcuno, te lo dico io.»'],[])}));
 if(S.rank>=2)o.push(btn('Messaggio in codice per «gente giusta» (20¢)',()=>{if(S.fl.adC&&day()-S.fl.adC<5)return ex('Moretti','Messaggio',['«Non esageriamo: uno ogni cinque giorni.»'],[]);if(!spend(20))return adMenu();S.fl.adC=day();S.cred+=1;S.heat=clamp(S.heat+2,0,100);return ex('Moretti','Messaggio',['Moretti non fa domande. «Una riga in fondo, tra gli affittasi. Chi deve leggere, leggerà.»'],[])}));
 if(f>=3&&(n.trust||0)>=2)o.push(btn('Far ritirare una notizia su di me (40¢)',()=>{if(S.heat<10)return ex('Moretti','Smentita',['«Non c’è niente da ritirare, ragazzo. Sei pulito.»'],[]);if(!spend(40))return adMenu();S.heat=Math.max(0,S.heat-10);trustAdd('moretti',-.2);return ex('Moretti','Smentita',['«Una riga in meno. Ma a me i favori costano, ricordalo.»'],[])}));
 if(S.rank>=3)o.push(btn('Un articolo che parli bene di te (100¢)',()=>{if(S.fl.adA&&day()-S.fl.adA<14)return ex('Moretti','Articolo',['«Una volta ogni due settimane: la gente si stufa.»'],[]);if(!spend(100))return adMenu();S.fl.adA=day();repAdd({rispetto:2,notorieta:3});return ex('Moretti','Articolo',['«Sarà un pezzo sull’imprenditore dal nome nuovo. I lettori ci crederanno.»'],[])}));
 if(S.rank>=3)o.push(btn('Inserzione commerciale per la tua attività (30¢)',()=>{if(!spend(30))return adMenu();repAdd({notorieta:1});return ex('Moretti','Inserzione',['Un riquadro con il tuo nome nella pagina degli affari: «Questi fanno girare i soldi.»'],[])}));
 o.push(btn('Indietro',()=>TK.moretti()));return cvx('Inserzioni',L,o)}
TK.moretti=function(){const n=S.npc.moretti,f=n.fr||0,o=[];const L=['Moretti alza lo sguardo dal bancone.',f<1?'«Il giornale? Due centesimi, quello di oggi.»':f<3?pk(['«Allora? Notizie fresche, oggi.»','«Se non compri non leggi, e se non leggi non sai.»']):pk(['«Ah, sei tu. Ho qualcosa che ti può interessare.»','«Vieni, siediti. Sentiamo cosa si dice.»'])];
 if(S.fl.adR&&day()>=S.fl.adR&&!S.fl.adD){S.fl.adD=1;L.push('«Ah, quasi dimenticavo: qualcuno ha risposto al tuo annuncio.»');o.push(btn('Incontrare chi ha risposto (2 ore, 30¢)',()=>{startAct({label:'Aiuti un commerciante che aveva risposto all’annuncio…',min:120,sec:6,fx:{energy:12,food:6},pay:30,k:'annuncio'});return null}))}
 o.push(btn(S.fl.paperD===day()?'Rileggere il giornale di oggi':'Comprare il giornale di oggi (2¢)',()=>buyPaper()));
 if(f>=1)o.push(btn('Chiedere un numero arretrato (1¢)',()=>{const dd=[1,3,7].map(k=>day()-k).filter(x=>x>=0);return cvx('Numeri arretrati',['Moretti indica una pila di giornali vecchi.'],dd.map(x=>btn('Edizione del '+new Date(1930,2,14+x).toLocaleDateString('it-IT',{day:'numeric',month:'long'}),()=>{if(!spend(1))return null;return paperMenu(x)})).concat([btn('Indietro',()=>TK.moretti())]))}));
 if(f>=1.5)o.push(btn('Chiedere cosa si dice in redazione',()=>gossip('moretti',[S.heat>25?'In redazione c’è chi chiede di certi movimenti notturni. Se fossi in te, starei attento.':'I cronisti dicono che la polizia è più nervosa del solito.','Il cronista di nera, Pettini, passa le notti al commissariato: conosce ogni agente per nome.','Quelli che comprano più giornali sono i più furbi, o i più spaventati.']))); 
 if(f>=1)o.push(btn('Pubblicare un’inserzione',()=>adMenu()));
 return cvx('Moretti, giornalaio',L,o)};
TOPX.moretti=[tp('mestiere','«Come si fa un giornale?»',['«Si scrive di sera, si compone di notte, si stampa all’alba. Poi si distribuisce e si spera che la gente legga.»']),tp('origini','«Da dove viene, signor Moretti?»',['«Genova, ragazzo. Qui sono arrivato nel ’02 con un baule e il mestiere di compositore. Ho imparato l’inglese leggendo le bozze.»'],[],n=>(n.fr||0)>=.5),tp('padrone','«Chi comanda, qui?»',['«Il giornale è di un signore che pranza con il Prefetto. Si scrive quel che si può, si tace quel che si deve.»'],[],n=>(n.fr||0)>=2),tp('figlio','«Ha famiglia, Moretti?»',['«Un figlio, morto in guerra, nell’esercito americano. Per questo non mi fanno paura i politici: ho già pagato.»'],[],n=>(n.fr||0)>=3)];
INTR.giornale={name:'La Voce di Ashport',w:380,h:290,door:[190,282],spawn:[190,258],keeper:'moretti',kp:[303,44],solid:[[0,0,380,30],[18,34,96,48],[236,52,134,24],[14,128,64,86],[312,140,60,70],[150,150,72,34]],slots:[],cust:[[120,230],[260,230],[200,120],[90,244]],stations:[],menu:[],
 acts:()=>[{l:'Bacheca degli annunci di lavoro',x:185,y:40,f:()=>openPanel(jobBoard())},{l:'Edicola: comprare il giornale (2¢)',x:96,y:172,f:()=>{if(S.npc.moretti.in!=='giornale'){say('Non c’è nessuno al banco.');return}openPanel(buyPaper())}},{l:'Rotativa: la macchina da stampa',x:66,y:94,f:()=>say('La rotativa ruota piano: di notte stampa tutto il giornale del giorno dopo.')},{l:'Archivio dei numeri arretrati',x:296,y:176,f:()=>S.npc.moretti.in!=='giornale'?say('Non c’è nessuno al banco.'):((S.npc.moretti.fr||0)>=1?openPanel(TK.moretti()):say('«Gli arretrati sono per chi conosco», dice Moretti dal banco.'))},{l:'Scrivania del redattore',x:186,y:198,f:()=>say('Carte, bozze e una macchina da scrivere. Qui si decide cosa finisce in prima pagina.')}],
 paint:()=>{const R=INTR.giornale,[c,g]=roomCanvas(R),rn=rngf(53);g.fillStyle='#8a6a42';g.fillRect(0,0,R.w,R.h);for(let y=0;y<R.h;y+=12){for(let x=((y/12)%2)*20;x<R.w;x+=40){const v=rn()*14-7;g.fillStyle=v>0?'rgba(255,240,200,'+v/90+')':'rgba(0,0,0,'+(-v/90)+')';g.fillRect(x,y,39,11.5)}g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,y,R.w,.7)}
  g.fillStyle='#d8cfb4';g.fillRect(0,0,R.w,30);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(0,30,R.w,3);g.fillStyle='#5a4632';g.fillRect(0,26,R.w,4);
  g.fillStyle='rgba(0,0,0,.3)';g.fillRect(132,6,112,24);g.fillStyle='#b8894a';g.fillRect(130,3,112,24);g.strokeStyle='#5a3a1a';g.lineWidth=2;g.strokeRect(130,3,112,24);for(let i=0;i<9;i++){g.fillStyle=['#f0e8d0','#e8d8a0','#d0e0d0','#f0d0c0'][i%4];g.fillRect(135+i*12,7+(i%2)*9,9,10);g.fillStyle='#a8362a';g.beginPath();g.arc(139.5+i*12,8+(i%2)*9,1.2,0,6.3);g.fill()}
  g.fillStyle='#14281c';g.fillRect(252,4,116,22);g.strokeStyle='#8a6a30';g.lineWidth=1.5;g.strokeRect(252,4,116,22);g.fillStyle='#d2aa55';g.font='bold 8px Georgia';g.textAlign='center';g.fillText('LA VOCE DI ASHPORT',310,18);g.textAlign='left';
  g.fillStyle='rgba(0,0,0,.35)';g.fillRect(21,38,96,48);g.fillStyle='#2a2a2c';g.fillRect(18,34,96,48);g.fillStyle='#4a4a4c';g.fillRect(22,38,88,12);for(const x of[32,54,76,98]){g.fillStyle='#8a8a86';g.beginPath();g.arc(x,60,8,0,6.3);g.fill();g.fillStyle='#3a3a38';g.beginPath();g.arc(x,60,3,0,6.3);g.fill()}g.fillStyle='#f0ece0';g.fillRect(24,70,32,10);g.fillRect(60,72,30,8);
  g.fillStyle='rgba(0,0,0,.3)';g.fillRect(239,55,134,24);g.fillStyle='#5a3a22';g.fillRect(236,52,134,24);g.fillStyle='#7a4a2a';g.fillRect(236,52,134,5);g.fillStyle='#e8e0cc';g.fillRect(246,58,26,10);g.fillStyle='#2a1c14';g.fillRect(288,58,6,10);g.fillStyle='#d2aa55';g.beginPath();g.arc(340,64,4,0,6.3);g.fill();
  g.fillStyle='rgba(0,0,0,.28)';g.fillRect(17,131,64,86);for(let k=0;k<5;k++){g.fillStyle='#5a3a22';g.fillRect(14,128+k*17,64,3);for(let j=0;j<4;j++){g.fillStyle=['#e8e0cc','#d8d0b4','#f0e8d0','#c8c0a4'][(j+k)%4];g.fillRect(17+j*15,114+k*17+6,13,11)}}g.fillStyle='#5a3a22';g.fillRect(14,128,3,86);g.fillRect(75,128,3,86);
  g.fillStyle='rgba(0,0,0,.28)';g.fillRect(315,143,60,70);g.fillStyle='#4a3220';g.fillRect(312,140,60,70);for(let k=0;k<4;k++){g.fillStyle='#2a1c14';g.fillRect(312,140+k*17,60,2);for(let j=0;j<6;j++){g.fillStyle=['#e8e0cc','#d8d0b4','#c8c0a4'][(j+k)%3];g.fillRect(315+j*9,146+k*17,7,9)}}
  g.fillStyle='rgba(0,0,0,.28)';g.fillRect(153,153,72,34);g.fillStyle='#6a4a2a';g.fillRect(150,150,72,34);g.fillStyle='#e8e0cc';g.fillRect(158,154,24,16);g.fillStyle='#2a2a2a';g.fillRect(192,156,16,12);g.fillStyle='#d8c070';g.fillRect(212,156,4,10);
  plant(g,36,250);plant(g,346,250);g.fillStyle='rgba(255,236,180,.07)';g.beginPath();g.moveTo(130,30);g.lineTo(250,30);g.lineTo(300,R.h*.8);g.lineTo(170,R.h*.8);g.closePath();g.fill();g.fillStyle='rgba(0,0,0,.15)';g.fillRect(R.door[0]-26,R.h-46,52,40);return c}};

//#### MODULO: DIALOGHI 2: memoria, conoscenze, errori, novità nel tempo ####
const ROMW={lucia:1,assunta:1.5,c1:.9,c3:1.3,c7:.9,c9:1.3,c12:1.6};
const cvI=n=>n.cv=n.cv||{vis:0,first:null,last:null,lastT:-999,ev:{},cool:{},bad:0,mute:-1,lastQ:null};
const knowSalvo=()=>['biliardi','palestra','nino','cantina','salvo'].some(k=>know()[k]);
const GATES=[[/Salvo/i,knowSalvo],[/Pellegrino|avvocato/i,()=>know().pellegrino],[/Toro/i,()=>know().palestra||(S.npc.toro&&S.npc.toro.met)]];
const PERS=[[/famiglia|figli|marit|moglie|sposat|padre|madre/i,.3],[/soldi|debit|prestit|pegno|cambial/i,1],[/segret|passato|prigion|guerra|paura|mort|rissa/i,1.5],[/Salvo|banda|malavita|cantina|contrabband/i,1]];
const DKEEP=/lavoro|fame|soldo|bere|mangiare|giornata|aiuto|pane|turno|stanza|dormire|mano al banco|comprare/i;
const DGR={gentile:[['«Buongiorno.»','«Prego, mi dica.»'],['«Ah, ci rivediamo. Come va?»','«Bentornato.»'],['«Che piacere rivederti!»','«Ciao, caro. Dimmi tutto.»']],chiacchierone:[['«Oh, un volto nuovo! Dica, dica.»'],['«Ecco il mio cliente preferito!»','«Ehi, ci sei mancato!»'],['«Finalmente! Mettiti comodo, ho cose da raccontarti.»']],sospettosa:[['«Che vuole?»'],['«Ancora lei. Che c’è?»'],['«Sei tu. Dimmi pure, ma piano.»']],rude:[['«Che vuoi?»'],['«Sempre tra i piedi tu, eh.»'],['«Ah, sei tu. Parla.»']],triste:[['«Sì…?»'],['«Oh. Ciao.» Sorride appena.'],['«Mi fa bene vederti.»']],sdegnoso:[['«Desidera?»'],['«Ah. Di nuovo.»'],['«Un piacere rivederla.»']]};
const DACT={nino:'asciuga un bicchiere dietro il banco',rosa:'sistema le pagnotte sul bancone',moretti:'piega i giornali del giorno',assunta:'sistema carte e registri',lucia:'cuce un orlo',vito:'controlla un carico di casse',tommaso:'si pulisce le mani sporche',anselmo:'accende una candela',conti:'conta delle banconote',lombardi:'pesa un sacchetto di fagioli',ferri:'scrive una ricetta',bianchi:'esamina un anello con la lente',tony:'avvolge delle bende',vincenzo:'assaggia una salsa',gianni:'pulisce un parabrezza',toro:'si scrocchia le nocche'};
const DST={nino:[[4,'Nino ha lo sguardo stanco. «Mia moglie ha avuto una notte brutta. Il dottore dice che servono riposo e medicine che costano.»'],[11,'«Mia moglie va meglio, grazie a Dio. Ieri ha chiesto del bar: vuole tornare a ricamare i tovaglioli.»']],rosa:[[5,'Rosa si tocca la schiena. «Il forno mi spacca le ossa. Sto pensando di prendere un garzone.»'],[14,'«Ho preso una ragazza per aiutarmi al banco: parla poco, ma è precisa.»']],vito:[[3,'Vito è nervoso. «Al porto si vocifera di tagli ai turni. Se capita, in squadra si litiga.»'],[10,'«Hanno tagliato i turni. Cinque uomini a casa. Ci siamo salvati per un pelo.»']],assunta:[[5,'Assunta mostra una lettera. «Dal paese: mio fratello vuole partire. Gli ho scritto di aspettare.»'],[16,'«Mio fratello è partito lo stesso. Aspetto notizie dalla nave.»']],tommaso:[[4,'Tommaso ha le mani fasciate. «Un incidente in fabbrica. Il padrone dice che è colpa mia.»'],[12,'«Mi hanno dato tre giorni senza paga. Ora capisci perché si parla di sindacato.»']],lucia:[[6,'Lucia ha del lavoro arretrato. «Il sarto di via Vecchia ha chiuso: tutti vengono da noi. Papà è contento, io ho le dita rosse.»']],moretti:[[5,'«Il cronista di nera ha scritto un pezzo sul porto. Il padrone l’ha tagliato. Succede.»']],anselmo:[[4,'Padre Anselmo sembra stanco. «Questa settimana la zuppa è finita prima: ogni giorno arrivano più mani tese.»']],conti:[[6,'Conti sistema i registri. «Oggi tre correntisti hanno chiuso il conto. Non è un buon segno.»']]};
const GENEV=[[6,'«Ultimamente il lavoro è scarso e i prezzi salgono. Non si sa come tirare avanti.»'],[15,'«Ho avuto notizie da casa: non buone. Ma bisogna andare avanti.»']];
const HINT2={vito:['biliardi','«Al biliardo c’è chi cerca braccia silenziose. Non l’ho detto io.»'],tommaso:['palestra','«Al Boxing Club un tizio cerca ragazzi robusti. Chiedi del Maestro.»'],nino:['nino','«Torna dopo le nove, a bar quasi vuoto. Poi vediamo.»'],lucia:['pegni','«Il banco pegni Bianchi non fa troppe domande. Ma non è bello da dire.»'],anselmo:['pellegrino','«L’avvocato Pellegrino aiuta chi ha carte da sistemare. Con discrezione.»'],moretti:['biliardi','«Leggi gli annunci in fondo alla pagina: il resto lo capirai da solo.»'],assunta:['pellegrino','«Il Circolo non c’entra, ma l’avvocato Pellegrino conosce chi cerca gente fidata.»']};
const OFFEND={gentile:'«Non credo di conoscerti abbastanza per parlarne.»',chiacchierone:'«Ehi, piano! Non ci conosciamo da tanto per queste cose.»',sospettosa:'«Perché vuoi saperlo? Chi ti manda?»',rude:'«Fatti gli affari tuoi.»',triste:'«Preferisco non parlarne.»',sdegnoso:'«Non sono domande da fare a un estraneo.»'};
function stg(n){const f=n.fr||0;return f<.8?0:f<2.5?1:2}
function persThr(l){for(const[r,t]of PERS)if(r.test(l))return t;return 0}
function openLines(id){const d=NPCD[id],n=S.npc[id],c=cvI(n),T=d.tone||'gentile',st=stg(n),L=[],g=day()-(c.last===null?day():c.last);
 if(c.vis===0){L.push(n.in?d.n+(DACT[id]?' '+DACT[id]:' è qui')+'.':'Fermi '+d.n+' per strada.')}else if(S.t-c.lastT>=15){if(DACT[id]&&n.in)L.push(d.n+' '+DACT[id]+'.')}
 if(S.t-c.lastT<15&&c.vis>0)return L;
 L.push(pk((DGR[T]||DGR.gentile)[st]));
 if(c.vis>0){if(g>=7)L.push('Sono passati '+g+' giorni dall’ultima volta.');else if(g>=2)L.push('Non vi vedevate da '+g+' giorni.');
  if(c.lastQ==='offeso'&&g>=1)L.push(pk(['«Ieri mi hai fatto una domanda poco gentile. Non l’ho dimenticato.»','«Speravo in un altro tono, ieri.»']));else if(c.lastQ==='buono'&&g>=1&&st>=1)L.push(pk(['«Ieri mi hai ascoltato davvero. Non capita spesso.»','«Dopo la chiacchierata di ieri mi sento meno solo.»']))}
 const evs=DST[id]||(d.cit?GENEV:[]);if(st>=1||(DST[id]&&c.vis>=2))for(let k=0;k<evs.length;k++){const e=evs[k];if(!c.ev[k]&&day()-(c.first===null?day():c.first)>=e[0]){c.ev[k]=1;c.curEv=e[1];L.push('Novità: '+e[1]);break}}
 return L}
function offendNow(id,label){const d=NPCD[id],n=S.npc[id],c=cvI(n);frAdd(id,-.4);trustAdd(id,-.3);c.cool[label]=day()+3;c.bad++;c.lastQ='offeso';if(c.bad>=3){c.mute=day();c.bad=0;return ex(d.n,'Troppo',['«Basta così. Per oggi non voglio più parlare con te.»'],[])}return ex(d.n,label.replace(/[«»]/g,''),[OFFEND[d.tone||'gentile']||OFFEND.gentile],[])}
function talkCfg(id){const d=NPCD[id],n=S.npc[id];if(id==='gino'&&TK.gino)return TK.gino();const c=cvI(n);CUR=id;
 if(c.mute===day())return cvx(d.n,['«Per oggi basta. Torna un altro giorno.»'],[]);
 let base=null;if(TK[id]&&id!=='salvo'){base=TK[id]();if(!base||!base.opts)base=null}else if(id==='salvo'&&TK.salvo)return TK.salvo();
 const first=c.vis===0,sess=S.t-c.lastT<15&&c.vis>0,L=openLines(id);if(first&&base&&base.text&&base.text.length<260)L.push(base.text);
 const q=[],acts=[],seen={};
 const addQ=(label,f,pri)=>{if(c.cool[label]&&day()<c.cool[label])return;let gated=false;for(const[r,fn]of GATES)if(r.test(label)){if(!fn())return;gated=true}if(gated)pri=0;n.asked=n.asked||{};if(n.asked[label])return;if(seen[label])return;seen[label]=1;const th=persThr(label)*({sospettosa:1.6,sdegnoso:1.6,rude:1.6,chiacchierone:.5}[d.tone]||1);q.push({l:label,pri,f:()=>{if(/in giro/i.test(label))c.cool[label]=day()+1;else n.asked[label]=1;if(th&&(n.fr||0)<th)return offendNow(id,label);c.lastQ='buono';return f()}})};
 if(base)for(const o of base.opts){if(o.l[0]==='«'&&!DKEEP.test(o.l)&&!DREC.test(o.l))addQ(o.l,o.f,2);else acts.push(o)}
 n.topics=n.topics||{};for(const t of(TOPX[id]||[]).concat(d.cit?TOPT[d.tone]||[]:[])){if(n.topics[t.id]||(t.req&&!t.req(n,id)))continue;addQ(gx(t.l,d),()=>playTopic(id,t),(TOPX[id]||[]).includes(t)?1:3)}
 if(c.vis>=0&&!n.workAsked){addQ('«Sa dove si può trovare lavoro, da queste parti?»',()=>{n.workAsked=1;know().giornale=know().giornale||day();know().porto=know().porto||day();return ex(d.n,'Sa dove si può trovare lavoro?',['«Prova la bacheca del giornale, al mattino. Al porto assumono dalle sei alle nove, e la chiesa dà una minestra a mezzogiorno.»'],[]) },0)}
 if(n.workAsked&&!n.hintAsked&&HINT2[id]&&(n.fr||0)>=1.5&&(n.trust||0)>=.3)addQ('«Cerco qualcosa che paghi meglio, anche fuori dai soliti canali.»',()=>{n.hintAsked=1;const h=HINT2[id];know()[h[0]]=day();note('Hai annotato un nome da cercare.');return ex(d.n,'Qualcosa che paghi meglio',['Si guarda intorno prima di rispondere.',h[1]],[])},0);
 else if(n.workAsked&&!n.hintAsked&&!HINT2[id]&&(n.fr||0)>=1)addQ('«Cerco qualcosa che paghi meglio, anche fuori dai soliti canali.»',()=>{n.hintAsked=1;return ex(d.n,'Qualcosa che paghi meglio',['«Non è roba per me. Chiedi a chi sta al bar la sera: sentono tutto.»'],[])},0);
 q.sort((a,b)=>a.pri-b.pri);const o=q.slice(0,5).map(x=>btn(x.l,x.f));
 if(c.curEv&&!sess){o.push(btn('«Mi dispiace, spero si sistemi.»',()=>{c.curEv=null;frAdd(id,.5);trustAdd(id,.3);return ex(d.n,'Mi dispiace',[pk(['«Grazie. Almeno qualcuno se ne accorge.»','Annuisce. «Si va avanti. Ma ti ringrazio.»'])],[])}))}
 if(romOK(id))o.push(btn('Corteggiare',()=>romMenu(id)));
 for(const x of acts)o.push(x);for(const x of offerOpts(id))o.push(x);
 if((n.fr||0)>=4)o.push(btn('Chiedere un favore da amico',()=>friendFavor(id)));if(n.loan)o.push(btn('Restituire '+fmt(n.loan.a)+' che ti devo',()=>repayLoan(id)));
 if(stg(n)>=1&&!sess)o.push(btn('«Come te la passi?»',()=>howAreYou(id)));
 if(id==='rosa'&&INT&&INT.id==='panetteria'&&!JOB){o.unshift(btn('«Le serve una mano al banco?»',()=>rosaJob()));o.unshift(btn('«Vorrei comprare del pane.»',()=>PLC.panetteria()))}
 o.push(btn('Congedarsi',()=>null));
 c.vis=first?1:c.vis+(sess?0:1);if(c.first===null)c.first=day();c.last=day();c.lastT=S.t;
 const r=cvx(d.n+' · '+REL(n),L.concat(memLines(id)),o);r.hub=1;return r}
function convHub(id){return talkCfg(id)}

//#### MODULO: RICETTATORE: refurtiva e banco dei pegni ####
const LOOT={pick:[['Orologio da taschino',45,95],['Anello d’oro',30,70],['Portasigarette d’argento',25,50],['Spilla di perle finte',8,20],['Fazzoletto di seta ricamato',5,12]],auto:[['Valigetta di cuoio',30,70],['Cappotto di lana',40,90],['Binocolo da teatro',25,60],['Cassetta di attrezzi',20,45]]};
function lootRoll(p,src){if(Math.random()>=p)return;const c=LOOT[src],it=c[Math.floor(Math.random()*c.length)];S.p.loot=S.p.loot||[];if(S.p.loot.length>=12)return;S.p.loot.push({n:it[0],v:Math.round(it[1]+Math.random()*(it[2]-it[1])),d:day()});note(src==='pick'?'Nel portafoglio c’era anche: '+it[0].toLowerCase()+'.':'Nell’abitacolo trovi: '+it[0].toLowerCase()+'.')}
const fenceOK=()=>!!S.fl.fence;
function fenceRate(){const t=trustOf('bianchi');return clamp(.35+Math.min(.2,Math.max(0,t)*.04),.3,.55)}
function fenceMenu(){const L=S.p.loot||[],o=[];
 if(!fenceOK()){const o2=[];if(know().pegni)o2.push(btn('«Ho letto il suo annuncio: nessuna domanda, vero?»',()=>{if(S.heat>=35)return ex('Bianchi','L’annuncio',['Bianchi si ferma con l’orologio a mezz’aria. «Con la polizia che gira, non si fa niente. Torna quando si calma.»'],[]);S.fl.fence=1;frAdd('bianchi',.5);trustAdd('bianchi',.5);return ex('Bianchi','L’annuncio',['Bianchi chiude la porta sul retro e abbassa la serranda a metà.','«Quando hai qualcosa, la porti qui. Non ti faccio domande. Ma neanche favori.»'],[btn('Continua',()=>fenceMenu())])}));
  if(trustOf('bianchi')>=1.5)o2.push(btn('«Ho della merce di provenienza… incerta.»',()=>{const ok=Math.random()<clamp(.45+S.st.astuzia*.05+trustOf('bianchi')*.05-S.heat/200,.1,.85);if(ok){S.fl.fence=1;trustAdd('bianchi',.4);return ex('Bianchi','Merce incerta',['Ti studia a lungo, poi annuisce piano. «Mostrami.»'],[btn('Continua',()=>fenceMenu())])}trustAdd('bianchi',-.5);S.heat+=3;return ex('Bianchi','Merce incerta',['«Io non compro roba di strada. Sono un onesto commerciante.» Le mani gli tremano un po’.'],[])}));
  o2.push(btn('Indietro',()=>PLC.pegni()));return cvx('Banco dei pegni',['Bianchi non alza gli occhi dal bancone.','«Se non è per un pegno, non è per me.»'],o2)}
 if(!L.length)return cvx('Banco dei pegni',['Bianchi sposta una cassettina. «Non hai niente da mostrarmi, per ora.»'],[btn('Indietro',()=>PLC.pegni())]);
 for(let i=0;i<L.length;i++){const it=L[i],fresh=day()-it.d<1,pr=Math.max(1,Math.round(it.v*fenceRate()*(fresh?.8:1)));o.push(btn(it.n+' — offerta '+fmt(pr)+(fresh?' (troppo fresca)':''),()=>fenceSell(i,pr)))}
 o.push(btn('Indietro',()=>PLC.pegni()));return cvx('Merce da vendere',['Bianchi guarda gli oggetti senza toccarli: la lente nell’occhio, la voce piatta.','Prezzi onesti? Dipende da chi guarda. Ogni pezzo «troppo fresco» vale meno.'],o)}
function fenceSell(i,p){const L=S.p.loot,it=L[i];if(!it)return fenceMenu();return cvx('Bianchi',['«'+fmt(p)+' per '+it.n.toLowerCase()+'. Prendere o lasciare.»'],[btn('Accetta',()=>{L.splice(i,1);S.p.money+=p;S.cnt.earned+=p;S.fl.fenced=(S.fl.fenced||0)+1;trustAdd('bianchi',.25);remember('bianchi','offerta','merce');let m='Bianchi conta le monete senza una parola.';if(Math.random()<.1){S.heat=clamp(S.heat+6,0,100);m+=' Poi aggiunge: «Questo pezzo l’hanno già visto in giro. Occhi aperti.»';note('Qualcuno ha riconosciuto l’oggetto: la polizia potrebbe interessarsi.')}return ex('Bianchi','Accetto',[m],[btn('Altra merce',()=>fenceMenu())])}),btn('Trattare',()=>{const ok=Math.random()<clamp(.3+S.st.astuzia*.06,.1,.7);if(ok){const q=Math.round(p*1.12);L.splice(i,1);S.p.money+=q;S.cnt.earned+=q;S.fl.fenced=(S.fl.fenced||0)+1;S.st.astuzia+=.2;return ex('Bianchi','Trattare',['Sbuffa. «E va bene: '+fmt(q)+'. Ma non mi fregare la prossima volta.»'],[btn('Altra merce',()=>fenceMenu())])}trustAdd('bianchi',-.2);return ex('Bianchi','Trattare',['«Ho detto il prezzo. Fare il furbo non ti aiuta.»'],[btn('Indietro',()=>fenceMenu())])}),btn('Indietro',()=>fenceMenu())])}
(function(){const _pg=PLC.pegni;PLC.pegni=function(){const c=_pg.call(PLC);if(!c.opts||!isOpen('pegni'))return c;const L=S.p.loot||[];if(fenceOK()||know().pegni||L.length)c.opts.push(btn(fenceOK()?'Mostrare la merce ('+L.length+')':'«Cerco qualcuno che compri senza fare domande.»',()=>fenceMenu()));
 if(fenceOK()&&(S.fl.fenced||0)>=5&&trustOf('bianchi')>=2&&!S.fl.vouchBianchi)c.opts.push(btn('«Può fare il mio nome a Salvo?»',()=>{S.fl.vouchBianchi=1;note('Bianchi farà il tuo nome a Salvo. Un debito di fiducia, ora.');return ex('Bianchi','Il mio nome a Salvo',['Bianchi pulisce la lente con calma. «Hai portato roba pulita, e non hai parlato troppo. Farò il tuo nome. Ma se sbagli, sbagliamo in due.»'],[])}));return c}})();
//#### MODULO: AVVOCATO: documenti, assistenza legale, nuova identità ####
NPCD.pellegrino.sch=[[0,'casaE2'],[12,'ristorante'],[14,'circolo'],[17.5,'casaE2']];
const docsOK=()=>S.fl.docs&&day()<S.fl.docs,lawyerOK=()=>S.fl.lawyer&&day()<=S.fl.lawyer.until&&S.fl.lawyer.uses>0;
TK.pellegrino=function(){const n=S.npc.pellegrino,d=NPCD.pellegrino,a=aspetto();
 if(a<25)return cvx(d.n,['L’avvocato ti squadra senza alzarsi.','«Non ricevo in queste condizioni. Si faccia un bagno, un abito decente, e torni.»'],[]);
 const L=['Un uomo asciutto in un completo grigio perla ti indica una sedia.',(n.fr||0)<1?'«Mi dica, signore. Il tempo di un avvocato costa.»':'«Ah, lei. Si accomodi.»'];
 if(!(know().pellegrino||(n.fr||0)>=1||S.fl.socio)){L.push('«Se non ha un appuntamento, lasci almeno il suo nome alla segreteria del Circolo.»');return cvx(d.n,L,[])}
 L.push('Stato: documenti '+(docsOK()?'in regola fino al giorno '+S.fl.docs:'non regolarizzati')+' · assistenza legale '+(lawyerOK()?'attiva fino al giorno '+S.fl.lawyer.until+' ('+S.fl.lawyer.uses+' interventi)':'non attiva'));
 const o=[btn('Mettere in regola i miei documenti (120¢)',()=>{if(docsOK())return ex(d.n,'Documenti',['«È già tutto in ordine fino al giorno '+S.fl.docs+'.»'],[]);if(!spend(120))return ex(d.n,'Documenti',['«Il mio onorario non è negoziabile.»'],[]);adv(60,false);S.fl.docs=day()+60;trustAdd('pellegrino',.3);frAdd('pellegrino',.4);remember('pellegrino','offerta','documenti');return ex(d.n,'Documenti',['Firma, timbra, controfirma. «Per due mesi nessun agente avrà da ridire sulle sue carte. I controlli saranno più rari.»'],[])}),
  btn('Un incarico di assistenza legale (100¢, 14 giorni)',()=>{if(lawyerOK())return ex(d.n,'Assistenza',['«Ha già un incarico attivo.»'],[]);if(!spend(100))return ex(d.n,'Assistenza',['«L’onorario è anticipato.»'],[]);S.fl.lawyer={until:day()+14,uses:2};frAdd('pellegrino',.4);return ex(d.n,'Assistenza',['«Se la fermano, mi faccia chiamare. Due interventi in quattordici giorni: più di così sarebbe sospetto.»'],[])}),
  btn('Cambiare identità (350¢)',()=>{if((n.fr||0)<1.5||trustOf('pellegrino')<.5)return ex(d.n,'Identità',['L’avvocato incrocia le dita. «È una richiesta delicata. Non con uno sconosciuto.»'],[]);if(S.fl.alias&&day()-S.fl.alias<40)return ex(d.n,'Identità',['«Troppo presto. Un nome nuovo ogni tanto, non ogni settimana.»'],[]);if(!spend(350))return ex(d.n,'Identità',['«Costa più di quanto ha.»'],[]);S.fl.alias=day();S.wanted=null;S.heat=Math.max(0,S.heat-35);adv(120,false);return ex(d.n,'Identità',['Per due ore firma carte senza guardarti. «Da oggi chi la cerca, cerca un altro. Non ne parli con nessuno.»'],[])})];
 return cvx(d.n,L,o)};
TOPX.pellegrino=(TOPX.pellegrino||[]).concat([tp('immigrati','«Perché si occupa di chi arriva?»',['«Perché ho aiutato mio padre a sbarcare qui con una carta sbagliata. Ricordo ancora la paura.» Si aggiusta i polsini. «La legge è un muro. Io faccio le scale.»'],[],n=>(n.fr||0)>=1),tp('rischi','«Non rischia, a difendere certa gente?»',['«Rischia chi non sa quel che fa. Io conosco i confini: so fino a dove arrivare, e ne faccio un mestiere.»'],[],n=>(n.fr||0)>=2.5)]);
TOPX.bianchi=[tp('mestiere','«Come si fa il vostro mestiere?»',['«Si impara a guardare un oggetto e a capire quanto la gente ne ha bisogno. Il prezzo giusto sta lì.»']),tp('famiglia','«Questa bottega è sempre stata sua?»',['«Mio suocero la aprì nel 1911. Non mi ha lasciato soldi, ma una lente e molta pazienza.»'],[],n=>(n.fr||0)>=1),tp('clienti','«Chi vi porta più roba?»',['«Chi ha un debito e chi ha fretta. Non è sempre la stessa persona.»'],[],n=>(n.fr||0)>=2)];
(function(){const _ao=arrestOpts;arrestOpts=function(id){const o=_ao(id);if(lawyerOK())o.unshift(btn('Chiedi dell’Avvocato Pellegrino',()=>{S.fl.lawyer.uses--;endArrest(false);S.heat=Math.max(0,S.heat-15);remember('pellegrino','offerta','assistenza');return ex('Pellegrino','L’avvocato',['Dopo un’ora arriva l’avvocato Pellegrino con la ventiquattrore e un sorriso gelido.','«Il mio cliente non ha commesso alcun reato che risulti a verbale.» Firma e controfirma. Esci senza pagare.'+(S.fl.lawyer.uses?' (Interventi rimasti: '+S.fl.lawyer.uses+')':' (Interventi esauriti.)')],[])}));return o}})();
(function(){const _sh=statusHtml;statusHtml=function(){const h=_sh(),L=S.p.loot||[],e=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');let x='<div class="ss"><h4>Refurtiva</h4>'+(L.length?e(L.map(i=>i.n).join(', ')):'<small>niente</small>')+'</div><div class="ss"><h4>Legale</h4><small>Documenti: '+(docsOK()?'in regola fino al giorno '+S.fl.docs:'non regolarizzati')+'<br>Assistenza: '+(lawyerOK()?'attiva ('+S.fl.lawyer.uses+' interventi)':'nessuna')+'</small></div>';return h.replace('<div class="ss"><h4>Possiedi</h4>',x+'<div class="ss"><h4>Possiedi</h4>')}})();

//#### MODULO: AZIONI RIPETIBILI e LAVORI SERALI DI NINO ####
const DREC=/aiutante|alleno|orologio|cose che non vanno|consigli?|Grazie/i;
const carryOn=()=>!!(S.fl.carry&&S.t<S.fl.carry.until);
const nightOK=()=>{const n=S.npc.nino,h=hour();return(h>=20||h<2)&&speakeasyOK()&&((n.fr||0)>=2||(n.trust||0)>=1.5)};
function nightJobs(){const n=S.npc.nino,d=day(),o=[],used=k=>S.fl['nj'+d+k];
 o.push(btn('Fare da palo davanti al bar (2 ore, 35¢)',()=>{if(used('p'))return ex('Nino','Palo',['«Per stasera basta così, ragazzo. Ti ho già dato da fare.»'],[]);S.fl['nj'+d+'p']=1;startAct({label:'Fai da palo, occhi aperti…',min:120,sec:9,fx:{energy:10,food:6},pay:0,k:'paloNino'});return null}));
 o.push(btn('Scaricare le casse nella cantina (90 minuti, 30¢)',()=>{if(used('c'))return ex('Nino','Casse',['«Ce n’è abbastanza per stasera. Torna un’altra sera.»'],[]);S.fl['nj'+d+'c']=1;startAct({label:'Scarichi casse dal retro…',min:90,sec:8,fx:{energy:18,food:8},pay:30,k:'casseNino'});return null}));
 o.push(btn(S.fl.carry&&carryOn()?'Hai già un pacco da consegnare':'Consegnare un pacco a Salvo (alla Sala Biliardi)',()=>{if(carryOn())return ex('Nino','Pacco',['«Quello che hai in mano, portalo prima a destinazione.»'],[]);if(used('d'))return ex('Nino','Consegna',['«Una consegna a sera, non di più.»'],[]);S.fl['nj'+d+'d']=1;S.fl.carry={to:'salvo',until:S.t+300,k:'casse'};return ex('Nino','Consegna',['Nino ti passa un fagotto di tela legato con lo spago. Pesa. «Alla Sala Biliardi, da Salvo. Non aprirlo, non fermarti, non parlare.»','Se la polizia ti ferma con questo addosso, sarà un guaio per tutti. Hai circa cinque ore.'],[])}));
 o.push(btn('Indietro',()=>talkCfg('nino')));return cvx('Lavori serali',['Nino abbassa la voce e guarda la porta.',(n.fr||0)>=3?'«Ci sono cose che non si dicono ai clienti. A te sì.»':'«Ti metto alla prova. Se fai bene e stai zitto, ci sarà dell’altro.»'],o)}
(function(){const _tn=TK.nino;TK.nino=function(){const c=_tn();if(c&&c.opts){if(S.fl.carry&&S.t>=S.fl.carry.until){S.fl.carry=null;trustAdd('nino',-1);c.opts.unshift(btn('«Non sono riuscito a consegnare.»',()=>ex('Nino','Consegna fallita',['Nino stringe la mascella. «Lo vedo. Era roba che non si può perdere. Non farmelo rifare.»'],[])))}
 if(nightOK()&&!(S.fl.carry&&carryOn()&&S.fl.carry.k==='x'))c.opts.push(btn('Lavori serali per Nino',()=>nightJobs()))}return c}})();
(function(){const _ts=TK.salvo;TK.salvo=function(){const c=_ts();if(c&&c.opts&&carryOn()&&S.fl.carry.to==='salvo')c.opts.unshift(btn('Consegnare il pacco di Nino',()=>{S.fl.carry=null;S.fl.deliv=(S.fl.deliv||0)+1;S.p.money+=25;S.cnt.earned+=25;trustAdd('nino',.8);trustAdd('salvo',.4);let m='Salvo apre un angolo del fagotto, annuisce senza una parola e ti lancia 25¢.';if(S.fl.deliv>=3&&!S.fl.vouchNino){S.fl.vouchNino=1;m+=' «Nino ha scelto bene. Ricordo il tuo nome.»';note('Nino garantisce per te con Salvo.')}return ex('Salvo','Consegna',[m],[])}));return c}})();
(function(){const _ds=statusHtml;statusHtml=function(){const h=_ds();if(!carryOn())return h;return h.replace('<div class="ss"><h4>Possiedi</h4>','<div class="ss"><h4>Carico</h4><small>Un fagotto di Nino da consegnare a Salvo, alla Sala Biliardi. Scade alle '+new Date(Date.UTC(1930,2,14)+S.fl.carry.until*60000).toISOString().slice(11,16)+' del giorno '+Math.floor(S.fl.carry.until/1440)+'.</small></div><div class="ss"><h4>Possiedi</h4>')}})();

//#### MODULO: GRAFICA 4: facciate ordinate, tetti sobri, posti auto corretti ####
function carBlocksRoad(x,y,w,h){for(const a of HS){const ov=Math.min(y+h/2,a+SW)-Math.max(y-h/2,a);if(ov>10&&x+w/2>0&&x-w/2<WW)return true}for(const a of VS){const ov=Math.min(x+w/2,a+SW)-Math.max(x-w/2,a);if(ov>10&&y>=190&&y<=1000)return true}return false}
(function(){const _e=exitDrive;exitDrive=function(){if(!DRIVE)return;const k=VK[DRIVE.k],c=Math.abs(Math.cos(DRIVE.ang)),s=Math.abs(Math.sin(DRIVE.ang)),w=c*k.len+s*k.wid,h=s*k.len+c*k.wid;if(carBlocksRoad(DRIVE.x,DRIVE.y,w,h)){say('Non puoi lasciare l’auto in mezzo alla strada: accosta al bordo.');return}return _e()}})();
(function(){for(const c of PARK){if(c.stolen)continue;const k=VK[c.k];let guard=0;while(guard++<12&&(carBlocksRoad(c.x,c.y,k.len+24,k.wid+4)||BLD.some(b=>b.it&&Math.abs(b.door[0]-c.x)<k.len/2+22&&Math.abs(b.door[1]-c.y)<26)))c.x+=guard%2?70:-120;c.x=clamp(c.x,30,WW-30)}})();
function bladeSign(g,id,sx,sy,nobr){if(!nobr){g.strokeStyle='#1c1c1e';g.lineWidth=1.4;g.beginPath();g.moveTo(sx-9,sy-6);g.lineTo(sx,sy-6);g.moveTo(sx,sy-6);g.lineTo(sx,sy-2);g.stroke()}const c=(x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,6.3);g.fill()},r=(x,y,w,h,f)=>{g.fillStyle=f;g.fillRect(x,y,w,h)};
 if(id==='pegni'){c(sx-4,sy+3,3,'#d2aa55');c(sx+4,sy+3,3,'#d2aa55');c(sx,sy+9,3,'#d2aa55')}else if(id==='ambulatorio'){r(sx-6,sy-1,12,12,'#f0f0e8');r(sx-1.5,sy+1,3,8,'#2f7a5a');r(sx-4,sy+3.5,8,3,'#2f7a5a')}else if(id==='banca'){c(sx,sy+6,7,'#d2aa55');c(sx,sy+6,5.5,'#f0e8d0');g.strokeStyle='#222';g.lineWidth=1;g.beginPath();g.moveTo(sx,sy+6);g.lineTo(sx,sy+2);g.moveTo(sx,sy+6);g.lineTo(sx+3,sy+7);g.stroke()}else if(id==='circolo'){r(sx-7,sy,4.6,11,'#2f6a3a');r(sx-2.4,sy,4.8,11,'#f0ece0');r(sx+2.4,sy,4.6,11,'#a8362a')}else if(id==='bar'){r(sx-4,sy,8,11,'#e8c060');r(sx-4,sy,8,3,'#f4f0e0');r(sx+4,sy+2,3,6,'#e8c060')}else if(id==='panetteria'){g.fillStyle='#c8924a';g.beginPath();g.ellipse(sx,sy+6,8,5,0,0,6.3);g.fill()}else if(id==='rigattiere'){g.strokeStyle='#d8d0b8';g.lineWidth=1.4;g.beginPath();g.moveTo(sx,sy);g.lineTo(sx,sy+3);g.lineTo(sx-7,sy+9);g.lineTo(sx+7,sy+9);g.lineTo(sx,sy+3);g.stroke()}else if(id==='officina'||id==='emporio'){c(sx,sy+6,6,'#8a8a88');c(sx,sy+6,2.5,'#2a2a2a')}else if(id==='giornale'){r(sx-6,sy,12,10,'#e8e2d0');for(let i=0;i<3;i++)r(sx-4,sy+2+i*3,8,1,'#555')}else if(id==='biliardi'){c(sx,sy+6,6,'#1c1c1c');c(sx,sy+6,2.6,'#f0f0e8')}else if(id==='palestra'){c(sx,sy+6,6,'#a8362a');r(sx-3,sy+10,6,3,'#e0d8c0')}else if(id==='ristorante'||id==='agenzia'){c(sx,sy+6,5,id==='agenzia'?'#d2aa55':'#e8b040');r(sx-1,sy+10,2,3,'#1c1c1e')}}
//#### MODULO: GRAFICA 5: vetrine e facciate ridisegnate con ordine ####
//#### MODULO: GRAFICA 6: materiali degli edifici, personaggi rifiniti, auto con rilievo ####
const WS={brick:{wc:['#a05a46','#94503e','#a8644c','#8a4a3a'],rc:['#4a4a52','#5a4a42']},stone:{wc:['#a9a79d','#9d9b92','#b2afa4'],rc:['#4a4c52','#555a60']},stucco:{wc:['#d6c7a1','#cdbd94','#dccfae','#c6b48c'],rc:['#6a3a2a','#7a4a34']},deco:{wc:['#c9bc96','#bcc3b0','#d0c6a8'],rc:['#3f4650','#4a4f58']}};
function restyle(b){if(b._st)return;const h=idn(b.id||'x');b._st=['brick','stone','stucco','deco'][h%4];if(!b.it&&/^casa/.test(b.id)&&!b.kind){const P=WS[b._st];b.wc=P.wc[h%P.wc.length];b.rc=P.rc[(h>>3)%P.rc.length]}}
function person(c,x,y,st,face,ph,mv,pv){c.save();c.translate(x,y);const B=st.build||1,s=mv?Math.sin(ph)*2.5:0,sk=st.skin,dk=(col,a)=>shade(col,a);
 c.fillStyle='rgba(0,0,0,.32)';c.beginPath();c.ellipse(3,1,10,3.6,0,0,6.3);c.fill();
 if(st.fem){const g1=c.createLinearGradient(0,-11,0,-1);g1.addColorStop(0,st.coat);g1.addColorStop(1,dk(st.coat,-24));c.fillStyle=g1;c.beginPath();c.moveTo(-5.4,-11);c.lineTo(5.4,-11);c.lineTo(8.6,-1);c.lineTo(-8.6,-1);c.closePath();c.fill();c.fillStyle=sk;c.fillRect(-3,-3+s*.3,2.4,3);c.fillRect(1,-3-s*.3,2.4,3);c.fillStyle='#14110d';c.fillRect(-3.4,-.6+s*.3,3.2,1.6);c.fillRect(.6,-.6-s*.3,3.2,1.6)}
 else{c.fillStyle=st.pants||'#2a2d33';c.fillRect(-5,-11,4.2,10+s*.4);c.fillRect(.8,-11,4.2,10-s*.4);c.fillStyle='rgba(255,255,255,.07)';c.fillRect(-5,-11,1.2,10+s*.4);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(-.8,-11,1.6,9);c.fillStyle='#14110d';c.fillRect(-5.6,-1+s*.4,5.6,2.5);c.fillRect(.2,-1-s*.4,5.6,2.5);c.fillStyle='rgba(255,255,255,.15)';c.fillRect(-5.2,-1+s*.4,2,.8);c.fillRect(.4,-1-s*.4,2,.8)}
 const aw=3.4+(B-1)*4,ax=-9-(B-1)*8,bx=5.6+(B-1)*4;c.fillStyle=dk(st.coat,-10);c.fillRect(ax,-21+s*.3,aw,9);c.fillRect(bx,-21-s*.3,aw,9);c.fillStyle=sk;c.fillRect(ax,-12+s*.3,aw,2.6);c.fillRect(bx,-12-s*.3,aw,2.6);
 const tg=c.createLinearGradient(-7*B,-23,7*B,-9);tg.addColorStop(0,dk(st.coat,16));tg.addColorStop(1,dk(st.coat,-20));c.fillStyle=tg;rr(c,-6.5*B,-23,13*B,14,3);c.fill();c.strokeStyle='rgba(0,0,0,.28)';c.lineWidth=.7;rr(c,-6.5*B,-23,13*B,14,3);c.stroke();
 if(face!=='n'&&!st.fem&&!st.apron){c.fillStyle='#ece6d6';c.beginPath();c.moveTo(-2.2,-23);c.lineTo(2.2,-23);c.lineTo(0,-16);c.closePath();c.fill();c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=.8;c.beginPath();c.moveTo(-2.4,-23);c.lineTo(-4.6,-17);c.moveTo(2.4,-23);c.lineTo(4.6,-17);c.stroke();c.fillStyle='rgba(0,0,0,.5)';c.fillRect(-.35,-16,.7,6);c.fillRect(-.35,-12.5,.7,.7)}
 if(st.tie&&face!=='n'){c.fillStyle=st.tie;c.fillRect(-.8,-21.5,1.8,8.4);c.beginPath();c.moveTo(-.8,-13);c.lineTo(1,-13);c.lineTo(.1,-11.6);c.fill()}
 if(st.apron){c.fillStyle='#f2ecdc';c.fillRect(-5,-17,10,9);c.strokeStyle='rgba(0,0,0,.18)';c.lineWidth=.6;c.strokeRect(-5,-17,10,9)}
 const hg=c.createRadialGradient(-1.5,-31,1,0,-29,6.4);hg.addColorStop(0,dk(sk,12));hg.addColorStop(1,dk(sk,-26));c.fillStyle=hg;c.beginPath();c.arc(0,-29,5.6,0,6.3);c.fill();c.fillStyle=dk(sk,-10);c.fillRect(-6.4,-30,1.4,3);c.fillRect(5,-30,1.4,3);
 c.fillStyle=st.hair;if(face==='n'){c.beginPath();c.arc(0,-29,5.6,0,6.3);c.fill()}else{c.beginPath();c.arc(0,-30.5,5.6,3.14,6.28);c.fill();c.fillStyle='#1a1410';const ex=face==='e'?1.4:face==='w'?-1.4:0;c.fillRect(-2.6+ex,-29,1.3,1.4);c.fillRect(1.3+ex,-29,1.3,1.4);c.fillStyle='rgba(0,0,0,.28)';c.fillRect(-2.8+ex,-30.6,2.2,.6);c.fillRect(1.2+ex,-30.6,2.2,.6);c.fillStyle='rgba(150,60,50,.45)';c.fillRect(-1+ex,-26.2,2,.8)}
 if(st.hat){const hc=st.hat,cap=((idn(String(hc))+idn(String(st.coat)))%10)<3;if(cap){c.fillStyle=hc;c.beginPath();c.ellipse(0,-33,6.6,3.8,0,0,6.3);c.fill();c.fillStyle=dk(hc,-24);c.beginPath();c.ellipse(1.5,-31.6,5,1.6,0,0,6.3);c.fill();c.fillStyle='rgba(255,255,255,.12)';c.beginPath();c.ellipse(-1,-34.4,3.2,1.2,0,0,6.3);c.fill()}else{c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(0,-31,8.8,3.4,0,0,6.3);c.fill();c.fillStyle=hc;c.beginPath();c.ellipse(0,-32,8.8,3.6,0,0,6.3);c.fill();rr(c,-4.6,-38,9.2,7,2.4);c.fill();c.fillStyle=dk(hc,-30);c.fillRect(-.8,-38,1.6,3.4);if(st.band){c.fillStyle=st.band;c.fillRect(-4.6,-33.4,9.2,1.8)}c.fillStyle='rgba(255,255,255,.14)';c.fillRect(-4,-37.6,2,5)}}
 else if(st.fem){c.fillStyle=st.hair;c.beginPath();c.arc(0,-34,3.4,0,6.3);c.fill();c.fillStyle='rgba(255,255,255,.1)';c.beginPath();c.arc(-1,-35,1.4,0,6.3);c.fill()}
 c.restore()}

//#### MODULO: GRAFICA 7: città alta, anni Trenta, con tanti dettagli ####
const GHOST=['OLIO D’ORO','SAPONE ROMA','CAFFÈ NAPOLI','PASTA FRESCA','FERNET','LUCIDO SCARPE','LATTE FRESCO','ACQUA DI FONTE'];
//#### MODULO: GRAFICA 7: città alta, anni Trenta, con tanti dettagli ####
const G=68,bUh=b=>(b.kind==='wh'||b.kind==='church')?0:clamp(b.h-52,0,58);
function wallStyle(g,b,R,top,hg){const{x,w}=b,st=b._st;if(hg<4)return;
 if(st==='brick'){for(let yy=top+2,r=0;yy<top+hg;yy+=3,r++){g.fillStyle='rgba(0,0,0,.11)';g.fillRect(x,yy,w,.7);for(let xx=x+(r%2?3.5:0);xx<x+w;xx+=7){g.fillStyle='rgba(0,0,0,.07)';g.fillRect(xx,yy,.6,3)}}}
 else if(st==='stone'){for(let yy=top+2,r=0;yy<top+hg;yy+=8,r++){g.fillStyle='rgba(0,0,0,.14)';g.fillRect(x,yy,w,.8);for(let xx=x+(r%2?9:0);xx<x+w;xx+=18){g.fillStyle='rgba(0,0,0,.1)';g.fillRect(xx,yy,.8,8);if(R()<.2){g.fillStyle='rgba(255,255,255,.07)';g.fillRect(xx+1,yy+1,16,6)}}}}
 else if(st==='stucco'){for(let i=0;i<w*hg/26;i++){g.fillStyle='rgba(0,0,0,'+(.025+R()*.03)+')';g.fillRect(x+R()*w,top+R()*hg,1.4,1.4)}}
 else{for(let xx=x+7;xx<x+w-4;xx+=15){g.fillStyle='rgba(255,255,255,.09)';g.fillRect(xx,top,3,hg);g.fillStyle='rgba(0,0,0,.1)';g.fillRect(xx+3,top,1.2,hg)}}}
function upperWin(g,b,st,cx,wy,R){const fr=shade(b.wc,40),gl='#161d26';
 if(st==='brick'){g.fillStyle=shade(b.wc,52);g.fillRect(cx-9,wy-3,18,2.6);g.fillRect(cx-9.5,wy+14,19,2.2);g.fillStyle=fr;g.fillRect(cx-8,wy-.5,16,15);g.fillStyle=gl;g.fillRect(cx-6.6,wy+.8,13.2,12.4);g.fillStyle=fr;g.fillRect(cx-.5,wy+.8,1,12.4);g.fillRect(cx-6.6,wy+6.6,13.2,1)}
 else if(st==='stone'){g.fillStyle=fr;g.beginPath();g.arc(cx,wy+5,8,3.14,6.28);g.lineTo(cx+8,wy+15);g.lineTo(cx-8,wy+15);g.closePath();g.fill();g.fillStyle=gl;g.beginPath();g.arc(cx,wy+5,6.4,3.14,6.28);g.lineTo(cx+6.4,wy+13.6);g.lineTo(cx-6.4,wy+13.6);g.closePath();g.fill();g.fillStyle=fr;g.fillRect(cx-.5,wy,1,14);g.fillRect(cx-6.4,wy+6,12.8,1);g.fillStyle=shade(b.wc,50);g.fillRect(cx-9,wy+14,18,2.2)}
 else if(st==='stucco'){g.fillStyle=fr;g.fillRect(cx-7,wy-.5,14,15.5);g.fillStyle=gl;g.fillRect(cx-5.6,wy+.8,11.2,12.8);g.fillStyle=fr;g.fillRect(cx-.5,wy+.8,1,12.8);const sc=['#46614a','#5e4636','#3e4c66'][Math.floor(R()*3)];g.fillStyle=sc;g.fillRect(cx-11,wy,3.6,14);g.fillRect(cx+7.4,wy,3.6,14);g.fillStyle='rgba(0,0,0,.25)';for(let k=2;k<14;k+=3){g.fillRect(cx-11,wy+k,3.6,.6);g.fillRect(cx+7.4,wy+k,3.6,.6)}}
 else{for(const o of[-4.2,4.2]){g.fillStyle=fr;g.fillRect(cx+o-3,wy-1,6,16);g.fillStyle=gl;g.fillRect(cx+o-2.2,wy,4.4,14)}g.fillStyle=shade(b.wc,26);g.fillRect(cx-8,wy+15,16,2.4)}}
function upperFloors(g,lg,b,R,U,fy){const {x,w}=b,top=fy-U,st=b._st,shop=!!b.it;
 const gr=g.createLinearGradient(0,top,0,fy);gr.addColorStop(0,shade(b.wc,16));gr.addColorStop(1,shade(b.wc,-8));g.fillStyle=gr;g.fillRect(x,top,w,U);wallStyle(g,b,R,top,U);
 g.fillStyle=shade(b.wc,34);g.fillRect(x-1.5,top-1,w+3,4);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(x-1.5,top+3,w+3,2);for(let xx=x;xx<x+w;xx+=5){g.fillStyle='rgba(255,255,255,.12)';g.fillRect(xx,top+5,2.4,1.6)}
 g.fillStyle=shade(b.wc,26);g.fillRect(x,fy-2,w,2);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x,fy-.5,w,1);
 const n=Math.floor((U-8)/22);if(n<1)return;const ghost=!shop&&R()<.35&&w>150,gi=Math.floor(R()*GHOST.length),gx=x+30+Math.floor(R()*Math.max(1,(w-130)/30))*30;
 for(let f=0;f<n;f++){const wy=top+9+f*(U-8)/n+((U-8)/n-14)/2-3;
  for(let wx=x+22,k=0;wx<x+w-14;wx+=30,k++){if(ghost&&wx>=gx&&wx<gx+60&&f===0){if(wx===gx||wx<gx+30){g.fillStyle='rgba(0,0,0,.28)';g.fillRect(gx-12,wy-4,84,22);g.fillStyle=['#7a2a22','#2f4a3a','#2a3a5a'][gi%3];g.fillRect(gx-10,wy-2,80,18);g.strokeStyle='#e8dcb0';g.lineWidth=.8;g.strokeRect(gx-8.5,wy-.5,77,15);g.fillStyle='#e8dcb0';g.font='bold 7px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillText(GHOST[gi],gx+30,wy+7.5)}continue}
   upperWin(g,b,st,wx,wy,R);if(lg&&R()<.55){lg.fillStyle='rgba(255,196,100,.85)';lg.fillRect(wx-5.5,wy+1,11,12);const rg=lg.createRadialGradient(wx,wy+7,2,wx,wy+7,18);rg.addColorStop(0,'rgba(255,190,90,.22)');rg.addColorStop(1,'rgba(255,190,90,0)');lg.fillStyle=rg;lg.fillRect(wx-18,wy-11,36,36)}else if(R()<.4){g.fillStyle='rgba(235,220,185,.55)';g.fillRect(wx-5.6,wy+1,4.4,6);g.fillRect(wx+1.2,wy+1,4.4,6)}}
  if(f<n-1){g.fillStyle=shade(b.wc,22);g.fillRect(x,wy+19,w,1.6);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x,wy+20.6,w,1.2)}}
 if(!shop&&(st==='brick'||st==='stucco')&&n>=2&&R()<.8&&w>100){const fx=x+16+Math.floor(R()*Math.max(1,(w-90)/30))*30;g.strokeStyle='#17191c';g.lineWidth=1;for(let f=0;f<n;f++){const py=top+9+f*(U-8)/n+((U-8)/n)-3;g.fillStyle='#17191c';g.fillRect(fx-8,py,46,1.8);g.beginPath();g.moveTo(fx-8,py-6);g.lineTo(fx+38,py-6);g.stroke();for(let q=fx-8;q<=fx+38;q+=5){g.beginPath();g.moveTo(q,py-6);g.lineTo(q,py);g.stroke()}if(f<n-1){g.beginPath();g.moveTo(fx+4,py+1.8);g.lineTo(fx+30,py+((U-8)/n)-1);g.stroke()}}g.beginPath();g.moveTo(fx+36,fy-1);g.lineTo(fx+36,fy-8);g.stroke()}}
function shopDisplay(g,id,cx,wy,ww,hh){const r=(a,b,c,d,f)=>{g.fillStyle=f;g.fillRect(a,b,c,d)},e=(a,b,rx,ry,f)=>{g.fillStyle=f;g.beginPath();g.ellipse(a,b,rx,ry,0,0,6.3);g.fill()};
 if(id==='bar'||id==='ristorante'){for(let i=0;i<4;i++){r(cx-10+i*6,wy+hh-8,3,7,['#6a8a4a','#c8a24a','#8a3a2a','#4a6a8a'][i]);r(cx-10+i*6+.8,wy+hh-10,1.4,2.4,'#d8d0b0')}}
 else if(id==='panetteria'){for(let i=0;i<3;i++)e(cx-8+i*8,wy+hh-5,4,2.6,'#c8924a');r(cx-12,wy+hh-2,24,1.4,'#8a6a3a')}
 else if(id==='rigattiere'){e(cx-8,wy+hh-8,4,2.2,'#2a2a30');r(cx-9.5,wy+hh-7,3,6,'#2a2a30');g.strokeStyle='#d8d0b8';g.lineWidth=.8;g.beginPath();g.moveTo(cx+3,wy+3);g.lineTo(cx+3,wy+5);g.lineTo(cx-1,wy+9);g.lineTo(cx+7,wy+9);g.lineTo(cx+3,wy+5);g.stroke();r(cx+4,wy+9,6,5,'#3a4a5f')}
 else if(id==='pegni'){for(let i=0;i<4;i++)e(cx-9+i*6,wy+hh-6,1.8,1.8,'#d2aa55');r(cx-11,wy+hh-3,22,1.2,'#5a3a1a')}
 else if(id==='giornale'){for(let i=0;i<3;i++)r(cx-10+i*7,wy+hh-8,6,7,'#e8e2d0')}
 else if(id==='ambulatorio'){r(cx-8,wy+3,16,hh-6,'rgba(235,235,225,.35)')}
 else if(id==='palestra'){e(cx-5,wy+hh-5,3,3,'#a8362a');e(cx+5,wy+hh-5,3,3,'#a8362a')}
 else if(id==='emporio'||id==='officina'){r(cx-10,wy+hh-7,6,6,'#8a6a3a');r(cx-2,wy+hh-9,6,8,'#a8844a');r(cx+6,wy+hh-6,5,5,'#8a6a3a')}}
function paintB(g,lg,b,R){restyle(b);const {x,y,w,h}=b,gy=y+h+FH,gt=gy-G,dp=b.door[0],shop=!!b.it,TOP=26,U=bUh(b);
 g.fillStyle='rgba(15,10,5,.38)';g.fillRect(x+14,y+8,w,h+FH);
 const rg2=g.createLinearGradient(x,y,x+w,y+h);rg2.addColorStop(0,shade(b.rc,12));rg2.addColorStop(1,shade(b.rc,-14));g.fillStyle=rg2;g.fillRect(x,y,w,h);
 if(b.kind==='wh'){for(let i=x+4;i<x+w;i+=7){g.fillStyle='rgba(255,255,255,.07)';g.fillRect(i,y,3,h)}for(let k=0;k<3;k++){const sx=x+26+k*(w/3),sy=y+14;g.fillStyle='#9fc0d0';g.fillRect(sx,sy,56,h-30);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(sx,sy,56,6);g.strokeStyle='#4a5258';g.lineWidth=1;for(let q=0;q<4;q++)g.strokeRect(sx+q*14,sy,14,h-30)}}
 else if(b.kind==='church'){g.fillStyle=shade(b.rc,-20);g.fillRect(x+w*.4,y,w*.2,h);g.fillStyle=shade(b.rc,8);g.fillRect(x+w*.4,y+h*.3,w*.5,h*.3);g.fillStyle=shade(b.rc,-34);g.fillRect(x+10,y+10,46,46);g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=1;g.beginPath();g.moveTo(x+10,y+10);g.lineTo(x+56,y+56);g.moveTo(x+56,y+10);g.lineTo(x+10,y+56);g.stroke();g.fillStyle='#d2aa55';g.fillRect(x+32,y+26,2,12);g.fillRect(x+28,y+30,10,2)}
 else{for(let i=0;i<w*h/38;i++){g.fillStyle='rgba(0,0,0,'+(.03+R()*.04)+')';g.fillRect(x+R()*w,y+R()*h,1.5,1.5)}for(let yy=y+12;yy<gt-U-2;yy+=12){g.fillStyle='rgba(0,0,0,.065)';g.fillRect(x+3,yy,w-6,1.6)}}
 if(U>0)upperFloors(g,lg,b,R,U,gt);else if(!(b.kind==='wh'||b.kind==='church')){g.fillStyle=shade(b.wc,34);g.fillRect(x-1.5,gt-1,w+3,4);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(x-1.5,gt+3,w+3,2)}
 let gr=g.createLinearGradient(0,gt,0,gy);gr.addColorStop(0,shade(b.wc,14));gr.addColorStop(1,shade(b.wc,-22));g.fillStyle=gr;g.fillRect(x,gt,w,G);wallStyle(g,b,R,gt,G);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x,gt,w,1.5);
 if(b.n){g.fillStyle=b.sc||'#1b1712';g.fillRect(x+4,gt+3,w-8,12);g.strokeStyle='#d2aa55';g.lineWidth=.8;g.strokeRect(x+4.5,gt+3.5,w-9,11);g.fillStyle='#f0e2b0';g.font='bold 8.5px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillText(b.n,x+w/2,gt+9.2,w-14)}
 const wins=[];if(shop){for(const s of[-1,1])for(let k=0;;k++){const cx=dp+s*(60+k*34);if(cx-16<x+8||cx+16>x+w-8)break;wins.push(cx)}}else{for(let wx=x+14;wx<x+w-18;wx+=30){if(Math.abs(wx+9-dp)<24)continue;wins.push(wx+9)}}
 for(const cx of wins){const ww=shop?28:20,wy=shop?gt+TOP+2:gt+22,hh=shop?26:24,fr=shade(b.wc,38);g.fillStyle=fr;g.fillRect(cx-ww/2-2,wy-2,ww+4,hh+4);g.fillStyle='#161d26';g.fillRect(cx-ww/2,wy,ww,hh);if(shop)shopDisplay(g,b.id,cx,wy,ww,hh);g.fillStyle='rgba(180,210,230,.25)';g.fillRect(cx-ww/2,wy,ww,5);g.fillStyle=fr;g.fillRect(cx-.6,wy,1.2,hh);if(shop){g.fillRect(cx-ww/2,wy+hh-4,ww,1);g.fillStyle=shade(b.wc,-30);g.fillRect(cx-ww/2-2,wy+hh+2,ww+4,gy-(wy+hh)-2)}
  if(lg&&R()<.8){lg.fillStyle='rgba(255,200,110,.9)';lg.fillRect(cx-ww/2,wy,ww,hh);const rg=lg.createRadialGradient(cx,wy+hh/2,2,cx,wy+hh/2,24);rg.addColorStop(0,'rgba(255,190,90,.3)');rg.addColorStop(1,'rgba(255,190,90,0)');lg.fillStyle=rg;lg.fillRect(cx-24,wy-14,48,hh+28)}}
 const dt=gt+TOP-2,dh=G-(TOP-2);g.fillStyle=shade(b.wc,-34);g.fillRect(dp-12,dt-2,24,dh+2);g.fillStyle='#2a1a10';g.fillRect(dp-10,dt,20,dh);g.fillStyle=b.dc||'#5a3a22';g.fillRect(dp-8.5,dt+1.5,17,dh-1.5);g.fillStyle='rgba(255,210,130,.55)';g.fillRect(dp-6,dt+3,12,14);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(dp-6,dt+21,12,.9);g.fillRect(dp-6,dt+30,12,.9);g.fillStyle='#d2aa55';g.fillRect(dp+5,dt+22,2,3);
 if(lg){lg.fillStyle='rgba(255,200,110,.7)';lg.fillRect(dp-6,dt+3,12,14)}
 if(b.ac&&shop){const ay=gt+16;for(let xx=x+6,i=0;xx<x+w-10;xx+=8,i++){g.fillStyle=i%2?'#efe6cc':b.ac;g.fillRect(xx,ay,8,4.5);g.beginPath();g.arc(xx+4,ay+4.5,4,0,3.1416);g.fill()}g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x+6,ay+9,w-12,2.5)}
 g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=2;g.beginPath();g.moveTo(x+1,y+h);g.lineTo(x+1,y+1);g.lineTo(x+w,y+1);g.stroke();g.strokeStyle='rgba(0,0,0,.4)';g.beginPath();g.moveTo(x+w-1,y+1);g.lineTo(x+w-1,y+h-1);g.lineTo(x,y+h-1);g.stroke()}
function paintFacades(){const g=MAP.getContext('2d'),lg=LIT.getContext('2d');
 for(const b of BLD){const R=rngf(idn(b.id||'x')+b.x*3+b.y),{x,y,w,h}=b,_o=b.obs=[],U=bUh(b),gy=y+h+FH,gt=gy-G,rh=gt-U-y,dp=b.door[0],wl=b.kind==='wh'||b.kind==='church';
    g.fillStyle=shade(b.wc,30);g.fillRect(dp-13,gy-1.5,26,2.6);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(dp-13,gy+1,26,1.6);
  if(b.n&&b.it){g.font='bold 8.5px Georgia';const tw=g.measureText(b.n).width;if((w-8-tw)/2>=16){g.save();g.translate(x+14,gt+9);g.scale(.58,.58);bladeSign(g,b.id,0,-6,1);g.restore()}}
  {const lx=dp-18;g.fillStyle='#1c1c1e';g.fillRect(lx,gy-32,1.4,6);g.fillStyle='#f0d890';g.beginPath();g.arc(lx+.7,gy-34,2,0,6.3);g.fill();const gl=lg.createRadialGradient(lx+.7,gy-34,1,lx+.7,gy-34,16);gl.addColorStop(0,'rgba(255,200,110,.3)');gl.addColorStop(1,'rgba(255,200,110,0)');lg.fillStyle=gl;lg.fillRect(lx-16,gy-50,34,34)}
  if(b.id==='banca')for(const cx of[x+9,x+w-15]){g.fillStyle=shade(b.wc,46);g.fillRect(cx,gt+16,6,G-16);g.fillRect(cx-2,gt+14,10,3);g.fillRect(cx-2,gy-3,10,3);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(cx+4,gt+17,2,G-20)}
  if(!wl&&rh>=14){g.strokeStyle=shade(b.rc,-26);g.lineWidth=2.4;g.strokeRect(x+2,y+2,w-4,rh-3);g.fillStyle='rgba(255,255,255,.035)';g.fillRect(x+4,y+4,w-8,Math.min(8,rh/3));
   const px=x+10,pw=w-20,py=y+6,ph=rh-12;
   if(R()<.85){const cx=px+R()*(pw-14),cy=py+R()*Math.max(1,ph-10);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(cx+3,cy+3,9,9);g.fillStyle='#8a4a3a';g.fillRect(cx,cy,8,8);g.fillStyle='rgba(255,255,255,.16)';g.fillRect(cx,cy,8,2);g.fillStyle='#2a1c14';g.fillRect(cx+2,cy-3,4,3);g.fillStyle='rgba(205,203,196,.0)';CHIMS.push([cx+x*0,cy-2,R()])}
   if(R()<.4&&w>120){const tx=px+R()*(pw-26),ty=py;g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(tx+14,ty+Math.min(ph,26),12,4,0,0,6.3);g.fill();g.fillStyle='#4a3220';for(const sx of[4,22]){g.fillRect(tx+sx,ty+9,1.8,Math.min(ph,26)-9)}g.fillStyle='#6a4a30';g.fillRect(tx+3,ty+2,20,12);g.fillStyle='rgba(0,0,0,.22)';for(let i=0;i<5;i++)g.fillRect(tx+3+i*4,ty+2,1,12);g.fillStyle='#8a6a40';g.beginPath();g.moveTo(tx+1,ty+2);g.lineTo(tx+13,ty-5);g.lineTo(tx+25,ty+2);g.closePath();g.fill();g.fillStyle='#2f2a24';g.fillRect(tx+3,ty+6,20,1);g.fillRect(tx+3,ty+11,20,1);_o.push([tx+3,ty+Math.min(ph,26)-3,3,3]);_o.push([tx+20,ty+Math.min(ph,26)-3,3,3])}
   if(R()<.5){const vx=px+R()*(pw-14),vy=py+ph*.55;g.fillStyle='#4a4c50';g.fillRect(vx,vy,10,6);g.fillStyle='#7a7c80';g.fillRect(vx,vy,10,2)}
   if(R()<.35&&pw>80){const lx2=px+R()*(pw-50);g.strokeStyle='#33302a';g.lineWidth=1;g.beginPath();g.moveTo(lx2,py+ph-4);g.lineTo(lx2+50,py+ph-4);g.stroke();for(let i=0;i<5;i++){g.fillStyle=['#e8e0d0','#a8362a','#4a6a8a','#d8c070','#e8e0d0'][i];g.fillRect(lx2+3+i*9,py+ph-3,5,6)}}}
  if(!wl){let lx=x+w-12;if(Math.abs(lx-dp)<28)lx=x+14;if(Math.abs(lx-dp)<28)lx=-1;if(lx>0&&rh>=16){const tp=gt-U;b.ladder={x:lx,base:[lx,gy+9],top:[lx,tp-7]};g.fillStyle='rgba(0,0,0,.3)';g.fillRect(lx-1,tp-1,8,gy-tp+3);g.fillStyle='#1d2024';g.fillRect(lx-3,tp-4,1.3,gy-tp+4);g.fillRect(lx+2.2,tp-4,1.3,gy-tp+4);for(let ry=tp;ry<gy-3;ry+=4)g.fillRect(lx-3,ry,6.5,1);g.fillRect(lx-5,tp-5,11,1.6)}}
  if(!wl&&!b.it&&R()<.55){const bx=x+16+R()*(w-60);if(Math.abs(bx-dp)>34){const kind=Math.floor(R()*3),by=gy-1;g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(bx+5,by+10,7,2.4,0,0,6.3);g.fill();if(kind===0){g.fillStyle='#2a2c30';g.fillRect(bx,by,7,9);g.fillStyle='#4a4c50';g.fillRect(bx-.5,by-1,8,2.2)}else if(kind===1){g.fillStyle='#6a4a2a';g.fillRect(bx,by,9,9);g.fillRect(bx+9,by+4,6,5);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(bx,by+4,9,.7)}else{g.fillStyle='#5a3a1c';g.beginPath();g.ellipse(bx+5,by+5,5,6,0,0,6.3);g.fill();g.fillStyle='#2a1a0c';g.fillRect(bx,by+3,10,.9);g.fillRect(bx,by+7,10,.9)}}}}
 for(const sx of[262,862,1462]){g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(sx+1,269,4,2,0,0,6.3);g.fill();g.fillStyle='#b02a22';g.fillRect(sx-2,263,4,6);g.fillRect(sx-3,261.5,6,3);g.fillStyle='#e8c060';g.fillRect(sx-1,267,2,1)}
 for(const sx of[352,952,1552]){g.fillStyle='#1f3a5a';g.fillRect(sx-4,262,8,9);g.fillStyle='#d8d0b8';g.fillRect(sx-3,264,6,1.4);g.fillStyle='#14202e';g.fillRect(sx-4,271,2,2);g.fillRect(sx+2,271,2,2)}}

//#### MODULO: FUGA: tetti, scale antincendio, nascondigli nei vicoli, rifugio dagli amici ####
function roofRect(b){const gt=b.y+b.h+FH-G;return[b.x+6,b.y+7,b.x+b.w-6,gt-bUh(b)-4]}
function roofFree(x,y){let hit=null;for(const b of BLD){if(!b.ladder)continue;const r=roofRect(b);if(x>=b.x+3&&x<=b.x+b.w-3&&y>=r[1]&&y<=r[3]){hit=b;break}}
 if(hit){for(const o of(hit.obs||[]))if(x>o[0]-2&&x<o[0]+o[2]+2&&y>o[1]-2&&y<o[1]+o[3]+2)return false;return true}
 let L=null,Rr=null;for(const b of BLD){if(!b.ladder)continue;const r=roofRect(b);if(y<r[1]||y>r[3])continue;if(b.x+b.w-3<=x&&x-(b.x+b.w)<=20)L=b;if(b.x+3>=x&&b.x-x<=20)Rr=b}
 return!!(L&&Rr&&Rr.x-(L.x+L.w)<=22)}
function moveFree(vx,vy){const p=S.p,fp=p.roof?roofFree:freeP;if(fp(p.x+vx,p.y+vy)){p.x+=vx;p.y+=vy}else if(fp(p.x+vx,p.y))p.x+=vx;else if(fp(p.x,p.y+vy))p.y+=vy}
let _PASS=null;function passages(){if(_PASS)return _PASS;_PASS=[];for(const a of BLD)for(const c of BLD){if(c===a||c.y<=a.y)continue;const g1=a.y+a.h+FH,gap=c.y-g1;if(gap>=24&&gap<=80&&Math.min(a.x+a.w,c.x+c.w)-Math.max(a.x,c.x)>40)_PASS.push([Math.max(a.x,c.x),g1+4,Math.min(a.x+a.w,c.x+c.w),c.y-2])}return _PASS}
function inAlley(){const p=S.p;if(p.roof)return false;for(const k of['alleyB','alleyC','vicolo','ovest'])if(SP[k]&&Math.hypot(SP[k][0]-p.x,SP[k][1]-p.y)<60)return true;for(const r of passages())if(p.x>=r[0]&&p.x<=r[2]&&p.y>=r[1]&&p.y<=r[3])return true;return false}
function roofUp(b){const p=S.p;for(const id in COP){const c=COP[id],n=S.npc[id];if(c.mode==='chase'&&Math.hypot(n.x-p.x,n.y-p.y)<46){say('L’agente ti afferra la caviglia mentre sali!');return busted(id)}}
 p.roof=b.id;p.x=b.ladder.top[0];p.y=b.ladder.top[1];P.path=[];JOY.x=JOY.y=0;p.hid=0;S.fl.roofs=(S.fl.roofs||0)+1;adv(1,false);say(CHASE?'Sali di corsa sul tetto. Da lassù gli agenti ti vedono meno e non possono prenderti.':'Sali sul tetto. Si vede tutta Ashport.')}
function roofDown(b){const p=S.p;p.roof=null;p.x=b.ladder.base[0];p.y=b.ladder.base[1];P.path=[];JOY.x=JOY.y=0;adv(1,false);say('Scendi dalla scala di ferro.')}
function roofLook(){const p=S.p,L=['Dal tetto la città è un tavolo di tegole e fumo. Il vento porta odore di salmastro.'],dir=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?(dx>0?'a est':'a ovest'):(dy>0?'a sud':'a nord');
 for(const id in COP){const n=S.npc[id],d=Math.round(Math.hypot(n.x-p.x,n.y-p.y)),c=COP[id];if(d<520)L.push('L’agente '+NPCD[id].n.replace(/^(Agente|Ispettore|Sergente)\s*/i,'')+' è '+dir(n.x-p.x,n.y-p.y)+', a circa '+d+' passi'+(c.mode==='chase'?', e ti sta cercando.':c.mode==='respond'?', diretto verso un allarme.':', in giro di pattuglia.'))}
 if(L.length===1)L.push('Nessun agente in vista.');if(S.wanted)L.push('Sai di essere ricercato: meglio non farsi vedere in strada ancora per un po’.');openPanel(cvx('Dal tetto',L,[]))}
function hideAlley(){const p=S.p;p.hid=1;p.hidT=9;P.path=[];JOY.x=JOY.y=0;say('Ti accucci dietro delle casse e trattieni il respiro…')}
(function(){const _nt=nearTarget;nearTarget=function(){if(INT)return _nt();const p=S.p;
 if(p.roof){let best=null,bd=20;for(const c of BLD){if(!c.ladder)continue;const d=Math.hypot(c.ladder.top[0]-p.x,c.ladder.top[1]-p.y);if(d<bd){bd=d;best={l:'Scendi dalla scala',f:()=>roofDown(c)}}}return best||{l:'Guarda dall’alto',f:()=>roofLook()}}
 if(!DRIVE&&!RIDE&&!CRIME){let best=null,bd=26;for(const c of BLD){if(!c.ladder)continue;const d=Math.hypot(c.ladder.base[0]-p.x,c.ladder.base[1]-p.y);if(d<bd){bd=d;best={l:'Sali sulla scala antincendio',f:()=>roofUp(c)}}}
  let dd=1e9;for(const c of BLD)if(c.it)dd=Math.min(dd,Math.hypot(c.door[0]-p.x,c.door[1]-p.y));if(CHASE&&inAlley()&&!p.hid&&dd>20&&!best)return{l:'Nasconditi dietro le casse',f:()=>hideAlley()};const r=_nt();if(best&&(!r||bd<18))return best;return r}
 return _nt()}})();
(function(){const _sp=stepPlayer;stepPlayer=function(dt){const p=S.p;if(p.roof)P.path=[];if(p.hid){if(Math.hypot(JOY.x,JOY.y)>.2)p.hid=0;else{p.hidT-=dt;if(p.hidT<=0){p.hid=0;say('Esci allo scoperto.')}}}return _sp(dt)}})();
const TONE_HIDE={gentile:'«Entra, presto. Qui nessuno ti cercherà.»',chiacchierone:'«Madonna, sempre nei guai! Vieni, vieni, e zitto!»',sospettosa:'«Cinque minuti. Poi te ne vai.»',rude:'«Non fare il matto. Resta zitto e fermo.»',triste:'«Che tempi… entra.»',sdegnoso:'«Non è il mio genere di ospiti. Ma entra, presto.»'};
RECALL.rifugio=()=>'«Ti ho nascosto quando la polizia ti cercava. Non l’ho dimenticato.»';
function hideNow(where,fid){for(const k in COP){COP[k].mode='patrol';S.npc[k].path=[];S.npc[k].pk=null}CHASE=0;if(S.wanted){S.wanted.until=Math.min(S.wanted.until,S.t+120);S.wanted.coat=null}adv(40,false);S.p.hid=0;let L=['Chiudi la porta alle tue spalle. Passi pesanti sul selciato, voci che chiedono se qualcuno ha visto un uomo correre.'];
 if(fid){const d=NPCD[fid];L.unshift(d.n+' ti fa cenno di entrare. '+(TONE_HIDE[d.tone||'gentile']||TONE_HIDE.gentile));frAdd(fid,.4);trustAdd(fid,.3);remember(fid,'rifugio','')}
 L.push('Aspetti in silenzio finché tutto tace.');note('Ti nascondi '+where+'. La pattuglia passa senza fermarsi.');openPanel(cvx('Nascosto',L))}
function hideTry(id){const home=S.fl.hm&&S.fl.hm.b===id,own=inBld(id)||[];let fid=null,best=0;for(const i of own){const v=Math.max(S.npc[i].fr||0,S.npc[i].trust||0);if(v>best){best=v;fid=i}}
 if(home){hideNow('a casa tua',null);return false}
 if(fid&&best>=2){S.fl.hidLog=S.fl.hidLog||{};const Lg=(S.fl.hidLog[fid]=(S.fl.hidLog[fid]||[]).filter(d=>day()-d<10));if(Lg.length>=2){say(NPCD[fid].n+' scuote la testa: «Basta. Non posso rischiare ancora per te.»');return false}Lg.push(day());hideNow('da '+NPCD[fid].n,fid);return false}
 say(own.length?'Ti guardano e ti chiudono la porta: «Non voglio guai con la polizia.»':'La porta è chiusa a chiave.');return false}
function firstRunHint(){try{if(localStorage.getItem('ll.hint1'))return false;localStorage.setItem('ll.hint1','1');return true}catch(e){return true}}
try{document.getElementById('iv').textContent=GAME_VERSION}catch(e){}

//#### MODULO: TETTI 2: la vita lassù ####
const RHEIST={pegni:{n:'il banco dei pegni'},emporio:{n:'l’emporio'},rigattiere:{n:'il rigattiere'}},RKINDS=['colombaia','cassetta','panni','orologio','giornale','gatto'];
const rt=()=>S.fl.rt=S.fl.rt||{},rtTaken=(b,k,n)=>rt()[b.id+':'+k]!==undefined&&day()-rt()[b.id+':'+k]<(n||25);
function ensureRoof(b){if(b._rd)return b._rd;const R=rngf(idn(b.id)+991),d={items:[],hatch:null,stash:null};b._rd=d;if(!b.ladder)return d;const r=roofRect(b),lw=r[2]-r[0];
 if(R()<.5&&lw>70){const k=RKINDS[Math.floor(R()*RKINDS.length)];let x=r[0]+16+R()*(lw-32);if(Math.abs(x-b.ladder.x)<22)x-=30;if(Math.abs(x-(b.x+b.w*.35))<26||Math.abs(x-(b.x+b.w*.5))<22)x+=36;d.items.push({k,x:clamp(x,r[0]+10,r[2]-10),y:r[3]-4})}
 if(RHEIST[b.id])d.hatch={x:b.x+b.w*.5,y:r[3]-4};d.stash={x:b.x+22,y:r[3]-4};return d}
function curRoof(){const p=S.p;if(!p.roof)return null;for(const b of BLD){if(!b.ladder)continue;const r=roofRect(b);if(p.x>=b.x+3&&p.x<=b.x+b.w-3&&p.y>=r[1]&&p.y<=r[3])return b}return null}
const ownRoof=b=>!!(b&&S.fl.hm&&S.fl.hm.b===b.id);
function drawRoofItems(c,now){const p=S.p;for(const b of BLD){if(!b.ladder||Math.abs(b.x+b.w/2-p.x)>b.w/2+420||Math.abs(b.y-p.y)>420)continue;const d=ensureRoof(b);
 for(const it of d.items){if(rtTaken(b,it.k))continue;const x=it.x,y=it.y;c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(x+2,y+2,8,2.6,0,0,6.3);c.fill();
  if(it.k==='colombaia'){c.fillStyle='#6a4a30';c.fillRect(x-8,y-9,16,9);c.fillStyle='#4a3220';c.beginPath();c.moveTo(x-9,y-9);c.lineTo(x,y-14);c.lineTo(x+9,y-9);c.closePath();c.fill();c.fillStyle='#1a1008';c.fillRect(x-2,y-6,4,5);c.fillStyle='#d8d4cc';for(let i=0;i<3;i++){const w=Math.sin(now/300+i*2)*1.2;c.beginPath();c.ellipse(x-12+i*8,y+1+w*.4,2.6,1.7,0,0,6.3);c.fill()}}
  else if(it.k==='cassetta'){c.fillStyle='#5a4128';c.fillRect(x-6,y-7,12,7);c.fillStyle='#7a5a38';c.fillRect(x-6,y-7,12,2);c.fillStyle='#2a2a2a';c.fillRect(x-.8,y-7,1.6,7)}
  else if(it.k==='panni'){c.strokeStyle='#33302a';c.lineWidth=1;c.beginPath();c.moveTo(x-12,y-10);c.lineTo(x-12,y);c.moveTo(x+12,y-10);c.lineTo(x+12,y);c.moveTo(x-12,y-9);c.lineTo(x+12,y-9);c.stroke();[['#e8e0d0',-8],['#a8362a',-1],['#4a6a8a',6]].forEach(q=>{const sw=Math.sin(now/500+q[1])*.8;c.fillStyle=q[0];c.fillRect(x+q[1],y-8,5+sw*.4,8)})}
  else if(it.k==='orologio'){c.fillStyle='#d2aa55';c.beginPath();c.arc(x,y-2,2.6,0,6.3);c.fill();if(Math.sin(now/400)>.6){c.fillStyle='rgba(255,255,255,.9)';c.fillRect(x-.5,y-6,1,3)}}
  else if(it.k==='giornale'){c.fillStyle='#e8e2d0';c.save();c.translate(x,y-2);c.rotate(.2);c.fillRect(-6,-4,12,8);c.fillStyle='#555';c.fillRect(-4,-2,8,1);c.fillRect(-4,0,8,1);c.restore()}
  else if(it.k==='gatto'){const sw=Math.sin(now/600)*2;c.fillStyle='#3a3836';c.beginPath();c.ellipse(x,y-3,5,3,0,0,6.3);c.fill();c.beginPath();c.arc(x+5,y-5,2.4,0,6.3);c.fill();c.strokeStyle='#3a3836';c.lineWidth=1.4;c.beginPath();c.moveTo(x-5,y-3);c.quadraticCurveTo(x-10,y-6+sw,x-8,y-9);c.stroke()}}
 if(d.hatch){const h=d.hatch;c.fillStyle='rgba(0,0,0,.3)';c.fillRect(h.x-7,h.y-3,16,8);c.fillStyle='#3a3c40';c.fillRect(h.x-8,h.y-8,16,9);c.fillStyle='#5a5c62';c.fillRect(h.x-7,h.y-7,14,7);c.fillStyle='#d2aa55';c.fillRect(h.x+4,h.y-5,2,3);c.strokeStyle='#1c1e22';c.lineWidth=.8;c.strokeRect(h.x-7.5,h.y-7.5,15,8)}
 if(ownRoof(b)){const s=d.stash;c.fillStyle='rgba(0,0,0,.3)';c.fillRect(s.x-5,s.y-1,12,4);c.fillStyle='#4a4e54';c.fillRect(s.x-6,s.y-7,12,7);c.fillStyle='#6a6e74';c.fillRect(s.x-6,s.y-7,12,2);c.fillStyle='#d2aa55';c.fillRect(s.x-1,s.y-4,2,2.4)}}}
function stashPanel(b){const st=S.fl.stash=S.fl.stash||0,o=[10,50,100,500].map(a=>btn('Nascondi '+fmt(a),()=>{if(S.p.money<a)return stashPanel(b);S.p.money-=a;S.fl.stash+=a;return stashPanel(b)},S.p.money<a));o.push(btn('Riprendi tutto',()=>{S.p.money+=S.fl.stash;S.fl.stash=0;return stashPanel(b)},!st),btn('Chiudi',()=>null));return cvx('Cassetta sul tetto',['Una cassetta di latta nascosta dietro il camino, chiusa con un lucchetto.','Nascosti qui, i tuoi soldi non dipendono da nessuna banca: nelle brutte stagioni, c’è chi li tiene così.','Dentro: '+fmt(st)+' · In tasca: '+fmt(S.p.money)],o)}
function roofItemAct(b,it){const k=it.k,tk=()=>{rt()[b.id+':'+k]=day()};
 if(k==='colombaia')return{l:'Guardare i piccioni',f:()=>{tk();adv(5,false);const U=LEADS.filter(l=>!know()[l[1]]&&day()>=l[0]);if(U.length&&Math.random()<.35){const l=U[Math.floor(Math.random()*U.length)];know()[l[1]]=day();note('Hai annotato un nome dal bigliettino.');return openPanel(cvx('Piccionaia',['Uno dei piccioni ha un anello alla zampa con un bigliettino arrotolato. Dentro, una riga a matita: «'+l[2].split('.')[0]+'.»'],[]))}openPanel(cvx('Piccionaia',[pk(['I piccioni tubano e si spostano senza paura. Qualcuno li alleva per mandare messaggi, da queste parti.','Un piccione ti becca il bordo della scarpa. Sul tetto c’è un odore di granaglie e di legno bagnato.'])],[]))}};
 if(k==='cassetta')return{l:'Aprire la cassetta dimenticata',f:()=>{tk();const r=Math.random();if(r<.55){const a=8+Math.floor(Math.random()*24);S.p.money+=a;return openPanel(cvx('Cassetta',['Dentro, in un vecchio fazzoletto, trovi '+fmt(a)+'.'],[]))}if(r<.85){lootRoll(1,'pick');return openPanel(cvx('Cassetta',['Sotto degli stracci c’era qualcosa che brilla.'],[]))}openPanel(cvx('Cassetta',['Solo stracci, un ragno e un tappo di bottiglia.'],[]))}};
 if(k==='panni')return{l:'Prendere una camicia dai panni stesi',f:()=>{tk();ensureWd();if(!S.p.own.camicia_sbiadita){S.p.own.camicia_sbiadita=1;note('Hai preso una camicia. Il bucato di qualcun altro.')}else note('I panni sono ancora bagnati: non prendi niente.');if(Math.random()<.2){S.heat=clamp(S.heat+2,0,100);say('Una vecchia urla da una finestra: «Ladro!»')}}};
 if(k==='orologio')return{l:'Raccogliere l’orologio',f:()=>{tk();S.p.loot=S.p.loot||[];S.p.loot.push({n:'Orologio da taschino',v:40+Math.floor(Math.random()*30),d:day(),src:'tetto'});note('Un orologio da taschino, caduto a qualcuno. Vale qualcosa.')}};
 if(k==='giornale')return{l:'Leggere il giornale vecchio',f:()=>{tk();openPanel(paperMenu(Math.max(0,day()-3-Math.floor(Math.random()*7))))}};
 if(k==='gatto')return{l:'Accarezzare il gatto',f:()=>{tk();S.p.energy=clamp(S.p.energy+2,0,100);openPanel(cvx('Gatto',['Il gatto ti si struscia sulla gamba, poi si stende al sole. Per un attimo ti dimentichi dei guai.'],[]))}};return null}
function heistGo(b){const H=RHEIST[b.id],d=day(),h=hour();rt().hz=rt().hz||{};
 if(!(h>=22||h<5)){say('Di giorno ti vedrebbero da tutta la strada. Aspetta la notte.');return}
 if(rt().hz[b.id]!==undefined&&d-rt().hz[b.id]<6){say('Hanno cambiato il chiavistello da poco: non è il momento.');return}
 openPanel(cvx('La botola',['Una botola di ferro con un chiavistello arrugginito. Sotto, il buio del retrobottega di '+H.n+'.'],[btn('Forzarla in fretta con un attrezzo (rumoroso)',()=>heistRun(b,1)),btn('Scassinarla con pazienza (lento)',()=>heistRun(b,0)),btn('Lasciar perdere',()=>null)]))}
function heistRun(b,noisy){rt().hz[b.id]=day();startAct({label:noisy?'Forzi la botola…':'Scassini la botola con pazienza…',min:noisy?25:60,sec:noisy?9:16,fx:{energy:10},pay:0,k:'botola',a:{noisy,id:b.id}});return null}
function roofSpot(b){const p=S.p,d=ensureRoof(b),near=(o,r)=>o&&Math.hypot(o.x-p.x,o.y-p.y)<(r||30);
 for(const it of d.items)if(!rtTaken(b,it.k)&&near(it)){const a=roofItemAct(b,it);if(a)return a}
 if(d.hatch&&near(d.hatch))return{l:'Esamina la botola',f:()=>heistGo(b)};
 if(ownRoof(b)&&near(d.stash)){return{l:'Cassetta nascosta',f:()=>openPanel(stashPanel(b))}}
 if(ownRoof(b)&&!CHASE&&(hour()>=20||hour()<6)&&Math.hypot(b.x+b.w*.35-p.x,(roofRect(b)[3]-3)-p.y)<22)return{l:'Dormire all’aperto',f:()=>roofSleep()};
 const W=S.fl.watch;if(W&&W.on&&W.called&&!W.warned&&W.cop){const n=S.npc[W.cop];if(Math.hypot(n.x-BI.bar.door[0],n.y-BI.bar.door[1])<420)return{l:'Fischia per avvisare Nino',f:()=>watchWhistle()}}
 return null}
function roofSleep(){adv(240,false);const w=wet()>.3;S.p.energy=clamp(S.p.energy+(w?10:28),0,100);S.p.health=clamp(S.p.health+(w?-4:3),0,100);S.p.hyg=clamp(S.p.hyg-4,0,100);openPanel(cvx('Sul tetto',[w?'La pioggia ti sveglia più volte. Ti alzi infreddolito e con le ossa rotte.':'Dormi sotto le stelle, sul tetto ancora tiepido di sole. Ti svegli con i primi rumori della città.'],[]))}
(function(){const _n2=nearTarget;nearTarget=function(){if(!INT){const p=S.p;if(p.roof){const b=curRoof();if(b){let nearL=false;for(const c of BLD)if(c.ladder&&Math.hypot(c.ladder.top[0]-p.x,c.ladder.top[1]-p.y)<20)nearL=true;const a=roofSpot(b);if(a&&(!nearL||/Fischia/.test(a.l)))return a}}
  else{const W=S.fl.watch;if(W&&W.on&&W.called&&!W.warned&&W.cop){const n=S.npc[W.cop];if(Math.hypot(n.x-BI.bar.door[0],n.y-BI.bar.door[1])<180&&Math.hypot(p.x-BI.bar.door[0],p.y-BI.bar.door[1])<400)return{l:'Fischia per avvisare Nino',f:()=>watchWhistle()}}}}return _n2()}})();
function watchStart(){const bar=BI.bar,cand=BLD.filter(b=>b.ladder&&b.id!=='bar').sort((a,c)=>Math.hypot(a.door[0]-bar.door[0],a.door[1]-bar.door[1])-Math.hypot(c.door[0]-bar.door[0],c.door[1]-bar.door[1]))[0];S.fl.watch={on:1,t0:S.t,until:S.t+120,called:0,warned:0,cop:null,at:S.t+25+Math.floor(Math.random()*45),roofB:cand?cand.id:null};return ex('Nino','Palo dal tetto',['Nino ti indica la scala di ferro del palazzo accanto: «Sali lassù. Se vedi una pattuglia che si avvicina, fischia forte. Hai due ore.»','Dal tetto vedi arrivare gli agenti da lontano; da terra li noti tardi.'],[])}
function watchWhistle(){const W=S.fl.watch;W.warned=1;note('Hai fischiato forte. Dal retro del bar senti uno scalpiccio e un baccano di sedie.');say('Fischi forte. Nino capisce.')}
function watchTick(){const W=S.fl.watch;if(!W||!W.on)return;const door=BI.bar.door;
 if(!W.called&&S.t>=W.at){const id=Math.random()<.5?'doyle':'brannigan',c=COP[id];if(c&&c.mode!=='chase'){c.mode='respond';c.rx=door[0];c.ry=door[1];c.rt=0;W.cop=id;W.called=1}}
 if(W.called&&W.cop){const n=S.npc[W.cop],d=Math.hypot(n.x-door[0],n.y-door[1]);if(d<75){if(W.warned){S.p.money+=45;S.cnt.earned+=45;trustAdd('nino',1.2);S.st.astuzia+=.3;S.fl.watch=null;COP[W.cop].mode='patrol';note('La pattuglia entra, annusa il bancone e non trova niente. Nino ti paga 45¢ e un caffè.')}else{trustAdd('nino',-1.5);S.heat=clamp(S.heat+10,0,100);S.fl.watch=null;COP[W.cop].mode='patrol';note('La pattuglia piomba nel bar mentre sei distratto. Nino perde una cassa di roba e la pazienza.')}return}}
 if(S.t>=W.until){if(!W.called){S.p.money+=35;S.cnt.earned+=35;trustAdd('nino',.6);note('Serata tranquilla: nessuna pattuglia. Nino ti paga 35¢.')}S.fl.watch=null}}
(function(){const _nj=nightJobs;nightJobs=function(){const c=_nj();if(c&&c.opts&&c.opts[0]){c.opts[0]=btn('Fare da palo dal tetto accanto (2 ore, 35¢ o più)',()=>{const d=day();if(S.fl['nj'+d+'p'])return ex('Nino','Palo',['«Per stasera basta così, ragazzo. Ti ho già dato da fare.»'],[]);if(S.fl.watch&&S.fl.watch.on)return ex('Nino','Palo',['«Sei già di guardia, non fare lo sciocco.»'],[]);S.fl['nj'+d+'p']=1;return watchStart()})}return c}})();
function roofDate(id){const d=NPCD[id],r=rom(id);S.fl.rdate=S.fl.rdate||{};S.fl.rdate[id]=day();adv(90,false);return cvx('Sul tetto con '+d.n,['Salite per la scala di ferro, lei con la gonna stretta in una mano. Il tetto è ancora tiepido. Sotto, Ashport accende le sue finestre una a una: gialle, arancio, qualcuna blu.','Il tram suona la campanella lontano, dal porto sale l’odore di sale e di catrame. '+d.n+' si siede accanto a te.'],[btn('Restare in silenzio, ad ascoltare la città',()=>{r.pts+=2;frAdd(id,.6);return ex(d.n,'In silenzio',['Dopo un po’ appoggia la testa sulla tua spalla. Nessuno dei due parla. «Mi piace stare qui con te.»'],[])}),btn('Parlarle di quello che vorresti, un giorno',()=>{const ok=Math.random()<clamp(.45+aspetto()/200+(S.npc[id].fr||0)*.04,.3,.85);if(ok){r.pts+=3.5;frAdd(id,.9);return ex(d.n,'Il futuro',['Le dici di una casa, di un lavoro che non faccia paura, di una chiesa piena di parenti. Ti ascolta senza interromperti. «Anch’io, sai?»'],[])}r.pts-=.3;return ex(d.n,'Il futuro',['Ti guarda con un sorriso un po’ triste. «Non fare promesse che non sai mantenere.»'],[])})])}
(function(){const _rm=romMenu;romMenu=function(id){const c=_rm(id);const r=rom(id),h=S.fl.hm&&BI[S.fl.hm.b];if(c&&c.opts&&r.st==='fidanzata'&&h&&h.ladder&&hour()>=19&&hour()<23.5&&!(S.fl.rdate&&day()-(S.fl.rdate[id]||-9)<3)){const L=c.opts.pop();c.opts.push(btn('Salire sul tetto di casa a guardare le luci',()=>roofDate(id)),L)}return c}})();

//#### MODULO: TETTI 3: pedinamento e imboscata ####
NPCD.bersaglio={n:'Un uomo in cappotto grigio',r:'sconosciuto',tone:'sospettosa',st:{coat:'#6a6a70',hair:'#2a2a2a',skin:'#d9a87c',pants:'#26262c',hat:'#3a3a3e',band:'#1c1c1c',build:1.05},sch:[[0,'casaH']]};
const RNOW=()=>window.__fakeNow||performance.now(),TL=()=>S.fl.tl,stopPt=s=>s.b?BI[s.b].door:s.pt;
function tailUI(on,txt,sus){let e=document.getElementById('tailui');if(!e){e=document.createElement('div');e.id='tailui';e.style.cssText='position:fixed;top:122px;left:50%;transform:translateX(-50%);z-index:50;background:rgba(20,15,10,.92);border:1px solid #8a6d32;border-radius:8px;padding:5px 10px;font:12px Georgia,serif;color:#efe4c8;min-width:170px;text-align:center;pointer-events:none';e.innerHTML='<div id="tuT"></div><div style="height:6px;background:#0009;border-radius:3px;margin-top:4px;overflow:hidden"><b id="tuB" style="display:block;height:100%;width:0"></b></div>';document.body.appendChild(e)}
 e.style.display=on?'block':'none';if(on){document.getElementById('tuT').textContent=txt;const b=document.getElementById('tuB');b.style.width=Math.round(sus)+'%';b.style.background=sus<40?'#7a9a4a':sus<75?'#c8a24a':'#b04a3a'}}
function tailStart(kind,partner){const A=pickShops(kind==='tail'?3:2);if(A.length<(kind==='tail'?3:2))return null;let route,qb=null;
 if(kind==='tail')route=A.map(b=>({b:b.id}));else{const cand=BLD.filter(b=>b.ladder&&b.id!==A[0].id&&b.id!==A[1].id&&Math.hypot(b.ladder.base[0]-A[0].door[0],b.ladder.base[1]-A[0].door[1])>180&&Math.hypot(b.ladder.base[0]-A[0].door[0],b.ladder.base[1]-A[0].door[1])<700);qb=cand[Math.floor(Math.random()*cand.length)];if(!qb)return null;route=[{b:A[0].id},{pt:[qb.ladder.base[0]-2,qb.ladder.base[1]+16],pass:1},{b:A[1].id}]}
 S.fl.tl={on:1,kind,route,i:0,ph:'in',sus:0,t0:S.t,lb:0,nextLb:RNOW()+9000,lostT:0,qb:qb&&qb.id,last:RNOW(),partner:partner||null,sig:0};S.npc.bersaglio.in=route[0].b;return S.fl.tl}
function tailEnd(res,msg){const T=TL();if(!T)return;const n=S.npc.bersaglio;T.on=0;n.in=T.route[T.route.length-1].b;n.pk=null;S.fl.tailRep={res,kind:T.kind,dest:BI[T.route[T.route.length-1].b].n.replace(/ ·.*/,''),pay:T.pay||0};tailUI(false);if(msg)note(msg);
 const pr=S.fl.partner;if(pr){const m=S.npc[pr.id];m.roofP=0;m.inv=null;S.fl.partner=null}}
function tailTick(){const T=TL();if(!T||!T.on){tailUI(false);return}const n=S.npc.bersaglio,p=S.p,now=RNOW(),dt=Math.min(.12,Math.max(0,(now-T.last)/1000));T.last=now;
 if(T.ph==='in'){const d0=BI[T.route[0].b].door;n.in=T.route[0].b;if(Math.hypot(p.x-d0[0],p.y-d0[1])<340||S.t-T.t0>45){T.ph='go';T.i=1;n.in=null;n.x=d0[0];n.y=d0[1];n.pk=null;n.px=n.x;n.py=n.y}tailUI(true,T.kind==='tail'?'Pedini: in attesa che esca…':'Appostamento: in attesa del debitore…',0);return}
 const st=T.route[T.i],pt=stopPt(st),dn=Math.hypot(n.x-pt[0],n.y-pt[1]);
 if(T.ph==='go'&&dn<(st.pass?14:16)){if(st.pass){T.i++;n.pk=null}else if(T.i===T.route.length-1){n.in=st.b;n.pk=null;const dd=Math.hypot(p.x-pt[0],p.y-pt[1]);if(T.kind==='amb'){tailEnd(0,'Il debitore è entrato nel suo negozio senza che tu abbia agito.');return}tailEnd(dd<420?2:1,dd<420?'Lo hai visto entrare: '+BI[st.b].n.replace(/ ·.*/,'')+'. Torna da Salvo a riferire.':'È entrato in un edificio, ma eri troppo lontano per esserne sicuro. Torna da Salvo.');return}else{T.ph='stand';T.until=now+(16+Math.random()*14)*1000}}
 if(T.ph==='stand'&&now>=T.until){T.ph='go';T.i++;n.pk=null}
 const fx=n.x-(n.px||n.x),fy=n.y-(n.py||n.y);if(Math.hypot(fx,fy)>.5){n.fx=fx;n.fy=fy}n.px=n.x;n.py=n.y;
 if(now>T.nextLb){T.lb=now+1300;T.nextLb=now+(9000+Math.random()*5000)}
 const d=Math.hypot(n.x-p.x,n.y-p.y),ahead=(n.fx||0)*(p.x-n.x)+(n.fy||0)*(p.y-n.y)>0,looking=T.lb>now||T.ph==='stand'&&Math.floor(now/2500)%3===0;let vis=false;
 if(p.roof)vis=d<36;else vis=d<55||(d<190&&los(n.x,n.y,p.x,p.y)&&(ahead||looking));
 T.sus=clamp(T.sus+(vis?dt*(d<55?58:36):-dt*9),0,100);
 if(d>520){T.lostT+=dt}else T.lostT=0;
 if(T.sus>=100){tailEnd(0,T.kind==='tail'?'Si è girato di colpo e ti ha guardato negli occhi. Ti ha notato: l’uomo si allontana in fretta.':'Il debitore ti ha visto: cambia strada e sparisce.');say2(n,pk(['Ehi, tu! Mi segui?','Chi sei? Che vuoi?']),2.4);return}
 if(T.lostT>10){tailEnd(0,'Hai perso le sue tracce.');return}
 tailUI(true,(T.kind==='tail'?'Pedinamento':'Appostamento')+' · sospetto '+Math.round(T.sus)+'%'+(vis?' · ti vede!':''),T.sus)}
(function(){const _w=want;want=function(id){const n=S.npc[id];if(n&&n.roofP)return{key:'rp',in:null,pt:[n.x,n.y]};const T=TL();if(id==='bersaglio'&&T&&T.on){const st=T.route[T.i];if(T.ph==='in')return{key:'bin',in:T.route[0].b,pt:BI[T.route[0].b].door};if(T.ph==='stand')return{key:'bst'+T.i,in:null,pt:[n.x,n.y]};return{key:'bgo'+T.i,in:null,pt:stopPt(st)}}return _w(id)}})();
function partnerTick(){const pr=S.fl.partner;if(!pr)return;const n=S.npc[pr.id],p=S.p;if(n.roofP&&p.roof){n.in=null;n.x=p.x-16;n.y=p.y+1;n.path=[];n.pk='rp'}else if(n.roofP&&!p.roof)n.roofP=0}
(function(){const _ru=roofUp,_rd=roofDown;roofUp=function(b){const r=_ru(b),pr=S.fl.partner;if(S.p.roof&&pr){const n=S.npc[pr.id];n.roofP=1;n.in=null;n.inv=null}return r};roofDown=function(b){const pr=S.fl.partner;_rd(b);if(pr){const n=S.npc[pr.id];n.roofP=0;n.x=b.ladder.base[0]+14;n.y=b.ladder.base[1]+3;n.pk=null;n.inv={until:S.t+400,follow:true}}}})();
function ambushGo(){const T=TL(),pr=T.partner,n=S.npc[pr],d=NPCD[pr];T.sig=1;const base=.42+(pr==='toro'?.25:.05+(n.fr||0)*.04)+(T.sus<40?.18:0)+S.p.str/400+S.st.freddo*.02,ok=Math.random()<clamp(base,.15,.9);
 const q=BLD.find(b=>b.id===T.qb);S.p.roof=null;S.p.x=q.ladder.base[0];S.p.y=q.ladder.base[1];P.path=[];JOY.x=JOY.y=0;n.roofP=0;n.x=q.ladder.base[0]+14;n.y=q.ladder.base[1]+3;n.inv=null;n.pk=null;
 if(ok){T.pay=60;S.p.money+=60;S.fl.owe={a:35,until:day()+3};trustAdd(pr,.5);frAdd(pr,.6);tailEnd(2,'');openPanel(cvx('L’imboscata',[d.n+' scende per primo e gli sbarra la strada. Tu lo chiudi alle spalle.','L’uomo impallidisce e svuota le tasche: '+fmt(60)+'. «Tornerò a pagare il resto, lo giuro.»','La tua parte è di 25¢; i 35¢ di Salvo vanno consegnati entro tre giorni.'],[]))}
 else{gHurt(8,10);trustAdd(pr,-.3);tailEnd(0,'');openPanel(cvx('L’imboscata',['Scendete di corsa, ma il debitore è più svelto: spinge un banco tra voi e scappa nel vicolo.','Sbatti contro lo spigolo di un barile. '+d.n+' impreca e si massaggia il braccio.'],[]))}}
(function(){const _n3=nearTarget;nearTarget=function(){if(!INT){const T=TL(),p=S.p;if(T&&T.on&&T.kind==='amb'&&p.roof&&!T.sig&&T.ph==='go'){const q=BLD.find(b=>b.id===T.qb),n=S.npc.bersaglio,qp=stopPt(T.route[1]);if(q&&curRoof()&&curRoof().id===q.id&&Math.hypot(n.x-qp[0],n.y-qp[1])<150&&T.i>=1)return{l:'Dai il segnale a '+NPCD[T.partner].n.replace(/^(Maestro|Signor)\s*/,''),f:()=>ambushGo()}}}return _n3()}})();
(function(){const _ts=TK.salvo;TK.salvo=function(){const c=_ts();if(!c||!c.opts)return c;const R=S.fl.tailRep,T=TL();
 if(R){c.opts.unshift(btn(R.kind==='tail'?'Riferire sul pedinamento':'Riferire sull’imboscata',()=>{S.fl.tailRep=null;const pay=R.res===2?(R.kind==='tail'?45:25):R.res===1?20:0;S.p.money+=pay;S.cnt.earned+=pay;trustAdd('salvo',R.res===2?.7:R.res===1?.1:-.5);S.cred=Math.max(0,S.cred+(R.res===2?2:R.res===1?0:-1));remember('salvo','missione_'+R.res,R.kind);return ex('Salvo','Il rapporto',[R.res===2?(R.kind==='tail'?'«È entrato da '+R.dest+'. Bene. Mi serviva sapere proprio questo.» Ti lancia '+fmt(pay)+'.':'«Il debitore ha pagato. Un lavoro pulito.»'+(pay?' Ricevi '+fmt(pay)+'.':'')):R.res===1?'«Non sai dove sia entrato con certezza. Mezzo lavoro, mezza paga.» Ti lancia '+fmt(pay)+'.':'«Ti ha visto, o ti sei perso. Mi fai perdere tempo.»'],[])}))}
 if(S.fl.owe&&S.p.money>=S.fl.owe.a)c.opts.unshift(btn('Consegnare la parte di Salvo ('+fmt(S.fl.owe.a)+')',()=>{S.p.money-=S.fl.owe.a;S.fl.owe=null;trustAdd('salvo',.5);return ex('Salvo','La parte',['Salvo conta i soldi senza alzare gli occhi. «Preciso. Mi piace.»'],[])}));
 if(!T||!T.on){if(S.rank>=1&&!R&&S.fl.tailDay!==day())c.opts.push(btn('Chiedere un incarico: pedinare un uomo',()=>{const t=tailStart('tail');if(!t)return ex('Salvo','Pedinamento',['«Oggi non c’è nessuno da seguire. Torna domani.»'],[]);S.fl.tailDay=day();return ex('Salvo','Pedinamento',['«C’è un uomo che esce da '+BI[t.route[0].b].n.replace(/ ·.*/,'')+' e va in giro per commissioni. Voglio sapere dove entra per ultimo. Non farti vedere, non farti ricordare.»','«Tienilo d’occhio da lontano. Se si gira, fatti trovare a guardare una vetrina. Ricordati: dall’alto non ti vede.»'],[])}));
  const part=(S.fl.vouchToro||(S.npc.toro&&(S.npc.toro.fr||0)>=1.5))?'toro':(gA().st==='alleato'?'gino':null);
  if(S.rank>=2&&part&&!R&&!S.fl.owe&&S.fl.tailDay!==day())c.opts.push(btn('Incarico di coppia: appostamento sul tetto con '+NPCD[part].n.replace(/^(Maestro|Signor)\s*/,''),()=>{const t=tailStart('amb',part);if(!t)return ex('Salvo','Appostamento',['«Per oggi niente.»'],[]);S.fl.tailDay=day();S.fl.partner={id:part};const n=S.npc[part];n.in=null;n.x=S.p.x+14;n.y=S.p.y+3;n.pk=null;n.inv={until:S.t+500,follow:true};return ex('Salvo','Appostamento',['«Un debitore passa ogni sera da un vicolo dietro '+BI[t.qb].n.replace(/ ·.*/,'')+'. Salite sul tetto, voi due, e quando passa lo prendete. '+NPCD[part].n.replace(/^(Maestro|Signor)\s*/,'')+' farà la parte brutta, tu la parte furba.»','«Non farti vedere prima del momento. E ricordati: si scende quando passa sotto la scala.»'],[])}))}
 return c}})();
(function(){const _fs=fenceSell;fenceSell=function(i,p){const it=(S.p.loot||[])[i];if(it&&it.src==='pegni')return ex('Bianchi','Questa roba…',['Bianchi prende l’oggetto tra le dita e ammutolisce. Poi sorride, freddo.','«Questo è mio. L’ho venduto io, due settimane fa… e mi è stato rubato ieri notte.»'],[btn('Esci',()=>{trustAdd('bianchi',-2);S.heat=clamp(S.heat+10,0,100);S.p.loot.splice(i,1);note('Bianchi sa chi è stato. Non ti aiuterà più, e ti ha tolto la refurtiva.');return null})]);return _fs(i,p)}})();
function roofTick2(){tailTick();partnerTick()}
//#### MODULO: FAMIGLIA: la scalata nella malavita ####
const FZ={ovest:'Molo e Porto',centro:'Piazza Vecchia',est:'Quartiere Est'},ZMAP={pensione:'ovest',rigattiere:'ovest',pegni:'ovest',bar:'centro',officina:'centro',ristorante:'centro',panetteria:'est',emporio:'est',giornale:'est'},zoneOf=b=>ZMAP[b.id]||(b.x<860?'ovest':b.x<1460?'centro':'est'),NOPIZZO=['banca','agenzia','chiesa','circolo','ambulatorio','magazzino','benzinaio','palestra','biliardi'];
const PAYZ={bar:30,panetteria:20,rigattiere:18,emporio:28,pegni:35,officina:26,giornale:16,ristorante:60};
const zShops=z=>BLD.filter(b=>b.it&&b.door&&zoneOf(b)===z&&!NOPIZZO.includes(b.id)),zYield=z=>zShops(z).reduce((s,b)=>s+(PAYZ[b.id]||20),0);
const BIZ={cantina:{n:'Cantina clandestina',c:600,p:140,risk:.14,why:'liquore servito di nascosto'},scommesse:{n:'Giro di scommesse',c:800,p:180,risk:.08,why:'puntate su cavalli e incontri'},usura:{n:'Prestiti a usura',c:500,p:120,risk:.06,why:'soldi prestati a chi non ha altre porte'},contrabbando:{n:'Contrabbando via mare',c:1500,p:450,risk:.2,why:'casse di liquore dal porto ai locali'},facciata:{n:'Impresa di facciata (ghiaccio e trasporti)',c:2500,p:300,risk:.03,why:'lava i soldi e abbassa i sospetti'}};
const CNAMES=['Mimmo','Carmine','Tano','Ciro','Sasà','Nunzio','Pepé','Rocco','Totò','Gaetano','Mario','Luigi','Enzo','Peppino'];
for(let i=1;i<=6;i++)NPCD['uomo'+i]={n:'Uomo della famiglia',r:'uomo della famiglia',tone:'rude',st:{coat:['#2a2a30','#3a2a2a','#2a3340'][i%3],hair:'#1a1410',skin:'#d9a87c',pants:'#1e1e24',hat:['#2a2a2e','#3a3430'][i%2],band:'#1c1c1c',build:1.08},sch:[[0,'casaH']]};
function fam(){let f=S.fl.fam;if(!f){f=S.fl.fam={zones:{ovest:'salvo',centro:'salvo',est:'kelly'},crew:[],biz:{},till:0,lastWeek:day(),tension:5,pending:[],war:{stage:0},proof:{tail:0,amb:0},copWeeks:0,cop:0,fate:null,log:[],evAt:{},ambush:0,round:-9,mood:{ovest:1,centro:1,est:1},wk:0,epi:0}}famSync();return f}
function famSync(){const f=S.fl.fam;if(!f)return;for(let i=1;i<=6;i++){const id='uomo'+i,m=f.crew.find(c=>c.id===id);NPCD[id].n=m?m.n:'Uomo della famiglia';NPCD[id].sch=m?[[0,'casaH'],[13,'biliardi'],[23,'casaH']]:[[0,'casaH']]}}
function famPower(){const f=fam();let s=S.p.str/20+S.p.box/20+S.st.freddo;for(const m of f.crew)s+=(m.f+m.a/2)*(m.loy/100+.5);return s}
const own=z=>fam().zones[z]==='player',nOwn=()=>Object.keys(FZ).filter(own).length,nBiz=()=>Object.keys(fam().biz).length;
function famLog(t){const f=fam();f.log.unshift('Giorno '+day()+': '+t);if(f.log.length>14)f.log.pop()}
function famWeek(){const f=fam();f.lastWeek=day();f.wk++;let inc=0,txt=[];const cut=f.fate==='tradito'?0:f.fate==='consigliere'?.1:S.rank>=6&&!f.fate?0:.3;
 for(const z in FZ)if(own(z)){inc+=Math.round(zYield(z)*clamp(1-f.tension/170,.55,1)*(f.mood[z]||1)*(f.round>=day()-7?1.15:1))}
 let bz=0;for(const k in f.biz){const B=BIZ[k];let p=B.p;if(Math.random()<B.risk*(f.cop?.4:1)){p=0;f.pending.push({id:'retata',k})}bz+=p}
 inc+=bz;const salvo=Math.round(inc*cut);const wages=f.crew.length*12,bribe=f.cop?60:0;f.till+=inc-salvo;
 const due=wages+bribe;if(f.till>=due){f.till-=due;if(bribe){f.copWeeks++;S.heat=Math.max(0,S.heat-4)}for(const m of f.crew)m.loy=clamp(m.loy+2,0,100)}else{for(const m of f.crew)m.loy=clamp(m.loy-12,0,100);f.cop=0;txt.push('Non c’erano soldi per paghe e mazzette: gli uomini mugugnano.')}
 f.tension=clamp(f.tension+(f.zones.est==='kelly'?4:-3)+nBiz()*1.2+nOwn()*1.5,0,100);
 const q=[];const cand=(id,w,ok)=>{if(ok)q.push([id,w])};cand('danno',3,f.tension>15&&nOwn()>0);cand('rapporto',2,S.rank>=5&&f.crew.length>0&&f.crew.some(m=>m.loy<45));cand('salvo',2,S.rank>=5&&!f.fate&&S.rank<6);cand('federali',2,!!(f.biz.cantina||f.biz.contrabbando));cand('don',2,S.rank>=5&&(f.evAt.don===undefined||day()-f.evAt.don>20));cand('agguato',3,f.tension>40);
 for(let k=0;k<2&&q.length;k++){const tot=q.reduce((s,x)=>s+x[1],0);let r=Math.random()*tot,i=0;for(;i<q.length;i++){r-=q[i][1];if(r<=0)break}const id=q.splice(Math.min(i,q.length-1),1)[0][0];if(Math.random()<.65&&!f.pending.some(e=>e.id===id)){f.pending.push({id});if(id==='agguato')f.ambush=1;f.evAt[id]=day()}}
 famLog('incassi '+fmt(inc)+(salvo?' (a Salvo '+fmt(salvo)+')':'')+', spese '+fmt(due)+(txt.length?'. '+txt[0]:''));note('Fine settimana: nel retro della Sala Biliardi trovi il rendiconto della famiglia.')}
(function(){const _de=dailyExtras;dailyExtras=function(){_de();if(S.rank>=5&&S.fl.fam){const f=fam();if(day()-f.lastWeek>=7)famWeek()}}})();
const EV={
 danno:{t:'Qualcuno ha devastato di notte un negozio che paga la tua protezione: vetri rotti, scaffali rovesciati, un trifoglio dipinto sulla serranda.',o:[['Mandare gli uomini a rispondere',()=>{const f=fam(),w=famPower()>8+f.tension/12;if(w){f.tension=clamp(f.tension-10,0,100);S.cred+=4;return'I tuoi uomini trovano chi è stato e lo ripagano con gli interessi. Il quartiere nota la risposta.'}for(const m of f.crew)m.loy=clamp(m.loy-8,0,100);f.mood.centro=clamp(f.mood.centro-.1,.5,1.1);return'La risposta finisce male: due uomini tornano col naso rotto e senza risultati.'}],['Rimborsare il negoziante (60¢)',()=>{const f=fam();if(f.till<60)return'Non c’è abbastanza in cassa.';f.till-=60;f.mood.centro=clamp(f.mood.centro+.05,.5,1.1);return'Il negoziante apprezza: «Almeno qualcuno risponde delle proprie promesse».'}],['Far finta di niente',()=>{const f=fam();f.mood.centro=clamp(f.mood.centro-.15,.5,1.1);f.tension=clamp(f.tension+6,0,100);return'La voce che non reagisci corre in fretta. I negozianti guardano altrove quando passi.'}]]},
 retata:{t:'Una retata ha colpito uno dei tuoi affari: agenti con i manganelli e un camioncino.',o:[['Pagare Brannigan perché chiuda un occhio (150¢)',()=>{const f=fam();if(f.till<150)return'Non c’è abbastanza in cassa.';f.till-=150;f.cop=1;return'Brannigan intasca. «Una buona abitudine, per entrambi.» Da ora i controlli sono più rari.'}],['Far sparire la merce e aspettare',()=>{S.heat=clamp(S.heat+6,0,100);return'Perdi una settimana di guadagni su quell’affare.'}],['Resistere con gli uomini',()=>{const f=fam(),w=famPower()>10;S.heat=clamp(S.heat+18,0,100);if(!w){for(const m of f.crew)m.loy=clamp(m.loy-10,0,100);return'Gli agenti hanno la meglio: arrestano due uomini e il quartiere lo viene a sapere.'}return'Gli agenti si ritirano a richiamare rinforzi. Ma la polizia non lo dimenticherà.'}]]},
 rapporto:{t:'Uno dei tuoi uomini ha il muso lungo: borbotta che le paghe sono scarse e che c’è chi lo cerca per un lavoro migliore.',o:[['Dargli un extra (30¢) e parlargli',()=>{const f=fam(),m=f.crew.slice().sort((a,b)=>a.loy-b.loy)[0];if(!m)return'Non c’è più nessuno.';if(f.till<30)return'Non c’è abbastanza in cassa.';f.till-=30;m.loy=clamp(m.loy+25,0,100);return m.n+' si riscalda. «Un capo che ascolta vale più di dieci che comandano.»'}],['Fargli paura',()=>{const f=fam(),m=f.crew.slice().sort((a,b)=>a.loy-b.loy)[0];if(!m)return'Non c’è più nessuno.';m.loy=clamp(m.loy+8,0,100);for(const x of f.crew)if(x!==m)x.loy=clamp(x.loy-4,0,100);return m.n+' china la testa, ma gli altri hanno visto come tratti i tuoi.'}],['Lasciarlo andare',()=>{const f=fam(),m=f.crew.slice().sort((a,b)=>a.loy-b.loy)[0];if(!m)return'Non c’è più nessuno.';f.crew=f.crew.filter(x=>x!==m);famSync();return m.n+' se ne va. Posto libero per qualcuno più fedele.'}]]},
 salvo:{t:'Salvo ti manda a chiamare: vuole di più. «Il centro rende. Voglio il quaranta per cento.»',o:[['Pagare 100¢ extra a Salvo',()=>{const f=fam();if(f.till<100)return'Non c’è abbastanza in cassa.';f.till-=100;trustAdd('salvo',.5);return'Salvo sorride. «Sapevo di aver scelto bene.»'}],['Rifiutare con garbo',()=>{trustAdd('salvo',-1);return'Salvo ti fissa a lungo. «Ricordati chi ti ha dato quella zona.»'}]]},
 federali:{t:'Due agenti federali del Proibizionismo bussano in zona: fanno domande su casse e camion. Non sono come i poliziotti del quartiere.',o:[['Corromperli (200¢)',()=>{const f=fam();if(f.till<200)return'Non c’è abbastanza in cassa.';f.till-=200;S.heat=clamp(S.heat-6,0,100);return'Uno dei due accetta, l’altro guarda dall’altra parte. Per ora.'}],['Chiudere gli affari per una settimana',()=>{const f=fam();f.till=Math.max(0,f.till-60);return'Una settimana di silenzio. Costa meno di un processo.'}]]},
 don:{t:'Don Ettore Mancuso ti manda a dire che vorrebbe vederti a cena, nel salottino riservato da Vincenzo.',o:[['Andare a cena (150¢)',()=>{const f=fam();if(S.p.money+f.till<150)return'Non hai i soldi per presentarti come si deve.';let c=150;const a=Math.min(S.p.money,c);S.p.money-=a;c-=a;f.till-=c;trustAdd('mancuso',1.2);return'Cena lunga, poche parole. Don Ettore ti osserva più di quanto parli. «Un uomo che sa cosa fare coi soldi è un uomo che sa aspettare.»'}],['Rimandare',()=>{trustAdd('mancuso',-.4);return'«Il rispetto si dimostra con la puntualità», fa scrivere Don Ettore.'}]]},
 agguato:{t:'Gli Irlandesi di Kelly ti hanno messo gli occhi addosso: stasera, tornando a casa, qualcuno ti aspetta.',o:[['Mettere due uomini di guardia (40¢)',()=>{const f=fam();if(f.till<40||f.crew.length<2)return'Non hai abbastanza uomini o fondi.';f.till-=40;f.ambush=0;return'Per qualche sera hai la scorta. L’agguato salta.'}],['Affrontarlo da solo',()=>{fam().ambush=1;return'Sai che qualcuno ti aspetta. Stai attento a chi ti passa dietro.'}]]}};
function famEv(i){const f=fam(),e=f.pending[i];if(!e)return hqHub();const D=EV[e.id];return cvx('Questione da risolvere',[D.t],D.o.map(o=>btn(o[0],()=>{f.pending.splice(f.pending.indexOf(e),1);famSync();return ex('Esito',o[0],[o[1]()],[btn('Torna all’ufficio',()=>hqHub())])})).concat([btn('Rimandare',()=>hqHub())]))}
function hqHub(){const f=fam(),o=[];const Zs=Object.keys(FZ).map(z=>FZ[z]+': '+(f.zones[z]==='player'?'tua':f.zones[z]==='salvo'?'di Salvo':'Irlandesi')).join(' · ');
 o.push(btn('Rendiconto e cassa ('+fmt(f.till)+')',()=>hqRend()));o.push(btn('I tuoi uomini ('+f.crew.length+'/'+(S.rank>=7?6:S.rank>=6?5:3)+')',()=>hqCrew()));o.push(btn('Zone e negozi',()=>hqZone()),btn('Affari ('+nBiz()+')',()=>hqBiz()),btn('Rapporti: Don Ettore e la polizia',()=>hqRel()));
 if(f.zones.est==='kelly'&&S.rank>=5)o.push(btn('La questione degli Irlandesi',()=>hqWar()));
 o.push(btn('Verso il vertice: la promozione',()=>hqPromo()));
 for(let i=0;i<f.pending.length;i++)o.unshift(btn('Da decidere: '+EV[f.pending[i].id].t.slice(0,38)+'…',()=>famEv(i)));
 return cvx('Il retro della Sala Biliardi',['Una stanza senza finestre, odore di fumo e di cuoio. Un tavolo di quercia, registri chiusi a chiave, una radio sottovoce.',Zs,'Cassa: '+fmt(f.till)+' · Tensione con i rivali: '+Math.round(f.tension)+'/100'],o)}
function hqRend(){const f=fam();return cvx('Rendiconto',[f.log.length?f.log.slice(0,5).join('\n'):'Nessuna settimana chiusa, per ora.','Rendita attesa: zone '+fmt(Object.keys(FZ).filter(own).reduce((s,z)=>s+zYield(z),0))+' + affari '+fmt(Object.keys(f.biz).reduce((s,k)=>s+BIZ[k].p,0))+' a settimana, meno paghe e mazzette.'],[btn('Prelevare tutto dalla cassa',()=>{S.p.money+=f.till;f.till=0;return hqRend()},!f.till),btn('Versare 100¢ nella cassa',()=>{if(S.p.money<100)return hqRend();S.p.money-=100;f.till+=100;return hqRend()}),btn('Indietro',()=>hqHub())])}
function hqCrew(){const f=fam(),cap=S.rank>=7?6:S.rank>=6?5:3,o=f.crew.map((m,i)=>btn(m.n+' · forza '+m.f+' · astuzia '+m.a+' · fedeltà '+m.loy+'%',()=>cvx(m.n,['Fedeltà '+m.loy+'%. Paga '+fmt(12)+' a settimana.'],[btn('Dargli un premio (20¢)',()=>{if(f.till<20)return hqCrew();f.till-=20;m.loy=clamp(m.loy+12,0,100);return hqCrew()}),btn('Congedarlo',()=>{f.crew.splice(i,1);famSync();return hqCrew()}),btn('Indietro',()=>hqCrew())])));
 if(f.crew.length<cap){const r=srnd(day()*313+f.crew.length);for(let k=0;k<2;k++){let nmi=Math.floor(r()*CNAMES.length);while(f.crew.some(c=>c.n===CNAMES[nmi]))nmi=(nmi+1)%CNAMES.length;const nm=CNAMES[nmi]+(k?'':''),fo=1+Math.floor(r()*4),as=1+Math.floor(r()*4);o.push(btn('Assumere '+nm+' (forza '+fo+', astuzia '+as+') · 60¢',()=>{if(f.till<60)return hqCrew();const id=['uomo1','uomo2','uomo3','uomo4','uomo5','uomo6'].find(i=>!f.crew.some(c=>c.id===i));if(!id)return hqCrew();f.till-=60;f.crew.push({id,n:nm,f:fo,a:as,loy:60});famSync();return hqCrew()}))}}
 o.push(btn('Indietro',()=>hqHub()));return cvx('I tuoi uomini',['Uomini al tuo comando: '+f.crew.length+' di '+cap+'. Ognuno costa 12¢ a settimana e ti segue finché gli paghi la paga e il rispetto.','Forza complessiva: '+famPower().toFixed(1)],o)}
function hqZone(){const f=fam(),o=Object.keys(FZ).map(z=>btn(FZ[z]+' · '+(own(z)?'tua · '+fmt(zYield(z))+'/sett.':f.zones[z]==='salvo'?'di Salvo':'Irlandesi')+' · '+zShops(z).length+' negozi',()=>cvx(FZ[z],[zShops(z).map(b=>b.n.replace(/ ·.*/,'')).join(', ')||'Nessun negozio.','Rendita potenziale: '+fmt(zYield(z))+' a settimana.'],[btn('Indietro',()=>hqZone())])));
 o.push(btn('Fare il giro di riscossione di persona (3 ore)',()=>{if(!nOwn())return ex('Giro','Giro',['Non hai ancora una zona da controllare.'],[]);if(f.round===day())return ex('Giro','Giro',['Hai già fatto il giro oggi.'],[]);f.round=day();adv(180,false);for(const z in f.mood)f.mood[z]=clamp(f.mood[z]+.06,.5,1.2);S.cred+=1;S.heat=clamp(S.heat+2,0,100);return ex('Giro','Riscossione',['Passi di negozio in negozio, il cappello inclinato. Qualcuno ti saluta, qualcuno guarda altrove. Il fatto che tu ci metta la faccia pesa: per una settimana le riscossioni rendono di più.'],[btn('Indietro',()=>hqZone())])}),btn('Indietro',()=>hqHub()));return cvx('Zone e negozi',['Il controllo delle zone è ciò che ti fa essere qualcuno. Tre rioni: chi ne tiene il maggior numero comanda.'],o)}
function hqBiz(){const f=fam(),o=Object.keys(BIZ).map(k=>{const B=BIZ[k],has=f.biz[k];return btn((has?'✓ ':'')+B.n+' · '+fmt(B.p)+'/sett.'+(has?'':' · costo '+fmt(B.c)),()=>{if(has)return ex(B.n,B.n,['Rende '+fmt(B.p)+' a settimana: '+B.why+'. Rischio di retata ogni settimana: '+Math.round(B.risk*100*(f.cop?.4:1))+'%.'],[btn('Indietro',()=>hqBiz())]);if(S.rank<5)return hqBiz();if(S.p.money+f.till<B.c)return ex(B.n,B.n,['Non hai '+fmt(B.c)+'.'],[btn('Indietro',()=>hqBiz())]);let c=B.c;const a=Math.min(f.till,c);f.till-=a;c-=a;S.p.money-=c;f.biz[k]=1;famLog('hai avviato: '+B.n);return hqBiz()})});o.push(btn('Indietro',()=>hqHub()));return cvx('Affari',['Gli affari fanno girare i soldi più delle zone, ma attirano polizia e rivali.'],o)}
function hqRel(){const f=fam(),o=[];o.push(btn(f.cop?'Brannigan è sul libro paga (60¢ a settimana)':'Mettere Brannigan sul libro paga (60¢ a settimana)',()=>{f.cop=f.cop?0:1;return hqRel()}),btn('Invitare Don Ettore a cena (150¢)',()=>{if(S.rank<5)return hqRel();if(f.evAt.dinner!==undefined&&day()-f.evAt.dinner<5)return ex('Don Ettore','Cena',['«Non ci si vede ogni giorno, caro. Fra qualche giorno.»'],[]);const c=150;if(S.p.money+f.till<c)return ex('Don Ettore','Cena',['Non hai i soldi per un invito come si deve.'],[]);const a=Math.min(S.p.money,c);S.p.money-=a;f.till-=(c-a);f.evAt.dinner=day();trustAdd('mancuso',1);return ex('Don Ettore','Cena',['Una cena di cui nessuno ricorderà le parole, ma tutti ricorderanno chi si è seduto a quel tavolo.'],[])}),btn('Indietro',()=>hqHub()));
 return cvx('Rapporti',['Don Ettore: fiducia '+trustOf('mancuso').toFixed(1)+' · Brannigan: '+(f.cop?'a libro paga da '+f.copWeeks+' settimane':'non pagato')+' · Salvo: '+trustOf('salvo').toFixed(1)],o)}
function hqWar(){const f=fam(),w=f.war;const L={0:['Salvo vuole sapere chi sono davvero gli Irlandesi di Kelly e dove tengono la cassa.'],1:['Per sapere dove tiene la cassa devi pedinare il suo esattore: un uomo con il cappotto grigio che passa per tre negozi.'],2:['Ora che sai dov’è il magazzino, serve un corriere da intercettare: ti serve un compagno e un tetto.'],3:['Hai i loro soldi e le loro abitudini. È il momento dell’assalto.']}[Math.min(w.stage,3)],o=[];
 const part=S.fl.vouchToro?'toro':(f.crew[0]&&f.crew[0].id);
 if(w.stage===0)o.push(btn('Accettare l’incarico',()=>{w.stage=1;return hqWar()}));
 if(w.stage===1)o.push(btn('Pedinare l’esattore (parte subito)',()=>{window.__pz='est';const t=tailStart('tail');window.__pz=null;if(!t)return ex('Salvo','Pedinamento',['Oggi non c’è nessuno da seguire.'],[]);t.purpose='war';return ex('Pedinamento',BI[t.route[0].b].n.replace(/ ·.*/,''),['L’esattore esce da '+BI[t.route[0].b].n.replace(/ ·.*/,'')+' e fa tre tappe. Seguilo senza farti notare.'],[])}));
 if(w.stage===2)o.push(btn('Intercettare il corriere con '+(part?NPCD[part].n:'nessuno'),()=>{if(!part)return ex('Salvo','Servono uomini',['Assumi almeno un uomo, o fatti dare Toro.'],[]);window.__pz='est';const t=tailStart('amb',part);window.__pz=null;if(!t)return ex('Imboscata','Imboscata',['Non è il momento.'],[]);t.purpose='war';const n=S.npc[part];S.fl.partner={id:part};n.in=null;n.x=S.p.x+14;n.y=S.p.y+3;n.pk=null;n.inv={until:S.t+500,follow:true};return ex('Imboscata',BI[t.qb].n.replace(/ ·.*/,''),['Il corriere passa ogni sera dal vicolo dietro '+BI[t.qb].n.replace(/ ·.*/,'')+'. Sali con '+NPCD[part].n+' sul tetto e dai il segnale quando è sotto la scala.'],[])}));
 if(w.stage===3)o.push(btn('Assalto al covo di Kelly',()=>hqAssalto()));
 o.push(btn('Indietro',()=>hqHub()));return cvx('Gli Irlandesi',L.concat(['Fase '+(w.stage+1)+' di 4']),o)}
function hqAssalto(){const f=fam(),P=famPower();const res=k=>{const r=Math.random(),base=k==='frontale'?P/22:k==='notte'?(P/24+.2):.55;const ok=r<clamp(base,.1,.92);if(ok){f.zones.est='player';f.war.stage=4;f.tension=clamp(f.tension-25,0,100);S.cred+=40;S.heat=clamp(S.heat+(k==='frontale'?18:10),0,100);famLog('hai preso il Quartiere Est');return'Kelly e i suoi si ritirano oltre il fiume. Il Quartiere Est è tuo. '+(k==='trattativa'?'Hanno accettato un tributo e di sparire.':'Qualcuno dei tuoi si ferisce, ma regge.')}for(const m of f.crew)m.loy=clamp(m.loy-10,0,100);if(k==='frontale'&&f.crew.length>1){const m=f.crew.pop();famSync();gHurt(14,12);return'L’assalto fallisce: perdi '+m.n+' e torni a casa ferito. Gli Irlandesi sanno che ci hai provato.'}gHurt(8,10);f.tension=clamp(f.tension+12,0,100);return'Qualcosa va storto: l’allarme suona e devi ritirarti. Riprova quando sarai più forte.'};
 return cvx('Il covo di Kelly',['Un magazzino dietro la stazione, due finestre alte e un uomo con un fucile a doppia canna sul tetto. Forza della tua famiglia: '+P.toFixed(1)+'.'],[btn('Attacco frontale con gli uomini',()=>ex('Assalto','Attacco frontale',[res('frontale')],[btn('Torna',()=>hqHub())])),btn('Colpo di notte dai tetti',()=>{if(!(hour()>=22||hour()<5))return ex('Assalto','Notte',['È giorno: ti vedrebbero arrivare. Aspetta le dieci di sera.'],[]);if(!(S.fl.roofs>=1))return ex('Assalto','Tetti',['Non hai mai salito un tetto: ti manca l’esperienza per questo piano.'],[]);return ex('Assalto','Colpo notturno',[res('notte')],[btn('Torna',()=>hqHub())])}),btn('Trattare: Kelly paga un tributo',()=>ex('Assalto','Trattativa',[res('trattativa')],[btn('Torna',()=>hqHub())])),btn('Rimandare',()=>hqWar())])}
function promoReq(){const f=fam(),M=misBook(),r=S.rank,L=[];
 if(r===4)L.push(['Credibilità 150',S.cred>=150],['Fiducia di Salvo 8',trustOf('salvo')>=8],['10 incarichi difficili completati',(M.done3||0)>=10],['Un pedinamento riuscito',f.proof.tail>=1],['Un’imboscata riuscita',f.proof.amb>=1]);
 else if(r===5)L.push(['Credibilità 300',S.cred>=300],['Due zone sotto controllo (centro + Est)',nOwn()>=2],['Almeno 4 uomini',f.crew.length>=4],['Fiducia di Don Ettore 4',trustOf('mancuso')>=4],['Almeno un affare tuo',nBiz()>=1]);
 else if(r===6)L.push(['Tutte e tre le zone',nOwn()>=3],['Almeno 3 affari',nBiz()>=3],['Brannigan a libro paga da 8 settimane',f.copWeeks>=8],['Fiducia di Don Ettore 8',trustOf('mancuso')>=8],['5000¢ tra cassa e tasche (per il tributo)',f.till+S.p.money>=5000]);return L}
function hqPromo(){const r=S.rank,names=['','','','','Uomo fidato','Caporegime','Boss','Grande boss'];if(r>=7)return cvx('Il vertice',['Sei il capo dei capi di Ashport. Dal Molo a Est, ogni porta si apre a un tuo cenno. Rimane da governare.'],[btn('Indietro',()=>hqHub())]);
 const L=promoReq(),ok=L.every(x=>x[1]),next=['Caporegime','Boss','Grande boss'][r-4];
 return cvx('Verso '+next,['Grado attuale: '+names[r]+'.','Per diventare '+next+':'].concat(L.map(x=>(x[1]?'✔ ':'✘ ')+x[0])),[btn(ok?'Chiedere l’udienza':'Non ancora pronto',()=>audience(),!ok),btn('Indietro',()=>hqHub())])}
function audience(){const f=fam(),r=S.rank;
 if(r===4){S.rank=5;f.zones.centro='player';famSync();note('Sei Caporegime. Il centro è tuo.');return ex('Salvo','L’udienza',['Salvo ti fa sedere nel retro. «Hai portato rispetto, pazienza e risultati. Da oggi il centro è tuo: tieni i negozi, tieni gli uomini, e porta a casa i soldi. Il trenta per cento è mio. Sempre.»','Sei Caporegime.'],[btn('Vai all’ufficio',()=>hqHub())])}
 if(r===5)return cvx('Il posto di Salvo',['Don Ettore ti ha fatto chiamare. Salvo siede alla sua sinistra, impassibile. Per diventare Boss devi prendere il suo posto. Come?'],[btn('Chiedergli di farsi da parte, con rispetto',()=>{if(trustOf('salvo')>=9){S.rank=6;f.fate='consigliere';f.zones.ovest='player';famLog('Salvo si fa da parte');return ex('Salvo','Salvo',['Salvo si alza, ti stringe la mano. «Ti ho visto crescere. Sono vecchio per tutto questo. Resto come consigliere.»','Sei Boss.'],[btn('Vai all’ufficio',()=>hqHub())])}return ex('Salvo','Salvo',['«Non basta quello che hai fatto. Non ancora.» (serve più fiducia di Salvo)'],[])}),btn('Farlo arrestare da Brannigan (tradimento)',()=>{const ok=f.copWeeks>=8&&Math.random()<.6;if(ok){S.rank=6;f.fate='tradito';f.zones.ovest='player';for(const m of f.crew)m.loy=clamp(m.loy-20,0,100);trustAdd('mancuso',-2);S.npc.salvo.in='prigione';famLog('Salvo è stato arrestato');return ex('Brannigan','Il colpo',['All’alba Brannigan e Doyle sfondano la porta della Sala Biliardi. Salvo esce in manette senza dire una parola. Nel quartiere si saprà.','Sei Boss, ma l’ombra del tradimento ti segue.'],[btn('Vai all’ufficio',()=>hqHub())])}f.tension=clamp(f.tension+40,0,100);S.heat=clamp(S.heat+30,0,100);trustAdd('salvo',-5);return ex('Salvo','Fallito',['Il piano salta: Salvo ha avuto una soffiata. Ti guarda con calma gelida. Da ora, sei un suo nemico.'],[])}),btn('Chiedere la benedizione di Don Ettore (1000¢)',()=>{if(trustOf('mancuso')<6||S.p.money+f.till<1000)return ex('Don Ettore','Don Ettore',['«Ne riparliamo quando sarai più… convincente.» (serve fiducia 6 e 1000¢)'],[]);let c=1000;const a=Math.min(S.p.money,c);S.p.money-=a;f.till-=(c-a);S.rank=6;f.fate='consigliere';f.zones.ovest='player';trustAdd('salvo',-2);famLog('Don Ettore ti benedice');return ex('Don Ettore','La benedizione',['Don Ettore alza il bicchiere. «Un bravo ragazzo che sa quanto vale una parola. Salvo, ti ringrazio per il servizio.»','Salvo abbassa lo sguardo. Sei Boss.'],[btn('Vai all’ufficio',()=>hqHub())])}),btn('Indietro',()=>hqPromo())]);
 if(r===6){let c=3000;const a=Math.min(S.p.money,c);S.p.money-=a;f.till-=(c-a);S.rank=7;f.epi=1;famLog('sei Grande boss');return cvx('Il capo dei capi',['Nel salottino riservato, Don Ettore Mancuso ti versa un bicchiere. «Ho settantadue anni e una moglie che vuole vedere Napoli prima di morire. Il tributo è accettato.»','«La città è tua. Ti auguro più fortuna di quanta ne ho avuta io, e più giudizio.»','Sei il Grande boss di Ashport.'],[btn('Continua',()=>hqHub())])}}
function famTick(){const f=S.fl.fam;if(!f||!f.ambush||INT||PN||ACT||(hour()<21&&hour()>3)||S.p.roof)return;f.ambush=0;P.path=[];JOY.x=JOY.y=0;const w=famPower();openPanel(cvx('Agguato!',['Tre sagome ti sbarrano la strada: uno è l’esattore con il trifoglio. «Kelly ti manda i suoi saluti.»'],[btn('Combattere',()=>{const ok=Math.random()<clamp(w/20,.2,.85);gHurt(ok?10:22,ok?12:20);if(ok){f.tension=clamp(f.tension-8,0,100);S.cred+=5;return cvx('Agguato',['Resisti, e ti rispettano di più. Li mandi via con un occhio nero.'])}const l=Math.min(S.p.money,40);S.p.money-=l;return cvx('Agguato',['Ti prendono a calci e ti portano via '+fmt(l)+'. Il messaggio è chiaro.'])}),btn('Scappare',()=>{if(Math.random()<clamp(.4+S.p.sta/150,.2,.8)){return cvx('Agguato',['Corri fino al primo portone aperto. Per stanotte sei salvo.'])}gHurt(14,10);return cvx('Agguato',['Ti raggiungono. Prendi qualche colpo prima di divincolarti.'])}),btn('Chiamare i tuoi uomini',()=>{if(!f.crew.length)return cvx('Agguato',['Non hai nessuno da chiamare: gridi, e nessuno risponde.']);f.tension=clamp(f.tension-5,0,100);return cvx('Agguato',['Due dei tuoi sbucano dal buio. Gli Irlandesi non aspettano di contarli.'])})]))}
function famStato(){const f=fam(),e=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');return'<div class="ss"><h4>Famiglia</h4>Cassa: '+fmt(f.till)+' · uomini '+f.crew.length+' · affari '+nBiz()+'<br><small>Zone: '+Object.keys(FZ).map(z=>e(FZ[z])+' ('+(f.zones[z]==='player'?'tua':f.zones[z]==='salvo'?'Salvo':'rivali')+')').join(', ')+' · tensione '+Math.round(f.tension)+'/100</small></div>'}
(function(){const _sh=statusHtml;statusHtml=function(){const h=_sh();if(S.rank<5)return h;return h.replace('<div class="ss"><h4>Possiedi</h4>',famStato()+'<div class="ss"><h4>Possiedi</h4>')}})();
(function(){const _ts=TK.salvo;TK.salvo=function(){const c=_ts();if(!c||!c.opts)return c;if(S.rank>=5)c.opts.unshift(btn('Passare nel retro: affari di famiglia',()=>hqHub()));else if(S.rank===4){const L=promoReq();c.opts.unshift(btn('Parlare del tuo futuro con Salvo ('+L.filter(x=>x[1]).length+'/'+L.length+')',()=>cvx('Il tuo futuro',['Salvo accende un sigaro. «Vuoi salire? Allora fammi vedere che sai fare.»','Per diventare Caporegime:'].concat(L.map(x=>(x[1]?'✔ ':'✘ ')+x[0])),[btn(L.every(x=>x[1])?'Chiedere l’udienza':'Non ancora pronto',()=>audience(),!L.every(x=>x[1])),btn('Indietro',()=>null)])))}return c}})();
(function(){const _p=PLC.biliardi;if(_p)PLC.biliardi=function(){const c=_p.call(PLC);if(S.rank>=5&&c&&c.opts&&S.fl.fam)c.opts.push(btn('Passare nel retro: affari di famiglia',()=>hqHub()));return c}})();
(function(){const _te=tailEnd;tailEnd=function(res,msg){const T=TL(),pur=T&&T.purpose,kind=T&&T.kind;_te(res,msg);const f=fam();if(pur==='war'){const w=f.war;S.fl.tailRep=null;if(res===2){if(kind==='tail'&&w.stage===1){w.stage=2;S.cred+=3;note('Hai scoperto dove Kelly tiene la cassa: un magazzino dietro la stazione. Ora serve un colpo.')}else if(kind==='amb'&&w.stage===2){w.stage=3;S.cred+=5;S.fl.owe=null;f.till+=120;note('Hai intercettato un corriere di Kelly: 120¢ vanno alla cassa di famiglia. Ora è il momento di colpire il covo.')}}}else if(res===2){if(kind==='tail')f.proof.tail++;else if(kind==='amb')f.proof.amb++}}})();
function pickShops(n){const z=window.__pz,all=BLD.filter(b=>b.it&&b.door&&!['banca','agenzia','ristorante','palestra','benzinaio'].includes(b.id)),zp=z?all.filter(b=>zoneOf(b)===z):all;for(const [pool0,gap] of[[zp,240],[zp,120],[all,240]]){const pool=pool0.slice().sort(()=>Math.random()-.5),out=[];for(const b of pool){if(out.length&&Math.hypot(b.door[0]-out[out.length-1].door[0],b.door[1]-out[out.length-1].door[1])<gap)continue;out.push(b);if(out.length>=n)break}if(out.length>=n)return out}return[]}
function roofTick(){watchTick();roofTick2();famTick()}

//#### MODULO: ESPANSIONE 3.6: negozi, casa, spogliatoio, immobili ####
Object.assign(BI.rigattiere,{n:'SARTORIA ESPOSITO',sc:'#2a2a3a',ac:'#3a3a6a'});RHEIST.rigattiere.n='la sartoria';
const _rg=PLC.rigattiere;PLC.rigattiere=()=>{const c=_rg();c.title=c.title.replace('Roba usata','Sartoria');return c};

/* L'alias casaX resta in BI: gli orari dei PNG lo usano ancora */
function shop(from,id,name,col,hours,text,items){const b=BI[from];Object.assign(b,{id,n:name,it:1,sc:col,ac:col,dc:'#2a1a10'});BI[id]=b;OPEN[id]=hours;
 PLC[id]=()=>({pid:id,art:id,title:name,text:isOpen(id)?text+'\nHai '+fmt(S.p.money):'Chiuso. Orario '+hoursOf(id)+'.',
  opts:isOpen(id)?items.map(([l,price,fn])=>btn(l+': '+fmt(price),()=>{if(spend(price)){fn();adv(10,false)}return PLC[id]()})):[]})}
const food=(v,m)=>()=>{S.p.food=cl(S.p.food+v);say(m)},pantry=n=>()=>{S.p.disp=(S.p.disp||0)+n;say('In dispensa: '+S.p.disp+' pasti.')},clean=(h,m)=>()=>{S.p.hyg=cl(S.p.hyg+h);say(m)};
shop('casaE','macellaio','MACELLERIA RUSSO','#7a1c1c',[7,19],'Quarti appesi, segatura a terra, il ceppo segnato da anni di mannaia.',
 [['Salsiccia arrosto (+35)',14,food(35,'Salsiccia calda nel pane.')],['Bistecca (+50)',30,food(50,'Carne vera.')],['Spesa di carne, 3 pasti per casa',40,pantry(3)]]);
shop('casaB','fruttivendolo','FRUTTA E VERDURA','#2f6a2f',[6,20],'Cassette di arance, cavoli e pomodori fin sul marciapiede.',
 [['Arance (+12)',4,food(12,'Dolci e succose.')],['Cartoccio di fichi (+18)',7,food(18,'Fichi secchi.')],['Verdure, 2 pasti per casa',15,pantry(2)]]);
shop('casaE2','barbiere','BARBIERE DA SASÀ','#1f3a5a',[8,20],'Poltrona di cuoio, odore di dopobarba, pettegolezzi gratis.',
 [['Rasatura (igiene +20)',8,clean(20,'Liscio come un signore.')],['Taglio e barba (igiene +40)',18,clean(40,'Ora fai un’altra figura.')]]);
shop('casaF','barroma','BAR ROMA','#5a3a1a',[6,23],'Un bar di quartiere senza tavoli riservati: operai, tranvieri, nessun uomo di Salvo.',
 [['Caffè (energia +6)',5,()=>{S.p.energy=cl(S.p.energy+6)}],['Panino (+28)',10,food(28,'Mortadella e pane fresco.')],['Partita a carte (rispetto)',5,()=>{repAdd({rispetto:.3});say('Due chiacchiere al tavolo.')}]]);

shop('ferramenta','ferramenta','FERRAMENTA BRUNO','#3a4a5a',[8,19],'Chiodi a peso, corde, lampade a petrolio e odore di ferro.',
 [['Sapone da bucato (igiene +15)',6,clean(15,'Profumi di pulito.')]]);
shop('farmacia','farmacia','FARMACIA GALLO','#1f5a4a',[8,20],'Vasi di ceramica, bilancini d’ottone, il farmacista in camice.',
 [['Tonico (energia +15)',20,()=>{S.p.energy=cl(S.p.energy+15)}],['Bende e unguento (ferite −15)',45,()=>{S.p.wound=Math.max(0,S.p.wound-15);S.p.health=cl(S.p.health+8)}]]);
shop('calzolaio','calzolaio','CALZOLAIO ESPOSITO','#4a2a14',[8,19],'Forme di legno, cuoio, il martelletto che non si ferma.',
 [['Lucidata alle scarpe (rispetto)',5,()=>{repAdd({rispetto:.2});say('Scarpe a specchio.')}]]);
shop('latteria','latteria','LATTERIA FONTANA','#5a6a8a',[6,19],'Bidoni di latta, banco di marmo, formaggi freschi.',
 [['Bicchiere di latte (+10)',4,food(10,'Latte fresco.')],['Uova e formaggio, 2 pasti per casa',18,pantry(2)]]);
shop('osteria','osteria','OSTERIA DEL MARINAIO','#6a2a1a',[11,24],'Panche lunghe, marinai, una fisarmonica stonata.',
 [['Zuppa di pesce (+45)',22,food(45,'Zuppa bollente.')],['Acqua e limone (energia +4)',3,()=>{S.p.energy=cl(S.p.energy+4)}]]);
shop('cinema','cinema','CINEMA REX','#6a1a3a',[14,24],'Velluto consumato e il fascio del proiettore nel fumo.',
 [['Biglietto (2 ore, energia +8)',10,()=>{adv(110,false);S.p.energy=cl(S.p.energy+8);say('Per due ore dimentichi tutto.')}]]);

/* Casa: nessun PNG con orario in quell'edificio deve comparire dentro */
const _rp=roomPatrons;roomPatrons=function(){return INTR[INT.id].name==='Casa tua'?[]:_rp()};
let REST=null;
function startRest(k){REST={k,t:0,e:S.p.energy};$('ap').style.display='block';$('apb').style.display='none';$('apx').textContent='Alzati';$('pad').style.display='none';JOY.x=JOY.y=0}
function wake(){const h=(S.t-REST.t0)/60||0;REST=null;$('ap').style.display='none';$('apb').style.display='block';$('apx').textContent='Interrompi';$('pad').style.display='block';say('Ti alzi dopo '+h.toFixed(1)+' ore.');Save.write(S)}
const _it=intTick;intTick=function(dt){if(!REST)return _it(dt);const R=REST,p=S.p,m=dt*24,f=p.food;if(R.t0===undefined)R.t0=S.t;adv(m,false);R.t+=m;p.food=Math.max(p.food,Math.min(f,15));
 const h=R.t/60;p.energy=cl(R.k==='letto'?R.e+(100-R.e)*Math.min(1,h/8):R.e+6*h);
 $('apt').textContent=(R.k==='letto'?'Dormi':'Riposi sul divano')+' · '+h.toFixed(1)+' h · energia '+Math.round(p.energy)+'%'};
const _ax=$('apx').onclick;$('apx').onclick=()=>REST?wake():_ax();
const _xi=exitInterior;exitInterior=function(){if(REST)wake();_xi()};
const _hp=homePanel;homePanel=function(){const c=_hp();c.opts[0]=btn('Andare a letto (ti alzi quando vuoi)',()=>{if(INT){closePanel(true);startRest('letto')}return null});return c};

function mkHome(wall,wood){const R={name:'Casa tua',w:360,h:290,door:[180,282],spawn:[180,262],keeper:'-',kp:[-50,-50],slots:[],cust:[],stations:[],menu:[],
 solid:[[0,0,360,26],[178,26,4,80],[0,150,60,4],[110,150,140,4],[300,150,60,4],[196,154,4,50],[14,30,60,46],[130,28,40,30],[300,30,48,30],[200,28,26,22],[14,190,40,60],[90,200,44,28],[310,170,40,60]]};
 R.acts=()=>[{l:'Letto: dormire',x:44,y:92,f:()=>startRest('letto')},{l:'Armadio: cambiarsi',x:150,y:72,f:()=>openPanel(wardrobePanel(S.fl.hm.b))},
  {l:'Vasca: fare il bagno',x:322,y:76,f:()=>{S.p.hyg=cl(S.p.hyg+50);adv(30,false);say('Bagno caldo.')}},{l:'Lavandino: sciacquarsi',x:214,y:66,f:()=>{S.p.hyg=cl(S.p.hyg+10);adv(5,false);say('Ti lavi il viso.')}},
  {l:'Divano: riposare un po’',x:70,y:220,f:()=>startRest('divano')},{l:'Cucina: mangiare',x:290,y:200,f:()=>{if(!S.p.disp){say('Dispensa vuota: compra la spesa dal macellaio o dal fruttivendolo.');return}S.p.disp--;S.p.food=cl(S.p.food+40);adv(30,false);say('Pasto pronto. In dispensa: '+S.p.disp)}},
  {l:'Gestione della casa',x:130,y:245,f:()=>openPanel(homePanel())}];
 R.paint=()=>{const[c,g]=roomCanvas(R),r=(x,y,w,h,f)=>{g.fillStyle=f;g.fillRect(x,y,w,h)},t=(s,x,y)=>{g.fillStyle='rgba(30,20,10,.55)';g.font='italic 9px Georgia';g.textAlign='center';g.fillText(s,x,y)};
  r(0,0,360,290,wood);for(let y=26;y<290;y+=11)r(0,y,360,.7,'rgba(0,0,0,.2)');
  for(let x=182;x<360;x+=14)for(let y=26;y<150;y+=14)r(x,y,14,14,(x+y)%28?'#d8dcd8':'#a8b8bc');
  for(let x=200;x<360;x+=16)for(let y=154;y<290;y+=16)r(x,y,16,16,(x+y)%32?'#c8b890':'#8a5a3a');
  r(0,0,360,26,wall);for(const x of[80,250]){r(x,4,30,17,'#5a4632');r(x+2,6,26,13,'#bcd8e4');r(x+14,6,2,13,'#5a4632')}
  for(const[x,y,w,h]of R.solid.slice(1,6)){r(x+3,y+3,w,h,'rgba(0,0,0,.25)');r(x,y,w,h,wall)}
  r(14,30,60,46,'#4a2a18');r(18,33,52,40,'#eee6d0');r(22,36,20,10,'#fff');r(18,50,52,23,'#8a2a24');r(80,32,16,16,'#5a3a22');g.fillStyle='#f0d890';g.beginPath();g.arc(88,40,4,0,6.3);g.fill();
  r(130,28,40,30,'#5a3a22');r(149,30,2,26,'#2a1a10');r(145,40,3,5,'#d2aa55');r(155,40,3,5,'#d2aa55');
  g.fillStyle='#fff';rr(g,300,30,48,30,13);g.fill();g.fillStyle='#8ac0d0';rr(g,305,35,38,20,9);g.fill();r(200,28,26,22,'#f4f4ee');r(206,33,14,10,'#8ac0d0');
  r(6,170,140,100,'rgba(138,42,36,.35)');r(14,190,16,60,'#27402f');r(26,190,28,60,'#3f6a4c');r(26,190,28,8,'#27402f');r(26,242,28,8,'#27402f');r(30,219,22,2,'#27402f');
  r(90,200,44,28,'#6a4428');r(104,206,14,12,'#e8e0cc');r(310,170,40,60,'#3a3a3a');for(const y of[182,200]){g.fillStyle='#c8502a';g.beginPath();g.arc(330,y,6,0,6.3);g.fill()}r(310,214,40,16,'#a8844a');
  t('camera',105,135);t('bagno',270,135);t('sala',100,175);t('cucina',255,275);r(160,284,40,6,'#2a1a10');return c};return R}
INTR.casa_stanza=mkHome('#a89878','#7a5c3c');INTR.casa_appartamento=mkHome('#7a8a76','#8a6a42');INTR.casa_villino=mkHome('#6a3a3a','#9a7448');

/* Palestra: spogliatoio obbligatorio; la tenuta si perde uscendo perché INT viene ricreato */
const P_=INTR.palestra;P_.solid.push([56,28,4,84]);
P_.acts=()=>[{l:INT.gear?'Spogliatoio: rivestiti':'Spogliatoio: metti la tenuta',x:34,y:100,f:()=>{if(INT.train)return;INT.gear=!INT.gear;adv(5,false);say(INT.gear?'Canottiera e calzoncini. Ora puoi allenarti.':'Ti rimetti i tuoi vestiti.')}}];
const _pp=P_.paint;P_.paint=()=>{const c=_pp(),g=c.getContext('2d'),r=(x,y,w,h,f)=>{g.fillStyle=f;g.fillRect(x,y,w,h)};r(5,31,51,115,'rgba(40,60,70,.35)');r(56,28,4,84,'#4a2a1c');for(let y=40;y<145;y+=18){r(6,y,11,16,'#2f4a3a');r(13,y+7,2,3,'#d2aa55')}r(22,60,10,44,'#8a6a42');g.fillStyle='#f0e2b0';g.font='bold 5px Georgia';g.textAlign='center';g.fillText('SPOGLIATOIO',34,38);return c};
const _st=startTrain;startTrain=function(k){if(!INT.gear){say('Non puoi allenarti vestito così: passa dallo spogliatoio.');return}_st(k)};
const _ps=pStyle;pStyle=function(){const s=_ps();return INT&&INT.gear?Object.assign(s,{coat:'#e8e4d8',pants:'#2a3a7a',hat:0,tie:0}):s};

/* Immobili: affitti, acquisti e investimenti a rendita settimanale */
HOUSES[0].buy=1500;
const INV=[['box','Deposito al porto',900,25],['bottega','Bottega da affittare',2500,80],['palazzo','Palazzina di sei alloggi',7000,250],['albergo','Albergo alla stazione',18000,700]];
const _ag=PLC.agenzia;PLC.agenzia=function(){const c=_ag();if(!c.opts.length)return c;const all=c.opts,sub=(t,o)=>({pid:'agenzia',art:'agenzia',title:t,text:'Contanti '+fmt(S.p.money)+' · Banca '+fmt(bk().bal),opts:o.concat([btn('Indietro',()=>PLC.agenzia())])});
 c.opts=[btn('Case in affitto',()=>sub('Affitti',all.filter(o=>o.l.startsWith('Affitta')))),btn('Case in vendita',()=>sub('Vendite',all.filter(o=>o.l.startsWith('Compra')))),btn('Investimenti immobiliari',()=>invPanel(sub))];return c};
function invPanel(sub){const M=S.fl.inv=S.fl.inv||{};return sub('Investimenti',INV.map(([k,n,p,y])=>btn((M[k]?'Vendi '+n+' a '+fmt(p*.85):'Compra '+n+' a '+fmt(p))+' · rende '+fmt(y)+'/sett.',()=>{const B=bk();
 if(M[k]){delete M[k];S.p.money+=Math.round(p*.85)}else if(S.p.money+B.bal<p)say('Non hai abbastanza soldi.');else{const a=Math.min(S.p.money,p);S.p.money-=a;B.bal-=p-a;M[k]=day()+7}return invPanel(sub)})))}
const _dx=dailyExtras;dailyExtras=function(){_dx();const M=S.fl.inv||{};for(const[k,n,p,y]of INV)while(M[k]&&day()>=M[k]){S.p.money+=y;M[k]+=7;note(n+': incassi '+fmt(y)+' di rendita.')}};

//#### MODULO: SPESA, CUCINA, DIVANO, PULSANTI ####
// nome, giorni in ghiacciaia (0 = dispensa), sazietà, da cucinare, prezzo
const GOODS={salsicce:['Salsicce',3,35,1,12],bistecca:['Bistecca',3,50,1,25],spezzatino:['Spezzatino di manzo',3,45,1,18],pancetta:['Pancetta',12,22,1,14],
latte:['Bottiglia di latte',3,14,0,7],uova:['Uova (mezza dozzina)',10,28,1,14],burro:['Burro',10,10,0,12],formaggio:['Formaggio fresco',8,22,0,15],
patate:['Patate',0,22,1,6],verdure:['Cavolo e cipolle',0,18,1,5],pomodori:['Pomodori',0,16,0,6],arance:['Arance',0,12,0,8]};
function stock(){const s=S.p.st=S.p.st||{};if(S.p.disp){s.patate=(s.patate||[]).concat(Array(S.p.disp).fill(99999));S.p.disp=0}
 for(const k in s)s[k]=s[k].filter(e=>e>day());return s}
const qty=k=>(stock()[k]||[]).length;

function goods(id,text,keys,extra){PLC[id]=()=>({pid:id,art:id,title:BI[id].n,
 text:isOpen(id)?text+'\nHai '+fmt(S.p.money):'Chiuso. Orario '+hoursOf(id)+'.',
 opts:isOpen(id)?(extra?extra():[]).concat(keys.map(k=>{const[n,d,,,pr]=GOODS[k];return btn('Porta a casa: '+n+' '+fmt(pr)+' (hai '+qty(k)+')',()=>{
  if(!S.fl.hm)say('Non hai una casa dove portare la spesa.');
  else if(spend(pr)){const s=stock();(s[k]=s[k]||[]).push(d?day()+d:99999);adv(5,false);say(n+': riposto in '+(d?'ghiacciaia.':'dispensa.'))}
  return PLC[id]()})})):[]})}
const now_=(l,pr,sat,en,msg,id)=>btn(l+' '+fmt(pr),()=>{if(spend(pr)){S.p.food=cl(S.p.food+sat);S.p.energy=cl(S.p.energy+en);adv(5,false);say(msg)}return PLC[id]()});
goods('macellaio','Carne cruda, incartata nella carta da macellaio.',['salsicce','bistecca','spezzatino','pancetta']);
goods('latteria','Bidoni di latta, banco di marmo.',['latte','uova','burro','formaggio'],()=>hour()<12?[now_('Bicchiere di latte fresco',4,10,3,'Latte ancora tiepido.','latteria')]:[]);
goods('fruttivendolo','Cassette sui banchi di legno.',['patate','verdure','pomodori','arance'],()=>[now_('Una mela al volo',2,7,1,'Mela croccante.','fruttivendolo'),now_('Una banana al volo',3,10,1,'Banana matura.','fruttivendolo')]);

function eatStock(k){const[n,,sat,cook]=GOODS[k],s=stock();if(!qty(k))return;s[k].shift();let v=sat,m=n;
 if(cook){const side=['patate','verdure'].find(x=>x!==k&&qty(x));if(side&&!['patate','verdure','uova'].includes(k)){s[side].shift();v+=10;m+=' con contorno'}}
 S.p.food=cl(S.p.food+v);adv(cook?30:5,false);say(m+': sazietà +'+v)}
function larder(mode){const keys=Object.keys(GOODS).filter(k=>qty(k)&&(mode==='stufa'?GOODS[k][3]:!!GOODS[k][1]===(mode==='ghiaccio')));
 return cvx({stufa:'Stufa',ghiaccio:'Ghiacciaia',dispensa:'Dispensa'}[mode],[keys.length?'Cosa prendi?':'Non c’è niente.'],
 keys.map(k=>{const raw=GOODS[k][3]&&mode!=='stufa';return btn(GOODS[k][0]+' ×'+qty(k)+(raw?' (da cuocere sulla stufa)':''),()=>{eatStock(k);return larder(mode)},raw)}).concat([btn('Chiudi',()=>null)]))}

for(const id of['casa_stanza','casa_appartamento','casa_villino']){const R=INTR[id],acts=R.acts,paint=R.paint;
 R.solid.push([204,256,40,26],[316,248,34,34]);
 R.acts=()=>acts().filter(a=>!a.l.startsWith('Cucina')).concat([{l:'Stufa: cucinare',x:292,y:200,f:()=>openPanel(larder('stufa'))},
  {l:'Aprire la dispensa',x:224,y:246,f:()=>openPanel(larder('dispensa'))},{l:'Aprire la ghiacciaia',x:308,y:262,f:()=>openPanel(larder('ghiaccio'))}]);
 R.paint=()=>{const c=paint(),g=c.getContext('2d'),r=(x,y,w,h,f)=>{g.fillStyle=f;g.fillRect(x,y,w,h)};
  r(207,259,40,26,'rgba(0,0,0,.3)');r(204,256,40,26,'#6a4428');for(let i=0;i<5;i++){r(207+i*7,259,5,8,['#c8a24a','#a8362a','#d8d0b8'][i%3]);r(207+i*7,271,5,8,['#d8d0b8','#5a7a4a'][i%2])}r(204,268,40,2,'#3a2414');
  r(319,251,34,34,'rgba(0,0,0,.3)');r(316,248,34,34,'#a8794a');r(319,251,28,10,'#c49660');r(319,264,28,15,'#c49660');r(342,254,3,4,'#d8d8d0');r(342,269,3,5,'#d8d8d0');
  g.fillStyle='#2a1a10';g.font='italic 7px Georgia';g.textAlign='center';g.fillText('dispensa',224,253);g.fillText('ghiacciaia',333,245);return c}}

const _sr=startRest;startRest=function(k){_sr(k);REST.back=[INT.x,INT.y];INT.mv=false;
 if(k==='divano'){INT.x=38;INT.y=222;INT.seat=0}else INT.bed=1};
const _wk=wake;wake=function(){if(INT&&REST){[INT.x,INT.y]=REST.back;INT.seat=-1;INT.bed=0}_wk()};
const _ri=renderInt;renderInt=function(now){if(!INT.bed)return _ri(now);
 const x=INT.x;INT.x=-999;_ri(now);INT.x=x;
 const c=ctx,R=RM(),sc=Math.min(cv.width/R.w,cv.height*.4/R.h),dot=(a,b,r,f,s,e)=>{c.fillStyle=f;c.beginPath();c.arc(a,b,r,s||0,e||6.3);c.fill()};
 c.setTransform(sc,0,0,sc,(cv.width-R.w*sc)/2,cv.height*.375+(cv.height*.4-R.h*sc)/2);
 dot(32,41,6,'#dcb490');dot(32,40,6,'#2a1c14',3.14,6.28);c.fillStyle='#2a1c14';c.fillRect(29,42,2,.8);c.fillRect(33,42,2,.8);
 c.fillStyle='#8a2a24';rr(c,19,48,50,25,5);c.fill();c.fillStyle='#eee6d0';c.fillRect(19,48,50,4);
 c.fillStyle='#fff';c.font='bold 9px Georgia';c.fillText('z',45+Math.sin(now/500)*3,36-(now/90%10));c.setTransform(1,0,0,1,0,0)};

const _nt4=nearTarget;nearTarget=function(){if(REST)return null;const r=_nt4();
 if(!INT&&S.p.roof){const b=curRoof(),a=b&&roofSpot(b);if(a)return r&&r.l!==a.l?{l:a.l,f:a.f,alt:{l:r.l,f:r.f}}:a}return r};

function paintStalls(){const g=MAP.getContext('2d'),r=(x,y,w,h,f)=>{g.fillStyle=f;g.fillRect(x,y,w,h)};
 let b=BI.fruttivendolo,gy=b.y+b.h+FH,dp=b.door[0];
 for(const[x,w]of[[b.x+3,dp-b.x-18],[dp+15,b.x+b.w-20-dp-15]]){r(x+1,gy-4,2,7,'#4a2c18');r(x+w-3,gy-4,2,7,'#4a2c18');r(x,gy-10,w,7,'#8a6032');r(x,gy-7,w,1,'#5a3a1c');
  for(let i=0;i*9+8<=w;i++){r(x+i*9,gy-17,8,7,'#b08a50');for(let k=0;k<3;k++){g.fillStyle=['#d8601c','#b02a22','#5a8a3a','#d8b030'][i%4];g.beginPath();g.arc(x+i*9+2+k*2.2,gy-17+(k%2),2,0,6.3);g.fill()}}}
 b=BI.latteria;gy=b.y+b.h+FH;for(let i=0;i<3;i++){const x=b.x+20+i*12;r(x,gy-13,9,13,'#b8bcc0');r(x+2,gy-17,5,4,'#8a9098');r(x,gy-9,9,1.5,'#6a7078')}}
const _pf=paintFacades;paintFacades=function(){_pf();paintStalls()};

// i pulsanti si alzano sopra il pannello in basso, di qualunque altezza sia
setInterval(()=>{const a=$('ap'),on=a.style.display==='block';document.documentElement.style.setProperty('--ap',on?a.offsetHeight+8+'px':'0px');
 $('bAz').style.display=INT||on?'none':''},200);

//#### MODULO: DIALOGHI DI STORIA: coerenti con grado e tempo ####
delete DST.nino; // contraddiceva la moglie morta
const OLD2=/chi è salvo|parlami di salvo|nome a salvo|paghi meglio|presentazione con la gente|lavoro serio|dove si può trovare lavoro|appena sbarcato/i,
OLD3=/cerco( solo)? lavoro|chi comanda|come si guadagna rispetto|come funziona questo quartiere|dove si mangia bene|dove si dorme/i;
// [grado min, grado max, apertura, [risposta, replica, fiducia, cosa dirà giorni dopo]]
const STORY={
nino:[[0,1,'Nino ti mette davanti un piatto che non hai ordinato. «Da quanto non mangi seduto? Dimmi la verità.»',
 [['Da quando sono sceso dalla nave.','«Lo immaginavo. Mangia. Anch’io sono sbarcato così, e uno mi ha dato un piatto. Non mi ha chiesto niente: fallo anche tu, un giorno.»',.6,'Nino indica il tavolo. «Quello resta il tuo posto, quando le cose girano male.»'],
  ['Me la cavo, grazie.','«L’orgoglio non riempie lo stomaco.» Lascia lì il piatto lo stesso.',.1,'«Ti vedo ancora fare il duro. Almeno passa a salutare.»']]],
 [2,7,'Nino aspetta che l’ultimo cliente esca. «Adesso lavori per Salvo. Non dire di no, lo sanno anche le sedie. Nel mio locale come ti comporti?»',
 [['Qui sono solo un cliente.','«Bene. Finché è così, la porta resta aperta.»',.8,'«Hai mantenuto la parola: da te qui dentro nessun guaio. Me ne ricordo.»'],
  ['Se serve, ti proteggo io.','Nino si irrigidisce. «La protezione la pago già, e so quanto costa. Non diventare un altro che passa a riscuotere.»',-.5,'Nino ti serve senza guardarti. «Ci ho pensato, a quella tua offerta. Non mi è piaciuta.»']]]],
rosa:[[0,1,'Rosa sta contando le monete due volte. «La farina è aumentata ancora. Se alzo il pane, la gente del palazzo non lo compra più.»',
 [['Aumenti poco, capiranno.','«Un centesimo. Forse hai ragione: chi vuole bene alla bottega resta.»',.4,'«Ho alzato di un centesimo. Qualcuno ha brontolato, ma sono tornati tutti.»'],
  ['Resista, per ora.','«Resistere. Dormirò due ore in meno, tanto sono vecchia.»',.4,'Rosa ha le occhiaie. «Il prezzo è quello di prima. La schiena no.»']]],
 [3,7,'Rosa chiude la porta della bottega. «Due uomini sono passati a dirmi che il forno “potrebbe prendere fuoco”. Tu sai chi li manda?»',
 [['Ci penso io. Nessuno la tocca.','«Non voglio sapere come. Voglio solo aprire domattina.»',1,'«Non sono più tornati. Grazie... anche se mi fa paura che tu sia così ascoltato.»'],
  ['Paghi, è meglio per lei.','Rosa ti guarda a lungo. «Ti davo il pane secco quando non avevi niente. E adesso parli così.»',-1.5,'«Pago, ogni venerdì. Quando ti vedo entrare non so più chi sto salutando.»']]]],
vito:[[0,1,'Vito si massaggia la spalla. «Domani arriva un piroscafo da Napoli, si scarica fino a notte. Reggi o mi lasci a metà?»',
 [['Reggo fino all’ultima cassa.','«Vedremo. La gente che promette la riconosco dalle cinque del pomeriggio in poi.»',.5,'«Quel piroscafo... mezza squadra si lamentava. Di te ho sentito poco, ed è un complimento.»'],
  ['Dipende dalla paga.','«La paga è quella. Chi tratta con me il primo mese, di solito non vede il secondo.»',-.3,'«Hai ancora voglia di trattare, o hai imparato?»']]],
 [2,7,'Vito non ti stringe la mano subito. «So con chi stai. Sul molo spariscono casse e la colpa ricade sulla mia squadra. Ho due figli.»',
 [['La tua squadra non la tocco.','«Te lo ricorderò. Non per Salvo: per me.»',1,'«Questa settimana non è mancato niente dai miei turni. Ho capito.»'],
  ['Guarda altrove e ci guadagni.','«Ci guadagno una cella.» Sputa a terra. «Non me lo chiedere più.»',-1.2,'«Ho cambiato i turni di notte. Non farmi domande, e io non ne faccio a te.»']]]],
assunta:[[0,1,'Assunta ha una busta in mano. «Un paesano è morto in cantiere. Facciamo la colletta per la vedova. Nessuno è obbligato.»',
 [['Metto quello che posso.','«Anche poco, da chi ha poco.» Scrive il tuo nome sul registro.',.8,'«La vedova ha chiesto chi fossi. Le ho detto: uno dei nostri.»'],
  ['Non posso, mi dispiace.','«Lo so, figliolo. Vieni almeno al funerale.»',.1,'«Al funerale eravamo in pochi. La prossima volta, fatti vedere.»']]],
 [3,7,'Assunta parla piano. «Al Circolo dicono che il figlio dei Greco vuole seguirti. Ha sedici anni. Sua madre piange.»',
 [['Lo rimando a casa.','«Fallo davvero. A te daranno retta più che a me.»',1,'«Il ragazzo è tornato a bottega. Sua madre ti ha acceso una candela.»'],
  ['È grande, decide lui.','«Anche tu hai deciso. Sei sicuro di essere contento?»',-.8,'«Il ragazzo non torna più a dormire. Spero che tu sappia dov’è.»']]]]};
const _tc=talkCfg;talkCfg=function(id){const c=_tc(id);if(!c||!c.hub)return c;const rk=S.rank;
 c.opts=c.opts.filter(o=>!(rk>=2&&OLD2.test(o.l))&&!(rk>=3&&OLD3.test(o.l)));
 const E=STORY[id];if(!E)return c;S.fl.story=S.fl.story||{};const st=S.fl.story[id]=S.fl.story[id]||{done:{},last:-9};
 if(st.pend){if(day()>=st.pend.d){c.text+='\n\n'+st.pend.t;st.pend=null}return c}
 const i=E.findIndex((e,k)=>!st.done[k]&&rk>=e[0]&&rk<=e[1]);if(i<0||day()-st.last<2)return c;
 const e=E[i];c.text+='\n\n'+e[2];
 c.opts=e[3].map(([me,ans,t,later])=>btn('«'+me+'»',()=>{st.done[i]=1;st.last=day();st.pend={d:day()+3,t:later};trustAdd(id,t);frAdd(id,t*.6);
  return ex(NPCD[id].n,me,[ans],[btn('Continua',()=>talkCfg(id))])})).concat([btn('Ne parliamo un’altra volta',()=>null)]);return c};

cv=$('c');ctx=cv.getContext('2d');resize();bindInput();paintMap();paintExtra();paintFix();paintExtra2();paintGasStationLot();paintExtra3();paintFacades();
$('bm').height=Math.round(380*WH/WW);
(()=>{const g=MAP.getContext('2d'),c=(x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,6.3);g.fill()};
 for(const y of[266,636])for(let x=40;x<WW;x+=95){if(VS.some(v=>x>v-14&&x<v+SW+14))continue;c(x+5,y+4,9,'rgba(0,0,0,.28)');c(x,y,9,'#2f5a32');c(x-3,y-3,6,'#45743c');c(x-4,y-4,2.5,'#6a9a4a')}})();
const old=Save.load();if(old){$('iCont').style.display='block';$('iCont').onclick=()=>begin(old,true);$('introT').textContent='Una partita è in corso. Premi «Continua la partita» per riprendere da dove eri. Ricominciare cancella i progressi.';const c0=$('iCont'),g0=$('iGo');c0.classList.remove('g');g0.classList.add('g');g0.textContent='Ricomincia da capo';g0.parentNode.insertBefore(c0,g0);$('introN').style.display='none';const f0=g0.onclick;g0.onclick=()=>{if(!confirm('Cancellare la partita salvata e ricominciare?'))return;$('introN').style.display='block';g0.textContent='Sbarca ad Ashport';g0.onclick=f0;c0.style.display='none'}}else if(!storageState()){$('introT').textContent='ATTENZIONE: questo browser non conserva i salvataggi (navigazione privata?). Apri il gioco in una scheda normale di Safari, oppure usa Menu → Esporta partita.'}
$('iGo').onclick=()=>{const nm=($('nm').value||'Antonio').trim().slice(0,14)||'Antonio';begin(newState(nm),false)};
requestAnimationFrame(loop);
