
(()=>{'use strict';
const el=document.getElementById('course17-lab'),stage=document.getElementById('course17-lab-stage');
const menu=document.getElementById('course17-menu-button'),panel=document.getElementById('course17-menu-panel');
const levelControl=document.getElementById('course-lab-level');
const levelKey='corso.preferenze.consultazione';
const levels=['operativo','supporto','studio'];
let level='studio';
try{const saved=localStorage.getItem(levelKey);if(levels.includes(saved))level=saved;}catch(_){}
levelControl.value=level;
window.CorsoConsultazione={
 get level(){return level;},
 set(value){
  if(!levels.includes(value)||value===level)return;
  level=value;
  levelControl.value=value;
  try{localStorage.setItem(levelKey,value);}catch(_){}
  for(const iframe of document.querySelectorAll('#course17-lab-stage iframe,#lab223-frame-host iframe')){
   iframe.contentWindow?.__COURSE_SET_LEVEL?.(value);
  }
 }
};
levelControl.addEventListener('change',()=>window.CorsoConsultazione.set(levelControl.value));
// TAROCCHI PROIETTIVI 1.3.38 — livello informativo indipendente del Laboratorio professionale.
const labLevelKey='laboratorio.preferenze.consultazione';
let labLevel='studio';
try{const saved=localStorage.getItem(labLevelKey);if(levels.includes(saved))labLevel=saved;}catch(_){}
window.LaboratorioConsultazione={
 get level(){return labLevel;},
 set(value){
  if(!levels.includes(value))return;
  labLevel=value;
  try{localStorage.setItem(labLevelKey,value);}catch(error){console.warn('Preferenza Laboratorio non persistita',error);}
  if(document.documentElement.dataset.tp290Mode==='tarologo'){
   try{document.getElementById('tp290-fullapp-frame')?.contentWindow?.__COURSE_SET_LEVEL?.(value)}
   catch(error){console.warn('Aggiornamento livello Laboratorio',error);}
  }
 }
};

let frame=null,edition=null,starting=false,wanted='tavolo',ready=false,returnFocus=null,labResources=null,labEditions=null,pendingAction='',importingLabFile=null,scenarioRequest=null,currentExample=null;
let pendingCourseArchive=null;
window.CorsoLabArchive={
 capture(){try{return ready&&!currentExample&&!scenarioRequest?frame?.contentWindow?.__LAB_ROLE_API?.courseArchive?.()||null:null;}catch(e){console.error('Esportazione archivio del Laboratorio',e);return null;}},
 remember(){const result=this.capture();if(result)window.dispatchEvent(new CustomEvent('corso-lab-archive-snapshot',{detail:result}));return result;},
 restore(value){if(!value||typeof value!=='object'||Array.isArray(value))return false;pendingCourseArchive=value;
  if(ready&&frame?.contentWindow?.__LAB_ROLE_API?.courseRestore){try{frame.contentWindow.__LAB_ROLE_API.courseRestore(pendingCourseArchive);pendingCourseArchive=null;return true;}catch(e){console.error('Importazione archivio Laboratorio',e);return false;}}return true;},
 get ready(){return ready;}
};

const showMenu=v=>{panel.hidden=!v;menu.setAttribute('aria-expanded',String(v));};
const COURSE_EXAMPLES={
 "beatrice-scheda":{"id":"beatrice-scheda","title":"Beatrice · scheda introduttiva (15 polarità)","topic":"Confronto delle versioni documentate","source":"Un metodo proiettivo p. 126: elenco preliminare 5 P, 5 N e 5 T; 7 carte non citate nella fonte. Non è una misura del secondo incontro.","groups":{"19":"P","17":"P","1":"P","14":"P","6":"P","15":"N","13":"N","20":"N","4":"N","8":"N","18":"T","0":"T","10":"T","9":"T","7":"T"},"cards":[0,1,4,6,7,8,9,10,13,14,15,17,18,19,20]},
 "beatrice-colloquio":{"id":"beatrice-colloquio","title":"Beatrice · classificazione dichiarata (18 polarità)","topic":"Confronto delle versioni documentate","source":"Un metodo proiettivo p. 127: classificazione riportata nel primo colloquio, 5 P, 5 N, 8 T; 4 carte non citate. Non sovrapporre alla scheda precedente.","groups":{"17":"P","19":"P","6":"P","8":"P","14":"P","15":"N","16":"N","13":"N","9":"N","18":"N","1":"T","10":"T","0":"T","5":"T","2":"T","7":"T","11":"T","21":"T"},"cards":[0,1,2,5,6,7,8,9,10,11,13,14,15,16,17,18,19,21]},
 "elena":{"id":"elena","title":"Elena · ricostruzione didattica documentata","topic":"La paura di guidare nel caso narrato","source":"Iniziare subito pp. 264–294, elenco di polarità del caso: 6 P, 5 N, 8 T. Papessa, Ruota della Fortuna e Giudizio non compaiono e restano non classificate. Non è una diagnosi.","groups":{"14":"P","11":"P","17":"P","19":"P","21":"P","3":"P","16":"N","18":"N","15":"N","7":"N","12":"N","8":"T","9":"T","5":"T","0":"T","1":"T","6":"T","13":"T","4":"T"},"cards":[0,1,3,4,5,6,7,8,9,11,12,13,14,15,16,17,18,19,21]},
 "narrazione-tre-scene":{"id":"narrazione-tre-scene","title":"Tre scene del Viaggio del Matto","topic":"Laboratorio narrativo: Bagatto, Giustizia, Sole","source":"Le tre immagini provengono da racconti distinti. Il Tavolo serve a confrontare le scelte narrative; nessuna classificazione P/N/T è attribuita.","groups":{},"cards":[1,8,19]},
 emanuela:{id:'emanuela',title:'Emanuela · classificazione completa',topic:'La distribuzione P/N/T di Emanuela',source:'Un metodo proiettivo, p. 87 · Iniziare subito, p. 169',groups:window.CorsoEmanuelaPNT},
 matteo:{id:'matteo',title:'Matteo · caso documentato',topic:'Confronto sul caso Matteo',source:'Un metodo proiettivo, p. 89. Attenzione: la fonte elenca 21 carte; il Carro non compare nei tre gruppi e resta NON classificato.',groups:{"13":"P","18":"P","9":"P","0":"P","19":"P","17":"P","21":"P","20":"N","4":"N","5":"N","15":"N","8":"N","10":"T","14":"T","3":"T","6":"T","1":"T","11":"T","16":"T","12":"T","2":"T"}},
 barbara:{id:'barbara',title:'Barbara · caso documentato',topic:'Confronto sul caso Barbara',source:'Un metodo proiettivo, p. 91. Le 22 collocazioni provengono dal caso pubblicato.',groups:{"20":"P","15":"P","13":"P","10":"P","16":"P","19":"P","11":"N","8":"N","4":"N","6":"N","7":"N","1":"N","17":"N","3":"N","12":"T","5":"T","18":"T","0":"T","9":"T","2":"T","14":"T","21":"T"}},
 giuseppina:{id:'giuseppina',title:'Giuseppina · caso documentato',topic:'Confronto sul caso Giuseppina',source:'Un metodo proiettivo, p. 94. Le 22 collocazioni provengono dal caso pubblicato.',groups:{"21":"P","14":"P","19":"P","16":"P","17":"P","1":"P","8":"P","5":"P","6":"P","20":"P","11":"P","10":"P","13":"P","15":"N","4":"N","0":"N","3":"N","2":"N","7":"N","18":"T","9":"T","12":"T"}},
 michela:{id:'michela',title:'Michela · caso documentato',topic:'Confronto sul caso Michela',source:'Un metodo proiettivo, p. 97. Le 22 collocazioni provengono dal caso pubblicato.',groups:{"19":"P","11":"P","16":"P","10":"P","4":"P","14":"P","3":"P","21":"P","0":"P","20":"N","13":"N","15":"N","9":"N","12":"N","5":"N","18":"N","7":"N","2":"N","1":"N","17":"T","6":"T","8":"T"}},
 roberta:{id:'roberta',title:'Roberta · caso documentato',topic:'Confronto sul caso Roberta',source:'Un metodo proiettivo, p. 100. Le 22 collocazioni provengono dal caso pubblicato.',groups:{"16":"P","1":"P","8":"P","19":"P","14":"P","6":"P","17":"P","7":"P","21":"P","3":"P","9":"N","12":"N","13":"N","15":"N","11":"N","0":"N","10":"N","4":"N","18":"N","2":"T","5":"T","20":"T"}},
 'luna-P':{id:'luna-P',title:'La Luna · esempio Positivo',topic:'Esempio parziale della Luna',source:'Esempio di studio: solo la Luna è classificata',groups:{18:'P'}},
 'luna-N':{id:'luna-N',title:'La Luna · esempio Negativo',topic:'Esempio parziale della Luna',source:'Esempio di studio: solo la Luna è classificata',groups:{18:'N'}},
 'luna-T':{id:'luna-T',title:'La Luna · esempio Neutro',topic:'Esempio parziale della Luna',source:'Esempio di studio: solo la Luna è classificata',groups:{18:'T'}}
};
function exampleRoute(route,payload){
 if(!String(route).startsWith('stella:'))return ['tavolo','suddivisione','sessione?mappa=1','studio','studio/documento'].includes(route)?route:'tavolo';
 const theme=route.slice(7);if(!['ombra','padre','persona','se','trasformazione','tempo','madre','eros','logos','fanciullo','saggio','eroe','opposti'].includes(theme))return 'tavolo';
 const ids=(Array.isArray(payload.cards)?payload.cards:Object.keys(payload.groups||{})).map(Number).sort((a,b)=>a-b);
 return 'temi/'+encodeURIComponent(theme)+'?selezione='+ids.join(',')+'&origine=seduta&contesto=generali';
}
function exampleChrome(){
 const label=document.getElementById('course26-example-label'),end=document.getElementById('course26-end-example');
 const native=document.getElementById('course26-native-label');
 label.hidden=end.hidden=!currentExample;native.hidden=!!currentExample;
 label.textContent=currentExample?'Esempio temporaneo · '+currentExample.title:'';
 if(currentExample)document.getElementById('course17-lab-title').textContent='Esempio · classificazione P/N/T';
 for(const id of ['course18-lab-export','course18-lab-import']){const b=document.getElementById(id);if(b)b.hidden=!!currentExample;}
}
function activateScenario(){
 if(!ready||!frame?.contentWindow?.__COURSE_DIDACTIC)return false;
 if(!scenarioRequest)return true;
 try{frame.contentWindow.__COURSE_DIDACTIC.load(scenarioRequest);currentExample=scenarioRequest;scenarioRequest=null;exampleChrome();s217UpdateLabNav();return true;}
 catch(error){console.error('Esempio didattico:',error);scenarioRequest=null;document.getElementById('course17-lab-status').textContent='Impossibile aprire l’esempio: '+error.message;return false;}
}
window.CorsoLabEsempio=(id,requestedRoute='tavolo')=>{
 let example=typeof id==='object'?id:COURSE_EXAMPLES[id];if(!example)return false;
 if(typeof id==='object'&&!/^([a-z-]{3,32}|lezione-[0-9]{1,2}(-[a-z0-9-]{1,40})?)$/.test(String(example.id||''))){
  const lesson=Math.max(1,Math.min(80,Number(window.CorsoStudio?.getProgress?.().current)||1));
  const slug=String(example.id||'scena').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9-]/g,'-').replace(/-+/g,'-').slice(0,36)||'scena';
  example={...example,id:'lezione-'+lesson+'-'+slug};
 }
 scenarioRequest=example;wanted=exampleRoute(requestedRoute,example);
 openLab(wanted);
 return true;
};
window.CorsoLabStopExample=()=>{if(currentExample||scenarioRequest){try{frame?.contentWindow?.__COURSE_DIDACTIC?.leave?.()}catch(e){console.warn(e)}scenarioRequest=null;currentExample=null;exampleChrome();s217UpdateLabNav();wanted='tavolo';}return true;};
window.CorsoLabEsempioStato=()=>frame?.contentWindow?.__COURSE_DIDACTIC?.status?.()||{active:false};
function endExample(){
 scenarioRequest=null;
 if(ready&&frame?.contentWindow?.__COURSE_DIDACTIC)frame.contentWindow.__COURSE_DIDACTIC.leave();
 currentExample=null;exampleChrome();s217UpdateLabNav();wanted='tavolo';
 document.getElementById('course17-lab-title').textContent='Tavolo · Laboratorio Proiettivo';
 if(ready)openRoute('tavolo');
}
document.getElementById('course26-end-example').addEventListener('click',endExample);


/* 2.17: navigazione interna, SENZA ricaricare la sessione temporanea. */
const s217Nav=document.getElementById('s217-lab-tools'),s217NavMessage=document.getElementById('s217-lab-note');
function s217UpdateLabNav(){
 if(!s217Nav)return;
 const active=currentExample||scenarioRequest,groups=active?.groups||{},classified=Object.keys(groups).length;
 const map=s217Nav.querySelector('[data-s217-route="mappa"]');
 if(map){map.disabled=!!active&&!classified;map.title=map.disabled?'Questa esperienza non attribuisce polarità P/N/T. La Mappa 3D richiede una classificazione.':'Mostra la Mappa viva della seduta corrente';}
 if(s217NavMessage){s217NavMessage.textContent=active?('Caso temporaneo: '+active.title+(classified?' · '+classified+' carte classificate':' · carte senza polarità')):'Laboratorio libero: gli strumenti usano la seduta corrente.';}
}
window.CorsoLabCambiaVista=(where)=>{
 let route=where;
 if(where.startsWith('stella:')){
  const theme=where.slice(7),supported=['se','ombra','persona','madre','padre','fanciullo','saggio','eroe','eros','logos','opposti','tempo','trasformazione'];
  if(!supported.includes(theme))return false;
  if(currentExample)route=exampleRoute(where,currentExample);
  else {
   const ids=['fanciullo','trasformazione','se','persona','ombra','madre','padre','saggio','eroe','eros','logos','opposti','tempo'];
   if(!ids.includes(theme))return false;
   // When no classified case is active, use documented archetype source rather than a fictitious P/N/T.
   const cards={fanciullo:[0,19,1],trasformazione:[12,13,14,10,20,21],se:[19,20,21],persona:[4,8,5,1],ombra:[15,18,16],madre:[3,17,18,2],padre:[4,8,5],saggio:[9],eroe:[7,11],eros:[6,14,3,17,19,15,18],logos:[5,4,8,19,1],opposti:[11,8,6],tempo:[10,9,17,18]}[theme];
   route='temi/'+theme+'?selezione='+cards.join(',')+'&origine=corso&contesto=generali';
  }
 }
 else if(where==='mappa'){
  if(currentExample&&!Object.keys(currentExample.groups||{}).length)return false;
  route='sessione?mappa=1';
 }
 else route={tavolo:'tavolo',studio:'studio','studio/documento':'studio/documento',classificazione:'suddivisione'}[where]||where;
 wanted=route;openLab(route);s217UpdateLabNav();return true;
};
s217Nav?.addEventListener('click',event=>{
 const b=event.target.closest('button[data-s217-route]');if(!b||b.disabled)return;
 const which=b.dataset.s217Route;
 if(which==='stella'){
  const theme=s217Nav.querySelector('#s217-lab-star-theme')?.value;
  if(!theme){s217NavMessage.textContent='Scegli un nucleo dal menu, poi apri la Stella.';s217Nav.querySelector('#s217-lab-star-theme')?.focus();return;}
  window.CorsoLabCambiaVista('stella:'+theme);
 }else window.CorsoLabCambiaVista(which);
});

const courseHeader=document.querySelector('header.topbar');
function syncPosition(){const bottom=courseHeader?.getBoundingClientRect().bottom||68;el.style.setProperty('--course18-head-bottom',Math.max(0,Math.ceil(bottom))+'px');}
if(typeof ResizeObserver!=='undefined'&&courseHeader)new ResizeObserver(syncPosition).observe(courseHeader);
window.addEventListener('resize',syncPosition);
const updateCourseMenu=()=>{document.getElementById('course18-exit-lab').hidden=el.hidden;};
const COURSE18_EMBED_STYLE_ID='course18-embedded-lab-style';
function ensureEmbeddedLabStyle(){
  const d=frame?.contentDocument;if(!d)return;
  let style=d.getElementById(COURSE18_EMBED_STYLE_ID);
  if(style)return;
  style=d.createElement('style');
  style.id=COURSE18_EMBED_STYLE_ID;
  style.textContent=`
    html,body{max-width:100%!important;overflow-x:hidden!important;min-height:100%!important;height:100%!important}
    body{margin:0!important;padding:0!important}
    :is(header.topbar,header.desktop-header,.bottom-nav,.lab30-navigation,footer.footer){display:none!important}
    #app,#main,.table-page,.table-desktop-layout{box-sizing:border-box!important;max-width:100%!important}
    #main{padding-top:4px!important;margin-top:0!important}
    #main.table-page,.table-page{display:flex!important;flex-direction:column!important;min-height:100%!important;height:100%!important;overflow:hidden!important}
    .table-toolbar{flex:0 0 auto!important;width:100%!important;max-width:100%!important;margin:0!important}
    .table-desktop-layout{flex:1 1 auto!important;min-height:0!important;height:100%!important;gap:8px!important}
    #free-table-viewport,.free-table-viewport{min-height:0!important;max-height:none!important;overflow:hidden!important}
    @media(min-width:761px){
      .table-desktop-layout{display:grid!important;grid-template-columns:minmax(0,1fr) 194px!important;grid-template-areas:'viewport rail'!important;align-items:stretch!important}
      #free-table-viewport,.free-table-viewport{grid-area:viewport!important;flex:1 1 auto!important;height:100%!important}
      .table-arcana-rail{grid-area:rail!important;width:194px!important;flex:0 0 194px!important;min-width:0!important;max-height:none!important;overflow:auto!important}
    }
    @media(max-width:760px){
      #app,#main,.table-page{height:auto!important;min-height:100%!important;overflow:visible!important}
      .table-toolbar{padding:2px!important}
      .table-desktop-layout{display:flex!important;flex-direction:column!important;overflow:visible!important}
      #free-table-viewport,.free-table-viewport{flex:1 1 auto!important;height:calc(100dvh - 250px)!important;min-height:420px!important}
      .table-arcana-rail{max-height:34dvh!important;overflow-y:auto!important}
      /* Il vecchio #app .table-page #free-table-viewport imponeva height:58dvh e flex:0 0 auto. */
      html body #app #main.table-page{height:100%!important;min-height:0!important;overflow:hidden!important;display:flex!important;flex-direction:column!important}
      html body #app #main.table-page #free-table-viewport{height:auto!important;min-height:0!important;max-height:none!important;flex:1 1 auto!important}
      html body #app #main.table-page .table-toolbar{flex:0 0 auto!important}
      html body #app{height:100%!important;min-height:0!important;overflow:hidden!important}
    }
  `;
  d.head.append(style);
}
function hideDuplicateNavigation(){
  const d=frame?.contentDocument;if(!d)return;
  ensureEmbeddedLabStyle();
  d.querySelectorAll('header.topbar,header.desktop-header,.bottom-nav,.lab30-navigation,footer.footer').forEach(node=>node.style.setProperty('display','none','important'));
}
function installEmbeddedObserver(){
 const win=frame?.contentWindow,doc=frame?.contentDocument;if(!win||!doc)return;
 ensureEmbeddedLabStyle();
 if(!frame._course18Observer){
  const obs=new win.MutationObserver(hideDuplicateNavigation);
  obs.observe(doc.body,{childList:true,subtree:true});frame._course18Observer=obs;
 }
 hideDuplicateNavigation();
}

function importLabFile(){
 const target=frame?.contentDocument?.getElementById('backup-input');if(!target||!importingLabFile)return false;
 try{const dt=new frame.contentWindow.DataTransfer();dt.items.add(importingLabFile);target.files=dt.files;importingLabFile=null;target.dispatchEvent(new frame.contentWindow.Event('change',{bubbles:true}));return true}catch(error){console.error('Caricamento del Laboratorio non riuscito',error);return false;}
}
function pickLabJSON(){const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.hidden=true;document.body.append(input);
 input.addEventListener('change',()=>{const f=input.files?.[0];input.remove();if(!f)return;importingLabFile=f;openLab('tavolo');if(ready)importLabFile();},{once:true});input.click();}
function labAction(action){if(!frame?.contentDocument||!ready)return false;
  let btn=frame.contentDocument.querySelector('[data-action="'+action+'"]');
  if(!btn){const doc=frame.contentDocument;btn=doc.createElement('button');btn.type='button';btn.hidden=true;btn.dataset.action=action;doc.body.append(btn);}
  btn.click();return true;}

menu.addEventListener('click',()=>showMenu(panel.hidden));
document.addEventListener('click',e=>{if(!e.target.closest('.course17-menu'))showMenu(false)},true);
window.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!panel.hidden){showMenu(false);e.stopImmediatePropagation();}else if(!el.hidden){closeLab();}}},true);
const clickById=id=>document.getElementById(id)?.click();
panel.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;showMenu(false);
 if(b.id==='course17-theme-control')clickById('toggle-theme');
 if(b.id==='course17-export-control')clickById('export-progress');
 if(b.id==='course17-import-control')clickById('import-progress');
 if(b.id==='course18-exit-lab')closeLab();
 if(b.id==='course18-lab-export'){openLab(wanted);if(ready)labAction('export-backup');else pendingAction='export-backup';}
 if(b.id==='course18-lab-import')pickLabJSON();
});
function openRoute(route){if(!frame||!ready)return;try{frame.contentWindow.location.hash='#'+route;frame.contentWindow.__LAB_ROLE_API?.resume();}catch(err){console.warn('Navigazione laboratorio:',err)}}
function determineEdition(){return matchMedia('(max-width:760px)').matches||/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)?'mobile':'desktop'}
function encodeBodyAttributes(o){return Object.entries(o||{}).map(([k,v])=>k+'="'+String(v).replace(/[&"<>]/g,a=>({'&':'&amp;','"':'&quot;','<':'&lt;','>':'&gt;'}[a]))+'"').join(' ')}
function script(t){return '<script>'+t.replace(/<\/script/gi,'<\\/script')+'</'+'script>'}
window.__COURSE17={resources(){return labResources ||= JSON.parse(document.getElementById('course17-lab-resources').textContent);},ready(child){if(child!==frame?.contentWindow)return;ready=true;starting=false;document.getElementById('course17-lab-status')?.remove();installEmbeddedObserver();if(!pendingCourseArchive){pendingCourseArchive=window.CorsoCourseLabRestore?.()||null;}if(pendingCourseArchive){try{frame.contentWindow.__LAB_ROLE_API?.courseRestore?.(pendingCourseArchive);pendingCourseArchive=null;}catch(e){console.error('Ripristino del Laboratorio',e);}}if(activateScenario())openRoute(wanted);s217UpdateLabNav();hideDuplicateNavigation();queueMicrotask(c246PerformReset);queueMicrotask(syncLabThemeFromCourse);
 if(importingLabFile)importLabFile();if(pendingAction){const a=pendingAction;pendingAction='';labAction(a);}},failed(child){console.error('Il laboratorio non si è inizializzato');starting=false;document.getElementById('course17-lab-status').textContent='Errore di avvio del Laboratorio.';}};
// The original Lab editions call back to their host for books, audio and bookmarks.
// Provide those same services from this document rather than inert placeholders.
const labMarkKey='laboratorio.biblioteca.segnalibri.v1';
const validBook=id=>['metodo','viaggio','iniziare'].includes(id);
function marks(){try{return JSON.parse(localStorage.getItem(labMarkKey)||'[]').filter(x=>validBook(x.id)&&Number.isInteger(x.page)&&x.page>0&&x.page<401)}catch(_){return []}}
function saveMarks(items){try{localStorage.setItem(labMarkKey,JSON.stringify(items.slice(0,160)));frame?.contentWindow?.dispatchEvent(new (frame.contentWindow.Event)('lab434-bookmarks-changed'))}catch(_){}}
let recognizer=null;
function stopDictation(){try{recognizer?.stop()}catch(_){}recognizer=null;}
window.__LAB_UNIFIED={
 resources:()=>labResources,
 ready:window.__COURSE17.ready,failed:window.__COURSE17.failed,
 reset(){if(!el.hidden)closeLab();},
 coverURL(id){if(!validBook(id))return '';try{return JSON.parse(document.getElementById('course-assets').textContent).covers[id]||''}catch(_){return ''}},
 openManual(id,page){if(!validBook(id))return;closeLab();window.CorsoLaboratorio?.openManual?.(id,page||1)},
 getBookmarks:marks,
 hasBookmark:(id,page)=>marks().some(m=>m.id===id&&m.page===page),
 toggleBookmark(id,page){if(!validBook(id)||!Number.isInteger(page)||page<1||page>400)return;const current=marks();const already=current.some(m=>m.id===id&&m.page===page);saveMarks(already?current.filter(m=>m.id!==id||m.page!==page):[...current,{id,page}])},
 removeBookmark(id,page){saveMarks(marks().filter(m=>m.id!==id||m.page!==page))},
 pickAudio(callback){if(typeof callback!=='function')return false;const input=document.createElement('input');input.type='file';input.accept='audio/*,.webm,.ogg,.mp3,.m4a,.mp4,.3gp,.aac';input.hidden=true;document.body.append(input);input.addEventListener('change',()=>{const f=input.files?.[0];if(f)callback(f);input.remove()},{once:true});input.click();return true},
 stopDictation,
 dictateNotebook(callback){if(typeof callback!=='function')return false;const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return false;stopDictation();try{const r=new SR();recognizer=r;r.lang='it-IT';r.continuous=true;r.interimResults=true;r.onresult=e=>{let words='';for(let i=0;i<e.results.length;i++)words+=(i?' ':'')+(e.results[i][0]?.transcript||'');callback({type:'text',text:words})};r.onerror=e=>callback({type:'error',message:e.error});r.onend=()=>{recognizer=null;callback({type:'end'})};r.start();return true}catch(_){return false}},
 recordNotebook(callback){
  if(typeof callback!=='function'||!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined')return false;
  const modal=document.createElement('div');modal.style.cssText='position:fixed;inset:0;z-index:2147483638;display:grid;place-items:center;background:#091e18c9;padding:15px;font:15px/1.5 system-ui';
  modal.innerHTML='<section role="dialog" aria-modal="true" style="max-width:450px;width:100%;padding:20px;border:1px solid #c9b98e;border-radius:15px;background:#fffdf7;color:#1d4335"><h2 style="margin:0 0 12px;font:500 25px Georgia,serif">Registra una nota vocale</h2><p data-status>Richiedo l’accesso al microfono…</p><button data-stop type="button" disabled style="padding:9px 16px;margin-right:8px">Termina e salva</button><button data-cancel type="button" style="padding:9px 16px">Annulla</button></section>';
  document.body.append(modal);let recording=null,stream=null,cancelled=false;const status=modal.querySelector('[data-status]'),stop=modal.querySelector('[data-stop]');
  const clean=()=>{stream?.getTracks().forEach(t=>t.stop());modal.remove()};
  modal.querySelector('[data-cancel]').onclick=()=>{cancelled=true;if(recording?.state==='recording')recording.stop();else{clean();callback({cancelled:true})}};
  stop.onclick=()=>{if(recording?.state==='recording')recording.stop()};
  navigator.mediaDevices.getUserMedia({audio:true}).then(s=>{if(!modal.isConnected){s.getTracks().forEach(t=>t.stop());return}stream=s;const parts=[];recording=new MediaRecorder(s);recording.ondataavailable=e=>{if(e.data?.size)parts.push(e.data)};recording.onstop=async()=>{try{if(cancelled){callback({cancelled:true});return}const blob=new Blob(parts,{type:recording.mimeType||'audio/webm'});const reader=new FileReader();reader.onload=()=>callback({mime:blob.type,base64:String(reader.result).split(',')[1]||''});reader.readAsDataURL(blob)}finally{clean()}};recording.start();stop.disabled=false;status.textContent='Registrazione in corso'}).catch(err=>{status.textContent='Microfono non disponibile: '+(err?.message||'Accesso negato');stop.disabled=true});
  return true;
 }
};
let c246PendingClear=false;
function c246PerformReset(){
 if(!c246PendingClear||!frame||!ready)return;
 try{const api=frame.contentWindow?.__LAB_ROLE_API;if(typeof api?.resetClassificationForCourse!=='function')throw new Error('Funzione di azzeramento non disponibile');
  const num=api.resetClassificationForCourse();c246PendingClear=false;window.alert('Classificazione didattica e carte importanti azzerate ('+num+' carte). Appunti e lezioni rimangono conservati.');
 }catch(error){c246PendingClear=false;console.error(error);window.alert('Impossibile azzerare la classificazione: '+error.message);}
}
window.CorsoResetClassificazione246=async function(){ if(!(await window.__TP8.confirm('Azzerare P/N/T, carte importanti e selezioni del questionario della sessione didattica? Gli appunti del corso e i progressi delle lezioni non verranno cancellati.',{title:'Azzerare la classificazione?',ok:'Azzera',danger:true})))return;
 c246PendingClear=true;openLab('suddivisione');c246PerformReset();
};
function syncLabThemeFromCourse(){
 try{frame?.contentWindow?.__COURSE_CLASS_THEME_SYNC?.(document.documentElement.dataset.theme)}catch(error){console.warn('Tema strumenti didattici',error)}
}
new MutationObserver(syncLabThemeFromCourse).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
function makeFrame(){
 labResources ||=JSON.parse(document.getElementById('course17-lab-resources').textContent);
 labEditions ||=window.__TP6.editions();
 edition=determineEdition(); const mode=labEditions[edition];if(!mode)throw Error('Edizione del Laboratorio assente');
 const hydrate=t=>t.replace(/__LAB_IMAGE_([a-f0-9]{16})__/g,(_,key)=>labResources['image_'+key]||'');
 frame=document.createElement('iframe');frame.title='Tavolo didattico del corso: '+edition;frame.allow='fullscreen; microphone; clipboard-read; clipboard-write';frame.setAttribute('allowfullscreen','');
 const bootstrap='window.__LAB_RESOURCES=parent.__COURSE17.resources();window.__LAB_ROLE_ACTIVE=true;document.documentElement.dataset.role="tarologo";document.documentElement.dataset.unifiedVersion="2.52";';
 // Educational selection context in the original radial-star view.
 const labScript=mode.script
  .replace("const APP_ID = 'laboratorio-proiettivo';","const APP_ID = 'corso-laboratorio-didattico';")
  .replace("const APP_VERSION = '5.0.14 · Revisione gradienti e menu';","const APP_VERSION = '1.3.38';").replace(/Luciano Maiorano · Laboratorio \$\{APP_VERSION\} · edizione (?:desktop )?offline/g,"Luciano Maiorano · Corso ${APP_VERSION} · strumenti didattici")
  .replace("try{lab398Theme=localStorage.getItem(lab398ThemeKey)==='dark'?'dark':'light';}catch(_){/* Apertura file locale */}","try{lab398Theme=parent.document.documentElement.dataset.theme==='dark'?'dark':'light';}catch(_){lab398Theme='light';}")
  .replace('<button type="button" data-action="group-view" data-tab="carte"><strong>▦ Classificazione libera</strong><small>Gestisci direttamente i gruppi P/N/T</small></button>','')
  .replace("const sourceContext=ui.params.get('origine')==='seduta'?'classificazione P/N/T della Seduta':'carte evidenziate sul Tavolo';","const sourceContext=ui.params.get('origine')==='corso'?'carte proposte dalla lezione (studio) ' : ui.params.get('origine')==='seduta'?'classificazione P/N/T della Seduta':'carte evidenziate sul Tavolo';").replace('window.__LAB_ROLE_API={',`window.__LAB_ROLE_API={
  resetClassificationForCourse(){
   if(window.__COURSE_DIDACTIC?.isActive?.())window.__COURSE_DIDACTIC.leave();
   const session=ensureCurrent(),original=Object.keys(session.groups||{}).filter(k=>['P','N','T'].includes(session.groups[k])).length;
   for(let id=0;id<22;id++){if(session.groups[id]){clearGuidedMeasurement(session,id);delete session.groups[id];}}
   if(session.guidedClassification){session.guidedClassification.completedAt=null;session.guidedClassification.finishedAt=null;}
   if(session.methodLab){
    // L'azzeramento didattico include le carte importanti/chiave e le motivazioni.
    session.methodLab.keyCards=[];session.methodLab.keyCardNotes={};
    session.methodLab.completedSteps=(session.methodLab.completedSteps||[]).filter(step=>step!==1);
    if(session.methodLab.step>1)session.methodLab.step=1;
   }
   session.salient=[];
   // La scelta delle carte importanti del questionario dipende dalla P/N/T.
   // Conserviamo gli appunti della lezione, ma non vecchie scelte da una
   // classificazione azzerata.
   session.questionnaire=newQuestionnaire();
   ui.groupView='carte';
   touch(session);persist(true);render();return original;
  },
  classificationStatusForCourse(){
   const session=current();if(!session)return {complete:false,count:0};
   const c=counts(session);return {complete:c.pending===0,count:22-c.pending};
  },`);
 // A srcdoc iframe inherits the parent base URI for normal anchor links.
 // Without this guard, a Lab route such as href="#tavolo" reloads the iframe,
 // triggers the dirty-session beforeunload dialog, and loses the active example.
 const internalHashNavigation=`(function(){'use strict';
   document.addEventListener('click',function(event){
     if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
     const link=event.target.closest?.('a[href^="#"]');
     if(!link||link.hasAttribute('download')||(link.target&&link.target!=='_self'))return;
     const route=link.getAttribute('href');
     if(!route||route.length<2)return;
     event.preventDefault();
     // Write to the *child* document's location, not its srcdoc base URI.
     if(window.location.hash!==route)window.location.hash=route;
   },true);
 })();`;
 const footer='delete window.__LAB_RESOURCES;window.__LAB_ROLE_API?parent.__COURSE17.ready(window):parent.__COURSE17.failed(window);';
 const courseClassStyle=`<style id="course247-classification-css">
 :root{--method-tools-height:0px!important}
 html[data-lab398-theme="light"]{color-scheme:light}
 html[data-lab398-theme="dark"]{color-scheme:dark}
 /* Tutte le barre di stato seduta/JSON e di ricerca rapida sono funzioni
    professionali non pertinenti al corso. */
 #lab-session-tools,.lab-tools,.lab29-quick-classification,
 .lab30-class-choices [data-tab="carte"],.lab30-class-choices button[data-action="group-view"]{display:none!important}
 .lab30-class-choices{grid-template-columns:minmax(0,1fr)!important}
 .lab30-class-choices [data-action="guided-start"]{max-width:450px}
 .lab387-dock.course252-note-inline{
   position:static!important;inset:auto!important;transform:none!important;
   display:flex!important;justify-content:flex-end;margin:6px 0 8px;
   width:auto!important;z-index:auto!important;pointer-events:auto!important
 }
 .course247-end-actions{margin:26px 0 18px;padding:19px 21px;
   border:1px solid #c7af78;border-radius:16px;
   background:linear-gradient(125deg,#fffefa,#f0ebdd);color:#183d33;
   box-shadow:0 6px 24px rgba(34,52,37,.08)}
 .course247-end-actions h2{font:500 clamp(20px,3vw,26px)/1.2 Georgia,serif;
   color:#194b3d;margin:0 0 7px}
 .course247-end-actions p{font:13px/1.6 system-ui,sans-serif;color:#4b5d53;margin:0 0 14px}
 .course247-end-controls{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
 .course247-end-controls select{background:white;color:#173b32;border:1px solid #a89e86;
   border-radius:8px;min-height:42px;padding:9px;max-width:100%}
 .course247-end-controls button{border:1px solid #b89858;border-radius:8px;
   padding:9px 15px;min-height:42px;background:#19503f;color:#fff9e9;
   font-weight:700;cursor:pointer}
 .course247-end-controls button:focus-visible,.course247-end-controls select:focus-visible{
   outline:3px solid #ceac70;outline-offset:2px}
 @media(max-width:550px){.course247-end-actions{margin:15px 0;padding:15px}
 .course247-end-controls>*{width:100%;max-width:none}}
 html[data-lab398-theme="dark"] .course247-end-actions{background:linear-gradient(120deg,#1a392e,#294b3a)!important;color:#f4ead5!important;border-color:#a58b5e!important}
 html[data-lab398-theme="dark"] .course247-end-actions h2{color:#edd5a1!important}
 html[data-lab398-theme="dark"] .course247-end-actions p{color:#d6e0d3!important}
 html[data-lab398-theme="dark"] .course247-end-controls select{background:#243e31!important;color:#f5eedf!important;border-color:#a69b79!important}
</style>`;
 const courseDetailThemeStyles=`<style id="course251-detail-contrast">
/* Il tema appartiene all'app didattica, non alle preferenze persistenti del Laboratorio. */
html[data-lab398-theme="dark"]{
 --white:#20392e!important; --light:#294a3b!important;
 --paper:#1b3429!important; --sand:#12251e!important;
 --ink:#f3f1e7!important; --muted:#c9d8cd!important;
 --line:#668273!important; --gold:#e9c98d!important;
 --pb:#244e3a!important; --nb:#462f39!important; --tb:#34384e!important;
 color-scheme:dark;
}
html[data-lab398-theme="dark"] body :is(#main.card-detail-page,#main.reference-detail){background:#132a21!important;color:#f3f0e6!important}
html[data-lab398-theme="dark"] body :is(#main.card-detail-page,#main.reference-detail)
 :is(.card-top,.card-study,.reading-panel,.reading-section,.quick-card,.quick-group,.profile-table,.study-family,.reference-prose,.reference-source-section,.reference-section,.reference-tracks,.lab430-short-actions,.lab430-card-snapshot,.lab430-quick-theme,.lab390-card-context,.lab428-card-info,.lab356-selection-panel,.lab360-mandala,.lab416-key-card-control){
 background-color:#20392f!important;color:#f0f0e5!important;border-color:#5a7765!important;
}
html[data-lab398-theme="dark"] body :is(#main.card-detail-page,#main.reference-detail)
 :is(h1,h2,h3,h4,p,li,td,th,blockquote,figcaption,strong,summary,label,small,.eyebrow,.lead,.source,.return-link,.zoom-hint,.study-attention){color:#f0f0e7!important}
html[data-lab398-theme="dark"] body :is(#main.card-detail-page,#main.reference-detail)
 :is(.doc-link,.reference-pdf-link,a.return-link,a:not(.btn):not(.tag)){color:#e7c990!important}
html[data-lab398-theme="dark"] body :is(#main.card-detail-page,#main.reference-detail)
 :is(.tag,.tab,.chips>span,.lab430-minor,.lab430-brief-text,.lab4274-prose,.quick-group,.quick-card,.reading-panel,.card-study){color:#eef0e7!important}
html[data-lab398-theme="dark"] body :is(#main.card-detail-page,#main.reference-detail)
 :is(.tag,.tab,.quick-group,.lab430-study,.card-study,.reference-source-list,.reference-branch,details){border-color:#627c6c!important}
html[data-lab398-theme="dark"] body .table-page :is(.lab4273-card-panel,.lab4274-archetype-panel,.lab4273-card-panel-content,.lab4274-archetype-content,.lab4273-card-facts,.lab4273-card-actions,.lab4274-archetype-summary,.lab4274-card-archetype,.lab430-support,.lab430-study){background-color:#20392f!important;color:#eef0e7!important;border-color:#587566!important}
html[data-lab398-theme="dark"] body .table-page :is(.lab4273-card-panel,.lab4274-archetype-panel,.lab4273-card-panel-content,.lab4274-archetype-content,.lab4273-card-facts,.lab4273-card-actions,.lab4274-archetype-summary,.lab4274-card-archetype,.lab430-support,.lab430-study)
 :is(h2,h3,h4,p,b,strong,span,small,summary,label,em){color:#f0eee6!important}
html[data-lab398-theme="dark"] body .table-page :is(.lab4273-card-panel,.lab4274-archetype-panel) a:not(.btn){color:#e7c990!important}
html[data-lab398-theme="dark"] body .table-page :is(.lab4273-card-panel,.lab4274-archetype-panel) button{border-color:#829a88!important}
html[data-lab398-theme="dark"] body :is(#main.reference-detail,#main.card-detail-page) .method-details{
 background:#20392f!important;color:#f0eee5!important;border:1px solid #627e6d!important;
}
html[data-lab398-theme="dark"] body :is(#main.reference-detail,#main.card-detail-page) .method-details>summary{
 background:linear-gradient(110deg,#254938,#193429)!important;color:#f5d9a2!important;
}
html[data-lab398-theme="dark"] body :is(#main.reference-detail,#main.card-detail-page) .method-details
 :is(p,b,strong,small,span,li,summary){color:#f0eee5!important}
html[data-lab398-theme="dark"] body :is(#main.reference-detail,#main.card-detail-page) .method-details
 :is(.lab-book-references,.lab-book-ref,.voyage-links,.lab438-source-actions){background-color:#244235!important;border-color:#637e69!important;color:#f0eee5!important}
html[data-lab398-theme="dark"] body :is(#main.reference-detail,#main.card-detail-page) .method-details a{color:#edcf93!important}
/* Il tema chiaro conserva lo stile originale del Laboratorio, senza ereditare tonalità scure. */
html[data-lab398-theme="light"]{color-scheme:light}
</style>`;
 window.__COURSE251_PANEL_STYLE=courseDetailThemeStyles;
 const courseClassScript=`(function(){'use strict';
  // The didactic course theme controls its embedded tools, not the Lab's saved preference.
  window.__COURSE_CLASS_THEME_SYNC=function(theme){
   const t=theme==='dark'?'dark':'light';
   document.documentElement.setAttribute('data-lab398-theme',t);
   document.documentElement.setAttribute('data-theme',t);
   document.body.classList.toggle('dark',t==='dark');
   document.body.classList.toggle('theme-dark',t==='dark');
  };
  window.__COURSE_CLASS_THEME_SYNC(parent.document.documentElement.dataset.theme);
  const themes=[['se','Sé'],['ombra','Ombra'],['persona','Persona'],
  ['madre','Grande Madre'],['padre','Padre'],['fanciullo','Fanciullo'],
  ['saggio','Vecchio Saggio'],['eroe','Eroe'],['eros','Eros'],
  ['logos','Logos'],['opposti','Opposti'],['tempo','Tempo'],
  ['trasformazione','Trasformazione']];
  function sync(){
   const root=document.querySelector('#main');if(!root)return;
   const hash=window.location.hash||'';
   if(!(/^#suddivisione(?:$|[?\/])/.test(hash)||/^#questionario(?:$|[?\/])/.test(hash)))return;
   const api=window.__LAB_ROLE_API;
   const status=api?.classificationStatusForCourse?.();
   if(!status?.complete){root.querySelector('#course247-end-actions')?.remove();return;}
   if(root.querySelector('#course247-end-actions'))return;
   const section=document.createElement('section');section.className='course247-end-actions';section.id='course247-end-actions';
   section.innerHTML='<h2>Esplora gli archetipi della classificazione</h2>'+ 
    '<p>Le 22 carte sono classificate. Puoi approfondire le relazioni nella Mappa viva o nella Stella radiale. Le scelte P/N/T restano modificabili.</p>'+ 
    '<div class="course247-end-controls">'+
    '<button type="button" data-course247-map>Mappa viva 3D</button>'+ 
    '<select aria-label="Nucleo da esplorare nella Stella">'+
    '<option value="">Scegli un nucleo archetipico…</option>'+ 
    themes.map(([id,n])=>'<option value="'+id+'">'+n+'</option>').join('')+'</select>'+ 
    '<button type="button" data-course247-star>Stella archetipica</button></div>';
   root.appendChild(section);
  }
  let pending=false;
  function schedule(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;sync()})}
  document.addEventListener('click',function(e){
   const map=e.target.closest('[data-course247-map]');
   const star=e.target.closest('[data-course247-star]');
   if(!map&&!star)return;
   e.preventDefault();
   if(!window.__LAB_ROLE_API?.classificationStatusForCourse?.()?.complete)return;
   if(map){parent.CorsoLabCambiaVista?.('mappa');return;}
   const theme=star.closest('.course247-end-actions')?.querySelector('select')?.value;
   if(!theme){star.closest('.course247-end-actions')?.querySelector('select')?.focus();return;}
   parent.CorsoLabCambiaVista?.('stella:'+theme);
  });
  document.addEventListener('change',schedule,true);
  window.addEventListener('hashchange',schedule);
  const observer=new MutationObserver(schedule);
  observer.observe(document.body,{childList:true,subtree:true});
  schedule();
 })();`;
 const course266TableOnlyStyle='<style id="course266-table-only">\n/* Modalità Tavolo didattico: nessuna navigazione del Laboratorio dentro la tendina. */\nhtml,body{height:100%!important;min-height:0!important;max-width:100%!important;overflow:hidden!important;margin:0!important}\nbody{display:block!important;padding:0!important}\n#skip-content,.topbar,.desktop-header,.bottom-nav,.main-navigation,.mobile-navigation,\n#lab-session-tools,.session-header,.session-file-menu,.lab-export-badge,.desktop-rail,\n.desktop-global-rail,.app-nav,.desktop-side-nav,.lab-bottom-nav,.nav-rail,\n#shared-ui .shared-dock,#shared-ui .shared-chat{display:none!important}\n#desktop-workspace{position:relative!important;inset:auto!important;display:flex!important;\n width:100%!important;max-width:100%!important;height:100dvh!important;min-height:0!important;\n overflow:hidden!important;margin:0!important;padding:0!important;gap:0!important}\n#desktop-app-pane{flex:1 1 0!important;min-width:0!important;max-width:100%!important;\n height:100%!important;overflow:hidden!important;margin:0!important;padding:0!important}\n#desktop-app-pane #app{height:100%!important;min-height:0!important;max-width:100%!important;\n overflow:hidden!important;margin:0!important;padding:0!important}\n#desktop-splitter{display:block!important;flex:0 0 5px!important;min-width:5px!important;cursor:col-resize}\n#desktop-notepad{position:relative!important;inset:auto!important;display:flex!important;\n flex:0 0 clamp(265px,27%,390px)!important;width:clamp(265px,27%,390px)!important;\n max-width:40%!important;min-width:0!important;height:100%!important;max-height:100%!important;\n margin:0!important;overflow:auto!important}\n#main.table-page{max-width:100%!important;min-width:0!important;width:100%!important;\n height:100%!important;min-height:0!important;margin:0!important;padding:3px 5px 5px!important;\n overflow:hidden!important;display:flex!important;flex-direction:column!important}\n#main.table-page>.fit-table-head,#main.table-page>.lab30-guidance,\n#main.table-page>.lab30-archetype-strip{display:none!important}\n#main.table-page .table-toolbar{flex:0 0 auto!important;min-width:0!important;max-width:100%!important;\n width:100%!important;margin:0!important;overflow:visible!important}\n#main.table-page .table-primary-controls{min-width:0!important;max-width:100%!important;\n flex-wrap:wrap!important;gap:4px!important}\n#main.table-page .table-desktop-layout{flex:1 1 auto!important;min-width:0!important;\n min-height:0!important;height:auto!important;max-width:100%!important;width:100%!important;\n overflow:hidden!important;display:flex!important}\n#main.table-page .table-arcana-rail{min-width:0!important;max-height:100%!important;overflow-y:auto!important}\n#main.table-page #free-table-viewport{min-width:0!important;min-height:0!important;\n flex:1 1 auto!important;max-width:100%!important;height:100%!important;overflow:hidden!important}\n/* Non cancellare la barra di focus archetipico: resta operativa sopra il panno. */\n#main.table-page .lab4273-focus-strip,#main.table-page .lab4273-focus-bar,\n#main.table-page [id^="lab4273-focus"]{visibility:visible!important}\n@media(max-width:820px){\n #desktop-workspace{height:100dvh!important}\n #desktop-notepad,#desktop-splitter{display:none!important}\n #main.table-page .table-toolbar{max-height:85px;overflow-y:auto!important}\n}\n\n/* 2.67: quaderno a DESTRA. Panno, arcani e schede rimangono a sinistra. */\n@media(min-width:821px){\n #desktop-app-pane{order:0!important}#desktop-splitter{order:1!important}\n #desktop-notepad{order:2!important;border-left:1px solid #688b78!important;border-right:0!important}\n}\n#desktop-notepad .lab5002-aside-materials,\n#desktop-notepad [data-lab5002-go="open"],\n#desktop-notepad a[title="Apri Quaderno a pagina intera"],\n#desktop-notepad .note-header a[title*="pagina intera"]{display:none!important}\n/* Posizione dei controlli stabile anche usando 22 Arcani e pannelli carta. */\n#main.table-page{position:relative!important;top:0!important;scroll-margin-top:0!important;overflow-anchor:none!important}\n#main.table-page .table-toolbar{position:relative!important;top:auto!important;z-index:4!important;transform:none!important}\n#main.table-page .table-desktop-layout{position:relative!important;top:auto!important;transform:none!important;overflow-anchor:none!important}\n#main.table-page :is(.lab4273-focus-strip,.lab4273-focus-bar,[id^="lab4273-focus"]){position:relative!important;top:auto!important;z-index:5!important}\n/* Stella e mappa: la pagina non può restare bloccata dall\'overflow del Tavolo. */\nhtml.course267-other-view,html.course267-other-view body{overflow:hidden!important}\nhtml.course267-other-view #desktop-app-pane #app{overflow:auto!important}\nhtml.course267-other-view #main:not(.table-page){display:block!important;position:relative!important;height:100%!important;max-height:100%!important;min-height:0!important;overflow-y:auto!important;overflow-x:hidden!important;padding-bottom:100px!important;overscroll-behavior:contain!important}\n#course267-return{position:fixed;right:16px;bottom:17px;z-index:2147483000;display:none;padding:11px 17px;border-radius:10px;background:#194b3d;color:#fff9e9;border:1px solid #d4b67b;box-shadow:0 8px 26px #0005;font:700 13px system-ui,sans-serif;cursor:pointer}\nhtml.course267-other-view #course267-return{display:block}\n/* Contrasto nel tema scuro del Tavolo integrato. */\nhtml[data-theme="dark"] #main.table-page .table-toolbar,\nhtml[data-theme="dark"] #main.table-page .table-primary-controls,\nhtml[data-theme="dark"] #main.table-page .table-arcana-rail,\nhtml[data-theme="dark"] #desktop-notepad{background:#173b2f!important;color:#f4eee2!important;border-color:#658b74!important}\nhtml[data-theme="dark"] #main.table-page :is(button,select,input,summary),\nhtml[data-theme="dark"] #desktop-notepad :is(button,select,input,textarea){color:#f4eee2!important;background-color:#24503f!important;border-color:#658b74!important}\nhtml[data-theme="dark"] #desktop-notepad :is(h1,h2,h3,label,small,span,p){color:#f4eee2!important}\nhtml[data-theme="dark"] #main.table-page :is(.table-options-body,.table-inspector,.rail-heading){background:#173b2f!important;color:#f4eee2!important}\n/* 2.70 - Edizione mobile: il documento contiene #app ma NON #desktop-workspace. */\n@media(max-width:820px){\n html,body{width:100%!important;height:100%!important;min-height:0!important;overflow:hidden!important}\n body{padding:0!important;margin:0!important;display:block!important}\n body>#app{position:relative!important;inset:auto!important;display:block!important;width:100%!important;max-width:100%!important;height:100dvh!important;min-height:0!important;overflow-y:auto!important;overflow-x:hidden!important;-webkit-overflow-scrolling:touch!important;padding:0!important;margin:0!important}\n #app>#main.table-page,#app>main.table-page,#app .table-page{position:relative!important;inset:auto!important;display:flex!important;flex-direction:column!important;width:100%!important;max-width:100%!important;min-width:0!important;height:auto!important;min-height:100%!important;overflow:visible!important;padding:5px!important;margin:0!important}\n #app .table-page .table-toolbar{position:relative!important;top:auto!important;flex:0 0 auto!important;max-height:104px!important;min-height:0!important;overflow-y:auto!important;overflow-x:hidden!important;flex-wrap:wrap!important}\n #app .table-page .table-desktop-layout{display:flex!important;flex-direction:column!important;min-height:0!important;height:auto!important;width:100%!important;overflow:visible!important}\n #app .table-page #free-table-viewport,#app .table-page .free-table-viewport{display:block!important;position:relative!important;width:100%!important;max-width:100%!important;flex:0 0 auto!important;height:clamp(320px,58dvh,700px)!important;min-height:320px!important;overflow:hidden!important}\n #app .table-page .table-arcana-rail{max-height:34dvh!important;overflow-y:auto!important}\n #app .table-page .table-primary-controls{width:100%!important;flex-wrap:wrap!important}\n #app .table-page :is(.lab4273-focus-strip,.lab4273-focus-bar,[id^="lab4273-focus"]){position:relative!important;top:auto!important;z-index:5!important}\n}\n\n</style><style id="course266-notebook-order">\n@media(min-width:821px){#desktop-notepad{order:0!important}#desktop-splitter{order:1!important}#desktop-app-pane{order:2!important}}\n\n/* 2.67: quaderno a DESTRA. Panno, arcani e schede rimangono a sinistra. */\n@media(min-width:821px){\n #desktop-app-pane{order:0!important}#desktop-splitter{order:1!important}\n #desktop-notepad{order:2!important;border-left:1px solid #688b78!important;border-right:0!important}\n}\n#desktop-notepad .lab5002-aside-materials,\n#desktop-notepad [data-lab5002-go="open"],\n#desktop-notepad a[title="Apri Quaderno a pagina intera"],\n#desktop-notepad .note-header a[title*="pagina intera"]{display:none!important}\n/* Posizione dei controlli stabile anche usando 22 Arcani e pannelli carta. */\n#main.table-page{position:relative!important;top:0!important;scroll-margin-top:0!important;overflow-anchor:none!important}\n#main.table-page .table-toolbar{position:relative!important;top:auto!important;z-index:4!important;transform:none!important}\n#main.table-page .table-desktop-layout{position:relative!important;top:auto!important;transform:none!important;overflow-anchor:none!important}\n#main.table-page :is(.lab4273-focus-strip,.lab4273-focus-bar,[id^="lab4273-focus"]){position:relative!important;top:auto!important;z-index:5!important}\n/* Stella e mappa: la pagina non può restare bloccata dall\'overflow del Tavolo. */\nhtml.course267-other-view,html.course267-other-view body{overflow:hidden!important}\nhtml.course267-other-view #desktop-app-pane #app{overflow:auto!important}\nhtml.course267-other-view #main:not(.table-page){display:block!important;position:relative!important;height:100%!important;max-height:100%!important;min-height:0!important;overflow-y:auto!important;overflow-x:hidden!important;padding-bottom:100px!important;overscroll-behavior:contain!important}\n#course267-return{position:fixed;right:16px;bottom:17px;z-index:2147483000;display:none;padding:11px 17px;border-radius:10px;background:#194b3d;color:#fff9e9;border:1px solid #d4b67b;box-shadow:0 8px 26px #0005;font:700 13px system-ui,sans-serif;cursor:pointer}\nhtml.course267-other-view #course267-return{display:block}\n/* Contrasto nel tema scuro del Tavolo integrato. */\nhtml[data-theme="dark"] #main.table-page .table-toolbar,\nhtml[data-theme="dark"] #main.table-page .table-primary-controls,\nhtml[data-theme="dark"] #main.table-page .table-arcana-rail,\nhtml[data-theme="dark"] #desktop-notepad{background:#173b2f!important;color:#f4eee2!important;border-color:#658b74!important}\nhtml[data-theme="dark"] #main.table-page :is(button,select,input,summary),\nhtml[data-theme="dark"] #desktop-notepad :is(button,select,input,textarea){color:#f4eee2!important;background-color:#24503f!important;border-color:#658b74!important}\nhtml[data-theme="dark"] #desktop-notepad :is(h1,h2,h3,label,small,span,p){color:#f4eee2!important}\nhtml[data-theme="dark"] #main.table-page :is(.table-options-body,.table-inspector,.rail-heading){background:#173b2f!important;color:#f4eee2!important}\n</style>';
 const course267ChildRuntime='(function(){\'use strict\';\n const back=document.createElement(\'button\');back.type=\'button\';back.id=\'course267-return\';back.textContent=\'← Torna al Tavolo\';\n document.body.append(back);\n back.addEventListener(\'click\',()=>{try{location.hash=\'#tavolo\'}catch(e){console.warn(e)}});\n const active=()=>{const hash=(location.hash||\'\').toLowerCase();return /(?:mappa|stella|mandala|archetip)/.test(hash)};\n let raf=0;\n function check(){raf=0;document.documentElement.classList.toggle(\'course267-other-view\',active());\n  if(active()){let main=document.querySelector(\'#main\');if(main){main.style.removeProperty(\'top\');main.style.removeProperty(\'transform\');}}\n  else {let main=document.querySelector(\'#main.table-page\');if(main){main.scrollTop=0;main.style.top=\'0px\';}}\n }\n function schedule(){if(!raf)raf=requestAnimationFrame(check)}\n window.addEventListener(\'hashchange\',schedule);\n // Remounts of the original Lab root otherwise leave stale scroll / positioning.\n new MutationObserver(schedule).observe(document.getElementById(\'app\')||document.body,{childList:true,subtree:true});\n document.addEventListener(\'click\',e=>{\n  const b=e.target.closest(\'button,[role="button"]\');if(!b)return;\n  if(/22\\s*arcani/i.test(b.textContent||\'\'))requestAnimationFrame(()=>{const main=document.querySelector(\'#main.table-page\');if(main){main.scrollTop=0;main.style.top=\'0px\'}});\n },true);\n schedule();\n})();';
 const labScriptWithArchive=labScript.replace('window.__LAB_ROLE_API={',`window.__LAB_ROLE_API={
 courseArchive(){tableUI.stopGesture();persist(true);const result=JSON.parse(toBackup(db));result.activeSessionId=ui.currentId||null;return result;},
 courseRestore(raw){const clean=validateBackup(raw,LESSONS.map(l=>l.id),CASES.map(c=>c.id));readingUI.reset();db=clean;for(const session of db.sessions)labUI?.imported(session);for(const session of db.sessions)for(const chain of session.chains)normaliseChain(chain,TOOL_LAYOUTS);ui.currentId=db.sessions.some(session=>session.id===raw.activeSessionId)?raw.activeSessionId:db.sessions[0]?.id||null;ui.pendingImport=null;persist(true);render();return true;},`);
 frame.srcdoc='<!doctype html><html lang="it"><head>'+hydrate(mode.head)+courseClassStyle+courseDetailThemeStyles+course266TableOnlyStyle+(window.__TP4_THEME_TAG?__TP4_THEME_TAG():'')+"<style>@media(min-width:761px){\n html:has(body[data-edition=\"desktop\"]),html body[data-edition=\"desktop\"]{height:100%!important;overflow:hidden!important}\n html body[data-edition=\"desktop\"] #desktop-workspace,\n html body[data-edition=\"desktop\"] #desktop-workspace #desktop-app-pane,\n html body[data-edition=\"desktop\"] #desktop-workspace #desktop-app-pane #app{height:100%!important;min-height:0!important;max-height:100%!important;overflow:hidden!important;margin:0!important;padding:0!important}\n html body[data-edition=\"desktop\"] #desktop-workspace #desktop-app-pane #app #main.table-page{\n display:flex!important;flex-direction:column!important;box-sizing:border-box!important;\n height:100%!important;min-height:0!important;max-height:100%!important;overflow:hidden!important;\n margin:0!important;padding:3px 5px 0!important;overflow-anchor:none\n }\n html body[data-edition=\"desktop\"] #app #main.table-page .table-desktop-layout{\n flex:1 1 0!important;min-height:0!important;max-height:none!important;height:auto!important;\n align-items:stretch!important;margin:0!important;overflow:hidden!important\n }\n html body[data-edition=\"desktop\"] #app #main.table-page .table-desktop-layout > #free-table-viewport{\n min-height:0!important;max-height:none!important;height:auto!important;align-self:stretch!important;margin:0!important\n }\n html body[data-edition=\"desktop\"] #app #main.table-page .table-desktop-layout > .table-arcana-rail{\n min-height:0!important;max-height:100%!important;align-self:stretch!important;overflow-y:auto!important;overflow-anchor:none\n }\n html body[data-edition=\"desktop\"] #app #main.table-page :is(.table-toolbar,.lab4273-archetype-filter,.lab30-archetype-strip){\n flex-shrink:0!important\n }\n}\n</style>"+window.Corso296FrameStyle+'</head><body '+encodeBodyAttributes(mode.bodyAttributes)+'>'+hydrate(mode.body)+script(bootstrap)+script(internalHashNavigation)+script(window.Corso296StudyCard(labScriptWithArchive))+script(courseClassScript)+script(course267ChildRuntime)+script(footer)+'</body></html>';
 stage.append(frame);
}
function openLab(route){window.CorsoTable263?.showLaboratoryRoute?.(!!(currentExample||scenarioRequest));if(el.hidden)returnFocus=document.activeElement;wanted=route||'tavolo';el.hidden=false;document.body.classList.add('course18-lab-mode');syncPosition();updateCourseMenu();document.body.style.overflow='hidden';s217UpdateLabNav();document.getElementById('course17-lab-title').textContent=wanted==='studio'?'Lavagna · Laboratorio Proiettivo':'Tavolo · Laboratorio Proiettivo';
 if(frame&&ready){frame.style.display='block';if(activateScenario())openRoute(wanted);return;}
 if(starting)return;starting=true;document.getElementById('course17-lab-status').textContent='Apro gli strumenti originali…';
 try{makeFrame()}catch(err){console.error(err);starting=false;document.getElementById('course17-lab-status').textContent='Impossibile aprire il Laboratorio';}
}
function closeLab(){if(currentExample||scenarioRequest){try{frame?.contentWindow.__COURSE_DIDACTIC?.leave()}catch(e){console.warn(e)}currentExample=null;scenarioRequest=null;exampleChrome();}try{frame?.contentWindow.__LAB_ROLE_API?.suspend()}catch(_){}el.hidden=true;document.body.classList.remove('course18-lab-mode');updateCourseMenu();document.body.style.overflow='';returnFocus?.focus?.({preventScroll:true});}
document.getElementById('course17-lab-close').addEventListener('click',closeLab);
const courseToolRoute={tavolo:'tavolo',classificazione:'suddivisione',suddivisione:'suddivisione',mappa3d:'sessione?mappa=1',mappa:'sessione?mappa=1',lavagna:'studio','lavagna-seduta':'studio',quaderno:'studio',fasi:'sessione',sessione:'sessione',rapporto:'rapporto',laboratorio:'tavolo',guida:'tavolo'};
window.CorsoLabGo=route=>openLab(courseToolRoute[route]||'tavolo');

// The course stays the sole navigation shell.  Only the existing Laboratory
// routes are opened, inside the same live iframe and current work session.
const COURSE_STARS={
 fanciullo:[0,19,1],trasformazione:[12,13,14,10,20,21],se:[19,20,21],
 persona:[4,8,5,1],ombra:[15,18,16],madre:[3,17,18,2],padre:[4,8,5],
 saggio:[9],eroe:[7,11],eros:[6,14,3,17,19,15,18],logos:[5,4,8,19,1],
 opposti:[11,8,6],tempo:[10,9,17,18]
};
window.CorsoLabStudio=(kind,theme,cardsText)=>{
 if(kind==='tavolo')return openLab('tavolo');
 if(kind==='classificazione')return openLab('suddivisione');
 if(kind==='mappa3d')return openLab('sessione?mappa=1');
 if(kind==='stella'){
  const permitted=COURSE_STARS[theme];
  if(!permitted)return;
  const incoming=String(cardsText||'').split(',').map(Number);
  if(incoming.length!==permitted.length||incoming.some((n,i)=>n!==permitted[i]))return;
  return openLab('temi/'+encodeURIComponent(theme)+'?selezione='+permitted.join(',')+'&origine=corso&contesto=generali');
 }
};

document.addEventListener('click',e=>{
 const hit=e.target.closest('[data-atlas-tool],[data-course15-go="tavolo"],[data-nav="laboratorio"],[data-nav="palestra"]');
 if(!hit)return;
 const selected=hit.dataset.atlasTool||hit.dataset.course15Go||(hit.dataset.nav==='palestra'?'classificazione':'tavolo');
 e.preventDefault();e.stopImmediatePropagation();showMenu(false);openLab(courseToolRoute[selected]||'tavolo');
},true);

document.addEventListener('click',e=>{if(!el.hidden&&e.target.closest('[data-nav]')&&!e.target.closest('#course17-lab'))closeLab()},true);
updateCourseMenu();
document.addEventListener('click',e=>{const b=e.target.closest('[data-lab-original],[data-course15-lab="tavolo"],[data-course15-lab="lavagna"]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();showMenu(false);openLab(b.dataset.labOriginal||((b.dataset.course15Lab==='lavagna'||b.dataset.lab==='lavagna')?'studio':'tavolo'));},true);
})();
