/* ==========================================================================
   TAROCCHI PROIETTIVI · USCITA SENZA PERDITE (tp5)
   - Tasto/gesto Indietro (Android, iOS, Alt+←): risale la gerarchia dell'app
     (chiude finestre e menu → torna all'Inizio → esce dall'ambiente con la
     richiesta di esportazione già esistente → chiede conferma di uscita).
   - Chiusura scheda, ricarica, navigazione verso altri siti: avviso nativo del
     browser quando ci sono dati non esportati.
   - Pull-to-refresh di Android disattivato (ricaricare azzera il Corso).
   Non modifica dati né salvataggi: usa le esportazioni JSON già presenti.
   ========================================================================== */
(()=>{'use strict';
 const T=window.__TP290;
 const COURSE_FILE='Viaggio_del_Tarologo_progressi.json';
 const UI_ONLY=new Set(['corso.preferenze.consultazione','laboratorio.preferenze.tema','laboratorio.table.surface.v227','laboratorio.biblioteca.segnalibri.v1','lab.4.2.4.2.desktop.railCollapsed','lab.4.2.7.3.cardPanelOpen','lab.4.2.7.4.archetypePanelOpen','lab387.audio.feedback']);
 /* Tracce di sola consultazione: non sono lavoro da salvare. */
 const sortedJSON=v=>JSON.stringify(v,(k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.keys(x).sort().reduce((o,key)=>(o[key]=x[key],o),{}):x);
 const METHOD_FRESH=sortedJSON({studioBoard:[],studioBoardBackground:'verde',evidenceLog:[],liveEvents:[],mapPins:[],boardMarks:[],voyage:{active:null,items:[]},voyageChoices:{},completedSteps:[],version:1,enabled:false,step:0,toolId:'ponte',themeCategory:'',keyCards:[],keyCardNotes:{},tablePlans:[],observations:{},closing:{card:null,detail:'',signal:'',utility:'',when:''},tablePlan:null,links:[],published:null,exercise:null,comparisons:[],aiReports:[],hiddenVisualEdges:[],hideVisualLabels:false,materialSelections:[]});
 // Stessa definizione di "seduta con contenuti" usata dal Laboratorio (labHasContent).
 const labHasContent=s=>!!s&&((!!s.methodLab&&sortedJSON({...s.methodLab,enabled:false})!==METHOD_FRESH)||!!(s.querentName||s.topic||s.objective||s.readerName||s.place||s.notepad||s.notepadRich||(s.notepadMedia||[]).length||s.readingNote||s.summary||s.action||s.anchor||s.anchorGesture||s.followup||s.readingDraft?.question)||(s.finalReport?.sections&&Object.values(s.finalReport.sections).some(v=>typeof v==='string'&&v.trim()))||(s.freeTable?.cards?.length||0)>0||Object.keys(s.groups||{}).length>0||(s.phaseSnapshots?.length||0)>0||(s.chains||[]).some(c=>c.items?.length||c.text)||(s.sharedRooms||[]).some(r=>r.messages?.length||r.draft)||Object.values(s.guidedClassification?.annotations||{}).some(Boolean)||Object.values(s.notes||{}).some(n=>n&&['detail','feeling','words','question','answer','hypothesis','extra'].some(k=>n[k])));
 function normalizeCourse(o){
  delete o.theme;
  const sc=o.labWorkbook?.studioCourse;if(sc){delete sc.last;delete sc.visited231;delete sc.relatedTrail218}
  if(o.labArchive){const keep=(o.labArchive.sessions||[]).filter(labHasContent).map(x=>{const c={...x};delete c.updatedAt;delete c.editHistory;delete c.exportState;return c});
   if(keep.length)o.labArchive={sessions:keep};else delete o.labArchive}
  return prune(o)??{};
 }
 // Contenitori vuoti e scheletri con la sola versione equivalgono a "nessun dato".
 function prune(v){
  if(Array.isArray(v)){const a=v.map(prune).filter(x=>x!==undefined);return a.length?a:undefined}
  if(v&&typeof v==='object'){const o={};for(const [k,x] of Object.entries(v)){const y=prune(x);if(y!==undefined)o[k]=y}
   const keys=Object.keys(o).filter(k=>k!=='version'&&k!=='schemaVersion');return keys.length?o:undefined}
  return v===null||v===''?undefined:v;
 }
 const owned=k=>k==='viaggio-tarologo-course-0.3'||k.startsWith('corso-')||k.startsWith('corso.')||k.startsWith('tp290.course.lab.')||k==='maiorano-laboratorio-proiettivo-desktop-v1'||k==='maiorano-laboratorio-proiettivo-v1';

 /* ---------- Stato "modificato" del Corso ---------- */
 const hash=s=>{let h=2166136261>>>0;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h.toString(36)+':'+s.length};
 function courseSignature(){
  try{window.CorsoStudio?.flushPending?.();window.CorsoInline223?.flush?.();}catch(_){}
  const parts=[];
  try{
   for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k||!owned(k)||UI_ONLY.has(k)||k.startsWith('corso.preferenze.'))continue;
    let v=localStorage.getItem(k)||'';
    if(k==='viaggio-tarologo-course-0.3'){try{v=JSON.stringify(normalizeCourse(JSON.parse(v)))}catch(_){}}
    parts.push(k+'='+v)}
  }catch(_){return 'unavailable'}
  return hash(parts.sort().join('\n'));
 }
 let courseBaseline=courseSignature();
 const courseDirty=()=>courseSignature()!==courseBaseline;
 const markCourseSaved=()=>{courseBaseline=courseSignature()};
 // Ogni esportazione del Corso (menu, uscita, scorciatoie) passa da un link di download: lo osserviamo.
 const nativeClick=HTMLAnchorElement.prototype.click;
 HTMLAnchorElement.prototype.click=function(){const r=nativeClick.apply(this,arguments);try{if(this.download===COURSE_FILE)setTimeout(markCourseSaved,0)}catch(_){}return r};

 /* ---------- Stato "modificato" di Laboratorio / Connect ---------- */
 const fullFrame=()=>document.getElementById('tp290-fullapp-frame');
 const fullDoc=()=>{try{const f=fullFrame();return T?.mode&&T.mode!=='course'&&f&&!document.getElementById('tp290-fullapp').hidden?f.contentDocument:null}catch(_){return null}};
 const labDirty=()=>{const d=fullDoc();return !!d?.querySelector('.lab-export-badge[data-dirty="true"]')};
 const mode=()=>T?.mode||null;
 const pending=()=>{const out=[];if(courseDirty())out.push('i progressi e gli appunti del Corso');if(labDirty())out.push(mode()==='consultante'?'la seduta di Connect':'la seduta del Laboratorio');return out};
 // Dopo un'importazione confermata i dati coincidono con il file appena caricato.
 document.getElementById('import-file')?.addEventListener('change',()=>{const before=courseSignature();let n=0;
  const t=setInterval(()=>{if(++n>40){clearInterval(t);return}if(courseSignature()!==before){clearInterval(t);setTimeout(markCourseSaved,300)}},150)});
 window.__TP5={courseDirty,labDirty,pending,markCourseSaved};

 /* ---------- Chiusura, ricarica, uscita verso altri siti ---------- */
 let exitConfirmed=false,gone=false;
 window.addEventListener('pagehide',()=>{gone=true});
 // Il Laboratorio e Connect hanno già il proprio avviso di chiusura: qui basta il Corso (un solo avviso per navigazione).
 window.addEventListener('beforeunload',event=>{if(leaving||exitConfirmed)return;if(courseDirty()){event.preventDefault();event.returnValue='';}});

 /* ---------- Finestra di conferma dell'uscita dall'app ---------- */
 const dlg=document.createElement('dialog');dlg.id='tp5-exit-dialog';dlg.setAttribute('aria-labelledby','tp5-exit-title');
 dlg.innerHTML='<header><h2 id="tp5-exit-title"></h2></header><div class="tp5-body"><p id="tp5-exit-text"></p><p class="tp5-warning" id="tp5-exit-warning" hidden></p><p class="tp5-status" id="tp5-exit-status" role="status"></p><div class="tp5-actions" id="tp5-exit-actions"></div></div>';
 document.body.append(dlg);
 const note=document.createElement('div');note.id='tp5-exit-note';note.setAttribute('role','status');note.hidden=true;
 note.innerHTML='<span>Premi di nuovo <strong>Indietro</strong> o chiudi la scheda per uscire.</span><button type="button">Resta</button>';
 note.querySelector('button').addEventListener('click',()=>{note.hidden=true;arm()});document.body.append(note);
 const $=id=>document.getElementById(id);
 function show(title,text,warning,buttons){$('tp5-exit-title').textContent=title;$('tp5-exit-text').textContent=text;$('tp5-exit-warning').textContent=warning||'';$('tp5-exit-warning').hidden=!warning;$('tp5-exit-status').textContent='';
  const box=$('tp5-exit-actions');box.replaceChildren();for(const [label,fn,primary] of buttons){const b=document.createElement('button');b.type='button';b.textContent=label;if(primary)b.className='tp5-primary';b.addEventListener('click',fn);box.append(b)}
  if(!dlg.open)dlg.showModal();box.querySelector('button')?.focus()}
 const stay=()=>{if(dlg.open)dlg.close();arm()};
 dlg.addEventListener('cancel',e=>{e.preventDefault();stay()});
 dlg.addEventListener('click',e=>{if(e.target===dlg)stay()});

 let leaving=false;
 function leaveApp(){
  // Uscita confermata: niente secondo avviso del browser.
  exitConfirmed=true;leaving=true;if(dlg.open)dlg.close();armed=false;
  const onGuard=history.state?.tp5==='guard';
  history.go(onGuard?-2:-1); // salta la voce di guardia e torna alla pagina precedente
  setTimeout(()=>{if(gone||document.visibilityState==='hidden')return;
   // Nessuna pagina precedente (file aperto direttamente): togliamo la guardia,
   // così il prossimo Indietro chiude davvero l'app.
   if(history.state?.tp5==='guard')history.back();
   try{window.close()}catch(_){}
   setTimeout(()=>{if(gone||document.visibilityState==='hidden')return;leaving=false;armed=false;
    note.hidden=false;clearTimeout(note.t);note.t=setTimeout(()=>{note.hidden=true},8000)},300)},450);
 }
 async function saveThenLeave(){
  const status=$('tp5-exit-status');status.textContent='Preparazione del file JSON…';
  for(const b of $('tp5-exit-actions').querySelectorAll('button'))b.disabled=true;
  try{
   if(courseDirty()){try{window.CorsoStudio?.flushPending?.();window.CorsoInline223?.flush?.();window.CorsoLabArchive?.remember?.()}catch(_){}
    const ok=window.CorsoLaboratorio?.exportProgress?.();if(!ok)throw new Error('esportazione del Corso non disponibile');markCourseSaved()}
   if(labDirty()){const file=await Promise.resolve(fullFrame()?.contentWindow?.__TP291_EXPORT?.());if(!file)throw new Error('esportazione annullata')}
   show('Verifica il salvataggio','La richiesta di download del file JSON è stata inviata al browser.','Prima di uscire controlla che il file sia nei download: il browser può bloccarlo o chiedere conferma.',[['Ho verificato · Esci',leaveApp,true],['Resta nell’app',stay,false]]);
  }catch(error){
   ask('Salvataggio non riuscito: '+(error?.message||error)+'. Nessun dato è stato chiuso.');
  }
 }
 function ask(statusText=''){
  const what=pending();
  if(what.length){
   show('Uscire da Tarocchi Proiettivi?','Non hai ancora esportato '+what.join(' e ')+'.','All’apertura successiva il file riparte da zero: senza il JSON questi dati andranno persi.',[
    ['Salva JSON ed esci',saveThenLeave,true],['Esci senza salvare',()=>show('Confermi l’uscita senza salvare?','I dati non esportati andranno persi definitivamente.','',[['Esci senza salvare',leaveApp,false],['Torna indietro',()=>ask(),true]]),false],['Resta nell’app',stay,false]]);
  }else show('Uscire da Tarocchi Proiettivi?','Non ci sono dati da salvare.','',[['Esci',leaveApp,false],['Resta nell’app',stay,true]]);
  $('tp5-exit-status').textContent=statusText;
 }

 /* ---------- Tasto Indietro: gerarchia dell'app ---------- */
 let armed=false;
 function arm(){if(armed||leaving)return;note.hidden=true;try{history.pushState({tp5:'guard'},'',location.href);armed=true;exitConfirmed=false}catch(_){}}
 function disarm(){armed=false}
 function closeTopLayer(doc){
  if(!doc)return false;
  const dialogs=[...doc.querySelectorAll('dialog[open]')].filter(d=>d!==dlg);
  if(dialogs.length){const d=dialogs[dialogs.length-1];const ev=new Event('cancel',{cancelable:true});d.dispatchEvent(ev);if(!ev.defaultPrevented&&d.open)d.close();return true}
  const menus=[...doc.querySelectorAll('details[open]')].filter(d=>d.closest('header,nav,.topbar,.lab-tools,.desktop-header,.bottom-nav'));
  if(menus.length){menus.forEach(m=>m.open=false);return true}
  return false;
 }
 function back(){
  if(dlg.open){stay();return}
  if(closeTopLayer(document))return;
  const m=mode();
  if(m==='course'){
   const panel=document.getElementById('course17-menu-panel');
   if(panel&&!panel.hidden){document.getElementById('course17-menu-button')?.click();return}
   const table=document.getElementById('course263-table-toggle');
   if(table?.getAttribute('aria-expanded')==='true'){table.click();return}
   const cur=document.querySelector('.topnav [data-nav][aria-current="page"],.topnav [data-nav].active')?.dataset.nav;
   if(cur!=='home'){window.CorsoLaboratorio?.navigate?.('home');window.scrollTo(0,0);return}
   if(T?.requestExit?.('course'))return;
  }else if(m==='tarologo'||m==='consultante'){
   if(closeTopLayer(fullDoc()))return;
   if(T?.requestExit?.(m))return;
  }
  const sel=document.getElementById('tp290-selector-frame');
  try{if(closeTopLayer(sel?.contentDocument))return}catch(_){}
  ask();
 }
 window.addEventListener('popstate',()=>{if(leaving)return;if(armed&&history.state?.tp5==='guard')return;armed=false;arm();back()});

 // Armare dopo un'interazione reale: Chrome ignora le voci create senza gesto dell'utente.
 const onGesture=()=>arm();
 const watch=win=>{try{win.addEventListener('pointerdown',onGesture,true);win.addEventListener('keydown',onGesture,true)}catch(_){}};
 watch(window);
 const hookFrame=f=>{if(!f||f.__tp5)return;f.__tp5=true;const bind=()=>{try{watch(f.contentWindow)}catch(_){}};f.addEventListener('load',bind);bind()};
 let scanQueued=false;const scanFrames=()=>{scanQueued=false;document.querySelectorAll('iframe').forEach(hookFrame)};
 scanFrames();new MutationObserver(()=>{if(!scanQueued){scanQueued=true;requestAnimationFrame(scanFrames)}}).observe(document.body,{childList:true,subtree:true});
})();
/* ==========================================================================
   TAROCCHI PROIETTIVI · CORREZIONI DI USO (tp7)
   Quaderno: avviso visibile quando una nota supera il limite di salvataggio.
   ========================================================================== */
(()=>{'use strict';
 const LIMIT=150000;
 const ed=document.getElementById('note-editor');if(!ed)return;
 const warn=document.createElement('p');warn.id='tp7-note-limit';warn.setAttribute('role','alert');warn.hidden=true;
 ed.insertAdjacentElement('afterend',warn);
 let t=null;
 const check=()=>{t=null;const size=ed.innerHTML.length;
  if(size>LIMIT){const over=size-LIMIT;warn.hidden=false;
   warn.textContent='Questa nota ha superato il limite di salvataggio (150.000 caratteri di testo e formattazione). Circa '+over.toLocaleString('it-IT')+' caratteri finali non verranno salvati: sposta una parte del testo in un’altra nota o nelle note di una lezione.';}
  else warn.hidden=true;};
 const later=()=>{if(!t)t=setTimeout(check,250)};
 ed.addEventListener('input',later);ed.addEventListener('paste',()=>setTimeout(check,50));
 new MutationObserver(later).observe(ed,{childList:true,subtree:true,characterData:true});
 check();
})();
/* ==========================================================================
   TAROCCHI PROIETTIVI · FINESTRE DELL'APP (tp8)
   Sostituiscono alert / confirm / prompt del browser nel Corso, con lo stesso
   aspetto delle altre finestre. confirm e prompt restituiscono una Promise.
   ========================================================================== */
(()=>{'use strict';
 let queue=Promise.resolve();
 function open({title,text,ok='OK',cancel=null,danger=false,input=null}){
  return new Promise(resolve=>{
   const d=document.createElement('dialog');d.className='tp-dialog';d.setAttribute('aria-labelledby','tp8-title');
   d.innerHTML='<header><h2 id="tp8-title"></h2></header><div class="tp-dialog-body"><p class="tp-dialog-text"></p></div><div class="tp-dialog-actions"></div>';
   d.querySelector('h2').textContent=title;d.querySelector('.tp-dialog-text').textContent=text;
   let field=null;
   if(input){field=document.createElement('textarea');field.rows=3;field.className='tp-dialog-input';field.value=input.value||'';field.setAttribute('aria-label',text);d.querySelector('.tp-dialog-body').append(field)}
   const actions=d.querySelector('.tp-dialog-actions');let done=false;
   const finish=v=>{if(done)return;done=true;d.close();d.remove();resolve(v)};
   const mk=(label,cls,val)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.className=cls;b.addEventListener('click',()=>finish(typeof val==='function'?val():val));actions.append(b);return b};
   const bCancel=cancel?mk(cancel,'tp-btn',input?null:false):null;
   const bOk=mk(ok,danger?'tp-btn tp-btn-danger':'tp-btn tp-btn-primary',()=>input?field.value:true);
   d.addEventListener('cancel',e=>{e.preventDefault();finish(cancel?(input?null:false):true)});
   d.addEventListener('click',e=>{if(e.target===d&&cancel)finish(input?null:false)});
   if(field)field.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();finish(field.value)}});
   document.body.append(d);d.showModal();
   (field||(danger&&bCancel)||bOk).focus();
  });
 }
 const enqueue=opts=>{const p=queue.then(()=>open(opts));queue=p.catch(()=>{});return p};
 window.__TP8={
  confirm:(text,o={})=>enqueue({title:o.title||'Confermi?',text:String(text),ok:o.ok||'Conferma',cancel:o.cancel||'Annulla',danger:!!o.danger}),
  alert:(text,o={})=>enqueue({title:o.title||'Avviso',text:String(text),ok:o.ok||'Ho capito'}),
  prompt:(text,value='',o={})=>enqueue({title:o.title||'Scrivi il testo',text:String(text),ok:o.ok||'Salva',cancel:o.cancel||'Annulla',input:{value:value??''}})
 };
 // Gli avvisi del Corso sono solo informativi: si mostrano nella finestra dell'app.
 window.alert=msg=>{window.__TP8.alert(msg,{title:/impossibil|non riesco|non disponibile|errore/i.test(String(msg))?'Operazione non riuscita':'Avviso'})};
})();
/* TAROCCHI PROIETTIVI · piccoli accorgimenti di accessibilità comuni a Corso, Laboratorio e Connect (tp9) */
(function(){'use strict';
 var LABELS={'lab392-brief-editor':'Testo della sintesi del Rapporto'};
 function fix(){
  var els=document.querySelectorAll('input[placeholder],textarea[placeholder]');
  for(var i=0;i<els.length;i++){var e=els[i],p=e.getAttribute('placeholder');
   if(p&&p.length>12&&/[A-Za-zÀ-ÿ»)]$/.test(p)&&!/X{3}/.test(p))e.setAttribute('placeholder',p+'…')}
  for(var id in LABELS){var t=document.getElementById(id);if(t&&!t.getAttribute('aria-label'))t.setAttribute('aria-label',LABELS[id])}
  var h=document.querySelector('#page-studio .st-reading-head h2, #page-studio .st-reading-head h3');
  var vis=function(e){var r=e.getBoundingClientRect();return r.width>0&&r.height>0};var h1s=document.querySelectorAll('#page-studio h1'),anyH1=false;for(var j=0;j<h1s.length;j++)if(vis(h1s[j]))anyH1=true;
  if(h&&!anyH1&&h.getAttribute('aria-level')!=='1'){h.setAttribute('role','heading');h.setAttribute('aria-level','1')}
 }
 var queued=false;function later(){if(queued)return;queued=true;setTimeout(function(){queued=false;fix()},120)}
 function start(){fix();new MutationObserver(later).observe(document.body,{childList:true,subtree:true})}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

/* 3.22-tp11 — icone SVG coerenti nell'intestazione desktop del Laboratorio (al posto dei glifi ▤ ↩ ⚙). */
(function(){
 var ICO={lib:'<path d="M4 19.5V5a2 2 0 0 1 2-2h13v16H6.5A2.5 2.5 0 0 0 4 21.5"/><path d="M8 7h7"/>',
  out:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'};
 function svg(k){return '<svg class="tp-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+ICO[k]+'</svg>'}
 function swap(el,glyph,k,label){if(!el||el.querySelector('.tp-ico'))return;var t=el.textContent.trim();if(t.indexOf(glyph)!==0)return;el.innerHTML=svg(k)+(label?'<span>'+label+'</span>':'')}
 function run(){if(document.body.getAttribute('data-edition')!=='desktop')return;var h=document.querySelector('header.desktop-header');if(!h)return;
  swap(h.querySelector('.lab30-library-link'),'▤','lib','Biblioteca');
  var ex=h.querySelector('[data-tp291-exit]');swap(ex,'↩','out','Esci');
  swap(h.querySelector('.lab433-settings>summary'),'⚙','gear','')}
 var q=false;function later(){if(q)return;q=true;setTimeout(function(){q=false;try{run()}catch(e){}},150)}
 function start(){if(!document.body)return;run();new MutationObserver(later).observe(document.body,{childList:true,subtree:true})}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

/* 3.22-tp12 — pulsanti di chiusura uniformi in tutta l'app (corso, laboratorio, finestre, pannelli).
   Riconosce ✕ × ✖ e "Chiudi"; una sola icona disegnata; colori secondo lo sfondo chiaro o scuro.
   Tavolo e Lavagna su schermi stretti restano esclusi. */
(function(){
 var X='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg>';
 var EXCL='.table-page,.free-table,.tool-board,.tool-board-scroll,.board-ink-float,.board-ink-tools,.board-ink-popup';
 function kind(el){
  if(el.classList&&el.classList.contains('tp-col-fold'))return '';
  var t=(el.textContent||'').replace(/\s+/g,' ').trim(),al=el.getAttribute('aria-label')||'';
  if(/^[▴▾]/.test(t))return '';
  if(/^[✕×✖]$/.test(t))return 'icon';
  if(/^([✕×✖]\s*)?(Chiudi|Close)(\s*[✕×✖])?$/i.test(t))return 'label';
  if(!t&&/^(chiudi|close)/i.test(al))return 'icon';
  return '';
 }
 function dark(el){
  var e=el.parentElement;
  while(e&&e!==document.documentElement){
   var c=getComputedStyle(e).backgroundColor,m=c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);
   if(m&&(m[4]===undefined||+m[4]>.6)){return (0.2126*m[1]+0.7152*m[2]+0.0722*m[3])/255<.45}
   if(/gradient|url\(/.test(getComputedStyle(e).backgroundImage)){var bi=getComputedStyle(e).backgroundImage.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)/);if(bi)return (0.2126*bi[1]+0.7152*bi[2]+0.0722*bi[3])/255<.45}
   e=e.parentElement;
  }
  var b=getComputedStyle(document.body).backgroundColor.match(/([\d.]+),\s*([\d.]+),\s*([\d.]+)/);return b?(0.2126*b[1]+0.7152*b[2]+0.0722*b[3])/255<.45:false;
 }
 function tag(el,k){
  if(!el.classList.contains('tp-close')){
   if(k==='icon'){if(!el.getAttribute('aria-label'))el.setAttribute('aria-label','Chiudi');el.innerHTML=X;}
   else{el.innerHTML=X+'<span>Chiudi</span>';}
   el.classList.add('tp-close',k==='icon'?'tp-close-icon':'tp-close-label');
  }
  el.classList.toggle('tp-on-dark',dark(el));
 }
 function run(){
  var narrow=innerWidth<900,list=document.querySelectorAll('button,[role=button],a.btn');
  for(var i=0;i<list.length;i++){var el=list[i];
   if(el.classList.contains('tp-close')){if(!el.querySelector('svg')){el.classList.remove('tp-close','tp-close-icon','tp-close-label');var k0=kind(el);if(k0)tag(el,k0);continue}if(el.getClientRects().length)el.classList.toggle('tp-on-dark',dark(el));continue}
   if(narrow&&el.closest(EXCL))continue;
   var k=kind(el);if(k)tag(el,k);
  }
 }
 var q=false;function later(){if(q)return;q=true;setTimeout(function(){q=false;try{run()}catch(e){}},160)}
 function start(){if(!document.body)return;try{run()}catch(e){}new MutationObserver(later).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','hidden','data-theme','class']})}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

/* 3.22-tp12 — simboli di testo usati come icone → icone disegnate della stessa famiglia (tratto 2). */
(function(){
 var P={'↶':'<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  '↷':'<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
  '▤':'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  '◆':'<path d="M12 3 21 12 12 21 3 12z"/>','◈':'<path d="M12 3 21 12 12 21 3 12z"/><path d="M12 8.5 15.5 12 12 15.5 8.5 12z"/>',
  '♪':'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  '☀':'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  '☾':'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'};
 var RX=/^\s*([↶↷▤◆◈♪☀☾])︎?\s*/;
 var EXCL='.table-page,.free-table,.tool-board,.tool-board-scroll,.board-ink-float,.board-ink-tools,.board-ink-popup';
 function first(el){var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null);var n;while((n=w.nextNode())){if(n.nodeValue.trim())return n}return null}
 function run(){
  var narrow=innerWidth<900,list=document.querySelectorAll('button,summary,a.btn,a[class*="link"],[role=button],label');
  for(var i=0;i<list.length;i++){var el=list[i];if(el.classList.contains('tp-close'))continue;if(narrow&&el.closest(EXCL))continue;
   var t=first(el);if(!t)continue;var m=t.nodeValue.match(RX);if(!m||!P[m[1]])continue;
   if(t.parentNode!==el&&t.parentNode.closest&&t.parentNode.closest('.tp-gi'))continue;
   t.nodeValue=t.nodeValue.replace(RX,'');
   var s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.setAttribute('focusable','false');s.setAttribute('class','tp-gi');s.innerHTML=P[m[1]];
   var w=document.createElement('span');w.className=t.nodeValue.trim()?'tp-giw':'tp-giw tp-giw-solo';t.parentNode.insertBefore(w,t);w.appendChild(s);w.appendChild(t);
  }
 }
 var q=false;function later(){if(q)return;q=true;setTimeout(function(){q=false;try{run()}catch(e){}},170)}
 function start(){if(!document.body)return;try{run()}catch(e){}new MutationObserver(later).observe(document.body,{childList:true,subtree:true,characterData:true})}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

/* 3.22-tp13 — scala tipografica dei comandi (12 / 13,5 / 15 px) e un solo pulsante secondario chiaro.
   Legge lo stile reale di ogni comando e lo aggancia al gradino più vicino; si ricalcola se cambiano
   tema o larghezza. Tavolo e Lavagna su schermi stretti restano esclusi. */
(function(){
 var EXCL='.table-page,.free-table,.tool-board,.tool-board-scroll,.board-ink-float,.board-ink-tools,.board-ink-popup';
 var SKIP='.tp-close,header.desktop-header *,.arcana-source,.free-table-card,.lab312-orbit-node,[data-lab413-node],.native-orbit-node,.icon-btn,.tp-dialog *,#tp290-selector-frame';
 var FS=['tp-fs-12','tp-fs-135','tp-fs-15'];
 function key(){var b=document.body,h=document.documentElement;return (b.getAttribute('data-theme')||'')+'|'+(h.getAttribute('data-theme')||'')+'|'+/dark/.test(b.className+' '+h.className)+'|'+(innerWidth<900?'n':'w')+'|'+(innerWidth<700?'s':'l')}
 function lum(c){var m=c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);if(!m)return null;if(m[4]!==undefined&&+m[4]<.6)return null;return (0.2126*m[1]+0.7152*m[2]+0.0722*m[3])/255}
 function apply(el,k){
  if(el.getAttribute('data-tp-k')===k)return;
  // ripristina lo stile naturale prima di misurare
  var had=false;for(var i=0;i<FS.length;i++)if(el.classList.contains(FS[i])){el.classList.remove(FS[i]);had=true}
  if(el.classList.contains('tp-sec')){el.classList.remove('tp-sec');had=true}
  var cs=getComputedStyle(el),fs=parseFloat(cs.fontSize);
  if(fs>=11&&fs<=16){el.classList.add(fs<12.75?FS[0]:fs<14.25?FS[1]:FS[2])}
  if(/\b(secondary)\b/.test(el.className)){var L=lum(cs.backgroundColor);if(L!==null&&L>.86)el.classList.add('tp-sec')}
  el.setAttribute('data-tp-k',k);
 }
 function run(){
  var k=key(),narrow=innerWidth<900,list=document.querySelectorAll('button,summary,a.btn,[role=button]');
  for(var i=0;i<list.length;i++){var el=list[i];
   if(el.matches(SKIP))continue;if(narrow&&el.closest(EXCL))continue;
   apply(el,k)}
 }
 var q=false;function later(){if(q)return;q=true;setTimeout(function(){q=false;try{run()}catch(e){}},200)}
 function start(){if(!document.body)return;try{run()}catch(e){}
  new MutationObserver(later).observe(document.body,{childList:true,subtree:true});
  new MutationObserver(later).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});
  new MutationObserver(later).observe(document.body,{attributes:true,attributeFilter:['data-theme','class']});
  addEventListener('resize',later)}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

/* 3.22-tp11 — Selettore: interruttore "Recupera l'ultima sessione" in fondo alla schermata. */
(function(){
 if(!document.querySelector||window===window.top)return;
 var host=null,tries=0;
 function start(){
  if(!document.querySelector('[data-start-role]'))return;
  try{host=parent.__TPRESUME?parent:null}catch(e){host=null}
  var R=host&&host.__TPRESUME;if(!R){if(++tries<60)setTimeout(start,200);return}
  var foot=document.querySelector('.role-footer');if(!foot||foot.querySelector('.tp-resume'))return;
  var old=[].slice.call(foot.querySelectorAll('p')).find(function(p){return /Carica JSON|Load JSON/.test(p.textContent)});
  var box=document.createElement('div');box.className='tp-resume';
  box.innerHTML='<label class="tp-resume-switch"><input type="checkbox" role="switch" id="tp-resume-toggle" aria-describedby="tp-resume-info"><span class="tp-rocker" aria-hidden="true"><span class="tp-rocker-off">No</span><span class="tp-rocker-on">Sì</span></span><span class="tp-resume-label">Recupera l’ultima sessione</span></label><p class="tp-resume-info" id="tp-resume-info" aria-live="polite">Controllo la memoria del dispositivo…</p><button type="button" class="tp-resume-forget" hidden>Elimina la copia dal dispositivo</button>';
  if(old)old.replaceWith(box);else foot.appendChild(box);
  var inp=box.querySelector('input'),info=box.querySelector('.tp-resume-info'),del=box.querySelector('.tp-resume-forget');
  var fmt=function(ms){try{return new Date(ms).toLocaleString('it-IT',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}catch(e){return ''}};
  var num=function(n){try{return Number(n).toLocaleString('it-IT')}catch(e){return String(n)}};
  var data=null;
  function paint(){
   var on=R.recovered||R.wantLab;inp.checked=!!on;inp.disabled=!data||!data.any;del.hidden=!data||!data.any;
   box.dataset.on=on?'1':'0';
   if(!data||!data.any){info.textContent='Nessuna sessione precedente su questo dispositivo. Le sedute si riaprono anche con Carica JSON.';return}
   var parts=[];if(data.course)parts.push('Corso');if(data.lab)parts.push('Laboratorio');
   if(!on){info.textContent='Ultima sessione: '+fmt(data.at)+' · '+parts.join(' e ')+'. Attiva per riprenderla.';return}
   var d=[];
   if(data.course){var c=data.course,cs=[];if(c.lessons)cs.push(c.lessons+(c.lessons===1?' lezione vista':' lezioni viste'));if(c.classified)cs.push(c.classified+' Arcani classificati');d.push('Corso ripristinato'+(cs.length?': '+cs.join(', '):'')+'.')}
   if(data.lab){var s=data.lab.summary||{},ls=[];if(s.name)ls.push('«'+s.name+'»');if(s.cards)ls.push(s.cards+(s.cards===1?' carta':' carte')+' sul Tavolo');if(s.classified)ls.push(s.classified+' classificate');if(s.notes)ls.push('appunti '+num(s.notes)+' caratteri');
    d.push('Laboratorio: '+(s.sessions>1?s.sessions+' sedute, ultima ':'seduta ')+((s.name?'':'senza nome, ')+ls.join(', ')||'senza titolo')+'. Si riapre entrando nel Laboratorio per Tarologo.')}
   info.textContent=fmt(data.at)+' — '+d.join(' ');
  }
  R.info().then(function(x){data=x;paint()}).catch(function(){data=null;paint()});
  inp.addEventListener('change',function(){
   if(inp.checked){
    if(data&&data.course&&!R.recovered){info.textContent='Ripristino in corso…';inp.disabled=true;if(!R.restoreCourse()){inp.checked=false;inp.disabled=false;paint()}return}
    R.wantLab=true;try{host.sessionStorage.setItem('tp.want-lab','1')}catch(e){}paint();
   }else{
    if(R.recovered){info.textContent='Ripartenza da zero…';inp.disabled=true;R.cancel();return}
    R.wantLab=false;try{host.sessionStorage.removeItem('tp.want-lab')}catch(e){}paint();
   }
  });
  del.addEventListener('click',function(){
   var ask=host.__TP8&&host.__TP8.confirm?host.__TP8.confirm('La copia dell’ultima sessione verrà eliminata da questo dispositivo. I file JSON esportati non vengono toccati.',{title:'Eliminare la copia?',danger:true,ok:'Elimina'}):Promise.resolve(confirm('Eliminare la copia dell’ultima sessione?'));
   Promise.resolve(ask).then(function(ok){if(!ok)return;R.forget().then(function(){return R.info()}).then(function(x){data=x;R.wantLab=false;paint()})});
  });
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

/* 3.22-tp22 — Selettore: pulsante "Installa sul computer" sotto l'interruttore della sessione,
   attivo solo quando il browser offre l'installazione. */
(function(){
 if(!document.querySelector||window===window.top)return;
 var tries=0;
 var ICO='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M12 7v5m-2.5-2.5L12 12l2.5-2.5"/></svg>';
 var MSG={available:'Si apre in una finestra sua, dal Dock o dalla barra delle applicazioni · funziona anche senza Internet · si aggiorna da sola · le sedute restano sul tuo computer.',
  installed:'Tarocchi Proiettivi è già installata su questo dispositivo.',
  file:'Stai usando il file scaricato. Per installare l’app apri www.tarocchiproiettivi.it con Chrome o Edge.',
  ios:'Su iPhone e iPad: tocca Condividi e poi «Aggiungi alla schermata Home».',
  unavailable:'Questo browser non offre l’installazione. Usa Chrome o Edge su computer per installarla.'};
 function start(){
  var host=null;try{host=parent.__TPINSTALL?parent:null}catch(e){}
  var foot=document.querySelector('.role-footer'),res=foot&&foot.querySelector('.tp-resume');
  if(!host||!res){if(++tries<60)setTimeout(start,200);return}
  if(foot.querySelector('.tp-install'))return;
  var I=host.__TPINSTALL,box=document.createElement('div');box.className='tp-install';
  box.innerHTML='<button type="button" class="tp-install-btn" aria-describedby="tp-install-info">'+ICO+'<span>Installa sul computer</span></button><p class="tp-install-info" id="tp-install-info"></p>';
  res.appendChild(box);
  var b=box.querySelector('button'),lab=b.querySelector('span'),info=box.querySelector('p');
  function paint(){var st=I.state();box.dataset.state=st;b.disabled=st!=='available';
   var mob=false;try{mob=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<820}catch(e){}
   lab.textContent=st==='installed'?'App installata':(mob?'Installa sul telefono':'Installa sul computer');
   info.textContent=(mob&&st==='available')?'Si apre dalla schermata Home a tutto schermo · funziona anche senza Internet · si aggiorna da sola · le sedute restano sul dispositivo.':(MSG[st]||MSG.unavailable)}
  b.addEventListener('click',function(){b.disabled=true;I.prompt().then(paint)});
  host.addEventListener('tp-install-change',paint);paint();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

/* 3.22-tp13 — Tavolo desktop, colonna destra: Quaderno multimediale, Mappa 3D e Chat della seduta
   sono tutti richiudibili e impilati uno sotto l'altro. Chi è chiuso diventa una barra, chi è aperto
   si prende lo spazio libero. */
(function(){
 if(window.__TP13COL)return;window.__TP13COL=1;
 var KC='tp.chat-folded',KQ='tp.quaderno-chiuso',seen=null,unread=0;
 function get(k,d){try{var v=localStorage.getItem(k);return v===null?d:v==='1'}catch(e){return d}}
 function put(k,v){try{localStorage.setItem(k,v?'1':'0')}catch(e){}}
 var ICO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
 function desk(){var b=document.body;return b&&b.getAttribute('data-edition')==='desktop'}
 function later(){setTimeout(function(){try{window.dispatchEvent(new Event('resize'))}catch(e){}},60)}
 function TPT(s){try{var c=window.top.__TPI18N;if(c&&c.lang==='en'){var r=c.tr(s);if(r)return r}}catch(e){}return s}
 function setL(b,v){v=TPT(v);if(b.getAttribute('aria-label')!==v)b.setAttribute('aria-label',v);if(b.title!==v)b.title=v}
 function qButton(np){
  var acts=np.querySelector('.lab395-aside-header .lab437-editor-head-actions');if(!acts)return;
  var btn=acts.querySelector('[data-tp-q-fold]');
  if(!btn){btn=document.createElement('button');btn.type='button';btn.className='tp-col-fold';btn.setAttribute('data-tp-q-fold','');btn.innerHTML=ICO;acts.appendChild(btn)}
  var closed=get(KQ,false);
  btn.setAttribute('aria-expanded',String(!closed));setL(btn,closed?'Apri il Quaderno':'Riduci il Quaderno');
 }
 function cButton(chat,folded){
  var hd=chat.querySelector(':scope>header');if(!hd)return;
  var btn=hd.querySelector('[data-tp-chat-fold]');
  if(!btn){btn=document.createElement('button');btn.type='button';btn.className='tp-col-fold tp-chat-fold';btn.setAttribute('data-tp-chat-fold','');btn.innerHTML='<span class="tp-chat-new" hidden></span>'+ICO;hd.appendChild(btn)}
  btn.setAttribute('aria-expanded',String(!folded));setL(btn,folded?'Apri la chat':'Riduci la chat');
  var n=btn.querySelector('.tp-chat-new');if(n){n.hidden=!unread;n.textContent=unread>9?'9+':String(unread)}
 }
 function apply(){
  if(!desk())return;
  var b=document.body,np=document.getElementById('desktop-notepad');
  var qClosed=get(KQ,false);
  b.classList.toggle('tp-q-closed',qClosed);
  if(!np)return;
  qButton(np);
  var pinned=b.classList.contains('shared-chat-pinned'),chat=document.getElementById('shared-chat');
  var folded=pinned&&get(KC,true);
  b.classList.toggle('tp-chat-folded',folded);
  if(!folded)unread=0;
  if(!pinned||!chat){b.classList.remove('tp-col','tp-col-bars');return}
  cButton(chat,folded);
  var hasMap=!!np.querySelector(':scope>section.lab317-inline');
  var mOpen=hasMap&&!np.classList.contains('tp-map-min');
  var top=Math.max(0,Math.round(np.getBoundingClientRect().top)),colH=Math.max(200,innerHeight-top);
  var bars=qClosed&&!mOpen;
  b.classList.add('tp-col');b.classList.toggle('tp-col-bars',bars);
  var npH,cH;
  if(bars){npH=Math.round(np.getBoundingClientRect().height);cH=folded?46:colH-npH}
  else{cH=folded?46:Math.round(colH*.45);npH=colH-cH}
  b.style.setProperty('--tp-np-h',npH+'px');
  b.style.setProperty('--tp-chat-top',(top+npH)+'px');
  b.style.setProperty('--tp-chat-h',cH+'px');
 }
 function poll(){
  if(!desk())return;
  var b=document.body;
  var ids=[].map.call(document.querySelectorAll('#shared-chat-messages .shared-message:not(.mine)'),function(x){return x.getAttribute('data-message-id')});
  if(seen===null)seen=new Set(ids);else ids.forEach(function(id){if(id&&!seen.has(id)){seen.add(id);if(b.classList.contains('tp-chat-folded'))unread++}});
  apply();
 }
 document.addEventListener('click',function(e){
  var t=e.target;if(!t||!t.closest||!desk())return;
  var b=document.body;
  if(t.closest('[data-tp-q-fold]')){e.preventDefault();e.stopPropagation();put(KQ,!get(KQ,false));apply();later();return}
  if(b.classList.contains('tp-q-closed')&&t.closest('#desktop-notepad>.lab395-aside-header')&&!t.closest('a,button,select,input')){put(KQ,false);apply();later();return}
  if(t.closest('[data-tp-map-toggle]')){setTimeout(function(){apply();later()},30);return}
  if(!b.classList.contains('shared-chat-pinned'))return;
  if(t.closest('[data-tp-chat-fold]')){e.preventDefault();e.stopPropagation();put(KC,!get(KC,true));apply();later();return}
  if(b.classList.contains('tp-chat-folded')&&(t.closest('#shared-chat>header')||t.closest('[data-action="shared-chat"]'))){put(KC,false);apply();later();if(t.closest('[data-action="shared-chat"]'))return;e.preventDefault();var i=document.getElementById('shared-chat-input');if(i&&!i.disabled)i.focus({preventScroll:true})}
 },true);
 window.addEventListener('resize',function(){apply()});
 function start(){apply();setInterval(poll,500)}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

/* 3.22-tp14 — Mappe 3D: le sfere sono cerchi; se una parola è più larga della sfera
   si riduce il carattere di quella sola sfera, senza spezzare la parola. */
(function(){
 if(window.__TP14SPH)return;window.__TP14SPH=1;
 var cv=document.createElement('canvas').getContext('2d');
 function fit(){
  var ns=document.querySelectorAll('.lab312-orbit-node');
  for(var i=0;i<ns.length;i++){var n=ns[i],s=n.querySelector('strong');if(!s)continue;
   var txt=s.textContent.trim(),sig=txt+'|'+n.clientWidth;if(n.__tpFit===sig)continue;
   s.style.removeProperty('font-size');
   var cs=getComputedStyle(s),fs=parseFloat(cs.fontSize)||10,words=txt.split(/\s+/),inner=n.clientWidth*(words.length>=3?0.64:0.76);if(inner<=0)continue;
   cv.font=cs.fontWeight+' '+fs+'px '+cs.fontFamily;
   var w=0;txt.split(/\s+/).forEach(function(x){w=Math.max(w,cv.measureText(x).width)});
   if(w>inner)s.style.setProperty('font-size',Math.max(7,Math.floor(fs*inner/w*10)/10)+'px','important');
   n.__tpFit=sig;}
 }
 function start(){fit();setInterval(fit,600)}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
/* 3.22-tp11 — "Ultima sessione": dati del Corso messi da parte all'avvio (clean-start, FIX 9),
   copia automatica della seduta del Laboratorio (FIX 10), ripristino a richiesta dal selettore. */
(function(){
 'use strict';
 if(window!==window.top)return;
 var PARK='tp.ultima-sessione.corso.v1',DBN='tp-ultima-sessione',ST='kv';
 function idb(){return new Promise(function(res,rej){if(!('indexedDB' in window))return rej(new Error('IndexedDB non disponibile'));var r=indexedDB.open(DBN,1);r.onupgradeneeded=function(){if(!r.result.objectStoreNames.contains(ST))r.result.createObjectStore(ST,{keyPath:'key'})};r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}})}
 function tx(mode,fn){return idb().then(function(db){return new Promise(function(res,rej){var t=db.transaction(ST,mode),s=t.objectStore(ST),out=fn(s);t.oncomplete=function(){db.close();res(out&&out.result)};t.onerror=function(){db.close();rej(t.error)}})})}
 function getLab(){return tx('readonly',function(s){return s.get('lab')}).catch(function(){return null})}
 function park(){try{return JSON.parse(localStorage.getItem(PARK)||'null')}catch(e){return null}}
 function courseSummary(p){
  if(!p||!p.items)return null;var c=null;try{c=JSON.parse(p.items['viaggio-tarologo-course-0.3']||'null')}catch(e){}
  var sc=c&&c.labWorkbook&&c.labWorkbook.studioCourse||{},vis=sc.visited231?Object.keys(sc.visited231).length:0,done=sc.done?Object.keys(sc.done).length:0;
  var cls=c&&c.classifications?Object.keys(c.classifications).length:0;
  return {at:p.at,env:p.env||'',lessons:vis,done:done,classified:cls,keys:Object.keys(p.items).length};
 }
 function touch(){try{localStorage.setItem('tp.ultima-attivita',String(Date.now()))}catch(e){}}
 var lastTouch=0;
 ['pointerdown','keydown'].forEach(function(t){addEventListener(t,function(){var n=Date.now();if(n-lastTouch>15000){lastTouch=n;touch()}},true)});
 addEventListener('pagehide',touch);

 var api={
  recovered:!!window.__TP_RECOVERED,
  wantLab:false,
  saveLab:function(rec){touch();rec.key='lab';return tx('readwrite',function(s){return s.put(rec)}).catch(function(e){console.warn('Copia del Laboratorio non salvata:',e&&e.message)})},
  info:function(){return getLab().then(function(lab){var p=park(),c=courseSummary(p);
   return {recovered:api.recovered,course:c,lab:lab?{at:lab.at,summary:lab.summary||{}}:null,any:!!(c||lab),at:Math.max(c?c.at||0:0,lab?lab.at||0:0)}})},
  restoreCourse:function(){var p=park();if(!p||!p.items)return false;
   try{Object.keys(p.items).forEach(function(k){localStorage.setItem(k,p.items[k])});sessionStorage.setItem('tp.recover-now','1');sessionStorage.setItem('tp.skip-intro','1');sessionStorage.setItem('tp.want-lab','1')}catch(e){console.warn(e);return false}
   location.reload();return true},
  cancel:function(){try{sessionStorage.setItem('tp.skip-intro','1');sessionStorage.removeItem('tp.want-lab')}catch(e){}location.reload()},
  forget:function(){try{localStorage.removeItem(PARK)}catch(e){}api.wantLab=false;try{sessionStorage.removeItem('tp.want-lab')}catch(e){}
   return tx('readwrite',function(s){return s.delete('lab')}).catch(function(){})}
 };
 try{api.wantLab=sessionStorage.getItem('tp.want-lab')==='1'&&api.recovered;sessionStorage.removeItem('tp.want-lab')}catch(e){}
 window.__TPRESUME=api;

 /* Stato iniziale del Corso in un avvio pulito: serve a non sovrascrivere la copia con un'apertura a vuoto. */
 if(!api.recovered){var tries=0;(function base(){tries++;try{var own=window.__TP_OWNED,items={},n=0;if(own){for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&own(k)){items[k]=localStorage.getItem(k);n++}}}
  if(n&&window.__TP_SIG){localStorage.setItem('tp.baseline-sig',window.__TP_SIG(items));return}}catch(e){}if(tries<12)setTimeout(base,800)})();}

 /* Dopo un ripristino si torna direttamente al selettore, senza rivedere l'animazione iniziale. */
 var skip=false;try{skip=sessionStorage.getItem('tp.skip-intro')==='1';sessionStorage.removeItem('tp.skip-intro')}catch(e){}
 if(skip){var n=0;(function go(){n++;var a=document.getElementById('arcani-intro-skip');if(a&&a.offsetParent!==null)a.click();var b=document.getElementById('arcani-385-enter');if(b&&b.offsetParent!==null){setTimeout(function(){b.click()},350);return}if(n<60)setTimeout(go,150)})();}

 /* Ambiente scelto: si ricorda, e se richiesto si ricarica la seduta del Laboratorio. */
 (function hook(){var c=window.__TP290;if(!c||!c.select){setTimeout(hook,200);return}if(c.__tpHooked)return;c.__tpHooked=true;var orig=c.select;
  c.select=function(role){try{localStorage.setItem('tp.ultimo-ambiente',String(role||''))}catch(e){}var r=orig.apply(this,arguments);
   if(role==='tarologo'&&api.wantLab){getLab().then(function(lab){if(!lab||!lab.data)return;var t=0;(function wait(){t++;var f=document.getElementById('tp290-fullapp-frame'),w=f&&f.contentWindow;
     if(w&&w.__TP_LAB_RESTORE&&w.document&&w.document.readyState==='complete'){setTimeout(function(){try{w.__TP_LAB_RESTORE(lab.data);api.wantLab=false;try{sessionStorage.removeItem('tp.want-lab')}catch(e){}}catch(e){console.warn('Recupero del Laboratorio non riuscito:',e&&e.message)}},700);return}
     if(t<80)setTimeout(wait,250)})()})}
   return r};
 })();
})();

/* 3.22-tp22 — Installazione come app: l'evento del browser arriva alla finestra principale (anche prima
   che la pagina di avvio scriva l'app: lo conserva in window.__tpBIP). Il selettore lo legge da qui. */
(function(){
 'use strict';
 if(window!==window.top||window.__TPINSTALL)return;
 var evt=window.__tpBIP||null,done=false;
 function standalone(){try{return matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: window-controls-overlay)').matches||navigator.standalone===true}catch(e){return false}}
 function ios(){var u=navigator.userAgent||'';return /iPad|iPhone|iPod/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1)}
 function state(){
  if(done||standalone())return 'installed';
  if(evt)return 'available';
  if(location.protocol==='file:')return 'file';
  if(ios())return 'ios';
  return 'unavailable';
 }
 function emit(){try{window.dispatchEvent(new CustomEvent('tp-install-change',{detail:state()}))}catch(e){}}
 window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();evt=e;window.__tpBIP=e;emit()});
 window.addEventListener('appinstalled',function(){done=true;evt=null;window.__tpBIP=null;emit()});
 window.__TPINSTALL={state:state,
  prompt:function(){
   if(!evt)return Promise.resolve('unavailable');
   var e=evt;evt=null;window.__tpBIP=null;
   return Promise.resolve(e.prompt()).then(function(){return e.userChoice}).then(function(c){
    if(c&&c.outcome==='accepted')done=true;emit();return c&&c.outcome||'dismissed'}).catch(function(){emit();return 'error'});
  }};
 setTimeout(emit,0);
})();
/* 3.22-tp20 — Lingua dell'interfaccia (italiano / inglese).
   Il dizionario sta nella finestra principale (#tp20-i18n). Ogni documento (principale, splash, Corso,
   Laboratorio, Connect) traduce i propri testi d'interfaccia; i contenuti didattici restano in italiano.
   La traduzione è reversibile: ogni testo conserva l'originale. */
(function(){
 'use strict';
 if(window.__TP20)return;window.__TP20=1;
 var TOP=window;try{if(window.top&&window.top.document)TOP=window.top}catch(e){TOP=window}
 var KEY='tp.lang';

 function makeCore(){
  var el=document.getElementById('tp20-i18n');if(!el)return null;
  var data;try{data=JSON.parse(el.textContent)}catch(e){return null}
  var D=data.d||{},CARDS=data.cards||[],BOOKS=data.books||[];
  var esc=function(x){return x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')};
  var byLen=function(a,b){return b.length-a.length};
  var RB=BOOKS.length?new RegExp('('+BOOKS.slice().sort(byLen).map(esc).join('|')+')','g'):null;
  var cardIt=CARDS.map(function(c){return c[0]});
  var cardEn={};CARDS.forEach(function(c){cardEn[c[0]]=c[1]});
  var RC=new RegExp('(?<![\\p{L}\\p{N}_])('+cardIt.slice().sort(byLen).map(esc).join('|')+')(?![\\p{L}\\p{N}_])','gu');
  var RN=/\d+(?:[.,]\d+)*/g;
  var LC={};for(var k in D)if(Object.prototype.hasOwnProperty.call(D,k)){var lk=k.toLowerCase();if(!(lk in LC))LC[lk]=D[k]}
  var cache=new Map();
  function norm(s){
   var nums=[],books=[],cards=[];
   s=s.replace(RN,function(m){nums.push(m);return '{'+(nums.length-1)+'}'});
   if(RB)s=s.replace(RB,function(m){books.push(m);return '{b'+(books.length-1)+'}'});
   s=s.replace(RC,function(m){cards.push(m);return '{c'+(cards.length-1)+'}'});
   return {k:s,n:nums,b:books,c:cards};
  }
  function fill(t,o){
   return t.replace(/\{(b|c)?(\d+)\}/g,function(m,p,i){i=+i;
    if(p==='b')return o.b[i]!=null?o.b[i]:m;
    if(p==='c')return o.c[i]!=null?(cardEn[o.c[i]]||o.c[i]):m;
    return o.n[i]!=null?o.n[i]:m});
  }
  function one(s){
   if(!s)return null;
   if(D[s]!=null)return D[s];
   var o=norm(s);if(D[o.k]!=null)return fill(D[o.k],o);
   if(o.k==='{c0}')return fill('{c0}',o);
   return null;
  }
  function oneC(s){
   var r=one(s);
   if(r==null&&s.length<80&&s===s.toUpperCase()&&s!==s.toLowerCase()){
    var low=s.toLowerCase(),cap=low.charAt(0).toUpperCase()+low.slice(1);
    var u=one(cap);if(u==null)u=one(low);if(u==null&&LC[low]!=null&&!/\{/.test(LC[low]))u=LC[low];
    if(u==null){var o=norm(cap),v=LC[o.k.toLowerCase()];if(v!=null)u=fill(v,o)}
    if(u!=null)r=u.toUpperCase();
   }
   return r;
  }
  /* frasi composte dal software (terne): si traducono gli spazi variabili e si ricompone la frase */
  function T1(x){x=x.trim();var r=one(x);if(r==null){var o=norm(x);if(o.k==='{c0}')r=fill('{c0}',o)}return r==null?x:r}
  function TC(x){x=x.trim();return cardEn[x]||cardEn[x.replace(/'/g,'’')]||x}
  var PAT=[
   [/^(.+?) mette in primo piano (.+?)\. (.+?) introduce una difficoltà possibile: (.+?)\. (.+?) suggerisce una direzione praticabile: (.+?)\.$/,function(m){return TC(m[1])+' brings to the fore '+T1(m[2])+'. '+TC(m[3])+' introduces a possible difficulty: '+T1(m[4])+'. '+TC(m[5])+' suggests a workable direction: '+T1(m[6])+'.'}],
   [/^Le tre immagini insistono sullo stesso ambito \((.+?)\): questa insistenza può indicare un tema da esplorare sotto prospettive diverse, senza dare per scontato che sia un problema\.$/,function(m){return 'The three images insist on the same area ('+T1(m[1])+'): this insistence may point to a theme to explore from different perspectives, without taking for granted that it is a problem.'}],
   [/^Le prime due immagini insistono sul tema (.+?), mentre la terza apre verso (.+?)\. Il passaggio invita a vedere se il postulante riconosce un cambiamento di prospettiva\.$/,function(m){return 'The first two images insist on the theme of '+T1(m[1])+', while the third opens towards '+T1(m[2])+'. The passage invites you to see whether the querent recognises a change of perspective.'}],
   [/^La seconda e la terza figura condividono il tema (.+?), ma la terza offre un modo diverso di affrontarlo\. È un possibile punto di svolta della storia\.$/,function(m){return 'The second and third figures share the theme of '+T1(m[1])+', but the third offers a different way of facing it. It is a possible turning point in the story.'}],
   [/^La sequenza attraversa tre funzioni diverse — (.+?), (.+?) e (.+?) — e può essere esplorata come passaggio dall'intenzione alla difficoltà e poi alla possibilità di risposta\.$/,function(m){return 'The sequence passes through three different functions — '+T1(m[1])+', '+T1(m[2])+' and '+T1(m[3])+' — and can be explored as a passage from intention to difficulty and then to the possibility of a response.'}],
   [/^Fra (.+?) e (.+?), che cosa cambia per te\? Guardando (.+?), quale gesto o possibilità riconosci nella tua situazione concreta\?$/,function(m){return 'Between '+TC(m[1])+' and '+TC(m[2])+', what changes for you? Looking at '+TC(m[3])+', which gesture or possibility do you recognise in your concrete situation?'}],
   [/^Nella classificazione registrata: (.+?)\. (Il contrasto tra accoglienza e rifiuto è un punto da discutere, non una conclusione automatica\.|Il valore soggettivo di ogni simbolo va confermato attraverso le parole del postulante\.)$/,function(m){return 'In the recorded classification: '+m[1].split('; ').map(function(x){var q=x.match(/^(.+?) \((.+)\)$/);return q?TC(q[1])+' ('+(q[2]==='non classificata'?'not classified':q[2])+')':x}).join('; ')+'. '+(m[2].indexOf('contrasto')===0?'The contrast between welcome and rejection is a point to discuss, not an automatic conclusion.':'The subjective value of each symbol must be confirmed through the querent’s words.')}],
   [/^La ripetizione di (.+?) è una scelta consentita sul Tavolo; richiama di nuovo lo stesso simbolo, senza creare una seconda voce identica nel repertorio\.$/,function(m){return 'Repeating '+m[1].split(' e ').map(TC).join(' and ')+' is a choice allowed on the Table; it calls up the same symbol again, without creating a second identical entry in the repertoire.'}],
   [/^Prospettiva (\d+) · capitolo di (.+)$/,function(m){return 'Perspective '+m[1]+' · chapter on '+TC(m[2])}]
  ];
  function pat(s){if(L!=='en')return null;for(var i=0;i<PAT.length;i++){var m=s.match(PAT[i][0]);if(m)return PAT[i][1](m)}return null}
  function tr(raw){
   if(cache.has(raw))return cache.get(raw);
   var s=raw.replace(/\s+/g,' ').trim(),r=null;
   if(s&&/[A-Za-zÀ-ÿ]/.test(s)){
    r=oneC(s);
    if(r==null&&s.indexOf(' · ')>0){
     var parts=s.split(' · '),hit=false;
     parts=parts.map(function(p){var t=oneC(p.trim());if(t!=null){hit=true;return t}return p});
     if(hit)r=parts.join(' · ');
    }
    if(r==null)r=pat(s);
    if(r==null){var i=s.indexOf(': ');if(i>0){var h=one(s.slice(0,i+1));if(h!=null)r=h+' '+s.slice(i+2)}}
    if(r!=null){var lead=raw.match(/^\s*/)[0],tail=raw.match(/\s*$/)[0];r=lead+r+tail}
   }
   if(cache.size>20000)cache.clear();
   cache.set(raw,r);return r;
  }
  function stored(){try{return localStorage.getItem(KEY)}catch(e){return null}}
  var L=stored();
  if(L!=='it'&&L!=='en'){var nl=(navigator.language||'it').toLowerCase();L=nl.indexOf('it')===0?'it':'en'}
  var BOOT=L;
  var core={tr:tr,get lang(){return L},
   set:function(l){if(l!=='it'&&l!=='en')return;L=l;try{localStorage.setItem(KEY,l)}catch(e){}
    try{TOP.dispatchEvent(new CustomEvent('tp-lang-change',{detail:l}))}catch(e){}
    /* I contenuti si preparano all'avvio: al cambio di lingua la pagina si ricarica e salta l'animazione. */
    if(l!==BOOT){try{sessionStorage.setItem('tp.skip-intro','1')}catch(e){}setTimeout(function(){TOP.location.reload()},250)}},
   chosen:function(){var s=stored();return s==='it'||s==='en'}};
  return core;
 }

 /* Traduzione di un documento */
 var SKIP={SCRIPT:1,STYLE:1,NOSCRIPT:1,TEXTAREA:1,CODE:1,svg:1,SVG:1,INPUT:1,SELECT:0};
 var ATTRS=['placeholder','title','aria-label','alt','data-tooltip','data-placeholder'];
 function skipEl(p){
  if(!p||SKIP[p.tagName])return true;
  if(p.isContentEditable)return true;
  if(p.closest&&p.closest('[data-no-i18n],[contenteditable="true"],[contenteditable=""]'))return true;
  return false;
 }
 function run(core){
  var doc=document,en=function(){return core.lang==='en'};
  function txt(n){
   var p=n.parentNode;if(!p||p.nodeType!==1||skipEl(p))return;
   var v=n.nodeValue;
   if(en()){
    if(n.__tpt!=null&&n.__tpt===v)return;
    var t=core.tr(v);if(t==null||t===v){n.__tpt=null;return}
    n.__tpo=v;n.__tpt=t;n.nodeValue=t;
   }else if(n.__tpt!=null&&n.__tpt===v){n.nodeValue=n.__tpo;n.__tpt=null}
  }
  function att(el,a){
   var v=el.getAttribute(a);if(v==null)return;
   var m=el.__tpa||(el.__tpa={});var rec=m[a];
   if(en()){
    if(rec&&rec[1]===v)return;
    var t=core.tr(v);if(t==null||t===v){delete m[a];return}
    m[a]=[v,t];el.setAttribute(a,t);
   }else if(rec&&rec[1]===v){el.setAttribute(a,rec[0]);delete m[a]}
  }
  function walk(root){
   if(!root)return;
   if(root.nodeType===3){txt(root);return}
   if(root.nodeType!==1&&root.nodeType!==9&&root.nodeType!==11)return;
   if(root.nodeType===1){if(SKIP[root.tagName]&&root.tagName!=='INPUT')return;for(var a=0;a<ATTRS.length;a++)if(root.hasAttribute(ATTRS[a]))att(root,ATTRS[a])}
   var w=doc.createTreeWalker(root,5,null),n;
   while((n=w.nextNode())){
    if(n.nodeType===3)txt(n);
    else for(var i=0;i<ATTRS.length;i++)if(n.hasAttribute(ATTRS[i]))att(n,ATTRS[i]);
   }
  }
  function title(){
   var t=doc.title;if(!t)return;
   if(en()){if(doc.__tpt===t)return;var r=core.tr(t);if(r&&r!==t){doc.__tpo=t;doc.__tpt=r;doc.title=r}}
   else if(doc.__tpt&&doc.__tpt===t){doc.title=doc.__tpo;doc.__tpt=null}
  }
  function all(){
   try{doc.documentElement.lang=core.lang}catch(e){}
   walk(doc.documentElement);title();
  }
  var pend=[],sched=false;
  function flush(){sched=false;var list=pend;pend=[];if(!en())return;
   window.__tp20n=(window.__tp20n||0)+list.length;
   for(var i=0;i<list.length;i++){var m=list[i];
    if(m.type==='characterData')txt(m.target);
    else if(m.type==='attributes')att(m.target,m.attributeName);
    else for(var j=0;j<m.addedNodes.length;j++)walk(m.addedNodes[j]);
   }
  }
  var obs=new MutationObserver(function(list){
   if(!en())return;
   for(var i=0;i<list.length;i++)pend.push(list[i]);
   if(!sched){sched=true;(window.requestAnimationFrame||setTimeout)(flush)}
  });
  function observe(){obs.observe(doc.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTRS})}
  all();observe();
  TOP.addEventListener('tp-lang-change',function(){obs.disconnect();all();observe();locale()});
  locale();
 }

 /* Date e numeri: in inglese le chiamate con 'it-IT' passano a 'en-GB'. */
 var patched=false,orig={};
 function locale(){
  var c=TOP.__TPI18N;if(!c)return;
  if(c.lang==='en'&&!patched){
   patched=true;
   var map=function(l){return (l==='it-IT'||l==='it')?'en-GB':l};
   ['toLocaleString','toLocaleDateString','toLocaleTimeString'].forEach(function(f){
    orig['D'+f]=Date.prototype[f];
    Date.prototype[f]=function(l,o){return orig['D'+f].call(this,TOP.__TPI18N&&TOP.__TPI18N.lang==='en'?map(l):l,o)};
   });
   orig.N=Number.prototype.toLocaleString;
   Number.prototype.toLocaleString=function(l,o){return orig.N.call(this,TOP.__TPI18N&&TOP.__TPI18N.lang==='en'?map(l):l,o)};
  }
 }

 /* Selettore della lingua nello splash */
 function splashSwitch(core){
  var host=document.querySelector('.role-content');
  if(!host||host.querySelector('.tp-lang'))return;
  var box=document.createElement('div');box.className='tp-lang';box.setAttribute('data-no-i18n','');
  box.innerHTML='<span class="tp-lang-label" id="tp-lang-label">Lingua · Language</span><div class="tp-lang-seg" role="radiogroup" aria-labelledby="tp-lang-label">'+
   '<button type="button" role="radio" data-lang="it" lang="it">ITA</button><button type="button" role="radio" data-lang="en" lang="en">ENG</button></div>';
  host.insertBefore(box,host.firstChild);
  function paint(){[].forEach.call(box.querySelectorAll('button'),function(b){var on=b.dataset.lang===core.lang;b.setAttribute('aria-checked',on?'true':'false');b.tabIndex=on?0:-1})}
  box.addEventListener('click',function(e){var b=e.target.closest('button[data-lang]');if(b){core.set(b.dataset.lang);paint()}});
  box.addEventListener('keydown',function(e){if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;e.preventDefault();var l=core.lang==='it'?'en':'it';core.set(l);paint();box.querySelector('[data-lang="'+l+'"]').focus()});
  TOP.addEventListener('tp-lang-change',paint);paint();
 }

 var tries=0;
 function start(){
  if(window===TOP&&!TOP.__TPI18N){var c=makeCore();if(c)TOP.__TPI18N=c}
  var core=TOP.__TPI18N;
  if(!core){if(++tries<100)setTimeout(start,100);return}
  if(!document.documentElement)return;
  run(core);
  if(window===TOP){var sk=null;try{sk=sessionStorage.getItem('tp.skip-intro');sessionStorage.removeItem('tp.skip-intro')}catch(e){}
   if(sk){var t=0;(function go(){var a=document.getElementById('arcani-intro-skip'),b=document.getElementById('arcani-385-enter');
    if(a&&a.offsetParent)a.click();if(b&&b.offsetParent){b.click();return}if(++t<60)setTimeout(go,100)})()}}
  var n=0;(function sw(){splashSwitch(core);if(!document.querySelector('.tp-lang')&&document.querySelector('[data-start-role]')&&++n<20)setTimeout(sw,150)})();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

/* 3.22-tp20b — Contenuti del Laboratorio e di Connect in inglese: le stringhe dello script delle
   edizioni vengono sostituite con la traduzione (mappa #tp20-content) prima di costruire la pagina. */
(function(){
 'use strict';
 if(window!==window.top||window.__TP20ED)return;
 var MAP=null,cache={};
 function map(){
  if(MAP)return MAP;
  var el=document.getElementById('tp20-content');MAP=new Map();
  if(el){try{var o=JSON.parse(el.textContent);for(var k in o)MAP.set(k,o[k])}catch(e){}}
  return MAP;
 }
 /* Stesso scanner usato per estrarre le stringhe (tools: i18n/lit.py). */
 function rewrite(js,M){
  var out=[],last=0,i=0,n=js.length,c,q,j,d,k;
  while(i<n){
   c=js.charCodeAt(i);
   if(c===39||c===34||c===96){
    q=js[i];j=i+1;
    while(j<n){d=js[j];if(d==='\\'){j+=2;continue}if(d===q)break;if(q!=='`'&&d==='\n')break;j++}
    var t=js.slice(i+1,j),r=M.get(q+t);
    if(r!=null){out.push(js.slice(last,i+1),r);last=j}
    i=j+1;continue;
   }
   if(c===47&&js.charCodeAt(i+1)===47){k=js.indexOf('\n',i);i=k<0?n:k;continue}
   if(c===47&&js.charCodeAt(i+1)===42){k=js.indexOf('*/',i+2);i=k<0?n:k+2;continue}
   i++;
  }
  out.push(js.slice(last));return out.join('');
 }
 window.__TP20ED=function(name,obj){
  var c=window.__TPI18N;if(!obj||!c||c.lang!=='en')return obj;
  if(cache[name])return cache[name];
  var M=map();if(!M.size)return obj;
  var r={};for(var k in obj){var v=obj[k];r[k]=(typeof v==='string'&&(k==='script'||k==='head'||k==='body'))?rewrite(v,M):v}
  return cache[name]=r;
 };
})();
/* TAROCCHI PROIETTIVI · tp22 — transizioni e gesto di swipe nella barra in basso.
   Un solo modulo per il documento principale e per ogni iframe (Corso, Laboratorio, Connect, selettore).
   Principi: solo transform/opacity, ease-out forte, entrata 220-260 ms, uscita più rapida (160 ms),
   nessuna animazione sulle azioni da tastiera, movimento ridotto rispettato. */
(function(){'use strict';
 if(window.__TP22)return;window.__TP22=true;
 var EASE='cubic-bezier(.23,1,.32,1)';
 var mqReduce=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
 function reduced(){return !!mqReduce.matches}

 /* ---------- stile ---------- */
 var CSS=''
 +':root{--tp22-ease:'+EASE+'}'
 +'@keyframes tp22-pop{from{opacity:0;translate:0 8px;scale:.97}}'
 +'@keyframes tp22-pop-out{to{opacity:0;translate:0 6px;scale:.98}}'
 +'@keyframes tp22-sheet{from{opacity:.4;translate:0 28px}}'
 +'@keyframes tp22-fade{from{opacity:0}}'
 +'@keyframes tp22-fade-out{to{opacity:0}}'
 +'@media (prefers-reduced-motion: no-preference){'
 +' dialog[open]{animation:tp22-pop 240ms var(--tp22-ease)}'
 +' dialog[open]::backdrop{animation:tp22-fade 240ms var(--tp22-ease)}'
 +' dialog.tp22-closing{animation:tp22-pop-out 160ms var(--tp22-ease) forwards!important;pointer-events:none}'
 +' dialog.tp22-closing::backdrop{animation:tp22-fade-out 160ms var(--tp22-ease) forwards!important}'
 +' :is(.topnav,.top-actions,nav,[role=toolbar],[role=tablist],dialog,.tp22-bar) button:not(:disabled):active{scale:.97;transition:scale 120ms var(--tp22-ease)}'
 +'}'
 +'@media (prefers-reduced-motion: reduce){'
 +' dialog[open]{animation:tp22-fade 160ms ease}'
 +' dialog.tp22-closing{animation:tp22-fade-out 120ms ease forwards!important}'
 +'}';
 function addStyle(){if(document.getElementById('tp22-style')||!document.head)return;var s=document.createElement('style');s.id='tp22-style';s.textContent=CSS;document.head.appendChild(s)}

 /* ---------- finestre native <dialog>: uscita animata ---------- */
 var DP=window.HTMLDialogElement&&HTMLDialogElement.prototype;
 if(DP&&!DP.__tp22){
  DP.__tp22=true;
  var nClose=DP.close,nShow=DP.show,nModal=DP.showModal,od=Object.getOwnPropertyDescriptor(DP,'open');
  var OUT=function(){return reduced()?120:160};
  function finish(d){if(!d.__tp22c)return;clearTimeout(d.__tp22c.t);var rv=d.__tp22c.rv;d.__tp22c=null;d.classList.remove('tp22-closing');nClose.call(d,rv)}
  DP.close=function(rv){
   if(!od.get.call(this)||this.__tp22c)return nClose.apply(this,arguments);
   if(!this.isConnected||getComputedStyle(this).display==='none')return nClose.apply(this,arguments);
   var d=this;d.__tp22c={rv:arguments.length?rv:undefined,t:setTimeout(function(){finish(d)},OUT()+40)};
   d.classList.add('tp22-closing');
  };
  DP.show=function(){finish(this);return nShow.apply(this,arguments)};
  DP.showModal=function(){finish(this);return nModal.apply(this,arguments)};
  /* durante l'uscita il codice dell'app vede la finestra già chiusa */
  if(od&&od.get)Object.defineProperty(DP,'open',{configurable:true,enumerable:od.enumerable,
   get:function(){return this.__tp22c?false:od.get.call(this)},
   set:function(v){if(!v&&this.__tp22c){finish(this);return}if(v)finish(this);od.set.call(this,v)}});
 }

 /* ---------- intenzione di navigazione ---------- */
 var navAt=0,navDir=0;
 var NAVSEL='a[href^="#"],[data-nav],[data-view],[data-tab],[data-page],[data-section],[role=tab],[aria-controls],.topnav button,nav button,.tp22-bar button,[data-action*="nav"],[data-action*="view"],[data-action*="open"],[data-action*="go"]';
 function markNav(dir){navAt=performance.now();navDir=dir||0}
 document.addEventListener('click',function(e){
  if(e.detail===0)return; /* tastiera: niente animazione */
  var t=e.target&&e.target.closest&&e.target.closest(NAVSEL);if(t)markNav(navDir&&performance.now()-navAt<60?navDir:0);
 },true);
 window.addEventListener('hashchange',function(){if(performance.now()-navAt>600)markNav(0)});
 function navActive(){return performance.now()-navAt<650}

 /* ---------- comparsa di pagine e pannelli ---------- */
 function isOverlay(el,cs){
  return el.getAttribute('role')==='dialog'||el.getAttribute('aria-modal')==='true'||cs.position==='fixed'||/(^|[\s_-])(overlay|sheet|drawer|popover|menu-panel|panel|modal)([\s_-]|$)/i.test(el.className||'');
 }
 var SKIP='.table-page,.free-table,canvas,svg,video,[data-lab360-viewport],#pdf-stage,.tool-board,.native-orbit,#native-orbit';
 function animateIn(el,kind){
  if(!el||el.__tp22a&&performance.now()-el.__tp22a<300)return;el.__tp22a=performance.now();
  if(reduced()){try{el.animate([{opacity:0},{opacity:1}],{duration:160,easing:'ease'})}catch(_){}return}
  var kf;
  if(kind==='page'){var dx=navDir*22;kf=[{opacity:0,translate:dx+'px '+(dx?0:10)+'px'},{opacity:1,translate:'0 0'}]}
  else kf=[{opacity:0,translate:'0 8px',scale:.97},{opacity:1,translate:'0 0',scale:1}];
  try{el.animate(kf,{duration:kind==='page'?260:220,easing:EASE})}catch(_){}
 }
 function consider(el,fromHidden){
  if(!el||el.nodeType!==1||!el.isConnected)return;
  if(el.matches&&(el.matches('dialog')||el.closest(SKIP)))return;
  if(el.closest&&el.closest('dialog:not([open])'))return;
  var cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden')return;
  var r=el.getBoundingClientRect();if(r.width<40||r.height<24)return;
  if(isOverlay(el,cs)){if(fromHidden)animateIn(el,'pop');return}
  if(!navActive())return;
  var vh=window.innerHeight||800,vw=window.innerWidth||800;
  if(r.height>vh*.35&&r.width>vw*.45)animateIn(el,'page');
 }
 var pending=[];var sched=false;
 function flush(){sched=false;var list=pending;pending=[];
  /* solo i contenitori più esterni: niente animazioni annidate */
  list=list.filter(function(x){for(var i=0;i<list.length;i++){var y=list[i][0];if(y!==x[0]&&y.contains&&y.contains(x[0]))return false}return true});
  if(list.length>3)list=list.slice(0,3);
  list.forEach(function(x){consider(x[0],x[1])});
 }
 function queue(el,fromHidden){pending.push([el,fromHidden]);if(!sched){sched=true;(window.queueMicrotask||setTimeout)(flush)}}
 var cached=new WeakMap();
 function exitOverlay(el,old){
  /* uscita: l'elemento resta logicamente nascosto, ma si dissolve per 160 ms */
  if(reduced()||!old||old==='none')return;
  var r=el.getBoundingClientRect&&cached.get(el);if(!r)return;
  el.style.setProperty('display',old,'important');
  var a;try{a=el.animate([{opacity:1,translate:'0 0',scale:1},{opacity:0,translate:'0 6px',scale:.98}],{duration:160,easing:EASE})}catch(_){el.style.removeProperty('display');return}
  var done=function(){if(el.hidden||el.getAttribute('aria-hidden')==='true')el.style.removeProperty('display')};
  a.onfinish=done;a.oncancel=done;setTimeout(done,240);
 }
 function remember(el){try{var cs=getComputedStyle(el);if(cs.display!=='none'&&isOverlay(el,cs))cached.set(el,cs.display)}catch(_){}}
 function observe(){
  new MutationObserver(function(ms){
   for(var i=0;i<ms.length;i++){var m=ms[i],t=m.target;
    if(m.type==='attributes'){
     if(t.nodeType!==1)continue;
     if(m.attributeName==='hidden'){
      if(m.oldValue!==null&&!t.hidden){queue(t,true);setTimeout(function(x){return function(){remember(x)}}(t),0)}
      else if(m.oldValue===null&&t.hidden&&cached.has(t))exitOverlay(t,cached.get(t));
     }else if(m.attributeName==='class'){
      var o=' '+(m.oldValue||'')+' ',n=' '+(t.className&&t.className.baseVal===undefined?t.className:'')+' ';
      if(/ (active|is-active|open|is-open|show|visible|current) /.test(n)&&!/ (active|is-active|open|is-open|show|visible|current) /.test(o))queue(t,true);
     }
    }else if(m.type==='childList'&&navActive()){
     for(var j=0;j<m.addedNodes.length;j++)if(m.addedNodes[j].nodeType===1)queue(m.addedNodes[j],false);
    }
   }
  }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeOldValue:true,attributeFilter:['hidden','class']});
 }

 /* ---------- swipe nella parte bassa dello schermo ---------- */
 var BLOCK='input,textarea,select,[contenteditable=""],[contenteditable=true],canvas,svg,video,iframe,[draggable=true],[data-lab360-viewport],#pdf-stage,#pdf-dialog,.table-page,.free-table,.tool-board,.native-orbit,#native-orbit,[role=slider],input[type=range],.tp22-noswipe';
 function bottomBar(){
  var vh=window.innerHeight,vw=window.innerWidth,best=null;
  var cands=document.querySelectorAll('nav,[role=tablist],[role=navigation],.topnav,[class*=bottom],[class*=tabbar],[class*=tab-bar],[class*=mobile-nav],footer');
  for(var i=0;i<cands.length;i++){var el=cands[i];var r=el.getBoundingClientRect();
   if(r.width<vw*.6||r.height<30||r.height>140)continue;
   if(Math.abs(r.bottom-vh)>14)continue;
   var bs=buttons(el);if(bs.length<3)continue;
   if(!best||r.top>best.r.top)best={el:el,r:r,bs:bs};
  }
  return best;
 }
 function visible(b){var r=b.getBoundingClientRect();if(r.width<8||r.height<8)return false;var cs=getComputedStyle(b);return cs.visibility!=='hidden'&&cs.display!=='none'&&parseFloat(cs.opacity)>0.05}
 function isExit(b){return false}
 function buttons(el){var all=el.querySelectorAll('button,a[href],[role=tab]');var out=[];
  for(var i=0;i<all.length;i++){var b=all[i];if(b.disabled||b.getAttribute('aria-disabled')==='true')continue;if(!visible(b)||isExit(b))continue;
   if(b.parentElement&&b.parentElement.closest('button'))continue;out.push(b)}
  out.sort(function(a,b){return a.getBoundingClientRect().left-b.getBoundingClientRect().left});return out}
 function current(bs){for(var i=0;i<bs.length;i++){var b=bs[i];if(b.getAttribute('aria-current')==='page'||b.getAttribute('aria-selected')==='true'||b.classList.contains('active')||b.classList.contains('is-active')||b.getAttribute('aria-pressed')==='true')return i}return -1}
 function anyOverlayOpen(){
  if(document.querySelector('dialog[open]'))return true;
  var c=document.querySelectorAll('[role=dialog],[aria-modal=true],.tp22-overlay');
  for(var i=0;i<c.length;i++){if(!c[i].hidden&&c[i].getAttribute('aria-hidden')!=='true'&&visible(c[i])){var r=c[i].getBoundingClientRect();if(r.width>window.innerWidth*.5&&r.height>window.innerHeight*.3)return true}}
  return !!(document.fullscreenElement||document.webkitFullscreenElement);
 }
 function ownsGesture(t){
  for(var el=t;el&&el.nodeType===1&&el!==document.body;el=el.parentElement){
   if(el.matches(BLOCK))return true;
   var cs=getComputedStyle(el);
   if(cs.touchAction==='none'||cs.touchAction==='pan-y'||cs.touchAction==='pinch-zoom')return true;
   if((cs.overflowX==='auto'||cs.overflowX==='scroll')&&el.scrollWidth>el.clientWidth+4)return true;
  }
  return false;
 }
 var sw=null,swCtx=null;
 document.addEventListener('touchstart',function(e){
  sw=null;if(e.touches.length!==1)return;
  var p=e.touches[0],vh=window.innerHeight,vw=window.innerWidth;
  if(p.clientX<22||p.clientX>vw-22)return;          /* bordi: gesti di sistema */
  var bar=bottomBar()||(swCtx&&swCtx.bar&&swCtx.bar.el.isConnected?{el:swCtx.bar.el,r:swCtx.bar.el.getBoundingClientRect()}:null);if(!bar)return;
  var band=Math.max(bar.r.top-64,vh*.78);
  if(p.clientY<band)return;
  var viaDlg=null;
  if(anyOverlayOpen()){
   /* finestra aperta dallo swipe stesso (Info, Esci…): lo swipe in basso la chiude e prosegue */
   if(!(swCtx&&swCtx.dlg&&swCtx.dlg.isConnected&&swCtx.dlg.hasAttribute('open')&&document.querySelectorAll('dialog[open]').length===1))return;
   if(p.clientY<vh*.78)return;
   viaDlg=swCtx;
  }else if(ownsGesture(e.target))return;
  sw={x:p.clientX,y:p.clientY,t:performance.now(),bar:bar,lock:0,via:viaDlg};
 },{passive:true,capture:true});
 document.addEventListener('touchmove',function(e){
  if(!sw)return;if(e.touches.length!==1||e.defaultPrevented){sw=null;return}
  var p=e.touches[0],dx=p.clientX-sw.x,dy=p.clientY-sw.y;
  if(!sw.lock&&(Math.abs(dx)>10||Math.abs(dy)>10))sw.lock=Math.abs(dx)>Math.abs(dy)*1.4?1:-1;
  if(sw.lock<0){sw=null;return}
  if(sw.lock===1&&e.cancelable)e.preventDefault(); /* il gesto è nostro: niente scorrimento né "indietro" del browser */
 },{passive:false,capture:true});
 document.addEventListener('touchend',function(e){
  if(!sw||sw.lock!==1)return;var s=sw;sw=null;
  var p=e.changedTouches[0],dx=p.clientX-s.x,dy=p.clientY-s.y,dt=Math.max(1,performance.now()-s.t);
  if(Math.abs(dy)>Math.abs(dx)*.7)return;
  if(!(Math.abs(dx)>=64||Math.abs(dx)/dt>0.35&&Math.abs(dx)>28))return;
  var bs=buttons(s.bar.el);if(bs.length<2)return;
  var i=current(bs),dir=dx<0?1:-1;
  if(s.via&&s.via.btn){var k=bs.indexOf(s.via.btn);if(k>=0)i=k}
  var j=i<0?(dir>0?0:bs.length-1):i+dir;
  if(j<0||j>=bs.length){nudge(s.bar.el,dir);return}
  if(s.via&&s.via.dlg&&s.via.dlg.hasAttribute('open')){try{s.via.dlg.close()}catch(_){}}
  markNav(dir);navDir=dir;swCtx=null;
  var target=bs[j],bar=s.bar;
  setTimeout(function(){
   try{target.click()}catch(_){}
   hint(target);
   setTimeout(function(){var d=document.querySelectorAll('dialog[open]');swCtx={bar:bar,btn:target,dlg:d.length===1?d[0]:null}},260);
  },s.via?180:0);
 },{passive:true,capture:true});
 document.addEventListener('touchcancel',function(){sw=null},{passive:true,capture:true});
 function hint(b){if(reduced())return;try{b.animate([{scale:.94},{scale:1}],{duration:220,easing:EASE})}catch(_){}}
 function nudge(el,dir){if(reduced())return;try{el.animate([{translate:'0 0'},{translate:(-dir*8)+'px 0'},{translate:'0 0'}],{duration:240,easing:'cubic-bezier(.77,0,.175,1)'})}catch(_){}}
 window.__TP22_SWIPE_TEST=function(dir){var bar=bottomBar();if(!bar)return 'no-bar';var bs=buttons(bar.el),i=current(bs);return {n:bs.length,cur:i,labels:bs.map(function(b){return (b.textContent||'').trim().slice(0,16)})}};

 function start(){addStyle();if(document.body)observe()}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
/* 1.3.26 — Corso: pulsante «Schermo intero» nella barra in alto, accanto a «Tavolo». */
(function(){'use strict';
 if(window.__TP23FS)return;window.__TP23FS=true;
 var de=document.documentElement;
 var can=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled||de.requestFullscreen||de.webkitRequestFullscreen);
 if(!can)return;
 var ON='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4"/></svg>';
 var OFF='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4v4a1 1 0 0 1-1 1H4M20 9h-4a1 1 0 0 1-1-1V4M15 20v-4a1 1 0 0 1 1-1h4M4 15h4a1 1 0 0 1 1 1v4"/></svg>';
 function isFs(){return !!(document.fullscreenElement||document.webkitFullscreenElement)}
 function label(){return isFs()?'Esci dallo schermo intero':'Schermo intero'}
 function paint(b){b.innerHTML=isFs()?OFF:ON;b.setAttribute('aria-label',label());b.title=label();b.setAttribute('aria-pressed',isFs()?'true':'false')}
 function toggle(){
  try{
   if(isFs()){(document.exitFullscreen||document.webkitExitFullscreen).call(document)}
   else{var r=(de.requestFullscreen||de.webkitRequestFullscreen).call(de,{navigationUI:'hide'});if(r&&r.catch)r.catch(function(){})}
  }catch(_){}
 }
 function ensure(){
  var actions=document.querySelector('.topbar .top-actions.course17-actions');if(!actions)return;
  var b=document.getElementById('tp23-fullscreen');
  if(!b){b=document.createElement('button');b.type='button';b.id='tp23-fullscreen';b.className='icon-btn tp23-fs';b.addEventListener('click',toggle);paint(b)}
  var t=document.getElementById('course263-table-toggle');
  if(t&&t.parentElement===actions){if(t.previousElementSibling!==b)actions.insertBefore(b,t)}
  else if(b.parentElement!==actions)actions.insertBefore(b,actions.firstChild);
 }
 document.addEventListener('fullscreenchange',function(){var b=document.getElementById('tp23-fullscreen');if(b)paint(b)});
 document.addEventListener('webkitfullscreenchange',function(){var b=document.getElementById('tp23-fullscreen');if(b)paint(b)});
 var q=false;function later(){if(q)return;q=true;setTimeout(function(){q=false;ensure()},60)}
 function start(){if(!document.body)return;ensure();new MutationObserver(later).observe(document.body,{childList:true,subtree:true})}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
/* 1.3.26 — Lettore eBook dei manuali, affiancato al lettore PDF della Biblioteca.
   Stessa numerazione «Pagina PDF» del lettore originale: ogni rimando dell'app apre la pagina giusta in entrambi i formati.
   Telefono: si apre in eBook. Tablet e computer: in PDF. Il commutatore in alto passa da uno all'altro. */
(function(){'use strict';
 if(window.__TP24)return;
 var dlg=document.getElementById('pdf-dialog');if(!dlg)return;
 var DATA=null;
 function data(){if(DATA)return DATA;var s=document.getElementById('tp24-ebook-data');if(!s)return null;try{DATA=JSON.parse(s.textContent)}catch(_){DATA=null}return DATA}
 var CR=function(){return window.__TPCR};
 var $=function(id){return document.getElementById(id)};
 var PREF_KEY='tp24.ebook.v1';
 var PAPERS=[['bianco','Bianco'],['crema','Crema'],['seppia','Seppia'],['salvia','Salvia'],['notte','Notte']];
 var pref={paper:'crema',size:18,family:'serif'};
 try{var sp=JSON.parse(localStorage.getItem(PREF_KEY)||'null');if(sp&&typeof sp==='object'){if(PAPERS.some(function(p){return p[0]===sp.paper}))pref.paper=sp.paper;if(sp.size>=14&&sp.size<=28)pref.size=sp.size;if(sp.family==='sans'||sp.family==='serif')pref.family=sp.family}}catch(_){}
 function savePref(){try{localStorage.setItem(PREF_KEY,JSON.stringify(pref))}catch(_){}}
 var mode='pdf',switching=false,renderedBook=null,curPage=1,ignoreScrollUntil=0;
 function phone(){var mq=function(q){return window.matchMedia&&window.matchMedia(q).matches};return mq('(max-width: 700px)')||(mq('(pointer: coarse)')&&Math.min(screen.width,screen.height)<600)}
 function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

 /* ---------- interfaccia ---------- */
 var ui=null;
 function buildUI(){
  if(ui)return ui;
  var head=dlg.querySelector('.dialog-head'),close=$('pdf-close'),tb=dlg.querySelector('.viewer-toolbar'),body=dlg.querySelector('.viewer-body'),stage=$('pdf-stage');
  var sw=document.createElement('div');sw.className='tp24-switch';sw.setAttribute('role','group');sw.setAttribute('aria-label','Formato di lettura');
  sw.innerHTML='<span class="tp24-thumb" aria-hidden="true"></span><button type="button" data-tp24-mode="pdf" aria-pressed="true">PDF</button><button type="button" data-tp24-mode="ebook" aria-pressed="false">eBook</button>';
  head.insertBefore(sw,close);
  var tools=document.createElement('div');tools.className='tp24-tools';tools.hidden=true;
  tools.innerHTML='<button type="button" data-tp24-size="-1" aria-label="Testo più piccolo" title="Testo più piccolo">A<small>−</small></button>'
   +'<button type="button" data-tp24-size="1" aria-label="Testo più grande" title="Testo più grande">A<small>+</small></button>'
   +'<button type="button" data-tp24-family aria-label="Carattere" title="Carattere">Aa</button>'
   +'<span class="tp24-papers" role="radiogroup" aria-label="Carta">'+PAPERS.map(function(p){return '<button type="button" role="radio" class="tp24-paper" data-tp24-paper="'+p[0]+'" aria-label="'+p[1]+'" title="'+p[1]+'"></button>'}).join('')+'</span>';
  var toc=document.createElement('select');toc.id='tp24-toc';toc.className='tp24-toc-select';toc.setAttribute('aria-label','Indice del manuale');toc.hidden=true;
  toc.addEventListener('change',function(){var v=Number(toc.value);if(v>0){var cr=CR();cr.page=v;cr.paint()}});
  var nx=$('pdf-next');if(nx&&nx.parentElement===tb)tb.insertBefore(toc,nx.nextSibling);else tb.appendChild(toc);
  tb.appendChild(tools);
  var box=document.createElement('div');box.className='tp24-ebook';box.id='tp24-ebook';box.hidden=true;box.tabIndex=-1;
  box.innerHTML='<article class="tp24-book" lang="it" data-no-i18n></article>';
  body.insertBefore(box,stage);
  sw.addEventListener('click',function(e){var b=e.target.closest('[data-tp24-mode]');if(b)setMode(b.getAttribute('data-tp24-mode'),true)});
  tools.addEventListener('click',function(e){
   var b=e.target.closest('button');if(!b)return;
   if(b.hasAttribute('data-tp24-size')){pref.size=Math.max(14,Math.min(28,pref.size+2*Number(b.getAttribute('data-tp24-size'))));applyPref(true)}
   else if(b.hasAttribute('data-tp24-family')){pref.family=pref.family==='serif'?'sans':'serif';applyPref(true)}
   else if(b.hasAttribute('data-tp24-paper')){pref.paper=b.getAttribute('data-tp24-paper');applyPref(false)}
   savePref();
  });
  box.addEventListener('click',function(e){var a=e.target.closest('[data-tp24-go]');if(!a)return;e.preventDefault();var r=Number(a.getAttribute('data-tp24-go'));if(r>0){CR().page=r;CR().paint()}});
  var raf=0;box.addEventListener('scroll',function(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;track()})},{passive:true});
  ui={sw:sw,tools:tools,box:box,book:box.firstChild,stage:stage};
  applyPref(false);
  return ui;
 }
 function applyPref(relayout){
  if(!ui)return;var keep=curPage;
  ui.box.setAttribute('data-paper',pref.paper);ui.box.setAttribute('data-family',pref.family);ui.box.style.setProperty('--tp24-size',pref.size+'px');
  ui.tools.querySelectorAll('[data-tp24-paper]').forEach(function(b){b.setAttribute('aria-checked',b.getAttribute('data-tp24-paper')===pref.paper?'true':'false')});
  if(relayout&&mode==='ebook'){requestAnimationFrame(function(){goto(keep,true)})}
 }
 function setMode(m,user){
  var cr=CR();if(!cr)return;
  if(m==='ebook'&&!data())return;
  buildUI();
  if(m===mode&&user)return;
  mode=m;
  dlg.setAttribute('data-tp24',m);
  ui.sw.querySelectorAll('[data-tp24-mode]').forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-tp24-mode')===m?'true':'false')});
  ui.box.hidden=m!=='ebook';ui.tools.hidden=m!=='ebook';ui.stage.hidden=m==='ebook';
  if(!user)return;
  if(m==='ebook'){cr.paint()}
  else{
   if(cr.pdf)cr.paint();
   else{switching=true;cr.open(cr.book,cr.page);switching=false}
  }
 }

 /* ---------- composizione del libro: finestra di pagine, posizionamento esatto ---------- */
 var win={a:0,b:-1},busy=false;
 function pageHTML(book,i){
  var B=data()[book],lab=(B.labels||[])[i]||'',r=i+1,blocks=B.pages[i],out=[];
  out.push('<section class="tp24-page" id="tp24-p-'+r+'" data-p="'+r+'"><div class="tp24-mark"><span>Pagina PDF '+r+(lab&&lab!==String(r)?' · pag. '+esc(lab):'')+'</span></div>');
  if(!blocks.length)out.push('<p class="tp24-empty">Pagina senza testo</p>');
  for(var j=0;j<blocks.length;j++){var b=blocks[j];
   if(b[0]==='h')out.push('<h'+(b[1]===2?3:4)+' class="tp24-h">'+b[2]+'</h'+(b[1]===2?3:4)+'>');
   else if(b[0]==='p')out.push('<p'+(b[2]?' class="'+b[2].split(' ').map(function(c){return 'tp24-'+c}).join(' ')+'"':'')+'>'+b[1]+'</p>');
   else if(b[0]==='toc')out.push(b[2]?'<a href="#" class="tp24-toc l'+b[3]+'" data-tp24-go="'+b[2]+'"><span>'+b[1]+'</span><b>'+b[2]+'</b></a>':'<div class="tp24-toc l'+b[3]+'"><span>'+b[1]+'</span></div>');
   else if(b[0]==='img')out.push('<figure class="tp24-fig"><img src="'+b[1]+'" width="'+b[2]+'" height="'+b[3]+'" alt="" decoding="async"></figure>');
  }
  out.push('</section>');return out.join('');
 }
 function frag(book,a,b){var t=document.createElement('template'),h='';for(var i=a;i<=b;i++)h+=pageHTML(book,i);t.innerHTML=h;return t.content}
 function renderBook(book){var D=data();if(!D||!D[book])return false;if(renderedBook!==book){renderedBook=book;win={a:0,b:-1};ui.book.innerHTML='';buildToc(book)}return true}
 function total(){return data()[renderedBook].pages.length}
 function openWindow(r){ /* ricostruisce la finestra attorno alla pagina r (indice 1..n) */
  var n=total(),i=r-1,a=Math.max(0,i-1),b=Math.min(n-1,i+4);
  ui.book.innerHTML='';ui.book.appendChild(frag(renderedBook,a,b));win={a:a,b:b};
 }
 function secTop(r){var s=document.getElementById('tp24-p-'+r);return s?s.offsetTop:null}
 function extend(){
  if(busy||mode!=='ebook'||!renderedBook||win.b<win.a)return;busy=true;
  try{
   var box=ui.box,n=total();
   if(box.scrollTop+box.clientHeight>box.scrollHeight-1600&&win.b<n-1){var nb=Math.min(n-1,win.b+4);ui.book.appendChild(frag(renderedBook,win.b+1,nb));win.b=nb}
   if(box.scrollTop<900&&win.a>0){var na=Math.max(0,win.a-3),h0=box.scrollHeight,st=box.scrollTop;ui.book.insertBefore(frag(renderedBook,na,win.a-1),ui.book.firstChild);win.a=na;box.scrollTop=st+(box.scrollHeight-h0)}
   /* la finestra resta leggera: si tolgono le pagine lontane */
   if(win.b-win.a>36){
    var cur=curPage-1;
    if(cur-win.a>win.b-cur){var h1=box.scrollHeight,st1=box.scrollTop;for(var k=0;k<4;k++){var f=ui.book.firstElementChild;if(f)f.remove()}win.a+=4;box.scrollTop=st1-(h1-box.scrollHeight)}
    else{for(var k2=0;k2<4;k2++){var l=ui.book.lastElementChild;if(l)l.remove()}win.b-=4}
   }
  }finally{busy=false}
 }
 function track(){
  if(mode!=='ebook'||!renderedBook)return;
  extend();
  if(performance.now()<ignoreScrollUntil)return;
  var y=ui.box.scrollTop+Math.min(120,ui.box.clientHeight*.25),s=ui.book.children,r=curPage;
  for(var i=0;i<s.length;i++){if(s[i].offsetTop<=y)r=Number(s[i].getAttribute('data-p'));else break}
  if(r!==curPage){curPage=r;var cr=CR();cr.page=r;show(r);syncToc(r)}
 }
 function show(r){var cr=CR(),n=cr.count(cr.book);var inp=$('pdf-page');if(inp&&document.activeElement!==inp)inp.value=String(r);var pg=$('pdf-pages');if(pg)pg.textContent='/ '+n;
  var lab=((data()[cr.book]||{}).labels||[])[r-1];if(mode==='ebook')cr.status('eBook · Pagina PDF '+r+' di '+n+(lab&&lab!==String(r)?' · pagina stampata '+lab:''));}
 function goto(r,force){
  if(!force&&r===curPage&&r-1>=win.a&&r-1<=win.b)return;
  curPage=r;ignoreScrollUntil=performance.now()+350;
  if(!(r-1>=win.a+1&&r-1<=win.b-2))openWindow(r);
  var t=secTop(r);if(t!==null)ui.box.scrollTop=t;
  syncToc(r);
  /* le immagini decodificate dopo non spostano la pagina: si riallinea una volta */
  setTimeout(function(){if(curPage===r){var t2=secTop(r);if(t2!==null&&Math.abs(ui.box.scrollTop-t2)>2)ui.box.scrollTop=t2}},120);
 }

 /* ---------- indice a discesa (PDF ed eBook) ---------- */
 var tocList=[];
 function buildToc(book){
  var sel=$('tp24-toc');if(!sel)return;var D=data();if(!D||!D[book]){sel.hidden=true;return}
  var P=D[book].pages,h2=[],all=[];
  for(var i=0;i<P.length;i++)for(var j=0;j<P[i].length;j++){var b=P[i][j];if(b[0]!=='h')continue;var t=String(b[2]).replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();if(!t||i===0)continue;all.push({p:i+1,l:b[1],t:t});if(b[1]===2)h2.push({p:i+1,l:2,t:t})}
  var use=h2.length>=40?h2:all;tocList=[];var last='';
  for(var k=0;k<use.length;k++){var e=use[k];if(e.t===last)continue;last=e.t;tocList.push(e)}
  sel.innerHTML='<option value="">Indice</option>'+tocList.map(function(e){var t=e.t.length>64?e.t.slice(0,62)+'…':e.t;return '<option value="'+e.p+'">'+(e.l===2?'':' ')+esc(t)+' · p. '+e.p+'</option>'}).join('');
  sel.hidden=false;
 }
 function syncToc(r){var sel=$('tp24-toc');if(!sel||!tocList.length)return;var v='';for(var i=0;i<tocList.length;i++){if(tocList[i].p<=r)v=String(tocList[i].p);else break}
  for(var k=0;k<sel.options.length;k++){if(sel.options[k].value===v){sel.selectedIndex=k;return}}}

 /* ---------- agganci al lettore originale ---------- */
 window.__TP24={
  onOpen:function(book){ /* true = non caricare il PDF */
   buildUI();if(book!==renderedBook){renderedBook=null;ui.book.innerHTML='';win={a:0,b:-1};buildToc(book)}
   if(!switching){renderedBook=renderedBook===book?book:renderedBook;setMode(phone()&&data()&&data()[book]?'ebook':'pdf',false)}
   return mode==='ebook';
  },
  paint:function(){ /* true = gestito qui (modalità eBook) */
   if(mode!=='ebook'){var c0=CR();if(c0)syncToc(Number(c0.page)||1);return false}
   var cr=CR();if(!cr||!dlg.open)return true;
   if(!renderBook(cr.book)){setMode('pdf',true);return false}
   var n=cr.count(cr.book),r=Math.max(1,Math.min(n,Math.floor(Number(cr.page)||1)));cr.page=r;
   show(r);goto(r,r!==curPage||win.b<win.a);
   return true;
  },
  mode:function(){return mode}
 };
 dlg.addEventListener('close',function(){curPage=0});
})();
