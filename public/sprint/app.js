{
/*
 * Sprint AFF, page publique. Pas d'étape de compilation : ce fichier est servi tel quel.
 * Les règles (prix, places, code, moyens de paiement) sont dans lib/sprint/ côté serveur ;
 * ici, on affiche ce que /api/sprint répond. Voir AFF_SPRINT.md.
 */
/* ---------- Réglages : tout ce qui change d'une promo à l'autre ---------- */
const PROMO={payees:0,places:10,prix:50000,ouverte:true,suivante:'lundi 1er mars 2027'}; // payees et ouverte viennent du serveur
const CONTACT='contact@africafoundersfactory.com';
const MOYENS=[['wave','Wave'],['orange_money','Orange Money'],['moov_money','Moov Money']];
// Projets de toutes sortes dans le grand titre
const MOTS=['un projet','un SaaS','un jeu','une marque','une appli','un service'];
// Médias où Marouane apparaît, puis les articles retrouvés en ligne
const MEDIAS=['TelQuel','Le360','Sputnik Afrique','La Tribune Afrique','Medi1 News','Africa 24','Africanews','BBC Afrique','LesEco','CIO Mag','Africa Radio','Life TV'];
const ARTICLES=[
  ['Africa’s Top 10 Tech Start-Ups Selected For #Africa4Future Accelerator Programme','Airbus, communiqué du 17 janvier 2019, PDF en anglais','https://www.airbus.com/sites/default/files/07d939c1d20e9ad1659c63ad52f502ae_EN-Africa4Future-Finalists.pdf'],
  ['Marouane Jebbar, drone de destin','TelQuel, 6 septembre 2019','https://telquel.ma/2019/09/06/marouane-jebbar-drone-de-destin_1650085'],
  ['Parcours. Marouane Jebbar, un as des technologies des drones en Côte d’Ivoire','Le360, 29 octobre 2019','https://fr.le360.ma/economie/parcours-marouane-jebbar-un-as-des-technologies-des-drones-en-cote-divoire-201332/'],
  ['Marouane Jebbar, infatigable pionnier d’une industrie du drone en plein essor en Côte d’Ivoire','Sputnik Afrique, 20 août 2019','https://fr.sputniknews.africa/20190820/marouane-jebbar-infatigable-pionnier-dune-industrie-du-drone-en-plein-essor-en-cote-divoire-1041956847.html'],
  ['Farmers, miners in Ivory Coast embrace use of drones','Africanews, 3 juin 2020','https://www.africanews.com/2020/06/03/farmers-miners-in-ivory-coast-embrace-use-of-drones'],
  ['Mon entreprise. Maroc : Marouane Jebbar, CEO Côte d’Ivoire Drone','Africa 24, vidéo, décembre 2018','https://www.youtube.com/watch?v=gQ3ECfsvIK8'],
  ['Côte d’Ivoire : Marouane Jebbar, un passionné de drones','Medi1 News, 25 décembre 2018','https://www.medi1news.com/fr/article/139269'],
  ['Diaspora : ces MRE qui font la fierté du Maroc','LesEco, juillet 2021','https://leseco.ma/maroc/diaspora-ces-mre-qui-font-la-fierte-du-maroc.html'],
  ['Côte d’Ivoire Drone retenue dans un programme d’incubation d’Airbus','Le360 Afrique, 23 janvier 2019','https://afrique.le360.ma/maroc/politique/2019/01/23/24828-cote-divoire-la-start-cote-divoire-drone-retenue-dans-un-programme-dincubation-dairbus-24828/'],
  ['Des startups ouest-africaines parmi les finalistes du Bizlab #Africa4Future','CIO Mag, janvier 2019','https://cio-mag.com/des-startups-ouest-africaines-parmi-les-finalistes-du-bizlab-africa4future-dont-une-malienne-et-une-ivoirienne/']
];
const QUESTIONS=[
  {q:'Ton projet en est où ?',o:['C’est une idée, rien n’est construit','J’ai une première version','C’est lancé, mais personne n’a payé','J’ai déjà des clients qui paient']},
  {q:'Ton client, c’est qui ?',o:['Tout le monde','Les jeunes, les PME, les commerçants…','Un métier précis, dans une ville précise','Je peux t’en citer dix par leur nom']},
  {q:'À combien de clients possibles as-tu parlé de leur problème ?',a:'La famille et les amis ne comptent pas.',o:['Aucun','1 à 4','5 à 10','Plus de 10']},
  {q:'Ton prix, il vient d’où ?',o:['Je n’ai pas encore de prix','Je l’ai mis au feeling','J’ai regardé les concurrents','Des gens l’ont déjà payé']},
  {q:'Ces 30 derniers jours, à combien de personnes as-tu demandé de payer ?',o:['Zéro','1 à 5','6 à 20','Plus de 20']},
  {q:'Tu expliques ton projet à ta tante en une phrase. Elle répond quoi ?',o:['« C’est bien, mon enfant. »','« Répète un peu ? »','« D’accord, j’ai compris. »','« Je connais quelqu’un que ça intéresse ! »']},
  {q:'Qu’est-ce qui te freine le plus en ce moment ?',o:['J’ai peur qu’on me dise non','Je ne sais pas par où commencer','J’améliore encore mon projet avant de le montrer','Je suis seul sur tout']}
];
const BLOCAGES=[
  {t:'Tu ne sais pas encore à qui tu vends',s:'Écris le nom de cinq personnes qui ont ce problème. Envoie un message à une seule : « Comment tu te débrouilles avec ça aujourd’hui ? » Ne parle pas de ton projet.',w:'Tu travailles ce point dès la semaine 1.'},
  {t:'Ton prix ne vient pas de tes clients',s:'Demande à trois clients possibles ce que le problème leur coûte aujourd’hui, en argent ou en temps. Ton prix se cache dans leur réponse.',w:'Tu travailles ce point en semaine 2.'},
  {t:'Tu ne vends pas encore',s:'Choisis la personne la plus intéressée et écris-lui ton prix, avec cette question : « On commence cette semaine ? » Attends sa réponse sans baisser le prix.',w:'Tu travailles ce point en semaine 3, avec tout le groupe.'},
  {t:'On ne comprend pas assez vite ce que tu fais',s:'Complète cette phrase : « J’aide [qui] à [résultat] sans [galère]. » Lis-la à quelqu’un, puis demande-lui de te la répéter.',w:'Tu travailles ce point en semaine 4, jusqu’à tenir face à un investisseur.'}
];
const FREINS=['Tu as peur du non, comme presque tout le monde. En semaine 3, les dix fondateurs contactent leurs clients en même temps que toi.','Tu ne sais pas par où commencer. Le Sprint te donne une seule chose à faire par semaine.','Tu améliores ton projet pour repousser le moment de le montrer. Pendant quatre semaines, les clients passent avant les finitions.','Tu es seul sur tout. Ici, un coach lit ton travail chaque semaine et neuf fondateurs avancent au même rythme.'];
// code, nom, indicatif, heure locale de la séance. Mêmes codes que lib/sprint/contact.ts
const PAYS=[['CI','Côte d’Ivoire','+225',21],['SN','Sénégal','+221',21],['ML','Mali','+223',21],['BF','Burkina Faso','+226',21],['GN','Guinée','+224',21],['TG','Togo','+228',21],['BJ','Bénin','+229',22],['NE','Niger','+227',22],['CM','Cameroun','+237',22],['GA','Gabon','+241',22],['FR','France','+33',22],['ZZ','Autre pays','',0]];

/* ---------- Outils ---------- */
const $=(s,p=document)=>p.querySelector(s),$$=(s,p=document)=>[...p.querySelectorAll(s)];
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const nb=s=>String(s).replace(/ ([?!:;»])/g,'\u00a0$1').replace(/« /g,'«\u00a0').replace(/(\d) (?=\d{3}(?!\d))/g,'$1\u00a0').replace(/(\d) (F|h|FCFA)(?![\wé])/g,'$1\u00a0$2');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const francs=n=>nb(n.toLocaleString('fr-FR').replace(/\s/g,' ')+' F');
const attendre=ms=>new Promise(r=>setTimeout(r,ms));
const voir=(el,f,o={})=>{const io=new IntersectionObserver(l=>l.forEach(e=>f(e.isIntersecting,e,io)),o);io.observe(el);return io};
const sortie='cubic-bezier(.2,.8,.25,1)',ressort='cubic-bezier(.3,1.7,.5,1)';

/* ---------- Logo ---------- */
$$('[data-logo]').forEach(s=>s.innerHTML=sigle(s.closest('.fiche')?['var(--nuit)','var(--nuit)','var(--bissap)']:['currentColor','currentColor','var(--chevron)']));
if(!calme){const l=$('.barre [data-logo]');tracerSigle(l,150);$$('.logo').forEach(a=>a.addEventListener('pointerenter',()=>avancer($('[data-logo]',a))))}

/* ---------- Le titre fait défiler les types de projets ---------- */
let motIci=0;
function rouler(){
  const r=$('#roule'),a=r.firstElementChild,b=document.createElement('span');motIci=(motIci+1)%MOTS.length;b.textContent=nb(MOTS[motIci]).replace(' ','\u00a0');b.style.position='absolute';b.style.left=0;r.append(b);
  const la=a.offsetWidth,lb=b.offsetWidth,o={duration:700,easing:'cubic-bezier(.4,0,.2,1)'};
  a.animate([{transform:'none',opacity:1},{transform:'translateY(-22%)',opacity:0,offset:.5},{opacity:0}],o);b.animate([{transform:'translateY(22%)',opacity:0},{transform:'translateY(22%)',opacity:0,offset:.4},{transform:'none',opacity:1}],o);
  r.animate([{width:la+'px'},{width:lb+'px'}],o).finished.then(()=>{a.remove();b.style.position=''},()=>{});
}

/* ---------- Pastilles de papier qui tombent quand on poinçonne ---------- */
function pastilles(x,y,couleurs,n=1,force=1){
  if(calme)return;const hote=$('#atelier').open?$('#atelier'):document.body;
  for(let i=0;i<n;i++){const e=document.createElement('div');e.className='confetti';e.style.cssText=`left:${x}px;top:${y}px;background:${couleurs[i%couleurs.length]}`;hote.append(e);
    const a=n===1?-1.9:Math.random()*Math.PI*2,v=(n===1?70:90+Math.random()*190)*force,dx=Math.cos(a)*v+(n===1?30:0),dy=Math.sin(a)*v-(n===1?0:70);
    e.animate([{transform:'translate(0,0) scale(1)'},{transform:`translate(${dx*.7}px,${dy}px) rotate(160deg) scale(1)`,offset:.35,easing:'cubic-bezier(.5,0,.9,.6)'},{transform:`translate(${dx*1.25}px,${dy+420}px) rotate(520deg) scale(.7)`}],{duration:n===1?820:1100+Math.random()*700,easing:'cubic-bezier(.1,.7,.4,1)'}).finished.then(()=>e.remove(),()=>e.remove())}
}
const centre=el=>{const r=el.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
const vibrer=ms=>{try{navigator.vibrate?.(ms)}catch{}};

/* ---------- Boucle d'animation unique, en pause hors écran, et que le visiteur peut arrêter ---------- */
const CLE_PAUSE='aff-animations';let arret=false;try{arret=localStorage.getItem(CLE_PAUSE)==='non'}catch{}
const actifs=new Set();let avant=0,marche=false,bandeau=null;
function tour(ms){if(arret||!actifs.size){marche=false;return}const dt=Math.min(.05,(ms-avant)/1000||0);avant=ms;actifs.forEach(a=>{a.t+=dt;a.f(a.t,dt)});requestAnimationFrame(tour)}
function lancer(){if(marche||arret||!actifs.size)return;marche=true;avant=performance.now();requestAnimationFrame(tour)}
function animer(el,f,depart=0){const a={t:depart,f};f(depart,0);if(calme)return a;
  voir(el,ok=>{if(ok){actifs.add(a);lancer()}else actifs.delete(a)},{rootMargin:'60px'});return a}
{const b=$('#pause');b.hidden=calme;b.setAttribute('aria-pressed',arret);b.onclick=()=>{arret=!arret;b.setAttribute('aria-pressed',arret);try{localStorage.setItem(CLE_PAUSE,arret?'non':'oui')}catch{}arret?bandeau?.pause():bandeau?.play();lancer()}}
const tailler=(el,obj)=>{const ro=new ResizeObserver(()=>obj.taille(el.clientWidth||innerWidth,el.clientHeight));obj.taille(el.clientWidth||innerWidth,el.clientHeight);ro.observe(el)};

const svgUsine=$('#usine'),chaine=usine(svgUsine);tailler(svgUsine,chaine);chaine.image(1.9);
document.fonts?.ready.then(()=>chaine.nommer(etat.nom));
animer(svgUsine,t=>chaine.image(t*.6),calme||arret?7.6:.4);
// les types de projets défilent une seule fois, puis le titre ne bouge plus
let motSuivant=3.2,tours=0;animer($('h1'),t=>{if(!calme&&tours<MOTS.length&&t>motSuivant){motSuivant=t+3;tours++;rouler()}});
const svgPortrait=$('#portrait'),bulles=portrait(svgPortrait);animer(svgPortrait,t=>bulles.image(t),calme?5:0);
/* Le portrait entre en scène une fois, puis ses trois plans suivent la souris */
{const cadre=$('.portrait'),soleil=$('.soleil-coach',cadre),photo=$('img',cadre);
  if(!calme){const entree=[soleil.animate([{transform:'scale(.3)'},{transform:'none'}],{duration:820,easing:ressort,fill:'backwards'}),photo.animate([{transform:'translateY(46%)'},{transform:'none'}],{duration:900,delay:120,easing:sortie,fill:'backwards'})];entree.forEach(a=>a.pause());
    voir(cadre,(ok,e,io)=>{if(ok){entree.forEach(a=>a.play());io.disconnect()}},{threshold:.12});
    if(matchMedia('(hover:hover)').matches){const plans=[[soleil,-9,-6],[photo,9,0],[svgPortrait,20,10]];
      cadre.addEventListener('pointermove',e=>{const r=cadre.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;plans.forEach(([el,a,b])=>el.style.translate=`${(x*a).toFixed(1)}px ${(y*b).toFixed(1)}px`)},{passive:true});
      cadre.addEventListener('pointerleave',()=>plans.forEach(([el])=>el.style.translate=''))}}}
const svgFoule=$('#foule'),clients=foule(svgFoule);tailler(svgFoule,clients);
animer(svgFoule,t=>clients.image(t),.9);

$$('.sem>svg').forEach((s,i)=>{const f=FILMS[i](s);animer(s,t=>f(t*.62),[9,2.3,3.9,2.6][i])});

/* ---------- Pendules : les fiches accrochées réagissent au défilement et au doigt ---------- */
let pendules=[];
const accrocher=(els,zone)=>{pendules=pendules.filter(p=>p.zone!==zone).concat(els.map(el=>({el,zone,a:0,v:0,k:46+Math.random()*16,s:Math.random()<.5?-1:1})))};
let balance=false;
function osciller(){let bouge=false;pendules.forEach(p=>{p.v+=(-p.k*p.a-2.6*p.v)/60;p.a+=p.v/60;if(Math.abs(p.a)+Math.abs(p.v)>.05)bouge=true;else p.a=p.v=0;p.el.style.transform=`rotate(${p.a.toFixed(2)}deg)`});if(bouge)requestAnimationFrame(osciller);else balance=false}
const pousser=(p,v)=>{if(calme)return;p.v=Math.max(-26,Math.min(26,p.v+v));if(!balance){balance=true;requestAnimationFrame(osciller)}};
let y0=scrollY,murVu=false;
addEventListener('scroll',()=>{const d=scrollY-y0;y0=scrollY;if(murVu)pendules.forEach(p=>p.zone==='mur'&&pousser(p,p.s*Math.max(-5,Math.min(5,d*.12))))},{passive:true});
voir($('#rails'),ok=>murVu=ok);
$('#rails').addEventListener('pointermove',e=>{const h=e.target.closest('.pend');pendules.forEach(p=>p.el===h&&pousser(p,-(e.movementX||0)*1.2))},{passive:true});

/* ---------- Mur des dix places ---------- */
const etroit=matchMedia('(max-width:700px)');
const etatPlace=()=>confirme()?'Inscrit, visible par toi seul':etat.nom?'Visible par toi seul':'Mettre son nom';
function dessinerMur(){
  const moi=PROMO.payees-(confirme()?1:0),n=PROMO.places,points='<span class="points">'+'<i></i>'.repeat(4)+'</span>';
  const places=Array.from({length:n},(_,i)=>i<moi?`<div class="place pris"><b class="num">${i+1}</b><span class="txt">Inscrit, nom confidentiel</span></div>`
    :i===moi?`<button class="place" type="button" data-ouvrir><b class="num">${esc(etat.nom||'Ton projet ici')}</b><span class="txt">${etatPlace()}</span>${points}</button>`
    :`<div class="place"><b class="num">${i+1}</b>${points}</div>`);
  const plan=etroit.matches?[1,3,3,3]:[5,5];let k=0;
  $('#rails').innerHTML=plan.map(c=>`<div class="rail" style="--n:${c}">${places.slice(k,k+=c).map(p=>`<div class="pend">${p}</div>`).join('')}</div>`).join('');
  accrocher($$('#rails .pend'),'mur');
}
etroit.addEventListener('change',dessinerMur);

/* ---------- Dictionnaire : la traduction se dévoile mot par mot ---------- */
$$('.dico dd').forEach(dd=>{dd.innerHTML=dd.textContent.split(' ').map(m=>`<span>${esc(m)}<i></i></span>`).join(' ');
  const jouer=()=>$$('i',dd).forEach((b,i)=>b.animate([{transform:'scaleX(1)'},{transform:'scaleX(1)',offset:.35},{transform:'scaleX(0)'}],{duration:900+i*110,easing:'cubic-bezier(.5,0,.2,1)'}));
  if(!calme){voir(dd.parentNode,(ok,e,io)=>{if(ok){jouer();io.disconnect()}});dd.parentNode.addEventListener('click',jouer)}});

/* ---------- Programme : la fiche est poinçonnée à chaque semaine traversée ---------- */
const lignesProg=$$('#fiche-prog li'),semaines=$$('.sem'),ficheProg=$('#fiche-prog');let faites=0;
function majProgramme(){
  const seuil=innerHeight*.56,n=semaines.filter(s=>s.getBoundingClientRect().top<seuil).length;if(n===faites)return;
  const avance=n>faites;faites=n;lignesProg.forEach((l,i)=>{const deja=l.classList.contains('ok');l.classList.toggle('ok',i<n);
    if(avance&&i<n&&!deja&&!calme){const[x,y]=centre($('.trou',l));if(y>0&&y<innerHeight)pastilles(x,y,['#F5D084']);
      l.animate([{transform:'scale(1.03)'},{transform:'none'}],{duration:420,easing:sortie})}});
  if(avance&&!calme)ficheProg.animate([{transform:'none'},{transform:'translateY(3px)',offset:.3},{transform:'none'}],{duration:420,easing:'ease-out'});
}
addEventListener('scroll',()=>requestAnimationFrame(majProgramme),{passive:true});

/* ---------- Live ou coach : la question se noie d'un côté, trouve sa réponse de l'autre ---------- */
$('#expert').innerHTML=personne({...GENS[8],x:99,e:1.16,h:'#F5D084',f:'#CFE6D8',bras:false},322)+personne({...GENS[1],x:201,e:1.16,h:'#CFE6D8',bras:false},322)+'<rect x="141.500" y="212" width="17" height="34" rx="8.5" fill="#4B3540"/><path d="M150,246V330" stroke="#4B3540" stroke-width="5"/>';
const FLUX=['Je peux monter ?','Salut de Bouaké','C’est quoi un business plan ?','!Comment je fixe mon prix ?','Force à toi','Le son coupe','Comment avoir un financement ?','Dakar est dans la place','Valide ma montée svp','!Comment je fixe mon prix ?','J’ai une idée de jeu','Partagez le live','Tu prends combien ?','On est ensemble'];
const DITS=['« Bonne question. »','« Ça dépend de ton marché. »','« Question suivante ! »'];
const flux=$('#flux');let rangFlux=0,prochainCom=.9,rangDit=0,prochainDit=1.6;
const cadrer=()=>{let h=0;$$('p',flux).reverse().forEach(p=>{h+=p.offsetHeight+6;p.style.visibility=h>flux.clientHeight+7?'hidden':''})};
new ResizeObserver(cadrer).observe(flux);document.fonts?.ready.then(cadrer);
animer($('.tt'),t=>{
  if(calme)return;
  if(t>prochainCom){prochainCom=t+1.6+Math.random()*.8;const m=FLUX[rangFlux++%FLUX.length],p=document.createElement('p');p.textContent=nb(m.replace('!',''));if(m[0]==='!')p.className='toi';flux.append(p);const h=p.offsetHeight+6;while(flux.children.length>10)flux.firstElementChild.remove();cadrer();
    $$('p',flux).forEach(e=>e.animate([{transform:`translateY(${h}px)`},{transform:'none'}],{duration:420,easing:sortie}))}
  if(t>prochainDit){prochainDit=t+4;const d=$('#dit');d.textContent=nb(DITS[rangDit++%DITS.length]);d.animate([{opacity:.3},{opacity:1}],{duration:420})}
});
if(!calme)voir($('#visio'),(ok,e,io)=>{if(ok){$$('.fil p').forEach((p,i)=>p.animate([{transform:'translateY(16px) scale(.94)',opacity:0},{transform:'none',opacity:1}],{duration:420,delay:250+i*620,easing:sortie,fill:'backwards'}));io.disconnect()}},{threshold:.25});

/* ---------- Presse : bandeau qui défile et liste d'articles ---------- */
$('#presse').innerHTML=ARTICLES.map(a=>`<a href="${a[2]}" target="_blank" rel="noopener"><b>${nb(a[0])}</b><span>${a[1]}</span></a>`).join('');
$('#plus').onclick=()=>$('#presse').classList.add('tout');
{const d=$('#bandeau div'),s=MEDIAS.map(m=>`<span>${m}</span>`).join('');d.innerHTML=calme?s:s+s;
  if(calme){d.style.width='auto';d.style.flexWrap='wrap'}else{const a=bandeau=d.animate([{transform:'none'},{transform:'translateX(-50%)'}],{duration:110000,iterations:Infinity});voir($('#bandeau'),ok=>ok&&!arret?a.play():a.pause());$('#bandeau').addEventListener('pointerenter',()=>a.updatePlaybackRate(.25));$('#bandeau').addEventListener('pointerleave',()=>a.updatePlaybackRate(1))}}

/* ---------- Confidentialité : qui voit quoi ---------- */
const VUES=[
  ['Toi','111111','Tu vois tout ton dossier.'],
  ['Marouane','111111','Marouane lit tout pour pouvoir te répondre. Il ne partage rien.'],
  ['Ton groupe','110001','Ton groupe voit ce que tu choisis de présenter, et ton avancement.'],
  ['Le public','000000','Le public ne voit rien, tant que tu n’as pas donné ton accord écrit.']
];
let vue=2,vueSuivante=5,vueTouchee=false;
function dessinerCoffre(){
  const l=[['Projet',etat.nom||'Le nom de ton projet'],['Ton idée','Ce que tu fais, et pour qui'],['Tes clients','Contacts et réponses'],['Tes chiffres','Prix, marge, ventes'],['Tes preuves','Documents de la semaine'],['Avancement','Semaine 2 sur 4']];
  $('#coffre').innerHTML=l.map((x,i)=>`<div class="${VUES[vue][1][i]==='1'?'':'cache'}" style="--i:${i}"><dt>${x[0]}</dt><dd>${esc(x[1])}<i></i></dd></div>`).join('');
}
$('#vues').innerHTML=VUES.map((v,i)=>`<button type="button" data-vue="${i}" aria-pressed="false">${v[0]}</button>`).join('');
function regarder(n){vue=n;$$('#vues button').forEach((b,i)=>b.setAttribute('aria-pressed',i===n));$$('#coffre>div').forEach((d,i)=>d.classList.toggle('cache',VUES[n][1][i]==='0'));$('#qui').textContent=VUES[n][2]}
$('#vues').addEventListener('click',e=>{const b=e.target.closest('button');if(b){vueTouchee=true;regarder(+b.dataset.vue)}});
animer($('.coffre'),t=>{if(!calme&&!vueTouchee&&t>vueSuivante){vueSuivante=t+5.5;regarder((vue+1)%4)}});

/* ---------- Prix : les deux barres se comparent ---------- */
if(!calme)voir($('#compare'),(ok,e,io)=>{if(ok){$$('#compare i').forEach((b,i)=>b.animate([{transform:'scaleX(0)'},{transform:'none'}],{duration:i?420:1100,delay:i?900:100,easing:sortie,fill:'backwards'}));io.disconnect()}},{threshold:.2});

/* ---------- État du visiteur ----------
   Le nom du projet et les réponses restent dans son navigateur. Ses coordonnées et son
   inscription sont sur le serveur : un cookie httpOnly permet à ce navigateur de la retrouver. */
const etat={nom:'',rep:[]};
let dossier=null,saisie={prenom:'',nom:'',pays:'CI',tel:'',mail:''},renvoiA=0;
const CLE='aff-sprint-1';
const garder=()=>{try{localStorage.setItem(CLE,JSON.stringify(etat))}catch{}};
const confirme=()=>dossier?.status==='paid';
const complet=()=>etat.rep.filter(r=>r!=null).length===QUESTIONS.length;
const axes=()=>{const r=i=>etat.rep[i]??0;return[(r(1)+r(2))/6,r(3)/3,(r(4)+(r(0)===3?3:0))/6,r(5)/3]};
const score=()=>{const base=[10,16,20,24][etat.rep[0]??0];return Math.round(base+(100-base)*axes().reduce((a,b)=>a+b)/4)};
const blocage=()=>{const a=axes();return a.indexOf(Math.min(...a))};
const moyen=()=>MOYENS.find(m=>m[0]===dossier?.paymentMethod)?.[1]||'';

function nommer(v,source){
  etat.nom=v.trim();$$('[data-projet]').forEach(e=>e.textContent=etat.nom||'Ton projet');chaine.nommer(etat.nom);dessinerCoffre();
  const place=$('#rails button .num');if(place){place.textContent=etat.nom||'Ton projet ici';$('#rails button .txt').textContent=etatPlace()}
  if(source!=='champ')$('#nom-projet').value=etat.nom;garder();
}
/* ---------- Le serveur ---------- */
const ERREURS={
  reseau:'Pas de connexion au site. Vérifie ton réseau, puis réessaie.',
  server_error:'Le site a un problème de son côté. Réessaie dans une minute.',
  rate_limited:'Trop d’essais en peu de temps. Attends dix minutes, puis réessaie.',
  validation:'Une information manque ou n’est pas valide. Vérifie les champs.',
  email_unavailable:'L’envoi d’e-mails est coupé pour le moment. Écris-nous et on t’inscrit à la main.',
  email_failed:'Le code n’est pas parti. Vérifie ton adresse e-mail, puis réessaie.',
  no_registration:'On ne retrouve pas ton inscription sur cet appareil. Reprends avec la même adresse e-mail : rien n’est perdu.',
  too_many_codes:'On t’a déjà envoyé cinq codes. Écris-nous et on t’inscrit à la main.',
  code_wrong:'Ce code ne correspond pas. Vérifie les six chiffres.',
  code_expired:'Ce code a expiré. Demande-en un nouveau.',
  code_locked:'Cinq essais ratés : ce code est bloqué. Demande-en un nouveau.'
};
const AVEC_CONTACT=/server_error|email_unavailable|email_failed|too_many_codes/;
async function api(chemin,corps){
  try{
    const r=await fetch('/api/sprint/'+chemin,corps?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(corps)}:{cache:'no-store'});
    const d=await r.json();
    if(d.cohort){PROMO.payees=d.cohort.paid;PROMO.places=d.cohort.places;PROMO.ouverte=d.cohort.open;PROMO.suivante=d.cohort.nextCohortStart}
    if(d.ok&&d.registration!==undefined)prendre(d.registration);
    return d;
  }catch{return{ok:false,error:'reseau'}}
}
function prendre(r){
  dossier=r;if(!r)return;
  saisie={prenom:r.firstName,nom:r.lastName,pays:r.country,tel:r.phone,mail:r.email};
  if(!etat.nom&&r.projectName)nommer(r.projectName);
}
function dire(erreur){const e=$('#a-erreur');if(!e)return;const m=ERREURS[erreur]||ERREURS.server_error;
  e.innerHTML=nb(esc(m)+(AVEC_CONTACT.test(erreur)||!ERREURS[erreur]?` <a href="mailto:${CONTACT}">${CONTACT}</a>`:''));e.hidden=false;e.scrollIntoView({block:'nearest'})}
/** Bloque le bouton pendant l'appel, puis le rend. */
function occuper(b,texte){const avant=b.innerHTML;b.setAttribute('aria-busy','true');b.disabled=true;b.textContent=texte;occupe=true;return()=>{occupe=false;if(b.isConnected){b.removeAttribute('aria-busy');b.disabled=false;b.innerHTML=avant}}}

function libelles(){
  const f=!dossier?complet()?2:etat.rep.some(r=>r!=null)?1:0:{email_pending:3,email_verified:4,awaiting_payment:dossier.voucherExpired?4:5,paid:6}[dossier.status];
  $$('[data-cta-score]').forEach(b=>b.textContent=['Faire mon AFF Score','Reprendre mon AFF Score','Voir mon résultat','Entrer mon code e-mail','Choisir mon paiement','Voir mon code de paiement','Voir ma place'][f]);
  $$('.barre [data-ouvrir],.collant [data-ouvrir]').forEach(b=>b.textContent=['Faire mon score','Reprendre','Mon résultat','Entrer mon code','Mon paiement','Mon code','Ma place'][f]);
  const reste=PROMO.places-PROMO.payees;
  $('[data-collant]').textContent=nb(f===6?'Première séance : lundi 1er février, 21 h GMT':!PROMO.ouverte?`Promo 01 complète. Prochain départ : ${PROMO.suivante}`:PROMO.payees?`Promo 01 : ${reste} ${reste>1?'places restantes':'place restante'} sur dix`:'Promo 01 : dix projets, départ le 1er février');
  $$('.blocage').forEach(b=>b.remove());
  if(complet()){const b=document.createElement('div');b.className='blocage';b.textContent='Ton blocage principal, d’après ton score';$('h3',semaines[blocage()]).after(b)}
}

/* ---------- Un client rejoint la foule à chaque réponse ---------- */
$$('.gens').forEach(s=>{const h=['#fff','#F5D084','#EBC6D0','#fff','#86294C','#F5D084','#EBC6D0'],rouge=s.closest('.cote');
  s.innerHTML=[0,1,2,3,10,7,4].map((n,i)=>`<g data-inv>${personne({...GENS[n],x:34+i*59,e:.96+(i%3)*.05,h:rouge&&i===4?'#CFE6D8':h[i],f:'#F5D084',tel:i%3===1?'#CFE6D8':0},170)}</g>`).join('')});
const invites=n=>$$('.gens').forEach(s=>$$('[data-inv]',s).forEach((g,i)=>g.classList.toggle('la',i<n)));
const sauter=()=>calme||$$('.cote .gens [data-inv]').forEach((g,i)=>g.animate([{transform:'none'},{transform:'translateY(-14px)',easing:'ease-in'},{transform:'none'},{transform:'translateY(-7px)',easing:'ease-in'},{transform:'none'}],{duration:900,delay:480+i*60,easing:'ease-out'}));

/* ---------- Atelier : score, coordonnées, code e-mail, paiement, code de paiement ---------- */
const atelier=$('#atelier'),zone=$('#a-ecran'),ficheScore=$('#fiche-score'),lignesScore=$$('#fiche-score li');let ou=null,occupe=false,fete=false;
accrocher([$('#a-pend')],'atelier');
const suite=()=>dossier?{email_pending:'code',email_verified:'paiement',awaiting_payment:dossier.voucherExpired?'paiement':'voucher',paid:'place'}[dossier.status]:complet()?'score':'q'+Math.max(0,QUESTIONS.findIndex((_,i)=>etat.rep[i]==null));
function ouvrir(e=suite()){if(!atelier.open){atelier.showModal();document.documentElement.style.overflow='hidden'}aller(e,1)}
function fermer(){atelier.close()}
atelier.addEventListener('close',()=>{document.documentElement.style.overflow='';ou=null;libelles()});
$('#a-fermer').onclick=fermer;
$('#a-retour').onclick=()=>{const p={score:'q6',infos:complet()?'score':null,code:'infos',paiement:dossier?.status==='awaiting_payment'&&!dossier.voucherExpired?'voucher':null}[ou]||(/^q[1-6]$/.test(ou)?'q'+(ou[1]-1):null);p?aller(p,-1):fermer()};

function majFiche(){
  const a=axes(),vu=[etat.rep[2]!=null,etat.rep[3]!=null,etat.rep[4]!=null,etat.rep[5]!=null],fini=complet()&&!/^q/.test(ou),ok=confirme();
  lignesScore.forEach((l,i)=>{$('.jauge i',l).style.cssText=`width:${vu[i]?Math.max(5,a[i]*100):0}%;transition:width .6s ${sortie}`;$('.jauge',l).hidden=ok;$('small',l).hidden=!ok;l.classList.toggle('focus',fini&&!ok&&i===blocage())});
  $('#a-tampon').hidden=!ok;$('#a-promo').textContent=ok?'Du 1er au 28 février 2027':'Fiche de départ';
}
const erreurVide='<p class="erreur" id="a-erreur" role="alert" hidden></p>';
const champ=(id,nom,attrs,valeur,type='text')=>`<div class="champ"><label for="i-${id}">${nom}</label><input id="i-${id}" type="${type}" ${attrs} value="${esc(valeur)}" aria-describedby="e-${id}"><p class="err" id="e-${id}" role="alert"></p></div>`;
const ECRANS={
  score(){
    const s=score(),b=BLOCAGES[blocage()],idee=etat.rep[0]===0,fort=etat.rep[0]===3&&Math.min(...axes())>=.65,a=axes();
    const mini=`<div class="mini">${['Client','Prix','Vente','Pitch'].map((n,i)=>`<div><span>${n}</span><span class="jauge" style="background:#fff"><i style="width:${Math.max(5,a[i]*100)}%"></i></span></div>`).join('')}</div>`;
    const texte=fort?`<div class="bloc"><h3>Tu vends déjà</h3><p>Ton projet a passé les premières étapes. Le Sprint t’aidera surtout sur le pitch et le plan des 90 jours. Si tu n’as qu’un point à régler, une séance individuelle à 20 000 F te suffira.</p></div>`
      :`<div class="bloc"><h3>${b.t}</h3><p>${FREINS[etat.rep[6]]}</p></div><div class="soir"><b>À faire ce soir</b>${b.s}</div><p style="margin-top:16px;font-weight:600">${idee?'C’est le meilleur moment pour commencer : une erreur corrigée maintenant ne te coûte rien. ':''}${b.w}</p>`;
    return `<h2 id="a-titre" tabindex="-1">${esc(etat.nom||'Ton projet')} part avec</h2><div class="score"><b data-compte="${s}">${calme?s:0}</b><span>points sur 100</span></div>${mini}${texte}
      <div class="actions colle"><button class="cta" type="button" data-aller="infos">Rejoindre la Promo 01</button>${fort?'<button class="lien" type="button" data-vers=".solo">Voir la séance individuelle</button>':'<button class="lien" type="button" data-vers="#programme">Revoir le programme</button>'}</div>`},

  infos:()=>`<h2 id="a-titre" tabindex="-1">Où t’envoyer ton devis ?</h2><p class="aide">On vérifie ton e-mail avec un code à six chiffres. Ton numéro sert à confirmer ton dépôt.</p>
    <form id="f-infos" novalidate>${etat.nom?'':champ('projet','Nom du projet','maxlength="24"','')}
    <div class="champ" style="margin-top:22px"><div class="paire">
      <div><label for="i-prenom">Prénom</label><input id="i-prenom" autocomplete="given-name" maxlength="60" value="${esc(saisie.prenom)}" aria-describedby="e-prenom"><p class="err" id="e-prenom" role="alert"></p></div>
      <div><label for="i-nom">Nom</label><input id="i-nom" autocomplete="family-name" maxlength="60" value="${esc(saisie.nom)}" aria-describedby="e-nom"><p class="err" id="e-nom" role="alert"></p></div></div></div>
    <div class="champ" style="margin-top:0"><label for="i-tel">Téléphone (WhatsApp)</label><div class="duo"><select id="i-pays" aria-label="Pays">${PAYS.map(p=>`<option value="${p[0]}"${p[0]===saisie.pays?' selected':''}>${p[1]} ${p[2]}</option>`).join('')}</select><input id="i-tel" type="tel" inputmode="tel" autocomplete="tel" maxlength="24" value="${esc(saisie.tel)}" aria-describedby="e-tel"></div><p class="err" id="e-tel" role="alert"></p></div>
    <div class="champ" style="margin-top:0"><label for="i-mail">E-mail</label><input id="i-mail" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="254" value="${esc(saisie.mail)}" aria-describedby="e-mail"><p class="err" id="e-mail" role="alert"></p></div>
    <div class="miel" aria-hidden="true"><label>Ne remplis pas ce champ <input id="i-site" tabindex="-1" autocomplete="off"></label></div>
    ${erreurVide}<div class="actions" style="margin-top:8px"><button class="cta" type="submit">Recevoir mon code</button></div>
    <p class="note">En continuant, tu acceptes que l’on utilise ces informations pour gérer ton inscription. <a href="/fr/privacy" target="_blank">Données personnelles</a></p></form>`,

  code:()=>`<h2 id="a-titre" tabindex="-1">Entre ton code</h2><p class="aide">On l’envoie à <b>${esc(dossier.email)}</b>. Il est valable dix minutes. Regarde aussi dans les spams.</p>
    <form id="f-code" novalidate><div class="champ"><label for="i-code">Code à six chiffres</label><input class="code-mail" id="i-code" inputmode="numeric" autocomplete="one-time-code" maxlength="7" aria-describedby="e-code"><p class="err" id="e-code" role="alert"></p></div>
    ${erreurVide}<div class="actions" style="margin-top:8px"><button class="cta" type="submit">Valider mon e-mail</button></div>
    <div class="actions" style="margin-top:14px"><button class="lien" type="button" id="b-renvoi">Renvoyer le code</button><button class="lien" type="button" data-aller="infos">Changer d’adresse</button></div></form>`,

  paiement:()=>`<h2 id="a-titre" tabindex="-1">Comment tu paies ?</h2>${dossier.voucherExpired?`<p class="aide">Ton code ${esc(dossier.voucherCode)} a expiré. Choisis ton moyen de paiement pour en recevoir un nouveau.</p>`:''}<form id="f-paie" novalidate>
    <div class="recap"><b>Sprint AFF, Promo 01</b><span>Du 1er au 28 février, huit séances en direct</span><strong>${francs(PROMO.prix)}</strong></div>
    <fieldset class="champ"><legend>Moyen de paiement, en une fois</legend><div class="choix">${MOYENS.map(m=>`<label><input type="radio" name="moyen" value="${m[0]}"${m[0]===dossier.paymentMethod?' checked':''}><span>${m[1]}</span></label>`).join('')}</div><p class="err" id="e-moyen" role="alert"></p></fieldset>
    <label class="engage" for="i-engage" style="margin-top:4px"><input type="checkbox" id="i-engage"${dossier.voucherCode?' checked':''}><span>Je m’engage : six heures de travail par semaine, une preuve chaque dimanche, et le secret sur les projets des autres.</span></label>
    <div class="champ" style="margin-top:0"><p class="err" id="e-engage" role="alert"></p></div>
    ${erreurVide}<div class="actions" style="margin-top:8px"><button class="cta" type="submit">Obtenir mon code de paiement</button></div>
    <p class="note">En validant, tu acceptes les <a href="/fr/terms" target="_blank">conditions du Sprint</a>. Rien n’est débité ici.</p></form>`,

  voucher(){const m=moyen();
    return `<h2 id="a-titre" tabindex="-1">Ton code de paiement</h2>
    <div class="billet" id="billet"><span>${francs(dossier.amountXof)} par ${m}</span><b>${esc(dossier.voucherCode)}</b><small>Valable jusqu’au ${esc(dossier.voucherDeadline)}</small><button class="lien" type="button" id="b-copier" data-texte="${esc(dossier.voucherCode)}">Copier le code</button></div>
    <ol class="etapes"><li><span>Envoie ton code sur WhatsApp. Le message est déjà écrit.</span></li><li><span>Tu reçois le numéro de dépôt ${m}. Dépose ${francs(dossier.amountXof)}.</span></li><li><span>Envoie la capture dans la même discussion. Ta place est confirmée par e-mail dès que le dépôt est arrivé.</span></li></ol>
    <div class="actions">${dossier.whatsappUrl?`<a class="cta" href="${esc(dossier.whatsappUrl)}" target="_blank" rel="noopener">Envoyer mon code sur WhatsApp</a>`:`<a class="cta" href="mailto:${CONTACT}?subject=${encodeURIComponent('Sprint AFF, code '+dossier.voucherCode)}">Envoyer mon code par e-mail</a>`}<button class="lien" type="button" data-aller="paiement">Changer de moyen de paiement</button></div>
    <p class="note">${dossier.quoteEmailSent?`Ton devis est parti à ${esc(dossier.email)}.`:'Ton devis n’a pas pu partir par e-mail. Garde bien ce code.'} AFF ne te demandera jamais ton code secret Wave, Orange Money ou Moov Money.</p>`},

  place(){const p=PAYS.find(x=>x[0]===dossier.country),h=p?.[3]===22?` (22 h, heure ${p[0]==='FR'?'de Paris':'locale'})`:'';
    return `<h2 id="a-titre" tabindex="-1">Bienvenue dans la Promo 01, ${esc(dossier.firstName)}</h2><p class="aide">Ton paiement est arrivé et ta place est confirmée.</p>
    <ol class="etapes"><li><span>Première séance : lundi 1er février à 21 h GMT${h}, sur Google Meet.</span></li><li><span>Avant cette date, tu reçois par e-mail le lien Google Meet et l’engagement de confidentialité à signer.</span></li><li><span>D’ici là, fais l’exercice « À faire ce soir » de ton AFF Score.</span></li></ol>
    <div class="soir"><b>Tu veux l’annoncer ? Ton projet reste secret</b><p id="t-annonce">Du 1er au 28 février, je rejoins la Promo 01 d’Africa Founders Factory. Quatre semaines pour faire avancer mon projet pour de vrai. Demandez-moi où j’en suis !</p><button class="lien" type="button" id="b-copier" data-cible="#t-annonce">Copier mon annonce</button></div>
    <div class="actions"><button class="cta" type="button" data-vers="#mur">Voir ma promo</button></div>`},

  complet:()=>`<h2 id="a-titre" tabindex="-1">La Promo 01 est ${PROMO.payees>=PROMO.places?'complète':'lancée'}</h2><p class="aide">La suivante démarre le ${esc(PROMO.suivante)}. Écris-nous pour être prévenu à l’ouverture des inscriptions.</p>
    <div class="actions"><a class="cta" href="mailto:${CONTACT}?subject=${encodeURIComponent('Sprint AFF, promo suivante')}">Écrire à AFF</a><button class="lien" type="button" data-vers=".solo">Voir la séance individuelle</button></div>`
};
async function aller(e,sens=1){
  if(!PROMO.ouverte&&!confirme()&&/^(infos|code|paiement)$/.test(e))e='complet';
  ou=e;const q=/^q(\d)$/.exec(e),i=q&&+q[1];
  zone.innerHTML=nb(q?`<h2 id="a-titre" tabindex="-1">${QUESTIONS[i].q}</h2>${QUESTIONS[i].a?`<p class="aide">${QUESTIONS[i].a}</p>`:''}<div class="options">${QUESTIONS[i].o.map((o,k)=>`<button class="opt${etat.rep[i]===k?' ok':''}" type="button" data-rep="${k}"><span class="trou"></span><span>${o}</span></button>`).join('')}</div>`:ECRANS[e]());
  const pas=$('#a-pas');pas.style.visibility=q?'':'hidden';pas.innerHTML=QUESTIONS.map((_,k)=>`<i class="${etat.rep[k]!=null?'ok':''}"></i>`).join('');pas.setAttribute('aria-label',q?`Question ${i+1} sur ${QUESTIONS.length}`:'');
  $('#a-retour').style.visibility=/voucher|place|complet/.test(e)?'hidden':'';$('#poste').scrollTop=0;majFiche();invites(confirme()?7:etat.rep.filter(r=>r!=null).length);$('#a-titre').style.outline='none';$('#a-titre').focus({preventScroll:true});
  if(!calme)zone.animate([{transform:`translateX(${46*sens}px)`,opacity:0},{transform:'none',opacity:1}],{duration:260,easing:sortie});
  if(e==='score')compter($('[data-compte]'));
  if(e==='code'){$('#i-code').focus();rebours()}
  if(e==='voucher'&&!calme)$('#billet').animate([{transform:'translateY(-26px) rotate(-2.5deg)'},{transform:'none'}],{duration:520,delay:120,easing:ressort,fill:'backwards'});
  if(e==='place'&&!fete){fete=true;feter();sauter()}
}
function rebours(){const b=$('#b-renvoi');if(!b)return;const r=Math.ceil((renvoiA-Date.now())/1000);b.disabled=r>0;b.textContent=r>0?`Renvoyer le code dans ${r} s`:'Renvoyer le code';if(r>0)setTimeout(rebours,500)}
function compter(el){const fin=+el.dataset.compte;if(calme){el.textContent=fin;return}const d=performance.now();const f=t=>{const u=Math.min(1,(t-d)/1100);el.textContent=Math.round(fin*(1-(1-u)**4));if(u<1&&el.isConnected)requestAnimationFrame(f)};requestAnimationFrame(f);el.animate([{transform:'scale(.8)'},{transform:'none'}],{duration:700,easing:ressort})}
zone.addEventListener('click',async ev=>{
  const b=ev.target.closest('button');if(!b||occupe)return;
  if(b.dataset.rep!=null){occupe=true;const i=+ou[1];etat.rep[i]=+b.dataset.rep;$$('.opt',zone).forEach(o=>o.classList.toggle('ok',o===b));garder();
    const[x,y]=centre($('.trou',b));pastilles(x,y,['#fff']);vibrer(12);if(!calme)b.animate([{transform:'translateY(4px) scale(.985)'},{transform:'none'}],{duration:240,easing:ressort});
    pousser(pendules.find(p=>p.zone==='atelier'),(Math.random()<.5?-1:1)*14);$$('#a-pas i')[i].className='ok';majFiche();invites(etat.rep.filter(r=>r!=null).length);await attendre(calme?120:430);occupe=false;if(!atelier.open)return;
    if(i<QUESTIONS.length-1)aller('q'+(i+1));else{libelles();aller('score')}return}
  if(b.dataset.aller)return aller(b.dataset.aller,b.dataset.aller==='infos'&&ou==='code'?-1:1);
  if(b.dataset.vers){fermer();await attendre(30);$(b.dataset.vers).scrollIntoView({behavior:calme?'auto':'smooth',block:'start'});return}
  if(b.id==='b-copier'){const s=b.dataset.texte||$(b.dataset.cible).textContent;try{await navigator.clipboard.writeText(s);b.textContent='Copié'}catch{getSelection().selectAllChildren(b.dataset.cible?$(b.dataset.cible):$('#billet b'));b.textContent='Texte sélectionné, copie-le'}return}
  if(b.id==='b-renvoi'){const rendre=occuper(b,'Envoi du code');const d=await api('resend',{});rendre();if(ou!=='code')return;
    if(d.ok){renvoiA=Date.now()+60000;$('#a-erreur').hidden=true;$('#e-code').textContent='';if(dossier.status!=='email_pending')return aller(suite());rebours();return}
    if(d.error==='cooldown'){renvoiA=Date.now()+d.retryAfterSeconds*1000;return rebours()}
    if(d.error==='no_registration'){dossier=null;await aller('infos',-1)}dire(d.error)}
});
zone.addEventListener('input',e=>{const id=e.target.id,c={'i-prenom':'prenom','i-nom':'nom','i-tel':'tel','i-mail':'mail','i-pays':'pays'}[id];
  if(c)saisie[c]=e.target.value;if(id==='i-projet')nommer(e.target.value);
  const err=$('#e-'+id.slice(2));if(err)err.textContent='';e.target.removeAttribute('aria-invalid');if(e.target.name==='moyen')$('#e-moyen').textContent='';
  if(id==='i-code'&&e.target.value.replace(/\D/g,'').length===6&&!occupe)e.target.form.requestSubmit()});
const CHAMPS={firstName:['prenom','Écris ton prénom.'],lastName:['nom','Écris ton nom de famille.'],phone:['tel',''],email:['mail','Vérifie ton adresse : elle doit ressembler à awa@exemple.com.']};
function montrer(champs){champs.forEach(f=>{const[id,m]=CHAMPS[f],i=$('#i-'+id);$('#e-'+id).textContent=nb(m||(saisie.pays==='ZZ'?'Écris le numéro complet, avec + et l’indicatif du pays.':saisie.pays==='CI'?'Il faut dix chiffres, par exemple 07 00 00 00 00.':'Ce numéro ne correspond pas au pays choisi.'));i.setAttribute('aria-invalid','true')});$('#i-'+CHAMPS[champs[0]][0]).focus()}
zone.addEventListener('submit',async e=>{e.preventDefault();if(occupe)return;const f=e.target,b=$('button[type=submit]',f);
  if(f.id==='f-infos'){
    const vides=[['firstName',saisie.prenom],['lastName',saisie.nom],['phone',saisie.tel],['email',saisie.mail]].filter(x=>!x[1].trim()).map(x=>x[0]);if(vides.length)return montrer(vides);
    const rendre=occuper(b,'Envoi du code');
    const d=await api('registrations',{firstName:saisie.prenom,lastName:saisie.nom,country:saisie.pays,phone:saisie.tel,email:saisie.mail,projectName:etat.nom,answers:complet()?etat.rep:null,website:$('#i-site').value});
    rendre();if(ou!=='infos')return;
    if(d.ok){renvoiA=Date.now()+60000;libelles();return aller(suite())}
    if(d.fields)return montrer(d.fields);
    if(d.error==='already_registered'){await api('me');return aller(suite())}
    if(/closed|full/.test(d.error))return aller('complet');dire(d.error)}
  if(f.id==='f-code'){
    const code=$('#i-code').value.replace(/\D/g,'');if(code.length!==6){$('#e-code').textContent='Il faut six chiffres.';return $('#i-code').focus()}
    const rendre=occuper(b,'Vérification');const d=await api('verify',{code});rendre();if(ou!=='code')return;
    if(d.ok){vibrer(12);libelles();return aller(suite())}
    if(d.error==='no_registration'){dossier=null;await aller('infos',-1);return dire(d.error)}
    if(/^code_/.test(d.error)){$('#e-code').textContent=nb(ERREURS[d.error]);if(d.error!=='code_wrong')$('#i-code').value='';return $('#i-code').select()}dire(d.error)}
  if(f.id==='f-paie'){
    const m=$('[name=moyen]:checked',f)?.value;if(!m){$('#e-moyen').textContent='Choisis ton moyen de paiement.';return $('[name=moyen]',f).focus()}
    if(!$('#i-engage').checked){$('#e-engage').textContent='Coche cette case pour rejoindre la promo.';return $('#i-engage').focus()}
    const rendre=occuper(b,'Création de ton code');const d=await api('payment',{method:m,commitment:true});rendre();if(ou!=='paiement')return;
    if(d.ok){vibrer([20,60,30]);libelles();return aller(suite())}
    if(/closed|full/.test(d.error))return aller('complet');
    if(/no_registration|not_verified/.test(d.error)){dossier=null;await aller('infos',-1);return dire('no_registration')}dire(d.error)}
});
function feter(){vibrer([20,60,30]);const t=$('#a-tampon');if(calme)return;
  const visible=t.offsetParent!==null;if(visible){t.animate([{transform:'rotate(-24deg) scale(3.2)',opacity:0},{transform:'rotate(-9deg) scale(.9)',opacity:1,offset:.6},{transform:'rotate(-11deg) scale(1)',opacity:1}],{duration:460,delay:240,easing:'cubic-bezier(.5,0,.8,.4)',fill:'backwards'});setTimeout(()=>{pousser(pendules.find(p=>p.zone==='atelier'),24);const[x,y]=centre(t);pastilles(x,y,['#F5D084','#fff','#CFE6D8','#EBC6D0'],30,1.4)},520)}
  else setTimeout(()=>pastilles(innerWidth/2,innerHeight*.28,['#F5D084','#fff','#86294C','#EBC6D0'],30,1.2),200)}

/* ---------- Boutons de la page ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('[data-ouvrir],[data-rejoindre]');if(!b)return;b.dataset.rejoindre!=null&&!dossier?ouvrir('infos'):ouvrir()});
$('#nom-projet').addEventListener('input',e=>nommer(e.target.value,'champ'));
$('#f-depart').addEventListener('submit',e=>{e.preventDefault();document.activeElement?.blur();ouvrir()});
const enVue=new Set(),collant=$('#collant');['.accroche','.tarif','.fin .cta'].forEach(s=>voir($(s),(ok,e)=>{ok?enVue.add(s):enVue.delete(s);collant.classList.toggle('vu',!enVue.size&&scrollY>200)}));

/* ---------- Départ : on reprend là où le visiteur s'était arrêté ---------- */
{let s;try{s=JSON.parse(localStorage.getItem(CLE))}catch{}
  if(typeof s?.nom==='string')etat.nom=s.nom.slice(0,24);if(Array.isArray(s?.rep))etat.rep=QUESTIONS.map((_,i)=>[0,1,2,3].includes(s.rep[i])?s.rep[i]:null)}
dessinerMur();nommer(etat.nom);regarder(vue);libelles();majProgramme();
const relire=async()=>{const avant=dossier?.status;await api('me');dessinerMur();libelles();return avant!==dossier?.status};
relire().then(()=>{if(location.hash==='#inscription')ouvrir()});
// Retour de WhatsApp : si le dépôt vient d'être confirmé, la page le montre tout de suite.
document.addEventListener('visibilitychange',async()=>{if(document.visibilityState==='visible'&&dossier?.status==='awaiting_payment'&&await relire()&&ou==='voucher')aller(suite())});
}
