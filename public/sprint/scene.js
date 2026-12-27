// Chaîne d'usine : chaque image est une fonction du temps, donc testable et rejouable.
// Gestes lents et couleurs franches sans être criardes : voir style.css. Tout papier blanc porte un filet (FILET), sinon il se dilue dans le décor.
// Sigle AFF au trait : A pour Afrique, FF comme le bouton « avance rapide ». Cadre 105 x 54.
const SIGLE=['M4,50L26,4L48,50','M59,4L82,27L59,50','M78,4L101,27L78,50'];
const sigle=(c,e=4.4)=>SIGLE.map((d,i)=>`<path d="${d}" fill="none" stroke="${c[i]}" stroke-width="${e}" stroke-linecap="round" stroke-linejoin="round" pathLength="100"/>`).join('');
// le trait du A se dessine, puis les deux chevrons filent vers l'avant
function tracerSigle(svg,retard=0){
  const [a,b,c]=svg.querySelectorAll('path');
  a.animate([{strokeDasharray:'100 100',strokeDashoffset:100},{strokeDasharray:'100 100',strokeDashoffset:0}],{duration:620,delay:retard,easing:'cubic-bezier(.6,0,.2,1)',fill:'backwards'});
  [b,c].forEach((p,i)=>p.animate([{transform:'translateX(-46px)',opacity:0},{transform:'translateX(7px)',opacity:1,offset:.55},{transform:'none',offset:.72},{transform:'translateX(6px)',offset:.84},{transform:'none'}],{duration:900,delay:retard+430+i*110,easing:'ease-out',fill:'backwards'}));
}
function avancer(svg){[...svg.querySelectorAll('path')].slice(1).forEach((p,i)=>p.animate([{transform:'none'},{transform:'translateX(8px)'},{transform:'none'}],{duration:300,delay:i*70,iterations:2,easing:'ease-out'}))}

const NOIR='#33222A',FILET='stroke="#3F1529" stroke-opacity=".42"';
// coiffes : [derrière la tête, devant la tête], dans la couleur demandée
const COIFFE={
  afro:c=>[`<circle cy="-126" r="25" fill="${c}"/>`,''],
  tresses:c=>[`<path d="M-20,-112a20,22 0 0 1 40,0v34h-7v-34l-5,-8h-17l-4,8v34h-7z" fill="${c}"/>`,''],
  court:c=>['',`<path d="M-19,-116a19,20 0 0 1 38,0l-4,-6h-30z" fill="${c}"/>`],
  chignon:c=>['',`<circle cy="-146" r="11" fill="${c}"/><path d="M-19,-114a19,21 0 0 1 38,0l-5,-9h-28z" fill="${c}"/>`],
  foulard:c=>['',`<path d="M-21,-116a21,23 0 0 1 42,0l-6,-5h-30z" fill="${c}"/><path d="M14,-130l16,-10l-2,16l-10,2z" fill="${c}"/>`],
  casquette:c=>['',`<path d="M-20,-117a20,20 0 0 1 40,0h14v5h-54z" fill="${c}"/>`],
  long:c=>[`<path d="M-23,-113a23,23 0 0 1 46,0V-85q0,8 -8,8H-15q-8,0 -8,-8Z" fill="${c}"/>`,`<path d="M-19,-110a19,21 0 0 1 38,-2q-4,-10 -13,-13q-9,9 -25,15z" fill="${c}"/>`],
  meche:c=>['',`<path d="M-20,-111q-4,-23 16,-25q24,-2 23,24l-4,-9q-15,1 -25,-5q-7,5 -10,15z" fill="${c}"/>`],
  barbe:c=>['',`<path d="M-19,-116a19,20 0 0 1 38,0l-4,-6h-30z" fill="${c}"/><path d="M-19,-112a19,19.500 0 0 0 38,0q-3,5 -8,5q-11,-3 -22,0q-5,0 -8,-5z" fill="${c}"/>`],
  boucles:c=>[`<g fill="${c}"><circle cx="-18" cy="-120" r="9"/><circle cx="-10" cy="-131" r="10"/><circle cx="5" cy="-133" r="10.500"/><circle cx="17" cy="-123" r="9.500"/><circle cx="-20" cy="-108" r="7"/><circle cx="20" cy="-109" r="7"/></g>`,`<g fill="${c}"><circle cx="-11" cy="-126" r="6"/><circle cx="0" cy="-129" r="7"/><circle cx="11" cy="-125" r="6"/></g>`]};
// Rang pair : une personne subsaharienne. Rang impair : une personne blanche. Chaque scène prend autant de l'un que de l'autre, dans tous les rôles.
const GENS=[
  {p:'#6B3A26',t:'afro'},{p:'#F5CDB0',t:'long',c:'#7A4A22'},{p:'#4A2417',t:'foulard'},{p:'#EDBB98',t:'barbe',c:'#9C5A2A'},
  {p:'#8A5236',t:'court'},{p:'#F8D9C4',t:'meche',c:'#D9A33B'},{p:'#5B2E1E',t:'chignon'},{p:'#F3C6A5',t:'chignon',c:'#B4532A'},
  {p:'#3E1F16',t:'casquette'},{p:'#E9B28C',t:'court',c:'#3A2216'},{p:'#7A4430',t:'tresses'},{p:'#F8D5BE',t:'boucles',c:'#8A4B22'}];
// une personne : x, sol, échelle, peau, haut, coiffe, objet levé
function personne(g,sol){
  const [arriere,avant]=COIFFE[g.t](/foulard|casquette/.test(g.t)?g.f||'#F2B7C8':g.c||NOIR);
  const objet=g.tel&&g.bras!==false?`<g transform="translate(40,-140) rotate(12)"><rect x="-9" y="-16" width="18" height="30" rx="3.5" fill="#3F1529"/><rect x="-6.5" y="-12.5" width="13" height="21" rx="1.5" fill="${g.tel}"/></g>`:'';
  return `<g data-gens transform="translate(${g.x},${sol}) scale(${g.e})">${arriere}${objet}
    ${g.bras===false?'':`<path d="M22,-70Q46,-84 40,-122" fill="none" stroke="${g.h}" stroke-width="15" stroke-linecap="round"/><circle cx="40" cy="-126" r="8.5" fill="${g.p}"/>`}
    <path d="M-31,0V-58a24,24 0 0 1 24,-24H7a24,24 0 0 1 24,24V0Z" fill="${g.h}"/><path d="M12,-82a24,24 0 0 1 19,24V0H12Z" fill="#3F1529" opacity=".1"/>
    <rect x="-8" y="-98" width="16" height="22" rx="7" fill="${g.p}"/><circle cy="-112" r="19" fill="${g.p}"/>${avant}
    <circle cx="-7" cy="-112" r="2" fill="${NOIR}"/><circle cx="6" cy="-112" r="2" fill="${NOIR}"/><path d="M-6,-104q6,6 12,0" fill="none" stroke="${NOIR}" stroke-width="2" stroke-linecap="round"/></g>`;
}
// la foule de clients : une ola qui traverse l'écran
function foule(svg){
  const h=['#FFFFFF','#FBC95B','#BDE9CE','#F2B7C8'],alterne=[0,1,1,0,1,0,0,1],tel=['#BDE9CE',0,'#FBC95B',0,0,'#BDE9CE',0];
  let W=1200,H=260,D=[],N=[];
  const dessiner=()=>{D=[];const n=Math.ceil(W/74)+1;
    for(let l=0;l<2;l++)for(let i=0;i<n;i++){const k=i*3+l*5;D.push({x:i*74+(l?0:37)-10,y:H+(l?34:-6),e:(l?1.12:.98)+((k*7)%5)*.02,...GENS[2*((i*5+l*2+(i>>3))%6)+(alterne[i%8]^l)],h:h[(k+l*2+(i>>2))%4],f:h[(k+l*2+(i>>2)+1)%4],tel:tel[(i*3+l*2)%7],i,l})}
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=D.map(d=>personne(d,d.y)).join('');N=[...svg.querySelectorAll('[data-gens]')]};
  return {taille(w,hh){W=w;H=hh;dessiner()},image(tps){const n=W/74;N.forEach((g,k)=>{const d=D[k],u=((tps*3.4-d.i-d.l*.6)%(n+9)+n+9)%(n+9),s=u<4.2?Math.sin(u/4.2*Math.PI)**2*18:0;g.setAttribute('transform',`translate(${d.x},${(d.y-s).toFixed(1)}) scale(${d.e})`)})}};
}

function usine(svg){
  const P=300,RAIL=104,SOL=404,T=2.7,N=5,TROUS=[-36,-12,12,36];
  const C={bissap:'#8C1747',mur:'#EFC0CD',nuit:'#3F1529',ombre:'#D78FA6',sol:'#B0607C',vitre:'#D28AA2',menthe:'#C6EED5',mentheO:'#7FC99E',mentheS:'#5FB384',ging:'#FBC95B',gingO:'#DFA432',rose:'#F2B7C8',rail:'#9F4D6E',blanc:'#FFFFFF',loin:'#B8E0C8',feuille:'#7FC99E',tronc:'#BFA08F'};
  const postes=[{nom:'Client',sem:'Semaine 1',dit:'C’est pour moi !'},{nom:'Prix',sem:'Semaine 2',dit:'5 000 F, ça va'},{nom:'Vente',sem:'Semaine 3',dit:'Je prends'},{nom:'Pitch',sem:'Semaine 4',dit:'J’investis !'}];
  const icones=[
    '<path d="M-12,-9h16a5,5 0 0 1 5,5v4a5,5 0 0 1 -5,5h-8l-6,6v-6h-2a5,5 0 0 1 -5,-5v-4a5,5 0 0 1 5,-5z"/>',
    '<path fill-rule="evenodd" d="M-12,-11h11l13,13l-11,11l-13,-13zM-7,-3a3,3 0 1 0 0,-6a3,3 0 0 0 0,6z"/>',
    '<path fill-rule="evenodd" d="M0,-13a13,13 0 1 0 0,26a13,13 0 0 0 0,-26zM0,-8.5a8.5,8.5 0 1 1 0,17a8.5,8.5 0 0 1 0,-17zM-1.8,-5h3.6v10h-3.6z"/>',
    '<path d="M0,-14a5.5,5.5 0 0 1 5.5,5.5v6a5.5,5.5 0 0 1 -11,0v-6a5.5,5.5 0 0 1 5.5,-5.5zM-10,-4h3a7,7 0 0 0 14,0h3a10,10 0 0 1 -8.5,9.8v3.7h4.5v3h-12v-3h4.5v-3.7a10,10 0 0 1 -8.5,-9.8z"/>'];
  // le toit monte vers la droite comme le logo sur grand écran ; il reste régulier sur téléphone
  function batiment(grand){
    const montee=grand?34:0,toit=i=>({g:(i-.5)*P,d:(i+.5)*P,yg:66-montee*i,yd:-8-montee*i}),pente=74/P;
    let b=`<rect x="652" y="${grand?-150:-66}" width="36" height="150" fill="${C.ombre}"/><rect x="645" y="${grand?-156:-72}" width="50" height="13" fill="${C.mentheO}"/>`;
    b+=`<path d="${'M-150,404'+[0,1,2,3].map(i=>{const r=toit(i);return `V${r.yg}L${r.d},${r.yd}`}).join('')+'V404Z'}" fill="${C.mur}"/>`;
    [0,1,2,3].forEach(i=>{const r=toit(i),y=(x,o)=>(r.yg-pente*(x-r.g)+o).toFixed(1);
      for(let l=0;l<1+(grand&&i>1);l++)for(let v=0;v<5;v++){const a=r.g+22+v*53,c=a+42,o=26+l*46,allume=[[1],[3],[0,8],[2,6]][i].includes(l*5+v);
        b+=`<path d="M${a},${y(a,o)}L${c},${y(c,o)}V${y(c,o+36)}L${a},${y(a,o+36)}Z" fill="${allume?C.ging:C.vitre}"/>`}
      if(i===3)b+=`<path d="M876,${y(876,8)}L812,404H988L924,${y(924,8)}Z" fill="#F6D3DD"/>`;
      b+=`<path d="M${r.g},${r.yg+7}L${r.d},${r.yd+7}v13L${r.g},${r.yg+20}Z" fill="${C.ombre}"/>`;
      if(i<3)b+=`<rect x="${r.d-5}" y="${r.yd}" width="10" height="${toit(i+1).yg-r.yd+10}" fill="${C.mentheO}"/>`;
      b+=`<path d="M${r.g-10},${y(r.g-10,-8)}L${r.d+5},${y(r.d+5,-8)}V${y(r.d+5,8)}L${r.g-10},${y(r.g-10,8)}Z" fill="${C.menthe}"/>`;
    });
    return b;
  }
  const machine=(p,i)=>`<g transform="translate(${i*P},${SOL})">
    <g data-machoire><rect x="${TROUS[i]-19}" y="-128" width="38" height="60" rx="7" fill="${C.nuit}"/><circle cx="${TROUS[i]}" cy="-110" r="9" fill="${C.ging}"/></g>
    <g data-corps><rect x="-84" y="-112" width="168" height="112" rx="12" fill="${C.menthe}"/><path d="M62,-112H72a12,12 0 0 1 12,12V-12a12,12 0 0 1 -12,12H62Z" fill="${C.mentheO}"/><rect x="-84" y="-14" width="168" height="14" fill="${C.mentheS}"/>
    <circle cx="-54" cy="-74" r="21" fill="${C.nuit}"/><g data-icone transform="translate(-54,-74)" fill="${C.menthe}">${icones[i]}</g>
    <text x="-24" y="-80" class="s-sem">${p.sem}</text><text x="-24" y="-56" class="s-nom">${p.nom}</text>
    <rect x="-70" y="-38" width="106" height="10" rx="5" fill="${C.mentheO}"/><rect data-jauge x="-70" y="-38" width="0" height="10" rx="5" fill="${C.bissap}"/>
    <path data-lampe d="M56,-112a11,11 0 0 1 22,0z" fill="${C.gingO}"/></g></g>`;
  const carte=j=>`<g data-carte="${j}"><path d="M0,0V20" stroke="${C.rail}" stroke-width="3"/><circle r="7" fill="${C.rail}"/><circle r="2.6" fill="#fff"/>
    <path data-fond d="M-59,24a8,8 0 0 1 8,-8H38L59,37V158a8,8 0 0 1 -8,8H-51a8,8 0 0 1 -8,-8Z" fill="#fff" ${FILET} stroke-width="1.8"/><path d="M38,16V29a8,8 0 0 0 8,8H59Z" fill="${C.nuit}" opacity=".14"/>
    <text data-nom x="-46" y="51" class="s-projet"></text>
    ${[0,1,2,3].map(l=>`<rect data-ligne x="-46" y="${66+l*16}" width="${[88,72,82,60][l]}" height="8" rx="4" fill="${C.nuit}" opacity=".16"/>`).join('')}
    ${TROUS.map(x=>`<circle data-trou cx="${x}" cy="148" r="8" fill="none" stroke="${C.nuit}" stroke-opacity=".35" stroke-width="2" stroke-dasharray="3 3"/>`).join('')}</g>`;
  const gens=usine.gens=[
    {x:1118,e:1,h:C.blanc,...GENS[0]},{x:1180,e:.92,h:C.ging,...GENS[1]},{x:1246,e:1.06,h:C.rose,...GENS[4]},{x:1306,e:.96,h:C.menthe,...GENS[3]},{x:1366,e:1.02,h:C.blanc,...GENS[2]},{x:1430,e:.94,h:C.ging,...GENS[5]}];
  const palmier=(x,h,e=1)=>`<g transform="translate(${x},${SOL}) scale(${e})"><path d="M-6,0Q4,${-h/2} -2,${-h}h9Q14,${-h/2} 8,0Z" fill="${C.tronc}"/>${[-150,-118,-62,-30,8,172].map(a=>`<path transform="translate(2,${-h}) rotate(${a})" d="M0,0Q42,-26 88,4Q44,-6 0,6Z" fill="${C.feuille}"/>`).join('')}</g>`;
  const immeuble=(x,l,h,f=C.loin)=>`<rect x="${x}" y="${SOL-h}" width="${l}" height="${h}" fill="${f}"/>`;
  svg.innerHTML=`<defs><clipPath id="s-coupe"><rect x="-4000" y="-4000" width="9000" height="4404"/></clipPath></defs>
   <g data-loin><circle data-soleil cx="1010" cy="-60" r="118" fill="${C.ging}"/>${[[-900,120,150],[-760,70,240],[-680,140,120],[-520,80,190],[-430,60,280],[-360,130,140],[1080,90,250],[1180,70,180],[1262,110,300],[1384,80,210],[1476,130,160],[1620,70,260],[1700,150,140],[1860,90,220]].map(a=>immeuble(...a)).join('')}</g>
   <g data-monde>${palmier(-236,176)}${palmier(-318,128,.9)}${palmier(1500,190)}
   <g data-fumee>${[0,1,2,3].map(()=>`<circle r="10" fill="#fff"/>`).join('')}</g><g data-bat></g>
   <g data-panneau><path d="M806,-140V-46M1006,-140V-94" stroke="${C.rail}" stroke-width="8"/><rect x="764" y="-240" width="284" height="104" rx="14" fill="#fff" ${FILET} stroke-width="2"/><text x="789" y="-198" class="s-pan1">Promo 01 : 10 projets</text><text x="789" y="-164" class="s-pan2">Départ lundi 1er février</text></g>
   ${[-300,-150,0,150,300,450,600,750,900,1050,1200,1350,1500].map(x=>x>=-150&&x<=1050?'':`<rect x="${x-4}" y="${RAIL}" width="8" height="${SOL-RAIL}" fill="${C.ombre}"/>`).join('')}
   <rect x="-1200" y="${RAIL-3}" width="3600" height="6" fill="${C.rail}"/>
   <rect x="-2000" y="${SOL}" width="5200" height="700" fill="${C.sol}"/>
   <g data-cartes>${[0,1,2,3,4,5].map(carte).join('')}</g>
   <g data-confettis>${[0,1,2,3].map(()=>`<circle r="7.5"/>`).join('')}</g>
   ${postes.map(machine).join('')}
   <g>${gens.map(g=>personne(g,SOL)).join('')}</g>
   <g data-bulles>${postes.map((p,i)=>`<g data-bulle><rect x="-22" y="-40" width="${p.dit.length*8.7+30}" height="44" rx="14" fill="#fff" ${FILET} stroke-width="1.8"/><path d="M-13,3.200L-26,22L9,3.200" fill="#fff" ${FILET} stroke-width="1.8" stroke-linejoin="round"/><path d="M-12,2H8" stroke="#fff" stroke-width="4"/><text x="-7" y="-12" class="s-dit">${p.dit}</text></g>`).join('')}</g>
   </g>`;
  const $=s=>[...svg.querySelectorAll(s)],loin=$('[data-loin]')[0],monde=$('[data-monde]')[0],cartes=$('[data-carte]').map(g=>({g,fond:g.querySelector('[data-fond]'),nom:g.querySelector('[data-nom]'),trous:[...g.querySelectorAll('[data-trou]')],lignes:[...g.querySelectorAll('[data-ligne]')],n:-1,toi:null})),
   mach=$('[data-machoire]'),corps=$('[data-corps]'),ico=$('[data-icone]'),lampe=$('[data-lampe]'),jauge=$('[data-jauge]'),bulles=$('[data-bulle]'),conf=$('[data-confettis] circle'),fumee=$('[data-fumee] circle'),bat=$('[data-bat]')[0],panneau=$('[data-panneau]')[0],soleil=$('[data-soleil]')[0],pers=$('[data-gens]');
  const lim=(v,a=0,b=1)=>v<a?a:v>b?b:v, io=u=>(u=lim(u))<.5?4*u*u*u:1-(-2*u+2)**3/2, retour=u=>(u=lim(u))===0?0:1+2.7*(u-1)**3+1.7*(u-1)**2, A=(e,k,v)=>e.setAttribute(k,v);
  const CLAC=1.28,GENRES=['Un jeu','Un SaaS','Une marque','Une appli']; let nom='Ton projet',secousse=0,W=1440,H=430,dernier=0,mode=null;
  function poser(c,rang,n){const toi=rang===0;
    if(c.toi!==toi){c.toi=toi;A(c.fond,'fill',toi?C.ging:'#fff')}
    const txt=toi?nom:GENRES[rang-1];if(c.txt!==txt){c.txt=txt;c.nom.textContent=txt;c.nom.style.fontSize='';if(txt){const l=c.nom.getComputedTextLength();if(l>96)c.nom.style.fontSize=Math.max(9,17*96/l)+'px'}}
    if(c.n!==n){c.n=n;c.trous.forEach((t,i)=>{const p=i<n;A(t,'fill',p?C.bissap:'none');A(t,'stroke-dasharray',p?'none':'3 3');A(t,'stroke-opacity',p?0:.35)});c.lignes.forEach((l,i)=>A(l,'opacity',i<n?.5:.13))}
  }
  function image(t){
    dernier=t;const n=Math.floor(t/T),f=t-n*T,m=io(f/1.02),r=((n%N)+N)%N,s=f-1.02,q=f-CLAC;
    const bal=s<0?3.6*Math.sin(2*Math.PI*lim(f/1.02)):2.6*Math.exp(-4.6*s)*Math.sin(7.5*s);
    // caméra : suit ta fiche sur téléphone, plan fixe sur grand écran
    const e=W>1100?Math.min(1.2,Math.max(.76,W/1440*.87)):H/470,V=W/e,cam=r===0?0:r<4?r-1+m:(f<1.75?3+m*.93:3.93*(1-io((f-1.75)/.95)));
    let cx=492;if(V<1330){const g=-215+V/2,d=1330-V/2;cx=lim(cam*P+(V<560?14:40),g,d)}
    A(monde,'transform',`translate(${(W/2-cx*e).toFixed(2)},${(H-SOL*e-32*e).toFixed(2)}) scale(${e.toFixed(4)})`);
    A(loin,'transform',`translate(${(W/2-(492+(cx-492)*.4)*e).toFixed(2)},${(H-SOL*e-32*e).toFixed(2)}) scale(${e.toFixed(4)})`);
    cartes.forEach((c,j)=>{const rang=(((n-j)%N)+N)%N,toi=rang===0,x=(j-1+m)*P;poser(c,rang,Math.min(4,j+(j<4&&q>0?1:0)));
      let a=bal*(1+j%2*.12),y=RAIL;if(q>0&&j<4)y-=2*Math.exp(-9*q)*Math.sin(24*q);if(toi)a+=secousse*Math.sin(t*16);
      A(c.g,'transform',`translate(${x.toFixed(2)},${y.toFixed(2)}) rotate(${a.toFixed(2)})`)});
    const haut=retour((f-.96)/.24)*(1-io((f-1.52)/.26)),flash=q>0?Math.exp(-5*q):0;
    mach.forEach(g=>A(g,'transform',`translate(0,${(-36*haut+(q>0&&q<.09?5:0)).toFixed(2)})`));
    corps.forEach(g=>A(g,'transform',q>0?`scale(${(1+.012*Math.exp(-7*q)*Math.cos(14*q)).toFixed(4)},${(1-.028*Math.exp(-7*q)*Math.cos(14*q)).toFixed(4)})`:''));
    ico.forEach(g=>A(g,'transform',`translate(-54,-74) scale(${(1+.16*flash).toFixed(3)})`));
    lampe.forEach(g=>A(g,'fill',flash>.25?'#FFF1C9':C.gingO));
    jauge.forEach(g=>A(g,'width',(106*(f<CLAC?io(lim((f-.9)/(CLAC-.9))):1-io((f-2.2)/.4))).toFixed(1)));
    conf.forEach((c,i)=>{const toi=(((n-i)%N)+N)%N===0;if(!toi||q<=0||q>.75){A(c,'opacity',0);return}A(c,'opacity',1-lim((q-.55)/.2));A(c,'fill',toi?C.ging:'#fff');A(c,'transform',`translate(${(i*P+TROUS[i]+70*q+(i%2?26:-150)*q).toFixed(1)},${(262-190*q+760*q*q).toFixed(1)})`)});
    bulles.forEach((b,i)=>{const v=retour((q-.06-i*.05)/.26)*(1-io((f-2.32)/.24));A(b,'transform',`translate(${i*P+46},${RAIL-2}) scale(${Math.max(0,v).toFixed(3)})`)});
    pers.forEach((g,i)=>{const d=gens[i],u=s-.05-i*.06,saut=u>0&&u<1.15?Math.sin(u*Math.PI/1.15)**2*7:0;A(g,'transform',`translate(${d.x},${(SOL-saut).toFixed(2)}) scale(${d.e})`)});
    fumee.forEach((c,i)=>{const u=((t*.16+i/4)%1+1)%1;A(c,'transform',`translate(${(672+u*54+Math.sin(u*7+i)*5).toFixed(1)},${((mode?-160:-76)-u*110).toFixed(1)}) scale(${(.6+u*1.9).toFixed(2)})`);A(c,'opacity',(1-u)*.75)});
    if(secousse>.05)secousse*=.94;else secousse=0;
  }
  return {image,taille(w,h){W=w;H=h;const g=w>1100;if(mode!==g){mode=g;bat.innerHTML=batiment(g);A(panneau,'display',g?'inline':'none');A(soleil,'cy',g?-70:64);A(soleil,'r',g?122:84)}svg.setAttribute('viewBox',`0 0 ${w} ${h}`);image(dernier)},nommer(v){nom=v||'Ton projet';secousse=6;cartes.forEach(c=>c.txt=null);image(dernier)},T,N};
}

/* Quatre mini-films, un par semaine. Chacun est aussi une fonction du temps. */
const FILMS=(()=>{
  const B='#8C1747',N='#3F1529',G='#FBC95B',R='#F2B7C8',M='#7FC99E',lim=(v,a=0,b=1)=>v<a?a:v>b?b:v,doux=u=>1-(1-lim(u))**3,rebond=u=>(u=lim(u))===0?0:1+2.7*(u-1)**3+1.7*(u-1)**2,A=(e,o)=>{for(const k in o)e.setAttribute(k,o[k])};
  const lignes=(x,y,l,c)=>l.map((w,i)=>`<rect x="${x}" y="${y+i*13}" width="${w}" height="7" rx="3.5" fill="${c}"/>`).join('');
  return [
    // 1. dix conversations : les bulles se répondent, dix trous se remplissent
    svg=>{svg.innerHTML=`<g><g data-a><rect x="14" y="14" width="118" height="64" rx="16" fill="#fff" ${FILET} stroke-width="1.5"/><path d="M33,78l-5,16l25,-16" fill="#fff" ${FILET} stroke-width="1.5" stroke-linejoin="round"/><path d="M34,77H52" stroke="#fff" stroke-width="3"/>${lignes(32,32,[80,62],N)}</g><g data-b><path d="M206,126l8,20l-28,-14z" fill="${B}"/><rect x="112" y="72" width="114" height="60" rx="16" fill="${B}"/>${lignes(130,90,[76,48],R)}</g></g>`+Array.from({length:10},(_,i)=>`<circle data-t cx="${23+i*21.6}" cy="166" r="8" stroke="${N}" stroke-width="2" stroke-dasharray="3 3" fill="none"/>`).join('');
      const a=svg.querySelector('[data-a]'),b=svg.querySelector('[data-b]'),t=[...svg.querySelectorAll('[data-t]')];
      return s=>{const c=s%7.4,n=Math.min(10,Math.floor(c/.6)),f=c<6?(c%.6)/.6:1,p=n%2;[[a,!p,'14,78'],[b,p,'226,132']].forEach(([e,on,o])=>{const[x,y]=o.split(',');const z=on&&n<10?.86+.14*rebond(f*2.2):1;A(e,{transform:`translate(${x},${y}) scale(${z.toFixed(3)}) translate(${-x},${-y})`})});
        t.forEach((e,i)=>{const o=i<n;A(e,{fill:o?B:'none','stroke-opacity':o?0:.5,r:i===n-1&&n<=10?(8+4*(1-lim(f*3))).toFixed(1):8})})}},
    // 2. le prix se cherche puis se fixe
    svg=>{svg.innerHTML=`<path d="M0,8H240" stroke="${M}" stroke-width="6"/><g data-e><path d="M120,8V46" stroke="${M}" stroke-width="3"/><path d="M68,62L120,34L172,62a12,12 0 0 1 12,12V152a12,12 0 0 1 -12,12H68a12,12 0 0 1 -12,-12V74a12,12 0 0 1 12,-12z" fill="${G}"/><circle cx="120" cy="58" r="8" fill="${N}"/><text data-p x="120" y="124" text-anchor="middle" style="font:540 25px var(--texte);fill:${N}">5 000 F</text><rect data-l x="78" y="138" width="84" height="7" rx="3.5" fill="${B}"/></g>`;
      const e=svg.querySelector('[data-e]'),p=svg.querySelector('[data-p]'),l=svg.querySelector('[data-l]'),v=['500 F','25 000 F','1 500 F','12 000 F','3 000 F','5 000 F'];let k=-1;
      return s=>{const c=(s+3)%6,i=Math.min(5,Math.floor(c/.42)),f=c<2.52?(c%.42)/.42:1,fixe=c-2.1;if(i!==k){k=i;p.textContent=v[i].replace(/ /g,'\u00a0')}
        A(p,{transform:`translate(0,${(i<5||fixe<.42?(1-doux(f*1.8))*-16:0).toFixed(1)})`});A(e,{transform:`rotate(${(fixe>0?4*Math.exp(-1.5*fixe)*Math.sin(5.4*fixe):Math.sin(c*5)*1.4).toFixed(2)},120,8)`});A(l,{width:(84*doux((fixe-.2)/.5)).toFixed(1)})}},
    // 3. les réponses arrivent : des non, et des oui
    svg=>{const m=['Non','Non','Oui','Non','Oui'];svg.innerHTML=`<rect x="52" y="4" width="136" height="172" rx="20" fill="#5C2A41"/><rect x="60" y="12" width="120" height="156" rx="13" fill="#fff"/>`+m.map((x,i)=>{const o=x==='Oui';return`<g data-m><rect x="70" y="${22+i*28.5}" width="${o?100:78}" height="23" rx="8" fill="${o?G:'#F7DEE6'}"/><text x="80" y="${38.6+i*28.5}" style="font:430 13.5px var(--texte);fill:${N}">${o?'Oui, 5 000\u00a0F':'Non merci'}</text></g>`}).join('')+`<circle data-c r="15" fill="${G}" stroke="#fff" stroke-width="3"/><circle data-c r="15" fill="${G}" stroke="#fff" stroke-width="3"/>`;
      const g=[...svg.querySelectorAll('[data-m]')],p=[...svg.querySelectorAll('[data-c]')];
      return s=>{const c=(s+3.4)%6.6;g.forEach((e,i)=>{const u=rebond((c-i*.72)/.3);A(e,{transform:`translate(${(120*(1-u)).toFixed(1)},${(34+i*28.5)*(1-u)}) scale(${Math.max(0,u).toFixed(3)})`})});
        p.forEach((e,k)=>{const q=c-(k?4:2)*.72-.12;A(e,{opacity:q>0?1:0,transform:q>0?`translate(${(188+16*doux(q/.5)).toFixed(1)},${((k?152:94)-46*Math.sin(Math.min(1,q/.6)*Math.PI)*(q<.6?1:0)).toFixed(1)}) scale(${(q<.6?Math.abs(Math.cos(q*16))*.85+.15:1).toFixed(2)},1)`:''})})}},
    // 4. en visio, un investisseur pose ses questions et tu as les réponses
    svg=>{const qr=[['Combien de clients ?','Douze, tous payants'],['Et ta marge ?','8 500\u00a0F par client'],['Pourquoi toi ?','Je connais le terrain']],duos=[[0,3],[1,6],[4,7],[5,2]],place=(cle,x,h,cote)=>duos.map((d,k)=>`<g data-${cle}>${personne({x,e:.78,h,bras:false,f:'#FBC95B',...GENS[d[cote]]},118)}</g>`).join(''),bulle=(x,w,c)=>`<rect x="${x}" width="${w}" height="30" rx="10" fill="${c}" ${c==='#fff'?FILET+' stroke-width="1.5"':''}/>`;
      svg.innerHTML=`<defs><clipPath id="v-g"><rect x="6" y="6" width="110" height="88" rx="10"/></clipPath><clipPath id="v-d"><rect x="124" y="6" width="110" height="88" rx="10"/></clipPath></defs>
        <rect x="6" y="6" width="110" height="88" rx="10" fill="${G}"/><g clip-path="url(#v-g)">${place('fo',61,B,0)}</g><rect x="124" y="6" width="110" height="88" rx="10" fill="${M}"/><g clip-path="url(#v-d)">${place('in',179,'#fff',1)}</g>
        <g data-q><g transform="translate(0,106)">${bulle(70,164,'#5C2A41')}<text data-qt x="152" y="20" text-anchor="middle" style="font:430 13.5px var(--texte);fill:#fff"></text></g></g><g data-a><g transform="translate(0,142)">${bulle(6,178,'#fff')}<circle cx="24" cy="15" r="8" fill="${B}"/><path d="M20,15l3,3l5,-6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><text data-at x="39" y="20" style="font:430 13.5px var(--texte);fill:${N}"></text></g></g>`;
      const q=svg.querySelector('[data-q]'),a=svg.querySelector('[data-a]'),qt=svg.querySelector('[data-qt]'),at=svg.querySelector('[data-at]'),equipes=['fo','in'].map(c=>[...svg.querySelectorAll(`[data-${c}]`)]);let k=-1;
      return s=>{const n=Math.floor((s+1.2)/2.6),i=n%3,f=s+1.2-n*2.6,fin=1-doux((f-2.35)/.25);if(n!==k){k=n;qt.textContent=qr[i][0].replace(' ?','\u00a0?');at.textContent=qr[i][1];equipes.forEach(e=>e.forEach((g,j)=>A(g,{display:j===n%4?'inline':'none'})))}
        const m=(20*(1-doux(f/.36))+20*doux((f-2.42)/.18)).toFixed(1);equipes.forEach(e=>A(e[n%4],{transform:`translate(0,${m})`}));
        const u=rebond(f/.32)*fin,v=rebond((f-.95)/.32)*fin;A(q,{transform:`translate(${(40*(1-u)).toFixed(1)},0)`,opacity:lim(u).toFixed(2)});A(a,{transform:`translate(${(-40*(1-v)).toFixed(1)},0)`,opacity:lim(v).toFixed(2)})}}
  ];
})();

// À côté de la photo : le fondateur pose sa question, Marouane réfléchit, puis répond. Cadre 460 x 560.
// Volontairement sans texte et sans nom de projet : les projets sont confidentiels.
function portrait(svg){
  const N='#3F1529',M='#fff',R='#8C1747',C=9,A=(e,k,v)=>e.setAttribute(k,v);
  svg.innerHTML=`<g data-q><path d="M-40,-36H40a20,20 0 0 1 20,20V16a20,20 0 0 1 -20,20H36L52,56L10,36H-40a20,20 0 0 1 -20,-20V-16a20,20 0 0 1 20,-20Z" fill="${M}" stroke="${N}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M-13,-10a13,13 0 1 1 20,11c-5,3.500 -7,5.500 -7,10" fill="none" stroke="${N}" stroke-width="5.5" stroke-linecap="round"/><circle cy="22" r="3.900" fill="${N}"/></g>
    <g data-r><path d="M-44,-36H44a20,20 0 0 1 20,20V16a20,20 0 0 1 -20,20H-12L-58,58L-44,36a20,20 0 0 1 -20,-20V-16a20,20 0 0 1 20,-20Z" fill="#fff" stroke="${N}" stroke-width="2.2" stroke-linejoin="round"/>
      ${[-24,0,24].map(x=>`<circle data-point cx="${x}" r="7" fill="${R}"/>`).join('')}<path data-ok d="M-24,1L-7,18L25,-16" fill="none" stroke="${R}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="100 200"/></g>`;
  const q=svg.querySelector('[data-q]'),r=svg.querySelector('[data-r]'),ok=svg.querySelector('[data-ok]'),points=[...svg.querySelectorAll('[data-point]')];
  const b01=x=>Math.max(0,Math.min(1,x)),sort=u=>1-b01((u-C+.45)/.3)**2;
  const surgir=x=>x<=0?0:x>=.55?1:1-Math.exp(-7*x)*Math.cos(5*x); // dépasse un peu, puis se pose
  const poser=(g,x,y,k)=>{A(g,'transform',`translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${Math.max(0,k).toFixed(3)})`);A(g,'visibility',k>.01?'visible':'hidden')};
  return {image(t){const u=t%C,rep=b01((u-3.1)/.4);
    poser(q,376,64+3*Math.sin(t*1.5),surgir(u-.3)*sort(u));poser(r,374,176+3*Math.sin(t*1.5+1.3),surgir(u-1.4)*sort(u)*(1+.07*Math.sin(Math.PI*b01((u-3.1)/.35))));
    points.forEach((p,i)=>{A(p,'cy',(-9*Math.max(0,Math.sin((u-1.8)*6.200-i*.8))).toFixed(1));A(p,'r',(7*(1-b01((u-2.900)/.2))).toFixed(1))});
    A(ok,'stroke-dashoffset',(100*(1-rep)).toFixed(1));A(ok,'visibility',rep>0?'visible':'hidden')}};
}
