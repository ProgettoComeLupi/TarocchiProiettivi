/* Tarocchi Proiettivi — uso senza rete. Generato automaticamente: non modificare a mano. */
'use strict';
const VERSION='tp-322-ab3c1e6a42';
const FILES={"favicon.ico":"6d0284533c2d","index.html":"f6fc3d264ec2","privacy.html":"49a43f89e077","manifest.webmanifest":"8a99d21c4d32","risorse/app.html":"6fe49f95f67d","risorse/dati/course-assets.json":"aff30b2d7cac","risorse/dati/lesson-long-archive-280.json":"0782540dfe84","risorse/dati/course17-lab-resources.json":"cb98b6fecbeb","risorse/dati/tp20-i18n.json":"1ff6a792d19b","risorse/dati/lesson-long-data.json":"9d09f356d4c1","risorse/dati/atlas-05-data.json":"bf125b183117","risorse/dati/tp24-ebook-data.json":"3321b0ab5c2c","risorse/dati/tp21-lessons.json":"4d2e58905c56","risorse/dati/course17-lab-editions.json":"78c4f4b13216","risorse/dati/did-study-data.json":"dc3b2c2fad12","risorse/dati/course297-lesson-data.json":"90046cf05987","risorse/dati/tp290-splash-source.json":"8d826ac8bc0a","risorse/dati/tp20-content.json":"08b2c0a3b711","risorse/dati/course250-readings-data.json":"6726592a7267","risorse/copertine/iniziare.jpg":"c3411b5b4e6f","risorse/copertine/viaggio.jpg":"c943a60e3888","risorse/copertine/metodo.jpg":"1fe17e829047","risorse/carte/13-arcano-senza-nome.webp":"1274442ae221","risorse/carte/09-leremita.webp":"3aaca306820c","risorse/carte/04-limperatore.webp":"8678f587db74","risorse/carte/12-lappeso.webp":"c3e611580f7a","risorse/carte/00-il-matto.webp":"9cbb495a8266","risorse/carte/02-la-papessa.webp":"c7947cce3025","risorse/carte/16-la-casa-dio.webp":"faadf6c5a1d4","risorse/carte/21-il-mondo.webp":"411188b3e710","risorse/carte/01-il-bagatto.webp":"233662391671","risorse/carte/05-il-papa.webp":"0a08b4dbd34c","risorse/carte/03-limperatrice.webp":"02a56cfe3533","risorse/carte/07-il-carro.webp":"7bfc2f55710c","risorse/carte/06-linnamorato.webp":"68c3ebbd0503","risorse/carte/11-la-forza.webp":"0e79c1d25336","risorse/carte/19-il-sole.webp":"0702358cc149","risorse/carte/10-la-ruota-della-fortuna.webp":"4f235ac17814","risorse/carte/17-la-stella.webp":"eb5bb9d05e29","risorse/carte/08-la-giustizia.webp":"d7f809d57d16","risorse/carte/14-temperanza.webp":"f3a6828ae3d8","risorse/carte/18-la-luna.webp":"23402e82e002","risorse/carte/15-il-diavolo.webp":"f8c47be3ecaa","risorse/carte/20-il-giudizio.webp":"65716c9cea32","risorse/icone/icona-32.png":"df4eb7a31188","risorse/icone/icona-maskable-192.png":"f65eebe91367","risorse/icone/icona-maskable-512.png":"45633f8bc0cb","risorse/icone/icona-16.png":"df4b6fe47abb","risorse/icone/icona-512.png":"fdc6cce95e1b","risorse/icone/icona-48.png":"56f8a5809a4d","risorse/icone/icona-180.png":"ea3cda23544a","risorse/icone/icona-192.png":"cb5eae10b636","risorse/css/tp4-theme-css.css":"5c9fe09ab98c","risorse/pdf/iniziare.pdf":"8d2fcbc413cf","risorse/pdf/viaggio.pdf":"8239d38f47bd","risorse/pdf/metodo.pdf":"65389f8709da","risorse/js/pdf.js":"8394c081c0fb","risorse/js/sim09-module.js":"936a091e8a05","risorse/js/app-corso.js":"f19cefcf10d0","risorse/js/tp12-trystero.js":"cf1cd1cae3f2","risorse/js/pdf.worker.js":"9e7153b7dcea","risorse/js/tp4-extra.js":"f86cbf684774","risorse/js/course17-bridge.js":"12a6ff4b1538","risorse/js/studio-v1-script.js":"8e3d6e85c8b6"};
const BASE=new URL('./',self.location).href,BASEPATH=new URL(BASE).pathname;
const key=p=>BASE+p+'?v='+FILES[p];
function pathOf(url){const u=new URL(url);if(u.origin!==self.location.origin||!u.pathname.startsWith(BASEPATH))return null;let p=decodeURI(u.pathname).slice(BASEPATH.length);if(p===''||p.endsWith('/'))p+='index.html';return p in FILES?p:null;}
self.addEventListener('install',e=>{e.waitUntil((async()=>{
 const cache=await caches.open(VERSION);
 for(const p of Object.keys(FILES)){
  const k=key(p);if(await cache.match(k))continue;
  const old=await caches.match(k);if(old){await cache.put(k,old);continue;}
  const r=await fetch(BASE+p,{cache:'reload'});if(!r.ok)throw new Error(p+' '+r.status);
  await cache.put(k,r);
 }
 await self.skipWaiting();
})());});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k!==VERSION&&k.startsWith('tp-322-'))await caches.delete(k);
 await self.clients.claim();
})());});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;const p=pathOf(r.url);if(!p)return;
 e.respondWith((async()=>{
  const c=await caches.open(VERSION),hit=await c.match(key(p));
  if(hit)return hit;
  const any=await caches.match(key(p));if(any)return any;
  return fetch(r);
 })());
});
