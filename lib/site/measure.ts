/**
 * Audience measurement (Google Analytics 4) for the public pages, served at
 * /mesure.js to the static home page and to the pages rendered by the app.
 *
 * Rules, repeated on /fr/cookies and /fr/privacy:
 * - nothing is requested from Google before the visitor accepts;
 * - refusing is as easy as accepting, and the choice can be changed on /fr/cookies;
 * - no advertising signal, and never a name, an e-mail, a voucher or a project name;
 * - the account pages and the dashboards are never measured.
 */
export const MEASURE_KEY = "aff-mesure";
export const MEASURE_EVENT = "aff-mesure";

/** AFF_GA_ID holds a public identifier, for example G-AB12CD34EF. Anything else turns the measurement off. */
export function measurementId(value = process.env.AFF_GA_ID): string | null {
  const id = value?.trim().toUpperCase() ?? "";
  return /^G-[A-Z0-9]{6,14}$/.test(id) ? id : null;
}

export function measureScript(id: string | null): string {
  if (!id) return "/* Mesure d'audience non activée. */\n";
  return `(()=>{"use strict";
if(window.affMesure)return;
const ID=${JSON.stringify(id)},CLE=${JSON.stringify(MEASURE_KEY)},DUREE=180*864e5;
const privee=()=>/^\\/(fr|en)\\/(dashboard|admin|sign-in|sign-up|forgot-password|reset-password)(\\/|$)/.test(location.pathname);
let choix="",lance=false,barre=null,style=null;
try{const g=JSON.parse(localStorage.getItem(CLE));if(g&&/^(oui|non)$/.test(g.choix)&&Date.now()-g.le<DUREE)choix=g.choix}catch{}
if(!choix&&navigator.globalPrivacyControl)choix="non";
// Google relit cette valeur avant chaque envoi : refus et pages de compte coupent tout, même après une navigation.
Object.defineProperty(window,"ga-disable-"+ID,{get:()=>choix!=="oui"||privee(),set(){},configurable:true});
// Un lien WhatsApp ou e-mail contient le code de paiement : Google ne doit jamais voir ce clic. Le lien, lui, s'ouvre normalement.
addEventListener("click",e=>{const a=e.target.closest&&e.target.closest('a[href^="mailto:"],a[href*="wa.me/"],a[href*="whatsapp.com/"]');
  if(!a)return;if(!a.href.startsWith("mailto:"))evenement("whatsapp_ouvert");e.stopImmediatePropagation()},true);
function gtag(){window.dataLayer.push(arguments)}
function evenement(nom,details){if(lance&&choix==="oui"&&!privee())gtag("event",nom,details||{})}
function lancer(){
  if(lance||privee())return;lance=true;window.dataLayer=window.dataLayer||[];window.gtag=gtag;
  let origine=document.referrer;try{const u=new URL(origine);if(u.origin===location.origin)origine=u.origin+u.pathname}catch{}
  gtag("consent","default",{analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
  gtag("js",new Date());
  gtag("config",ID,{page_referrer:origine,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_expires:34128000,cookie_flags:"SameSite=Lax;Secure"});
  const s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtag/js?id="+ID;document.head.append(s);
}
function effacer(){
  const parties=location.hostname.split(".");
  document.cookie.split(";").map(c=>c.split("=")[0].trim()).filter(n=>n==="_ga"||n.startsWith("_ga_")).forEach(n=>{
    ["",...parties.map((_,i)=>parties.slice(i).join("."))].forEach(d=>{document.cookie=n+"=;path=/;max-age=0"+(d?";domain="+d:"")})});
}
function choisir(c){
  choix=c==="oui"?"oui":"non";try{localStorage.setItem(CLE,JSON.stringify({choix,le:Date.now()}))}catch{}
  if(barre){barre.remove();barre=null;style.remove()}
  if(choix==="oui")lancer();else effacer();
  dispatchEvent(new Event(${JSON.stringify(MEASURE_EVENT)}));
}
function demander(){
  if(barre)return;
  style=document.createElement("style");
  style.textContent='.accord{position:fixed;z-index:30;left:16px;bottom:16px;width:min(430px,calc(100vw - 32px));box-sizing:border-box;padding:18px 20px 20px;background:#fff;color:#3F1529;border:2px solid #C9A9B7;border-radius:18px;box-shadow:0 14px 34px #6b103633;font:370 16px/1.5 Lexend,system-ui,sans-serif}.accord p{margin:0;font-size:16px;line-height:1.5}.accord b{display:block;margin-bottom:4px;font-size:18px;font-weight:540;color:#5B0F34}.accord a{color:#8C1747;text-underline-offset:4px}.accord div{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}.accord button{min-height:48px;padding:8px 12px;border:2px solid #8C1747;border-radius:12px;background:#fff;color:#8C1747;font:500 16px/1.2 Lexend,system-ui,sans-serif;cursor:pointer}.accord button:hover{background:#FBE9EF}.accord button:focus-visible,.accord a:focus-visible{outline:3px solid #8C1747;outline-offset:2px}.collant{display:none!important}body:has(.menu[open]) .accord{display:none}@media print{.accord{display:none}}';
  barre=document.createElement("section");barre.className="accord";barre.setAttribute("aria-label","Mesure des visites");
  barre.innerHTML='<p><b>On peut compter ta visite\\u00a0?</b>Avec ton accord, Google Analytics nous dit quelles pages servent. Pas de publicité. <a href="/fr/cookies">En savoir plus</a></p><div><button type="button" data-c="non">Refuser</button><button type="button" data-c="oui">Accepter</button></div>';
  barre.addEventListener("click",e=>{const b=e.target.closest("[data-c]");if(b)choisir(b.dataset.c)});
  document.head.append(style);document.body.append(barre);
}
window.affMesure={etat:()=>choix||"attente",choisir,evenement};
dispatchEvent(new Event(${JSON.stringify(MEASURE_EVENT)}));
if(choix==="oui")lancer();
else if(!choix&&!privee()){
  // Sur un petit téléphone, le bandeau couvrirait le premier bouton : il attend que le visiteur descende dans la page.
  const venir=()=>{if(innerHeight>=700||scrollY>120)return demander();
    const suivre=()=>{if(scrollY>120){removeEventListener("scroll",suivre);if(!choix)demander()}};addEventListener("scroll",suivre,{passive:true})};
  if(document.body)venir();else addEventListener("DOMContentLoaded",venir);
}
})();
`;
}
