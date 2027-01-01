/* Contrôles automatiques de Gestion de tournage. Chaque contrôle : [nom, valeur obtenue, valeur attendue].
   Les valeurs attendues sont calculées à la main, pas reprises de l'outil. */
async()=>{const O=[],T=(n,a,b)=>O.push([n,a,b]),r2=x=>Math.round(x*100)/100;
const film=(o={})=>{const f=mk(o.name||'Essai',stdCols());f.rows=(o.rows||[]).map((r,i)=>Object.assign(blank(i+1),r));const F2=Object.assign({},o);delete F2.rows;delete F2.name;Object.assign(f,F2);DB.films.push(f);DB.cur=f.id;if(f.d0)autoDates(f);dqInit(f);return f};
const pers=(f,poste,sal,x)=>{const p=Object.assign({id:uid(),nom:poste,prenom:'T',poste,dept:'Autre'},x||{});crewOf(f).push(p);paInit(f).sal[p.id]=[{from:'2000-01-03',s:sal}];return p};
const jour=(f,p,iso,d,fi,rd,rm)=>{const P=paInit(f);(P.d[iso]=P.d[iso]||{})[p.id]={d,f:fi,rd,rm}};
const S5=['2027-02-01','2027-02-02','2027-02-03','2027-02-04','2027-02-05'],jt=(n,min,x)=>Array.from({length:n},(_,i)=>Object.assign({min,jour:'J'+(i+1),decor:'D',lieu:'Paris',roles:'Paul'},x||{}));
const txt=s=>s.replace(/\s+/g,' ').trim(),pill=()=>{goTab('p');const x=[...document.querySelectorAll('#v-p .ptw')].find(e=>/Convention/.test(e.textContent));return x?txt(x.textContent):''},msgs=f=>convCheck(f).list.map(x=>x.lv+':'+x.msg);
const num=s=>+String(s).replace(/[^\d,-]/g,'').replace(',','.');

/* --- Paie --- */
const paie=(jours,sal=1000)=>{const f=film(),p=pers(f,'Cadreur',sal);jours.forEach(j=>jour(f,p,...j));return paCalc(f,p,jours[0][0])};
T('Paie 39 h = salaire garanti',paie(S5.map((d,i)=>[d,'09:00',i<4?'18:00':'17:00','13:00',60])).brut,1000);
T('Paie 50 h',paie(S5.map(d=>[d,'08:00','19:00','13:00',60])).brut,1400);
{const l=(R,k)=>(R.L.find(x=>x.k===k)||{}).amt,J=(n,d,fi,s)=>paie(S5.slice(0,n).map(x=>[x,d,fi,'13:00',60]),s);
 const R=J(1,'09:00','18:00',534.74);T('Journée isolée 8 h : comme la fiche de paie de Jules',[l(R,'jour'),l(R,'jsup'),l(R,'j25'),l(R,'j50'),R.brut].join('|'),'93.58|13.37|23.4|6.68|137.03');
 T('Journée isolée : 7 h minimum',J(1,'09:00','13:00',1000).brut,218.75);T('Journée isolée 12 h : 100 % après la 10e heure',J(1,'08:00','21:00',1000).brut,r2(25*(7*1.25+3*1.5+2*2)));
 T('4 jours d’affilée : à la journée',J(4,'09:00','18:00',1000).brut,4*256.25);T('5 jours d’affilée : pas de majoration de journée',J(5,'09:00','18:00',1000).A.jn,0);
 const f=film(),p=pers(f,'Cadreur',1000);['2027-02-04','2027-02-05','2027-02-08','2027-02-09','2027-02-10'].forEach(d=>jour(f,p,d,'09:00','18:00','13:00',60));T('Série de 5 jours à cheval sur le week-end : pas isolé',paCalc(f,p,'2027-02-01').A.jn,0);
 const g=film(),h=pers(g,'Cadreur',1000);jour(g,h,S5[0],'09:00','18:00','13:00',60);paInit(g).pw[S5[0]]={[h.id]:{val:1,rv:1}};T('Journée isolée : semaine déjà validée inchangée',paCalc(g,h,S5[0]).brut,200);
 T('Journée isolée de nuit : plafond 100 % par heure',paie([[S5[0],'20:00','04:00','',0]],1000).brut,r2(25*(7*1.75+1*2)))}
{const f=film(),p=pers(f,'Régisseur adjoint',1000);S5.forEach((d,i)=>jour(f,p,d,'09:00',i<4?'18:00':'17:00','13:00',60));const R=paCalc(f,p,S5[0]);
 T('Paie sans ligne de devis : taux supposé 64 %',R.ch,.64);T('Paie sans ligne de devis : coût employeur',r2(R.cout),1640);T('Paie sans ligne de devis : alerte',R.al.some(x=>/Non relié au devis/.test(x)),true);
 dqInit(f).nodes['2311'].rate=.5;T('Paie sans ligne de devis : suit le taux du devis',paCalc(f,p,S5[0]).ch,.5)}
{const f=film(),p=pers(f,'Stagiaire régie',150);T('Paie stagiaire : pas de charges supposées',paIsStag(f,p)?paCharges(f,p):0,0)}

/* --- Jours fériés --- */
T('Fériés 2027',[...ferieSet(2027)].sort((a,b)=>a-b).map(n=>new Date(n*864e5).toISOString().slice(5,10)).join(),'01-01,03-29,05-01,05-06,05-08,05-17,07-14,08-15,11-01,11-11,12-25');
T('Un férié décale le tournage',(()=>{const f=film({d0:'2027-05-05',rows:jt(2,480)});return dayList(f).map(j=>dinfo(f,j).date).join()})(),'2027-05-05,2027-05-07');

/* --- Heures de nuit : 18 h -> 5 h, 10 h de tournage et 1 h de repas --- */
const nuit=(d0,x)=>{const f=film({d0,start:'18:00',rows:jt(1,600,x)}),L=sched(f,'J1').items.find(i=>i.lunch);return[nightOf(f,'J1')/60,(msgs(f).find(m=>/travail de nuit/.test(m))||'').split(' ')[0],L.a/60]};
const h=x=>{const m=Math.round(x*60);return Math.floor(m/60)+'h'+(m%60?String(m%60).padStart(2,'0'):'')},att=(de,L)=>{let n=0;for(let t=18*60;t<29*60;t++)if(t>=de*60&&!(t>=L*60&&t<L*60+60))n++;return n/60};
[['hiver','2027-02-01',{},20],['hiver en studio','2027-02-01',{studio:'Studio'},21],['été','2027-07-05',{},22]].forEach(([n,d,x,de])=>{const[a,b,L]=nuit(d,x),e=att(de,L);T('Nuit '+n+' : compteur',a,e);T('Nuit '+n+' : alerte identique au compteur',b,'info:'+h(e))});

/* --- Pastille Convention --- */
film({d0:'2027-02-01',dayStart:{J1:'18:00',J2:'08:00'},rows:jt(2,540)});T('Pastille : repos trop court annoncé',/Convention : 1 à corriger/.test(pill()),true);
film({d0:'2027-02-01',rows:jt(2,480)});T('Pastille : rien à signaler',pill(),'✓ Convention : aucune alerte');
film({rows:jt(2,480)});T('Pastille : dates manquantes',pill(),'⚠ Convention : dates à renseigner');
/* --- 48 h : tournage + 1 h 30 par jour --- */
const s48=m=>{const f=film({d0:'2027-02-01',rows:jt(5,m)});return msgs(f).filter(x=>/^warn:Semaine/.test(x)&&/seuil/.test(x)).length};
T('48 h : 5 × 8 h (47 h 30 avec installation) sans alerte',s48(480),0);T('48 h : 5 × 9 h (52 h 30) alerte',s48(540),1);T('48 h : 5 × 10 h alerte',s48(600),1);

/* --- Devis --- */
{const f=film({d0:'2027-02-01',start:'18:00',rows:jt(5,480)});goTab('q');const q=dqInit(f),n=q.nodes['2331'];n.tech=Object.assign(dqMkTech(n.label,'cadreur'),{wp:0,wt:1,wf:0,rea:false});save();renderDq();
 const S=()=>{const t=dqTree(f);return dqSum(f,t)},s=S();T('Devis : cascade du total HT',r2(s.D),r2(s.A*1.03*1.23));
 const C=await dashCompute(f);T('Tableau de bord : même total HT que le devis',r2(C.totalHT),r2(S().D));T('Tableau de bord : pas de TTC par défaut',C.ttc==null,true);
 const q0=()=>document.querySelector('#v-q').textContent;T('Devis : TTC masqué par défaut',/Total TTC/.test(q0()),false);
 const pn=DQS.pn;T('Devis : nuit non comptée signalée',pn>0&&/pas comptées dans le devis/.test(q0()),true);
 const b=document.querySelector('#v-q [data-qa="tecnuit"]'),av=S().D;if(b)b.click();await new Promise(r=>setTimeout(r,400));T('Devis : nuit comptée après « Les compter »',S().D>av,true);T('Devis : alerte de nuit disparue',/pas comptées dans le devis/.test(q0()),false);
 q.ttcOn=true;q.tva=20;renderDq();T('Devis : TTC affiché si la case est cochée',/Total TTC/.test(q0()),true);T('Devis : TTC = HT + 20 %',r2(S().F),r2(S().D*1.2))}
T('Libellé du poste 3',dqInit(film()).nodes['3'].label,'EQUIPE ARTISTIQUE');

/* --- Dépenses et cautions --- */
{const f=film(),d=dwInit(f);d.sup.push({id:'s',n:'Loueur'});const I=x=>d.inv.push(Object.assign({id:uid(),sup:'s',code:'6231',date:'2027-02-01',ht:0,tvaM:0,ttc:0,st:'a'},x));
 I({no:'F',ht:100,tvaM:10,ttc:110,st:'p',paid:110,pd:'2027-02-02'});I({no:'C',l:'Camion',ht:500,ttc:500,st:'ca'});
 const kp=()=>{goTab('w');const o={};document.querySelectorAll('#v-w .kp>div').forEach(x=>o[x.querySelector('label').textContent]=num(x.querySelector('b').textContent));return o},reel=()=>r2(Object.values(dyData(f).real).flatMap(Object.values).reduce((a,b)=>a+b,0));
 let k=kp();T('Caution : hors du total HT',k['Total HT'],100);T('Caution : affichée à part',k['Cautions (à part)'],500);T('Suivi réel = Dépenses',reel(),k['Total HT']);
 d.inv[1].cg=150;d.inv[1].cgd='2027-02-10';k=kp();T('Caution gardée 150 : total HT',k['Total HT'],250);T('Caution gardée 150 : payé',k['Payé'],260);T('Caution gardée 150 : suivi réel',reel(),250);
 T('Caution gardée 150 : fournisseur',dwStats(d,'s').ht,250);T('Caution gardée : pas de TVA récupérable en plus',r2(dnData(f).R.reduce((a,x)=>a+x.tva,0)),10);
 d.inv[1].cg=900;T('Caution gardée : jamais plus que la caution',kp()['Total HT'],600)}
/* --- Séquences divisées et exports --- */
{const f=film({d0:'2027-02-01',rows:[{n:1,pt:'A',jour:'J1',min:60,decor:'D',roles:'Paul',cos:'Robe'},{n:2,jour:'J1',min:60,decor:'D',roles:'Paul'},{n:3,jour:'J2',min:60,decor:'D'},{n:'12a',jour:'J2',min:60,decor:'E'}]}),a=f.rows[0];const mkp=(pt)=>{const c=JSON.parse(JSON.stringify(a));c.id=uid();c.pof=a.id;c.pt=pt;c.jour='J2';f.rows.splice(1,0,c)};mkp('B');mkp('C');
 const R=sorted(f),ids=S=>R.filter(r=>S.has(r.id)).map(nlab).join('|');
 T('Séquence divisée : ordre A, B, C',R.map(nlab).join('|'),'1 A|1 B|1 C|2|3|12a');
 T('Export : la lettre de la partie est écrite',depVal(R[1],f.cols.find(c=>c.k==='n')),'1 B');
 T('Export : récap par décor',decorData(f,'decor').find(x=>x.name==='D').seqs,'1 A, 1 B, 1 C, 2, 3');
 T('Export : nombre de séquences sans compter les parties',decorData(f,'decor').find(x=>x.name==='D').nb,4-1);
 T('Feuille de service : lettre de la partie',fdsAuto(f,'J2').c.seqs.replace(/➠ /g,'').includes('1 B'),true);
 T('Choix par numéros : 1-2',ids(depPick(R,'1-2')),'1 A|1 B|1 C|2');T('Choix par numéros : 1B, 12a',ids(depPick(R,'1B, 12a')),'1 B|12a');T('Choix par numéros : 1 prend toutes les parties',ids(depPick(R,'1')),'1 A|1 B|1 C');
 T('Vue précise : seulement les rubriques remplies',depFiche(f,R[0],{}).L.map(x=>x[0]).join(),'Rôles,Costumes');
 let nb=0;for(const[s,b]of[['t','dep'],['g','pl'],['i','rge'],['j','rgv']]){goTab(s);await new Promise(r=>setTimeout(r,60));if([...document.querySelectorAll('#v-'+s+' [data-xpo="'+b+'"]')].some(e=>e.offsetParent))nb++}T('Bouton Exporter présent dans les 4 écrans',nb,4)}
/* --- Planning sur une seule page --- */
{const c={};for(let d=0;d<200;d++)c[cDn('2027-02-01')+d]={t:'P',bg:'BFD7FF'};const D={t:'x',G:[{t:'g',L:Array.from({length:30},(_,i)=>({l:'p'+i,c,n:1}))}],hd:{},vac:{},lg:[],cnt:[]},a=cDn('2027-02-01'),b=a+199,p4=plXpFit(D,a,b,'a4'),p3=plXpFit(D,a,b,'a3');
 T('Une page : tous les jours sont repris',p4.L.reduce((n,x)=>n+x[0].length,0),200);T('Une page : A3 plus lisible que A4',p3.s>p4.s,true);T('Une page : prévient si le texte est trop petit',plXpTiny(D,a,b,'a4')!=='',true);T('Une page : rien à signaler sur 5 semaines',plXpTiny(D,a,a+34,'a4'),'');
 T('Une page : 6 mois tiennent',(x=>x.c*x.r>=6)(plXpMFit(6,'a4')),true)}
/* --- Planning : l'équipe casting ne se confond pas avec la mise en scène --- */
{const f=film({d0:'2027-04-26',rows:[{n:1,jour:'J1',min:60,decor:'D'}]}),q=dqInit(f);['2333','233B1'].forEach(c=>{const n=q.nodes[c];n.tech=dqMkTech(n,'1er assistant realisateur')});f.crew=[{id:'a',poste:'1er assistant réalisateur casting',prenom:'Cora',nom:'C'},{id:'b',poste:'1er assistant réalisateur',prenom:'Max',nom:'T'}];
 const P=plPeople(f,q),x=c=>P.find(p=>p.code===c);T('Planning : étiquette CASTING',plLab(x('233B1')).startsWith('CASTING'),true);T('Planning : pas d’étiquette sur le 1er assistant du tournage',x('2333').q,'');T('Planning : groupe casting à part',plDeptLab(q,plDeptOf(q,'233B1')),'CASTING');T('Planning : chacun son nom',x('2333').who+'|'+x('233B1').who,'Max T|Cora C')}
/* --- Fermeture : savoir si le travail est dans le fichier de sauvegarde --- */
{const f=film({d0:'2027-04-26',rows:[{n:1,jour:'J1',min:60,decor:'D'}]});bkMark(bkHash());T('Fermeture : rien à demander juste après une sauvegarde',bkPending(),false);f.ui={m:'reg'};T('Fermeture : un réglage d’affichage ne compte pas',bkPending(),false);delete f.ui;f.rows[0].res='x';T('Fermeture : un changement est repéré',bkPending(),true);delete f.rows[0].res}
/* --- Planning : département des stagiaires --- */
{const f=film({d0:'2027-04-26',rows:[{n:1,jour:'J1',min:60,decor:'D'}]}),q=dqInit(f),n=(c,l)=>{const x=q.nodes[c]=q.nodes[c]||{code:c,lines:[],rate:'',u:1};x.label=l;x.tech=dqMkTech(x,'stagiaire');return x};n('28514','Régie');n('28512','STAGIAIRE MES');n('2851','STAGIAIRE CONVENTIONNES');f.crew=[{id:'a',dq:'28514#0',poste:'Régie',dept:'Régie',prenom:'Lou',nom:'R'}];
 const r=c=>plPeople(f,q).find(p=>p.code===c);T('Stagiaire : département du devis',r('28514').role+'|'+r('28512').role,'Stagiaire régie|Stagiaire mise en scène');T('Stagiaire : département inconnu signalé',r('2851').role,'Stagiaire (département à préciser)');f.crew.push({id:'b',dq:'2851#0',poste:'Stagiaire',dept:'Costumes'});T('Stagiaire : département de la liste technique',r('2851').role,'Stagiaire costumes');T('Stagiaire : bon nom sur la bonne ligne',r('28514').who+'|'+r('28512').who,'Lou R|')}
/* --- Relecture V291 : postes, noms, séquences divisées --- */
{const f=film({d0:'2027-04-26',rows:[{n:1,pt:'A',jour:'J1',min:60,decor:'D',roles:'Paul'},{n:2,jour:'J1',min:60,decor:'D',roles:'Paul'},{n:3,jour:'J2',min:60,decor:'D'}]});const b=JSON.parse(JSON.stringify(f.rows[0]));b.id=uid();b.pof=f.rows[0].id;b.pt='B';b.jour='J2';f.rows.push(b);T('Nombre de séquences : A et B comptent pour une',nbSeq(f.rows),3);
 const q=dqInit(f),mk=(c,fn)=>{const n=q.nodes[c];n.tech=dqMkTech(n,fn||dqFind(dqL0(n)))};['23521','23522','2622','2625','2391','2394','2318','2323'].forEach(c=>mk(c,c==='2622'?'1er assistant monteur':0));mk('28511','stagiaire');mk('28514','stagiaire');
 const p=c=>plPeople(f,q).find(x=>x.code===c);T('Planning : caméra précisée',p('23521').role+'|'+p('23522').role,'Cadreur · caméra 1|Cadreur · caméra 2');T('Planning : effets spéciaux précisés',p('2394').role,'Chef maquilleur · effets spéciaux');
 f.crew=[['Stagiaire régie','S'],['Cadreur caméra 2','C'],['1er assistant monteur son','M'],['Chef maquilleur effets spéciaux','X'],['Auxiliaire de régie','R'],['Réalisateur','Z']].map(([poste,nom],i)=>({id:'k'+i,poste,nom,prenom:''}));
 T('Noms : chacun sur son poste',['28511','28514','23521','23522','2622','2625','2391','2394','2318','2323'].map(c=>p(c).who||'-').join(''),'-S-C-M-X-R');T('Noms : le réalisateur est nommé',plPeople(f,q).find(x=>x.kind==='r').who,'Z')}
/* --- V292 : intitulés proches, caméra seule --- */
{const f=film({d0:'2027-04-26',rows:[{n:1,jour:'J1',min:60,decor:'D'}]}),q=dqInit(f),mk=(c,fn,l)=>{const n=q.nodes[c];if(l)n.label=l;n.tech=dqMkTech(n,fn)},p=c=>plPeople(f,q).find(x=>x.code===c).role;
 mk('2631','bruiteur');mk('2632','bruiteur');mk('26352','bruiteur');T('Bruiteurs : intitulés du devis, sans numéro',[p('2631'),p('2632'),p('26352')].join('|'),'Bruiteur|Assistant bruiteur|Ingénieur du son auditorium bruitage');
 mk('2353111','1er assistant operateur');T('Une seule caméra : pas précisée',p('2353111'),'1er assistant opérateur');mk('2353112','1er assistant operateur');T('Deux caméras : précisées',p('2353111')+'|'+p('2353112'),'1er assistant opérateur · caméra 1|1er assistant opérateur · caméra 2');
 mk('23231','auxiliaire de regie');mk('23232','auxiliaire de regie');T('Postes vraiment identiques : numérotés',p('23231')+'|'+p('23232'),'Auxiliaire de régie 1|Auxiliaire de régie 2')}
/* --- V293 : convention collective --- */
{const d=await ccnLoad(),n=q=>ccnFind(q);CCN.sec='';T('Convention : le texte s’ouvre',d.a.length>400,true);T('Convention : heures de nuit',ccnLab(n('heures de nuit')[0].a),'Article 40 — Travail de nuit');T('Convention : pluriel et accents',n('REPOS HEBDOMADAIRES').length===n('repos hebdomadaire').length&&n('congés payés').length===n('conges payes').length,true);
 T('Convention : article 36 = ce numéro seulement',n('article 36').every(r=>r.a.n==='36'),true);T('Convention : article récent lu en entier',ccnLab(n('directeur de casting')[0].a),'Article 2 — Titres et définitions des fonctions');T('Convention : tous les articles des titres et annexes ont un texte',d.a.filter(a=>!/^Textes/.test(a.p[0])&&(a.v||a.x.length<15)).length,0);T('Convention : grille de l’annexe 3 complète',(d.a.find(a=>a.t==='Annexe II Grille des salaires').h.match(/<tr>/g)||[]).length,224);T('Convention : rien trouvé',n('xyzzy').length,0);T('Convention : anciens textes après le texte de base',(L=>L.findIndex(r=>/^Textes/.test(r.a.p[0]))>L.map(r=>/^Titre/.test(r.a.p[0]||'')).lastIndexOf(true))(n('heures de nuit')),true);T('Convention : article modifié renvoyé vers Légifrance',ccnNote(d.a.find(a=>a.v)).includes('legifrance.gouv.fr'),true)}
/* --- Paie : export au choix, sans net ni salaire 39 h --- */
{const f=film({d0:'2027-04-26',rows:Array.from({length:8},(_,i)=>({n:i+1,jour:'J'+(i+1),min:300,decor:'D'}))}),q=dqInit(f);goTab('q');['2311','2321'].forEach(c=>{const n=q.nodes[c];n.tech=dqMkTech(n,dqFindN(q,c))});renderDq();ltSyncDq(f);save();goTab('a');await new Promise(r=>setTimeout(r,150));
 document.querySelector('#v-a [data-paxp]').click();const w=()=>document.getElementById('xpw'),k=x=>w().querySelector(x).click(),go=()=>!w().querySelector('[data-xgo]').disabled;
 T('Paie, export : le récap prend toute l’équipe',w().querySelectorAll('[data-xper]:checked').length,paPeople(f).length);k('[data-xs="doc|det"]');T('Paie, export : le détail attend qu’on choisisse',go(),false);k('[data-xs="per|tout"]');k('[data-xper]');T('Paie, export : une personne suffit',go()&&w().querySelectorAll('[data-xper]:checked').length===1,true);w().close();
 paWin(paPeople(f)[0].id,paWeeks(f)[0]);T('Paie : ni net ni salaire 39 h dans le détail',/\bnet\b|base 39 h/i.test(document.getElementById('pawin').innerText),false);document.getElementById('pawin').close()}
/* --- V296 à V299 : cantine, repas du soir, défraiements --- */
{const f=film({d0:'2027-02-01',rows:[1,2,3,4,5,6,7,8].map(n=>({n,jour:'J'+n,min:300,decor:'D',lieu:'L'}))}),q=dqInit(f),n=q.nodes['2333'];n.tech=dqMkTech(n,'cadreur');const p={id:uid(),nom:'A',prenom:'B',poste:'Cadreur',dq:'2333#0',dept:'Autre'};crewOf(f).push(p);
 const PR='2027-01-25',T1='2027-02-01',T2='2027-02-08',FI='2027-02-15',C=mon=>{paReset();GT_EP++;return paCalc(f,p,mon)},r=mon=>{const x=C(mon).REP;return[x.mi,x.so,x.df,x.we].join('|')},M=(a,k)=>{for(let i=0;i<k;i++)jour(f,p,cIso(cDn(a)+i),'09:00','18:00','13:00',60)};
 M(PR,5);M(T1,5);M(T2,3);M(FI,5);M('2027-02-22',5);q.fp=q.fp||{};n.tech.days=undefined;
 T('Repas : tournage à Paris, rien',r(T1),'0|0|0|0');q.fp.regions=[{id:'paris',n:'Région parisienne',k:'P'},{id:'r1',n:'Bretagne',k:'R'},{id:'r2',n:'Lyon',k:'R'}];const RJ=o=>{Object.values(f.dayInfo).forEach(d=>delete d.reg);Object.entries(o).forEach(([j,v])=>f.dayInfo[j].reg=v)};RJ({J1:'r1'});
 T('Repas : tournage en région, reste le week-end',r(T1),'0|5|0|4');T('Repas : dernière semaine, soir du retour non compté',r(T2),'0|2|0|0');T('Repas : préparation, 1 par jour et rien le week-end',r(PR),'0|0|5|0');T('Repas : finition, 1 par jour et rien le week-end',r(FI),'0|0|5|0');
 const x=C(T1);T('Repas : une seule ligne DÉFRAIEMENTS',x.Fr.map(l=>l.lab+' '+l.n+' '+r2(l.amt)).join(),'DÉFRAIEMENTS 9 '+r2(9*18.56));
 paInit(f).pw[PR]={[p.id]:{wke:'o'}};T('Repas : week-end choisi en préparation',r(PR),'0|0|5|4');paInit(f).pw[PR]={};paInit(f).pw[T1]={[p.id]:{wke:'n'}};T('Repas : week-end refusé, vendredi soir retiré',r(T1),'0|4|0|0');paInit(f).pw[T1]={};
 plInit(f).phases.push({id:'z',name:'Repérages 1',a:'2027-01-26',b:'2027-01-26',who:['t:2333'],ap:{}});T('Repas : 2 en repérages',r(PR),'0|0|6|0');plInit(f).phases.pop();
 paSetDay(f,p,FI,'so',1);T('Repas : 2 au choix en finition',r(FI),'0|0|6|0');paSetDay(f,p,FI,'rf',1);T('Repas : décoché, aucun',r(FI),'0|0|4|0');paSetDay(f,p,FI,'rf','');paSetDay(f,p,FI,'so','');
 paInit(f).ndf[p.id]=[{from:T2,v:1}];T('Repas : notes de frais à partir d’une semaine',r(T1)+' '+r(T2)+' '+r(FI),'0|5|0|4 0|0|0|0 0|0|0|0');T('Repas : notes de frais, pas de ligne',C(T2).Fr.length,0);paInit(f).ndf={};
 n.tech.home='r1';T('Repas : quelqu’un de la région',r(T1),'0|0|0|0');n.tech.home='paris';
 paInit(f).wk[T1]={rp:0};paInit(f).pw[T1]={[p.id]:{val:1}};T('Repas : semaine validée avant la V296 inchangée',r(T1),'0|0|0|4');paInit(f).pw[T1]={};paInit(f).wk={};
 T('Région : le choix vaut pour les jours suivants',JSON.stringify(dayRegs(f,['J1','J2','J8'])),'{"J1":"r1","J2":"r1","J8":"r1"}');RJ({J1:'r1',J3:'r2'});T('Région : départ pour Lyon en milieu de semaine',C(T1).W.nm+' '+r(T1),'Bretagne, Lyon 0|5|0|4');
 RJ({J1:'r1',J6:'r2'});T('Région : changement pendant le week-end, retour entre les deux',r(T1),'0|4|0|0');RJ({J1:'r1',J4:'paris'});T('Région : retour à Paris en milieu de semaine',r(T1),'0|2|0|0');T('Région : semaine suivante à Paris',C(T2).W.rp+' '+r(T2),'true 0|0|0|0');
 T('Région : le devis suit',dqDayPlan(f).map(d=>dqDayReg(q,d).id).join(),'r1,r1,r1,paris,paris,paris,paris,paris');RJ({J1:'r1',J3:'lieu'});T('Région : retour à la région du lieu',dqDayPlan(f).map(d=>d.reg).join(),'r1,r1,,,,,,');RJ({J1:'r1'});
 const iso=cIso(cDn(PR)+1);paResetDay(f,p,iso);n.tech.pdays=[iso];paSetDay(f,p,iso,'rf',1);paReset();GT_EP++;const D=paDay(f,p,iso);T('Repas : décocher ne transforme pas le prévu en saisi',D.pl?D.src:'plan','plan')}
/* --- voyages du planning --- */
{const f=film({d0:'2027-02-01',rows:[1,2,3,4,5,6,7,8].map(n=>({n,jour:'J'+n,min:300,decor:'D',lieu:'L'}))}),q=dqInit(f),n=q.nodes['2333'];n.tech=dqMkTech(n,'cadreur');const p={id:uid(),nom:'A',prenom:'B',poste:'Cadreur',dq:'2333#0',dept:'Autre'};crewOf(f).push(p);
 q.fp=q.fp||{};q.fp.regions=[{id:'paris',n:'Région parisienne',k:'P'},{id:'r1',n:'Bretagne',k:'R'}];f.dayInfo.J1=Object.assign(f.dayInfo.J1||{},{reg:'r1'});
 const SU='2027-01-31',W0='2027-01-25',T1='2027-02-01',T2='2027-02-08',C=mon=>{paReset();GT_EP++;return paCalc(f,p,mon)},r=mon=>{const x=C(mon).REP;return[x.mi,x.so,x.df,x.we,x.vo].join('|')},M=(a,k)=>{for(let i=0;i<k;i++)jour(f,p,cIso(cDn(a)+i),'09:00','18:00','13:00',60)},V=plInit(f).voy,D=(m,i)=>C(m).days.find(x=>x.iso===i);
 M(T1,5);M(T2,3);const br1=C(T1).brut;T('Voyage : sans voyage, repas inchangés',r(T1)+' '+r(T2),'0|5|0|4|0 0|2|0|0|0');
 T('Voyage : personnes proposées',voDef(plCtx(f),{d:SU,to:'r1'}).join(),'t:2333,rea');n.tech.home='r1';T('Voyage : personne de la région non proposée',voDef(plCtx(f),{d:SU,to:'r1'}).join(),'rea');n.tech.home='paris';T('Voyage : aller proposé la veille',JSON.stringify(voNew(plCtx(f))),'{"d":"2027-01-31","to":"r1"}');
 V.push({id:'v1',d:SU,h:'14:00',m:150,to:'r1',who:['t:2333']});T('Voyage : dimanche, un repas le soir',r(W0),'0|0|0|0|1');T('Voyage : dimanche, durée reprise',D(W0,SU).vh+' '+D(W0,SU).w,'150 false');T('Voyage : dimanche payé sans journée travaillée',C(W0).brut>0,true);T('Voyage : la semaine du voyage apparaît',paWeeks(f).includes(W0),true);T('Voyage : tournage inchangé',r(T1)+' '+r2(C(T1).brut),'0|5|0|4|0 '+r2(br1));
 paSetDay(f,p,SU,'vm',90);T('Voyage : durée changée pour la personne',D(W0,SU).vh,90);paSetDay(f,p,SU,'vm',0);T('Voyage : retiré pour la personne',D(W0,SU).vh+' '+r(W0),'0 0|0|0|0|0');paSetDay(f,p,SU,'vm','');paSetDay(f,p,SU,'nr',2);T('Voyage : deux repas au choix',r(W0),'0|0|0|0|2');paSetDay(f,p,SU,'nr','');
 paInit(f).ndf[p.id]=[{from:W0,v:1}];T('Voyage : sans indemnités repas',r(W0),'0|0|0|0|0');paInit(f).ndf={};
 V.push({id:'v2',d:'2027-02-11',h:'10:00',m:150,to:'home',who:['t:2333']});T('Voyage : retour le lendemain, dernier soir compté',r(T2),'0|3|0|0|0');T('Voyage : retour, durée reprise',D(T2,'2027-02-11').vh,150);
 V[1].d='2027-02-10';V[1].h='19:00';T('Voyage : retour le soir même',r(T2),'0|2|0|0|0');
 V[0].d='2027-01-30';T('Voyage : arrivée l’avant-veille',r(W0),'0|0|0|2|1');V[0].d=T1;V[0].h='06:00';T('Voyage : aller le matin même',r(T1)+' '+D(T1,T1).vh,'0|5|0|4|0 150');
 V.length=0;V.push({id:'v3',d:'2027-02-05',h:'19:00',m:150,to:'home',who:['t:2333']},{id:'v4',d:'2027-02-07',h:'14:00',m:150,to:'r1',who:['t:2333']});T('Voyage : retour pour le week-end',r(T1),'0|4|0|0|1')}
/* --- repère « de la région » au planning --- */
{const f=film({d0:'2027-02-01',rows:[1,2].map(n=>({n,jour:'J'+n,min:300,decor:'D',lieu:'L'}))}),q=dqInit(f),n=q.nodes['2333'];n.tech=dqMkTech(n,'cadreur');q.fp=q.fp||{};q.fp.regions=[{id:'paris',n:'Région parisienne',k:'P'},{id:'r1',n:'Bretagne',k:'R'}];const h=x=>plHom(f,q,plPeople(f,q).find(p=>p.id==='t:2333'),x);
 T('Planning : personne de Paris, pas de repère',h(),'');n.tech.home='r1';T('Planning : personne de la région',h().includes('📍')&&h().includes('Bretagne'),true);T('Planning : même badge que le devis',h(1).trim(),dqHomeBadge(q,n.tech))}
/* --- jour férié en préparation : non travaillé, payé --- */
{const f=film({d0:'2027-02-01',rows:[1,2,3,4,5].map(n=>({n,jour:'J'+n,min:300,decor:'D',lieu:'L'}))}),q=dqInit(f),n=q.nodes['2333'];n.tech=Object.assign(dqMkTech(n,'cadreur'),{wp:14});const p={id:uid(),nom:'A',prenom:'B',poste:'Cadreur',dq:'2333#0',dept:'Autre'};crewOf(f).push(p);
 const N='2026-11-02',H='2026-11-09',J='2026-11-11',C=mon=>{paReset();GT_EP++;return paCalc(f,p,mon)},D=()=>C(H).days.find(x=>x.iso===J);
 T('Férié en préparation : non travaillé',D().w+' '+D().kind,'false p');T('Férié en préparation : semaine payée comme une autre',r2(C(H).brut),r2(C(N).brut));T('Férié en préparation : un repas de moins',C(H).REP.df,4);T('Férié : pas de journée isolée',C(H).days.some(x=>x.jr),false);
 paSetDay(f,p,J,'d','09:00');paSetDay(f,p,J,'f','18:00');T('Férié travaillé, horaire saisi : majoré',C(H).brut>C(N).brut,true);paResetDay(f,p,J);
 paInit(f).pw[H]={[p.id]:{val:1,rv:3}};T('Férié : semaine déjà validée inchangée',D().w,true);paInit(f).pw[H]={}
 const h=dySalHtml(f);T('Suivi : écart prévu tant que c’est estimé',h.includes('Écart prévu brut')&&h.includes('Écart prévu</th>'),true);
 n.tech=Object.assign(dqMkTech(n,'stagiaire'),{wp:14});DQS.fresh=1;dqTree(f);DQS.fresh=0;T('Férié : stagiaire, semaine identique',r2(C(H).brut),r2(C(N).brut))}
/* --- exports : derniers choix repris --- */
{const f=film({d0:'2027-02-01',rows:[{n:1,jour:'J1',min:60}]}),A=()=>({key:'essai',film:['du'],nomem:['j'],I:{fmt:'pdf',tel:true,du:'a',j:'J1'}});let ok=true;try{localStorage.setItem('gt-essai','1');localStorage.removeItem('gt-essai')}catch(e){ok=false}
 if(ok){const o=A();Object.assign(o.I,{fmt:'xl',tel:false,du:'b',j:'J9'});xpPut(o);const n=A();xpGet(n);T('Export : derniers choix repris',JSON.stringify(n.I),'{"fmt":"xl","tel":false,"du":"b","j":"J1"}');const id=f.id;f.id=id+'x';const m=A();xpGet(m);T('Export : dates propres à chaque film',m.I.fmt+m.I.du,'xla');f.id=id;const M=xpMem();delete M.essai;delete M['essai@'+id];localStorage.setItem('gt-xp',JSON.stringify(M))}
 T('Export : chaque bouton a sa fenêtre',[...new Set([...document.documentElement.outerHTML.matchAll(/data-xpo="([a-z]+)"/g)].map(x=>x[1]))].filter(k=>!xpWins[k]&&!['dep','pl','rge','rgv'].includes(k)).join(),'')}
/* --- transports : régie et feuille de service --- */
{const f=film({d0:'2027-02-01',rows:[1,2].map(n=>({n,jour:'J'+n,min:60,decor:'D',lieu:'L'}))});f.fds={J1:{tr:[{p:'B',h:'8h'},{p:'',h:''},{p:'A',h:'06:30'}],dep:[{p:'C',h:'19h'}]},'d:2027-02-02':{tr:[{p:'Z',h:'07:00'}]}};
 T('Transport : jours du plan de travail',trpDays(f).map(x=>x.k).join(),'J1,J2');T('Transport : ordre des heures, lignes vides ignorées',trpMov(f,'J1').map(x=>x.r.p).join(),'A,B,C');T('Transport : jour saisi sans plan de travail repris ensuite',trpMov(f,'J2').map(x=>x.r.p).join()+Object.keys(f.fds).join(),'ZJ1,J2')}
/* --- pick-up d'après le transport, continuité --- */
{const A={pat:{paul:540}},fd={tr:[{p:'Paul Martin, Zoé',h:'7h30'},{p:'PAUL MARTIN et Léa',h:'06:45'},{p:'Paul Martin',h:'19:00'}]},k=(...n)=>pkAuto(A,fd,'paul',n);
 T('Pick-up : premier transport avant le prêt à tourner',k('Paul Martin'),'06:45');T('Pick-up : transport du soir seul, pas de pick-up',pkAuto(A,{tr:[{p:'Paul Martin',h:'19h'}]},'paul',['Paul Martin']),'');T('Pick-up : un autre passager n’est pas confondu',k('Paul'),'');T('Pick-up : aucun nom',k('',''),'');
 T('Continuité : reprise du dépouillement, sauf si changée',fdCont({},{id:'a',cont:'J2'})+fdCont({cont:{a:'J3'}},{id:'a',cont:'J2'}),'J2J3')}
return O}
