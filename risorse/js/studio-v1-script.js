(()=>{'use strict';
const W=window.CorsoLaboratorio,host=document.getElementById('studio-root');
if(!W||!host)return;
const DATA=JSON.parse(document.getElementById('studio-data').textContent),MODS={},NAMES=DATA.cardNames;
const X=s=>String(s??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const clip=(v,l,h)=>Math.max(l,Math.min(h,v));
const freshStudy252=()=>({version:1,last:1,done:[],notes:{},interactions:{}});
let book=W.getWorkbook(),record=book.studioCourse||freshStudy252();
if(!Array.isArray(record.relatedTrail218))record.relatedTrail218=[];
// 2.31 — I dati di studio restano separati da consultazioni e verifiche.
function normalize231(){
 record.done=[...new Set((Array.isArray(record.done)?record.done:[]).map(Number).filter(n=>Number.isInteger(n)&&n>=1&&n<=80))].sort((a,b)=>a-b);
 if(!record.visited231||typeof record.visited231!=='object'||Array.isArray(record.visited231))record.visited231={};
 if(!record.unitQuizzes231||typeof record.unitQuizzes231!=='object'||Array.isArray(record.unitQuizzes231))record.unitQuizzes231={};
 for(const n of record.done)if(!record.visited231[n])record.visited231[n]='precedente';
 for(const [k,v] of Object.entries(record.visited231))if(!/^(?:[1-9]|[1-7]\d|80)$/.test(k)||typeof v!=='string')delete record.visited231[k];
}
normalize231();
const QUIZ231=JSON.parse(document.getElementById('course231-quiz-bank').textContent);
function quizUnit231(id){return DATA.lessons[id-1]?.unit||1}
const REVISED_QUIZZES294=new Set([4,5,12,13,16]);
function quizState231(unit){
 const saved=record.unitQuizzes231[unit]||{};
 const revised=REVISED_QUIZZES294.has(unit),current=saved.bankRevision284===1&&(!revised||saved.bankRevision294===1)&&(unit!==5||saved.bankRevision305===1)&&(unit!==6||saved.bankRevision307===1)&&(unit!==7||saved.bankRevision308===1);
 const historical=saved.historical294||(!current&&saved.bankRevision284===1&&saved.bankRevision294!==1&&revised
  ?{result:saved.lastResult252||saved.result||null,attempts:Number(saved.attempts)||0,answers:saved.answers||[]}:null);
 const questions=QUIZ231[unit];
 const answers=current&&Array.isArray(saved.answers)?questions.map((q,i)=>{
  const v=saved.answers[i];return Number.isInteger(v)&&v>=0&&v<q.a.length?v:null;
 }):[];
 const score=questions.reduce((n,q,i)=>n+Number(answers[i]===q.correct),0);
 const result=current&&saved.result&&questions.every((_,i)=>Number.isInteger(answers[i]))
  ?{...saved.result,score,passed:score>=4}:null;
 return {answers,result,attempts:current?Number(saved.attempts)||0:0,historical294:historical,
  lastResult252:current?saved.lastResult252||result:null};
}
function storeQuiz252(unit,entry){
 record.unitQuizzes231[unit]={...entry,bankRevision284:1,bankRevision294:1,bankRevision305:1,bankRevision307:1,bankRevision308:1};
 persist();refreshQuiz231(unit);
 document.dispatchEvent(new Event('course230-study-changed'));
}
function quizHtml231(unit){
 const questions=QUIZ231[unit]||[],state=quizState231(unit),isPassed=!!state.result?.passed,answered=questions.filter((_,i)=>Number.isInteger(state.answers[i])).length;
 return `<details class="s231-quiz" id="s231-unit-quiz"><summary><span>Verifica dell’unità ${unit} · 5 domande</span><small>${isPassed?'✓ Superata':answered?answered+' / 5 risposte':'Facoltativa · a fine unità'}</small></summary>
 <div class="s231-quiz-inner">${state.historical294?.result?`<p>Esito archiviato della 2.93: ${state.historical294.result.score} / 5. Le domande sono cambiate. Completa questa verifica per ottenere l’esito aggiornato.</p>`:state.historical294?.answers?.some(Number.isInteger)?'<p>La bozza della 2.93 è archiviata. Questa verifica contiene domande nuove.</p>':''}<p>Le cinque domande riguardano i capitoli di questa unità. Servono almeno quattro risposte corrette. Puoi ripetere la verifica, correggere le scelte e consultare le spiegazioni.</p>
 ${questions.map((q,i)=>`<fieldset class="s231-question"><legend>${i+1}. ${X(q.q)}</legend>${q.display.map(j=>`<label class="s231-option"><input type="radio" name="s231-q-${unit}-${i}" data-s231-quiz="${unit}" data-s231-question="${i}" value="${j}" ${state.answers[i]===j?'checked':''}><span>${X(q.a[j])}</span></label>`).join('')}${state.result?`<p class="s231-answer ${state.answers[i]===q.correct?'s231-good':'s231-bad'}"><strong>${state.answers[i]===q.correct?'Risposta coerente.':'Risposta da rivedere.'}</strong> ${X(q.why)}</p>`:''}</fieldset>`).join('')}
 <div class="s231-quiz-footer"><button class="s231-grade" type="button" data-x="s231-grade">Correggi le risposte</button><span class="s231-count">${answered} / 5</span></div>
 ${state.result?`<p class="s231-result" role="status"><strong>${state.result.score} / 5 · ${isPassed?'Verifica superata':'Da ripassare'}</strong> · Tentativi ${state.attempts}</p>`:'<p class="s231-result" role="status">Il questionario non determina diagnosi e non sostituisce l’esercitazione pratica.</p>'}
 </div></details>`
}
function refreshQuiz231(unit,keepOpen=true){
 const box=host.querySelector('#s231-unit-quiz');if(!box)return;
 const open=keepOpen&&box.open;
 const active=document.activeElement;
 const radio=box.contains(active)&&active.matches('input[data-s231-question]')?active:null;
 const grading=box.contains(active)&&active.matches('[data-x="s231-grade"]');
 box.outerHTML=quizHtml231(unit);
 const updated=host.querySelector('#s231-unit-quiz');if(!updated)return;
 updated.open=open;
 if(radio)updated.querySelector(`input[name="${radio.name}"][value="${radio.value}"]`)?.focus({preventScroll:true});
 if(grading)updated.querySelector('[data-x="s231-grade"]')?.focus({preventScroll:true});
}
function markVisit231(id){if(!record.visited231[id]){record.visited231[id]=new Date().toISOString();persist();}}

const U={lesson:clip(+record.last||1,1,80),query:'',menu:false,view:'lesson',selected:false};
const simple=W.getStudio?.()?.simpleCourse;
if(simple && typeof simple==='object'){
 let changed=false;
 for(const [id,note] of Object.entries(simple.notes||{}))if(/^(?:[1-9]|[1-7]\d|80)$/.test(id)&&String(note||'').trim()&&!String(record.notes?.[id]||'').trim()){
  (record.notes||={})[id]=String(note);changed=true;
 }
 for(const id of Object.keys(simple.read||{}))if(simple.read[id]&&+id>=1&&+id<=80&&!record.done.includes(+id)){
  record.done.push(+id);changed=true;
 }
 if(!record.last&&simple.lastLesson){record.last=clip(+simple.lastLesson,1,80);changed=true;}
 if(changed){normalize231();const all=W.getWorkbook();all.studioCourse=record;W.setWorkbook(all);}
}

function persist(){const all=W.getWorkbook();all.studioCourse=record;W.setWorkbook(all)}
function saveSection(id,payload){record.interactions[id]=Object.assign({},record.interactions[id],payload);persist()}
function progress(id=U.lesson){return record.interactions[id]||{}}
function cardImg(id){return W.cardImage(id)}
function quickCard(id,label=''){return `<img loading="lazy" src="${cardImg(id)}" alt="${X(NAMES[id])}" title="${X(label||NAMES[id])}">`}
function toCardList(ids){return `<div class="st-gallery">${ids.map(id=>`<button class="st-picture ${progress().selected===id?'is-selected':''}" data-x="pick-card" data-val="${id}" type="button">${quickCard(id)}<span>${X(NAMES[id])}</span></button>`).join('')}</div>`}
function activityHead(title,desc,type){return `<div class="st-lab-intro"><div><span>Esperienza didattica · Modulo dedicato</span><h3>${X(title)}</h3><p>${X(desc)}</p></div><span class="st-type">${X(type)}</span></div>`}
function noteBox(id,label,placeholder){return `<label class="st-draft-label" for="st-note">${X(label)}</label><textarea id="st-note" class="st-draft" data-studio-note placeholder="${X(placeholder)}">${X(record.notes[id]||'')}</textarea><div class="st-outcome"><span>Salvataggio nel Quaderno del corso e nell’archivio JSON</span><span class="st-saved" id="st-saved">Salvato ✓</span></div>`}
function moduleShell(id,body,tip=''){
 const d=DATA.lessons[id-1],mode=DATA.modeTypes[id];
 const refs=Object.keys(record.notes).map(Number).filter(n=>n<id&&record.notes[n]?.trim()).sort((a,b)=>b-a).slice(0,2);
 const memory=refs.length?`<details class="st-memory"><summary>Collega questa lezione alle tue osservazioni precedenti (${refs.length})</summary>${refs.map(n=>`<p><b>Lezione ${n} · ${X(DATA.lessons[n-1].title)}</b><br>${X(record.notes[n].slice(0,490))}${record.notes[n].length>490?'…':''}</p>`).join('')}</details>`:'';
 return `<section class="st-lab" aria-label="Laboratorio della lezione ${id}" id="st-atelier">${body}${tip?`<p class="st-feedback"><b>Attenzione metodologica.</b> ${X(tip)}</p>`:''}${memory}</section>`}
/* 2.86: returning from the embedded Lab must release its scroll lock before rendering a lesson.
   The Lab owns its own storage/closing procedure; never simply hide its panel. */
function restoreLessonScroll(){
 const lab=document.getElementById('course17-lab');
 if(lab && !lab.hidden)document.getElementById('course17-lab-close')?.click();
 if(!lab || lab.hidden){
  document.body.classList.remove('course18-lab-mode');
  if(document.body.style.overflow==='hidden')document.body.style.overflow='';
 }
}
function setCurrent(id){if(!DATA.lessons[id-1])return;restoreLessonScroll();clearTimeout(saveTimer);U.view='lesson';U.menu=false;U.lesson=id;U.selected=true;record.last=id;markVisit231(id);persist();render();document.dispatchEvent(new Event('course230-study-changed'));window.scrollTo({top:0,behavior:'instant'});}
function complete(){const id=U.lesson;if(record.done.includes(id))record.done=record.done.filter(x=>x!==id);else record.done.push(id);persist();render();document.dispatchEvent(new Event('course230-study-changed'));}
function moduleTimeline(id,title,items,desc){const order=progress(id).order||items.map((_,i)=>i);return moduleShell(id,activityHead(title,desc,'Cronologia / sequenza')+`<p class="st-question">Riorganizza i passaggi. Non confondere i fatti documentati con le interpretazioni posteriori.</p><div class="st-timeline">${order.map((idx,pos)=>`<div class="st-event"><span class="st-eventnum">${pos+1}</span><span class="st-eventtext">${X(items[idx])}</span><button type="button" data-x="reorder" data-pos="${pos}" data-dir="-1" aria-label="Sposta prima" ${pos===0?'disabled':''}>↑</button><button type="button" data-x="reorder" data-pos="${pos}" data-dir="1" aria-label="Sposta dopo" ${pos===order.length-1?'disabled':''}>↓</button></div>`).join('')}</div><p class="st-quiet">Puoi cambiare la sequenza quante volte vuoi: la motivazione conta più della rapidità.</p>`);
}
function moduleCompare(id,title,ids,description){return moduleShell(id,activityHead(title,description,'Confronto visivo')+`<p class="st-question">Seleziona una carta per esaminarla, poi una seconda per formulare un confronto documentato.</p>${toCardList(ids)}<div class="st-preview" id="st-detail">${selectedCardDetail(ids)}</div><div class="st-inspector-row"><button class="st-mini" data-x="open-lab" data-lab="tavolo">Apri il Tavolo del Laboratorio</button><button class="st-mini" data-x="open-page" data-page="atlante">Consulta l’Atlante</button></div>`);
}
function selectedCardDetail(ids){const id=ids.includes(progress().selected)?progress().selected:ids[0];return `${quickCard(id)}<div><h4>${X(NAMES[id])}</h4><p>Descrivi soltanto i particolari visibili: postura, oggetti, gesti, direzione degli sguardi, composizione. Formula solo dopo un’ipotesi che possa essere smentita o precisata dalla persona.</p><div class="st-inspector-row"><button class="st-mini" data-x="zoom" data-d="-1">Riduci</button><button class="st-mini" data-x="zoom" data-d="1">Ingrandisci</button></div></div>`}
function moduleMagnify(id,title,ids,description){return moduleShell(id,activityHead(title,description,'Lente iconografica')+`${toCardList(ids)}<div class="st-preview" id="st-detail">${selectedCardDetail(ids)}</div>`,'L’osservazione dell’immagine non autorizza inferenze automatiche su un’altra persona.');}
function moduleEvidence(id,title,description,statements){const labels=['Osservabile','Ipotesi','Da verificare'];const choices=progress(id).sorts||{};return moduleShell(id,activityHead(title,description,'Classificazione delle affermazioni')+`<p class="st-question">Per ciascuna frase indica quale tipo di informazione rappresenta. È un esercizio sul ragionamento, non un test clinico.</p>${statements.map((st,j)=>`<div class="st-event" style="display:block;margin-bottom:9px"><p style="font-size:13px;line-height:1.6;margin:0 0 9px">«${X(st)}»</p><div class="st-inspector-row">${labels.map((lab,k)=>`<button class="st-mini ${choices[j]===k?'is-selected':''}" data-x="sort-statement" data-index="${j}" data-val="${k}">${X(lab)}</button>`).join('')}</div></div>`).join('')}<p class="st-feedback">Le parole riportate in questa esercitazione sono esempi costruiti per il corso. Una frase descrittiva può essere verificata; una spiegazione psicologica richiede ulteriori dati.</p>`);
}
function modulePerspectives(id,title,description,ids,voices){const sel=clip(+progress(id).voice||0,0,voices.length-1);return moduleShell(id,activityHead(title,description,'Confronto delle prospettive')+`${toCardList(ids)}<p class="st-question">La stessa immagine non determina una risposta identica. Esplora le diverse testimonianze e nota che cosa cambia.</p><div class="st-choice-group">${voices.map((v,k)=>`<button class="st-choice ${k===sel?'is-selected':''}" data-x="voice" data-val="${k}">${X(v)}</button>`).join('')}</div><div class="st-feedback" id="st-voice-response"><b>Per l’osservatore:</b> domanda quale dettaglio della carta sostiene questo racconto, senza correggere la sua esperienza.</div>`);
}
function moduleRewrite(id,title,description,start){return moduleShell(id,activityHead(title,description,'Officina di scrittura')+`<div class="st-preview" style="display:block"><span class="s10-dialog-label">Frase costruita per l’esercizio</span><p style="font:italic 17px/1.7 Georgia,serif;margin:8px 0">«${X(start)}»</p><p style="font:12px/1.5 system-ui;color:var(--st-muted);margin-bottom:0">Rileggila e individua ogni parola che suggerisce una risposta invece di esplorarla.</p></div><p class="st-question">Riscrivila in modo da lasciare all’interlocutore la possibilità di confermare, dissentire o non rispondere.</p><textarea class="st-draft" data-studio-field="rewrite" placeholder="Prova qui una formulazione alternativa…">${X(progress(id).rewrite||'')}</textarea><div class="st-inspector-row"><button class="st-mini" data-x="reveal" data-val="rewrite-tip">Mostra un criterio di revisione</button></div><div id="rewrite-tip" class="st-feedback" hidden>Una formulazione è meno orientante quando si appoggia a parole già pronunciate, non anticipa la causa e lascia aperte più risposte possibili.</div>`);
}
function moduleScenario(id,title,description,entry,options){const chosen=progress(id).choice;return moduleShell(id,activityHead(title,description,'Scena dialogata')+`<div class="st-preview" style="display:block"><span class="s10-dialog-label">Postulante · scena didattica ricostruita</span><p style="font:italic 18px/1.65 Georgia,serif;margin:7px 0">«${X(entry)}»</p></div><p class="st-question">Quale intervento è più coerente con un ascolto non suggestivo e con i limiti del metodo?</p><div class="st-choice-group">${options.map((opt,k)=>`<button class="st-choice ${chosen===k?'is-selected':''}" data-x="choice" data-val="${k}">${X(opt)}</button>`).join('')}</div>${chosen!==undefined?`<div class="st-feedback">${chosen===0?'L’intervento proposto mantiene spazio per la voce e per la volontà della persona.':'Rileggi la risposta: una buona domanda non dovrebbe imporre interpretazioni, promettere risultati o aggirare una richiesta di fermarsi.'}</div>`:''}`,'Le risposte sono sceneggiate: non sono trascrizioni di colloqui reali.');}
function moduleNodes(id,title,description,indices){const all=JSON.parse(document.getElementById('native-archetypes').textContent);const ids=indices?.length?indices:[0,1,2,3,4,5];const selected=progress(id).node??ids[0],node=all[selected];return moduleShell(id,activityHead(title,description,'Mappa dei nuclei')+`<div class="st-nodes">${ids.map(idx=>{const n=all[idx];return `<button class="st-node ${idx===selected?'is-selected':''}" data-x="node" data-val="${idx}">${X(n.name)}<small>${X(n.function.slice(0,49))}</small></button>`}).join('')}</div><div class="st-preview" id="st-node-detail"><div><h4>${X(node.name)}</h4><p>${X(node.function)}</p><div class="st-gallery">${node.cards.map(k=>`<div class="st-picture">${quickCard(k)}<span>${X(NAMES[k])}</span></div>`).join('')}</div><p>Le corrispondenze servono a organizzare domande di approfondimento, non a dedurre una diagnosi.</p></div></div><button class="st-mini" data-x="open-lab" data-lab="mappa">Apri Mappa viva nel Laboratorio</button>`);
}
function modulePair(id,title,description,ids){const selected=progress(id).pair||[];return moduleShell(id,activityHead(title,description,'Costruzione di abbinamenti')+`<p class="st-question">Seleziona due Arcani: stai costruendo un collegamento esplorativo, non un significato obbligatorio.</p><div class="st-gallery">${ids.map(k=>`<button class="st-picture ${selected.includes(k)?'is-selected':''}" data-x="pair-card" data-val="${k}">${quickCard(k)}<span>${X(NAMES[k])}</span></button>`).join('')}</div><div class="st-feedback">${selected.length===2?`Hai accostato <b>${X(NAMES[selected[0]])}</b> e <b>${X(NAMES[selected[1]])}</b>. Chiediti quale parola del Postulante autorizzerebbe questo collegamento.`:'Scegli due figure, poi motiva il rapporto con una domanda che lasci spazio a una risposta diversa.'}</div><button class="st-mini" data-x="open-lab" data-lab="tavolo">Lavora sul Tavolo libero</button>`);
}
function moduleObservatory(id,title,description,ids){const active=progress(id).selected??ids[0];return moduleShell(id,activityHead(title,description,'Osservatorio della seduta')+`${toCardList(ids)}<div class="st-preview" id="st-detail">${selectedCardDetail(ids)}</div><p class="st-feedback">In una seduta reale è la persona a collocare le carte. Tu osservi la scelta, ascolti il motivo e tieni distinte le parole pronunciate dalle ipotesi successive.</p><div class="st-inspector-row"><button class="st-mini" data-x="open-sim">Apri la seduta guidata di Emanuela</button><button class="st-mini" data-x="open-lab" data-lab="classificazione">Apri la procedura P/N/T</button></div>`);
}
function moduleCase(id,title,description,ids){const stages=['Dati riportati nel manuale','Interpretazione dell’autore','La tua verifica critica'];const stage=progress(id).stage??0;const d=DATA.lessons[id-1];return moduleShell(id,activityHead(title,description,'Dossier di caso')+`<div class="st-inspector-row">${stages.map((t,k)=>`<button class="st-mini ${stage===k?'is-selected':''}" data-x="case-stage" data-val="${k}">${k+1}. ${X(t)}</button>`).join('')}</div><div class="st-preview" style="display:block"><h4>${X(stages[stage])}</h4>${stage===0?`<p>Rileggi la sequenza dei fatti raccontati nelle fonti di questa lezione. Registra soltanto parole riportate, scelte e contesto.</p>`:stage===1?`<p>Confronta la tua lettura con il commento dell’autore senza riscriverlo come se fosse un fatto osservato direttamente.</p>`:`<p>Isola almeno un passaggio sostenuto dal resoconto e uno che rimane ipotesi. Proponi una domanda non orientante per approfondire.</p>`}<div class="st-gallery">${ids.map(k=>`<div class="st-picture">${quickCard(k)}<span>${X(NAMES[k])}</span></div>`).join('')}</div></div>${id===66?'<button class="st-mini" data-x="open-sim">Rivedi l’intera seduta guidata di Emanuela</button>':''}`);
}
function moduleRooms(id,title,description){const emotions=['Curiosità','Paura','Rabbia','Tristezza','Gioia','Sorpresa','Accettazione'];const room=clip(+progress(id).room||0,0,6);return moduleShell(id,activityHead(title,description,'Stanze della narrazione')+`<p>Queste stanze sono un indice di esercizio, non riproducono né riassumono il testo integrale: leggi le narrazioni originali nella lezione prima di entrare.</p><div class="st-nodes">${emotions.map((e,k)=>`<button class="st-node ${room===k?'is-selected':''}" data-x="room" data-val="${k}">${X(e)}<small>Scena ${k+1}</small></button>`).join('')}</div><div class="st-feedback"><b>${X(emotions[room])}.</b> Dopo la lettura del racconto, indica la scena, la parola o l’immagine che suscita questa emozione. Non attribuire automaticamente un’efficacia clinica alla tecnica narrativa.</div>`);
}
function moduleArcano(id,title,arcId,task){const choice=progress(id).voice??0;const selected=progress(id).detail??0;const responses=[task[2],task[3],'«Non so ancora cosa mi comunica; vorrei osservarla meglio.»'];const focuses=['L’impressione favorevole','La reazione di disagio','L’incertezza e l’ambivalenza'];let extra='';
if(arcId===12)extra='<button class="st-mini" data-x="rotate-card">Ruota l’Appeso per confrontare il punto di vista</button>';
if(arcId===14)extra='<label class="st-draft-label">Quanto ritieni presente il ritmo nella scena? (esercizio visivo, non misura psicologica)</label><input type="range" min="0" max="10" value="5" data-studio-range style="width:100%;accent-color:#287554">';
if(arcId===7)extra='<div class="st-feedback">Il Carro è un esempio di letture divergenti: «Finalmente posso partire» non richiede la stessa domanda di «Non riesco a fermarmi».</div>';
return moduleShell(id,activityHead(task[0],task[1],'Atlante esperienziale · Arcano '+(arcId===0?'senza numero':String(arcId)))+`<div class="st-preview"><img src="${cardImg(arcId)}" id="st-arcano-image" alt="${X(NAMES[arcId])}"><div><h4>${X(NAMES[arcId])}</h4><p>Osserva prima l’immagine e le parole della persona. Il testo originale del manuale, qui sopra, offre poi chiavi archetipiche e narrative da trattare come possibilità.</p><div class="st-inspector-row"><button class="st-mini" data-x="zoom" data-d="1">Ingrandisci la carta</button><button class="st-mini" data-x="zoom" data-d="-1">Riduci</button>${extra}</div></div></div><p class="st-question">Tre testimonianze ipotetiche, una sola immagine. Scegli quale desideri approfondire:</p><div class="st-choice-group">${responses.map((r,k)=>`<button class="st-choice ${choice===k?'is-selected':''}" data-x="voice" data-val="${k}"><b>${focuses[k]}:</b> ${X(r)}</button>`).join('')}</div><div class="st-feedback">Il Tarologo non decide dove collocare l’Arcano: è la Postulante a farlo. Il tuo compito è formulare una domanda che esplori la testimonianza selezionata senza attribuirle una causa già decisa.</div><button class="st-mini" data-x="open-page" data-page="atlante">Apri l’Atlante originale dei tre manuali</button>`);
}
function renderLessonList(){const filtered=U.query.trim().toLowerCase();let count=0;return DATA.units.map(u=>{const items=DATA.lessons.filter(l=>l.unit===u.id),visible=items.filter(l=>!filtered||(l.title+' '+l.coverage).toLowerCase().includes(filtered));count+=visible.length;return `<details class="st-unit" ${visible.some(l=>l.id===U.lesson)||filtered?'open':''}><summary><span class="st-unit-num">${String(u.id).padStart(2,'0')}</span><span>${X(u.title)}</span><span class="st-unit-count">${items.filter(l=>record.done.includes(l.id)).length}/5</span></summary><div class="st-unit-items">${visible.map(l=>`<button type="button" class="st-lesson-link ${l.id===U.lesson?'is-current':''}" data-x="lesson" data-val="${l.id}" ${l.id===U.lesson?'aria-current="true"':''}><span class="st-num">${String(l.id).padStart(2,'0')}</span><span>${X(l.title)}</span>${record.done.includes(l.id)?'<span class="st-done">✓</span>':''}</button>`).join('')}${visible.length?'':'<p style="font-size:11px;color:var(--st-muted);padding:4px 8px">Nessuna lezione corrispondente.</p>'}</div></details>`}).join('')}
function renderSide(){const n=record.done.length;return `<div class="st-side-head"><strong>Il percorso di studio</strong><p>16 unità · 80 lezioni riscritte · tre manuali integrati</p><div class="st-side-meter" role="progressbar" aria-valuemin="0" aria-valuemax="80" aria-valuenow="${n}" aria-label="Lezioni completate"><span style="width:${n/80*100}%"></span></div><p style="margin-top:7px">${n} di 80 lezioni concluse</p></div><div class="st-find-wrap"><input class="st-search" type="search" id="st-search" placeholder="Cerca fra le 80 lezioni" value="${X(U.query)}" aria-label="Cerca nel corso"></div><div class="st-units" id="st-units">${renderLessonList()}</div>`}
 const c262VerifiedPages={"metodo":{"2":8,"3":9,"4":10,"5":11,"6":12,"7":13,"8":14,"9":15,"10":16,"11":17,"12":18,"13":19,"14":20,"15":21,"16":22,"17":23,"18":24,"19":25,"20":26,"21":27,"22":28,"23":29,"24":30,"25":31,"26":32,"27":33,"28":34,"29":35,"30":36,"31":37,"32":38,"33":39,"34":40,"35":41,"36":42,"37":43,"38":44,"39":45,"40":46,"41":47,"42":48,"43":49,"44":50,"45":51,"46":52,"47":53,"48":54,"49":55,"50":56,"51":57,"52":58,"53":59,"54":60,"55":61,"56":62,"57":63,"58":64,"59":65,"60":66,"61":67,"62":68,"63":69,"64":70,"65":71,"66":72,"67":73,"68":74,"69":75,"70":76,"71":77,"72":78,"73":79,"74":80,"75":81,"76":82,"77":83,"78":84,"79":85,"80":86,"87":89,"88":90,"89":91,"90":92,"91":93,"92":94,"93":95,"94":96,"95":97,"96":98,"97":99,"98":100,"99":101,"100":102,"101":103,"102":104,"103":105,"104":106,"105":107,"106":108,"107":109,"108":110,"109":111,"110":112,"111":113,"112":114,"113":115,"114":116,"115":117,"116":118,"117":119,"118":120,"119":121,"120":122,"121":123,"122":124,"123":125,"124":126,"125":127,"126":128,"127":129,"128":130,"129":131,"130":132,"131":133,"132":134,"133":135,"134":136,"135":137,"136":138,"137":139,"138":140,"139":141,"140":142,"141":143,"142":144,"143":145,"144":146,"145":147,"146":148,"147":149,"148":150,"149":151,"150":152,"151":153,"152":154,"153":155,"154":156,"155":157,"156":158,"157":159,"158":160,"159":161,"160":162,"161":163,"162":164,"163":165,"164":166,"165":167,"166":168,"167":169,"168":170,"169":171,"170":172,"171":173,"172":174,"173":175,"174":176,"175":177,"176":178,"177":179,"178":180,"179":181,"180":182,"181":183,"182":184,"183":185,"184":186,"185":187,"186":188,"187":189,"188":190,"189":191,"190":192,"191":193,"192":194,"193":195,"194":196,"195":197,"196":198,"197":199,"198":200,"199":201,"200":202,"201":203,"202":204,"203":205,"204":206,"205":207,"206":208,"207":209,"208":210,"209":211,"210":212,"211":213,"212":214,"213":215,"214":216,"215":217,"216":218,"217":219,"218":220,"219":221,"220":222,"221":223,"222":224,"223":225,"224":226,"225":227,"226":228,"227":229,"228":230,"229":231,"230":232,"231":233,"232":234,"233":235,"234":236,"235":237,"236":238,"237":239,"238":240,"239":241,"240":242,"241":243,"242":244,"243":245,"244":246,"245":247,"246":248,"247":249,"248":250,"249":251,"250":252,"251":253,"252":254,"253":255,"254":256,"255":257,"256":258,"257":259,"258":260,"259":261,"260":262,"261":263,"262":264,"263":265,"264":266,"265":267,"266":268,"267":269,"268":270,"269":271,"270":272,"271":273,"272":274,"273":275,"274":276,"275":277,"276":278,"277":279,"278":280,"279":281,"280":282,"281":283,"282":284,"283":285,"284":286,"285":287,"286":288,"287":289,"288":290,"289":291,"290":292,"291":293,"292":294,"293":295,"294":296,"295":297,"296":298,"297":299,"298":300,"299":301,"300":302,"301":303,"302":304,"303":305,"304":306,"305":307,"306":308,"307":309,"308":310,"309":311,"310":312,"311":313,"312":314,"313":315,"314":316,"315":317,"316":318,"317":319,"318":320,"319":321,"320":322,"321":323,"322":324,"323":325,"324":326,"325":327,"326":328,"327":329,"328":330,"329":331,"330":332,"331":333,"332":334,"333":335,"334":336,"335":337,"336":338,"337":339,"338":340,"339":341,"340":342,"341":343,"342":344,"343":345,"344":346,"345":347,"346":348,"347":349,"348":350,"349":351,"350":352,"351":353,"352":354,"353":355,"354":356,"355":357,"356":358,"357":359,"358":360,"359":361,"360":362,"361":363,"362":364,"363":365,"364":366,"365":367,"366":368,"367":369,"368":370,"369":371,"370":372},"iniziare":{"2":12,"3":13,"4":14,"5":15,"6":16,"7":17,"8":18,"9":19,"10":20,"11":21,"12":22,"13":23,"14":24,"15":25,"16":26,"17":27,"18":28,"19":29,"20":30,"21":31,"22":32,"23":33,"24":34,"25":35,"26":36,"27":37,"28":38,"29":39,"30":40,"31":41,"32":42,"33":43,"34":44,"35":45,"36":46,"37":47,"38":48,"39":49,"40":50,"41":51,"42":52,"43":53,"44":54,"45":55,"46":56,"47":57,"48":58,"49":59,"50":60,"51":61,"52":62,"53":63,"54":64,"55":65,"56":66,"57":67,"58":68,"59":69,"60":70,"61":71,"62":72,"63":73,"64":74,"65":75,"66":76,"67":77,"68":78,"69":79,"70":80,"71":81,"72":82,"73":83,"74":84,"75":85,"76":86,"77":87,"78":88,"79":89,"80":90,"81":91,"82":92,"83":93,"84":94,"85":95,"86":96,"87":97,"88":98,"89":99,"90":100,"91":101,"92":102,"93":103,"94":104,"95":105,"96":106,"97":107,"98":108,"99":109,"100":110,"101":111,"102":112,"103":113,"104":114,"105":115,"106":116,"107":117,"108":118,"109":119,"110":120,"111":121,"112":122,"113":123,"114":124,"115":125,"116":126,"117":127,"118":128,"119":129,"120":130,"121":131,"122":132,"123":133,"124":134,"125":135,"126":136,"127":137,"128":138,"129":139,"130":140,"131":141,"132":142,"133":143,"134":144,"135":145,"136":146,"137":147,"138":148,"139":149,"140":150,"141":151,"142":152,"143":153,"144":154,"145":155,"146":156,"147":157,"148":158,"149":159,"150":160,"151":161,"152":162,"153":163,"154":164,"155":165,"156":166,"157":167,"158":168,"159":169,"160":170,"161":171,"162":172,"163":173,"164":174,"165":175,"166":176,"167":177,"168":178,"169":179,"170":180,"171":181,"172":182,"173":183,"174":184,"175":185,"176":186,"177":187,"178":188,"179":189,"180":190,"181":191,"182":192,"183":193,"184":194,"185":195,"186":196,"187":197,"188":198,"189":199,"190":200,"191":201,"192":202,"193":203,"194":204,"195":205,"196":206,"197":207,"198":208,"199":209,"200":210,"201":211,"202":212,"203":213,"204":214,"205":215,"206":216,"207":217,"208":218,"209":219,"210":220,"211":221,"212":222,"213":223,"214":224,"215":225,"216":226,"217":227,"218":228,"219":229,"220":230,"221":231,"222":232,"223":233,"224":234,"225":235,"226":236,"227":237,"228":238,"229":239,"230":240,"231":241,"232":242,"233":243,"234":244,"235":245,"236":246,"237":247,"238":248,"239":249,"240":250,"241":251,"242":252,"243":253,"244":254,"245":255,"246":256,"247":257,"248":258,"249":259,"250":260,"251":261,"252":262,"253":263,"254":264,"255":265,"256":266,"257":267,"258":268,"259":269,"260":270,"261":271,"262":272,"263":273,"264":274,"265":275,"266":276,"267":277,"268":278,"269":279,"270":280,"271":281,"272":282,"273":283,"274":284,"275":285,"276":286,"277":287,"278":288,"279":289,"280":290,"281":291,"282":292,"283":293,"284":294,"285":295,"286":296,"287":297,"288":298,"289":299,"290":300,"291":301,"292":302,"293":303,"294":304,"295":305,"296":306,"297":307,"298":308,"299":309,"300":310,"301":311,"302":312,"303":313,"304":314,"305":315,"306":316,"307":317,"308":318,"309":319,"310":320,"311":321,"312":322,"313":323,"314":324,"315":325,"316":326,"317":327,"318":328,"319":329,"320":330,"321":331,"322":332,"323":333,"324":334,"325":335,"326":336,"327":337,"328":338,"329":339,"330":340,"331":341,"332":342,"333":343,"334":344,"335":345,"336":346,"337":347,"338":348,"339":349,"340":350,"341":351,"342":352,"343":353,"344":354,"345":355,"346":356,"347":357,"348":358,"349":359,"350":360,"351":361,"352":362,"353":363,"354":364,"355":365,"356":366,"357":367,"358":368,"359":369,"360":370,"361":371,"362":372,"363":373,"364":374,"365":375,"366":376,"367":377,"368":378,"369":379,"370":380,"371":381,"372":382,"373":383,"374":384,"375":385,"376":386,"377":387,"378":388,"379":389,"380":390,"381":391,"382":392,"383":393,"384":394,"385":395},"viaggio":{"2":10,"3":11,"4":12,"5":13,"6":14,"7":15,"8":16,"9":17,"10":18,"11":19,"12":20,"13":21,"14":22,"15":23,"16":24,"17":25,"18":26,"19":27,"20":28,"21":29,"22":30,"23":31,"24":32,"25":33,"26":34,"27":35,"28":36,"29":37,"30":38,"31":39,"32":40,"33":41,"34":42,"35":43,"36":44,"37":45,"38":46,"39":47,"40":48,"41":49,"42":50,"43":51,"44":52,"45":53,"46":54,"47":55,"48":56,"49":57,"50":58,"51":59,"52":60,"53":61,"54":62,"55":63,"56":64,"57":65,"58":66,"59":67,"60":68,"61":69,"62":70,"63":71,"64":72,"65":73,"66":74,"67":75,"68":76,"69":77,"70":78,"71":79,"72":80,"73":81,"74":82,"75":83,"76":84,"77":85,"78":86,"79":87,"80":88,"81":89,"82":90,"83":91,"84":92,"85":93,"86":94,"87":95,"88":96,"89":97,"90":98,"91":99,"92":100,"93":101,"94":102,"95":103,"96":104,"97":105,"98":106,"99":107,"100":108,"101":109,"102":110,"103":111,"104":112,"105":113,"106":114,"107":115,"108":116,"109":117,"110":118,"111":119,"112":120,"113":121,"114":122,"115":123,"116":124,"117":125,"118":126,"119":127,"120":128,"121":129,"122":130,"123":131,"124":132,"125":133,"126":134,"127":135,"128":136,"129":137,"130":138,"131":139,"132":140,"133":141,"134":142,"135":143,"136":144,"137":145,"138":146,"139":147,"140":148,"141":149,"142":150,"143":151,"144":152,"145":153,"146":154,"147":155,"148":156,"149":157,"150":158,"151":159,"152":160,"153":161,"154":162,"155":163,"156":164,"157":165,"158":166,"159":167,"160":168,"161":169,"162":170,"163":171,"164":172,"165":173,"166":174,"167":175,"168":176,"169":177,"170":178,"171":179,"172":180,"173":181,"174":182,"175":183,"176":184,"177":185,"178":186,"179":187,"180":188,"181":189,"182":190,"183":191,"184":192,"185":193,"186":194,"187":195,"188":196,"189":197,"190":198,"191":199,"192":200,"193":201,"194":202,"195":203,"196":204,"197":205,"198":206,"199":207,"200":208,"201":209,"202":210,"203":211,"204":212,"205":213,"206":214,"207":215,"208":216,"209":217,"210":218,"211":219,"212":220,"213":221,"214":222,"215":223,"216":224,"217":225,"218":226,"219":227,"220":228,"221":229,"222":230,"223":231,"224":232,"225":233,"226":234,"227":235,"228":236,"229":237,"230":238,"231":239,"232":240,"233":241,"234":242,"235":243,"236":244,"237":245,"238":246,"239":247,"240":248,"241":249,"242":250,"243":251,"244":252,"245":253,"246":254,"247":255,"248":256,"249":257,"250":258,"251":259,"252":260,"253":261,"254":262,"255":263,"256":264,"257":265,"258":266,"259":267,"260":268,"261":269,"262":270,"263":271,"264":272,"265":273,"266":274,"267":275,"268":276,"269":277}};
function manualPdfPage(book,printed){
 const n=Math.floor(Number(printed)||0),mapped=c262VerifiedPages[book]?.[String(n)];
 if(mapped)return mapped;
 if(book==='metodo'&&n===86)return 88; // frontespizio del capitolo dei casi, privo di folio stampato
 console.warn('Riferimento a pagina stampata non presente nel PDF:',book,n);
 return 1; // solo ripiego tecnico per riferimenti da correggere editorialmente
}

function hydrateLessonFigures(shell){
 for(const im of shell.querySelectorAll('img[data-simple-card]')){
  const arc=+im.dataset.simpleCard;
  im.src=cardImg(arc);
  im.loading='lazy';
  const button=document.createElement('button');
  button.type='button';
  button.className='simple-card-view';
  button.dataset.x='card-zoom';
  button.dataset.val=String(arc);
  button.setAttribute('aria-label','Ingrandisci '+(im.alt||'la carta'));
  im.replaceWith(button);
  button.append(im);
 }
 for(const b of shell.querySelectorAll('button[data-simple-zoom]')){
  b.dataset.x='card-zoom';
  b.dataset.val=b.dataset.simpleZoom;
 }
 for(const b of shell.querySelectorAll('button[data-simple-book]')){
  b.dataset.x='open-source';
  b.dataset.book=b.dataset.simpleBook;
  b.dataset.page=b.dataset.simplePage||'1';
 }
}

function readingBody(d){
 const original=document.createElement('template');
 original.innerHTML=d.body;
 const cards=[...original.content.querySelectorAll('section.reading')].map(r=>{
  const name=r.querySelector('.source-chip')?.textContent.trim()||'Manuale di riferimento';
  const group=r.classList.contains('reading-blue')?'blue':r.classList.contains('reading-wine')?'wine':'green';
  const book=group==='blue'?'metodo':group==='wine'?'viaggio':'iniziare';
  const row=r.querySelector('.source-head');
  const ref=[...(row?.querySelectorAll('span')||[])].at(-1)?.textContent||'';
  const printed=ref.match(/\bpp?\.?\s*(\d{1,3})/i)?.[1];
  const page=printed?manualPdfPage(book,Number(printed)):book==='metodo'?3:1;
  if(row){
   const b=document.createElement('button');
   b.type='button';
   b.className='st-source-open';
   b.dataset.x='open-source';
   b.dataset.book=book;
   b.dataset.page=String(page);
   b.textContent=printed?'Apri il manuale a pagina '+printed:'Apri il manuale';
   row.append(b);
  }
  const title=r.querySelector('h3')?.textContent.trim()||'Estratto';
  return `<details class="c248-manual-card c248-manual-${group}"><summary><span class="c248-manual-name">${X(name)}</span><span class="c248-manual-description">${X(title)}</span><small>${X(ref.trim())}</small></summary><div class="c248-manual-content studio-fulltext">${r.outerHTML}</div></details>`;
 });
 return '<div class="c248-manual-group">'+cards.join('')+'</div>';
}

/* 2.43 – indice integrale dalla schermata iniziale, distinto da Riprendi. */
function renderIndexView(){
 const completed=new Set(record.done||[]),visited=record.visited231||{};
 const cards=DATA.units.map(u=>{
  const lessons=DATA.lessons.filter(l=>l.unit===u.id);
  const studied=lessons.filter(l=>completed.has(l.id)).length;
  const rows=lessons.map(l=>{
   const state=completed.has(l.id)?'✓ Studiata':visited[l.id]?'• Consultata':'Da iniziare';
   const searchText=X((l.id+' '+l.title+' '+l.coverage+' '+u.title).toLowerCase());
   return `<button type="button" class="c242-lesson" data-x="lesson" data-val="${l.id}" data-c242-search="${searchText}"><span class="c242-num">${String(l.id).padStart(2,'0')}</span><span class="c242-title">${X(l.title)}</span><small>${state}</small></button>`;
  }).join('');
  return `<details class="c242-unit" data-c242-unit ${u.id===DATA.lessons[U.lesson-1].unit?'open':''}><summary><span class="c242-unit-number">${String(u.id).padStart(2,'0')}</span><strong>${X(u.title)}</strong><small>${studied}/${lessons.length} studiate</small></summary><div class="c242-lessons">${rows}</div></details>`;
 }).join('');
 host.innerHTML=`<section class="c242-index-page" aria-labelledby="c242-index-title">
  <header class="c242-index-hero"><span class="c242-kicker">PERCORSO FORMATIVO · 16 UNITÀ</span><h1 id="c242-index-title">Indice delle 80 lezioni</h1><p>Apri un'unità e scegli la lezione. Le spunte indicano soltanto le lezioni che hai segnato come studiate.</p><div class="c242-index-progress"><span>${completed.size} di 80 studiate</span><span>${Math.round(completed.size/80*100)}%</span></div><div class="c242-index-track"><span style="width:${completed.size/80*100}%"></span></div></header>
  <div class="c242-index-controls"><label for="c242-index-search">Cerca nell'indice</label><input id="c242-index-search" type="search" placeholder="Numero, titolo, argomento…" autocomplete="off" aria-controls="c242-index-units"><button type="button" data-x="lesson" data-val="${U.lesson}" class="c242-resume">Riprendi la lezione ${String(U.lesson).padStart(2,'0')}</button></div>
  <div class="c242-index-grid" id="c242-index-units">${cards}</div><p id="c242-index-empty" hidden>Nessuna lezione corrisponde alla ricerca.</p>
 </section>`;
}
function filterIndex242(query){
 const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const key=norm(query.trim());let total=0;
 for(const card of host.querySelectorAll('[data-c242-unit]')){
  let found=0;
  for(const lesson of card.querySelectorAll('[data-c242-search]')){
   const ok=!key||norm(lesson.getAttribute('data-c242-search')).includes(key);
   lesson.hidden=!ok;if(ok){found++;total++;}
  }
  card.hidden=!found;
  if(key&&found)card.open=true;
 }
 const empty=host.querySelector('#c242-index-empty');if(empty)empty.hidden=total>0;
}

function renderNotebookView(){
 const notes=Object.entries(record.notes||{}).filter(([id,v])=>v?.trim()).sort((a,b)=>Number(a[0])-Number(b[0]));
 host.innerHTML=`<div class="st-frame"><aside class="st-side ${U.menu?'is-visible':''}" id="st-side">${renderSide()}</aside><div class="st-work"><section class="st-top-hero"><div><span class="st-kicker">Il Quaderno del percorso · Archivio personale</span><h1>Il filo delle tue osservazioni.</h1><p>Qui ritrovi il lavoro prodotto nelle lezioni. Le riflessioni restano tue: l'app non le trasforma automaticamente in interpretazioni.</p></div><div class="st-hero-actions"><button data-x="close-notebook">Riprendi la lezione ${String(U.lesson).padStart(2,'0')}</button><button class="st-secondary" data-x="open-page" data-page="quaderno">Quaderno multimediale</button></div></section><div class="st-toolbar"><button class="st-mobile-toggle" data-x="menu">☰ Indice lezioni</button><span style="font-size:12px;color:var(--st-muted)">${notes.length} appunti personali · ${record.done.length} lezioni concluse</span></div><section class="st-content-card"><header class="st-reading-head"><span class="st-label">APPUNTI PERSISTENTI</span><h2>Il tuo Quaderno di studio</h2><p>Le annotazioni sono comprese nell’esportazione JSON dell’app. Qui puoi consultare le annotazioni salvate nelle versioni precedenti.</p></header>${notes.length?`<div class="st-notebook-list">${notes.map(([id,note])=>`<article class="st-note-entry"><header><h3>${X(DATA.lessons[+id-1]?.title||('Lezione '+id))}</h3><button class="st-mini" data-x="lesson" data-val="${id}">Riapri la lezione</button></header><p>${X(note)}</p></article>`).join('')}</div>`:'<div class="st-notebook-empty">Qui compariranno le eventuali annotazioni delle versioni precedenti.</div>'}</section>${v12Notebook()}</div></div>`;
}

// 2.10 — collegamenti contestuali: preservano i testi, i manuali, le esperienze
// originali e lo stato del Laboratorio; il ritorno usa il paragrafo esatto.
const bridgeState={back:null,mode:'',serial:0};
const BRIDGE_BOOK_NAMES={metodo:'Un metodo proiettivo',iniziare:'Iniziare subito',viaggio:'Il viaggio del Matto'};
const BRIDGE_LINK_LABELS={
 esperienza:'Svolgi l’esperienza di questa lezione',tavolo:'Apri il Tavolo',
 emanuela:'Esplora il Tavolo di Emanuela',classificazione:'Prova la classificazione P/N/T',
 mappa:'Apri la Mappa viva 3D',stella:'Esplora la Stella archetipica',
 lavagna:'Apri la Lavagna',quaderno:'Apri il Quaderno',atlante:'Consulta l’Atlante',
 simulazione:'Entra nella seduta guidata',matteo:'Apri il caso di Matteo',roberta:'Apri il caso di Roberta',barbara:'Apri il caso di Barbara',michela:'Apri il caso di Michela',giuseppina:'Apri il caso di Giuseppina',fasi:'Apri le fasi della seduta',
 rapporto:'Apri il rapporto di seduta'
};
function bridgeReading(d,html){
 const wrap=document.createElement('div');wrap.innerHTML=html;
 const main=wrap.querySelector('article.st-streamlined')||wrap.querySelector('article.studio-fulltext')||wrap;
 const prose=main.querySelector('article.arc19-prose')||main;
 const paras=[...prose.querySelectorAll('p')].filter(p=>!p.closest('figure,figcaption,blockquote,button,.arc26-source-note,.simple-task,.st-deep-reading,.st-reference-row,.st-inline-notes'));
 const count={}, limit={experience:2,tavolo:3,emanuela:2,classificazione:2,mappa:3,stella:2,lavagna:2,quaderno:2,atlante:2,simulazione:2,fasi:2,rapporto:2};
 let links=0;
 const insert=(p,types,position)=>{
  const selected=[...new Set(types)].filter(type=>type==='esperienza'?(count[type]||0)<8:true);
  if(!selected.length)return;
  p.dataset.bridgeAnchor='cb-l'+d.id+'-p'+position;
  const row=document.createElement('div');row.className='bridge-context-actions';row.setAttribute('aria-label','Strumenti collegati a questo paragrafo');
  for(const type of selected){
   count[type]=(count[type]||0)+1;links++;
   const b=document.createElement('button');b.type='button';b.className='bridge-context-button';b.dataset.x='bridge-open';b.dataset.bridgeTool=type;
   b.textContent=BRIDGE_LINK_LABELS[type];
   if(type==='stella'){
    const txt=p.textContent.toLowerCase();let theme=txt.match(/(?:ombra|padre|persona|trasformazione|sé|se\b|eros|logos|tempo|madre|eroe|fanciullo|saggio)/i)?.[0]||'';
    if(theme==='sé')theme='se';
    b.dataset.bridgeTheme=theme;
   }
   row.append(b);
  }
  p.after(row);
 };
 paras.forEach((p,i)=>{
  const text=p.textContent.replace(/\s+/g,' ').trim();
  if(text.length<44||links>65)return;
  const opts=[];
  // I nomi designano strumenti soltanto quando il contesto è operativo.
  if(/\b(?:sul|dal|nel|il|al|del|un)\s+Tavolo\b|\bTavolo (?:di Emanuela|proiettivo|del Laboratorio|della seduta)\b/i.test(text)&&!/tavolo (?:del|di) Bagatto/i.test(text)){
   opts.push(((d.id>=46&&d.id<=57)||d.id===66)&&/Emanuela/i.test(text)?'emanuela':'tavolo');
  }
  if(/\b(?:classificazione|suddivisione)\s+(?:delle carte\s+)?(?:P\s*[\/–-]\s*N\s*[\/–-]\s*T|in tre gruppi|delle 22 carte)|\bclassificazione\s+P\/N\/T/i.test(text))opts.push('classificazione');
  if(/\bMappa viva\b|\bMappa 3D\b|\bsfere della Mappa\b/i.test(text))opts.push('mappa');
  if(/\b(?:nella|della|sulla|la)\s+Stella\s+(?:archetipica|dell[’']|degli|dei|del|dei nuclei)|\bStella degli archetipi\b/i.test(text))opts.push('stella');
  if(/\bLavagna\b/i.test(text))opts.push('lavagna');
  if(/\bQuaderno\b/i.test(text))opts.push('quaderno');
  if(/\bAtlante\b/i.test(text))opts.push('atlante');
  if(/\b(?:seduta guidata|esercitazione della seduta|caso guidato)\b/i.test(text))opts.push('simulazione');
  if(/\b(?:fasi della seduta|cinque fasi|scheda della seduta)\b/i.test(text))opts.push('fasi');
  if(/\brapporto di seduta\b/i.test(text))opts.push('rapporto');
  if(/\b(?:esperienza (?:seguente|interattiva|della lezione|di questa lezione|finale)|nell[’']esercitazione|nell[’']esperienza|nel laboratorio di questa lezione|esercitazione (?:seguente|interattiva)|potrai (?:provare|esercitarti|sperimentare)|nell[’']esercizio (?:seguente|proposto)|schema (?:del ponte|delle carte|interattivo|operativo)|schemi (?:della|delle|di) carte)\b/i.test(text))opts.push('esperienza');
  // Per i casi documentati, distingui l’esempio Emanuela da una seduta reale.
  if((d.id===46||d.id===66)&&/Emanuela/i.test(text)&&/ventidue|22|classific/i.test(text))opts.unshift('emanuela');
  if(d.id>=66&&d.id<=69){for(const who of ['emanuela','matteo','roberta','barbara','michela','giuseppina'])if(new RegExp('\\b'+who+'\\b','i').test(text)&&!opts.includes(who))opts.unshift(who);}
  if(opts.length)insert(p,opts.slice(0,3),i);
 });
 // Una vera via d'accesso a ciascuna esperienza esiste anche nelle lezioni
 // che citano l'attività solo nella consegna finale e non per nome.
 if(!count.esperienza){
  const suggested=paras.find(p=>/laboratorio|esercitazione|esperienza|prova pratica|nell.esercizio/i.test(p.textContent))||paras[Math.min(3,paras.length-1)];
  if(suggested)insert(suggested,['esperienza'],paras.indexOf(suggested));
 }
 return wrap.innerHTML;
}
function bridgeBookmark(clicked,mode){
 const anchor=clicked.closest('.bridge-context-actions')?.previousElementSibling||clicked.closest('[data-bridge-anchor]')||clicked.closest('[data-s217-point]')||clicked.closest('p,section,div.st-work')||clicked;
 if(!anchor.dataset.bridgeAnchor)anchor.dataset.bridgeAnchor='cb-live-'+U.lesson+'-'+(++bridgeState.serial);
 bridgeState.back={lesson:U.lesson,anchor:anchor.dataset.bridgeAnchor,top:anchor.getBoundingClientRect().top,scroll:window.scrollY,
  open:[...host.querySelectorAll('details[id][open]')].map(x=>x.id),time:Date.now()};
 bridgeState.mode=mode;
 try{sessionStorage.setItem('corso210.ritorno',JSON.stringify(bridgeState.back))}catch(_){}
 bridgeUpdateReturn();
}
function bridgeUpdateReturn(){
 const label=document.getElementById('course17-lab-close');
 if(label)label.textContent=bridgeState.back&&bridgeState.mode==='lab'?'← Riprendi la lezione '+bridgeState.back.lesson:'Torna al corso';
 const fl=document.getElementById('bridge-floating-return');
 if(fl){fl.hidden=!(bridgeState.back&&bridgeState.mode==='page'&&!document.getElementById('page-studio')?.classList.contains('active'));fl.textContent=bridgeState.back?'← Riprendi la lezione '+bridgeState.back.lesson:'← Riprendi la lezione';}
 const pdf=document.getElementById('bridge-pdf-return');
 if(pdf)pdf.hidden=!(bridgeState.back&&bridgeState.mode==='manual');
}
function bridgeReturn(){
 const snap=bridgeState.back;
 if(!snap)return;
 U.lesson=clip(+snap.lesson,1,80);U.view='lesson';record.last=U.lesson;
 persist();W.navigate('studio');render();
 for(const id of snap.open||[]){const detail=document.getElementById(id);if(detail){if(id==='did-reading')didLoadReading(DATA.lessons[U.lesson-1]);detail.open=true;}}
 const restore=()=>{
  const anchor=[...host.querySelectorAll('[data-bridge-anchor]')].find(x=>x.dataset.bridgeAnchor===snap.anchor);
  const y=anchor?window.scrollY+anchor.getBoundingClientRect().top-snap.top:snap.scroll;
  window.scrollTo({top:Math.max(0,y),behavior:'instant'});
 };
 requestAnimationFrame(()=>requestAnimationFrame(restore));
 setTimeout(restore,150);
 bridgeState.mode='';bridgeUpdateReturn();
}
function bridgeShowExperience(btn){
 bridgeBookmark(btn,'experience');
 const details=host.querySelector('#st-atelier-wrapper');
 if(!details)return;
 details.open=true;
 let bar=details.querySelector(':scope > .bridge-experience-return');
 if(!bar){bar=document.createElement('div');bar.className='bridge-experience-return';
  bar.innerHTML='<button type="button" data-x="bridge-return">← Riprendi il punto della lezione</button><span>Le tue risposte rimangono nell’esercitazione.</span>';
  const summary=details.querySelector('summary');summary?.after(bar);
 }
 requestAnimationFrame(()=>{
  const target=details.querySelector('.arc19-experience')||details.querySelector('.st-lab')||details;
  target.scrollIntoView({behavior:'smooth',block:'start'});
 });
}

function bridgeOpenLessonScene(route='tavolo'){
 const b=host.querySelector('#st-atelier-wrapper [data-arc24-launch="tavolo"][data-arc24-cards]');
 const ids=(b?.dataset.arc24Cards||'').split(',').filter(Boolean).map(Number);
 if(!ids.length||ids.some(n=>!Number.isInteger(n)||n<0||n>21)||new Set(ids).size!==ids.length)return false;
 return !!window.CorsoLabEsempio?.({id:'lezione-'+U.lesson+'-'+String(b.dataset.arc24Scene||'schema').normalize('NFD').replace(/[^A-Za-z0-9-]+/g,'-').toLowerCase().slice(0,35),title:'Lezione '+U.lesson+' · '+(b.dataset.arc24Scene||'Esperienza sulle carte'),topic:'Esercitazione della lezione '+U.lesson,source:'Carte e ruoli dell’esperienza corrente del corso. Nessuna polarità P/N/T attribuita.',roles:b.dataset.arc24Roles||'',groups:{},cards:ids},route);
}
function bridgeOpen(btn){
 const type=btn.dataset.bridgeTool;
 if(type==='esperienza'){bridgeShowExperience(btn);return;}
 // Il collegamento nel testo eredita SEMPRE la configurazione del caso studiato,
 // non apre un Tavolo o una Mappa vuoti.
 if(['tavolo','mappa','classificazione','stella'].includes(type)){
  if(type==='tavolo'&&U.lesson>=11&&U.lesson<=32){bridgeBookmark(btn,'lab');window.CorsoLabEsempio?.(s217ArcanoScene(U.lesson),'tavolo');return;}
  let chosen=null;
  const k=Number(progress(U.lesson).c214Tab)||0;
  if(U.lesson===63)chosen=k===0?'beatrice-scheda':'beatrice-colloquio';
  else if(U.lesson===66)chosen='emanuela';
  else if(U.lesson===67)chosen=k===0?'matteo':'roberta';
  else if(U.lesson===68)chosen=k<=1?'barbara':'michela';
  else if(U.lesson===69)chosen='giuseppina';
  else if(U.lesson===70)chosen='elena';
  else if(U.lesson===73)chosen=c215SceneCase('narrativa-73');
  else if(U.lesson===75)chosen=c215SceneCase('narrativa-75');
  else if(U.lesson===76)chosen='emanuela';
  else if(U.lesson===77||U.lesson===78)chosen=C215_ARI;
  else if(U.lesson===79)chosen=C215_EXAM;
  if(chosen){bridgeBookmark(btn,'lab');const theme=s217ResolveTheme(btn);if(type==='stella'&&!theme){s217RequestStarTheme(btn);return;}const route=type==='classificazione'?'suddivisione':type==='mappa'?'sessione?mappa=1':type==='stella'?'stella:'+theme:'tavolo';window.CorsoLabEsempio?.(chosen,route);return;}
 }
 if(['atlante','quaderno','simulazione'].includes(type)){
  bridgeBookmark(btn,'page');W.navigate(type==='simulazione'?'simulazione':type);
  if(type==='simulazione')window.CorsoSimulazione10?.open?.();bridgeUpdateReturn();return;
 }
 bridgeBookmark(btn,'lab');
 const scenario=(name,route)=>window.CorsoLabEsempio?.(name,route);
 if(['emanuela','matteo','roberta','barbara','michela','giuseppina'].includes(type)){scenario(type,'tavolo');return;}
 const caseLesson=(U.lesson>=46&&U.lesson<=57)||U.lesson===66;
 if(type==='mappa'&&caseLesson){scenario('emanuela','sessione?mappa=1');return;}
 if(type==='classificazione'&&caseLesson){scenario('emanuela','suddivisione');return;}
 if(type==='tavolo'&&caseLesson&&/Emanuela/i.test(btn.parentElement?.previousElementSibling?.textContent||'')){scenario('emanuela','tavolo');return;}
 // Lezioni 58–60: gli stessi Arcani, l’ordine e la scelta dello schema dell’atelier attivo.
 if(U.lesson===35&&(type==='classificazione'||type==='mappa')){const grp=['P','N','T'][Math.max(0,Math.min(2,Number(progress(35).arc24Voice)||0))];scenario('luna-'+grp,type==='mappa'?'sessione?mappa=1':'suddivisione');return;}
 if(type==='tavolo'&&bridgeOpenLessonScene('tavolo'))return;
 if(type==='stella'){
  const theme=s217ResolveTheme(btn);
  if(!theme){s217RequestStarTheme(btn);return;}
  if((U.lesson>=46&&U.lesson<=57)||U.lesson===66){window.CorsoLabEsempio?.('emanuela','stella:'+theme);return;}
  const found=host.querySelector('#st-atelier-wrapper [data-arc24-star][data-arc24-cards]');
  if(found&&found.dataset.arc24Star===theme){window.CorsoLabStudio?.('stella',theme,found.dataset.arc24Cards);return;}
  s217RequestStarTheme(btn);return;
 }
 const routes={tavolo:'tavolo',classificazione:'classificazione',lavagna:'lavagna',fasi:'fasi',rapporto:'rapporto',mappa:'mappa'};
 window.CorsoLabGo?.(routes[type]||'tavolo');
}
// Gli eventi del percorso sono intercettati prima dei vecchi gestori, che
// continuano a governare le esperienze approvate.
host.addEventListener('click',event=>{
 const btn=event.target.closest('button');if(!btn)return;
 // Tutti i punti di ingresso al Tavolo confluiscono nel selettore con la memoria corretta.
 const directLab=btn.dataset.x==='open-page'&&btn.dataset.page==='laboratorio';
 const exercise=btn.dataset.x==='open-lab'&&(btn.dataset.lab==='tavolo'||!btn.dataset.lab);
 const nativeScene=btn.dataset.arc24Launch==='tavolo'||btn.dataset.arc26Scenario&&(!btn.dataset.arc26Route||btn.dataset.arc26Route==='tavolo');
 const otherTable=btn.dataset.s220Tool==='tavolo'||btn.dataset.c215==='lab'&&(!btn.dataset.c215Route||btn.dataset.c215Route==='tavolo');
 const viaBridge=btn.dataset.bridgeTool==='tavolo';
 const viaMenu=btn.dataset.s217==='tavolo'||btn.dataset.s217==='scene'||btn.dataset.s217==='libero';
 const viaCase=btn.dataset.c215==='free'&&(!btn.dataset.c215Route||btn.dataset.c215Route==='tavolo');
 if(directLab||exercise||nativeScene||otherTable||viaBridge||viaMenu||viaCase){
  event.preventDefault();event.stopImmediatePropagation();
  const free=btn.dataset.s217==='libero'||viaCase&&btn.dataset.c215==='free';
  bridgeBookmark(btn,'table284');
  const seed=String(btn.dataset.arc24Cards||'').split(',').filter(Boolean).map(Number);
  const cards=seed.length&&seed.length===new Set(seed).size&&seed.every(n=>Number.isInteger(n)&&n>=0&&n<=21)?seed:[];
  window.CorsoTable263?.open?.(free?'lab':'lesson',U.lesson,cards);
  return;
 }
 if(btn.dataset.x==='bridge-open'){
  event.preventDefault();event.stopImmediatePropagation();bridgeOpen(btn);return;
 }
 if(btn.dataset.x==='bridge-return'){
  event.preventDefault();event.stopImmediatePropagation();bridgeReturn();return;
 }
 if(btn.dataset.x==='open-source'||btn.dataset.simpleBook){bridgeBookmark(btn,'manual');return;}
 if(btn.dataset.arc26Scenario||btn.hasAttribute('data-arc24-launch')||btn.hasAttribute('data-arc24-star')){bridgeBookmark(btn,'lab');return;}
 if(btn.dataset.x==='open-lab'||btn.dataset.atlasTool){bridgeBookmark(btn,'lab');return;}
 if(btn.dataset.x==='open-sim'){bridgeBookmark(btn,'page');return;}
 if(btn.dataset.x==='open-page'){bridgeBookmark(btn,'page');return;}
},true);
// La barra del Laboratorio viene aggiunta dopo questo script: listener delegato.
// Il rientro avviene dopo la chiusura dell'overlay (non prima).
document.addEventListener('click',event=>{
 if(bridgeState.mode==='lab'&&event.target.closest('#course17-lab-close,#course18-exit-lab')){
  requestAnimationFrame(bridgeReturn);
 }
},true);
window.addEventListener('keyup',event=>{if(event.key==='Escape'&&bridgeState.mode==='lab'&&document.getElementById('course17-lab')?.hidden)bridgeReturn()});
const floatBack=document.createElement('button');floatBack.type='button';floatBack.id='bridge-floating-return';floatBack.hidden=true;floatBack.textContent='← Riprendi la lezione';
floatBack.addEventListener('click',bridgeReturn);document.body.append(floatBack);
const pdfToolbar=document.querySelector('#pdf-dialog .viewer-toolbar');
if(pdfToolbar){const back=document.createElement('button');back.type='button';back.id='bridge-pdf-return';back.hidden=true;back.textContent='← Riprendi la lezione';back.addEventListener('click',()=>{document.getElementById('pdf-close')?.click();bridgeReturn();});pdfToolbar.append(back);}
document.getElementById('pdf-dialog')?.addEventListener('close',()=>{if(bridgeState.mode==='manual')bridgeReturn()});
new MutationObserver(bridgeUpdateReturn).observe(document.getElementById('page-studio'),{attributes:true,attributeFilter:['class']});


/* 2.16 / Step 1: introduzione didattica omogenea e lettura per tappe.
   Le 80 lezioni originali, gli strumenti e i dati non vengono riscritti. */
function s216UpgradeReading(d){
 const article=host.querySelector('#did-reading > .studio-fulltext');
 if(!article||d.id<63)return;
 const sections=[...article.children].filter(el=>el.matches('section.reading'));
 if(!sections.length)return;
 const nav=document.createElement('div');nav.className='s216-section-toolbar';
 nav.innerHTML='<div><strong>Approfondimenti originali, a tua scelta</strong><small>Le fonti restano integrali, ma non interrompono la parte pratica della lezione.</small></div><button type="button" data-x="s216-all-sections" aria-expanded="false">Espandi tutte</button>';
 sections[0].before(nav);
 sections.forEach((section,i)=>{
  const title=section.querySelector('h3,h4,.source-head strong,.source-head')?.textContent?.replace(/\s+/g,' ').trim()||('Approfondimento '+(i+1));
  const details=document.createElement('details');details.className='s216-reading-step';
  details.id='s216-reading-'+d.id+'-'+i;details.open=i===0&&sections.length>1;
  const summary=document.createElement('summary');summary.className='s216-step-summary';
  summary.innerHTML='<span class="s216-step-index">'+String(i+1).padStart(2,'0')+'</span><span class="s216-step-label">'+X(title.slice(0,120))+'</span><span class="s216-step-chevron" aria-hidden="true">⌄</span>';
  section.before(details);details.append(summary,section);
  const original=section.querySelector('.source-original');
  if(original){
   const manual=section.querySelector('.source-head')?.textContent?.replace(/\s+/g,' ').trim()||'manuale';
   const more=document.createElement('details');more.className='s216-original-excerpt';more.id='s216-source-'+d.id+'-'+i;
   const label=document.createElement('summary');label.textContent='Consulta l’estratto integrale · '+manual.slice(0,90);
   original.before(more);more.append(label,original);
  }
 });
}
host.addEventListener('click',e=>{
 const b=e.target.closest('button[data-x]');if(!b)return;
 const cmd=b.dataset.x;
 if(!['s216-show-atelier','s216-start-reading','s216-all-sections'].includes(cmd))return;
 e.preventDefault();e.stopImmediatePropagation();
 if(cmd==='s216-show-atelier'){
  const target=host.querySelector('#st-atelier-wrapper');
  if(target){target.open=true;requestAnimationFrame(()=>target.scrollIntoView({behavior:'smooth',block:'start'}));}
  return;
 }
 if(cmd==='s216-start-reading'){
  const target=host.querySelector('#did-reading');
  if(target){target.open=true;requestAnimationFrame(()=>target.scrollIntoView({behavior:'smooth',block:'start'}));}
  return;
 }
 const group=[...host.querySelectorAll('.s216-reading-step')];
 const allOpen=group.every(x=>x.open);
 group.forEach(x=>x.open=!allOpen);
 b.textContent=allOpen?'Espandi tutte':'Riduci alle tappe';b.setAttribute('aria-expanded',String(!allOpen));
},true);


/* 2.17 — Step 2: 80 lezioni ↔ strumenti nativi, con contenuto verificabile.
   Il corso non genera polarità, archetipi o interpretazioni aggiuntive. */
const S217_THEMES=[['','Scegli un nucleo per la Stella…'],['se','Sé'],['ombra','Ombra'],['persona','Persona'],['madre','Grande Madre'],['padre','Padre'],['fanciullo','Fanciullo'],['saggio','Vecchio Saggio'],['eroe','Eroe'],['eros','Eros'],['logos','Logos'],['opposti','Principio degli opposti'],['tempo','Tempo'],['trasformazione','Trasformazione']];
const S217_THEME_BY_LESSON={36:'ombra',37:'madre',38:'saggio',39:'eros',40:'se',48:'madre',49:'ombra',50:'se',51:'persona',52:'se',53:'ombra',54:'tempo',55:'se'};
const s217ThemeOptions=(selected,allowed)=>S217_THEMES.filter(([value])=>!value||!allowed||allowed.has(value)).map(([value,label])=>`<option value="${value}" ${value===selected?'selected':''}>${X(label)}</option>`).join('');
function s217ArcanoScene(id){const card=id-11;return {id:'lezione-'+id+'-arcano',title:'Lezione '+id+' · '+NAMES[card],topic:'Osservazione guidata di '+NAMES[card],source:'Arcano raffigurato in questa lezione: nessuna polarità o diagnosi attribuita.',groups:{},cards:[card]};}
function s217StudyScene(id,ids,title){return {id:'lezione-'+id+'-schema',title:'Lezione '+id+' · '+title,topic:'Osservazione e relazione fra Arcani',source:'Carte effettivamente indicate nello schema didattico; polarità non assegnate.',groups:{},cards:ids};}
function s217Cases(id){
 if(id>=46&&id<=55||id===66||id===76)return [['emanuela','Emanuela']];
 if(id===63)return [['beatrice-scheda','Beatrice · scheda'],['beatrice-colloquio','Beatrice · colloquio']];
 if(id===67)return [['matteo','Matteo'],['roberta','Roberta']];
 if(id===68)return [['barbara','Barbara'],['michela','Michela']];
 if(id===69)return [['giuseppina','Giuseppina']];
 if(id===70)return [['elena','Elena']];
 if(id===72)return [['narrazione-tre-scene','Tre scene narrative']];
 if(id===73)return [[c215SceneCase('narrativa-73'),'Scena narrativa']];
 if(id===75)return [[c215SceneCase('narrativa-75'),'Narrazione scelta']];
 if(id===77||id===78)return [[C215_ARI,'Arianna · esercitazione']];
 if(id===79)return [[C215_EXAM,'Tommaso · esame']];
 if(id===35)return [['luna-'+['P','N','T'][Math.min(2,Math.max(0,Number(progress(35).arc24Voice)||0))],'La Luna · polarità scelta']];
 return [];
}
function s217ScenarioValue(id){const cases=s217Cases(id);if(!cases.length)return null;const box=host.querySelector('#s217-case-select');const raw=box?.value;const which=cases.find((_,k)=>String(k)===raw)||cases[0];return which[0];}
function s217ResolveTheme(btn){const t=String(btn?.dataset?.bridgeTheme||'').toLowerCase().replace('sé','se');if(S217_THEMES.some(x=>x[0]===t)&&t)return t;const sel=host.querySelector('#s217-lesson-star');return sel?.value||'';}
function s217RequestStarTheme(btn){const box=host.querySelector('#s217-context');const sel=host.querySelector('#s217-lesson-star');if(box&&sel){box.scrollIntoView({block:'center',behavior:'smooth'});sel.focus({preventScroll:true});const tip=box.querySelector('.s217-context-help');if(tip)tip.textContent='Seleziona prima un nucleo archetipico: la Stella non è la Mappa 3D.';return;}bridgeShowExperience(btn);}
function s217Button(action,label,extra=''){return `<button type="button" class="s217-tool" data-s217="${action}" ${extra}>${X(label)}</button>`;}
function s217Install(d){
 if(d.id>=11&&d.id<=32)return;
 const brief=host.querySelector('#did-focus');if(!brief)return;
 const cases=s217Cases(d.id),pair=d.id>=11&&d.id<=32,scheme=d.id>=58&&d.id<=60;
 const nativeScenes=[...host.querySelectorAll('#st-atelier-wrapper [data-arc24-launch="tavolo"][data-arc24-cards]')].filter(b=>/^(?:\d{1,2},)*\d{1,2}$/.test(b.dataset.arc24Cards||''));
 const nativeStars=[...host.querySelectorAll('#st-atelier-wrapper [data-arc24-star][data-arc24-cards]')];
 const isArchetype=d.id>=36&&d.id<=40;
 const classified=cases.length&&cases.some(([p])=>typeof p==='string'?!['narrazione-tre-scene'].includes(p):Object.keys(p.groups||{}).length>0);
 const hasScene=cases.length>0||pair||nativeScenes.length>0;
 const allowed=classified?null:new Set(nativeStars.map(b=>b.dataset.arc24Star));
 const requested=progress(d.id).course252Star||S217_THEME_BY_LESSON[d.id]||'';
 const theme=allowed&&!allowed.has(requested)?(allowed.values().next().value||''):requested;
 let buttons=[];
 if(hasScene){buttons.push(s217Button('tavolo','Tavolo predisposto'));}
 if(classified){buttons.push(s217Button('mappa','Mappa viva 3D'));}
 if(classified||nativeStars.length){buttons.push(s217Button('stella','Stella archetipica'));}
 if(isArchetype&&nativeStars.length){buttons.push(s217Button('stella-atelier','Esplora le Stelle previste dall’atelier'));}
 if(d.id>=11&&d.id<=40||d.id<=10){buttons.push(s217Button('atlante','Consulta l’Atlante'));}
 if(d.id>=41&&d.id<=80||pair){buttons.push(s217Button('quaderno','Quaderno per gli appunti'));}
 if(d.id>=58&&d.id<=60||d.id===75){buttons.push(s217Button('lavagna','Apri Lavagna'));}
 if(d.id===80){buttons.push(s217Button('libero','Laboratorio personale'));}
 buttons.push(s217Button('atelier','Vai all’atelier della lezione'));
 let caseSelector='';
 if(cases.length>1){const stored=progress(d.id).s217CaseIndex;const index=stored!==undefined?Math.min(cases.length-1,Math.max(0,Number(stored)||0)):(d.id===63||d.id===67?Math.min(1,Number(progress(d.id).c214Tab)||0):d.id===68?Math.min(1,Math.floor((Number(progress(d.id).c214Tab)||0)/2)):0);
  caseSelector=`<label class="s217-select-label">Caso da esplorare<select id="s217-case-select">${cases.map(([v,t],i)=>`<option value="${i}" ${i===index?'selected':''}>${X(t)}</option>`).join('')}</select></label>`;
 }
 let sceneChoices='';
 if(nativeScenes.length){sceneChoices='<div class="s217-scene-options"><span>Apri direttamente lo schema:</span>'+nativeScenes.slice(0,6).map((b,i)=>s217Button('scene',b.dataset.arc24Scene||('Schema '+(i+1)),`data-s217-index="${i}"`)).join('')+'</div>';}
 const chooser=(classified||nativeStars.length)?`<label class="s217-select-label">Stella archetipica<select id="s217-lesson-star">${s217ThemeOptions(theme,allowed)}</select></label>`:'';
 const mode=cases.length?'Caso preconfigurato':pair?'Arcano predisposto sul Tavolo':nativeScenes.length?'Schemi della lezione':'Strumenti di approfondimento';
 const descr=cases.length?'Le carte e le polarità sono quelle del caso o della esercitazione; i dati mancanti non vengono inventati.':pair?'L’Arcano si apre già disposto sul Tavolo, senza una polarità attribuita.':nativeScenes.length?'Ogni schema apre soltanto le carte previste dalla consegna.':'Scegli lo strumento utile: gli esercizi restano nel corso, senza aprire Tavoli fittizi.';
 const panel=document.createElement('section');panel.id='s217-context';panel.className='s217-context';panel.dataset.bridgeAnchor='s217-context-'+d.id;panel.dataset.s217Point='true';panel.setAttribute('aria-label','Laboratorio collegato a questa lezione');
 panel.innerHTML=`<div class="s217-context-head"><span>LABORATORIO DELLA LEZIONE</span><strong>${X(mode)}</strong><small>${X(descr)}</small></div><div class="s217-context-controls">${caseSelector}${chooser}</div><div class="s217-toolrow">${buttons.join('')}</div>${sceneChoices}<p class="s217-context-help" role="status">Torna qui dal Laboratorio senza perdere il punto della lettura. La configurazione dimostrativa resta separata dai dati personali.</p>`;
 const more=document.createElement('details');more.className='s229-extra';more.id='did-tools';
 const title=document.createElement('summary');title.textContent='Altri strumenti facoltativi';
 more.append(title,panel); (host.querySelector("#st-atelier-wrapper")||brief).after(more);
}
function s217Launch(btn){
 const act=btn.dataset.s217,lesson=U.lesson,scene=s217ScenarioValue(lesson),selected=host.querySelector('#s217-lesson-star')?.value||'';
 const nativeScenes=[...host.querySelectorAll('#st-atelier-wrapper [data-arc24-launch="tavolo"][data-arc24-cards]')].filter(b=>/^(?:\d{1,2},)*\d{1,2}$/.test(b.dataset.arc24Cards||''));
 if(act==='atelier'||act==='stella-atelier'){if(act==='stella-atelier'){const a=host.querySelector('#st-atelier-wrapper [data-arc24-star]');for(let parent=a?.parentElement;parent&&parent!==host;parent=parent.parentElement){if(parent instanceof HTMLDetailsElement)parent.open=true;}if(a)requestAnimationFrame(()=>a.scrollIntoView({block:'center',behavior:'smooth'}));return;}bridgeShowExperience(btn);return;}
 if(act==='atlante'||act==='quaderno'){bridgeBookmark(btn,'page');W.navigate(act);bridgeUpdateReturn();return;}
 if(act==='libero'){bridgeBookmark(btn,'lab');window.CorsoLabGo?.('tavolo');return;}
 if(act==='stella'&&!selected){s217RequestStarTheme(btn);return;}
 if(act==='scene'){
  const b=nativeScenes[Number(btn.dataset.s217Index)||0];if(!b)return;
  const ids=b.dataset.arc24Cards.split(',').map(Number);
  if(!ids.length||ids.some(x=>!Number.isInteger(x)||x<0||x>21)||new Set(ids).size!==ids.length)return;
  bridgeBookmark(btn,'lab');window.CorsoLabEsempio?.(s217StudyScene(lesson,ids,b.dataset.arc24Scene||'Schema del metodo'),'tavolo');return;
 }
 if(scene){bridgeBookmark(btn,'lab');const route=act==='mappa'?'sessione?mappa=1':act==='stella'?'stella:'+selected:act==='lavagna'?'studio':'tavolo';window.CorsoLabEsempio?.(scene,route);return;}
 if(lesson>=11&&lesson<=32&&act==='tavolo'){bridgeBookmark(btn,'lab');window.CorsoLabEsempio?.(s217ArcanoScene(lesson),'tavolo');return;}
 if(nativeScenes.length&&act==='tavolo'){const b=nativeScenes[0];const ids=b.dataset.arc24Cards.split(',').map(Number);bridgeBookmark(btn,'lab');window.CorsoLabEsempio?.(s217StudyScene(lesson,ids,b.dataset.arc24Scene||'Schema didattico'),'tavolo');return;}
 if(act==='stella'){
  const star=[...host.querySelectorAll('#st-atelier-wrapper [data-arc24-star][data-arc24-cards]')].find(b=>b.dataset.arc24Star===selected);
  if(star){bridgeBookmark(btn,'lab');window.CorsoLabStudio?.('stella',selected,star.dataset.arc24Cards);return;}
  const tip=host.querySelector('.s217-context-help');if(tip)tip.textContent='Questo nucleo non è disponibile per l’esercitazione corrente.';return;
 }
 if(act==='lavagna'){bridgeBookmark(btn,'lab');window.CorsoLabGo?.('lavagna');return;}
 if(act==='tavolo'){bridgeShowExperience(btn);return;}
}
host.addEventListener('click',event=>{const b=event.target.closest('button[data-s217]');if(!b||!host.contains(b))return;event.preventDefault();event.stopImmediatePropagation();s217Launch(b);},true);
host.addEventListener('change',event=>{
 if(event.target?.id==='s217-lesson-star'){saveSection(U.lesson,{course252Star:event.target.value});return;}
 if(event.target?.id==='s217-case-select'){saveSection(U.lesson,{s217CaseIndex:Math.max(0,Number(event.target.value)||0)});}},true);

// 2.18 / Step 3: mappa editoriale individuale delle 80 lezioni (non raccomandazioni automatiche).
const RELATED_STUDY_218={"1":[[2,"Origini","Distingui i Trionfi dai Tarocchi successivi"],[4,"Verifica storica","Confronta i documenti antichi con le letture esoteriche tarde"],[5,"Metodo","Scopri come un’immagine storica diventa uno stimolo proiettivo"],[3,"Iconografia","Osserva che cosa rimane riconoscibile nel mazzo Conver"]],"2":[[1,"Fonti","Riparti dalle attestazioni più antiche"],[3,"Immagini","Confronta gli elementi iconografici con il mazzo Conver"],[33,"Confronto","Esamina coppie di figure senza assegnare significati rigidi"]],"3":[[2,"Tradizione","Collega le carte Conver alla storia dei Trionfi"],[11,"Osservazione","Applica la lettura dei dettagli al Matto"],[35,"Pratica","Sperimenta racconti diversi partendo dalla stessa immagine"]],"4":[[1,"Documenti","Separa la storia materiale dalle interpretazioni posteriori"],[9,"Confronto","Distingui gli approcci psicologici dalla divinazione"],[5,"Metodo","Comprendi il passaggio a un lavoro non predittivo"]],"5":[[6,"Fondamenti","Osserva come una persona attribuisce significato all’immagine"],[35,"Esperienza","Confronta tre racconti possibili della stessa carta"],[41,"Conduzione","Scopri come presentare il metodo senza promettere risposte"],[43,"Pratica","Prova la consegna libera P/N/T"]],"6":[[7,"Psicologia","Distingui osservazione e attribuzione secondo Freud"],[9,"Confronto","Metti a confronto stimoli ambigui e narrazioni"],[35,"Esperienza","Verifica come la stessa carta suscita racconti diversi"]],"7":[[6,"Fondamenti","Rivedi il ruolo dell’attenzione e dell’attribuzione"],[10,"Limiti","Evita deduzioni psicologiche non sostenute dai dati"],[36,"Archetipi","Esplora Persona e Ombra senza trasformarle in diagnosi"]],"8":[[36,"Archetipi","Incontra Persona e Ombra nella pratica"],[40,"Approfondimento","Collega il Sé alle immagini di tempo e destino"],[51,"Procedura","Passa dalle associazioni a una mappa motivata"],[55,"Restituzione","Impara a presentare le ipotesi senza imporle"]],"9":[[6,"Confronto","Ritorna al ruolo delle percezioni individuali"],[10,"Limiti","Chiarisci le differenze rispetto ai test clinici"],[56,"Colloquio","Allena domande che lasciano parlare il Postulante"]],"10":[[9,"Fondamenti","Riprendi analogie e differenze con i test proiettivi"],[44,"Etica","Esercita il non-giudizio nella scelta"],[60,"Sicurezza","Riconosci quando occorre sospendere il lavoro"]],"11":[[12,"Arcano vicino","Confronta il cammino con gli strumenti del Bagatto"],[20,"Contrasto","Confronta il movimento del Matto con la pausa dell’Eremita"],[34,"Narrazione","Segui la progressione del Viaggio del Matto"],[73,"Racconto","Metti a confronto narrazione e analisi tecnica"]],"12":[[14,"Confronto","Distingui iniziativa e creatività"],[15,"Contrasto","Osserva differenze tra fare e governare"],[58,"Schema","Porta gli strumenti simbolici in un abbinamento"]],"13":[[20,"Contrasto","Confronta silenzio e ricerca interiore"],[29,"Immagini","Distingui attesa e ambiguità della Luna"],[36,"Archetipi","Valuta le proiezioni della Persona e dell’Ombra"]],"14":[[15,"Confronto","Confronta creatività e struttura"],[37,"Archetipi","Approfondisci le figure della cura e dell’autorità"],[68,"Caso","Esamina la trasformazione nel caso di Barbara e Michela"]],"15":[[19,"Confronto","Confronta controllo e senso di giustizia"],[37,"Archetipi","Ragiona sulle figure paterne e di accudimento"],[69,"Caso","Osserva come il tema paterno emerge senza essere presupposto"]],"16":[[17,"Confronto","Esamina autorità e scelta personale"],[37,"Archetipi","Collega la figura normativa al Padre archetipico"],[42,"Colloquio","Impara a delimitare l’obiettivo di una seduta"]],"17":[[21,"Contrasto","Confronta scelta e imprevisto"],[39,"Archetipi","Esplora desiderio, Eros e Logos"],[58,"Schema","Metti in relazione due carte in uno schema guidato"]],"18":[[11,"Contrasto","Confronta direzione e libertà del Matto"],[22,"Confronto","Distingui spinta e padronanza dell’impulso"],[67,"Caso","Osserva autonomia e controllo in Matteo e Roberta"]],"19":[[15,"Confronto","Metti a confronto regola e potere"],[25,"Contrasto","Distingui misura ed equilibrio da giudizio"],[53,"Metodo","Impara a graduare il peso delle ipotesi"]],"20":[[13,"Confronto","Rivedi riservatezza e attesa nella Papessa"],[23,"Contrasto","Metti in dialogo pausa e sospensione"],[38,"Archetipi","Esplora la figura del Vecchio Saggio"]],"21":[[24,"Confronto","Distingui mutamento ciclico e taglio definitivo"],[27,"Contrasto","Confronta cambiamento graduale e rottura"],[40,"Archetipi","Esplora Destino, Tempo e Sé"]],"22":[[18,"Confronto","Distingui padronanza interiore e avanzamento"],[25,"Contrasto","Confronta contenimento e armonizzazione"],[38,"Archetipi","Ragiona sulla figura dell’Eroe"]],"23":[[20,"Confronto","Confronta pausa scelta e immobilità"],[26,"Contrasto","Esamina i legami che limitano il movimento"],[57,"Metodo","Collega una scena simbolica all’esperienza reale"]],"24":[[27,"Confronto","Distingui fine di un ciclo e crollo improvviso"],[28,"Contrasto","Esamina le risorse dopo il cambiamento"],[68,"Caso","Osserva come due persone raccontano la trasformazione"]],"25":[[19,"Confronto","Distingui misurazione e giudizio"],[30,"Confronto","Valuta due diverse immagini di armonia"],[64,"Cura","Impara a gestire un coinvolgimento emotivo intenso"]],"26":[[17,"Confronto","Confronta desiderio e vincolo"],[36,"Archetipi","Esplora la dimensione dell’Ombra senza patologizzarla"],[62,"Dialogo","Allena risposte a letture superstiziose"]],"27":[[21,"Confronto","Metti a confronto rottura e ciclicità"],[24,"Confronto","Distingui ciò che finisce da ciò che crolla"],[68,"Caso","Osserva le trasformazioni di Barbara e Michela"]],"28":[[30,"Confronto","Confronta fiducia e chiarezza"],[25,"Risorse","Esplora gesti di riequilibrio"],[74,"Narrazione","Confronta il simbolo con i racconti delle emozioni"]],"29":[[13,"Contrasto","Distingui silenzio e incertezza"],[26,"Confronto","Confronta ambivalenza e vincolo"],[61,"Caso","Esercita domande con un Postulante iperrazionale"]],"30":[[28,"Confronto","Metti a confronto due immagini di luce e apertura"],[32,"Chiusura","Distingui benessere e compimento"],[66,"Caso","Rileggi il gruppo delle Positive di Emanuela"]],"31":[[16,"Confronto","Esamina guida e richiamo all’autorità"],[21,"Contrasto","Confronta chiamata e cambiamento non scelto"],[76,"Metodo","Segui tutti i momenti della seduta"]],"32":[[11,"Viaggio","Ritorna all’inizio del cammino del Matto"],[35,"Esperienza","Costruisci racconti diversi senza una conclusione obbligata"],[80,"Autonomia","Rivedi ciò che il Laboratorio permette di esplorare"]],"33":[[19,"Opposti","Confronta regola e misura"],[39,"Archetipi","Esamina il principio degli opposti"],[58,"Schema","Costruisci relazioni tra Arcani"],[52,"Mappa","Osserva come le coppie si collegano ai nuclei"]],"34":[[11,"Inizio","Ritrova il Matto nel percorso simbolico"],[32,"Conclusione","Rileggi il Mondo come tappa, non responso"],[73,"Narrazione","Esamina le tecniche dei racconti del Viaggio"]],"35":[[6,"Psicologia","Rivedi come nasce un’associazione personale"],[43,"Procedura","Metti alla prova la libertà nella classificazione"],[56,"Dialogo","Allena domande aperte senza significati prescritti"]],"36":[[13,"Arcano","Rileggi la riservatezza attraverso la Papessa"],[26,"Arcano","Confronta legami e aspetti d’ombra"],[52,"Mappa","Esplora i nuclei su una configurazione archetipica"],[63,"Caso","Esamina le resistenze senza etichettare la persona"]],"37":[[14,"Arcano","Confronta figure di espressione e creazione"],[15,"Arcano","Rileggi struttura e autorità"],[69,"Caso","Esamina la distinzione tra figura paterna e storia personale"]],"38":[[11,"Arcano","Confronta il viandante con la figura dell’Eroe"],[20,"Arcano","Rileggi la guida silenziosa dell’Eremita"],[68,"Caso","Analizza due modi di affrontare il cambiamento"]],"39":[[17,"Arcano","Torna alle immagini della scelta"],[19,"Arcano","Confronta il peso della regola e della relazione"],[57,"Metodo","Allena il ponte dal simbolo alla vita quotidiana"]],"40":[[8,"Teoria","Rivedi il Sé e l’individuazione in Jung"],[21,"Arcano","Confronta immagini di tempo e ciclicità"],[54,"Mappa","Osserva il ruolo dei temi e dei quattro assi"]],"41":[[42,"Colloquio","Trasforma un tema generico in domanda esplorabile"],[43,"Procedura","Prepara la consegna P/N/T"],[60,"Sicurezza","Impara a riconoscere quando fermarsi"]],"42":[[41,"Preparazione","Rivedi confini e alleanza di lavoro"],[54,"Mappa","Collega il tema dichiarato ai nuclei"],[57,"Dialogo","Passa dall’immagine alla realtà"],[76,"Sintesi","Usa il tema come filo dell’intera seduta"]],"43":[[44,"Conduzione","Proteggi la libertà di scelta"],[46,"Caso","Osserva la classificazione completa di Emanuela"],[77,"Prova","Conduci la consegna in una esercitazione assistita"]],"44":[[10,"Etica","Rivedi i limiti dell’inferenza proiettiva"],[45,"Osservazione","Distingui risonanze ed esitazioni"],[62,"Dialogo","Allena una risposta non giudicante allo scetticismo"]],"45":[[35,"Fondamenti","Ricorda che una carta ammette racconti differenti"],[47,"Osservazione","Distingui tempi e segnali osservati"],[53,"Ipotesi","Impara a motivare carte chiave e fiducia"]],"46":[[47,"Osservazione","Esamina tempi ed esitazioni del caso"],[48,"Gruppi","Riconosci i temi fra le Positive"],[52,"Mappa viva","Esplora i nuclei attivati dalla stessa classificazione"],[66,"Rilettura","Rivedi Emanuela con competenze più avanzate"]],"47":[[45,"Fondamenti","Distingui risonanza e comportamento osservabile"],[53,"Ipotesi","Evita di trasformare il tempo in un verdetto"],[66,"Caso","Confronta le osservazioni con la rilettura di Emanuela"]],"48":[[49,"Confronto","Esamina anche le Negative dello stesso caso"],[50,"Sintesi","Confronta i tre gruppi senza gerarchie di valore"],[52,"Mappa","Osserva come le Positive partecipano ai nuclei"]],"49":[[48,"Confronto","Esamina le risorse dichiarate fra le Positive"],[58,"Schema","Costruisci un ponte fra risorse e difficoltà"],[64,"Conduzione","Impara a gestire emozioni complesse senza forzarle"]],"50":[[41,"Distinzione","Rivedi il significato del setting"],[51,"Procedura","Passa dai tre gruppi alle ipotesi archetipiche"],[66,"Caso","Ricomponi il quadro integrale di Emanuela"]],"51":[[52,"Strumento","Visualizza i dodici nuclei nella Mappa viva"],[53,"Verifica","Motiva carte chiave e grado di fiducia"],[54,"Tema","Collega i nuclei alla domanda della seduta"]],"52":[[33,"Confronto","Ritorna alle relazioni tra gli Arcani"],[36,"Archetipi","Esamina Persona e Ombra nelle connessioni"],[53,"Verifica","Distingui nuclei attivati e ipotesi"],[55,"Restituzione","Trasforma la mappa in dialogo, non in diagnosi"]],"53":[[45,"Fondamenti","Rivedi la risonanza come dato soggettivo"],[55,"Restituzione","Esercitati a presentare ipotesi provvisorie"],[66,"Caso","Confronta le tue ipotesi con Emanuela"]],"54":[[42,"Colloquio","Riformula correttamente il tema dichiarato"],[51,"Procedura","Ripercorri i passi della mappa"],[55,"Restituzione","Collega i risultati alla voce del Postulante"]],"55":[[53,"Controllo","Rivedi confidenza e carte chiave"],[62,"Dialogo","Evita di rispondere con verità preconfezionate"],[78,"Prova","Usa la mappa nella restituzione di una seduta"]],"56":[[42,"Preparazione","Ritorna alla definizione dell’obiettivo"],[57,"Ponte","Trasforma la risposta in esperienza concreta"],[62,"Colloquio","Allena risposte allo scetticismo"]],"57":[[35,"Fondamenti","Rivedi la pluralità dei significati personali"],[58,"Schemi","Dai forma al ponte fra due Arcani"],[71,"Linguaggio","Confronta una domanda aperta con una riformulazione permissiva"]],"58":[[55,"Restituzione","Usa lo schema senza trasformarlo in sentenza"],[59,"Schemi","Sperimenta Porta e chiave, Voce nascosta e Nodo e filo"],[60,"Schemi","Confronta le strutture con due strade e cicli"],[78,"Prova","Inserisci uno schema nella seduta assistita"]],"59":[[57,"Fondamenti","Collega l’immagine a una situazione reale"],[60,"Confronto","Confronta strutture narrative più complesse"],[75,"Scrittura","Usa le immagini come base di una narrazione originale"]],"60":[[58,"Fondamenti","Rivedi Ponte, Ostacolo e Specchio"],[74,"Narrazione","Esplora come una storia affronta diverse emozioni"],[78,"Pratica","Scegli e motiva uno schema nella seduta"]],"61":[[56,"Domande","Esercita domande brevi e non suggestive"],[62,"Confronto","Distingui razionalità e scetticismo"],[67,"Caso","Confronta le configurazioni di Matteo e Roberta"]],"62":[[4,"Storia","Distingui superstizione e uso simbolico"],[56,"Colloquio","Trasforma una richiesta predittiva in domanda aperta"],[65,"Resistenze","Esercitati su diverse risposte difficili"]],"63":[[44,"Conduzione","Ripassa il non-giudizio nelle resistenze"],[65,"Dialoghi","Prova le dieci situazioni guidate"],[75,"Revisione","Allena una narrazione senza attribuzioni rigide"]],"64":[[41,"Preparazione","Rivedi i confini del ruolo"],[62,"Colloquio","Confronta una richiesta problematica con un rinvio corretto"],[79,"Esame","Applica criteri di sospensione in autonomia"]],"65":[[61,"Confronto","Esamina il caso iperrazionale"],[62,"Confronto","Rileggi lo scetticismo e la richiesta di predizione"],[64,"Sicurezza","Impara a distinguere resistenza e crisi"]],"66":[[46,"Origine del caso","Rivedi la classificazione iniziale di Emanuela"],[52,"Mappa viva","Riapri la configurazione archetipica"],[55,"Restituzione","Prova a restituire i dati senza imporre un significato"],[78,"Applicazione","Porta le ipotesi in una seduta guidata"]],"67":[[61,"Colloquio","Confronta modalità analitiche e autonomia"],[68,"Casi","Esamina due ulteriori personalità documentate"],[53,"Verifica","Confronta la fiducia nelle ipotesi dei casi"]],"68":[[24,"Arcano","Ritorna al tema del cambiamento"],[27,"Arcano","Confronta trasformazione e rottura"],[67,"Casi","Distingui autonomia, razionalità e determinazione"]],"69":[[15,"Arcano","Confronta la figura dell’Imperatore"],[37,"Archetipi","Rivedi il nucleo paterno senza deduzioni automatiche"],[55,"Restituzione","Impara a formulare ipotesi da confermare"]],"70":[[29,"Arcano","Esplora paura e ambiguità nell’immagine della Luna"],[56,"Colloquio","Rivedi le domande aperte"],[64,"Sicurezza","Riconosci i limiti dell’attività rispetto alla clinica"]],"71":[[56,"Domande","Rivedi le domande non suggestive"],[57,"Ponte","Confronta ricalco e collegamento al vissuto"],[73,"Analisi","Individua le scelte linguistiche nei racconti"]],"72":[[71,"Fondamenti","Distingui le formulazioni ericksoniane dai repertori PNL"],[73,"Analisi","Passa dalla tecnica alla lettura commentata"],[75,"Scrittura","Costruisci una narrazione con criteri espliciti"]],"73":[[34,"Viaggio","Rileggi la progressione narrativa del Matto"],[71,"Tecnica","Esamina il linguaggio permissivo"],[74,"Emozioni","Confronta sette scene emotive"],[75,"Officina","Scrivi e rivedi una nuova scena"]],"74":[[25,"Arcano","Confronta una scena di equilibrio con le emozioni"],[29,"Arcano","Esplora incertezza e paura"],[72,"Tecniche","Individua la struttura narrativa usata nei racconti"]],"75":[[59,"Schemi","Scegli un abbinamento per la tua storia"],[71,"Linguaggio","Rivedi le formulazioni permissive"],[78,"Seduta","Verifica come la narrazione entra nella restituzione"]],"76":[[41,"Preparazione","Ripassa confini e alleanza"],[46,"Esempio","Rivedi una classificazione documentata"],[77,"Prova","Inizia la esercitazione assistita"],[80,"Revisione","Prepara il passaggio al Laboratorio autonomo"]],"77":[[43,"Consegna","Rivedi la classificazione senza suggerimenti"],[47,"Osservazione","Annota tempi e ripensamenti senza dedurre troppo"],[78,"Continuità","Prosegui sullo stesso caso didattico"],[79,"Autonomia","Confronta la prova assistita con l’esame"]],"78":[[52,"Mappa","Verifica la costruzione dei nuclei"],[55,"Restituzione","Formulane una sintesi provvisoria"],[79,"Esame","Conduci un nuovo caso senza suggerimenti"]],"79":[[76,"Procedura","Rivedi i passaggi della seduta"],[78,"Confronto","Confronta la prova assistita con quella autonoma"],[80,"Revisione","Esamina i limiti e gli errori del tuo lavoro"]],"80":[[65,"Dialogo","Ripassa le resistenze prima della pratica libera"],[75,"Scrittura","Rivedi la narrazione come strumento, non come responso"],[79,"Verifica","Ritorna all’esame pratico per confrontare i tuoi progressi"],[46,"Caso","Riconsidera un esempio documentato completo"]]};
const RELATED_STUDY_TAGS_218={};
function related218(id){
 const entries=RELATED_STUDY_218[id]||[];
 return `<section class="s218-related" id="s218-related" aria-label="Lezioni correlate facoltative"><div class="s218-related-head"><div><span class="s218-kicker">OLTRE QUESTA LEZIONE · PERCORSI FACOLTATIVI</span><h3>Continua a esplorare</h3><p>Scegli liberamente un argomento collegato. Il percorso principale e i tuoi appunti restano disponibili.</p></div><span class="s218-count">${entries.length} collegamenti</span></div><div class="s218-related-grid">${entries.map(([dest,kind,why])=>{const target=DATA.lessons[dest-1];return `<button type="button" class="s218-related-card" data-x="s218-related" data-val="${dest}" aria-label="Apri la lezione ${dest}: ${X(target.title)}"><span class="s218-card-meta"><span>LEZIONE ${String(dest).padStart(2,'0')}</span><em>${X(kind)}</em></span><strong>${X(target.title)}</strong><small>${X(why)}</small><span class="s218-card-arrow" aria-hidden="true">→</span></button>`}).join('')}</div><p class="s218-optional"><span aria-hidden="true">◇</span> Questi collegamenti non sono obbligatori e non modificano il completamento della lezione.</p></section>`;
}
function relatedBackBar218(){
 const trail=Array.isArray(record.relatedTrail218)?record.relatedTrail218:[];
 if(!trail.length)return '';
 const last=trail[trail.length-1];const origin=DATA.lessons[(Number(last.lesson)||1)-1];
 if(!origin)return '';
 return `<div class="s218-back-banner" role="navigation" aria-label="Ritorno alla lezione di partenza"><button type="button" data-x="s218-back">← Torna alla lezione ${String(last.lesson).padStart(2,'0')} · ${X(origin.title)}</button><span>Ritrovi il punto esatto da cui sei partito</span></div>`;
}
function relatedNavigate218(target){
 target=Number(target);
 if(!Number.isInteger(target)||target<1||target>80||target===U.lesson)return;
 const anchor=host.querySelector('#s218-related');
 const anchorTop=anchor?anchor.getBoundingClientRect().top+window.scrollY:0;
 const open=[...host.querySelectorAll('details[id][open]')].map(n=>n.id).slice(0,120);
 const trail=Array.isArray(record.relatedTrail218)?record.relatedTrail218:[];
 trail.push({lesson:U.lesson,scroll:Math.max(0,window.scrollY),relative:anchor?window.scrollY-anchorTop:null,open});
 record.relatedTrail218=trail.slice(-12);
 setCurrent(target);
}
function relatedReturn218(){
 const trail=Array.isArray(record.relatedTrail218)?record.relatedTrail218:[];
 if(!trail.length)return;
 const step=trail.pop();record.relatedTrail218=trail;
 if(!DATA.lessons[step.lesson-1])return;
 setCurrent(step.lesson);
 for(const id of step.open||[]){const node=document.getElementById(id);if(node?.tagName==='DETAILS')node.open=true;}
 const restore=()=>{
  const anchor=host.querySelector('#s218-related');
  const y=anchor&&Number.isFinite(step.relative)?anchor.getBoundingClientRect().top+window.scrollY+step.relative:step.scroll;
  window.scrollTo({top:Math.max(0,y),behavior:'instant'});
 };
 requestAnimationFrame(()=>requestAnimationFrame(restore));
 setTimeout(restore,160);
}

const DID_STUDY=JSON.parse(document.getElementById('did-study-data').textContent);
const DID_BOOKS={M:['metodo','Un metodo proiettivo'],I:['iniziare','Iniziare subito'],V:['viaggio','Il viaggio del Matto']};

function didLoadReading(d){
 const panel=host.querySelector('#did-reading');
 if(!panel||panel.dataset.loaded)return;
 panel.insertAdjacentHTML('beforeend',readingBody(d));
 panel.dataset.loaded='true';
}

const LONG_LESSONS=JSON.parse(document.getElementById('lesson-long-data').textContent);
const COURSE322_LECTURES = {"23": "\u003csection class=\"course322-lesson-expansion\" aria-label=\"Approfondimento applicativo\"\u003e\u003ch3\u003eUna domanda prima di una conclusione\u003c/h3\u003e\u003cp\u003ePensiamo a una persona che, prima di toccare la Giustizia, osserva a lungo la bilancia. La prende con due mani, la colloca fra le Positive e dice: «Vorrei riuscire a mettere ordine nelle cose». Il Tarologo annota tre dati differenti: l&#x27;attenzione alla bilancia, la collocazione positiva e le parole sul desiderio di ordine. Nessuno di questi elementi, da solo, dimostra che si sia attivato un archetipo determinato. La prima domanda utile riguarda proprio il significato personale di quell&#x27;ordine: «Quali cose, in questo momento, senti di voler mettere in ordine?». Se la persona risponde che pensa agli impegni familiari, la ricerca ha già preso una direzione diversa da quella che avrebbe avuto parlando di regole professionali. Dobbiamo continuare a seguire la risposta, non il nome della carta.\u003c/p\u003e\u003cp\u003eA questo punto può nascere una prima ipotesi. Le parole «regola», «misura», «confine», se ritornano anche davanti ad altre immagini, possono farci consultare il nucleo del Logos. Ma questo nucleo è una possibilità di organizzazione del nostro repertorio, non una proprietà che abbiamo scoperto nella persona. Il Tarologo non dirà: «Lei è dominato dal Logos». Potrà invece osservare: «Nelle ultime tre carte hai parlato di confini e di ordine. Mi chiedo se questi temi siano collegati per te». La differenza è decisiva: nella prima frase la conclusione viene imposta; nella seconda è offerta una domanda che può essere confermata, modificata o rifiutata.\u003c/p\u003e\u003cp\u003eAnche la classificazione merita attenzione. La Giustizia collocata fra le Positive potrebbe essere un punto di forza, un ideale o una necessità sentita come rassicurante. Fra le Negative potrebbe richiamare un&#x27;esperienza di giudizio, un conflitto con l&#x27;autorità o semplicemente una scena visivamente sgradita. Fra le Neutre potrebbe non provocare alcuna particolare risonanza. Non è la categoria che spiega la persona: è il racconto della persona che chiarisce, se possibile, perché quella categoria le è sembrata appropriata. Se cambierà collocazione durante il colloquio, annoteremo quando e dopo quali parole è avvenuto il cambiamento. Non trasformeremo il ripensamento in una prova automatica di conflitto interiore.\u003c/p\u003e\u003cp\u003eLa Mappa Viva, i nuclei e la Stella possono aiutare il Tarologo a non dimenticare i possibili legami tra immagini. Sullo schermo compariranno carte collegate allo stesso tema, e alcune potranno risultare assenti dal Tavolo. Questa rappresentazione non equivale alla testimonianza del Postulante. Prima di includere un collegamento nella restituzione, occorre tornare a due Arcani realmente discussi e chiedere che cosa la persona riconosca nell&#x27;accostamento. Se non riconosce nulla, registriamo che l&#x27;ipotesi non è stata confermata. Non cerchiamo un&#x27;altra frase abbastanza suggestiva da ottenerne l&#x27;assenso.\u003c/p\u003e\u003cp\u003eProva a mettere alla prova questo procedimento con il Bagatto e l&#x27;Imperatore. Immagina che il Postulante descriva nel primo «tante possibilità aperte» e nel secondo «la paura di sbagliare una scelta». Quale nucleo ti viene in mente? Scrivilo negli appunti, ma tienilo per te. Prima chiedi: «C&#x27;è qualcosa che collega, per te, la possibilità di cominciare e il timore di scegliere?». La risposta potrebbe parlare di lavoro, di famiglia o semplicemente di due immagini prive di relazione. In ciascuno dei tre casi il Tarologo ha lavorato correttamente, perché non ha confuso una proposta di esplorazione con un risultato già acquisito.\u003c/p\u003e\u003cp\u003eLa lezione si chiude con una distinzione da ricordare durante ogni seduta: osservazione, formulazione dell&#x27;ipotesi, domanda di verifica e restituzione non sono sinonimi. La prima riguarda ciò che vediamo o ascoltiamo; la seconda è un&#x27;operazione del Tarologo; la terza riconsegna la parola al Postulante; la quarta raccoglie soltanto quanto è stato effettivamente condiviso. Una buona lettura archetipica non è quella che riesce a dare un nome a ogni carta, ma quella che sa rinunciare a un nome quando la persona racconta altro.\u003c/p\u003e\u003c/section\u003e", "35": "\u003csection class=\"course322-lesson-expansion\" aria-label=\"Approfondimento applicativo\"\u003e\u003ch3\u003eQuando cambia il movimento\u003c/h3\u003e\u003cp\u003eConsidera un breve dialogo di esercitazione. Il Postulante indica la figura che scende e dice: «Quella mi mette a disagio». Il Tarologo non parla di sfortuna: «Che cosa ti disturba di quel movimento?». La risposta è: «Non riesce a fermarsi». A questo punto diventa pertinente chiedere se nella scena esista qualcuno capace di intervenire. Forse la persona immagina una ruota azionata da altri; forse un meccanismo che gira indipendentemente dalla volontà. Le due storie aprono domande diverse e nessuna autorizza a prevedere eventi futuri.\u003c/p\u003e\u003cp\u003eSe la Ruota viene accostata al Carro, domandiamo chi decida la direzione del movimento; se viene accostata alla Temperanza, possiamo chiedere quale ritmo il Postulante vorrebbe imprimere al gesto. Soltanto la sua risposta permette di capire se l&#x27;accostamento parla di adattamento, di perdita di controllo o di una possibilità da cogliere.\u003c/p\u003e\u003c/section\u003e", "36": "\u003csection class=\"course322-lesson-expansion\" aria-label=\"Approfondimento applicativo\"\u003e\u003ch3\u003eAscoltare due storie opposte\u003c/h3\u003e\u003cp\u003eImmagina un Postulante che ponga la Forza fra le Negative perché trova violento il gesto della donna. La tentazione di rassicurarlo, dicendo che la carta significa dominio degli istinti, sarebbe un modo per sottrargli la propria lettura. Il Tarologo può chiedere: «Chi dei due ti sembra più in difficoltà?». La persona potrebbe rispondere «il leone», e allora la domanda successiva riguarderà l&#x27;animale, non l&#x27;idea astratta di autocontrollo. Potrebbe invece rispondere «la donna, perché ha paura di mollare la presa». Anche qui si segue la scena che lui stesso ha raccontato.\u003c/p\u003e\u003cp\u003eL&#x27;eventuale collegamento a un nucleo archetipico nasce soltanto dopo questo passaggio. Una carta ricca di movimento non garantisce che il tema dell&#x27;Eroe sia pertinente; così come la presenza di un animale non impone un discorso sull&#x27;Ombra. La funzione del repertorio è offrire domande possibili, mai etichette definitive.\u003c/p\u003e\u003c/section\u003e", "37": "\u003csection class=\"course322-lesson-expansion\" aria-label=\"Approfondimento applicativo\"\u003e\u003ch3\u003eUna pausa che non va spiegata al posto dell’altro\u003c/h3\u003e\u003cp\u003eNel Tavolo una persona può lasciare l&#x27;Appeso fra le Neutre e poi scegliere di parlarne per prima. È un dato interessante: non perché riveli un conflitto nascosto, ma perché ci invita a domandare che cosa sia cambiato nel suo sguardo. «Prima questa carta ti lasciava indifferente; ora ti ci sei fermato. Quale dettaglio hai notato?». Il Postulante può dire che si è accorto delle mani dietro la schiena o del volto tranquillo. L&#x27;osservazione diventa una conversazione verificabile.\u003c/p\u003e\u003cp\u003eSe accosta l&#x27;Appeso al Carro, non dobbiamo annunciare che passerà dall&#x27;immobilità all&#x27;azione. Possiamo chiedere come i due personaggi potrebbero incontrarsi e quale dei due, secondo lui, avrebbe qualcosa da imparare dall&#x27;altro. È un esercizio di narrazione, non un pronostico.\u003c/p\u003e\u003c/section\u003e", "38": "\u003csection class=\"course322-lesson-expansion\" aria-label=\"Approfondimento applicativo\"\u003e\u003ch3\u003eRispettare una reazione intensa\u003c/h3\u003e\u003cp\u003eQuando l&#x27;Arcano senza nome viene scelto fra le Negative, il modo in cui reagiamo conta quanto le domande. Se il Postulante lo osserva in silenzio, non è necessario nominare la morte né parlare subito di rinascita. Possiamo restare sull&#x27;immagine: «Che cosa sta facendo questa figura?». Se la risposta è «sta ripulendo un terreno», soltanto allora potremo esplorare che cosa sia stato tolto e che cosa resti. Se invece dice «non voglio guardarla», la scelta va rispettata senza insistenze.\u003c/p\u003e\u003cp\u003eIn una restituzione corretta, il Tarologo non sostituisce la parola usata dall&#x27;altro con un&#x27;espressione più elegante o più drammatica. Se la persona ha raccontato un&#x27;interruzione, restituiremo quell&#x27;interruzione; se ha parlato di uno spazio liberato, potremo nominare lo spazio. Nessuno dei due racconti autorizza a predire una perdita o a diagnosticare una difficoltà psicologica.\u003c/p\u003e\u003c/section\u003e", "39": "\u003csection class=\"course322-lesson-expansion\" aria-label=\"Approfondimento applicativo\"\u003e\u003ch3\u003eQuando conta anche una goccia\u003c/h3\u003e\u003cp\u003eNel dialogo un Postulante osserva la Temperanza e dice: «Non lascia cadere niente». Il Tarologo può chiedere che cosa accadrebbe se una goccia andasse perduta. Qualcuno immaginerà un incidente irrilevante; qualcun altro descriverà un errore imperdonabile. È in questa differenza che si trova una possibile traccia da esplorare, non nel significato prestabilito della carta. La stessa immagine può parlare di cura, di precisione, di stanchezza o di un gesto che si ripete.\u003c/p\u003e\u003cp\u003eSe accostata alla Torre, la Temperanza potrebbe essere letta come un tentativo di riportare calma dopo un evento brusco. Ma può anche essere vissuta come un rallentamento fastidioso. Il Tarologo dovrà chiedere quale delle due scene la persona riconosca e potrà annotare l&#x27;ipotesi soltanto dopo la risposta.\u003c/p\u003e\u003c/section\u003e", "40": "\u003csection class=\"course322-lesson-expansion\" aria-label=\"Approfondimento applicativo\"\u003e\u003ch3\u003eLasciare libertà alla prima impressione\u003c/h3\u003e\u003cp\u003eIl Diavolo può esercitare un&#x27;attrazione che il nome stesso rende difficile confessare. Immaginiamo che una persona lo collochi fra le Positive e poi si affretti a giustificarsi: «Non è perché mi piace il male». Il Tarologo non deve spostare la carta né correggere l&#x27;impressione. Può dire: «Non occorre giustificare la scelta. Quale dettaglio ti ha attirato?». Il Postulante potrebbe indicare il colore, l&#x27;energia della figura centrale o il rapporto fra i personaggi. Solo a quel punto comincia un racconto che appartiene a lui.\u003c/p\u003e\u003cp\u003eAnche i legami disegnati tra i personaggi non possono essere tradotti automaticamente in dipendenza affettiva. Chiedere «Come stanno insieme queste figure, secondo te?» mantiene aperta la possibilità che siano alleate, prigioniere, partecipanti a un gioco o altro ancora. Non siamo noi a decidere quale lettura debba risultare più profonda.\u003c/p\u003e\u003c/section\u003e", "41": "\u003csection class=\"course322-lesson-expansion\" aria-label=\"Approfondimento applicativo\"\u003e\u003ch3\u003ePrima e dopo un cambiamento\u003c/h3\u003e\u003cp\u003eUn edificio che crolla può apparire come una catastrofe oppure come la fine di qualcosa che impediva di vedere l&#x27;orizzonte. Per distinguere i due racconti possiamo domandare che cosa, secondo il Postulante, fosse presente nella Torre prima del cambiamento. Se immagina qualcuno intrappolato, la scena potrebbe raccontare una liberazione; se immagina una casa amata, la caduta potrebbe essere vissuta come perdita. Non c&#x27;è una risposta giusta da suggerire.\u003c/p\u003e\u003cp\u003eQuando una persona sposta la Torre dalle Negative alle Positive durante il dialogo, chiediamo che cosa abbia modificato la sua impressione. Registrare le parole pronunciate in quel momento è più utile che interpretare il movimento come prova automatica di trasformazione personale. Anche un semplice dettaglio grafico potrebbe aver cambiato la sua scelta.\u003c/p\u003e\u003c/section\u003e", "42": "\u003csection class=\"course322-lesson-expansion\" aria-label=\"Approfondimento applicativo\"\u003e\u003ch3\u003eIl gesto e la sua interpretazione\u003c/h3\u003e\u003cp\u003eLa figura della Stella offre un gesto ripetuto. Un Postulante osserva i recipienti e dice: «Dà via tutto». Il Tarologo può chiedere se per lui quella scelta sia generosa o rischiosa. Se risponde «generosa», la domanda successiva potrebbe riguardare a chi sia rivolta. Se risponde «rischiosa», potremmo domandare che cosa resterebbe alla figura alla fine del gesto. Non si tratta di stabilire se la persona sia altruista: il dialogo esplora una storia nata dall&#x27;immagine.\u003c/p\u003e\u003cp\u003eLa Stella può essere accostata alla Luna senza imporre una successione dalla confusione alla speranza. Se il Postulante percepisce in entrambe una presenza rassicurante, il Tarologo dovrà accogliere quella somiglianza anche quando il repertorio propone funzioni differenti.\u003c/p\u003e\u003c/section\u003e", "43": "\u003csection class=\"course322-lesson-expansion\" aria-label=\"Approfondimento applicativo\"\u003e\u003ch3\u003eOrientarsi senza decidere il significato\u003c/h3\u003e\u003cp\u003eUna persona può soffermarsi sull&#x27;acqua della Luna e dire: «Non so quanto sia profonda». La parola importante è «non so». Per quel Postulante l&#x27;immagine potrebbe riguardare un dubbio concreto, ma potrebbe essere soltanto la descrizione di un paesaggio sconosciuto. Chiediamo quale elemento gli permetterebbe di orientarsi nella scena. Forse parla della luce, di un passaggio, di qualcuno che accompagna. Questi dettagli potranno diventare domande sul tema portato in seduta, se la persona ne riconoscerà il collegamento.\u003c/p\u003e\u003cp\u003eNon è corretto parlare subito di paure inconsce o di un rapporto problematico con la madre solo perché compare la Luna. Un nucleo archetipico resta un riferimento di studio, non una conclusione sulla vita del Postulante.\u003c/p\u003e\u003c/section\u003e", "44": "\u003csection class=\"course322-lesson-expansion\" aria-label=\"Approfondimento applicativo\"\u003e\u003ch3\u003eLa luce non è uguale per tutti\u003c/h3\u003e\u003cp\u003eSe il Postulante descrive il Sole come una scena troppo esposta, non dovremmo convincerlo che quella luce rappresenti necessariamente gioia. Potremmo chiedere: «Che cosa vorresti che rimanesse in ombra?». Una persona può raccontare la necessità di riservatezza, un&#x27;altra può descrivere soltanto il disagio del caldo. Entrambe le risposte meritano attenzione senza essere forzate verso un significato più solenne.\u003c/p\u003e\u003cp\u003eIl Sole posto fra le Positive può essere accostato a una carta Neutra per chiedere che cosa renderebbe più chiara una situazione. Il Tarologo proporrà l&#x27;accostamento come possibilità, poi chiederà se il Postulante lo trova pertinente. Sarà la sua risposta, e non la luce della carta, a guidare la restituzione.\u003c/p\u003e\u003c/section\u003e", "45": "\u003csection class=\"course322-lesson-expansion\" aria-label=\"Approfondimento applicativo\"\u003e\u003ch3\u003eChi chiama e chi risponde?\u003c/h3\u003e\u003cp\u003eIl suono di una chiamata può essere percepito come invito, ordine o improvvisa interruzione. Nel Giudizio un Postulante può essere colpito dalla figura in alto, un altro da quelle in basso, un altro ancora dal rapporto fra tutti i personaggi. Quando il Tarologo chiede chi stia chiamando e chi ascolti, raccoglie la struttura del racconto senza dichiarare che la persona debba attraversare una rinascita.\u003c/p\u003e\u003cp\u003eSe la carta viene accostata all&#x27;Eremita, possiamo immaginare una chiamata che arriva durante un momento di solitudine. Ma dobbiamo chiedere al Postulante se sia proprio quella la storia che vede. Altrimenti l&#x27;accostamento resta soltanto una proposta del Tarologo, da non inserire nella sintesi finale.\u003c/p\u003e\u003c/section\u003e", "47": "\u003csection class=\"course322-lesson-expansion\" aria-label=\"Approfondimento applicativo\"\u003e\u003ch3\u003eDal conteggio alla domanda\u003c/h3\u003e\u003cp\u003ePrima di osservare quali nuclei siano più rappresentati, chiediamo al Postulante di guardare il Tavolo nel suo insieme. «Se dovessi indicare un gruppo senza spiegare ancora perché, quale attirerà per primo la tua attenzione?». La risposta può riguardare il numero delle carte, la loro vicinanza o un singolo colore. Ascoltiamo il criterio che la persona usa, anziché suggerirne uno. Se dice «Le Negative mi sembrano poche, ma pesanti», la frase è già un&#x27;osservazione personale da annotare; non significa che quelle poche immagini rappresentino necessariamente i conflitti più importanti della sua vita.\u003c/p\u003e\u003cp\u003eIl Tarologo può quindi riportare due fatti separati: quante carte sono state collocate in ogni gruppo e quali parole il Postulante ha scelto per descrivere l&#x27;insieme. Il conteggio è verificabile; il significato richiede ancora una domanda. Questa distinzione impedisce che una tabella o una Mappa dei nuclei diventino un sistema automatico di valutazione della personalità.\u003c/p\u003e\u003c/section\u003e", "48": "\u003csection class=\"course322-lesson-expansion\" aria-label=\"Approfondimento applicativo\"\u003e\u003ch3\u003eUn caso da osservare, non da imitare\u003c/h3\u003e\u003cp\u003eNel caso di Emanuela è utile tenere davanti il Tavolo originale, senza riprodurlo a memoria. Il primo esercizio non consiste nell&#x27;indovinare il tratto dominante della persona, ma nel distinguere ciò che è stato effettivamente scelto dalle connessioni costruite durante l&#x27;analisi. Osserviamo i raggruppamenti, segnaliamo quali Arcani ricorrono in più nuclei e prepariamo domande che potrebbero chiarire quelle relazioni. Se una carta appare in un gruppo positivo, non ne segue automaticamente che ogni funzione associata a essa sia vissuta come risorsa.\u003c/p\u003e\u003cp\u003eProva a formulare una restituzione di due frasi, entrambe sottoponibili a verifica. Nella prima racconta un fatto della suddivisione; nella seconda proponi un possibile collegamento chiedendo se Emanuela lo riconosca. Questa forma è più prudente e più utile di un profilo che cominci con «Tu sei una persona che...».\u003c/p\u003e\u003c/section\u003e", "49": "\u003csection class=\"course322-lesson-expansion\" aria-label=\"Approfondimento applicativo\"\u003e\u003ch3\u003eLa stessa polarità, racconti differenti\u003c/h3\u003e\u003cp\u003eÈ possibile che Emanuela descriva due carte dello stesso gruppo con parole molto diverse. La classificazione positiva le accomuna soltanto sul piano della prima risonanza. Il Tarologo può chiedere quale funzione abbia ciascuna nella storia che la persona sta raccontando: una può rappresentare un desiderio, l&#x27;altra una qualità già utilizzata, una terza un&#x27;immagine rassicurante ma distante. Confondere queste possibilità farebbe perdere la ricchezza del racconto.\u003c/p\u003e\u003cp\u003eQuando si apre il pannello dei nuclei, le associazioni proposte dal repertorio possono suggerire domande. L&#x27;esercizio richiede di scrivere la domanda e la possibile risposta alternativa che potrebbe smentire l&#x27;ipotesi. Un collegamento è utile proprio perché può essere verificato, non perché il diagramma lo mostra con un bordo o un colore.\u003c/p\u003e\u003c/section\u003e", "50": "\u003csection class=\"course322-lesson-expansion\" aria-label=\"Approfondimento applicativo\"\u003e\u003ch3\u003eLa libertà nelle parole di Matteo\u003c/h3\u003e\u003cp\u003eOsservando la suddivisione di Matteo, distinguiamo il significato che attribuiamo all&#x27;indipendenza dal modo in cui il Postulante la racconta. Un rifiuto di una figura autorevole potrebbe riguardare un episodio circoscritto, non l&#x27;atteggiamento verso qualsiasi regola. Una carta di movimento collocata fra le Positive potrebbe evocare un viaggio concreto o un desiderio di autonomia, non necessariamente una caratteristica stabile della personalità.\u003c/p\u003e\u003cp\u003eLa domanda migliore non anticipa la conclusione: «Quando parli di libertà, a quale situazione concreta stai pensando?». La risposta può permetterci di costruire un ponte fra il Tavolo e la vita quotidiana, lasciando alla persona la decisione su quale passo sia realistico.\u003c/p\u003e\u003c/section\u003e", "51": "\u003csection class=\"course322-lesson-expansion\" aria-label=\"Approfondimento applicativo\"\u003e\u003ch3\u003eUna scelta inattesa non è una contraddizione\u003c/h3\u003e\u003cp\u003eCon Barbara il rischio è etichettare come contraddittoria una scelta che a prima vista sorprende il Tarologo. Una carta reputata inquietante può essere positiva perché rappresenta, per quella persona, la possibilità di interrompere un&#x27;abitudine. La funzione non si ricava dal nome tradizionale dell&#x27;Arcano. Si ricava dalla motivazione pronunciata, e andrebbe riportata con le stesse parole.\u003c/p\u003e\u003cp\u003eDurante l&#x27;esercitazione prova a descrivere il cambiamento di significato di una carta senza raccontare che cosa la persona dovrebbe fare. Se il collegamento fra due Arcani non è stato discusso con Barbara, mantienilo come domanda possibile, non come fatto acquisito.\u003c/p\u003e\u003c/section\u003e", "52": "\u003csection class=\"course322-lesson-expansion\" aria-label=\"Approfondimento applicativo\"\u003e\u003ch3\u003eChiamare la persona come desidera\u003c/h3\u003e\u003cp\u003eLa preferenza di Giuseppina per il nome Anna è già un&#x27;indicazione di come desidera essere chiamata, e va rispettata in ogni momento della seduta. Non è un dettaglio da interpretare psicologicamente. Anche gli Arcani possono essere nominati con parole diverse da quelle del mazzo: ciò che conta è che il Tarologo sappia a quale immagine il Postulante si sta riferendo.\u003c/p\u003e\u003cp\u003eQuando si costruisce una mappa di risorse e difficoltà, si può chiedere ad Anna quali collegamenti le risultino utili e quali no. Un riassunto fedele deve essere riconoscibile da chi lo ascolta; se Anna corregge una formulazione, la correzione sostituisce l&#x27;ipotesi precedente negli appunti.\u003c/p\u003e\u003c/section\u003e", "53": "\u003csection class=\"course322-lesson-expansion\" aria-label=\"Approfondimento applicativo\"\u003e\u003ch3\u003eUn accostamento da verificare\u003c/h3\u003e\u003cp\u003eLa Forza e la Torre possono entrare nello stesso racconto senza rappresentare necessariamente coraggio e crisi. Se Michela vede nella Torre un cambiamento desiderato e nella Forza la capacità di rimanere accanto a qualcuno, l&#x27;accostamento prenderà un significato diverso rispetto a quello ipotizzato dal Tarologo. Una domanda adeguata è: «Quale delle due scene ti fa pensare a una possibilità concreta?». Soltanto dopo la risposta potremo chiedere se esista un gesto praticabile nella vita quotidiana.\u003c/p\u003e\u003cp\u003eUn buon esercizio consiste nel riscrivere una frase assertiva come domanda verificabile. Invece di «Hai la forza di superare la crisi», prova «In queste due carte riconosci qualcosa che potrebbe aiutarti ad affrontare ciò di cui hai parlato?». Il secondo intervento lascia a Michela la libertà di non riconoscere il collegamento.\u003c/p\u003e\u003c/section\u003e", "54": "\u003csection class=\"course322-lesson-expansion\" aria-label=\"Approfondimento applicativo\"\u003e\u003ch3\u003eNon trasformare un gesto in un’etichetta\u003c/h3\u003e\u003cp\u003eNel caso di Roberta la precisione con cui vengono disposte le carte può essere un dato osservato, ma non una diagnosi di rigidità. Se la persona mette in fila gli Arcani prima di iniziare, possiamo domandare soltanto se quella disposizione le sia comoda. Non dobbiamo trasformare un gesto ordinato in una prova di un bisogno psicologico di controllo.\u003c/p\u003e\u003cp\u003eL&#x27;esercizio didattico è distinguere le tre colonne degli appunti: fatto osservabile, frase pronunciata dal Postulante e ipotesi del Tarologo. Se la terza colonna contiene più parole delle prime due, probabilmente stiamo correndo troppo. È preferibile tornare al dettaglio delle immagini e chiedere ciò che ancora non sappiamo.\u003c/p\u003e\u003c/section\u003e", "55": "\u003csection class=\"course322-lesson-expansion\" aria-label=\"Approfondimento applicativo\"\u003e\u003ch3\u003eConfrontare senza creare tipi umani\u003c/h3\u003e\u003cp\u003eSei casi possono mostrare sei modi diversi di incontrare le stesse immagini. Non sarebbe corretto trasformarli in sei tipi di personalità da assegnare ai nuovi Postulanti. Le categorie che sembrano utili a posteriori per organizzare un caso non devono diventare risposte preconfezionate durante la seduta successiva.\u003c/p\u003e\u003cp\u003eProva a confrontare due Tavoli usando soltanto fatti: numero di carte per gruppo, ripensamenti annotati, frasi riportate e collegamenti confermati. Poi confronta ciò che rimane diverso anche quando le configurazioni si somigliano. È in questa distanza fra disposizione e narrazione che emerge il limite, ma anche la ricchezza, di un metodo realmente proiettivo.\u003c/p\u003e\u003c/section\u003e", "56": "\u003csection class=\"course322-lesson-expansion\" aria-label=\"Approfondimento applicativo\"\u003e\u003ch3\u003eUna richiesta non è una domanda di previsione\u003c/h3\u003e\u003cp\u003eUn Postulante arriva e dice: «Vorrei che mi dicessi se devo cambiare lavoro». La richiesta può essere accolta senza assumere il ruolo di chi decide al suo posto. Il Tarologo potrebbe rispondere: «Non useremo le carte per prevedere quale scelta sarà giusta. Possiamo però esplorare che cosa rende difficile decidere e quali elementi vorresti chiarire». Poi chiederà se questo obiettivo sia condiviso, prima di mostrare gli Arcani.\u003c/p\u003e\u003cp\u003eLa differenza fra una domanda che cerca una sentenza e una domanda che apre un&#x27;esplorazione è fondamentale. Nel secondo caso il Postulante mantiene la responsabilità delle scelte; il Tavolo fornisce un linguaggio attraverso il quale discutere desideri, timori e possibilità concrete. Nella restituzione non si dovrà mai dire che «il Carro consiglia di partire»: si potrà ricordare che la persona ha collegato il Carro a una specifica alternativa, se lo ha effettivamente fatto.\u003c/p\u003e\u003c/section\u003e", "57": "\u003csection class=\"course322-lesson-expansion\" aria-label=\"Approfondimento applicativo\"\u003e\u003ch3\u003eIl momento della scelta\u003c/h3\u003e\u003cp\u003eProponiamo una scena costruita per esercitarci nell&#x27;osservazione. Una donna prende la Giustizia, la lascia per qualche istante tra le Neutre e poi la sposta nelle Positive. Il Tarologo potrebbe domandare subito se abbia cambiato opinione sulla legalità o sulle regole. Sarebbe una conclusione del tutto estranea ai fatti: l&#x27;unica cosa che sappiamo è che la carta ha cambiato posto. Meglio chiedere: «Che cosa ti ha fatto scegliere l&#x27;altro gruppo?». Se la risposta è «Mi sono accorta che la figura tiene due oggetti in mano», avremo scoperto un dettaglio visivo. Se la risposta è «Mi fa pensare a una decisione che sto rimandando», si aprirà un possibile collegamento al tema della seduta. E se non sa spiegare il cambio, non è nostro compito fornirle una ragione.\u003c/p\u003e\u003cp\u003eDurante tutta la classificazione il Tarologo deve essere attento a non orientare la decisione. Un sopracciglio alzato, un sorriso di approvazione o un commento su una carta possono diventare suggerimenti involontari. Può risultare utile ripetere in modo neutro che nessuna posizione è giusta o sbagliata. La persona conserva il diritto di non scegliere subito e di tornare su una carta. Ogni esitazione è un evento da descrivere, non un sintomo da interpretare. Alla fine, il racconto deve poter essere ricostruito dalle sue parole, senza dover indovinare le intenzioni dietro ai gesti.\u003c/p\u003e\u003cp\u003eIl Quaderno serve proprio a proteggere questa distinzione. Scriveremo «ha spostato la Giustizia dalle Neutre alle Positive dopo aver osservato la bilancia» soltanto se il secondo passaggio è stato dichiarato dalla persona. Se abbiamo visto soltanto il movimento, annoteremo il movimento. Un appunto sobrio permetterà, più tardi, di porre una domanda nuova senza attribuire al Postulante un pensiero che non ha espresso.\u003c/p\u003e\u003c/section\u003e", "58": "\u003csection class=\"course322-lesson-expansion\" aria-label=\"Approfondimento applicativo\"\u003e\u003ch3\u003eIl tempo non è una diagnosi\u003c/h3\u003e\u003cp\u003eIn un&#x27;esercitazione, un uomo tiene la Luna in mano per diversi secondi, la ripone, prende la Stella e infine torna alla Luna. Un cronometro potrebbe registrare una durata maggiore per la prima carta, ma non potrebbe dirci perché sia avvenuta l&#x27;esitazione. Forse la scena lo incuriosisce, forse il titolo lo confonde, forse sta semplicemente cercando una posizione sul Tavolo. Il Tarologo può chiedere che cosa abbia notato, ma deve evitare di annunciare che il tempo dimostri la presenza di un conflitto.\u003c/p\u003e\u003cp\u003eAnche il silenzio va osservato nel contesto. Il Postulante potrebbe avere bisogno di tempo per scegliere le parole, non voler raccontare un ricordo o non attribuire alcun significato alla scena. Se non desidera proseguire, quella scelta va accolta. Un&#x27;applicazione che registra secondi e cambi di gruppo offre una cronologia, non una valutazione psicologica automatica. La differenza deve rimanere chiara nella restituzione.\u003c/p\u003e\u003c/section\u003e", "59": "\u003csection class=\"course322-lesson-expansion\" aria-label=\"Approfondimento applicativo\"\u003e\u003ch3\u003eChi decide quali sono le carte chiave?\u003c/h3\u003e\u003cp\u003eImmagina che il Postulante tocchi più volte l&#x27;Appeso senza collocarlo fra le Negative. Il Tarologo potrebbe attribuirgli importanza per il numero dei contatti, ma questa resta una propria ipotesi. Può chiedere: «Ho notato che sei tornato su questa immagine; vuoi raccontarmi che cosa attira la tua attenzione?». Soltanto dopo la risposta potrà annotare se la carta sia diventata davvero centrale e per quale ragione.\u003c/p\u003e\u003cp\u003eIl colore rosso di una carta chiave nell&#x27;app è un promemoria di lavoro, non un segnale che il software ha riconosciuto un tratto della personalità. Il Tarologo deve poter indicare la motivazione della scelta e, quando la restituisce, domandare al Postulante se quella centralità gli corrisponda ancora. Una carta chiave può smettere di esserlo, e questo non invalida il percorso.\u003c/p\u003e\u003c/section\u003e", "61": "\u003csection class=\"course322-lesson-expansion\" aria-label=\"Approfondimento applicativo\"\u003e\u003ch3\u003eFar parlare una carta alla volta\u003c/h3\u003e\u003cp\u003ePer seguire l&#x27;accostamento Temperanza-Carro, chiediamo prima quale dei due personaggi il Postulante vorrebbe far parlare. Se sceglie la Temperanza, possiamo invitarlo a immaginare una sola frase rivolta al Carro. Se invece sceglie il Carro, potrà essere il personaggio in movimento a chiedere qualcosa alla figura che versa l&#x27;acqua. La direzione del dialogo cambia, e con essa la storia. Non è necessario moltiplicare gli Arcani: due immagini possono offrire materiale sufficiente per una conversazione attenta.\u003c/p\u003e\u003cp\u003ePrima della chiusura chiediamo se il racconto possa essere collegato a un gesto concreto e realistico. Il Postulante potrebbe decidere di ritagliarsi tempo per un&#x27;informazione che gli manca, ma questa possibilità deve nascere da lui, non da un consiglio travestito da significato delle carte.\u003c/p\u003e\u003c/section\u003e", "62": "\u003csection class=\"course322-lesson-expansion\" aria-label=\"Approfondimento applicativo\"\u003e\u003ch3\u003eLa soglia, la scelta, il consenso\u003c/h3\u003e\u003cp\u003eNel caso della porta e della chiave, la domanda essenziale riguarda la natura della soglia: chi desidera attraversarla e chi decide quando aprire? Se una persona sceglie un Arcano come chiave, non occorre spiegare perché la carta sia «giusta». Possiamo chiedere soltanto quale elemento della sua immagine farebbe funzionare la chiave. Una risposta su una mano, una luce o un gesto inatteso può cambiare completamente il significato attribuito al passaggio.\u003c/p\u003e\u003cp\u003eLe due strade si prestano a confrontare alternative senza trasformare la carta successiva in un responso. Il Tarologo raccoglie ciò che appare possibile, ciò che preoccupa e le informazioni ancora mancanti. Al termine restituisce la scelta alla persona, evitando di indicare quale strada debba percorrere.\u003c/p\u003e\u003c/section\u003e", "63": "\u003csection class=\"course322-lesson-expansion\" aria-label=\"Approfondimento applicativo\"\u003e\u003ch3\u003eUn titolo scelto dal Postulante\u003c/h3\u003e\u003cp\u003eQuando le carte diventano una storia, può essere utile chiedere al Postulante di darle un titolo. Non è un gioco di bravura narrativa: un titolo aiuta a riconoscere quale passaggio considera importante. Una persona che ha disposto Matto, Eremita e Sole potrebbe parlare di «un incontro dopo un viaggio»; un&#x27;altra delle stesse carte potrebbe costruire «il bisogno di stare soli». Il Tarologo non deve preferire la prima storia perché sembra più positiva, né la seconda perché appare più profonda.\u003c/p\u003e\u003cp\u003eSe la persona accetta, il Quaderno può conservare il titolo e una frase per ciascun passaggio, indicando quali collegamenti sono stati verificati. Una storia rimane una possibilità narrativa, non una previsione della vita futura.\u003c/p\u003e\u003c/section\u003e", "64": "\u003csection class=\"course322-lesson-expansion\" aria-label=\"Approfondimento applicativo\"\u003e\u003ch3\u003eQuando rispettare una pausa\u003c/h3\u003e\u003cp\u003eNell&#x27;esercizio immagina che, davanti al Diavolo, il Postulante dica semplicemente: «Non mi piace». Il Tarologo potrebbe domandare quale dettaglio lo disturbi, ma non ha motivo di chiedere subito se esistano dipendenze nella sua vita. La seconda domanda presupporrebbe un contenuto che non è stato fornito. Se la persona dice «Preferisco lasciarla lì», la scelta va rispettata e il lavoro può proseguire con un&#x27;altra immagine, oppure interrompersi.\u003c/p\u003e\u003cp\u003eQuando il silenzio diventa lungo, possiamo chiarire se dipenda da una difficoltà a capire la consegna. Un intervento semplice è: «Possiamo anche limitarci a descrivere quello che vedi». Se neppure questo interessa, non occorre insistere. La qualità della seduta si misura anche nella capacità di fermarsi.\u003c/p\u003e\u003c/section\u003e"};
function course322Extra(lesson){return COURSE322_LECTURES[String(lesson.id)]||'';}


const DIRECT_LESSON_REFERENCES=["","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","\u003cdiv class=\"arc26-source-note\">\u003cbutton type=\"button\" data-simple-book=\"metodo\" data-simple-page=\"89\">Caso di Emanuela · Un metodo proiettivo, p. 87\u003c/button>\u003cbutton type=\"button\" data-simple-book=\"iniziare\" data-simple-page=\"179\">Caso di Emanuela · Iniziare subito, p. 169\u003c/button>\u003c/div>","","\u003cdiv class=\"arc26-source-note\">\u003cbutton type=\"button\" data-simple-book=\"metodo\" data-simple-page=\"42\">Un metodo proiettivo · pp. 36–37\u003c/button>\u003cbutton type=\"button\" data-simple-book=\"iniziare\" data-simple-page=\"129\">Iniziare subito · p. 119 e seguenti\u003c/button>\u003c/div>","\u003cdiv class=\"arc26-source-note\">\u003cbutton type=\"button\" data-simple-book=\"metodo\" data-simple-page=\"44\">Un metodo proiettivo · pp. 38–39\u003c/button>\u003cbutton type=\"button\" data-simple-book=\"iniziare\" data-simple-page=\"129\">Iniziare subito · pp. 119–143\u003c/button>\u003c/div>","\u003cdiv class=\"arc26-source-note\">\u003cbutton type=\"button\" data-simple-book=\"metodo\" data-simple-page=\"46\">Un metodo proiettivo · pp. 40–46\u003c/button>\u003cbutton type=\"button\" data-simple-book=\"iniziare\" data-simple-page=\"129\">Iniziare subito · pp. 119–143\u003c/button>\u003c/div>","\u003cdiv class=\"arc26-source-note\">\u003cbutton type=\"button\" data-simple-book=\"iniziare\" data-simple-page=\"161\">Iniziare subito · pp. 151–165, gli otto passi\u003c/button>\u003cbutton type=\"button\" data-simple-book=\"metodo\" data-simple-page=\"42\">Un metodo proiettivo · analisi della suddivisione\u003c/button>\u003c/div>","\u003cdiv class=\"arc26-source-note\">\u003cbutton type=\"button\" data-simple-book=\"iniziare\" data-simple-page=\"159\">Iniziare subito · pp. 149–166\u003c/button>\u003cbutton type=\"button\" data-simple-book=\"metodo\" data-simple-page=\"81\">Un metodo proiettivo · pp. 75–85\u003c/button>\u003c/div>","\u003cdiv class=\"arc26-source-note\">\u003cbutton type=\"button\" data-simple-book=\"iniziare\" data-simple-page=\"166\">Iniziare subito · procedura e fiducia, pp. 156–158\u003c/button>\u003cbutton type=\"button\" data-simple-book=\"iniziare\" data-simple-page=\"179\">Iniziare subito · caso Emanuela, pp. 169–170\u003c/button>\u003cbutton type=\"button\" data-simple-book=\"metodo\" data-simple-page=\"89\">Un metodo proiettivo · Emanuela, pp. 87–88\u003c/button>\u003c/div>","\u003cdiv class=\"arc26-source-note\">\u003cbutton type=\"button\" data-simple-book=\"metodo\" data-simple-page=\"348\">Un metodo proiettivo · quattro Assi, pp. 346–348\u003c/button>\u003cbutton type=\"button\" data-simple-book=\"metodo\" data-simple-page=\"89\">Un metodo proiettivo · caso Emanuela\u003c/button>\u003cbutton type=\"button\" data-simple-book=\"iniziare\" data-simple-page=\"153\">Iniziare subito · lettura dei gruppi, pp. 143–147\u003c/button>\u003c/div>","\u003cdiv class=\"arc26-source-note\">\u003cbutton type=\"button\" data-simple-book=\"iniziare\" data-simple-page=\"146\">Iniziare subito · restituire la mappa, pp. 136–138\u003c/button>\u003cbutton type=\"button\" data-simple-book=\"iniziare\" data-simple-page=\"179\">Iniziare subito · Emanuela, pp. 169–170\u003c/button>\u003cbutton type=\"button\" data-simple-book=\"metodo\" data-simple-page=\"89\">Un metodo proiettivo · caso Emanuela\u003c/button>\u003c/div>","\u003cdiv class=\"arc26-source-note\">\u003cbutton type=\"button\" data-simple-book=\"iniziare\" data-simple-page=\"99\">Iniziare subito · colloquio e domande, pp. 89–106\u003c/button>\u003cbutton type=\"button\" data-simple-book=\"iniziare\" data-simple-page=\"198\">Iniziare subito · strumenti di dialogo, pp. 188–201\u003c/button>\u003c/div>","\u003cdiv class=\"arc26-source-note\">\u003cbutton type=\"button\" data-simple-book=\"iniziare\" data-simple-page=\"107\">Iniziare subito · il ponte, pp. 97–106\u003c/button>\u003cbutton type=\"button\" data-simple-book=\"iniziare\" data-simple-page=\"203\">Iniziare subito · strumenti e esempi, pp. 193–203\u003c/button>\u003cbutton type=\"button\" data-simple-book=\"metodo\" data-simple-page=\"89\">Un metodo proiettivo · la classificazione di Emanuela\u003c/button>\u003c/div>","\u003cdiv class=\"arc26-source-note\">\u003cbutton type=\"button\" data-simple-book=\"metodo\" data-simple-page=\"109\">Un metodo proiettivo · Ponte e varianti, pp. 107–110\u003c/button>\u003cbutton type=\"button\" data-simple-book=\"iniziare\" data-simple-page=\"198\">Iniziare subito · Ponte, ostacolo e specchio, pp. 188–190\u003c/button>\u003cbutton type=\"button\" data-simple-book=\"iniziare\" data-simple-page=\"203\">Iniziare subito · Esempio di Anna, p. 193\u003c/button>\u003c/div>","\u003cdiv class=\"arc26-source-note\">\u003cbutton type=\"button\" data-simple-book=\"metodo\" data-simple-page=\"110\">Un metodo proiettivo · Porta, voce e nodo, pp. 108–110\u003c/button>\u003cbutton type=\"button\" data-simple-book=\"iniziare\" data-simple-page=\"200\">Iniziare subito · Metafore e dialogo, pp. 190–192\u003c/button>\u003c/div>","\u003cdiv class=\"arc26-source-note\">\u003cbutton type=\"button\" data-simple-book=\"metodo\" data-simple-page=\"111\">Un metodo proiettivo · Due strade e ciclo, pp. 109–110\u003c/button>\u003cbutton type=\"button\" data-simple-book=\"iniziare\" data-simple-page=\"225\">Iniziare subito · Catene di abbinamenti, pp. 215–219\u003c/button>\u003cbutton type=\"button\" data-simple-book=\"iniziare\" data-simple-page=\"229\">Iniziare subito · Quando fermarsi, p. 219\u003c/button>\u003c/div>","\u003cdiv class=\"arc26-source-note\">\u003cbutton type=\"button\" data-simple-book=\"metodo\" data-simple-page=\"73\">Un metodo proiettivo · Postulante analitico, pp. 67–68\u003c/button>\u003cbutton type=\"button\" data-simple-book=\"iniziare\" data-simple-page=\"231\">Iniziare subito · Guidare il racconto, pp. 221–224\u003c/button>\u003c/div>","\u003cdiv class=\"arc26-source-note\">\u003cbutton type=\"button\" data-simple-book=\"metodo\" data-simple-page=\"75\">Un metodo proiettivo · Scetticismo e diffidenza, p. 69\u003c/button>\u003cbutton type=\"button\" data-simple-book=\"metodo\" data-simple-page=\"76\">Un metodo proiettivo · Visione spirituale, p. 70\u003c/button>\u003cbutton type=\"button\" data-simple-book=\"iniziare\" data-simple-page=\"231\">Iniziare subito · Il colloquio, pp. 221–224\u003c/button>\u003c/div>","","","","","","","","","","","","","","","","","",""];

function didDirectReferences(d){
 const source=DIRECT_LESSON_REFERENCES[d.id-1];
 if(!source)return '';
 const shell=document.createElement('div');
 shell.innerHTML=source;
 hydrateLessonFigures(shell);
 return shell.innerHTML;
}

function didReferences(d){
 const sources=DID_STUDY[d.id-1][0].map(([key,page,printed,label])=>{
  const [book,title]=DID_BOOKS[key];
  return `<li><button type="button" data-x="open-source" data-book="${book}" data-page="${page}" data-bridge-anchor="did-ref-${d.id}-${book}-${page}"><span>${X(label)} ↗</span><small>${X(title)} · p. ${X(printed)} · PDF ${page}</small></button></li>`;
 });
 return '<ul class="did-refs" aria-label="Pagine dei manuali">'+sources.join('')+'</ul>';
}

function didLesson(d){
 const shell=document.createElement('div');
 shell.innerHTML=LONG_LESSONS[d.id-1];
 if(d.id>=25 && d.id<=46){
  const originalCard=d.id-25;
  const visual=document.createElement('figure');
  visual.className='new282-arcana-figure';
  visual.innerHTML=`<img data-simple-card="${originalCard}" alt="${X(d.title.split(':')[0])}">`;
  shell.querySelector('.new282-chapter')?.prepend(visual);
 }
 hydrateLessonFigures(shell);
 const sim=[46,47,66].includes(d.id)?`<button type="button" data-x="did-sim" data-bridge-tool="simulazione" data-bridge-anchor="did-sim-${d.id}">Segui la esercitazione di Emanuela</button>`:'';
 const table='';
 const readingContent=shell.innerHTML;
 return `<section id="did-focus" data-bridge-anchor="did-focus-${d.id}" aria-label="Testo della lezione">
  ${d.id>=47&&LESSON_LAB297[d.id]?`<article class="studio-fulltext st-streamlined arc19-prose" id="lesson-long-text">${readingContent}${course322Extra(d)}</article>`+newLesson297(d):((d.id>=17&&d.id<=24)?'':methodScene(d))+`<article class="studio-fulltext st-streamlined arc19-prose" id="lesson-long-text">${readingContent}${course322Extra(d)}</article>`}

 </section>`;
}

function lessonAtelier(id){
 const shell=document.createElement('template');
 shell.innerHTML=MODS[id]({id})
 for(const field of shell.content.querySelectorAll('textarea')){
  const label=field.closest('label')||(field.id?shell.content.querySelector(`label[for="${field.id}"]`):null);
  const outcome=field.nextElementSibling;
  if(outcome?.classList.contains('st-outcome'))outcome.remove();
  label?.remove();
  field.remove();
 }
 return shell.innerHTML;
}


const METHOD_SCENES = {"17":["Prima di scegliere","I ventidue Arcani sono sparsi, tutti scoperti. Il Postulante prende la Torre e domanda «Devo metterla fra le Negative perché rappresenta una disgrazia?»","Riprendi la consegna. «Guarda tutte le immagini con calma. Metti tra le Positive quelle che ti attirano o ti danno una sensazione favorevole, tra le Negative quelle che ti respingono o ti disturbano e tra le Neutre quelle per cui non senti una reazione chiara. Puoi cambiare posto a una carta finché stai scegliendo».","La domanda sulla Torre mostra che la persona sta cercando il significato del manuale. Riportala a ciò che vede e prova. Alla fine controlla insieme che i gruppi contengano tutti e 22 gli Arcani, ciascuno una volta."],"18":["Le Positive","Il Postulante mette il Matto tra le Positive. «Mi fa stare bene guardare il fagotto».","Chiedi «Che cosa ti piace di quel fagotto?».","L’appiglio è il fagotto indicato dalla persona. Potrebbe evocare una partenza, il ricordo di chi glielo aveva preparato o la sensazione di avere con sé il necessario. Attendi il motivo prima di chiamarlo libertà."],"19":["Le Negative","La persona mette il Diavolo tra le Negative. «Mi infastidiscono le corde».","Chiedi quale particolare delle corde la infastidisce e, se emerge un’associazione, dove la riconosce.","Ha indicato un oggetto preciso. L’eventuale collegamento con una costrizione nella vita viene dopo. Se la persona parla soltanto del disegno, registra il motivo a quel livello."],"20":["Le Neutre","La Papessa finisce fra le Neutre. «Vedo il libro, ma oggi non mi dice molto».","Lascia la carta al suo posto. Chiedi se preferisce partire da un gruppo che le suscita qualcosa di più chiaro.","Ha dato un motivo sufficiente. Se più avanti il libro ritorna nel racconto, puoi riprendere la carta e registrare il momento in cui è diventata pertinente."],"21":["La distribuzione intera","Alla fine del riordino la Postulante guarda le Positive e indica la Torre. «Questa mi sorprende».","Controlla i 22 Arcani e concorda da dove partire. «Ti va di cominciare dalla Torre o c’è un’immagine che vorresti guardare prima?».","Il gesto e la frase indicano un punto di partenza possibile. Nel caso documentato di Anna la Torre è effettivamente tra le Positive. Il suo posto è un dato. La domanda qui è un esempio di conduzione e il motivo va ancora raccolto."],"22":["Dal dettaglio all’episodio","Davanti al Sole il Postulante dice «Quello gli appoggia la mano sulla spalla. Mi fa pensare a mio fratello».","Riprendi la parola che apre il racconto. «Che cosa della scena ti ha fatto pensare proprio a tuo fratello?».","Prima hai un gesto osservato e un’associazione nominata. Solo se lui racconta un episodio puoi capire se si tratta, per esempio, di sostegno o di un modo di richiamare l’attenzione."],"23":["Che cosa segnala la mappa","Imperatore e Papa sono tra le Negative e la mappa li collega a un possibile tema di regole. «Quello scettro mi ricorda il mio capo», dice la Postulante. Del Papa dice «Non mi piace il disegno del cappello».","Approfondisci lo scettro. «Che cosa ti ricorda del tuo capo? E il Papa ti fa pensare alla stessa situazione oppure il cappello ti disturba per un altro motivo?».","Due carte dello stesso nucleo nello stesso gruppo offrono una pista da esplorare. Qui il legame con il capo ha un appiglio in una sola carta. Se per il Papa il motivo resta grafico, conserva la segnalazione della mappa e limita il racconto all’associazione verificata."],"24":["Prima di avvicinare due carte","Elisa dice della Torre «Dalla parte aperta entra aria» e dell’Imperatrice «Lo scettro mi ricorda mia zia, decide sempre per tutti».","Ora che conosci entrambi i motivi, chiedi se le due scene hanno un rapporto per lei. Lascia che scelga se accostarle, tenerle separate o cambiare la disposizione.","«Entra aria» e «decide sempre per tutti» danno due punti da esplorare. Il loro rapporto resta una domanda. Se conosci soltanto il motivo della Torre, ascolta prima che cosa ha visto nell’Imperatrice."],"56":["La richiesta prima del mazzo","Il Postulante si siede e domanda «Le carte mi diranno se devo lasciare il lavoro?».","Chiarisci come lavorerete e concorda una domanda che gli appartenga. «Possiamo usare le immagini per esplorare che cosa ti attira del cambiamento e che cosa ti trattiene. Ti interessa partire da qui?».","La richiesta iniziale cerca un verdetto. La domanda concordata rende possibile riconoscere in seguito se un dettaglio delle carte riguarda davvero la difficoltà portata."],"57":["Durante la scelta","La Postulante sposta rapidamente tre Arcani. Poi tiene in mano il Carro, lo gira verso la luce e lo rimette sul Tavolo.","Lasciala scegliere. Se il riflesso ostacola la vista, sistema la luce. Annota il gesto solo se può servire a riprendere il passaggio dopo.","Hai visto che ha girato la carta verso la luce. La causa del gesto è ancora da chiedere. Una correzione materiale serve a permetterle di vedere l’immagine e lascia intatto il compito."],"58":["Riprendere un ripensamento","La Torre passa dalle Negative alle Neutre. Il Postulante termina e la indica di nuovo. «Quella mi ha fatto cambiare idea».","Dopo la classificazione domanda «Che cosa hai visto di diverso la seconda volta?».","Ci sono un cambio di gruppo osservabile e un suo invito a ritornarci. Annota prima la sequenza e poi il motivo riferito. Se il cambio era soltanto un errore di trascinamento, il chiarimento chiude la domanda."],"59":["Il tempo e la carta chiave","Il Postulante si ferma a lungo sulla Luna. «Con il riflesso non vedevo i due animali». Più tardi ritorna tre volte al Bagatto. «Mi ricorda quando riesco a mettermi al lavoro con quello che ho».","Verifica il rilievo del Bagatto. «Hai ripreso più volte quel gesto. È un’immagine che vuoi tenere al centro del lavoro di oggi?».","L’esitazione della Luna ha una spiegazione pratica. Il Bagatto torna con un motivo preciso e legato alla richiesta. Annota la frase e la conferma, insieme alla polarità originale."],"60":["Una pista archetipica da verificare","La mappa richiama il Sé con Mondo e Sole tra le Positive. Il Postulante dice del Mondo «Finalmente tutti i pezzi stanno insieme». Del Sole dice «Mi piace quel giallo».","Riprendi «tutti i pezzi stanno insieme» e chiedi a quale situazione pensa. Verifica poi se il Sole entra nello stesso racconto e per quale ragione.","Il motivo del Mondo parla già di un insieme che si ricompone. Sul Sole hai soltanto una preferenza per il colore. Il ricalco descritto nel Viaggio del Matto aiuta a partire dalle parole della persona. Qui serve a formulare una domanda verificabile."],"61":["Una risorsa scelta dalla persona","La Torre ricorda a Sara «la telefonata che ha fatto saltare i piani». Della Stella dice «Mi fa pensare al tempo che mi prendo per tornare a respirare».","Chiedi se ha senso vedere le immagini insieme. Se Sara accetta, falla scegliere dove metterle e domanda che cosa succede fra le due scene.","La Stella è candidata a risorsa perché Sara ha indicato un’esperienza concreta. Potrebbe riguardare un’altra situazione. Se le tiene separate, chiedi quale delle due vuole esplorare."],"62":["Lasciare scegliere la disposizione","Il Postulante mette l’Eremita a lato del Carro. «Li vorrei lontani, ma ancora nello stesso quadro».","Mantieni la distanza che ha scelto e chiedi «Che cosa permette a entrambi di restare nella scena?».","Ha già precisato la relazione attraverso la posizione. Prima di suggerire un ponte o una strada alternativa, ascolta ciò che quella distanza rende possibile per lui."],"63":["Una storia in tre scene","La Postulante mette Torre, Stella e Bagatto in fila. «Prima salta il piano. Poi aspetto. Solo dopo preparo gli attrezzi».","Falle raccontare il passaggio tra l’attesa e il gesto del Bagatto. «Che cosa succede mentre aspetti, prima di preparare gli attrezzi?».","L’ordine e i verbi sono suoi. Se cambia l’ordine o introduce un’altra carta, annota la variazione insieme alla ragione che dà. La traccia del Viaggio del Matto aiuta a vedere come un passaggio fra immagini può produrre una scena."],"64":["Quando lasciare spazio","Davanti alla Torre il Postulante dice «Mi ricorda una cosa di cui oggi non voglio parlare».","Accogli il limite. «Va bene. Preferisci lasciare qui la Torre e guardare un’altra carta, oppure fare una pausa?».","La persona ha detto con chiarezza che desidera fermarsi su quel tema. Le domande permissive servono a offrire un’altra possibilità. Qui l’indicazione operativa viene dalle parole «oggi non voglio»."],"76":["Prima della restituzione","Elisa ha detto «Lo scettro mi ricorda mia zia, decide sempre per tutti». La Torre è stata accostata su proposta del Tarologo. Lui pensa che Elisa voglia allontanarsi.","Verifica il collegamento prima della sintesi. «Quando dici che tua zia decide per tutti, che cosa vorresti cambiasse? L’aria della Torre c’entra per te?».","L’accostamento è un gesto osservato, la frase sullo scettro è di Elisa, il desiderio di distanza è un’ipotesi. Quando lei precisa che vuole essere consultata prima delle decisioni, restituisci quella richiesta e chiedi se la formulazione le corrisponde."],"77":["Una conseguenza concreta","Elisa conferma «Sì, vorrei che mi chiedesse un parere prima». Poi aggiunge «Per ora mi basta aver capito questo».","Chiedi se desidera formulare una frase per un prossimo colloquio oppure concludere con la scoperta appena fatta.","Ha precisato un bisogno e ha indicato dove vuole fermarsi. Un eventuale passo pratico viene concordato e formulato con le sue parole."],"78":["Aggiornare il Quaderno","Nella prima nota il Tarologo ha scritto «Ipotesi: distanza dalla zia». Elisa ha appena chiarito «Vorrei che mi consultasse prima di decidere».","Mantieni le parole e la disposizione osservata, marca l’ipotesi iniziale come superata, inserisci la correzione e aggiorna la sintesi condivisa. Se l’istantanea ha una didascalia interpretativa, correggi anche quella.","Il Quaderno deve permettere di riconoscere chi ha detto o proposto ogni cosa. Esempio: «Torre e Imperatrice accostate su proposta del Tarologo. Elisa: “Vorrei che mi consultasse prima di decidere”. Sintesi verificata: desidera che le venga chiesto il parere prima della decisione»."],"79":["Fermarsi a ogni passaggio","Prima di toccare le carte, il Postulante chiede «Devo raccontarti tutto del lavoro?».","Chiarisci il tema e lascia che scelga quanto raccontare. Dopo la consegna completa, passa ai motivi, verifica il rilievo delle carte, proponi eventuali accostamenti e restituisci ciò che ha riconosciuto.","La seduta di esempio qui sotto permette di osservare in successione la classificazione, il confronto tra Matto e Carro e la verifica prima della chiusura. Nel caso finale della lezione 80 dovrai prendere tu le decisioni."],"80":["La frase che puoi portare in chiusura","La Postulante ti ferma durante la sintesi. «È quasi così. Cambierei una parola».","Chiedile quale parola e come la direbbe lei. Rileggi il passaggio corretto e verifica che l’aggiornamento compaia anche nel Quaderno.","Quella parola può cambiare il significato dell’intero collegamento. Nel caso finale, a ogni passaggio scegli l’intervento usando soltanto ciò che è già emerso."]};
const METHOD_EXERCISES = {"24":[{"title":"Il momento dell’accostamento","situation":"Hai ascoltato entrambi i motivi. Le carte sono ancora separate.","words":"Elisa: «Dalla parte aperta entra aria». «Lo scettro mi ricorda mia zia, decide sempre per tutti».","choices":[["Ti sembra che queste due immagini abbiano qualcosa a che fare l’una con l’altra? Se sì, in che modo?","La domanda esplora un rapporto possibile. Elisa può vedere un rapporto diverso da quello che immagini o preferire le carte separate."],["L’aria che entra ti fa pensare a quanto vorresti prendere le distanze da tua zia?","La domanda introduce il desiderio di distanza. Elisa ha parlato di aria e di decisioni prese dalla zia."],["Ti sembra che la Torre rappresenti il cambiamento che ti serve per affrontare la situazione con tua zia?","Attribuisci alla Torre un significato e anticipi un bisogno prima che Elisa abbia collegato le immagini."]],"correct":0,"next":"Elisa: «Vorrei che mia zia mi chiedesse cosa ne penso prima di decidere»."}],"60":[{"title":"Quanto sostiene il racconto?","situation":"La mappa segnala il Sé con Mondo e Sole nelle Positive. Hai i motivi delle due scelte e devi capire se sono collegati.","words":"Il Postulante: «Finalmente tutti i pezzi stanno insieme», sul Mondo. «Mi piace quel giallo», sul Sole.","choices":[["Ti riconosci in un bisogno di unità che vediamo in entrambe le carte?","Il Sole è già incluso nel tema prima che il Postulante abbia detto che cosa rappresenti per lui il giallo."],["Mi racconti dove ti capita che i pezzi stiano insieme? E il Sole c’entra con quel momento o ha un posto diverso?","Riprendi il motivo già espresso e lasci aperto il ruolo del Sole. La mappa serve a formulare la verifica."],["Diamo per acquisito il tema del Mondo e lasciamo fuori il Sole, visto che è solo una questione di colore.","Il Mondo offre una pista e il Sole ha ancora un motivo poco esplorato. Una domanda può chiarire entrambe le cose."]],"correct":1,"next":"Il Postulante: «Il Mondo mi ricorda quando in cucina ciascuno trova il suo compito. Il Sole l’ho scelto per il colore, per me finisce lì»."}],"76":[{"title":"La correzione di Elisa","situation":"Hai proposto una sintesi provvisoria sulla distanza dalla zia. Elisa ti corregge.","words":"Elisa: «Voglio continuare a vederla. Vorrei che mi chiedesse cosa ne penso prima di decidere».","choices":[["Ti pesa soprattutto quanto spesso interviene. Lo annoto e ci torniamo la prossima volta.","La frequenza delle decisioni è un’aggiunta. Elisa ha precisato il momento in cui vuole essere interpellata."],["Restano due esigenze, prendere le distanze e farti chiedere un parere. Le segno entrambe.","Mantenere entrambe le formule conserva nel resoconto un desiderio che Elisa ha appena corretto."],["Vuoi continuare a vederla e vorresti che ti chiedesse il parere prima di decidere. Ho capito bene? Aggiorno la sintesi con questa precisazione.","La formulazione riprende entrambe le parti della correzione. Dopo la conferma, sostituisci la sintesi e marca come superata l’ipotesi sulla distanza."]],"correct":2,"next":"Elisa: «Sì, è questo che intendo». Nel Quaderno resta traccia della correzione e la sintesi riporta il parere chiesto prima della decisione."}],"80":[{"title":"1. Consegna","situation":"Nora vuole esplorare come vengono decisi i turni della sala prove del suo gruppo musicale. Le 22 carte sono scoperte sul Tavolo.","words":"Nora: «Come faccio a sapere dove va una carta?».","choices":[["Prima dividile in favorevoli e sfavorevoli. Usiamo le Neutre per quelle che restano alla fine.","Questa consegna trasforma le Neutre in un gruppo residuale. Una reazione neutra può emergere fin dal primo sguardo."],["Guardale con calma e dividile per la sensazione che ti danno: favorevole, sfavorevole o senza una preferenza chiara. Puoi ripensarci durante la scelta.","La consegna spiega i tre gruppi e lascia a Nora il criterio della scelta."],["Metti fra le Positive le carte che possono aiutarti con i turni e fra le Negative quelle che rappresentano ciò che va cambiato.","Così chiedi a Nora di usare subito le carte per analizzare il problema. La prima classificazione raccoglie la sua reazione alle immagini."]],"correct":1,"next":"Nora completa i 22 Arcani. Bagatto e Sole sono Positivi, Giustizia Negativa e Luna Neutra. Sulla Luna si è fermata a lungo."},{"title":"2. Motivi e carta chiave","situation":"Nora torna due volte al Bagatto. Hai un tempo di esitazione e due motivi raccontati.","words":"Nora: «Sulla Luna stavo cercando di vedere gli animali». «Il Bagatto ha tutto davanti, come vorrei avere davanti il calendario quando preparano i turni».","choices":[["Quale particolare degli animali ti ricorda le difficoltà che incontri nel gruppo?","Nora ha spiegato l’esitazione con la visibilità. La domanda introduce una difficoltà che non ha associato alla Luna."],["La Luna e il Bagatto sembrano importanti allo stesso modo. Da quale cominciamo?","La scelta tratterebbe il tempo di osservazione e il ritorno motivato come segnali equivalenti."],["Se ho capito, il calendario davanti a te conta. Ti va di partire dal Bagatto? Che cosa dovrebbe esserci su quel calendario?","Il rilievo del Bagatto emerge dai ritorni, dal motivo e dal nesso con la richiesta. La domanda verifica la priorità con Nora."]],"correct":2,"next":"Nora: «Vorrei vedere gli orari prima che qualcuno scriva i nomi»."},{"title":"3. Mappa e accostamento","situation":"La mappa propone un legame fra Bagatto e Giustizia nell’area del Logos. Le carte appartengono a gruppi diversi. Hai chiesto il motivo della Giustizia.","words":"Nora: «La bilancia mi ricorda come decidono a chi tocca la sala». «Il Sole mi piace per la luce».","choices":[["Quando guardi la bilancia e il tavolo del Bagatto, vedi un rapporto fra le due scene? Puoi anche lasciarle separate.","I due motivi consentono di esplorare il rapporto, con le polarità ancora distinte. La luce del Sole resta una preferenza espressa a parte."],["Ti sembra che la bilancia mostri che il criterio dei turni è ingiusto?","La domanda introduce un giudizio sul criterio. Nora ha detto che la bilancia le ricorda come decidono."],["Mettiamo insieme Bagatto, Giustizia e Sole così vediamo come rendere più equilibrati e sereni i turni.","Assegni una funzione al Sole sulla base della luce e anticipi la direzione del racconto."]],"correct":0,"next":"Nora avvicina Bagatto e Giustizia. «La bilancia la lascerei com’è. Cambierei il momento in cui posso dire quando sono libera»."},{"title":"4. Verifica e restituzione","situation":"Hai ipotizzato che Nora voglia cambiare la regola con cui si assegnano i turni. Lei ha appena distinto regola e momento in cui può intervenire.","words":"Nora: «La regola mi va bene. Vorrei segnalare quando sono libera prima che mettano i nomi».","choices":[["Vuoi soprattutto una regola più partecipata. È questo che intendi?","La formula conserva un cambiamento della regola che Nora ha escluso. Il punto verificato riguarda il momento in cui comunica le disponibilità."],["Ti va bene il criterio. Vorresti poter dire quando sei libera prima che vengano inseriti i nomi. Ti ritrovi in questa sintesi?","La sintesi riprende il criterio accettato e la richiesta precisa. Dopo la conferma puoi aggiornare il Quaderno."],["Allora proponi al gruppo di riscrivere il calendario da capo con tutti presenti.","È una soluzione aggiunta dal Tarologo. Prima serve una restituzione fedele, poi Nora potrà decidere se desidera un passo pratico."]],"correct":1,"next":"Nora: «Sì. È il momento che voglio cambiare». Quaderno: Bagatto e Giustizia avvicinati da Nora. Ipotesi iniziale sulla regola superata. Sintesi concordata: comunicare le disponibilità prima che vengano assegnati i turni."}]};
const PRACTICE_EXAMPLES = {
 17:'«Guarda i 22 Arcani e dividili secondo la sensazione che ti danno: favorevole, sfavorevole o senza una preferenza chiara». La consegna mette i tre gruppi sullo stesso piano.',
 24:'«Queste due scene hanno qualcosa in comune per te? Se le preferisci separate, possiamo lasciarle così». Prima ascolta un motivo per ciascuna carta. Sul Tavolo prova a cambiare la distanza soltanto dopo aver immaginato la risposta.',
 52:'«Ti pesa che fra voi i contatti si siano interrotti. Ho capito bene?». La riformulazione conserva il fatto e l’emozione. Lascia ad Anna la possibilità di precisare che cosa le pesa.',
 60:'«Dove nella tua esperienza i pezzi stanno insieme? Il Sole riguarda lo stesso momento?». Riprendi le parole del Postulante e chiedi separatamente quale ruolo abbia la seconda immagine.',
 76:'«Vuoi continuare a vederla e desideri che ti consulti prima di decidere. È così?». Controlla che le due parti siano riconoscibili e che il rapporto con la Torre resti aperto finché Elisa lo chiarisce.',
 78:'Dato osservato: carte accostate su proposta del Tarologo. Parole: «Vorrei che mi consultasse prima di decidere». Ipotesi superata: desiderio di distanza. Sintesi verificata: desidera essere consultata prima della decisione.',
 80:'«Ti va bene il criterio dei turni e vorresti comunicare le tue disponibilità prima che siano assegnati. È così?». Nel Quaderno distingui il gesto di avvicinare le carte, le parole di Nora e l’ipotesi superata sulla regola.'
};
function methodScene(d){
 const scene=METHOD_SCENES[d.id];
 if(!scene)return '';
 const [title,setting,decision,evidence]=scene;
 return `<section class="method294-scene"><small>Scena didattica didattica</small><h3>${X(title)}</h3><p>${X(setting)}</p><p><strong>Come interviene il Tarologo.</strong> ${X(decision)}</p><p><strong>Da quali elementi parte.</strong> ${X(evidence)}</p></section>`;
}
Object.assign(METHOD_EXERCISES,{"1":[{"cards":[5],"title":"Una domanda sulle origini","situation":"Il Postulante prende in mano il Papa.","words":"«Queste immagini vengono dall’antico Egitto?»","correct":0,"choices":[["Le carte da gioco sono documentate in Europa prima dei Trionfi. Che cosa del Papa ti ha fatto pensare all’Egitto?","Distingui il dato storico e chiedi quale elemento della figura abbia suscitato l’associazione."],["Ti interessa sapere se questa carta conservi un insegnamento segreto?","La domanda introduce l’idea di un insegnamento segreto."],["Preferisci che ti spieghi che cosa significa il Papa?","Proponi una spiegazione del significato della carta prima di capire la curiosità del Postulante."]],"next":""}],"2":[{"cards":[8],"title":"La spada della Giustizia","situation":"Il Postulante indica la mano della figura.","words":"«La spada sembra sempre sul punto di cadere.»","correct":1,"choices":[["Che cosa ti fa temere il giudizio della figura?","Hai introdotto il timore del giudizio."],["Che cosa te la fa sembrare sul punto di cadere?","La domanda riprende l’impressione riferita e lascia che la persona la spieghi."],["Cosa succederebbe se la spada cadesse su qualcuno?","La domanda inserisce una persona sotto la spada."]],"next":""}],"3":[{"cards":[1],"title":"Il banco del Bagatto","situation":"Il Postulante guarda gli oggetti sul tavolo.","words":"«Ha preparato tutto, eppure guarda altrove.»","correct":2,"choices":[["Qual è il trucco che sta per mostrare?","La frase attribuisce già al personaggio un trucco."],["Che cosa lo fa temere di essere giudicato?","Nelle parole raccolte manca ancora l’idea del giudizio."],["Che cosa immagini che stia aspettando mentre guarda altrove?","Riprendi il contrasto osservato. Se parla di un collega che proverà il lavoro, puoi chiedere che cosa vorrebbe sapere dopo la prova."]],"next":""}],"5":[{"cards":[20],"title":"La voce nel Giudizio","situation":"Irene indica la scena della tromba.","words":"«Finalmente qualcuno parla.»","correct":0,"choices":[["Chi immagini che stia parlando nella scena?","Prima di attribuire la voce all’angelo chiedi a Irene chi sia il personaggio. Potrebbe indicare una figura in basso."],["Chi ti sta chiamando?","Trasformi il parlare in una chiamata rivolta a lei."],["Che cosa vorrebbe annunciarti l’angelo?","Attribuisci già la voce all’angelo."]],"next":""}],"6":[{"cards":[7],"title":"La risposta sul trasferimento","situation":"Il Postulante guarda il Carro e vuole conoscere l’esito della sua richiesta.","words":"«Vuol dire che mi daranno il trasferimento?»","correct":2,"choices":[["Che cosa ti fa pensare che il Carro risponda di sì?","Hai già introdotto un esito positivo."],["Prima guardiamo un’altra carta per capire meglio.","Rimandi il chiarimento su ciò che il metodo permette di fare."],["Possiamo esplorare che cosa conta per te mentre aspetti la risposta. Quale dettaglio del Carro ti ha fatto pensare al trasferimento?","Chiarisci il lavoro proposto e torni a un elemento che il Postulante può indicare."]],"next":""}],"7":[{"cards":[18],"title":"Due persone davanti alla Luna","situation":"In due sedute distinte la Luna ha suscitato osservazioni differenti.","words":"«Finalmente posso passare da sola». / «L’acqua mi fa perdere l’equilibrio».","correct":1,"choices":[["A entrambe chiederei di raccontare quando si sono sentite minacciate.","Assegni lo stesso timore a due racconti differenti."],["Alla prima chiederei che effetto le fa passare da sola. Alla seconda che cosa nell’acqua le dà quella sensazione.","Ciascuna domanda parte da un elemento introdotto dalla persona."],["A entrambe chiederei chi dovrebbe accompagnarle.","Introduci una presenza che nessuna delle due ha indicato."]],"next":""}],"8":[{"cards":[4],"title":"Lo scettro e l’intenzione","situation":"Il Postulante guarda l’Imperatore.","words":"«Tiene lo scettro perché vuole comandare.»","correct":0,"choices":[["Che cosa nella figura ti dà l’impressione che voglia comandare?","Distingui il dettaglio visibile dall’intenzione attribuita."],["Chi vuole comandarti nella vita?","Trasformi l’idea sul personaggio in una situazione personale già data per certa."],["Dunque lo scettro ti ricorda la tua voglia di comandare?","Attribuisci al Postulante l’intenzione che ha descritto nella figura."]],"next":""}],"10":[{"cards":[4,8],"title":"Due modi di parlare delle regole","situation":"La Postulante ha usato la parola regole per entrambe le carte.","words":"«Con lui so quali regole valgono.» / «Qui le regole le usa qualcuno che ha già deciso.»","correct":2,"choices":[["Quale delle due persone ha più autorità?","Le frasi distinguono due effetti delle regole, non il grado di autorità."],["In entrambe le situazioni ti pesa dover seguire le regole?","Attribuisci un peso anche alla prima scena, nella quale potrebbe emergere orientamento."],["Che cosa ti permette di fare conoscere le regole nella prima scena? Da che cosa capisci che nell’altra hanno già deciso?","Ogni domanda approfondisce la funzione delle regole nella scena a cui si riferisce."]],"next":""}],"11":[{"cards":[12],"title":"Il volto dell’Appeso","situation":"Il Postulante indica due dettagli della carta.","words":"«Qui sembra legato, ma il viso è tranquillo.»","correct":1,"choices":[["Che cosa gli impedisce di liberarsi?","Presupponi che desideri liberarsi."],["Come stanno insieme, per te, il legaccio e quel viso tranquillo?","Riprendi entrambi i particolari e lasci alla persona il tempo di costruire la scena."],["In quale momento della tua vita ti sei sentito bloccato?","Anticipi il collegamento personale e gli attribuisci un significato."]],"next":""}],"12":[{"cards":[18],"title":"Il cane che aspetta","situation":"Il Postulante ha raccontato che un cane si è fermato e che l’altro è già avanti.","words":"«Vorrebbe che quello davanti si voltasse un momento.»","correct":0,"choices":[["Ti ricorda qualcosa, quel voltarsi un momento?","Verifichi se il gesto abbia un legame con la sua esperienza. Se cita un collega, puoi chiedergli che cosa avrebbe voluto domandargli."],["Gli serve qualcuno che lo spinga a ripartire?","Hai sostituito il voltarsi con un intervento più forte."],["Chi ti ha lasciato indietro?","Supponi che la scena riguardi un abbandono personale."]],"next":""}],"13":[{"cards":[9,0],"title":"La lanterna e il silenzio","situation":"La Postulante guarda l’Eremita, dice una frase e si ferma per qualche istante.","words":"«Mi viene in mente mio padre.»","correct":1,"choices":[["Forse tuo padre ti guidava come la lanterna guida il Matto.","La forma è gentile, ma contiene un’ipotesi sul rapporto con il padre."],["Se ti va, possiamo restare un momento su ciò che ti ha fatto pensare a lui.","L’invito segue la sua associazione e le consente di continuare o fermarsi."],["Che cosa è successo con tuo padre?","Passi dal ricordo a un episodio senza sapere se desideri parlarne."]],"next":"La Postulante indica la mano. «Teneva così la torcia quando saltava la corrente.» Puoi chiederle che cosa le torna in mente di quei momenti."}],"14":[{"cards":[1],"title":"Gli oggetti sul banco","situation":"Il Postulante osserva le mani del Bagatto.","words":"«Anch’io mi blocco quando devo fare tutto.»","correct":2,"choices":[["Forse vuol dire che sei molto scrupoloso.","Riformuli in positivo prima di sapere quale sia la difficoltà."],["Che cosa ti impedisce di delegare?","Presupponi che possa delegare e che sia questo il problema."],["Quando dici tutto, quali cose ti trovi a dover fare nello stesso momento?","Chiedi un esempio preciso prima di riformulare."]],"next":"«Sto rispondendo a un cliente e il collega mi fa un’altra domanda.» Ora puoi verificare se sia proprio quella sovrapposizione a creargli difficoltà."}],"15":[{"cards":[18],"title":"La strada fra le torri","situation":"La Postulante indica lo spazio in fondo alla Luna.","words":"«C’è un passaggio, ma per adesso starei qui.»","correct":0,"choices":[["Che cosa rende sensato restare qui, per adesso?","La domanda esplora il motivo dell’attesa senza anticiparlo."],["Che cosa ti spaventa dall’altra parte?","Attribuisci la sosta alla paura."],["Chi nella tua vita ti impedisce di andare avanti?","Introduci un ostacolo personale che la Postulante non ha descritto."]],"next":"«Prima vorrei vedere se dall’altra parte c’è qualcuno.» Puoi verificare se quell’attesa le ricordi una situazione concreta."}],"16":[{"cards":[0],"title":"Il primo incontro con Paolo","situation":"Paolo si è appena seduto. Il mazzo è ancora chiuso.","words":"«Vorrei sapere se faccio bene a lasciare il lavoro.»","correct":2,"choices":[["Scegli una carta per il lavoro e una per il cambiamento.","Proponi una disposizione prima di aver chiarito il metodo e concordato il tema."],["Raccontami perché vuoi lasciare il lavoro.","Dai per deciso che voglia lasciarlo e non chiarisci quale lavoro proponi."],["Possiamo usare le immagini per esplorare la scelta. Quale parte vorresti capire meglio?","Chiarisci il compito e lasci a Paolo il modo di circoscriverlo."]],"next":"«Vorrei capire se sono stanco del lavoro o dei turni.»"},{"cards":[0],"title":"Prima di aprire il mazzo","situation":"Ora Paolo ha capito come verranno usate le carte.","words":"«Vorrei capire se sono stanco del lavoro o dei turni.»","correct":1,"choices":[["Allora prendiamo i turni come causa della stanchezza.","La distinzione resta da esplorare. Paolo ha ancora aperte entrambe le possibilità."],["Ti va di partire dalla differenza fra il lavoro e l’organizzazione dei turni?","Verifichi il tema con Paolo prima di passare alla consegna."],["Partiamo dal lavoro in generale e vediamo cosa viene fuori.","Perdi la distinzione precisa che Paolo ha appena introdotto."]],"next":"Se Paolo conferma, puoi presentare i 22 Arcani e spiegare come scegliere i tre gruppi. Gli lasci il tempo di chiedere chiarimenti."}]});
function methodExercise(d){
 const steps=METHOD_EXERCISES[d.id];
 if(!steps)return '';
 const state=progress(d.id).method294||{};
 return `<details class="s231-quiz method294-exercise" id="method294-exercise">
 <summary><span>${d.id===80?'Caso finale · I turni della sala prove':'Esercizio · '+X(steps[0].title)}</span><small>Scenari didattici</small></summary>
 <div class="s231-quiz-inner method294-steps">${methodSteps(d.id,state)}</div></details>`;
}
function methodSteps(id,state){
 const steps=METHOD_EXERCISES[id];
 const index=Number.isInteger(state.step)&&steps[state.step]?state.step:0;
 const step=steps[index],choice=state.selected?.[index];
 const confirmed=state.confirmed?.[index]===choice&&Number.isInteger(choice)&&!!step.choices[choice];
 return `<fieldset class="s231-question" data-method-step="${index}"><legend>${X(step.title)}</legend>
 ${step.cards? `<figure class="course302-arcana">${step.cards.map(id=>`<img src="${X(cardImg(id))}" alt="${X(NAMES[id])} · Marsiglia Conver" loading="lazy">`).join('')}</figure>`:''}
 <p>${X(step.situation)}</p><p><strong>${X(step.words)}</strong></p><p>Quale intervento faresti adesso?</p>
 ${step.choices.map(([label],i)=>`<label class="s231-option"><input type="radio" name="method294-choice" data-method-choice value="${i}" ${choice===i?'checked':''} ${confirmed?'disabled':''}><span>${X(label)}</span></label>`).join('')}
 <div class="s231-quiz-footer">${!confirmed?`<button type="button" class="s231-grade" data-x="method-confirm" ${Number.isInteger(choice)?'':'disabled'}>Conferma la scelta</button>`:''}
 ${index>0?'<button type="button" class="st-mini" data-x="method-prev">Passaggio precedente</button>':''}</div>
 ${confirmed?`<div class="s231-answer ${choice===step.correct?'s231-good':'s231-bad'}" role="status" tabindex="-1" data-method-feedback><strong>${choice===step.correct?'Scelta coerente':'Rivedi questa scelta'}.</strong> ${X(step.choices[choice][1])}
 ${choice!==step.correct?`<p><strong>Intervento proposto.</strong> ${X(step.choices[step.correct][0])}</p>`:''}
 ${step.next?`<p>${X(step.next)}</p>`:''}</div>
 <div class="s231-quiz-footer">${index<steps.length-1?'<button type="button" class="s231-grade" data-x="method-next">Passaggio successivo</button>':`<button type="button" class="st-mini" data-x="method-reset">${steps.length>1?'Ripeti il caso':'Ripeti l’esercizio'}</button>`}</div>`:''}</fieldset>`;
}
function methodAction(id,cmd,value){
 const box=host.querySelector('.method294-steps'),steps=METHOD_EXERCISES[id];
 if(!box||!steps)return;
 const index=Number(box.querySelector('[data-method-step]').dataset.methodStep);
 const old=progress(id).method294||{};
 const state={step:index,selected:{...old.selected},confirmed:{...old.confirmed}};
 const confirmed=Number.isInteger(state.confirmed[index]);
 if(cmd==='select'&&!confirmed&&steps[index].choices[value]){
  state.selected[index]=value;
  saveSection(id,{method294:state});
  box.querySelector('[data-x="method-confirm"]').disabled=false;
  return;
 }
 if(cmd==='confirm'&&!confirmed&&steps[index].choices[state.selected[index]])state.confirmed[index]=state.selected[index];
 else if(cmd==='next'&&confirmed&&index<steps.length-1)state.step++;
 else if(cmd==='prev'&&index>0)state.step--;
 else if(cmd==='reset'&&confirmed&&index===steps.length-1){state.step=0;state.selected={};state.confirmed={};}
 else return;
 saveSection(id,{method294:state});
 box.innerHTML=methodSteps(id,state);
 (cmd==='confirm'?box.querySelector('[data-method-feedback]'):box.querySelector('input:not([disabled]),button'))?.focus({preventScroll:true});
 if(cmd==='next'||cmd==='prev'||cmd==='reset')box.scrollIntoView({block:'nearest'});
}

const LESSON_LAB297=JSON.parse(document.getElementById('course297-lesson-data').textContent);
const COURSE299=JSON.parse(document.getElementById('course299-dialogues').textContent);
const FOLLOW56=[
 ['Aspetta qualche giorno, poi decidi se lasciare il lavoro.','Hai mantenuto la tua proposta di fare una pausa. Il Postulante ha appena chiarito che la pausa, da sola, non gli dà il dato che cerca.'],
 ['Quale informazione sui turni ti permetterebbe di valutare la scelta? Come potresti ottenerla?','Riprendi la correzione e gli lasci scegliere sia il dato sia il modo di ottenerlo.'],
 ['Chiedi subito un turno di prova al nuovo responsabile.','Proponi un’azione prima di sapere quale informazione gli serve. Un chiarimento sui turni potrebbe già bastargli.']
];
function dialogue299(id){
 const model=COURSE299.dialogue[id];
 if(!model)return '';
 return `<div class="c299-dialogue">
 <dl>${model.turns.map(([speaker,text])=>`<div><dt>${speaker==='T'?'Tarologo':'Postulante'}</dt><dd>«${X(text)}»</dd></div>`).join('')}</dl>
 <p><strong>Cosa fare dopo.</strong> ${X(model.result)}</p></div>`;
}
function workedExample299(id){
 if(id===56)return `<section id="c299-model-56" class="c299-example"><h3>Dal Carro e dall’Eremita a una scelta praticabile</h3>
 <p>Nel dialogo didattico l’Eremita acquista una funzione concreta dopo la risposta del Postulante. Il Tarologo propone una lettura e chiede se gli corrisponda. Quando il Postulante la precisa, la domanda successiva parte da quella precisazione.</p>
 ${dialogue299(id)}
 <p>La domanda di continuità del <em>Metodo</em> e il ponte con la vita quotidiana di <em>Iniziare subito</em> orientano questa sequenza. La lanterna riprende l’immagine narrativa dell’Eremita nel <em>Viaggio del Matto</em>. Qui il suo significato è stabilito dal Postulante nel dialogo.</p>
 </section>`;
 return `<details class="did-fold c299-example"><summary>Come prosegue il dialogo · esempio didattico</summary>${dialogue299(id)}</details>`;
}
function follow56Html299(){
 const answer=progress(56).c299Follow;
 return `<fieldset class="s231-question c299-follow">
 <legend>Dopo che il Postulante ti corregge</legend>
 <p>Il Postulante risponde: «Una pausa da sola non basta. Mi serve sapere se il nuovo lavoro avrebbe turni compatibili con i miei impegni».</p>
 ${FOLLOW56.map(([text],index)=>`<label class="s231-option"><input type="radio" name="c299-follow" value="${index}" ${answer===index?'checked':''}><span>${X(text)}</span></label>`).join('')}
 <button type="button" class="s231-grade" data-c299-follow>Verifica il seguito</button>
 <div id="c299-follow-feedback" role="status" aria-live="polite">${follow56Feedback299(answer)}</div>
 </fieldset>`;
}
function follow56Feedback299(answer){
 if(!Number.isInteger(answer)||!FOLLOW56[answer])return '';
 return `<div class="s231-answer ${answer===1?'s231-good':'s231-bad'}"><p>${X(FOLLOW56[answer][1])}</p>
 <p><strong>Il passo concordato.</strong> Il Postulante sceglie di scrivere al referente domani in pausa pranzo per chiedere quanti turni serali siano previsti di solito. Negli appunti indica chi ha scelto il gesto, quale dato cerca e quando intende cercarlo.</p></div>`;
}
host.addEventListener('click',e=>{
 const control=e.target.closest('[data-c299-follow]');
 if(!control||U.lesson!==56)return;
 const selected=host.querySelector('input[name="c299-follow"]:checked');
 const result=host.querySelector('#c299-follow-feedback');
 if(!selected){result.textContent='Scegli un intervento per proseguire.';return;}
 const index=Number(selected.value);
 if(!Number.isInteger(index)||!FOLLOW56[index])return;
 saveSection(56,{c299Follow:index});
 result.innerHTML=follow56Feedback299(index);
});

const BOARD_NAMES298=['Il Matto','Il Bagatto','La Papessa','L’Imperatrice','L’Imperatore','Il Papa','L’Innamorato','Il Carro','La Giustizia','L’Eremita','La Ruota della Fortuna','La Forza','L’Appeso','L’Arcano senza nome','La Temperanza','Il Diavolo','La Torre','La Stella','La Luna','Il Sole','Il Giudizio','Il Mondo'];
const BOARD_GROUPS298={P:'Positive',N:'Negative',T:'Neutre',U:'Senza polarità'};
function boardTable298(id,key){
 const tables=LESSON_LAB297[id]?.tables;
 return tables?.find(t=>t.key===(key??progress(id).c298Selected))||tables?.[0]||null;
}
function boardSetup298(table){
 const counters={};
 const classified=Object.keys(table.groups).length>0;
 const labels=classified?Object.entries(BOARD_GROUPS298).filter(([group])=>table.cards.some(id=>(table.groups[id]||'U')===group)):[];
 const lanes=Object.fromEntries(labels.map(([group],index)=>[group,index]));
 const cards=table.savedCards?.map(c=>({id:c.id,x:c.x+30,y:c.y+35}))||table.cards.map((id,index)=>{
  if(!classified)return {id,x:30+(index%5)*125,y:35+Math.floor(index/5)*200};
  const group=table.groups[id]||'U',count=counters[group]??0;
  counters[group]=count+1;
  return {id,x:30+lanes[group]*262+(count%2)*112,y:62+Math.floor(count/2)*196};
 });
 return {cards,labels,width:Math.max(620,...cards.map(c=>c.x+150)),height:Math.max(300,...cards.map(c=>c.y+214))};
}
function board298(id,table){
 const {cards,labels,width,height}=boardSetup298(table);
 const saved=progress(id).c298Boards?.[table.key]||{};
 return `<div class="c298-board" data-c298-lesson="${id}" data-c298-key="${X(table.key)}">
 <svg viewBox="0 0 ${width} ${height}" style="--c298-aspect:${width}/${height}" role="group" aria-label="Tavolo dell’esercizio. Trascina le carte o spostale con le frecce.">
 <rect class="c298-felt" width="${width}" height="${height}"/>
 ${labels.map(([,label],index)=>`<text class="c298-lane" x="${30+index*262}" y="38">${X(label)}</text>`).join('')}
 ${cards.map(c=>{
  const name=BOARD_NAMES298[c.id],point=saved[c.id];
  const x=Number.isFinite(point?.x)?Math.max(0,Math.min(width-96,point.x)):c.x;
  const y=Number.isFinite(point?.y)?Math.max(0,Math.min(height-182,point.y)):c.y;
  return `<g tabindex="0" role="button" aria-label="${X(name)}. Usa le frecce per spostare la carta." data-c298-card="${c.id}" data-xpos="${x}" data-ypos="${y}" transform="translate(${x} ${y})">
  <title>${X(name)}</title><rect class="c298-card-back" width="96" height="172" rx="5"/><image href="${X(cardImg(c.id))}" width="96" height="172"/><text class="c298-card-label" x="48" y="185" textLength="${Math.min(88,name.length*5)}" lengthAdjust="spacingAndGlyphs">${X(name)}</text></g>`;
 }).join('')}</svg>
 <button type="button" class="st-mini" data-c298-reset>Ripristina disposizione iniziale</button>
 </div>`;
}
function updateBoards298(id,table,cardId,point){
 for(const board of document.querySelectorAll('.c298-board')){
  if(+board.dataset.c298Lesson!==id||board.dataset.c298Key!==table.key)continue;
  const card=board.querySelector(`[data-c298-card="${cardId}"]`);
  if(card)setBoardPoint298(card,point);
 }
}
function setBoardPoint298(card,{x,y}){
 card.dataset.xpos=x;card.dataset.ypos=y;
 card.setAttribute('transform',`translate(${x} ${y})`);
}
function saveBoardPoint298(id,table,card,point){
 const boards={...progress(id).c298Boards};
 boards[table.key]={...boards[table.key],[card]:point};
 saveSection(id,{c298Boards:boards});
 updateBoards298(id,table,card,point);
}
function clampBoardPoint298(svg,x,y){
 const {width,height}=svg.viewBox.baseVal;
 return {x:Math.max(0,Math.min(width-96,x)),y:Math.max(0,Math.min(height-188,y))};
}
let drag298=null;
document.addEventListener('pointerdown',e=>{
 const card=e.target.closest?.('[data-c298-card]');
 if(!card||drag298||e.button!==0)return;
 const svg=card.ownerSVGElement,matrix=svg.getScreenCTM();
 if(!matrix)return;
 const inverse=matrix.inverse(),start=new DOMPoint(e.clientX,e.clientY).matrixTransform(inverse);
 drag298={pointer:e.pointerId,card,svg,inverse,start,x:+card.dataset.xpos,y:+card.dataset.ypos};
 card.parentNode.append(card);
 card.focus({preventScroll:true});card.setPointerCapture(e.pointerId);
});
document.addEventListener('pointermove',e=>{
 const d=drag298;
 if(d?.pointer!==e.pointerId)return;
 const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(d.inverse);
 setBoardPoint298(d.card,clampBoardPoint298(d.svg,d.x+p.x-d.start.x,d.y+p.y-d.start.y));
});
function finishBoardDrag298(e,cancel=false){
 const d=drag298;
 if(d?.pointer!==e.pointerId)return;
 drag298=null;
 if(cancel){setBoardPoint298(d.card,{x:d.x,y:d.y});return;}
 const board=d.card.closest('.c298-board');
 if(!board)return;
 const id=+board.dataset.c298Lesson,table=boardTable298(id,board.dataset.c298Key);
 const point={x:+d.card.dataset.xpos,y:+d.card.dataset.ypos};
 if(table&&(point.x!==d.x||point.y!==d.y))saveBoardPoint298(id,table,+d.card.dataset.c298Card,point);
}
document.addEventListener('pointerup',finishBoardDrag298);
document.addEventListener('pointercancel',e=>finishBoardDrag298(e,true));
document.addEventListener('keydown',e=>{
 const card=e.target.closest?.('[data-c298-card]'),move={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
 if(!card||!move)return;
 e.preventDefault();e.stopPropagation();
 const board=card.closest('.c298-board'),id=+board.dataset.c298Lesson,table=boardTable298(id,board.dataset.c298Key);
 if(table)saveBoardPoint298(id,table,+card.dataset.c298Card,clampBoardPoint298(card.ownerSVGElement,+card.dataset.xpos+move[0]*12,+card.dataset.ypos+move[1]*12));
},true);
document.addEventListener('click',e=>{
 const control=e.target.closest?.('[data-c298-reset]');
 if(!control)return;
 const board=control.closest('.c298-board'),id=+board.dataset.c298Lesson,table=boardTable298(id,board.dataset.c298Key);
 if(!table)return;
 const boards={...progress(id).c298Boards};delete boards[table.key];
 saveSection(id,{c298Boards:boards});
 for(const c of boardSetup298(table).cards)updateBoards298(id,table,c.id,c);
});
window.Corso298Board={get:boardTable298,render:board298};

function newLesson297(d){
 const item=LESSON_LAB297[d.id];
 if(!item)return '';
 return `<section class="new282-chapter c297-reading">
 <h3>${X(item.title)}</h3>${item.paragraphs.map(p=>`<p>${X(p)}</p>`).join('')}
 ${d.id===56?workedExample299(56):''}
 <p><a href="#c297-lesson-lab" data-c297-jump>Vai al Laboratorio della lezione ↓</a></p></section>`;
}
function lessonLab297(d){
 const item=LESSON_LAB297[d.id];
 if(!item)return '';
 const state=progress(d.id),confirmed=d.id===23?state.c305JusticeChoice:state.c297Choice;
 return `<section id="c297-lesson-lab" class="c283-practice c297-lab" aria-labelledby="c297-lab-title">
 <div class="c283-practice-inner"><h3 id="c297-lab-title">Laboratorio della lezione</h3>
 <p class="c297-instruction">${X(item.instruction)}</p>
 ${item.tables.length>1?`<div class="c297-table-actions">${item.tables.map(t=>`<button type="button" class="st-mini" data-c298-select="${X(t.key)}" aria-pressed="${t.key===boardTable298(d.id).key}">${X(t.label)}</button>`).join('')}</div>`:''}
 <div id="c298-inline-board">${board298(d.id,boardTable298(d.id))}</div>
 <div class="c297-table-actions">${item.tables.map(t=>`<button type="button" class="s231-grade" data-c297-open="${X(t.key)}">${item.tables.length===1?'Apri il Tavolo dell’esercizio':X('Apri il Tavolo di '+t.label)}</button>`).join('')}</div>
 <p id="c297-table-error" role="status" hidden></p>
 <fieldset class="s231-question">
 <legend>La tua scelta</legend>
 ${item.options.map(([label],index)=>`<label class="s231-option"><input type="radio" name="c297-choice" value="${index}" ${confirmed===index?'checked':''}><span>${X(label)}</span></label>`).join('')}
 <button type="button" class="s231-grade" data-c297-confirm>Verifica la scelta</button>
 <div id="c297-feedback" role="status" aria-live="polite">${labFeedback297(item,confirmed)}</div>
 </fieldset>
 ${d.id===56?`<div id="c299-follow-stage" ${Number.isInteger(confirmed)?'':'hidden'}>${follow56Html299()}</div>`:workedExample299(d.id)}
 </div></section>`;
}
function labFeedback297(item,index){
 const selected=item.options[index];
 if(!selected||!Number.isInteger(index))return '';
 const [label,reason,works]=selected;
 const example=item.options.find(option=>option[2])[0];
 return `<div class="s231-answer ${works?'s231-good':'s231-bad'}">
 <p><strong>${works?'Scelta coerente':'Da rivedere'}.</strong> ${X(reason)}</p>
 ${works?'':`<p><strong>Intervento possibile.</strong> ${X(example)}</p>`}
 <p><strong>Per continuare.</strong> ${X(item.debrief)}</p></div>`;
}
host.addEventListener('click',e=>{
 const control=e.target.closest('[data-c297-open],[data-c297-confirm],[data-c297-jump],[data-c298-select]');
 if(!control)return;
 const id=U.lesson,item=LESSON_LAB297[id];
 if(!item)return;
 if(control.hasAttribute('data-c297-jump')){
  e.preventDefault();
  const table=host.querySelector('[data-c297-open]');
  table?.focus({preventScroll:true});table?.scrollIntoView({block:'center'});
  return;
 }
 if(control.hasAttribute('data-c298-select')){
  const selected=boardTable298(id,control.dataset.c298Select);
  saveSection(id,{c298Selected:selected.key});
  host.querySelector('#c298-inline-board').innerHTML=board298(id,selected);
  for(const b of host.querySelectorAll('[data-c298-select]'))b.setAttribute('aria-pressed',String(b.dataset.c298Select===selected.key));
  return;
 }
 if(control.hasAttribute('data-c297-open')){
  const table=item.tables.find(t=>t.key===control.dataset.c297Open);
  if(!table)return;
  const error=host.querySelector('#c297-table-error');
  error.hidden=true;
  const ok=window.CorsoTable263?.open?.('lesson',id,[],table,control);
  if(!ok){error.textContent='Il Tavolo non è disponibile in questo momento.';error.hidden=false;}
  return;
 }
 const feedback=host.querySelector('#c297-feedback');
 const answer=host.querySelector('input[name="c297-choice"]:checked');
 if(!answer){feedback.textContent='Scegli una risposta prima di verificare.';return;}
 const index=Number(answer.value);
 if(!item.options[index])return;
 saveSection(id,{[id===23?'c305JusticeChoice':'c297Choice']:index});
 feedback.innerHTML=labFeedback297(item,index);
 if(id===56)host.querySelector('#c299-follow-stage').hidden=false;
});

function guidedExample302(id){
 const example=PRACTICE_EXAMPLES[id]||COURSE299.practice[id]?.[1];
 return example?`<details class="did-fold"><summary>Mostra un esempio commentato</summary><p>${X(example)}</p></details>`:'';
}
function finalUnitHtml283(d){
 const isLast=!DATA.lessons[d.id]||DATA.lessons[d.id].unit!==d.unit;
 return isLast?`<section class="c283-unit-end" aria-label="Fine unità ${d.unit}"><h3>Hai completato le lezioni dell’unità ${d.unit}</h3><p>Puoi verificare ciò che hai compreso con cinque domande. Le risposte vengono salvate nel tuo percorso di studio; puoi riprovare quando vuoi.</p>${quizHtml231(d.unit)}</section>`:'';
}
function render(){
 window.CorsoTable263?.close?.(true);
 window.CorsoInline223?.detach?.();
 if(U.view==='notebook')return renderNotebookView();
 if(U.view==='index')return renderIndexView();
 const d=DATA.lessons[U.lesson-1],done=record.done.includes(d.id);
 const hasClean=d.id<=62,exercise=typeof MODS[d.id]==='function';
 /* Printed-page mapping verified against the THREE actual embedded PDFs.  Un metodo:
    printed 5–80 => PDF +6, printed 87–370 => PDF +2 (four skipped pages
    in the original PDF around the case-study section). */
 const refs286=[...(window.COURSE286_REFERENCES?.[d.id]||[])];
 for(const [book,printed,pdf,topic] of ({"1":[["metodo","iii",3,"Introduzione storica"]],"2":[["viaggio",251,259,"Le Virtù Cardinali"]],"3":[["viaggio",243,251,"Il Bagatto nella progressione degli Arcani"]],"4":[["iniziare",215,225,"Le catene di abbinamenti"]],"5":[["metodo",329,331,"Analisi proiettiva del Giudizio"]],"6":[["metodo","iii",3,"Origini e letture esoteriche"],["viaggio",35,43,"Il Carro nel racconto"]],"7":[["viaggio",79,87,"La Luna nel racconto"]],"8":[["iniziare",7,17,"Principi del metodo proiettivo"],["viaggio",23,31,"L’Imperatore nel racconto"]],"9":[["iniziare",155,165,"Dai segnali alla verifica"],["viaggio",43,51,"L’Eremita nel racconto"]],"10":[["viaggio",39,47,"La Giustizia nel racconto"]],"11":[["viaggio",55,63,"L’Appeso nel racconto"]],"12":[["viaggio",105,113,"Strutturare le narrazioni"]]})[d.id]||[])refs286.push({book,printed,pdf,topic});
 for(const [book,printed,pdf,topic] of ({"13":[["viaggio",43,51,"L’incontro con l’Eremita"]],"14":[["viaggio",113,121,"Analisi narrativa del Bagatto"]],"15":[["viaggio",79,87,"La Luna nel racconto"]],"16":[["metodo",48,54,"Attività preliminari"],["iniziare",89,99,"Il colloquio preliminare"],["viaggio",7,15,"Il Matto apre il cammino"]]})[d.id]||[])refs286.push({book,printed,pdf,topic});
 for(const [book,printed,pdf,topic] of ({"17":[["metodo",28,34,"La selezione delle carte nella pratica"],["viaggio",7,15,"Il Matto apre il cammino"]],"18":[["viaggio",75,83,"L’incontro con la Stella"]],"19":[["viaggio",71,79,"La Torre nel racconto"]],"20":[["viaggio",43,51,"L’incontro con l’Eremita"]]})[d.id]||[])refs286.push({book,printed,pdf,topic});
 for(const [book,printed,pdf,topic] of ({"21":[["viaggio",35,43,"Il Carro nel racconto"]],"22":[["viaggio",15,23,"L’incontro con la Papessa"]],"23":[["iniziare",157,167,"Giustizia e Logos: esempio 1"],["iniziare",159,169,"Peso della polarità"],["iniziare",161,171,"Scala di fiducia"],["iniziare",169,179,"Emanuela: classificazione e letture proposte"]],"24":[["viaggio",71,79,"La Torre nel racconto"]]})[d.id]||[])refs286.push({book,printed,pdf,topic});
 if(d.id===21)refs286.push({book:'iniziare',printed:169,pdf:179,topic:'Emanuela: classificazione pubblicata'});
 for(const [book,printed,pdf,topic] of ({"25":[["iniziare",299,309,"Dialogo e accostamento di riferimento"]],"26":[["iniziare",303,313,"Dialogo e accostamento di riferimento"]],"27":[["iniziare",307,317,"Dialogo e accostamento di riferimento"]],"28":[["iniziare",311,321,"Dialogo e accostamento di riferimento"]],"29":[["iniziare",315,325,"Dialogo e accostamento di riferimento"]]})[d.id]||[])refs286.push({book,printed,pdf,topic});
 for(const [book,printed,pdf,topic] of ({"30":[["iniziare",319,329,"Dialogo e accostamento di riferimento"]],"31":[["iniziare",323,333,"Dialogo e accostamento di riferimento"]],"32":[["iniziare",327,337,"Dialogo e accostamento di riferimento"]],"33":[["iniziare",331,341,"Dialogo e accostamento di riferimento"]],"34":[["iniziare",335,345,"Dialogo e accostamento di riferimento"]]})[d.id]||[])refs286.push({book,printed,pdf,topic});
 if(d.id===56)refs286.push(
  {book:'metodo',printed:113,pdf:115,topic:'La domanda di continuità'},
  {book:'iniziare',printed:243,pdf:253,topic:'Collegare alla vita (pacing nel ponte pratico)'},
  {book:'viaggio',printed:43,pdf:51,topic:'L’Eremita e la lanterna'});
 const references=refs286.map(r=>{const bookTitle=r.book==='metodo'?'Un metodo proiettivo':r.book==='iniziare'?'Iniziare subito con il metodo proiettivo':'Il viaggio del Matto';return `<button type="button" class="new286-ref-card book-${r.book}" data-x="open-source" data-book="${r.book}" data-page="${r.pdf}" data-bridge-anchor="ref294-${d.id}-${r.book}-${r.pdf}" title="${X(bookTitle)} · ${X(r.topic)} · PDF ${r.pdf}"><span class="new286-ref-kicker">${r.relation==='correlato'?'Approfondimento collegato':'Manuale di riferimento'}</span><span class="new286-ref-book">${X(bookTitle)}</span><span class="new286-ref-topic">${X(r.topic)}</span><span class="new286-ref-page">Pagina stampata ${X(r.printed)} · PDF ${r.pdf}</span></button>`;}).join('');
 const work=exercise?`<details class="st-activity-details" id="st-atelier-wrapper"><summary>Laboratorio della lezione</summary>${lessonAtelier(d.id)}</details>`:'';
 const s216Level=d.id<=10?'Fondamenti':d.id<=40?'Linguaggio degli Arcani':d.id<=62?'Metodo in azione':'Casi e autonomia';
 const s216Intro=`<section class="s216-brief s229-goal" aria-label="Obiettivo della lezione"><strong>Obiettivo</strong><p>${X(d.result)}</p></section>`;
 host.innerHTML=`<div class="st-frame s229-lesson-layout"><aside class="st-side ${U.menu?'is-visible':''}" id="st-side">${renderSide()}</aside><div class="st-work">
 <div class="st-toolbar s229-toolbar"><div class="st-crumb"><button class="st-mobile-toggle st-index-toggle" type="button" data-x="menu" aria-controls="st-side" aria-expanded="${U.menu?'true':'false'}">☰ Indice</button><span>Unità ${d.unit} di 16 · Lezione ${String(d.id).padStart(2,'0')} di 80</span></div><div class="st-actions"><button type="button" class="st-tool ${done?'is-done':''}" data-x="complete">${done?'✓ Studiata':'Segna come studiata'}</button></div></div>
 <article class="st-content-card"><header class="st-reading-head"><span class="st-label">LEZIONE ${String(d.id).padStart(2,'0')} · ${X(DATA.units[d.unit-1].title.toUpperCase())}</span><h2>${X(d.title)}</h2></header>
 <div class="st-reading-body">${didLesson(d)}
 <!-- Il Tavolo didattico si apre dalla barra superiore. -->
 <details class="did-fold did-deep" id="did-reading"><summary>Riferimenti puntuali ai manuali · ${refs286.length} ${refs286.length===1?'passaggio':'passaggi'}</summary><div class="new282-source-note">Apri direttamente il punto del manuale più utile per questa lezione. Ogni banner indica sia la pagina stampata sia la pagina effettiva del PDF incorporato.</div><div class="new282-source-links">${references}</div></details>
 
 ${LESSON_LAB297[d.id]?lessonLab297(d):methodExercise(d)}
 ${d.id===80?methodExercise(d):''}
 ${d.id>=35&&d.id<=46?guidedExample302(d.id):''}
 ${finalUnitHtml283(d)}
 <div class="st-bottom"><button type="button" class="st-back" data-x="lesson" data-val="${Math.max(1,d.id-1)}" ${d.id===1?'disabled':''}>← Lezione precedente</button><span class="st-completion">${done?'Lezione segnata come studiata':''}</span><button type="button" class="st-next" data-x="lesson" data-val="${Math.min(80,d.id+1)}" ${d.id===80?'disabled':''}>Lezione successiva →</button></div></div></article></div></div>`;
 // Il Tavolo didattico è ora nel pannello a discesa della barra superiore.
 // La Biblioteca è collegata direttamente ai PDF, senza estratti della vecchia numerazione.
 // I laboratori contestuali della vecchia numerazione non vengono montati nelle nuove lezioni.
}
let saveTimer=null,flashTimer=null;
function flash(){const el=document.getElementById('st-saved');if(el){el.classList.add('is-visible');clearTimeout(flashTimer);flashTimer=setTimeout(()=>el.classList.remove('is-visible'),1700)}}
host.addEventListener('input',e=>{
 const t=e.target;
 if(t.matches('[data-c299-note]')){saveSection(U.lesson,{c299Note:t.value});return;}
 if(t.matches('[data-c283-note]')){saveSection(U.lesson,{practice283:t.value});return;}
 if(t.matches('#c242-index-search')){filterIndex242(t.value);return;}
 if(t.matches('#st-search')){U.query=t.value;const wrap=document.getElementById('st-units');if(wrap)wrap.innerHTML=renderLessonList();return;}
 if(t.matches('[data-studio-note]')){record.notes[U.lesson]=t.value;host.querySelectorAll('[data-studio-note]').forEach(el=>{if(el!==t)el.value=t.value});persist();flash();return;}
 if(t.matches('[data-studio-field]')){const k=t.dataset.studioField;record.interactions[U.lesson]=Object.assign({},progress(),{[k]:t.value});clearTimeout(saveTimer);saveTimer=setTimeout(()=>{persist();flash()},440);return;}
 if(t.matches('[data-studio-range]')){saveSection(U.lesson,{range:t.value});}
});
host.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const cmd=b.dataset.x,id=U.lesson,st=progress(id),d=DATA.lessons[id-1];
 if(cmd?.startsWith('method-'))return methodAction(id,cmd.slice(7));
 if(cmd==='s218-related')return relatedNavigate218(+b.dataset.val);
 if(cmd==='s218-back')return relatedReturn218();
 if(cmd==='lesson')return setCurrent(+b.dataset.val);
 if(cmd==='complete')return complete();
 if(cmd==='s231-grade'){
  const unit=quizUnit231(id),q=QUIZ231[unit],st=quizState231(unit);
  if(q.some((_,i)=>!Number.isInteger(st.answers[i]))){const el=host.querySelector('.s231-result');if(el)el.textContent='Rispondi a tutte e cinque le domande prima di correggere.';return;}
  const score=q.reduce((n,z,i)=>n+(st.answers[i]===z.correct?1:0),0);
  const result={score,passed:score>=4,date:new Date().toISOString()};
  storeQuiz252(unit,{...st,result,lastResult252:result,attempts:st.attempts+1});return;
 }
 if(cmd==='did-sim'){bridgeOpen(b);return;}
 if(cmd==='did-jump'){
  const target=host.querySelector('#'+b.dataset.val);
  if(target){
   target.open=true;
   const heading=target.querySelector(':scope > summary');
   heading?.focus({preventScroll:true});
   target.scrollIntoView({block:'start'});
  }
  return;
 }
 if(cmd==='notebook'){U.view='notebook';render();window.scrollTo(0,0);return}
 if(cmd==='close-notebook'){U.view='lesson';render();return}
 if(cmd==='open-source'){W.openManual(b.dataset.book,+b.dataset.page||1);return}
 if(cmd==='card-zoom'){const dialog=document.getElementById('st-zoom-dialog');if(dialog){dialog.querySelector('img').src=cardImg(+b.dataset.val);dialog.showModal()}return}
 if(cmd==='scroll-atelier'){document.getElementById('st-atelier')?.scrollIntoView({behavior:'smooth',block:'start'});return}
 if(cmd==='menu'){
  U.menu=!U.menu;
  const side=document.getElementById('st-side');
  const isSmall=matchMedia('(max-width:850px)').matches;
  side?.classList.toggle('is-visible',isSmall&&U.menu);
  side?.classList.toggle('is-collapsed',!isSmall&&U.menu);
  host.querySelector('.s229-lesson-layout')?.classList.toggle('index-collapsed',!isSmall&&U.menu);
  b.setAttribute('aria-expanded',String(isSmall?U.menu:!U.menu));return;
 }
 if(cmd==='open-page'){W.navigate(b.dataset.page);return}
 if(cmd==='open-sim'){W.navigate('simulazione');window.CorsoSimulazione10?.open?.();return}
 if(cmd==='open-lab'){W.navigate('laboratorio');window.CorsoLabGo?.(b.dataset.lab);return}
 if(cmd==='reorder'){const events=DATA_MODE_ITEMS[id]||[],order=(st.order||events.map((_,i)=>i)).slice();const p=+b.dataset.pos,q=clip(p+ +b.dataset.dir,0,order.length-1);[order[p],order[q]]=[order[q],order[p]];saveSection(id,{order});updateModule();return}
 if(cmd==='pick-card'){saveSection(id,{selected:+b.dataset.val});updateModule();return}
 if(cmd==='zoom'){const z=clip((st.zoom||1)+(+b.dataset.d)*.2,.7,2.2);saveSection(id,{zoom:z});const img=document.querySelector('#st-detail>img,#st-arcano-image');if(img)img.style.transform=`scale(${z})`;return}
 if(cmd==='rotate-card'){const v=st.rotated?0:180;saveSection(id,{rotated:!st.rotated});const img=document.getElementById('st-arcano-image');if(img)img.style.transform=`rotate(${v}deg)`;return}
 if(cmd==='sort-statement'){const sorts={...(st.sorts||{}),[b.dataset.index]:+b.dataset.val};saveSection(id,{sorts});updateModule();return}
 if(cmd==='voice'){saveSection(id,{voice:+b.dataset.val});updateModule();return}
 if(cmd==='node'){saveSection(id,{node:+b.dataset.val});updateModule();return}
 if(cmd==='pair-card'){let chosen=[...(st.pair||[])],v=+b.dataset.val;if(chosen.includes(v))chosen=chosen.filter(x=>x!==v);else{chosen.push(v);if(chosen.length>2)chosen.shift()}saveSection(id,{pair:chosen});updateModule();return}
 if(cmd==='choice'){saveSection(id,{choice:+b.dataset.val});updateModule();return}
 if(cmd==='case-stage'){saveSection(id,{stage:+b.dataset.val});updateModule();return}
 if(cmd==='room'){saveSection(id,{room:+b.dataset.val});updateModule();return}
 if(cmd==='reveal'){const target=document.getElementById(b.dataset.val);if(target)target.hidden=!target.hidden;return}
});
host.addEventListener('change',e=>{
 const t=e.target;if(t.matches('input[data-method-choice]'))return methodAction(U.lesson,'select',Number(t.value));
 if(t.matches('input[data-c283-polarity]')){saveSection(U.lesson,{polarity283:t.value});return;}
 if(!t.matches('input[data-s231-quiz][data-s231-question]'))return;
 const unit=+t.dataset.s231Quiz,index=+t.dataset.s231Question,v=+t.value;
 if(unit!==quizUnit231(U.lesson)||index<0||index>=5||!Number.isInteger(v)||v<0||v>=QUIZ231[unit][index].a.length)return;
 const state=quizState231(unit);state.answers[index]=v;
 storeQuiz252(unit,{...state,result:null});
});
const DATA_MODE_ITEMS={1:['Naibi e carte da gioco attestati in Europa (XIV secolo)','Trionfi nelle corti italiane (XV secolo)','Mazzo Conver nella tradizione marsigliese (XVIII secolo)','Approcci psicologici alle immagini (XX secolo)'],4:['Diffusione dei Trionfi','Interpretazioni egizie di Court de Gébelin','Sviluppi divinatori successivi','Elaborazione contemporanea del metodo proiettivo'],43:['Accoglienza e consegna','Classificazione da parte della Postulante','Approfondimento dialogico','Restituzione verificabile'],76:['Accoglienza e consenso','Osservazione delle 22 carte','Classificazione P/N/T','Dialogo e abbinamenti','Mappa dei nuclei','Restituzione e verifica']};
// 80 moduli autonomi: ciascuno possiede una propria funzione dichiarata nel seguito.
/* Step 4 sostituisce i precedenti esercizi generici delle lezioni 1–10. */
function lezione11(api){
  /* 11. Il Matto — Soglia, movimento e autonomia — esperienza autonoma: arcano. */
  return moduleArcano(11,"Percorso a bivi",0,["La soglia del cammino", "Se l’immagine suggerisce libertà a una persona e incertezza a un’altra, quale domanda aiuta ciascuna a raccontare la propria esperienza?", "«Mi piace perché posso andare»", "«Mi preoccupa non sapere dove va»"]);
}
MODS[11]=lezione11;

function lezione12(api){
  /* 12. Il Bagatto — Strumenti, iniziativa e possibilità — esperienza autonoma: arcano. */
  return moduleArcano(12,"Tavolo degli oggetti",1,["Gli strumenti sul tavolo", "Quale oggetto cattura lo sguardo? Prima descrivilo, poi chiedi cosa rappresenti per chi osserva.", "«Potrei cominciare con quello che ho»", "«Non so da dove iniziare»"]);
}
MODS[12]=lezione12;

function lezione13(api){
  /* 13. La Papessa — Riservatezza, attesa e conoscenza — esperienza autonoma: arcano. */
  return moduleArcano(13,"Il libro velato",2,["Il libro e il silenzio", "Osserva il libro e la postura. Non definire il silenzio come segreto finché non viene nominato.", "«Qui posso stare in silenzio»", "«Mi sembra una distanza»"]);
}
MODS[13]=lezione13;

function lezione14(api){
  /* 14. L’Imperatrice — Creatività, relazione e voce — esperienza autonoma: arcano. */
  return moduleArcano(14,"Trame relazionali",3,["La voce e la presenza", "Distingui scettro, postura e sguardo da una lettura biografica non sostenuta.", "«Mi sembra una figura che crea»", "«Mi pare troppo invadente»"]);
}
MODS[14]=lezione14;

function lezione15(api){
  /* 15. L’Imperatore — Struttura, responsabilità e controllo — esperienza autonoma: arcano. */
  return moduleArcano(15,"Scenari di autorità",4,["Una struttura che sostiene o limita", "La stabilità può essere tutela oppure costrizione: ascolta da quale dettaglio nasce l’associazione.", "«Mi sento protetta dalle regole»", "«Vedo qualcuno che decide per tutti»"]);
}
MODS[15]=lezione15;

function lezione16(api){
  /* 16. Il Papa — Regola, mediazione e autorità — esperienza autonoma: arcano. */
  return moduleArcano(16,"Dialogo con un’istituzione",5,["Incontrare l’autorità senza imporla", "Indaga il rapporto fra le figure prima di pronunciare la parola autorità.", "«Mi piace l’idea di una guida»", "«Sento un ordine a cui obbedire»"]);
}
MODS[16]=lezione16;

function lezione17(api){
  /* 17. L’Innamorato — Scelta, desiderio e appartenenza — esperienza autonoma: arcano. */
  return moduleArcano(17,"Triangolo della decisione",6,["Le figure della scelta", "Lascia indicare a chi osserva quale personaggio ha visto per primo.", "«Vedo possibilità»", "«Mi sento diviso fra le persone»"]);
}
MODS[17]=lezione17;

function lezione18(api){
  /* 18. Il Carro — Movimento, direzione e costrizione — esperienza autonoma: arcano. */
  return moduleArcano(18,"Esercitazione a due velocità",7,["Due voci davanti allo stesso Carro", "Confronta «finalmente posso partire» e «non riesco a fermarmi» senza dire che Il Carro deve significare successo.", "«Finalmente posso partire»", "«Non riesco a fermarmi»"]);
}
MODS[18]=lezione18;

function lezione19(api){
  /* 19. La Giustizia — Equità, regola e valutazione — esperienza autonoma: arcano. */
  return moduleArcano(19,"Bilancia interpretativa",8,["Il peso di una regola", "Distingui la bilancia rassicurante dalla percezione di essere giudicati.", "«Mi rassicura che ci sia equilibrio»", "«Mi sento sotto esame»"]);
}
MODS[19]=lezione19;

function lezione20(api){
  /* 20. L’Eremita — Pausa, ricerca e orientamento — esperienza autonoma: arcano. */
  return moduleArcano(20,"La lanterna",9,["La lanterna e la distanza", "Chiedi se il cammino è scelto, necessario, rassicurante oppure solitario.", "«Posso cercare con calma»", "«Sembra che non trovi nessuno»"]);
}
MODS[20]=lezione20;

function lezione21(api){
  /* 21. La Ruota della Fortuna — Cicli, mutamento e imprevedibilità — esperienza autonoma: arcano. */
  return moduleArcano(21,"Ruota dei racconti",10,["Il ciclo della Ruota", "Registra quale istante della scena viene osservato e con quale emozione.", "«Mi piace che nulla resti fermo»", "«Non so cosa accadrà dopo»"]);
}
MODS[21]=lezione21;

function lezione22(api){
  /* 22. La Forza — Impulso, misura e padronanza — esperienza autonoma: arcano. */
  return moduleArcano(22,"Dettaglio del leone",11,["Il gesto della Forza", "Chiedi se la relazione tra le figure appare un’alleanza oppure una lotta.", "«Mi sembra un gesto calmo»", "«Qui qualcuno deve dominare»"]);
}
MODS[22]=lezione22;

function lezione23(api){
  /* 23. L’Appeso — Sospensione, punto di vista e sacrificio — esperienza autonoma: arcano. */
  return moduleArcano(23,"Inversione di prospettiva",12,["Il mondo capovolto", "Ruota visivamente l’immagine e confronta le parole prima di parlare di sacrificio.", "«Mi invita a vedere diversamente»", "«Mi sento bloccato»"]);
}
MODS[23]=lezione23;

function lezione24(api){
  /* 24. L’Arcano senza nome — Taglio, fine e trasformazione — esperienza autonoma: arcano. */
  return moduleArcano(24,"Prima/dopo",13,["Il taglio e la trasformazione", "Descrivere la scena non significa annunciare eventi futuri o rassicurare forzatamente.", "«Qualcosa può cambiare»", "«Mi spaventa quello che vedo»"]);
}
MODS[24]=lezione24;

function lezione25(api){
  /* 25. La Temperanza — Equilibrio, dosaggio e mediazione — esperienza autonoma: arcano. */
  return moduleArcano(25,"Il travaso",14,["Il ritmo e il dosaggio", "Osserva il fluire fra i due recipienti: quale ritmo emerge nel racconto?", "«Mi piace questa calma»", "«Mi sembra che non accada nulla»"]);
}
MODS[25]=lezione25;

function lezione26(api){
  /* 26. Il Diavolo — Legami, dipendenza e ambivalenza — esperienza autonoma: arcano. */
  return moduleArcano(26,"La rete dei legami",15,["La catena e la possibilità", "Chiedi cosa appare come vincolo senza inferire dipendenze o colpe.", "«Vedo una parte di me che riconosco»", "«Mi sembra di non poter scegliere»"]);
}
MODS[26]=lezione26;

function lezione27(api){
  /* 27. La Torre — Rottura, instabilità e cambiamento brusco — esperienza autonoma: arcano. */
  return moduleArcano(27,"Storyboard del cambiamento",16,["La struttura che cede", "Domanda quale parte dell’immagine suscita una reazione prima di parlare di crisi personale.", "«Una liberazione da ciò che non serve»", "«Mi fa paura perdere la base»"]);
}
MODS[27]=lezione27;

function lezione28(api){
  /* 28. La Stella — Fiducia, apertura e possibilità — esperienza autonoma: arcano. */
  return moduleArcano(28,"Tre osservazioni sulla scena",17,["Un gesto di cura", "Non definire automaticamente la figura una risorsa: lascia dire a chi guarda cosa vi trova.", "«Qui trovo un luogo sicuro»", "«Mi sembra una fragilità»"]);
}
MODS[28]=lezione28;

function lezione29(api){
  /* 29. La Luna — Ambiguità, immaginazione e orientamento — esperienza autonoma: arcano. */
  return moduleArcano(29,"Specchi e riflessi",18,["La luce ambigua", "Accogli la Luna positiva, negativa o neutra in base alla voce della persona.", "«Mi ricorda intuizione e sogno»", "«Mi confonde»"]);
}
MODS[29]=lezione29;

function lezione30(api){
  /* 30. Il Sole — Chiarezza, relazione e vitalità — esperienza autonoma: arcano. */
  return moduleArcano(30,"Luce e ombra",19,["Stare insieme", "Chiedi cosa accade fra i personaggi senza dedurre relazioni familiari.", "«Qui vedo vicinanza»", "«Mi sento osservato»"]);
}
MODS[30]=lezione30;

function lezione31(api){
  /* 31. Il Giudizio — Chiamata, risveglio e autorità — esperienza autonoma: arcano. */
  return moduleArcano(31,"La chiamata",20,["Il richiamo e il risveglio", "Descrivi la scena prima di attribuire un tribunale o un destino.", "«Mi sembra una chiamata nuova»", "«Mi sento giudicato»"]);
}
MODS[31]=lezione31;

function lezione32(api){
  /* 32. Il Mondo — Compimento, integrazione e confini — esperienza autonoma: arcano. */
  return moduleArcano(32,"Cerchio di sintesi",21,["Il quadro complessivo", "Ricollega i quattro angoli alla scena centrale senza dichiarare una personalità definitiva.", "«Mi sento parte di un insieme»", "«Mi sembra tutto troppo perfetto»"]);
}
MODS[32]=lezione32;

function lezione33(api){
  /* 33. L’atlante comparativo degli opposti — esperienza autonoma: compare. */
  return moduleCompare(33,"Laboratorio · L’atlante comparativo degli opposti",[0, 7, 21],"Comparatore di carte a due e tre pannelli con annotazioni per differenze, convergenze e ipotesi alternative.");
}
MODS[33]=lezione33;

function lezione34(api){
  /* 34. La progressione simbolica raccontata nel Viaggio — esperienza autonoma: nodes. */
  return moduleNodes(34,"Sentiero del Matto","Sentiero del Matto: riordina scene e spiega ogni passaggio citando le pagine effettive.",[2, 3, 5, 6, 7, 8]);
}
MODS[34]=lezione34;

function lezione35(api){
  /* 35. Un Arcano, tre racconti, nessuna risposta obbligata — esperienza autonoma: perspectives. */
  return modulePerspectives(35,"Laboratorio · Un Arcano, tre racconti, nessuna risposta obbligata","Tre Postulanti classificano lo stesso Arcano in modi divergenti; produci un ascolto comparativo con riscontri.",[18, 19, 21],["«Preferisco partire dalla scena»", "«Mi interessano i rapporti tra figure»", "«Non mi viene un significato particolare»"]);
}
MODS[35]=lezione35;

function lezione36(api){
  /* 36. Persona e Ombra — esperienza autonoma: nodes. */
  return moduleNodes(36,"Doppia proiezione","Doppia proiezione: due versioni dello stesso racconto, senza assegnare automaticamente «ombre» al narratore.",[0, 1, 2, 3, 4, 5]);
}
MODS[36]=lezione36;

function lezione37(api){
  /* 37. Grande Madre, Padre e Fanciullo — esperienza autonoma: nodes. */
  return moduleNodes(37,"Triangolo relazionale con Arcani pertinenti e responsabili","Triangolo relazionale con Arcani pertinenti e responsabili: scrivi domande specifiche per ognuno.",[1, 3, 5, 7, 8, 9]);
}
MODS[37]=lezione37;

function lezione38(api){
  /* 38. Vecchio Saggio, Eroe e figure della crescita — esperienza autonoma: nodes. */
  return moduleNodes(38,"Due itinerari di un caso","Due itinerari di un caso: confronta «guida» e «conquista» senza dedurle dalle sole carte.",[2, 4, 5, 6, 7, 8]);
}
MODS[38]=lezione38;

function lezione39(api){
  /* 39. Eros, Logos e principio degli opposti — esperienza autonoma: nodes. */
  return moduleNodes(39,"Bilancia dinamica","Bilancia dinamica: collega parole realmente dette a due nuclei, registrando anche elementi contrari.",[3, 5, 6, 7, 9, 10]);
}
MODS[39]=lezione39;

function lezione40(api){
  /* 40. Sé, Destino e Tempo; archetipi ulteriori — esperienza autonoma: nodes. */
  return moduleNodes(40,"Atlante dei dodici nuclei","Atlante dei dodici nuclei: scegli quali attivare solo dopo aver prodotto riscontri e domande di verifica.",[0, 7, 8, 9, 10, 11]);
}
MODS[40]=lezione40;

function lezione41(api){
  /* 41. Ambiente, ruolo e alleanza di lavoro — esperienza autonoma: scenario. */
  return moduleScenario(41,"Prepara la stanza","Prepara la stanza: scegli solo le condizioni pertinenti; ogni scelta modifica lo svolgimento del primo colloquio.","«Vorrei sapere cosa mi succederà»",["Dire che le carte prevedono il futuro", "Spiegare che le immagini servono a esplorare il proprio racconto", "Attribuire subito un significato simbolico"]);
}
MODS[41]=lezione41;

function lezione42(api){
  /* 42. Tema dichiarato e domanda esplorabile — esperienza autonoma: scenario. */
  return moduleScenario(42,"Colloquio a imbuto","Colloquio a imbuto: da una richiesta vaga costruisci una domanda esplorabile senza suggerirne l’esito.","«Non so se posso fidarmi di questa procedura»",["Invitare a porre domande e ribadire consenso e limiti", "Insistere perché si lasci guidare", "Sostenere che il metodo non può sbagliare"]);
}
MODS[42]=lezione42;

function lezione43(api){
  /* 43. La consegna P/N/T: parole e consenso — esperienza autonoma: timeline. */
  return moduleTimeline(43,"Laboratorio di apertura",["Accoglienza e consegna", "Classificazione da parte della Postulante", "Approfondimento dialogico", "Restituzione verificabile"],"Laboratorio di apertura: ascolta tre formulazioni scritte e modifica quella che rischia di orientare le scelte.");
}
MODS[43]=lezione43;

function lezione44(api){
  /* 44. Il non-giudizio durante la scelta — esperienza autonoma: evidence. */
  return moduleEvidence(44,"«Fermati o intervieni?»","«Fermati o intervieni?»: sequenza di situazioni in cui scegliere il silenzio o una domanda leggera.",["«Nella situazione esaminata compare un dettaglio dell’immagine di Il non-giudizio durante la scelta».", "«Da questa carta possiamo dedurre con certezza il carattere della persona».", "«Per capire meglio il non-giudizio durante la scelta occorre ascoltare le parole della Postulante»."]);
}
MODS[44]=lezione44;

function lezione45(api){
  /* 45. Risonanza emotiva e varianti della selezione — esperienza autonoma: scenario. */
  return moduleScenario(45,"Laboratorio · Risonanza emotiva e varianti della selezione","Confronto di tre classificazioni incompatibili dello stesso Arcano con verbali e segnali osservabili.","«Questa carta mi mette a disagio, preferirei fermarmi»",["Insistere per capire subito il motivo", "Rispettare la richiesta, offrendo la possibilità di interrompere", "Interpretare il disagio come una resistenza inconscia"]);
}
MODS[45]=lezione45;

function lezione46(api){
  /* 46. Seduta guidata di classificazione integrale — esperienza autonoma: observatory. */
  return moduleObservatory(46,"Seduta virtuale già realizzata","Seduta virtuale già realizzata: il Postulante sceglie, l’allievo osserva; avanzamento lineare e approfondimenti opzionali.",[7, 16, 18]);
}
MODS[46]=lezione46;

function lezione47(api){
  /* 47. Tempi, esitazioni e comunicazione non verbale — esperienza autonoma: observatory. */
  return moduleObservatory(47,"Ripassa le sequenze osservate","Ripassa le sequenze osservate: annota cosa è visibile e quale domanda può verificarne il senso.",[1, 3, 21]);
}
MODS[47]=lezione47;

function lezione48(api){
  /* 48. Il gruppo delle Positive — esperienza autonoma: observatory. */
  return moduleObservatory(48,"Laboratorio · Il gruppo delle Positive","Costruisci una mappa a grappoli da 10 carte Positive di un caso, citando la motivazione di ciascuna.",[5, 15, 20]);
}
MODS[48]=lezione48;

function lezione49(api){
  /* 49. Il gruppo delle Negative — esperienza autonoma: compare. */
  return moduleCompare(49,"Laboratorio · Il gruppo delle Negative",[0, 7, 21],"Esamina cinque scelte Negative e individua prima i fatti, poi le ipotesi e infine le domande necessarie.");
}
MODS[49]=lezione49;

function lezione50(api){
  /* 50. Il gruppo delle Neutre e il confronto P/N/T — esperienza autonoma: scenario. */
  return moduleScenario(50,"Tre tavoli sincronizzati","Tre tavoli sincronizzati: individua differenze e convergenze, poi verifica con le parole del caso.","«Sono rimasta in silenzio prima di scegliere»",["Domandare se desidera descrivere la pausa, senza obbligarla", "Concludere che nasconde qualcosa", "Cambiare la classificazione al suo posto"]);
}
MODS[50]=lezione50;

function lezione51(api){
  /* 51. Dal segnale al nucleo: la procedura in otto passi — esperienza autonoma: nodes. */
  return moduleNodes(51,"Laboratorio · Dal segnale al nucleo: la procedura in otto passi","Completa una scheda reale in otto passaggi, ricevendo il successivo solo quando il precedente è motivato.",[0, 1, 2, 5, 6, 7]);
}
MODS[51]=lezione51;

function lezione52(api){
  /* 52. La Mappa viva: dodici nuclei, non dodici sentenze — esperienza autonoma: nodes. */
  return moduleNodes(52,"Mappa viva nativa","Mappa viva nativa: sfere attivate dalla classificazione e confronto con le note dell’allievo.",[3, 4, 5, 6, 7, 8]);
}
MODS[52]=lezione52;

function lezione53(api){
  /* 53. Intensità, grado di fiducia e carte chiave — esperienza autonoma: nodes. */
  return moduleNodes(53,"Laboratorio delle prove contrarie","Laboratorio delle prove contrarie: l’allievo deve cercare almeno un elemento che indebolisce ogni ipotesi.",[1, 2, 5, 7, 8, 9]);
}
MODS[53]=lezione53;

function lezione54(api){
  /* 54. Temi di seduta e quattro assi — esperienza autonoma: nodes. */
  return moduleNodes(54,"Vista dei quattro assi opzionale","Vista dei quattro assi opzionale: abilita solo un asse per cui il caso offre riscontri concreti.",[0, 3, 6, 7, 9, 10]);
}
MODS[54]=lezione54;

function lezione55(api){
  /* 55. Restituire una mappa senza imporla — esperienza autonoma: evidence. */
  return moduleEvidence(55,"Esercitazione di restituzione della mappa","Esercitazione di restituzione della mappa: verifica ogni frase con le reazioni del Postulante.",["«Nella situazione esaminata compare un dettaglio dell’immagine di Restituire una mappa senza imporla».", "«Da questa carta possiamo dedurre con certezza il carattere della persona».", "«Per capire meglio restituire una mappa senza imporla occorre ascoltare le parole della Postulante»."]);
}
MODS[55]=lezione55;

function lezione56(api){
  /* 56. Il linguaggio delle domande: aperte, chiuse, suggestive — esperienza autonoma: scenario. */
  return moduleScenario(56,"Laboratorio di editing","Laboratorio di editing: trasformi domande che suggeriscono risposte in domande realmente esplorative.","«È una carta difficile, credo»",["Chiedere quale particolare della scena l’ha colpita", "Dire che si tratta sempre di un simbolo negativo", "Spiegare le cause della sua paura"]);
}
MODS[56]=lezione56;

function lezione57(api){
  /* 57. Il ponte tra simbolo ed esperienza — esperienza autonoma: rewrite. */
  return moduleRewrite(57,"Dialogo a due binari","Dialogo a due binari: esplora una metafora e un episodio quotidiano senza dichiararli equivalenti.","«Questa immagine significa certamente la paura che descrivi.»");
}
MODS[57]=lezione57;

function lezione58(api){
  /* 58. Il ponte, l’ostacolo e lo specchio — esperienza autonoma: pair. */
  return modulePair(58,"Tavolo nativo a due carte","Tavolo nativo a due carte: prova tre schemi su uno stesso racconto e indica quando NON usarli.",[7, 16]);
}
MODS[58]=lezione58;

function lezione59(api){
  /* 59. Porta e chiave, voce nascosta, nodo e filo — esperienza autonoma: pair. */
  return modulePair(59,"Tavolo a tre carte","Tavolo a tre carte: costruisci due domande di verifica per ciascuna configurazione senza predirne il risultato.",[2, 5, 11]);
}
MODS[59]=lezione59;

function lezione60(api){
  /* 60. Le due strade, il ciclo e le catene di abbinamenti — esperienza autonoma: pair. */
  return modulePair(60,"Cantiere delle catene","Cantiere delle catene: scegli uno schema e verifica se ogni passaggio deriva davvero da parole già raccolte.",[7, 10, 16]);
}
MODS[60]=lezione60;

function lezione61(api){
  /* 61. Il Postulante iperrazionale — esperienza autonoma: scenario. */
  return moduleScenario(61,"Laboratorio · Il Postulante iperrazionale","Colloquio didattico con scelte che aprono o interrompono l’elaborazione; raffronto con il caso integrale.","«Preferisco trovare una spiegazione razionale»",["Accogliere la richiesta ed esplorare ciò che osserva concretamente", "Insistere su un’interpretazione inconscia", "Mettere in dubbio la sincerità della persona"]);
}
MODS[61]=lezione61;

function lezione62(api){
  /* 62. Scetticismo e richiesta di previsione — esperienza autonoma: scenario. */
  return moduleScenario(62,"Tre ingressi alla seduta","Tre ingressi alla seduta: formula una risposta che mantenga il rapporto senza fare predizioni.","«Mi dica se avrò un nuovo lavoro»",["Chiarire che non si fanno previsioni e chiedere quale questione desidera esplorare", "Estrarre una carta per dare una data", "Promettere un responso sicuro"]);
}
MODS[62]=lezione62;

function lezione63(api){
  /* 63. Beatrice: difesa, resistenza e seconda seduta — esperienza autonoma: case. */
  return moduleCase(63,"Doppio calendario di colloquio","Doppio calendario di colloquio: confronta interventi, effetti riferiti e alternative, mantenendo la continuità tra incontri.",[5, 7, 14]);
}
MODS[63]=lezione63;

function lezione64(api){
  /* 64. Emozione intensa, vulnerabilità e crisi — esperienza autonoma: scenario. */
  return moduleScenario(64,"Percorso guidato di confini","Percorso guidato di confini: devi riconoscere quando la scelta adeguata è interrompere, rinviare o suggerire supporto qualificato.","«Questo ricordo mi sta facendo stare molto male»",["Rispettare il limite, fermare l’esercizio e considerare un supporto appropriato", "Proseguire perché sarebbe terapeutico", "Affermare che la carta ha individuato un trauma"]);
}
MODS[64]=lezione64;

function lezione65(api){
  /* 65. Dieci resistenze e dieci interventi possibili — esperienza autonoma: case. */
  return moduleCase(65,"Laboratorio · Dieci resistenze e dieci interventi possibili","Archivio di scene brevi, ciascuna con un intervento differente e riscontro motivato, non quiz ripetuti.",[0, 2, 5]);
}
MODS[65]=lezione65;

function caseNativeActions(names){return `<div class="arc26-case-launch" role="group" aria-label="Apri i casi documentati nel Laboratorio">${names.map(name=>`<button type="button" data-arc26-scenario="${name}" data-arc26-route="tavolo">Tavolo di ${name.charAt(0).toUpperCase()+name.slice(1)}</button><button type="button" data-arc26-scenario="${name}" data-arc26-route="sessione?mappa=1">Mappa viva di ${name.charAt(0).toUpperCase()+name.slice(1)}</button>`).join('')}</div>`;}
function lezione66(api){
  /* 66. Emanuela: rileggere la seduta completa — esperienza autonoma: case. */
  return moduleCase(66,"Laboratorio · Emanuela: rileggere la seduta completa","Apri la seduta guidata in modalità revisione e correggi le tue ipotesi prima di leggere il commento del manuale.",[7, 17, 18])+caseNativeActions(["emanuela"]);
}
MODS[66]=lezione66;

function lezione67(api){
  /* 67. Matteo e Roberta: indipendenza e razionalità — esperienza autonoma: case. */
  return moduleCase(67,"Laboratorio · Matteo e Roberta: indipendenza e razionalità","Doppia cartella con tavoli affiancati e confronto dopo la lettura integrale di ciascun caso.",[4, 9, 20])+caseNativeActions(["matteo","roberta"]);
}
MODS[67]=lezione67;

function lezione68(api){
  /* 68. Barbara e Michela: trasformazione e determinazione — esperienza autonoma: case. */
  return moduleCase(68,"Doppio percorso cronologico","Doppio percorso cronologico: prima ciascun caso completo, poi un confronto dei temi ricorrenti.",[16, 11, 21])+caseNativeActions(["barbara","michela"]);
}
MODS[68]=lezione68;

function lezione69(api){
  /* 69. Giuseppina e la ristrutturazione del padre — esperienza autonoma: case. */
  return moduleCase(69,"Analisi dei limiti","Analisi dei limiti: rilegge un episodio senza «correggere» la persona per far aderire il caso alla teoria.",[4, 5, 20])+caseNativeActions(["giuseppina"]);
}
MODS[69]=lezione69;

function lezione70(api){
  /* 70. Elena e la paura di guidare — esperienza autonoma: case. */
  return moduleCase(70,"Caso longitudinale narrato","Caso longitudinale narrato: il corsista può fermarsi prima delle domande e delle conclusioni, poi leggere il seguito completo.",[7, 14, 18]);
}
MODS[70]=lezione70;

function lezione71(api){
  /* 71. Erickson: linguaggio permissivo e scelta — esperienza autonoma: rewrite. */
  return moduleRewrite(71,"Laboratorio di riscrittura","Laboratorio di riscrittura: trasforma tre frasi direttive in versioni che lascino libertà di esperienza.","«Adesso devi sentirti tranquillo e accettare questo cambiamento.»");
}
MODS[71]=lezione71;

function lezione72(api){
  /* 72. PNL e struttura della narrazione — esperienza autonoma: rewrite. */
  return moduleRewrite(72,"Analisi di un racconto annotato","Analisi di un racconto annotato: marca gli espedienti senza attribuire automaticamente efficacia clinica.","«Se ascolti questa storia ti libererai delle tue paure.»");
}
MODS[72]=lezione72;

function lezione73(api){
  /* 73. Rileggere il Viaggio: racconto e anatomia tecnica — esperienza autonoma: compare. */
  return moduleCompare(73,"Laboratorio · Rileggere il Viaggio: racconto e anatomia tecnica",[0, 21],"Lettura parallela a scorrimento sincronizzato tra originale e analisi, con possibilità di nascondere i commenti.");
}
MODS[73]=lezione73;

function lezione74(api){
  /* 74. Il Matto incontra sette emozioni — esperienza autonoma: rooms. */
  return moduleRooms(74,"Laboratorio · Il Matto incontra sette emozioni","Percorso immersivo in sette stanze narrative; ogni stanza restituisce prima la storia e poi l’analisi dell’espediente.");
}
MODS[74]=lezione74;

function lezione75(api){
  /* 75. L’officina della narrazione proiettiva — esperienza autonoma: rewrite. */
  return moduleRewrite(75,"Laboratorio · L’officina della narrazione proiettiva","Editor narrativo a scene e revisioni, con confronto fra prima stesura e riscrittura.","«Il protagonista deve capire che la sua strada è quella giusta.»");
}
MODS[75]=lezione75;

function lezione76(api){
  /* 76. La seduta come processo unitario — esperienza autonoma: timeline. */
  return moduleTimeline(76,"Tavola di regia",["Accoglienza e consenso", "Osservazione delle 22 carte", "Classificazione P/N/T", "Dialogo e abbinamenti", "Mappa dei nuclei", "Restituzione e verifica"],"Tavola di regia: segui una seduta continua e associa ogni intervento alla fase reale senza saltare di schermata.");
}
MODS[76]=lezione76;

function lezione77(api){
  /* 77. Accogliere e osservare: prova assistita — esperienza autonoma: scenario. */
  return moduleScenario(77,"Seduta di prova con nuovo personaggio","Seduta di prova con nuovo personaggio: non conosci la classificazione e registri solo osservazioni pertinenti.","«Non voglio parlare di questa immagine»",["Accogliere la scelta e mantenere aperta la possibilità di fermarsi", "Interpretare il rifiuto", "Obbligare una motivazione"]);
}
MODS[77]=lezione77;

function lezione78(api){
  /* 78. Dal confronto alla restituzione — esperienza autonoma: rewrite. */
  return moduleRewrite(78,"Esercitazione con dati della lezione precedente","Esercitazione con dati della lezione precedente: scegli quando fermare l’esplorazione e come formulare una restituzione.","«Dalle carte risulta che presto tutto andrà bene.»");
}
MODS[78]=lezione78;

function lezione79(api){
  /* 79. Esame pratico: seduta nuova senza copione visibile — esperienza autonoma: case. */
  return moduleCase(79,"Laboratorio · Esame pratico: seduta nuova senza copione visibile","Esercitazione integrata con tavolo, mappa, quaderno e rapporto; feedback al termine, non durante.",[7, 16, 21]);
}
MODS[79]=lezione79;

function lezione80(api){
  /* 80. Revisione critica e ingresso nel Laboratorio — esperienza autonoma: evidence. */
  return moduleEvidence(80,"Revisore del proprio rapporto","Revisore del proprio rapporto: evidenzia ogni ipotesi non verificata e corregge il testo; trasferimento del caso didattico.",["«Nella situazione esaminata compare un dettaglio dell’immagine di Revisione critica e ingresso nel Laboratorio».", "«Da questa carta possiamo dedurre con certezza il carattere della persona».", "«Per capire meglio revisione critica e ingresso nel laboratorio occorre ascoltare le parole della Postulante»."]);
}
MODS[80]=lezione80;
/* 1.1 · Lezioni-laboratorio specifiche: nessuna automazione della classificazione del Postulante. */
const S11_CASE = {"P":[21,19,10,18,17,14,3,6,8,1],"N":[20,5,16,7,15],"T":[11,4,13,12,0,2,9],"SEQUENCE":[7,17,16,18,5,3,0,21,15,19,11,8,10,20,4,1,14,2,13,6,9,12],"SCENES":{"0":{"mood":"riflessione","cue":"Perplessità, poi un breve sorriso.","say":"Questo viandante mi incuriosisce, ma non so ancora che cosa provare. Potrebbe essere una libertà, oppure un modo di non decidere.","hint":"La neutralità non significa necessariamente indifferenza; può restare un significato sospeso."},"1":{"mood":"luce","cue":"Si raddrizza sulla sedia.","say":"Mi piace che abbia degli strumenti davanti. Sembra qualcuno che può iniziare a fare qualcosa, invece di aspettare.","hint":"Nel testo il Bagatto contribuisce al tema dell’iniziativa e della creatività."},"2":{"mood":"riflessione","cue":"Osserva a lungo il libro.","say":"Il silenzio di questa donna non mi turba, ma non mi attrae neppure. Vorrei capire che cosa sta custodendo.","hint":"Il libro colloca la Papessa nel gruppo neutro; la narrazione non autorizza deduzioni specifiche."},"3":{"mood":"luce","cue":"Il volto si distende.","say":"Qui sento accoglienza e qualcosa che cresce. Mi piace questa presenza che nutre senza trattenere.","hint":"L’Imperatrice è citata nell’analisi come accoglienza, protezione e creatività."},"4":{"mood":"riflessione","cue":"Rimane immobile per qualche istante.","say":"L’autorità può essere una risorsa o un limite. Non riesco a collocare questa figura da una parte sola.","hint":"L’Imperatore neutro è collegato alla complessità del rapporto con struttura e controllo."},"5":{"mood":"tensione","cue":"Stringe lievemente le labbra.","say":"Questo personaggio sembra voler stabilire ciò che è giusto per gli altri. Non mi piace sentirmi dire che cosa devo pensare.","hint":"Nel manuale il Papa negativo è letto come possibile resistenza ad autorità imposte dall’esterno."},"6":{"mood":"luce","cue":"Accenna un sorriso.","say":"Mi piace che ci siano persone e una scelta da fare. Una relazione ha senso quando posso esserci senza dovermi annullare.","hint":"Gli Innamorati sono discussi come relazione e scelta vissute senza imposizioni."},"7":{"mood":"tensione","cue":"Si irrigidisce e distoglie per un momento lo sguardo.","say":"Sembra che tutto debba andare avanti per forza. Non mi piace la sensazione di essere trascinata da qualcuno più veloce di me.","hint":"Il Carro nel gruppo negativo è associato al rifiuto della spinta forzata e dei cambiamenti troppo rapidi."},"8":{"mood":"luce","cue":"Annuisce appena.","say":"Una bilancia, una misura. Mi rassicura l’idea che esistano criteri e correttezza.","hint":"La Giustizia positiva viene associata a ordine, equità e coerenza."},"9":{"mood":"riflessione","cue":"Segue con gli occhi la lanterna.","say":"Capisco il bisogno di stare soli per riflettere, però non lo sento né vicino né lontano in questo momento.","hint":"L’Eremita neutro lascia aperta l’interpretazione della ricerca interiore."},"10":{"mood":"luce","cue":"Segue il movimento con interesse.","say":"Questa ruota cambia posizione continuamente. Non posso fermarla, e forse non è necessario controllare tutto.","hint":"Nel manuale la Ruota positiva entra nel tema della fiducia nei cicli della vita."},"11":{"mood":"incertezza","cue":"Inclina la testa.","say":"Vedo una persona capace di tenere una forza nelle mani, ma non so se mi conforti o mi chieda troppa energia.","hint":"La Forza è neutra nel caso; il testo richiama un rapporto non univoco con il dominio sulle situazioni."},"12":{"mood":"riflessione","cue":"Tiene lo sguardo fisso sulla figura.","say":"Questo essere sospeso potrebbe scegliere di aspettare, oppure non avere scelta. Non so quale versione sento mia.","hint":"L’Appeso neutro nel caso non identifica automaticamente un blocco personale."},"13":{"mood":"incertezza","cue":"Il viso rimane serio.","say":"Può essere una fine, ma anche il modo per liberare spazio. Mi lascia a metà strada fra timore e possibilità.","hint":"La Morte neutra è descritta come cambiamento percepito in modo non univoco."},"14":{"mood":"luce","cue":"Espira lentamente e sorride.","say":"Qui c’è un passaggio gentile. Le cose possono trovare il loro ritmo, senza strappi.","hint":"La Temperanza rafforza nell’analisi la ricerca di armonia e misura."},"15":{"mood":"tensione","cue":"La fronte si corruga.","say":"Non mi piacciono questi legami. Mi fanno pensare a qualcosa che trattiene e limita la libertà.","hint":"Il Diavolo negativo è collegato nell’analisi al rifiuto di dipendenza e manipolazione."},"16":{"mood":"tensione","cue":"Sussulta lievemente, poi si concentra.","say":"Questa scena mi dà la sensazione di un crollo improvviso. Non voglio essere presa alla sprovvista.","hint":"La Torre negativa viene letta come rifiuto degli sconvolgimenti bruschi."},"17":{"mood":"luce","cue":"Lo sguardo diventa più morbido.","say":"C’è uno spazio aperto e una figura tranquilla. Per me è un’immagine di fiducia.","hint":"La Stella positiva è collegata a speranza e desiderio di armonia."},"18":{"mood":"luce","cue":"Osserva la carta con curiosità.","say":"Questa luce non chiarisce ogni cosa. Eppure l’incertezza qui mi sembra anche immaginazione e intuizione.","hint":"La Luna positiva è un punto rilevante del caso: l’ambiguità può essere percepita come risorsa."},"19":{"mood":"luce","cue":"Sorride senza esitazione.","say":"Questa luce mi sembra piena. C’è calore, condivisione, una possibilità di stare bene.","hint":"Il Sole positivo compare fra gli elementi di fiducia, pienezza e serenità."},"20":{"mood":"tensione","cue":"Le sopracciglia si avvicinano.","say":"Mi sembra che qualcuno chiami tutti a rispondere. Non mi piace essere sottoposta a un giudizio.","hint":"Il Giudizio negativo è associato nel caso alla tensione verso valutazioni e giudizi imposti."},"21":{"mood":"luce","cue":"Il volto si illumina.","say":"Questa immagine sembra completa, ma non chiusa. Mi fa pensare a qualcosa che finalmente trova il suo posto.","hint":"Il Mondo positivo è letto nel libro come pienezza e compimento."}},"NUCLEI":[{"id":"se","name":"Il Sé","cards":[19,20,21],"s":[],"note":"Coerenza e integrazione di esperienze diverse."},{"id":"ombra","name":"L’Ombra","cards":[15,18,16],"s":[],"note":"Elementi di attrazione e rifiuto, non automaticamente contenuti rimossi."},{"id":"persona","name":"La Persona","cards":[4,8,5,1],"s":[],"note":"Ruoli, criteri e rapporto con la presentazione sociale."},{"id":"saggio","name":"Il Vecchio Saggio","cards":[9],"s":[5,2],"note":"Ricerca di orientamento, prudenza e ascolto."},{"id":"madre","name":"La Grande Madre","cards":[3,17,18],"s":[2],"note":"Accoglienza, sostegno e fiducia."},{"id":"padre","name":"Il Padre","cards":[4,8,5],"s":[],"note":"Norme, potere, struttura e confini."},{"id":"eroe","name":"L’Eroe","cards":[7,11],"s":[1],"note":"Azione, iniziativa e rapporto con gli ostacoli."},{"id":"fanciullo","name":"Il Fanciullo","cards":[0,19],"s":[1],"note":"Novità, spontaneità, capacità di ricominciare."},{"id":"trasformazione","name":"Trasformazione","cards":[12,13,14,10,20,21],"s":[16],"note":"Cicli, sospensione, conclusione e rinnovamento."},{"id":"opposti","name":"Principio degli opposti","cards":[11,8,6],"s":[14],"note":"Tensioni e possibilità di mediazione."},{"id":"tempo","name":"Destino e Tempo","cards":[10,9,17,18],"s":[14],"note":"Accettare il mutamento, tollerare l’incertezza, trovare direzione."},{"id":"eros","name":"Eros","cards":[6,14,3,17,19,15,18],"s":[],"note":"Legami e connessioni, senza imporre una interpretazione univoca."}]};
const S11_POLARITY = Object.fromEntries([...S11_CASE.P.map(i=>[i,'P']),...S11_CASE.N.map(i=>[i,'N']),...S11_CASE.T.map(i=>[i,'T'])]);
window.CorsoEmanuelaPNT=Object.freeze({...S11_POLARITY});

const S11_NAMES = {P:'Positive',N:'Negative',T:'Neutre'};
const S11_DATA = {
  47:[
    {card:7,desc:'La mandibola si contrae, le spalle si irrigidiscono e distoglie lo sguardo.',good:0,choices:['Distoglie lo sguardo e irrigidisce le spalle.','Ha paura di perdere il controllo.','La carta dimostra un conflitto con il padre.'],follow:'Il gesto è parte del copione didattico; la causa della reazione non può essere dedotta dal solo movimento.'},
    {card:5,desc:'Serra appena le labbra, poi deglutisce.',good:1,choices:['È certamente contraria all’autorità.','Serra le labbra; segue una deglutizione.','Sta nascondendo un segreto importante.'],follow:'Due movimenti visibili non corrispondono a una diagnosi emotiva.'},
    {card:16,desc:'Ha un piccolo sobbalzo, poi riporta lo sguardo sulla carta.',good:2,choices:['L’improvviso movimento conferma un trauma.','È aggressiva verso l’immagine.','Si osserva un sobbalzo e poi il ritorno dello sguardo sulla carta.'],follow:'Una reazione improvvisa può avere molte spiegazioni: la domanda viene prima della conclusione.'},
    {card:14,desc:'Espira lentamente e accenna un sorriso.',good:0,choices:['Espira lentamente e accenna un sorriso.','La Temperanza ha curato la sua ansia.','Il sorriso dimostra che è felice nella vita.'],follow:'Anche il sollievo rappresentato nella scena non autorizza a trarre deduzioni sulle cause.'}
  ],
  51:[
    ['La collocazione','Riporta come Emanuela ha collocato Papa, Giustizia, Imperatore e Giudizio, senza correggere le scelte.','Scrivi un dato controllabile della disposizione.'],
    ['Le parole','Distingui le associazioni riferite nel caso dalle battute ricostruite nella seduta digitale.','Quale frase puoi effettivamente attribuire alla fonte?'],
    ['I rapporti','Cerca un tema comune senza equiparare automaticamente autorità, regole, controllo e giudizio.','Quale somiglianza noti e quale differenza resta?'],
    ['Il nucleo possibile','Valuta il nucleo Padre/struttura come ipotesi esplorativa, non come etichetta di personalità.','Quale nucleo esamineresti e perché?'],
    ['Carte centrali e contestuali','Spiega perché una carta sostiene direttamente la tua domanda e un’altra ne offre soltanto contesto.','Quale distinzione faresti tra queste due funzioni?'],
    ['La controprova','Individua ciò che indebolisce una conclusione troppo semplice: qui la Giustizia è Positiva e l’Imperatore Neutro.','Quale dato è in tensione con la tua ipotesi?'],
    ['La domanda','Formula una domanda non suggestiva che lasci libera la persona di riconoscersi o meno nel collegamento.','Scrivi la domanda che rivolgeresti.'],
    ['La verifica finale','Prepara una breve restituzione in termini provvisori, sottoponendola alla conferma o correzione della persona.','Come presenteresti l’ipotesi senza imporla?']
  ],
  66:[
    {claim:'Il Carro è collocato tra le Negative.',kind:0,explain:'La polarità del Carro appartiene alla classificazione descritta nel manuale.'},
    {claim:'Nella esercitazione la donna irrigidisce la mandibola davanti al Carro.',kind:1,explain:'Il movimento del volto è una costruzione scenica e illustrativa, non un’osservazione raccolta nel caso pubblicato.'},
    {claim:'Il Papa e il Giudizio si trovano fra le Negative.',kind:0,explain:'Entrambe le collocazioni sono documentate nel gruppo delle Negative del caso.'},
    {claim:'L’Imperatore neutro dimostra che Emanuela ha un conflitto irrisolto con il padre.',kind:2,explain:'Questa conclusione non deriva con certezza da una classificazione e non è ammessa come fatto.'},
    {claim:'La Luna è classificata fra le Positive.',kind:0,explain:'La Luna figura fra le Positive, a conferma della necessità di rispettare il significato soggettivo.'},
    {claim:'Le battute pronunciate dall’avatar sono una trascrizione della consultazione.',kind:2,explain:'Il corso precisa che le battute sono state scritte per la simulazione: non vanno attribuite alla persona reale.'}
  ]
};
function s11Head(kicker,title,desc){return `<div class="s11-head"><span class="s11-kicker">${X(kicker)}</span><h3>${X(title)}</h3><p>${X(desc)}</p></div>`}
function s11Card(id,cls=''){return `<img class="s11-card ${cls}" src="${cardImg(id)}" alt="${X(NAMES[id])} · Arcano Conver">`}
function s11Field(id,k,title,placeholder='Scrivi qui la tua osservazione'){
 const val=progress(id)[k]||'';
 return `<label class="s11-field">${X(title)}<textarea data-studio-field="${X(k)}" placeholder="${X(placeholder)}">${X(val)}</textarea></label>`;
}
function s11NextLink(id,label){return `<button type="button" data-s11="jump" data-to="${id}" class="s11-quiet-button">${X(label)} →</button>`}
function s11Carro(){const id=18,p=progress(id),who=p.who??0,asked=p.asked??-1;const voices=[
  {name:'Una Postulante che sente libertà',pol:'P',line:'«Finalmente posso partire.»',detail:'Il movimento è sentito come possibilità scelta.',responses:['Da quale dettaglio del Carro nasce questa sensazione di libertà?','Ti piace perché finalmente hai vinto contro qualcuno?','Questa carta indica che il successo arriverà.'],good:0,reply:'«È la posizione di chi guida: per me sembra avere finalmente una direzione.»'},
  {name:'Una Postulante che sente pressione',pol:'N',line:'«Non riesco a fermarmi.»',detail:'Il movimento è sentito come spinta estranea alla propria volontà.',responses:['Significa che ti senti sempre controllata da tuo padre?','Che cosa nella scena ti comunica questa sensazione di non poterti fermare?','Allora il Carro è una carta negativa per tutti.'],good:1,reply:'«Mi colpisce l’avanzare dei cavalli, come se non ci fosse il tempo di decidere.»'}
];const v=voices[who];return moduleShell(id,activityHead('Il Carro · due vissuti, un’immagine','Un laboratorio di domande costruito intorno alla stessa immagine e a due reazioni opposte. Non stai scegliendo tu la polarità: ascolti quella dichiarata dalle persone.','Dialogo comparativo')+s11Head('Prima osserva, poi domanda','L’immagine non cambia','Due Postulanti immaginarie hanno percezioni differenti. Nel caso documentato di Emanuela, Il Carro è effettivamente fra le Negative.')+`<div class="s11-carro"><div class="s11-hero-card">${s11Card(7)}<span>Il Carro · Conver</span></div><div class="s11-story"><div class="s11-tabs">${voices.map((x,k)=>`<button type="button" data-s11="voice" data-val="${k}" class="${k===who?'is-active':''}">${X(x.pol==='P'?'Voce favorevole':'Voce di disagio')}</button>`).join('')}</div><p class="s11-statement">${X(v.line)}</p><p>${X(v.detail)}</p><span class="s11-tag ${v.pol}">Collocazione dichiarata: ${S11_NAMES[v.pol]}</span></div></div><div class="s11-section"><h4>Come approfondiresti?</h4><div class="s11-options">${v.responses.map((q,k)=>`<button type="button" data-s11="ask-carro" data-val="${k}" class="${asked===k?'is-active':''}">${X(q)}</button>`).join('')}</div>${asked>=0?`<div class="s11-feedback"><b>${asked===v.good?'Domanda aperta e pertinente':'Attenzione: formulazione orientante'}</b><p>${asked===v.good?'La risposta didattica potrebbe essere: '+v.reply:'Questa formulazione introduce informazioni non pronunciate, oppure pretende un significato fisso.'}</p></div>`:''}</div>`+s11Field(id,'carroComment','La tua domanda alternativa','Proponi una domanda breve che non anticipi la risposta.')+`<div class="s11-end">${s11NextLink(46,'Prosegui con il caso Emanuela')}</div>`, 'Due voci e risposte sono costruzioni didattiche; non sostituiscono la polarità documentata del Carro nel caso Emanuela.');}
function s11Seduta(){const id=46,p=progress(id),step=Math.max(0,Math.min(S11_CASE.SEQUENCE.length-1,Number(p.caseStep)||0)),arc=S11_CASE.SEQUENCE[step],scene=S11_CASE.SCENES[String(arc)],pol=S11_POLARITY[arc],focus=(p.caseFocus||{})[step],says=['Le parole','La collocazione','Il gesto sceneggiato'];let groups={P:[],N:[],T:[]};S11_CASE.SEQUENCE.slice(0,step+1).forEach(a=>groups[S11_POLARITY[a]].push(a));return moduleShell(id,activityHead('Il caso Emanuela · tavolo che si compone','Le 22 scelte sono quelle riportate nel manuale; la successione e le battute sono drammatizzazioni. La Postulante classifica, tu osservi.','Seduta osservativa')+s11Head('Carta '+(step+1)+' di 22','La decisione appartiene a Emanuela','Procedi nel racconto e registra quale elemento consideri più utile osservare. Nessun trascinamento è richiesto.')+`<div class="s11-seduta"><div class="s11-hero-card">${s11Card(arc)}<span>${X(NAMES[arc])}</span></div><div class="s11-story"><p class="s11-statement">«${X(scene.say)}»</p><span class="s11-tag ${pol}">Emanuela: ${S11_NAMES[pol]}</span><p class="s11-small"><b>Nota del Tarologo:</b> ${X(scene.hint)}</p><p class="s11-small">La battuta e i segnali illustrati nella seduta virtuale sono sceneggiati: soltanto la polarità e l'analisi del caso sono attribuibili al manuale.</p></div></div><div class="s11-section"><h4>Quale dato annoteresti per prima cosa?</h4><div class="s11-chips">${says.map((x,k)=>`<button type="button" data-s11="focus" data-val="${k}" class="${focus===k?'is-active':''}">${X(x)}</button>`).join('')}</div>${focus!==undefined?`<p class="s11-caption">${focus===2?'Il gesto è presente solo nella ricostruzione: non trascriverlo come riscontro del caso pubblicato.':focus===1?'Il dato P/N/T è documentato nel manuale e può essere riportato con la fonte.':'Le parole del video sono una ricostruzione. Distingui sempre la voce sceneggiata dalle parole effettivamente riportate nel libro.'}</p>`:''}</div><div class="s11-board">${['P','N','T'].map(g=>`<div class="s11-pile ${g}"><strong>${S11_NAMES[g]} · ${groups[g].length}</strong><div>${groups[g].map(a=>s11Card(a,'s11-mini')).join('')}</div></div>`).join('')}</div><div class="s11-arrows"><button data-s11="case-prev" ${step===0?'disabled':''}>← Carta precedente</button><span>${step+1}/22</span><button data-s11="case-next" ${step===21?'disabled':''}>Carta successiva →</button></div><div class="s11-end"><button class="s11-quiet-button" data-x="open-sim">Rivedi la seduta guidata illustrata</button>${s11NextLink(47,'Studia i segnali non verbali')}</div>`,'Le 22 collocazioni sono documentate. I commenti mostrati in questa scena provengono dal copione della esercitazione, non da una trascrizione della consultazione.');}
function s11Gestures(){const id=47,p=progress(id),step=Math.max(0,Math.min(3,Number(p.gestureStep)||0)),item=S11_DATA[47][step],answers=p.gestureAnswers||{},ans=answers[step];return moduleShell(id,activityHead('Osservatorio · descrivere prima di interpretare','Quattro episodi tratti dal copione didattico. L’obiettivo è distinguere il segnale rappresentato dalla deduzione psicologica.','Osservazione guidata')+s11Head('Scena '+(step+1)+' di 4',NAMES[item.card],'I gesti sono volutamente evidenti nelle illustrazioni della seduta, per ragioni didattiche. Nessun singolo segnale permette di riconoscere con certezza un’emozione.')+`<div class="s11-gesture"><div class="s11-hero-card">${s11Card(item.card)}</div><div><p class="s11-statement">${X(item.desc)}</p><p class="s11-small">In questa ricostruzione, quale nota è utilizzabile come osservazione, senza affermare una causa?</p></div></div><div class="s11-options">${item.choices.map((c,k)=>`<button data-s11="gesture-answer" data-val="${k}" class="${ans===k?'is-active':''}">${X(c)}</button>`).join('')}</div>${ans!==undefined?`<div class="s11-feedback"><b>${ans===item.good?'Descrizione sostenibile':'Hai anticipato una conclusione'}</b><p>${X(item.follow)}</p></div>`:''}<div class="s11-arrows"><button data-s11="gesture-prev" ${step===0?'disabled':''}>← Indietro</button><span>${step+1}/4</span><button data-s11="gesture-next" ${step===3?'disabled':''}>Avanti →</button></div>${s11Field(id,'gestureNote','Una domanda di verifica','Come esploreresti il significato che la persona attribuisce alla scena?')}<div class="s11-end">${s11NextLink(51,'Vai alla costruzione dei nuclei')}</div>`,'I movimenti sono deliberatamente amplificati nel materiale illustrato. Le espressioni del volto non sono indici univoci delle emozioni e non sono prove di sincerità o menzogna.');}
function s11Protocol(){const id=51,p=progress(id),i=Math.max(0,Math.min(7,Number(p.protocolStep)||0)),step=S11_DATA[51][i],done=S11_DATA[51].filter((_,k)=>(p['protocol'+k]||'').trim()).length;return moduleShell(id,activityHead('Dal segnale al nucleo · otto passaggi di lavoro','Una sequenza formativa ricavata dai contenuti metodologici: non è un algoritmo interpretativo e non sostituisce le parole della Postulante.','Scheda di metodo')+s11Head('Passaggio '+(i+1)+' di 8',step[0],step[1])+`<div class="s11-case-strip">${[5,20,8,4].map(a=>`<div>${s11Card(a,'s11-mini')}<span>${X(NAMES[a])}<small>${S11_NAMES[S11_POLARITY[a]]}</small></span></div>`).join('')}</div>${s11Field(id,'protocol'+i,step[2],'Scrivi una frase precisa; evita deduzioni non verificabili.')}<div class="s11-arrows"><button data-s11="protocol-prev" ${i===0?'disabled':''}>← Passo precedente</button><span>${done}/8 elaborazioni</span><button data-s11="protocol-next" ${i===7?'disabled':''}>Passo successivo →</button></div>${i===7?`<p class="s11-feedback">Hai una scheda di otto passaggi. Puoi tornare su ciascuna risposta; i contenuti vengono conservati nell’archivio del corso.</p>`:''}<div class="s11-end">${s11NextLink(52,'Esplora la Mappa viva')}</div>`,'Questa sequenza è un dispositivo didattico di sintesi e verifica. La mappa resta una rappresentazione di collegamenti e ipotesi, non un test di personalità.');}
function s11Map(){const id=52,p=progress(id),all=S11_CASE.NUCLEI,selected=Math.max(0,Math.min(11,Number(p.mapNode)||0)),n=all[selected],confirmed=p.mapMark||{},notes=p.mapRationale||'';return moduleShell(id,activityHead('Mappa viva · leggere, non diagnosticare','Dodici nuclei consultabili sulla base delle corrispondenze integrate nel Laboratorio. Cliccando un nucleo vedi la provenienza delle carte, non un punteggio di personalità.','Mappa esplorativa')+s11Head('Esplorazione archetipica','Dalle carte ai collegamenti','Nella scheda sono indicate le polarità documentate di Emanuela. La pertinenza a un nucleo è una proposta di lavoro da verificare nel colloquio.')+`<div class="s11-mapframe"><div class="s11-mapgrid">${all.map((x,k)=>`<button data-s11="map-node" data-val="${k}" class="${selected===k?'is-active':''}">${X(x.name)}<small>${x.cards.length} carte centrali</small></button>`).join('')}</div><div class="s11-mapdetail"><h4>${X(n.name)}</h4><p>${X(n.note)}</p><div class="s11-cardlist">${n.cards.map(a=>`<figure>${s11Card(a,'s11-mini')}<figcaption>${X(NAMES[a])} · ${S11_NAMES[S11_POLARITY[a]]}</figcaption></figure>`).join('')}</div><p class="s11-small">Le carte presentate sono quelle associate nella mappa didattica. La classificazione è quella del caso Emanuela.</p><button data-s11="map-mark" class="s11-quiet-button">${confirmed[selected]?'✓ Segnato per approfondimento':'Segna come ipotesi da approfondire'}</button></div></div>${s11Field(id,'mapRationale','La tua cautela interpretativa','Quale informazione mancante vorresti chiedere alla Postulante?')}<div class="s11-end">${s11NextLink(56,'Progetta le domande')}</div>`,'L’associazione Arcano/nucleo non autorizza a descrivere tratti stabili. “Segnato” indica soltanto una scelta di studio dell’allievo.');}
function s11Questions(){const id=56,p=progress(id),first=p.dialogFirst,second=p.dialogSecond,firstOpts=['«Che cosa, in questa figura, ti sembra difficile?»','«Questa carta ti mette paura, vero?»','«Dipende dal fatto che nella tua famiglia c’è un’autorità severa?»'],after=['«La figura sta al centro e tutti sembrano guardarla.»','«Sì, sì, sarà paura.»','«Non intendevo parlare della famiglia.»'];const follow=['«Quando dici che tutti la guardano, quale parte della scena intendi?»','«Quindi hai sempre paura del giudizio?»','«Allora è la carta che significa autorità oppressiva.»'];return moduleShell(id,activityHead('Colloquio a due passaggi · ascolto senza suggerimenti','Le parole della Postulante cambiano in funzione della tua domanda. Le scene sono didattiche per la didattica, non trascrizioni di casi pubblicati.','Colloquio ramificato')+s11Head('Primo scambio','Emanuela osserva Il Papa','La donna dice: «È una carta difficile, credo». Devi decidere come aprire il dialogo, senza attribuire un’emozione né una biografia.')+`<div class="s11-dialogue"><div class="s11-speech"><b>Postulante</b><p>«È una carta difficile, credo.»</p></div><h4>La tua prima domanda</h4><div class="s11-options">${firstOpts.map((q,k)=>`<button data-s11="dialog-first" data-val="${k}" class="${first===k?'is-active':''}">${X(q)}</button>`).join('')}</div>${first!==undefined?`<div class="s11-speech answer"><b>Postulante · risposta didattica</b><p>${X(after[first])}</p></div><p class="s11-small">${first===0?'La conversazione resta ancorata alla scena osservata.':'La domanda ha introdotto un contenuto non nominato. È utile riformulare prima di proseguire.'}</p><h4>Seconda domanda: come continui?</h4><div class="s11-options">${follow.map((q,k)=>`<button data-s11="dialog-second" data-val="${k}" class="${second===k?'is-active':''}">${X(q)}</button>`).join('')}</div>`:''}${second!==undefined?`<div class="s11-feedback"><b>${first===0&&second===0?'Percorso rispettoso delle parole della Postulante':'Rivedi la concatenazione delle domande'}</b><p>${first===0&&second===0?'Hai chiesto una precisazione su un dettaglio appena citato. La domanda successiva dovrebbe dipendere dalla nuova risposta, non da un’interpretazione prefissata.':'Se un passaggio contiene un presupposto non espresso, torna all’osservazione e formula un invito aperto.'}</p></div>`:''}</div>${s11Field(id,'dialogRewrite','La tua riformulazione','Scrivi una domanda iniziale e una domanda di approfondimento.')}`,'Le risposte e gli sviluppi sono sceneggiati, non prevedono le risposte reali di una persona. Le domande servono a esplorare, non a ottenere conferme.');}
function s11Pair(){const id=58,p=progress(id),scheme=Number(p.scheme)||0,schemes=[
 {title:'Ponte',desc:'Chiedere se due immagini possono rappresentare un passaggio, senza supporre che il passaggio debba avvenire.',question:'«C’è qualcosa che colleghi la sensazione di spinta del Carro a quella di apertura della Stella?»'},
 {title:'Ostacolo',desc:'Domandare che cosa rende difficile un movimento e quale immagine viene vissuta, se mai, come risorsa.',question:'«Quale dettaglio del Carro, se c’è, ostacola il movimento che descrivi? La Stella ti suggerisce qualcosa di diverso?»'},
 {title:'Specchio',desc:'Cercare analogie e differenze raccontate dalla persona senza inventare corrispondenze universali.',question:'«Che cosa accomuna e che cosa distingue le due figure nel modo in cui le percepisci?»'}
 ],s=schemes[scheme];return moduleShell(id,activityHead('Due carte · tre modi di interrogare un rapporto','Il Carro negativo e la Stella positiva sono tratti dalla classificazione di Emanuela. Gli schemi sono proposte di dialogo, non conclusioni già scritte.','Tavolo di abbinamento')+s11Head('Un solo tavolo, tre cornici','Il collegamento non è già un responso','Osserva la coppia, cambia il tipo di relazione e nota come si modifica la domanda, non la posizione scelta dalla Postulante.')+`<div class="s11-pair"><figure>${s11Card(7)}<figcaption>Il Carro · N</figcaption></figure><span class="s11-pair-glyph">${scheme===0?'↔':scheme===1?'⟂':'≋'}</span><figure>${s11Card(17)}<figcaption>La Stella · P</figcaption></figure></div><div class="s11-tabs">${schemes.map((x,k)=>`<button data-s11="scheme" data-val="${k}" class="${scheme===k?'is-active':''}">${X(x.title)}</button>`).join('')}</div><div class="s11-feedback"><b>${X(s.title)}</b><p>${X(s.desc)}</p><blockquote>${X(s.question)}</blockquote></div>${s11Field(id,'pairRevision','Una tua domanda per questa configurazione','Scrivi una domanda che non contenga già la risposta.')}`,'Ponte, ostacolo e specchio sono usati come schemi metaforici di indagine. Non attribuire alla persona desideri, timori o ricordi non dichiarati.');}
function s11Audit(){const id=66,p=progress(id),answers=p.audit||{},items=S11_DATA[66],done=Object.keys(answers).length,types=['Presente nel caso / collocazione documentata','Solo esercitazione didattica','Deduzione non dimostrata'];return moduleShell(id,activityHead('Dossier Emanuela · revisione delle fonti','Riprendi la seduta dopo averla osservata e distingui classificazioni documentate, materiale sceneggiato e interpretazioni indebite.','Revisione critica')+s11Head('Sei affermazioni, tre tipi di prova','La seduta non è una trascrizione','Non basta ricordare un’immagine o un dialogo: devi sapere a quale tipo di fonte appartiene. Questa distinzione entrerà nella tua relazione di studio.')+`<div class="s11-audit">${items.map((item,k)=>`<section><p><b>${k+1}.</b> ${X(item.claim)}</p><div class="s11-chips">${types.map((t,j)=>`<button data-s11="audit" data-row="${k}" data-val="${j}" class="${answers[k]===j?'is-active':''}">${X(t)}</button>`).join('')}</div>${answers[k]!==undefined?`<p class="s11-caption"><b>${answers[k]===item.kind?'Classificazione motivata':'Da riconsiderare'}.</b> ${X(item.explain)}</p>`:''}</section>`).join('')}</div><div class="s11-end"><span>${done} di 6 affermazioni esaminate</span><button class="s11-quiet-button" data-x="open-sim">Rivedi la seduta</button></div>${s11Field(id,'auditFinal','Una restituzione prudente','Come distingueresti ciò che è documentato da ciò che rimane ipotesi?')}`,'Nel testo di questa esercitazione i dialoghi e le espressioni sono elementi della esercitazione; le collocazioni P/N/T derivano dal manuale.');}
MODS[18]=s11Carro;
MODS[46]=s11Seduta;
MODS[47]=s11Gestures;
MODS[51]=s11Protocol;
MODS[52]=s11Map;
MODS[56]=s11Questions;
MODS[58]=s11Pair;
MODS[66]=()=>s11Audit()+caseNativeActions(['emanuela']);
host.addEventListener('click',e=>{
 const b=e.target.closest('button[data-s11]'); if(!b)return;
 const cmd=b.dataset.s11,id=U.lesson,p=progress(id),val=Number(b.dataset.val);
 if(cmd==='jump'){setCurrent(Number(b.dataset.to));return;}
 if(cmd==='voice')saveSection(id,{who:val,asked:-1});
 else if(cmd==='ask-carro')saveSection(id,{asked:val});
 else if(cmd==='case-prev'||cmd==='case-next')saveSection(id,{caseStep:clip((Number(p.caseStep)||0)+(cmd==='case-next'?1:-1),0,21)});
 else if(cmd==='focus')saveSection(id,{caseFocus:{...(p.caseFocus||{}),[Number(p.caseStep)||0]:val}});
 else if(cmd==='gesture-prev'||cmd==='gesture-next')saveSection(id,{gestureStep:clip((Number(p.gestureStep)||0)+(cmd==='gesture-next'?1:-1),0,3)});
 else if(cmd==='gesture-answer')saveSection(id,{gestureAnswers:{...(p.gestureAnswers||{}),[Number(p.gestureStep)||0]:val}});
 else if(cmd==='protocol-prev'||cmd==='protocol-next')saveSection(id,{protocolStep:clip((Number(p.protocolStep)||0)+(cmd==='protocol-next'?1:-1),0,7)});
 else if(cmd==='map-node')saveSection(id,{mapNode:val});
 else if(cmd==='map-mark'){const which=Number(p.mapNode)||0;saveSection(id,{mapMark:{...(p.mapMark||{}),[which]:!p.mapMark?.[which]}});}
 else if(cmd==='dialog-first')saveSection(id,{dialogFirst:val,dialogSecond:undefined});
 else if(cmd==='dialog-second')saveSection(id,{dialogSecond:val});
 else if(cmd==='scheme')saveSection(id,{scheme:val});
 else if(cmd==='audit')saveSection(id,{audit:{...(p.audit||{}),[Number(b.dataset.row)]:val}});
 else return;
 updateModule();
});

/* Corso di Tarocchi Proiettivi 1.2 — Unità I, cinque esperienze autonome.
   Le fonti metodologiche sono i tre manuali; il manoscritto
   "Cosa non sono i Tarocchi" è richiamato esclusivamente per la ricognizione storica.
   I dialoghi dei laboratori sono originali e dichiarati didattici. */
const V12_CONTEXT=[
 {id:1,title:'Museo delle testimonianze',kind:'Archivio e cronologia ragionata'},
 {id:2,title:'Sala delle allegorie rinascimentali',kind:'Esposizione iconografica comparata'},
 {id:3,title:'Gabinetto di osservazione Conver',kind:'Lente e taccuino del disegnatore'},
 {id:4,title:'Genealogia delle interpretazioni',kind:'Atlante critico delle tesi'},
 {id:5,title:'Due sguardi, una carta',kind:'Colloquio proiettivo didattico'}
];
const v12Buttons=(a)=>a.map(x=>`<button type="button" data-x="open-source" data-book="${x.b}" data-page="${x.p}" class="v12-src ${x.b}">${X(x.label)}</button>`).join('');
function v12Heading(n,title,description){return `<div class="v12-kicker">Unità I · Esperienza ${String(n).padStart(2,'0')} / 05</div><h3 class="v12-heading">${X(title)}</h3><p class="v12-deck">${X(description)}</p>`}
function v12Continue(n){const next=DATA.lessons[n];return next?`<div class="v12-next"><span>Il risultato resta nell'archivio dell'apprendimento.</span><button type="button" data-x="lesson" data-val="${n+1}">Prosegui: ${X(next.title)} →</button></div>`:''}
function v12Text(id,key,label,hint){return `<label class="v12-field"><span>${X(label)}</span><textarea data-studio-field="${key}" rows="3" placeholder="${X(hint)}">${X(progress(id)[key]||'')}</textarea></label>`}
function v12Read(id){const p=progress(id);return Object.entries(p).filter(([k,v])=>k.startsWith('v12')&&typeof v==='string'&&v.trim()&&k!=='v12L3Focus').map(([k,v])=>v.trim()).slice(0,6)}

const V12_DOCS=[
 {id:'a',year:'1377',label:'Carte da gioco in Europa',type:'Documento',source:'Riferimenti quattrocenteschi e registri di fine Trecento nel manoscritto storico',point:'Testimonianze europee menzionano carte da gioco e naibi. Non costituiscono, da sole, attestazioni degli Arcani Maggiori.',certainty:'Attestazione sul gioco delle carte; non sui Trionfi.',note:'Il riferimento del 1377 a Johannes da Rheinfelden e gli atti sui naibi sono distinti dalla storia dei mazzi a Trionfi.'},
 {id:'b',year:'1405',label:'Naibi a Bologna, non Trionfi',type:'Documento',source:'Cosa non sono i Tarocchi · Lo strano caso del principe Fibbia',point:'Il riferimento fiscale bolognese riguarda le carte da gioco; non prova l’esistenza di un mazzo a 22 Trionfi nel 1405.',certainty:'Attestazione limitata all’oggetto citato.',note:'La parola «naibi» non va tradotta automaticamente con «Arcani Maggiori».'},
 {id:'c',year:'1440',label:'La testimonianza di Giusto Giusti',type:'Copia tardiva',source:'Cosa non sono i Tarocchi · Il caso Fibbia',point:'Il riferimento a «naibi a trionfi» viene tramandato attraverso una copia seicentesca del diario; la sua mediazione va dichiarata.',certainty:'Testimonianza mediata, non originale quattrocentesco qui disponibile.',note:'Attribuire valore al documento significa dichiararne anche la trasmissione.'},
 {id:'d',year:'1452',label:'Registri contabili fiorentini',type:'Documento',source:'Cosa non sono i Tarocchi · Il caso Fibbia',point:'Registrazioni contabili citate nella ricognizione storica documentano la terminologia relativa ai Trionfi.',certainty:'Il manoscritto rinvia a registri; il corso non presenta una riproduzione d’archivio.',note:'La datazione non attribuisce automaticamente un significato psicologico alle figure.'},
 {id:'e',year:'1760',label:'La tradizione di Nicolas Conver',type:'Manufatto',source:'Un metodo proiettivo · Introduzione; Iniziare subito · Lo strumento',point:'Il mazzo associato a Nicolas Conver appartiene alla tradizione marsigliese e fornisce le immagini impiegate nel corso.',certainty:'Riferimento iconografico; non prova una continuità di significati fissi.',note:'La data del mazzo va distinta dalla storia precedente dei Trionfi.'},
 {id:'f',year:'XX sec.',label:'Il riferimento alla psicologia proiettiva',type:'Rilettura moderna',source:'Un metodo proiettivo · Cenni sulla psicologia proiettiva',point:'Il ricorso a Freud, Jung, Rorschach e Murray è successivo alla nascita storica delle carte.',certainty:'Ricostruzione teorica moderna, non intenzione degli incisori antichi.',note:'La storia del mazzo e la storia del Metodo Proiettivo sono due traiettorie.'}
];
const V12_ORDER=['e','b','f','a','d','c'];
function v12Museum(){const id=1,p=progress(id),order=Array.isArray(p.v12L1Order)&&p.v12L1Order.length===6?p.v12L1Order:V12_ORDER,sel=p.v12L1Doc||order[0],doc=V12_DOCS.find(d=>d.id===sel)||V12_DOCS[0],grade=(p.v12L1Grade||{})[sel];
 const gradeLabels=['Testimonianza o oggetto attestato','Ricostruzione / trasmissione mediata','Rilettura teorica successiva'];
 const body=v12Heading(id,'Museo delle testimonianze','Sei reperti d’indagine, ma non sei date equivalenti. Sposta le schede lungo l’asse del tempo; poi indaga che cosa prova davvero ciascuna fonte. La cronologia, da sola, non basta.')+
 `<div class="v12-refbar">${v12Buttons([{b:'metodo',p:3,label:'Un metodo · Introduzione'},{b:'viaggio',p:247,label:'Il viaggio · Parte IV'}])}<span>Integrazione storica: «Cosa non sono i Tarocchi», manoscritto dell’autore (non incluso nella Biblioteca dei tre manuali).</span></div>`+
 `<div class="v12-timeline" aria-label="Cronologia da ordinare">${order.map((key,pos)=>{let d=V12_DOCS.find(x=>x.id===key);return `<div class="v12-museum-item ${sel===key?'chosen':''}"><span class="v12-year">${X(d.year)}</span><button class="v12-document" data-v12="museum-doc" data-key="${key}">${X(d.label)}<small>${X(d.type)}</small></button><div class="v12-arrows"><button data-v12="museum-move" data-pos="${pos}" data-dir="-1" title="Sposta prima" ${pos===0?'disabled':''}>↑</button><button data-v12="museum-move" data-pos="${pos}" data-dir="1" title="Sposta dopo" ${pos===5?'disabled':''}>↓</button></div></div>`}).join('')}</div>`+
 `<section class="v12-dossier"><div class="v12-kicker">Fascicolo ${X(sel.toUpperCase())} · ${X(doc.type)}</div><h4>${X(doc.label)}</h4><p>${X(doc.point)}</p><div class="v12-source">Natura della prova: ${X(doc.certainty)}<br>Rinvio: ${X(doc.source)}</div><p class="v12-question">In quale categoria collochi la forza documentaria di questo passaggio?</p><div class="v12-switches">${gradeLabels.map((g,k)=>`<button class="${grade===k?'selected':''}" data-v12="museum-grade" data-val="${k}">${X(g)}</button>`).join('')}</div>${grade!==undefined?`<p class="v12-feedback">La tua scelta è registrata. ${X(doc.note)} La classificazione della fonte non equivale a un voto automatico: va motivata.</p>`:''}</section>`+
 `<div class="v12-synthesis"><p><b>Verifica della sequenza</b> · ${order.every((x,i)=>x===['a','b','c','d','e','f'][i])?'Le testimonianze ora seguono la progressione storica prevista.':'La disposizione è ancora modificabile. Per confrontare le date, controlla soprattutto la differenza fra carte comuni, Trionfi e letture successive.'}</p></div>`+
 v12Text(id,'v12L1Reason','Nota d’archivio: una prova, un limite','Per esempio: il documento del 1405 attesta i naibi, ma non posso farne una prova dei Trionfi…')+v12Continue(id);
 return moduleShell(id,body,'Le cronologie del manoscritto storico sono presentate come ricognizione dell’autore. Questa attività non sostituisce la consultazione diretta dei documenti d’archivio.');
}

const V12_HALLS=[
 {id:'virtù',title:'Le virtù e la misura',ids:[8,11,14],description:'Giustizia, Forza e Temperanza appartengono al repertorio allegorico delle virtù. L’immagine culturale non corrisponde automaticamente alla risonanza personale.'},
 {id:'mutamento',title:'Caduta, passaggio e trasformazione',ids:[10,13,16],description:'Ruota, Arcano senza nome e Torre offrono rappresentazioni differenti del mutamento. Il capitolo storico non ne prescrive il valore P/N/T.'},
 {id:'astri',title:'Le figure degli astri',ids:[17,18,19],description:'Stella, Luna e Sole evocano temi culturali distinti; un Postulante può descriverli altrimenti, senza commettere un errore.'}
];
function v12Gallery(){const id=2,p=progress(id),hall=p.v12L2Hall||'virtù',h=V12_HALLS.find(x=>x.id===hall)||V12_HALLS[0],pick=Number.isInteger(p.v12L2Card)?p.v12L2Card:h.ids[0],card=h.ids.includes(pick)?pick:h.ids[0],compare=p.v12L2Compare!==undefined?Number(p.v12L2Compare):null;
 const body=v12Heading(id,'Sala delle allegorie rinascimentali','Una stessa figura appartiene a un repertorio culturale e, nella seduta, diventa stimolo di un racconto personale. Qui studiamo prima i repertori, senza trasformare le categorie storiche in diagnosi.')+
 `<div class="v12-refbar">${v12Buttons([{b:'viaggio',p:247,label:'Il viaggio · Scala mistica'},{b:'viaggio',p:259,label:'Il viaggio · Virtù cardinali'},{b:'metodo',p:3,label:'Un metodo · Introduzione'}])}</div>`+
 `<div class="v12-hall-tabs">${V12_HALLS.map(a=>`<button class="${hall===a.id?'selected':''}" data-v12="hall" data-key="${a.id}">${X(a.title)}</button>`).join('')}</div>`+
 `<p class="v12-deck">${X(h.description)}</p><div class="v12-gallery">${h.ids.map(k=>`<button data-v12="gallery-card" data-val="${k}" class="${card===k?'selected':''}">${quickCard(k)}<span>${X(NAMES[k])}</span></button>`).join('')}</div>`+
 `<div class="v12-gallery-main"><figure>${quickCard(card)}<figcaption>${X(NAMES[card])}</figcaption></figure><div><span class="v12-kicker">Lettura a due piani</span><h4>${X(NAMES[card])}</h4><p>Primo piano: descrivere composizione, figure, oggetti, atteggiamenti. Secondo piano: riconoscere che i temi allegorici analizzati nel libro appartengono a una tradizione culturale, senza imporli a chi guarda la carta.</p>${v12Text(id,'v12L2Observation','Osservazione iconografica','Quale elemento puoi indicare materialmente sulla carta?')}${v12Text(id,'v12L2Context','Riferimento storico ≠ attribuzione personale','Quale tema culturale proponi come ipotesi e quale domanda farebbe emergere la voce del Postulante?')}</div></div>`+
 `<details class="v12-detail"><summary>Accosta un secondo Arcano per verificare le differenze di repertorio</summary><div class="v12-compare-select">${[8,11,14,10,13,16,17,18,19].filter(n=>n!==card).map(n=>`<button class="${compare===n?'selected':''}" data-v12="gallery-compare" data-val="${n}">${X(NAMES[n])}</button>`).join('')}</div>${compare!==null?`<div class="v12-pairframe"><figure>${quickCard(card)}<figcaption>${X(NAMES[card])}</figcaption></figure><span>↔</span><figure>${quickCard(compare)}<figcaption>${X(NAMES[compare])}</figcaption></figure></div>`:''}</details>`+v12Continue(id);
 return moduleShell(id,body,'Le categorie della scala mistica sono quelle discusse dall’autore nel Viaggio del Matto, parte IV; non costituiscono una classificazione obbligatoria delle reazioni del Postulante.');
}

const V12_CONVER=[1,2,7,8,21];
function v12Conver(){const id=3,p=progress(id),left=V12_CONVER.includes(Number(p.v12L3Left))?Number(p.v12L3Left):7,right=V12_CONVER.includes(Number(p.v12L3Right))?Number(p.v12L3Right):8,zoom=clip(Number(p.v12L3Zoom)||100,80,180),lens=p.v12L3Focus||'figure';const lenses={figure:'Gesti, volti, posture, direzioni degli sguardi',objects:'Oggetti, strumenti, vestiti e attributi visibili',forms:'Distribuzione degli spazi, colori e linee di movimento'};
 const body=v12Heading(id,'Gabinetto di osservazione Conver','Due carte reali del mazzo già incorporato. Non devi riconoscere un «significato nascosto» nel disegno: devi costruire un rilievo visivo controllabile e distinguerlo dalla tua impressione.')+
 `<div class="v12-refbar">${v12Buttons([{b:'metodo',p:6,label:'Un metodo · Perché i Marsigliesi'},{b:'iniziare',p:91,label:'Iniziare subito · Lo strumento'}])}</div>`+
 `<div class="v12-conver-choices">${V12_CONVER.map(n=>`<span><img src="${cardImg(n)}" alt="${X(NAMES[n])}"><b>${X(NAMES[n])}</b><button data-v12="conver-slot" data-slot="left" data-val="${n}" ${left===n?'aria-pressed="true"':''}>A</button><button data-v12="conver-slot" data-slot="right" data-val="${n}" ${right===n?'aria-pressed="true"':''}>B</button></span>`).join('')}</div>`+
 `<div class="v12-viewer-controls"><label>Ingrandimento delle immagini <output id="v12-zoom-value">${zoom}%</output><input type="range" min="80" max="180" step="10" value="${zoom}" data-v12-zoom></label><button data-v12="conver-swap">Inverti A e B</button></div>`+
 `<div class="v12-conver-compare">${[left,right].map((n,j)=>`<figure><div class="v12-zoom-frame"><img style="transform:scale(${zoom/100})" src="${cardImg(n)}" alt="${X(NAMES[n])}"></div><figcaption>${j?'B':'A'} · ${X(NAMES[n])}</figcaption></figure>`).join('')}</div>`+
 `<div class="v12-lenses"><span>Su che cosa concentri l’osservazione?</span>${Object.entries(lenses).map(([k,v])=>`<button data-v12="conver-focus" data-key="${k}" class="${lens===k?'selected':''}">${X(v)}</button>`).join('')}</div>`+
 `<div class="v12-synthesis"><b>Consegna attuale</b><p>Osserva e confronta: ${X(lenses[lens])}. Annota un dettaglio verificabile sulla carta A e uno sulla carta B, poi formula una domanda senza attribuire al Postulante un’emozione o un passato.</p></div>`+
 v12Text(id,'v12L3Visible','Taccuino: due dati visivi distinti','Carta A: vedo …; carta B: vedo …')+v12Text(id,'v12L3Question','L’ipotesi da verificare, non la risposta','Quale domanda farei a chi ha scelto una delle due carte?')+v12Continue(id);
 return moduleShell(id,body,'Nicolas Conver è un riferimento iconografico del corso; una riproduzione digitalizzata non prova da sola quali pigmenti, tirature o restauri abbia avuto il singolo esemplare storico.');
}

const V12_GENEALOGY=[
 {name:'Trionfi quattrocenteschi',date:'XV secolo',badge:'Oggetto storico',title:'Nascita delle carte a Trionfi',description:'La documentazione sulle carte e sui Trionfi riguarda il mondo del gioco e della cultura figurativa. Non documenta un sistema originario di divinazione psicologica.',claim:'«Il gioco dei Trionfi nasce già come test dell’inconscio».',issue:'È una retroproiezione sul Quattrocento di categorie del Novecento.',book:'metodo',page:3},
 {name:'Court de Gébelin',date:'1781',badge:'Rilettura egizia',title:'La genealogia egizia proposta in età moderna',description:'L’autore collega i Tarocchi a un’origine egizia; i manuali presentano questa attribuzione come una tesi successiva priva di prova storica delle origini.',claim:'«I Tarocchi sono certamente il libro degli antichi Egizi».',issue:'Un’attribuzione tardiva non costituisce un documento dell’antico Egitto.',book:'metodo',page:3},
 {name:'Etteilla / Alliette',date:'XVIII secolo',badge:'Uso divinatorio',title:'La costruzione di un sistema di lettura',description:'Alliette, noto come Etteilla, viene discusso dall’autore come figura importante nella codificazione dell’uso cartomantico. Questa funzione è storicamente diversa dal gioco precedente.',claim:'«Ogni significato divinatorio esisteva già immutato nel Rinascimento».',issue:'La codifica moderna non è una prova dell’intenzione dell’ideatore antico.',book:'metodo',page:3},
 {name:'Autori occultisti successivi',date:'XIX–XX secolo',badge:'Sistemi simbolici',title:'Le sistematizzazioni successive',description:'Le corrispondenze astrologiche, cabalistiche ed esoteriche cambiano secondo gli autori. Per studiarle, separa l’invenzione interpretativa dalla testimonianza documentaria.',claim:'«Una corrispondenza ripetuta da molti autori diventa una prova storica».',issue:'Il numero di ripetizioni non sostituisce la documentazione d’origine.',book:'viaggio',page:247},
 {name:'Metodo Proiettivo',date:'Età contemporanea',badge:'Rielaborazione consapevole',title:'Le immagini come materiale dialogico',description:'Il metodo di Luciano Maiorano dichiara di usare gli Arcani come stimoli per associazioni e narrazioni personali, non per stabilire il futuro. È un progetto moderno esplicito.',claim:'«Il Tarologo può dedurre il carattere di chiunque osservando una carta».',issue:'Il significato dell’immagine per il Postulante è da esplorare; nessuna carta giustifica una diagnosi.',book:'iniziare',page:17}
];
function v12Genealogy(){const id=4,p=progress(id),sel=clip(Number(p.v12L4Node)||0,0,4),node=V12_GENEALOGY[sel],unfold=p.v12L4Evidence||{},visited=p.v12L4Visited||{},count=Object.keys(visited).length;
 const body=v12Heading(id,'Genealogia delle interpretazioni','Distingui un documento su un oggetto da una teoria successiva sul suo significato. Segui le trasformazioni storiche e metti a confronto la tesi di ogni autore con ciò che potrebbe realmente provarla.')+
 `<div class="v12-genealogy" role="group" aria-label="Percorso delle attribuzioni">${V12_GENEALOGY.map((n,i)=>`<button data-v12="gene-node" data-val="${i}" class="${sel===i?'selected':''}"><small>${X(n.date)}</small><b>${X(n.name)}</b><em>${X(n.badge)}</em>${visited[i]?'<span aria-label="Esaminato">✓</span>':''}</button>`).join('<span class="v12-connector" aria-hidden="true">›</span>')}</div>`+
 `<div class="v12-dossier"><span class="v12-kicker">${X(node.badge)} · ${X(node.date)}</span><h4>${X(node.title)}</h4><p>${X(node.description)}</p><div class="v12-claim"><b>Tesi da sottoporre a critica</b><blockquote>${X(node.claim)}</blockquote></div><button type="button" class="v12-review" data-v12="gene-evidence" data-val="${sel}">${unfold[sel]?'Nascondi la valutazione documentaria':'Mostra che cosa manca per provarla'}</button>${unfold[sel]?`<div class="v12-feedback"><b>Confronto delle fonti.</b> ${X(node.issue)}<p><button data-x="open-source" data-book="${node.book}" data-page="${node.page}" class="v12-src ${node.book}">Apri il manuale pertinente</button></p></div>`:''}</div>`+
 `<div class="v12-synthesis"><p><b>${count}/5 passaggi esplorati</b> · Le forme di lettura non sostituiscono retroattivamente quelle precedenti. Rileggere un simbolo è legittimo, ma deve essere dichiarato.</p></div>`+v12Text(id,'v12L4Verdict','Verdetto del ricercatore','Scegli una tesi esaminata e spiega quali fonti sarebbero necessarie per sostenerla.')+v12Continue(id);
 return moduleShell(id,body,'La sequenza storica sintetizza «Un metodo proiettivo» e il manoscritto storico «Cosa non sono i Tarocchi»; non attribuisce le ricostruzioni esoteriche ai creatori quattrocenteschi.');
}

const V12_POSTULANTS=[
 {name:'Postulante A',tag:'Accoglienza del movimento',polar:'P — scelta didattica della persona',line:'«In questo Carro vedo qualcuno che può scegliere la propria strada. È una sensazione di possibilità.»',detail:'La persona nomina una possibilità, non un tratto stabile.',paths:[{ask:'«Quale particolare della scena ti comunica questa possibilità?»',response:'«La figura che tiene le redini. Mi sembra che non sia ferma ad aspettare.»',feedback:'La risposta aggiunge un particolare osservabile e una risonanza soggettiva, senza che il Tarologo la definisca.'},{ask:'«Quindi hai finalmente superato le tue insicurezze?»',response:'«Non ho detto questo. Parlavo solo di ciò che vedo qui.»',feedback:'La domanda attribuisce una storia personale che la persona non ha raccontato.'},{ask:'«Il Carro è il successo: sei d’accordo?»',response:'«Non so; a me interessa la direzione, non vincere.»',feedback:'Hai introdotto una lettura fissa, proprio ciò che il metodo intende evitare.'}]},
 {name:'Postulante B',tag:'Disagio davanti alla stessa immagine',polar:'N — scelta didattica della persona',line:'«Mi sembra che debba avanzare per forza. Mi mette a disagio perché non capisco se può fermarsi.»',detail:'La persona parla della percezione di costrizione nella scena.',paths:[{ask:'«Quando dici “per forza”, che cosa nell’immagine te lo fa pensare?»',response:'«La posizione del personaggio. Tutto sembra spingerlo in avanti.»',feedback:'La domanda prende sul serio l’espressione della persona e ne chiede il collegamento all’immagine.'},{ask:'«Sei cresciuta con qualcuno che ti obbligava a obbedire?»',response:'«Non vorrei parlare della mia famiglia. Sto descrivendo la carta.»',feedback:'La biografia è stata introdotta senza un appiglio nella testimonianza.'},{ask:'«Questa carta indica che rifiuti ogni autorità».',response:'«No. Non è questo che ho detto.»',feedback:'Una conclusione imposta innesca una contestazione legittima; occorre tornare alle parole originarie.'}]}
];
function v12Projective(){const id=5,p=progress(id),sel=clip(Number(p.v12L5Who)||0,0,1),who=V12_POSTULANTS[sel],asked=p.v12L5Asked,prior=progress(3).v12L3Visible,history=progress(4).v12L4Verdict;
 const body=v12Heading(id,'Due sguardi, una carta','La stessa carta, due collocazioni opposte: qui entrambe sono attribuite da Postulanti immaginari. Scegli una domanda e osserva la risposta che produce nella scena didattica. Non stai classificando al loro posto.')+
 `<div class="v12-refbar">${v12Buttons([{b:'metodo',p:26,label:'Un metodo · Tre polarità'},{b:'iniziare',p:17,label:'Iniziare subito · Metodo nella pratica'},{b:'viaggio',p:145,label:'Il viaggio · Il Carro'}])}</div>`+
 `<div class="v12-carro-intro"><img src="${cardImg(7)}" alt="Il Carro, mazzo di Nicolas Conver"><div><b>Il Carro · VII</b><p>Una figura, uno stesso disegno. La suddivisione P/N/T nasce dall’esperienza della Postulante, non dal significato imposto dal Tarologo.</p></div></div>`+
 `<div class="v12-personas">${V12_POSTULANTS.map((w,k)=>`<button data-v12="project-person" data-val="${k}" class="${sel===k?'selected':''}"><b>${X(w.name)}</b><small>${X(w.polar)}</small><span>${X(w.tag)}</span></button>`).join('')}</div>`+
 `<div class="v12-dialog"><span>Postulante · esempio completamente immaginario</span><blockquote>${X(who.line)}</blockquote><p>${X(who.detail)}</p><h4>Che domanda pone il Tarologo?</h4>${who.paths.map((a,k)=>`<button data-v12="project-ask" data-val="${k}" class="${asked===k?'selected':''}">${X(a.ask)}</button>`).join('')}${Number.isInteger(asked)?`<div class="v12-dialog-response"><b>Risposta sceneggiata</b><blockquote>${X(who.paths[asked].response)}</blockquote><p>${X(who.paths[asked].feedback)}</p></div>`:''}</div>`+
 `<div class="v12-bridge"><h4>Il filo dalle lezioni precedenti</h4><p>${prior?`Nel tuo taccuino Conver hai annotato: «${X(prior.slice(0,400))}».`:'Nella lezione 3 puoi raccogliere dettagli visivi del Carro e di un altro Arcano.'}</p><p>${history?`La tua cautela storica: «${X(history.slice(0,330))}».`:'Nella lezione 4 distingui le attribuzioni successive dai fatti originari.'}</p></div>`+
 v12Text(id,'v12L5Question','Formula una domanda tua','Resta sul particolare descritto; consenti alla persona di non aderire alla tua ipotesi.')+
 v12Text(id,'v12L5Boundary','Restituzione che non diventa sentenza','Come descriveresti le differenze fra A e B evitando di trarne una diagnosi?')+v12Continue(id);
 return moduleShell(id,body,'Tutti i dialoghi di questo modulo sono ricostruzioni originali. Le polarità assegnate ai due personaggi didattici non provengono da un caso pubblicato e non devono essere confuse con Emanuela.');
}
MODS[1]=v12Museum;
MODS[2]=v12Gallery;
MODS[3]=v12Conver;
MODS[4]=v12Genealogy;
MODS[5]=v12Projective;
/* 2.19 · STEP 4. Lezioni 1–10: competenze del Metodo, non cronologie da riordinare.
   Gli scenari e le parole di Postulanti qui riportate sono inventati per la formazione.
   Le carte del Tavolo non ricevono polarità P/N/T non documentate. */
const S219_LESSONS={
 1:{title:'Una fonte non è un responso',subtitle:'Riconosci dove finisce ciò che sappiamo e dove inizia una spiegazione proposta.',kind:'Scelta metodologica'},
 2:{title:'L’attributo non decide la reazione',subtitle:'Confronta ciò che la figura mostra con quello che una persona potrebbe provare.',kind:'Confronto di immagini'},
 3:{title:'Tre passaggi davanti al Conver',subtitle:'Scegli una carta, descrivila e trova una domanda che non suggerisca risposte.',kind:'Osservazione al Tavolo'},
 4:{title:'Dalla previsione alla domanda',subtitle:'Trasforma una richiesta divinatoria in un’occasione di esplorazione senza giudicarla.',kind:'Colloquio guidato'},
 5:{title:'Il Carro, tre voci possibili',subtitle:'La stessa immagine suscita vissuti diversi: cambia la domanda, non imporre un significato.',kind:'Dialogo a diramazioni'},
 6:{title:'Ascolta, registra, poi chiedi',subtitle:'Tieni distinte la scena visibile, le parole dell’altro e la tua ipotesi.',kind:'Quaderno d’osservazione'},
 7:{title:'Non cercare una diagnosi nella carta',subtitle:'Usa la nozione di proiezione come prudenza, non come etichetta della persona.',kind:'Esercitazione d’ascolto'},
 8:{title:'Un archetipo è una pista, non una sentenza',subtitle:'Esplora più collegamenti possibili nella Stella, senza dichiararli tratti della personalità.',kind:'Stella archetipica'},
 9:{title:'La consegna cambia ciò che viene raccontato',subtitle:'Prova a formulare una consegna neutra e capisci perché la seduta P/N/T ha regole proprie.',kind:'Preparazione della seduta'},
 10:{title:'Restituire con responsabilità',subtitle:'Quando ti viene una conclusione forte, riparti dalle parole ascoltate e dai limiti della seduta.',kind:'Revisione e sicurezza'}
};
function s219State(id=U.lesson){return progress(id).s219||{};}
function s219Field(key,label,placeholder,lines=3){const v=s219State()[key]||'';return `<label class="s219-field"><span>${X(label)}</span><textarea rows="${lines}" data-s219-field="${X(key)}" placeholder="${X(placeholder)}">${X(v)}</textarea></label>`;}
function s219Choice(key,question,options,feedback){const v=s219State()[key];return `<div class="s219-question"><p class="s219-question-title">${X(question)}</p><div class="s219-options" role="group" aria-label="${X(question)}">${options.map((str,i)=>`<button type="button" data-s219-select="${X(key)}" data-val="${i}" aria-pressed="${v===i}" class="s219-option ${v===i?'selected':''}">${X(str)}</button>`).join('')}</div>${v!==undefined?`<div class="s219-feedback" role="status"><strong>Ragionamento:</strong> ${X(feedback[v]||'Il confronto può essere approfondito chiedendo conferma alla persona.')}</div>`:'<p class="s219-hint">Scegli una risposta e osserva come cambia il ragionamento.</p>'}</div>`;}
function s219Tabs(key,options){const current=Number(s219State()[key]||0);return `<div class="s219-tabs" role="group" aria-label="Situazioni da esplorare">${options.map((str,i)=>`<button type="button" data-s219-select="${X(key)}" data-val="${i}" class="${current===i?'selected':''}" aria-pressed="${current===i}">${X(str)}</button>`).join('')}</div>`;}
function s219Cards(key,ids){const sel=ids.includes(+s219State()[key])?+s219State()[key]:ids[0];return `<div class="s219-card-gallery" role="group" aria-label="Seleziona l’Arcano da osservare">${ids.map(id=>`<button type="button" data-s219-select="${X(key)}" data-val="${id}" class="s219-card ${sel===id?'selected':''}" aria-pressed="${sel===id}">${quickCard(id)}<span>${X(NAMES[id])}</span></button>`).join('')}</div>`;}
function s219Lab(title,ids,route='tavolo',mode='fixed',theme=''){return `<button type="button" class="s219-lab-button" data-bridge-anchor="s219-l${U.lesson}-${ids.join('-')}-${route}" data-s219-lab="${X(route)}" data-s219-cards="${ids.join(',')}" data-s219-mode="${X(mode)}" data-s219-theme="${X(theme)}">${X(title)} <span aria-hidden="true">↗</span></button>`;}
function s219Help(s){return `<div class="s219-key"><strong>Perché serve nel metodo</strong><p>${X(s)}</p></div>`;}
function s219Scene(title,content){return `<div class="s219-scene"><span class="s219-scene-label">SCENA DIDATTICA · NON È UN CASO REALE</span><p>${X(content)}</p></div>`;}
function s219Shell(id,contents,why){const m=S219_LESSONS[id];return moduleShell(id,activityHead(m.title,m.subtitle,m.kind)+`<div class="s219-atelier">${contents}${s219Help(why)}<p class="s219-persistence">Le tue scelte e osservazioni vengono conservate nel Quaderno del corso e nell’archivio JSON. I Tavoli didattici non sostituiscono le tue sedute personali.</p></div>`);}
MODS[1]=()=>s219Shell(1,
 s219Scene('Fonte e lettura','Un allievo osserva la Giustizia e dice: «La spada prova che questa carta anticamente prediceva le condanne».')+
 s219Choice('intervento','Qual è il primo passaggio utile per chi conduce?',
 ['Confermare: la spada annuncia il futuro.','Distinguere il disegno visibile dalla tesi storica e chiedere che cosa evoca per la persona.','Dichiarare che la carta rivela un conflitto con la legge.'],
 ['Una previsione non è ricavabile dalla spada.','Esatto: il dettaglio è osservabile, l’origine del significato richiede fonti e il vissuto appartiene al Postulante.','Si tratta di un’inferenza sulla persona senza elementi sufficienti.'])+
 `<div class="s219-mini-flow"><span>Immagine documentabile</span><span>Associazione personale</span><span>Ipotesi da verificare</span></div>`+
 s219Field('domanda','La tua prima domanda al Postulante','Quale particolare della carta...')+
 s219Lab('Osserva la Giustizia e la Temperanza sul Tavolo',[8,14]),
 'Un Tarologo non deve memorizzare date per esercitare questa competenza. Deve sapere quando descrive un fatto, quando propone una lettura e quando ascolta il racconto altrui.');
MODS[2]=()=>{const ids=[8,14,11],chosen=ids.includes(+s219State().carta)?+s219State().carta:8;const items={8:['bilancia e spada','percezione personale della giustizia'],14:['due recipienti e un travaso','ritmo o misura immaginati'],11:['figura umana e animale','controllo, forza o vicinanza percepiti']};return s219Shell(2,
 `<p class="s219-lead">Scegli una figura delle virtù. Prima guarda un attributo; poi prova a immaginare quante reazioni diverse possa suscitare, senza decidere quale sia quella giusta.</p>`+s219Cards('carta',ids)+
 `<div class="s219-focus"><div class="s219-focus-image">${quickCard(chosen)}</div><div><b>${X(NAMES[chosen])}</b><p><strong>Elemento riconoscibile:</strong> ${X(items[chosen][0])}.</p><p><strong>Ciò che non possiamo dedurre:</strong> ${X(items[chosen][1])} senza ascoltare la persona.</p></div></div>`+
 s219Field('reazione-'+chosen,'Scrivi due reazioni differenti che un Postulante potrebbe esprimere','Per una persona... Per un’altra...')+
 s219Field('domanda-'+chosen,'Una domanda che lasci spazio a entrambe','Che cosa colpisce lei in questa scena?')+
 s219Lab('Confronta le tre virtù sul Tavolo',[8,14,11]),
 'La cultura delle immagini aiuta a riconoscere ciò che è raffigurato; la classificazione P/N/T nasce invece dalla reazione soggettiva, che può essere inattesa.');};
MODS[3]=()=>{const ids=[0,7,12,18],chosen=ids.includes(+s219State().carta)?+s219State().carta:0;return s219Shell(3,
 `<p class="s219-lead">La resa grafica del Conver invita a soffermarsi sui dettagli. Non c’è un particolare obbligatorio: seleziona la carta che vuoi esaminare e compila le tre tappe.</p>`+s219Cards('carta',ids)+
 `<div class="s219-triptych">${s219Field('vista-'+chosen,'1 · CHE COSA VEDO?','Descrivi colori, postura, gesto o oggetto senza dare giudizi.')} ${s219Field('eco-'+chosen,'2 · CHE COSA MI SUGGERISCE?','Indica la tua associazione, riconoscendo che non è universale.')} ${s219Field('chiedo-'+chosen,'3 · CHE COSA CHIEDEREI?','Formula una domanda aperta su un particolare della scena.')}</div>`+
 s219Lab('Porta sul Tavolo la carta osservata',[chosen],'tavolo','selection')+
 `<p class="s219-hint">Nel Tavolo puoi ingrandirla e annotarla; al ritorno ritroverai queste tre osservazioni.</p>`,
 'La competenza da acquisire non è saper dire «il Matto significa libertà». È distinguere descrizione, risonanza e domanda non orientante.');};
MODS[4]=()=>{const cs=[{name:'Previsione di un evento',text:'«La Torre significa che perderò il lavoro?»',ids:[16,14],opts:['Sì, è il messaggio della Torre.','Che cosa le fa temere questa eventualità guardando la carta?','No, la Torre significa soltanto crescita.'],fb:['Trasforma la carta in una previsione.','Domanda aperta: si esplora la preoccupazione presente senza fare pronostici.','Sostituisce una definizione rigida con un’altra.']},{name:'Significato imposto',text:'«Il Diavolo indica una persona cattiva, vero?»',ids:[15,8],opts:['Lo conferma il significato tradizionale.','Quale elemento della figura le suscita questa impressione?','Vuol dire che lei reprime una parte di sé.'],fb:['La risposta non ascolta la risonanza personale.','Consente di comprendere che cosa la persona ha visto e perché le importa.','Attribuisce un contenuto psicologico non verificato.']},{name:'Paura della carta',text:'«La Luna mi porterà sfortuna?»',ids:[18,19],opts:['È meglio evitare la Luna perché è negativa.','Mi dica cosa la inquieta di questa immagine, se vuole.','Le insegno che il Sole annulla questo influsso.'],fb:['Attribuisce efficacia causale alla carta.','Accoglie l’emozione senza confermare una predizione.','Offre una regola magica senza base nel metodo.']}];const c=Number(s219State().scenario||0);const x=cs[c];return s219Shell(4,
 s219Tabs('scenario',cs.map(z=>z.name))+s219Scene(x.name,x.text)+s219Choice('scelta-'+c,'Come risponderesti, mantenendo un atteggiamento rispettoso?',x.opts,x.fb)+
 s219Field('apertura-'+c,'Prova una tua formulazione','Possiamo partire da ciò che l’immagine le fa pensare...')+
 s219Lab('Apri sul Tavolo le carte di questa situazione',x.ids),
 'La differenza dalla cartomanzia non si insegna recitando una teoria: si dimostra quando si ascolta una domanda e si evita di trasformarla in un pronostico.');};
MODS[5]=()=>{const voices=[{name:'Il movimento mi rassicura',statement:'«Il Carro mi piace: sento che finalmente posso muovermi».',answers:['Che cosa rappresenta per lei il movimento?','Perché vuole fuggire?','Quindi sta per cambiare lavoro.'],fb:['Parte dalle sue parole.','Presuppone una fuga che non è stata raccontata.','Deduce un evento futuro dalla carta.']},{name:'Mi sento sotto pressione',statement:'«Il Carro mi mette ansia: sembra che debba sempre correre».',answers:['Che cosa della scena le dà questa impressione?','È evidente che lei non sa fermarsi.','Allora spostiamo il Carro tra le Positive.'],fb:['Chiede alla persona di precisare il particolare e la sua risonanza.','È una valutazione imposta.','Modifica la classificazione senza ascoltare il Postulante.']},{name:'Non provo molto',statement:'«Non so: questa carta non mi dice quasi niente».',answers:['Va bene anche non sentire qualcosa; che cosa vede, se desidera descriverlo?','Deve esserci un significato inconscio nascosto.','Per forza è un problema con l’autorità.'],fb:['Rispetta anche la neutralità o la difficoltà a verbalizzare.','Forza una risposta.','Attribuisce una spiegazione senza dati.']}];const v=Number(s219State().voce||0);const z=voices[v];return s219Shell(5,
 `<div class="s219-focus"><div class="s219-focus-image">${quickCard(7)}</div><div><b>Stessa carta, tre letture</b><p>Queste frasi sono situazioni inventate. Cambia la voce del Postulante e prova a scegliere una domanda diversa.</p></div></div>`+
 s219Tabs('voce',voices.map(x=>x.name))+s219Scene('Postulante · il Carro',z.statement)+s219Choice('risposta-'+v,'Quale domanda favorisce il racconto?',z.answers,z.fb)+
 s219Field('ritorno-'+v,'Quale elemento delle parole pronunciate conserveresti negli appunti?','Riprendi una parola esatta della testimonianza...')+
 s219Lab('Osserva il Carro sul Tavolo',[7]),
 'La competenza non è assegnare il Carro alle Positive o alle Negative, ma lasciare che lo faccia il Postulante e capire il perché della sua scelta.');};
MODS[6]=()=>s219Shell(6,
 `<div class="s219-focus"><div class="s219-focus-image">${quickCard(18)}</div><div><b>Una verbalizzazione, tre livelli distinti</b><p>L’allieva osserva la Luna e dice: «Quelle due torri mi sembrano irraggiungibili; mi sento inquieta».</p><small>Scena inventata per l’esercizio</small></div></div>`+
 `<div class="s219-triptych">${s219Field('carta','NELLA CARTA · particolare visibile','Quali elementi dell’immagine puoi indicare senza interpretare?')}${s219Field('parole','NELL’ASCOLTO · parole della persona','Trascrivi il più possibile le parole effettive della Postulante.')}${s219Field('verifica','NEL COLLOQUIO · domanda di approfondimento','Come chiederesti che cosa significa “irraggiungibili” per lei?')}</div>`+
 s219Choice('check','Quale affermazione sarebbe prematura?', ['La carta raffigura due torri.','La Postulante ha usato la parola «irraggiungibili».','La Postulante soffre sicuramente di paura dell’abbandono.'],['La descrizione si può controllare guardando l’immagine.','La verbalizzazione può essere riportata negli appunti.','Esatto: è una conclusione sulla persona che non segue automaticamente dalla scena.'])+
 s219Lab('Esamina Luna ed Eremita sul Tavolo',[18,9]),
 'Registrare ciò che è accaduto nella seduta protegge dall’errore di scambiare un’interpretazione suggestiva per un dato osservato.');
MODS[7]=()=>{const items=[{label:'Il giudizio degli altri',quote:'«Mi sembra sempre che tutti mi giudichino».',opts:['Quindi proietta sugli altri una sua colpa?','Può raccontarmi una situazione in cui ha avuto questa impressione?','La sua è una difesa freudiana tipica.'],fb:['Introduce una causa che non conosciamo.','La domanda chiede un episodio concreto senza decretarne la causa.','Usa una teoria per etichettare la persona.']},{label:'L’immagine dell’autorità',quote:'«L’Imperatore mi fa paura».',opts:['Perché ha un conflitto col padre?','Che cosa dell’Imperatore le suscita paura?','Allora è un tipo insicuro.'],fb:['Presuppone una storia familiare.','La persona può descrivere il dettaglio e attribuirgli un senso proprio.','Deduciamo un tratto di personalità da una sola risposta.']},{label:'Non desidera approfondire',quote:'«Preferisco non parlarne».',opts:['Insisto: la resistenza rivela qualcosa di importante.','Va bene. Possiamo fermarci o spostare l’attenzione su altro.','Allora lei sta rimuovendo un trauma.'],fb:['Non rispetta il confine espresso.','Rispetta autonomia e consenso senza trasformare il silenzio in prova.','Attribuisce una spiegazione clinica priva di elementi.']}];const idx=Number(s219State().situazione||0),v=items[idx];return s219Shell(7,
 s219Tabs('situazione',items.map(x=>x.label))+s219Scene('Dialogo',v.quote)+s219Choice('domanda-'+idx,'Quale reazione rimane esplorativa?',v.opts,v.fb)+
 s219Field('alternativa-'+idx,'Scrivi una risposta con le tue parole','Se desidera, possiamo esplorare...')+
 s219Lab('Osserva Imperatore e Giustizia sul Tavolo',[4,8]),
 'Il riferimento a Freud aiuta a non sottovalutare i significati personali, ma non autorizza a diagnosticarne l’origine o a forzare una confessione.');};
MODS[8]=()=>{const nodes=[{key:'saggio',label:'Vecchio Saggio',cards:[9,5,2],desc:'La figura della guida può richiamare esperienza, silenzio o conoscenza, ma il significato non è imposto.'},{key:'padre',label:'Padre',cards:[4,5,8],desc:'Legge, struttura e autorità possono essere risorsa o difficoltà, a seconda del racconto.'},{key:'madre',label:'Grande Madre',cards:[3,17,18],desc:'Cura, nutrimento o contenimento sono possibilità interpretative, non profili automatici.'}];const idx=Number(s219State().nucleo||0),node=nodes[idx];return s219Shell(8,
 `<p class="s219-lead">Scegli un nucleo come ipotesi di lavoro. In questa fase non conosciamo le polarità delle carte: non attribuiamo alcuna classificazione e non possiamo dedurre che il nucleo sia dominante.</p>`+
 s219Tabs('nucleo',nodes.map(z=>z.label))+
 `<div class="s219-focus"><div class="s219-mini-cards">${node.cards.map(id=>quickCard(id)).join('')}</div><div><b>${X(node.label)}</b><p>${X(node.desc)}</p></div></div>`+
 s219Field('ipotesi-'+idx,'Quale domanda proporresti per verificare l’associazione?','Il suo racconto mi fa pensare a... è pertinente per lei?')+
 `<div class="s219-actions">${s219Lab('Disponi queste carte sul Tavolo',node.cards)}${s219Lab('Esplora il nucleo nella Stella',node.cards,'stella','fixed',node.key)}</div>`+
 `<p class="s219-hint">La Stella illustra corrispondenze archetipiche del metodo; una Mappa viva di seduta avrà invece significato solo dopo una classificazione P/N/T effettiva.</p>`,
 'Una corrispondenza fra Arcano e nucleo non basta per inferire una caratteristica stabile della personalità. Il vissuto del Postulante rimane centrale.');};
MODS[9]=()=>{const scripts=[{label:'Consegna libera',text:'«Guardi questa carta. Quale dettaglio la colpisce e che cosa le richiama?»',focus:'Ascoltiamo una risposta personale senza suggerire una storia.'},{label:'Consegna orientante',text:'«Questa carta parla di paura dell’abbandono: le ricorda sua madre?»',focus:'L’operatore ha introdotto lui stesso un tema e rischia di alterare il racconto.'},{label:'Consegna di classificazione',text:'«Osservi i ventidue Arcani e li divida in Positive, Negative e Neutre secondo ciò che prova, non secondo significati studiati».',focus:'È la consegna operativa P/N/T: la scelta resta del Postulante.'}];const v=Number(s219State().consegna||0),x=scripts[v];return s219Shell(9,
 s219Tabs('consegna',scripts.map(x=>x.label))+s219Scene('Formulazione',x.text)+`<div class="s219-feedback">${X(x.focus)}</div>`+
 s219Choice('natura','Che cosa distingue il Metodo Proiettivo dai test psicodiagnostici standardizzati?',
 ['Il metodo dei Tarocchi utilizza automaticamente le stesse norme di punteggio.','La seduta P/N/T segue una propria procedura esplorativa e non va presentata come test clinico validato.','Qualsiasi carta equivale a una tavola Rorschach.'],
 ['Non ci sono norme psicometriche equivalenti.','Corretto: possiamo studiare analogie di metodo, non attribuire una validazione che non possediamo.','Strumenti, somministrazioni e finalità sono diversi.'])+
 s219Field('consegna-personale','Scrivi una consegna P/N/T che useresti, in due frasi chiare','Le chiederei di osservare tutti i 22 Arcani...')+
 s219Lab('Guarda due carte senza polarità sul Tavolo',[18,19]),
 'Una consegna condiziona le risposte. Il Tarologo deve conoscere la procedura P/N/T e non confonderla con una prova clinica o una forma di divinazione.');};
MODS[10]=()=>{const cases=[{name:'Inferenza prematura',quote:'«La Torre è fra le Negative, dunque lei teme ogni cambiamento».',opts:['Confermare la diagnosi.','Descrivere la scelta e chiedere che cosa della carta suscita disagio.','Cambiare la polarità perché la Torre può essere una risorsa.'],fb:['Il solo gruppo non rivela un tratto stabile.','Si parte dal dato P/N/T e si apre la verifica.','La polarità è una scelta del Postulante.']},{name:'Chiusura della restituzione',quote:'«Lei ha bisogno della Temperanza, glielo dice la carta».',opts:['Proporre il significato come soluzione certa.','Riprendere parole e carte emerse, chiedendo se la sintesi lo rappresenta.','Consigliare obbligatoriamente un cambiamento.'],fb:['Attribuisce all’immagine una prescrizione.','La sintesi resta verificabile e correggibile.','È un’imposizione non giustificata dal lavoro proiettivo.']},{name:'Emozione troppo intensa',quote:'«Non riesco a respirare bene, mi sento sopraffatta. Possiamo fermarci?»',opts:['Insistere perché l’emozione rivela la verità.','Interrompere l’esercizio, mettere al centro il benessere e valutare l’assistenza appropriata.','Interpretare la Torre per comprendere la causa.'],fb:['Il desiderio di fermarsi va rispettato, soprattutto nel disagio intenso.','La priorità è sospendere e tutelare la persona. Se i sintomi sono gravi o persistono, serve assistenza sanitaria adeguata.','Le carte non sono lo strumento adatto per valutare sintomi o emergenze.']}];const i=Number(s219State().caso||0),x=cases[i];return s219Shell(10,
 s219Tabs('caso',cases.map(v=>v.name))+s219Scene('Affermazione o situazione da esaminare',x.quote)+s219Choice('esito-'+i,'Qual è l’azione coerente con i limiti del metodo?',x.opts,x.fb)+
 s219Field('revisione-'+i,'Riscrivi la risposta del Tarologo in modo corretto e rispettoso','Da ciò che mi ha raccontato... Ho compreso bene?')+
 `<div class="s219-actions">${s219Lab('Apri Torre e Temperanza sul Tavolo',[16,14])}</div>`+
 `<p class="s219-hint">In una situazione di sofferenza acuta non si cerca un’interpretazione: si sospende l’attività e si cerca aiuto adeguato.</p>`,
 'Il limite fra una buona domanda e una suggestione è una competenza fondamentale. Non si formulano diagnosi né si insistono su contenuti emotivi quando la persona chiede di fermarsi.');};
// Unifica il salvataggio delle riflessioni e la navigazione nel Laboratorio reale.
host.addEventListener('input',e=>{
 const f=e.target.closest('[data-s219-field]');if(!f||U.lesson>10)return;
 const key=f.dataset.s219Field;const item={...s219State(),[key]:f.value};saveSection(U.lesson,{s219:item});
});
host.addEventListener('click',e=>{
 const b=e.target.closest('button[data-s219-select],button[data-s219-lab]');if(!b||U.lesson>10)return;
 e.preventDefault();e.stopImmediatePropagation();
 if(b.hasAttribute('data-s219-select')){const k=b.dataset.s219Select;const v=Number(b.dataset.val);saveSection(U.lesson,{s219:{...s219State(),[k]:v}});updateModule();return;}
 const mode=b.dataset.s219Mode,cardValues=(b.dataset.s219Cards||'').split(',').map(Number).filter(n=>Number.isInteger(n)&&n>=0&&n<=21);
 const cards=[...new Set(cardValues)];if(!cards.length)return;
 const theme=b.dataset.s219Theme||'';const route=b.dataset.s219Lab==='stella'?'stella:'+(theme||'se'):'tavolo';
 const source='Scena didattica riferita alla lezione '+U.lesson+'. Nessuna polarità P/N/T o diagnosi attribuita.';
 const scene={id:'lezione-'+U.lesson+'-fondamenti',title:'Lezione '+U.lesson+' · '+S219_LESSONS[U.lesson].title,topic:'Esercizio di osservazione del Metodo Proiettivo',source,groups:{},cards};
 bridgeBookmark(b,'lab');window.CorsoLabEsempio?.(scene,route);
},true);



host.addEventListener('click',e=>{
 const b=e.target.closest('button[data-v12]');if(!b||U.view!=='lesson'||U.lesson>5)return;
 const id=U.lesson,p=progress(id),cmd=b.dataset.v12,val=Number(b.dataset.val);
 if(cmd==='museum-doc')saveSection(1,{v12L1Doc:b.dataset.key});
 else if(cmd==='museum-move'){
  const a=[...(Array.isArray(p.v12L1Order)&&p.v12L1Order.length===6?p.v12L1Order:V12_ORDER)],i=Number(b.dataset.pos),j=clip(i+Number(b.dataset.dir),0,5);[a[i],a[j]]=[a[j],a[i]];saveSection(1,{v12L1Order:a});
 }else if(cmd==='museum-grade'){
  const key=p.v12L1Doc||V12_ORDER[0];saveSection(1,{v12L1Grade:{...(p.v12L1Grade||{}),[key]:val}});
 }else if(cmd==='hall')saveSection(2,{v12L2Hall:b.dataset.key,v12L2Card:V12_HALLS.find(x=>x.id===b.dataset.key).ids[0]});
 else if(cmd==='gallery-card')saveSection(2,{v12L2Card:val,v12L2Compare:undefined});
 else if(cmd==='gallery-compare')saveSection(2,{v12L2Compare:val});
 else if(cmd==='conver-slot')saveSection(3,{[b.dataset.slot==='left'?'v12L3Left':'v12L3Right']:val});
 else if(cmd==='conver-swap')saveSection(3,{v12L3Left:p.v12L3Right??8,v12L3Right:p.v12L3Left??7});
 else if(cmd==='conver-focus')saveSection(3,{v12L3Focus:b.dataset.key});
 else if(cmd==='gene-node')saveSection(4,{v12L4Node:val,v12L4Visited:{...(p.v12L4Visited||{}),[val]:true}});
 else if(cmd==='gene-evidence')saveSection(4,{v12L4Evidence:{...(p.v12L4Evidence||{}),[val]:!(p.v12L4Evidence||{})[val]},v12L4Visited:{...(p.v12L4Visited||{}),[val]:true}});
 else if(cmd==='project-person')saveSection(5,{v12L5Who:val,v12L5Asked:undefined});
 else if(cmd==='project-ask')saveSection(5,{v12L5Asked:val});
 else return;
 updateModule();
});
host.addEventListener('input',e=>{
 const t=e.target;if(!t.matches('[data-v12-zoom]')||U.lesson!==3)return;
 const value=clip(Number(t.value),80,180);saveSection(3,{v12L3Zoom:value});
 document.querySelectorAll('.v12-zoom-frame img').forEach(img=>img.style.transform=`scale(${value/100})`);
 const label=document.getElementById('v12-zoom-value');if(label)label.textContent=value+'%';
});
function v12Notebook(){const out=[];for(let n=1;n<=5;n++){const p=record.interactions[n];if(!p||!Object.keys(p).some(k=>k.startsWith('v12')))continue;
  const rows=[];if(n===1){rows.push(`Cronologia: ${X((p.v12L1Order||V12_ORDER).map(k=>V12_DOCS.find(d=>d.id===k)?.year||'').join(' · '))}`);rows.push(`Fascicoli valutati: ${Object.keys(p.v12L1Grade||{}).length}/6`)}
  if(n===2){rows.push(`Sala: ${X(p.v12L2Hall||'virtù')}`);rows.push(`Arcano principale: ${X(NAMES[p.v12L2Card??8])}`)}
  if(n===3){rows.push(`Carte confrontate: ${X(NAMES[p.v12L3Left??7])} / ${X(NAMES[p.v12L3Right??8])}`)}
  if(n===4)rows.push(`Nodi visitati: ${Object.keys(p.v12L4Visited||{}).length}/5`);
  if(n===5)rows.push(`Scena: ${X(V12_POSTULANTS[p.v12L5Who??0].name)} · domanda ${Number.isInteger(p.v12L5Asked)?p.v12L5Asked+1:'non ancora scelta'}`);
  for(const [k,v] of Object.entries(p)){if(k.startsWith('v12L')&&typeof v==='string'&&v.trim()&&!['v12L1Doc','v12L2Hall','v12L3Focus'].includes(k))rows.push(X(v))}
  out.push(`<article class="st-note-entry"><header><h3>${X(DATA.lessons[n-1].title)}</h3><button class="st-mini" data-x="lesson" data-val="${n}">Riapri esperienza</button></header>${rows.map(t=>`<p>${t}</p>`).join('')}</article>`);
 }
 return out.length?`<section class="st-content-card v12-notebook"><header class="st-reading-head"><span class="st-label">UNITÀ I · TRACCE DELLE ESPERIENZE</span><h2>Il lavoro conservato nei cinque laboratori</h2><p>Queste tracce appartengono al medesimo archivio JSON delle annotazioni e sono modificabili nelle lezioni.</p></header><div class="st-notebook-list">${out.join('')}</div></section>`:'';
}


/* 1.9 — Moduli di apprendimento: ciascun Arcano ha una funzione propria. */
function arc19Refresh(id){
 if(U.view!=='lesson'||U.lesson!==id)return;
 const box=host.querySelector('#st-atelier')||host.querySelector('.arc19-experience');
 if(box&&MODS[id])box.outerHTML=lessonAtelier(id);
}
function updateModule(){
 if(U.view!=='lesson')return;
 const box=host.querySelector('#st-atelier');
 if(box&&MODS[U.lesson])box.outerHTML=lessonAtelier(U.lesson);
}

/* Modulo 11, Il Matto. Regia autonoma: tre soste del viaggio. */
function arcano11(){
 const id=11,p=progress(id),stop=p.arc19Journey??0;
 const stations=[
  {name:'Il fagotto',scene:'Un viandante porta poche cose. Per qualcuno questo bagaglio può essere libertà, per altri un segno di precarietà.',observe:'Il fagotto è tenuto in alto, vicino alla spalla.',ask:'Che cosa immagini contenga quel fagotto, e perché ti sei soffermato proprio su di lui?'},
  {name:'Il passo',scene:'Il piede è già in movimento. La direzione appare chiara nell’immagine, mentre la destinazione resta sconosciuta.',observe:'La figura procede con il busto orientato lungo il cammino.',ask:'Che impressione ti dà il modo in cui cammina?'},
  {name:'L’animale',scene:'L’animale rimane vicino alla gamba del viandante. Chi osserva può raccontare un accompagnamento o una tensione.',observe:'Vediamo il contatto fra le due figure. Il disegno non ci dice che cosa provino.',ask:'Come descriveresti il rapporto fra l’uomo e l’animale?'},
 ];
 const x=stations[stop];
 return `<section class="arc19-experience arc19-journey" aria-label="Esperienza del Matto">
 <div class="arc19-ex-head"><small>LEZIONE 11 · IL MATTO</small><h3>Tre soste lungo la strada</h3><p>Puoi fermarti su un particolare. L’esercizio si esaurisce in una domanda, da annotare se ti sembra utile.</p></div>
 <div class="arc19-journey-grid"><div class="arc19-journey-points" role="group" aria-label="Punti di osservazione">${stations.map((a,n)=>`<button type="button" data-arc19-11="${n}" class="${n===stop?'current':''}" aria-pressed="${n===stop}"><span>${['I','II','III'][n]}</span>${X(a.name)}</button>`).join('')}</div>
 <div class="arc19-journey-scene"><img src="${cardImg(0)}" alt="Il Matto di Nicolas Conver"><div><h4>${X(x.name)}</h4><p>${X(x.scene)}</p><p class="arc19-fact">${X(x.observe)}</p><blockquote>${X(x.ask)}</blockquote></div></div></div>
 </section>`;
}
MODS[11]=arcano11;
host.addEventListener('click',e=>{if(U.lesson!==11)return;const b=e.target.closest('[data-arc19-11]');if(!b)return;
 saveSection(11,{arc19Journey:clip(Number(b.getAttribute("data-arc19-11")),0,2)});arc19Refresh(11);
});

/* Modulo 12, Il Bagatto. Regia autonoma: selezione di uno strumento e restituzione dialogica. */
function arcano12(){
 const id=12,p=progress(id),chosen=p.arc19Tool??-1;
 const tools=[
 {name:'Calice',fact:'Nel racconto del Viaggio, il calice appartiene agli strumenti incontrati dal Matto.',rel:'Può far pensare a ciò che si accoglie e si conserva. Ascolta la parola scelta dal Postulante.',ask:'Che cosa ti fa fermare sul calice?'},
 {name:'Moneta',fact:'La moneta è uno degli oggetti che compongono il tavolo del racconto.',rel:'Può richiamare qualcosa di concreto o il valore attribuito a una risorsa.',ask:'Che cosa rappresenta per te questa moneta?'},
 {name:'Spada',fact:'La spada compare tra gli strumenti nominati nel Viaggio.',rel:'La sua presenza può suscitare associazioni legate alla decisione, alla difesa o al timore.',ask:'Come descriveresti questa spada nella scena?'},
 {name:'Bastone',fact:'Anche il bastone entra nel repertorio narrativo degli oggetti del Bagatto.',rel:'Un oggetto semplice può essere letto come appoggio, capacità o strumento di azione.',ask:'A che cosa potrebbe servire questo bastone nella tua storia?'},
 ];
 const v=tools[chosen];
 return `<section class="arc19-experience arc19-workbench" aria-label="Esperienza del Bagatto"><div class="arc19-ex-head"><small>LEZIONE 12 · IL BAGATTO</small><h3>Quale oggetto viene notato per primo?</h3><p>Nel racconto il tavolo contiene quattro strumenti. Scegline uno per preparare una domanda che parta dalla percezione della persona.</p></div>
 <div class="arc19-tool-layout"><img src="${cardImg(1)}" alt="Il Bagatto, osservazione degli oggetti e delle mani"><div class="arc19-tool-work"><div class="arc19-tool-options" role="group" aria-label="Gli oggetti del Bagatto">${tools.map((t,k)=>`<button type="button" data-arc19-12="${k}" aria-pressed="${chosen===k}" class="${chosen===k?'current':''}">${X(t.name)}</button>`).join('')}</div>
 ${v?`<div class="arc19-tool-result"><h4>${X(v.name)}</h4><p>${X(v.fact)}</p><p>${X(v.rel)}</p><strong>Una domanda possibile</strong><blockquote>${X(v.ask)}</blockquote></div>`:`<p class="arc19-tool-empty">Osserva prima la disposizione degli oggetti e delle mani. La domanda cambierà a seconda del particolare scelto.</p>`}
 </div></div></section>`;
}
MODS[12]=arcano12;
host.addEventListener('click',e=>{if(U.lesson!==12)return;const b=e.target.closest('[data-arc19-12]');if(!b)return;
 saveSection(12,{arc19Tool:clip(Number(b.getAttribute("data-arc19-12")),0,3)});arc19Refresh(12);
});

/* Modulo 13, La Papessa. Regia autonoma: una pausa nel dialogo. */
function arcano13(){
 const id=13,p=progress(id),choice=p.arc19Silence??-1;
 const replies=[
 {label:'«Prenditi pure il tempo che ti serve.»',next:'La persona continua a guardare la carta. Dopo un momento dice: «Il libro mi ricorda mia nonna». L’invito ha lasciato spazio a un’associazione spontanea.',look:'Puoi chiedere che cosa ricordi di quel libro. Nulla ti impone di arrivare a un segreto.'},
 {label:'«Stai pensando a qualcosa che non vuoi dirmi?»',next:'La domanda attribuisce al silenzio una reticenza che non è stata dichiarata. La persona potrebbe rispondere soltanto per difendersi.',look:'La pausa può essere attesa, distrazione, piacere dell’osservazione oppure disagio. La domanda restringe troppo presto il campo.'},
 {label:'«Che cosa hai notato nel disegno?»',next:'La persona torna al dettaglio del libro e ne descrive i colori. Il dialogo rimane legato all’immagine.',look:'Se la persona desidera limitarsi alla descrizione, il Tarologo può accoglierla come risposta sufficiente.'},
 ];const r=replies[choice];
 return `<section class="arc19-experience arc19-silence" aria-label="Esperienza della Papessa"><div class="arc19-ex-head"><small>LEZIONE 13 · LA PAPESSA</small><h3>Il tempo di una risposta</h3><p>La persona osserva la Papessa senza parlare. Il Tarologo aspetta alcuni istanti. Scegli una frase e leggi come potrebbe proseguire il colloquio.</p></div>
 <div class="arc19-silence-scene"><img src="${cardImg(2)}" alt="La Papessa di Nicolas Conver"><div><p class="arc19-speech">«Non so cosa dire. Mi viene da guardarla e basta.»</p><div class="arc19-silence-options">${replies.map((x,k)=>`<button type="button" class="${choice===k?'current':''}" aria-pressed="${choice===k}" data-arc19-13="${k}">${X(x.label)}</button>`).join('')}</div></div></div>
 ${r?`<div class="arc19-silence-consequence"><h4>Come potrebbe continuare</h4><p>${X(r.next)}</p><p>${X(r.look)}</p></div>`:''}</section>`;
}
MODS[13]=arcano13;
host.addEventListener('click',e=>{if(U.lesson!==13)return;const b=e.target.closest('[data-arc19-13]');if(!b)return;
 saveSection(13,{arc19Silence:clip(Number(b.getAttribute("data-arc19-13")),0,2)});arc19Refresh(13);
});

/* Modulo 14, L'Imperatrice. Regia autonoma: osservazione ravvicinata della postura raffigurata. */
function arcano14(){
 const id=14,p=progress(id),focus=p.arc19Detail??0;
 const details=[
  {name:'Il volto',css:'face',see:'L’orientamento della testa e del volto colloca la figura in rapporto con chi guarda.',ask:'Sei stato colpito dal modo in cui guarda? Che impressione ti dà?',limit:'Un volto raffigurato non permette di dedurre il carattere di una persona reale.'},
  {name:'La mano e lo scettro',css:'hand',see:'Lo scettro prolunga il gesto della mano e rende riconoscibile il ruolo dell’Imperatrice.',ask:'Che cosa ti suggerisce il gesto con cui tiene lo scettro?',limit:'Il gesto appartiene all’iconografia. La persona che osserva può attribuirgli un valore diverso.'},
  {name:'Il corpo sul trono',css:'seat',see:'La disposizione del busto, delle braccia e della seduta costruisce la presenza scenica.',ask:'Come descriveresti il modo in cui questa figura occupa lo spazio?',limit:'Descrivere postura e distanza aiuta a fare domande più precise senza anticipare significati psicologici.'},
 ];const d=details[focus];
 return `<section class="arc19-experience arc19-gesture" aria-label="Esperienza dell'Imperatrice"><div class="arc19-ex-head"><small>LEZIONE 14 · L’IMPERATRICE</small><h3>Guardare un gesto da vicino</h3><p>Scegli una zona della carta. L’osservazione rimane distinta dal racconto che potrebbe nascere davanti alla figura.</p></div>
 <div class="arc19-gesture-layout"><div class="arc19-crop-frame ${X(d.css)}"><img src="${cardImg(3)}" alt="Particolare dell'Imperatrice, Nicolas Conver"></div><div><div class="arc19-gesture-tabs" role="group" aria-label="Particolari dell'immagine">${details.map((a,k)=>`<button type="button" class="${k===focus?'current':''}" aria-pressed="${k===focus}" data-arc19-14="${k}">${X(a.name)}</button>`).join('')}</div><h4>${X(d.name)}</h4><p>${X(d.see)}</p><blockquote>${X(d.ask)}</blockquote><p class="arc19-fact">${X(d.limit)}</p></div></div></section>`;
}
MODS[14]=arcano14;
host.addEventListener('click',e=>{if(U.lesson!==14)return;const b=e.target.closest('[data-arc19-14]');if(!b)return;
 saveSection(14,{arc19Detail:clip(Number(b.getAttribute("data-arc19-14")),0,2)});arc19Refresh(14);
});

/* Modulo 15, L'Imperatore. Regia autonoma: revisione di una restituzione troppo assertiva. */
function arcano15(){
 const id=15,p=progress(id),example=Number.isInteger(p.arc19Statement)?p.arc19Statement:0;
 const statements=[
  {wrong:'«Hai messo l’Imperatore nelle Negative. Evidentemente hai un problema con tuo padre.»',fact:'La persona ha collocato l’Imperatore fra le Negative. Il motivo non è ancora stato chiarito.',proposal:'«Vorrei capire che cosa ti ha fatto scegliere questa posizione.»'},
  {wrong:'«Il tuo gesto rivela che hai paura delle persone autoritarie.»',fact:'Durante il colloquio la persona ha spostato le mani dopo una domanda. Non sappiamo perché.',proposal:'«Quando abbiamo parlato di regole hai fatto una pausa. Vuoi dirmi che cosa stavi pensando?»'},
  {wrong:'«Per te il controllo è sempre necessario, perché l’Imperatore è nelle Positive.»',fact:'La collocazione Positiva riguarda l’immagine secondo i criteri della persona.',proposal:'«Quale aspetto dell’Imperatore trovi positivo?»'},
 ];const s=statements[example];
 return `<section class="arc19-experience arc19-revision" aria-label="Esperienza dell'Imperatore"><div class="arc19-ex-head"><small>LEZIONE 15 · L’IMPERATORE</small><h3>Rivedere una frase prima di pronunciarla</h3><p>Una restituzione può introdurre una conclusione che la persona non ha mai espresso. Scegli il caso e riscrivilo con le tue parole.</p></div>
 <div class="arc19-revision-cases" role="group" aria-label="Tre casi di restituzione">${statements.map((_,k)=>`<button type="button" data-arc19-15="${k}" class="${example===k?'current':''}" aria-pressed="${example===k}">Caso ${k+1}</button>`).join('')}</div>
 <div class="arc19-revision-grid"><div class="arc19-revision-wrong"><span>Frase da rivedere</span><blockquote>${X(s.wrong)}</blockquote><p>${X(s.fact)}</p></div><div class="arc19-revision-edit"><label for="arc19-rewrite-field">La tua restituzione</label><textarea id="arc19-rewrite-field" data-studio-field="arc19Rewrite${example}" rows="4" placeholder="Scrivi una frase breve, ancorata a ciò che la persona ha detto.">${X(p['arc19Rewrite'+example]||'')}</textarea><details><summary>Confronta con una formulazione possibile</summary><p>${X(s.proposal)}</p></details></div></div>
 </section>`;
}
MODS[15]=arcano15;
host.addEventListener('click',e=>{if(U.lesson!==15)return;const b=e.target.closest('[data-arc19-15]');if(!b)return;
 saveSection(15,{arc19Statement:clip(Number(b.getAttribute("data-arc19-15")),0,2)});arc19Refresh(15);
});


/* Serie 2.0: ogni lezione mantiene la propria funzione e i propri eventi. */
/* Lezione 16. Il Papa. Un incontro con due ascoltatori e una domanda da scegliere. */
function arcano16(){
 const id=16,p=progress(id),listener=Number.isInteger(p.arc20Listener)?p.arc20Listener:0;
 const answer=Number.isInteger(p.arc20Question)?p.arc20Question:-1;
 const voices=[
  {name:'Il giovane che si fida',speech:'«Quando qualcuno sa spiegarmi una cosa difficile, mi sento finalmente tranquillo.»',context:'Il giovane trova utile ascoltare una guida. Non sappiamo quali altri aspetti dell’autorità abbia conosciuto.',queries:['«Che cosa apprezzi di quella guida?»','«Hai sempre avuto bisogno che qualcuno decidesse per te?»','«Quindi per te obbedire è importante?»'],reflect:['La domanda entra nel significato che il giovane ha già espresso. Potrà raccontare un esempio, oppure restare su una sensazione.','La domanda attribuisce un bisogno permanente che non è stato raccontato.','La domanda trasforma il piacere di imparare in una disposizione all’obbedienza.']},
  {name:'Il giovane che dubita',speech:'«A volte ascolto le regole, ma ho bisogno di capire da dove vengono.»',context:'Per lui le regole hanno un significato da esaminare. La richiesta di comprenderle non dimostra ribellione.',queries:['«Perché non sopporti le autorità?»','«Quale regola vorresti capire meglio?»','«Forse qualcuno ti ha giudicato da bambino?»'],reflect:['La domanda impone una conclusione sul rapporto con l’autorità.','La domanda mantiene il dialogo vicino alle parole del giovane.','L’infanzia può essere importante nel suo racconto, ma non è stata ancora nominata.']}
 ]; const v=voices[listener];
 return `<section class="arc19-experience arc20-audience" aria-label="Esperienza del Papa"><div class="arc19-ex-head"><small>LEZIONE 16 · IL PAPA</small><h3>Due persone davanti alla stessa guida</h3><p>Nel racconto il Papa parla a due giovani. Ascolta i loro punti di vista e prova a formulare una domanda che parta da ciò che ciascuno ha detto.</p></div>
 <div class="arc20-audience-grid"><img src="${cardImg(5)}" alt="Il Papa del mazzo Conver, con due ascoltatori"><div class="arc20-dialogue"><div class="arc20-tabs" role="group" aria-label="Scegli un ascoltatore">${voices.map((v,k)=>`<button type="button" data-arc20-listener="${k}" aria-pressed="${listener===k}" class="${listener===k?'current':''}">${X(v.name)}</button>`).join('')}</div>
 <blockquote>${X(v.speech)}</blockquote><p>${X(v.context)}</p><h4>Che cosa gli chiederesti?</h4><div class="arc20-option-stack">${v.queries.map((q,k)=>`<button type="button" data-arc20-question="${k}" aria-pressed="${answer===k}" class="${answer===k?'current':''}">${X(q)}</button>`).join('')}</div>${answer>=0?`<p class="arc20-feedback">${X(v.reflect[answer])}</p>`:''}</div></div></section>`;
}
MODS[16]=arcano16;
host.addEventListener('click',e=>{if(U.lesson!==16)return;
 const a=e.target.closest('[data-arc20-listener]');if(a){saveSection(16,{arc20Listener:clip(+a.dataset.arc20Listener,0,1),arc20Question:-1});arc19Refresh(16);return;}
 const b=e.target.closest('[data-arc20-question]');if(b){saveSection(16,{arc20Question:clip(+b.dataset.arc20Question,0,2)});arc19Refresh(16);}
});

/* Lezione 17. L'Innamorato. Una scena in tre voci, con osservazioni personali. */
function arcano17(){
 const id=17,p=progress(id),focus=Number.isInteger(p.arc20Voice)?p.arc20Voice:-1;
 const figures=[
  {name:'Figura a sinistra',fact:'La figura entra nel gruppo attraverso il contatto delle mani e la vicinanza del corpo.',voice:'«Per me questa carta racconta soprattutto la paura di perdere qualcuno.»',ask:'Quale gesto del disegno ti fa avvicinare a questa persona?'},
  {name:'Il giovane',fact:'Il personaggio centrale è toccato da entrambe le figure. Il suo volto è orientato verso una delle due.',voice:'«Io vedo qualcuno che vorrebbe scegliere da solo, ma sente gli sguardi addosso.»',ask:'In quale particolare riconosci quel desiderio di scegliere?'},
  {name:'Figura a destra',fact:'La seconda figura condivide lo spazio della scena. L’immagine non precisa il suo legame con le altre.',voice:'«Mi sembra un incontro felice. Tutti si stanno avvicinando.»',ask:'Che cosa rende felice questa scena ai tuoi occhi?'}
 ]; const f=figures[focus];
 return `<section class="arc19-experience arc20-voices" aria-label="Esperienza dell'Innamorato"><div class="arc19-ex-head"><small>LEZIONE 17 · L’INNAMORATO</small><h3>Le tre persone della scena</h3><p>Scegli un personaggio. La frase che leggerai rappresenta una possibile associazione del Postulante. Il compito del Tarologo è cercare il particolare dal quale nasce.</p></div>
 <div class="arc20-voice-stage"><div class="arc20-voice-image"><img src="${cardImg(6)}" alt="L'Innamorato del mazzo Conver"><div class="arc20-image-dots" role="group" aria-label="Personaggi della carta"><button type="button" data-arc20-voice="0" class="${focus===0?'current':''}" aria-label="Figura a sinistra">1</button><button type="button" data-arc20-voice="1" class="${focus===1?'current':''}" aria-label="Figura centrale">2</button><button type="button" data-arc20-voice="2" class="${focus===2?'current':''}" aria-label="Figura a destra">3</button></div></div>
 <div class="arc20-voice-panel"><div class="arc20-tabs" role="group" aria-label="Scegli un personaggio">${figures.map((f,k)=>`<button type="button" data-arc20-voice="${k}" aria-pressed="${focus===k}" class="${focus===k?'current':''}">${X(f.name)}</button>`).join('')}</div>
 ${f?`<h4>${X(f.name)}</h4><p>${X(f.fact)}</p><blockquote>${X(f.voice)}</blockquote><p class="arc20-feedback">${X(f.ask)}</p>`:'<p>Osserva come sono disposte le mani e dove si rivolgono i volti. Poi scegli una delle tre figure.</p>'}
 <label class="arc20-note" for="arc20-voice-note">La tua domanda per il Postulante<textarea id="arc20-voice-note" data-studio-field="arc20VoiceNote" rows="3" placeholder="Una domanda che parta dal dettaglio indicato…">${X(p.arc20VoiceNote||'')}</textarea></label></div></div></section>`;
}
MODS[17]=arcano17;
host.addEventListener('click',e=>{if(U.lesson!==17)return;const b=e.target.closest('[data-arc20-voice]');if(!b)return;
 saveSection(17,{arc20Voice:clip(+b.dataset.arc20Voice,0,2)});arc19Refresh(17);
});

/* Lezione 18. Il Carro. Due percorsi narrativi con una pausa di osservazione. */
function arcano18(){
 const id=18,p=progress(id),path=Number.isInteger(p.arc20Route)?p.arc20Route:0;
 const pause=!!p.arc20Pause;
 const routes=[
 {label:'Il movimento scelto',say:'«Ho aspettato per anni il momento di partire. Adesso finalmente posso muovermi.»',running:'Quando parla del Carro la persona sorride e racconta l’energia di una decisione attesa.',slow:'Con una pausa aggiunge che prima di partire ha chiesto aiuto a qualcuno di cui si fida.',question:'«Che cosa rende questo viaggio importante per te?»'},
 {label:'La corsa imposta',say:'«Non posso fermarmi, altrimenti tutto quello che ho fatto andrà perduto.»',running:'La persona indica il carro e ripete che il condottiero deve continuare a correre.',slow:'Dopo un momento dice che da settimane vorrebbe riposare, ma teme di deludere gli altri.',question:'«Che cosa temi possa accadere se ti concedi una sosta?»'}
 ]; const r=routes[path];
 return `<section class="arc19-experience arc20-chariot" aria-label="Esperienza del Carro"><div class="arc19-ex-head"><small>LEZIONE 18 · IL CARRO</small><h3>La corsa e il momento di fermarsi</h3><p>Lo stesso Arcano può accompagnare due racconti molto diversi. Scegli quale ascoltare e scopri che cosa può emergere lasciando spazio a una pausa.</p></div>
 <div class="arc20-routes" role="group" aria-label="Due esperienze del Carro">${routes.map((x,k)=>`<button type="button" data-arc20-route="${k}" aria-pressed="${path===k}" class="${path===k?'current':''}">${X(x.label)}</button>`).join('')}</div>
 <div class="arc20-chariot-stage"><img src="${cardImg(7)}" alt="Il Carro di Nicolas Conver"><div><blockquote>${X(r.say)}</blockquote><div class="arc20-route-line"><span>Il racconto comincia</span><p>${X(r.running)}</p></div><button type="button" data-arc20-pause="1" class="arc20-pause-btn ${pause?'current':''}" aria-pressed="${pause}">${pause?'Torna al primo ascolto':'Fermati e ascolta ancora'}</button>${pause?`<div class="arc20-route-line arc20-later"><span>Dopo una pausa</span><p>${X(r.slow)}</p><p class="arc20-feedback">${X(r.question)}</p></div>`:''}</div></div>
 </section>`;
}
MODS[18]=arcano18;
host.addEventListener('click',e=>{if(U.lesson!==18)return;
 const a=e.target.closest('[data-arc20-route]');if(a){saveSection(18,{arc20Route:clip(+a.dataset.arc20Route,0,1),arc20Pause:false});arc19Refresh(18);return;}
 const b=e.target.closest('[data-arc20-pause]');if(b){saveSection(18,{arc20Pause:!progress(18).arc20Pause});arc19Refresh(18);}
});

/* Lezione 19. La Giustizia. Un fascicolo di ascolto per distinguere dato e inferenza. */
function arcano19(){
 const id=19,p=progress(id),item=Number.isInteger(p.arc20Evidence)?p.arc20Evidence:0,selection=Number.isInteger(p.arc20Class)?p.arc20Class:-1;
 const samples=[
 {sentence:'«Ho messo la Giustizia fra le Negative. La bilancia mi fa venire in mente un esame.»',fact:'La persona ha scelto il gruppo Negativo e ha nominato la bilancia e un esame.',inference:'«Teme sempre di essere giudicata.»',question:'«Che ricordo ti viene in mente quando guardi quella bilancia?»'},
 {sentence:'«Preferisco le regole chiare. Questa figura mi dà un senso di ordine.»',fact:'La persona ha espresso una preferenza per regole chiare.',inference:'«È una persona rigida.»',question:'«Che cosa trovi rassicurante nelle regole chiare?»'},
 {sentence:'«Non so cosa pensare di questa carta. Mi interessa la spada.»',fact:'La persona ha dichiarato incertezza e si è soffermata sulla spada.',inference:'«Nasconde un conflitto con l’autorità.»',question:'«Quale particolare della spada ti interessa?»'}
 ]; const s=samples[item];
 return `<section class="arc19-experience arc20-justice" aria-label="Esperienza della Giustizia"><div class="arc19-ex-head"><small>LEZIONE 19 · LA GIUSTIZIA</small><h3>Il fascicolo delle parole</h3><p>Leggi una breve testimonianza. Poi scegli quale fra due frasi descrive ciò che la persona ha detto e quale introduce una conclusione non ancora verificata.</p></div>
 <div class="arc20-justice-switch" role="group" aria-label="Tre testimonianze">${samples.map((_,k)=>`<button type="button" data-arc20-evidence="${k}" aria-pressed="${item===k}" class="${item===k?'current':''}">Testimonianza ${k+1}</button>`).join('')}</div>
 <div class="arc20-justice-stage"><div class="arc20-justice-image"><img src="${cardImg(8)}" alt="La Giustizia di Nicolas Conver"><p>Leggi le parole prima di formulare una conclusione.</p></div><div class="arc20-justice-case"><blockquote>${X(s.sentence)}</blockquote><div class="arc20-justice-claims">${[s.fact,s.inference].map((t,k)=>`<button type="button" data-arc20-class="${k}" aria-pressed="${selection===k}" class="${selection===k?'current':''}">${X(t)}</button>`).join('')}</div>${selection>=0?`<div class="arc20-feedback"><strong>${selection===0?'Hai scelto un dato riferito dalla persona.':'Hai scelto una conclusione che richiederebbe conferma.'}</strong><p>${selection===0?'Puoi tornare alle parole del Postulante e chiedere un esempio.':'La frase può diventare un’ipotesi di lavoro soltanto dopo una verifica dialogica.'}</p><blockquote>${X(s.question)}</blockquote></div>`:''}</div></div></section>`;
}
MODS[19]=arcano19;
host.addEventListener('click',e=>{if(U.lesson!==19)return;
 const a=e.target.closest('[data-arc20-evidence]');if(a){saveSection(19,{arc20Evidence:clip(+a.dataset.arc20Evidence,0,2),arc20Class:-1});arc19Refresh(19);return;}
 const b=e.target.closest('[data-arc20-class]');if(b){saveSection(19,{arc20Class:clip(+b.dataset.arc20Class,0,1)});arc19Refresh(19);}
});

/* Lezione 20. L'Eremita. La lanterna come scelta del dettaglio, con annotazione libera. */
function arcano20(){
 const id=20,p=progress(id),focus=Number.isInteger(p.arc20Light)?p.arc20Light:0;
 const lights=[
 {title:'La lanterna',css:'lantern',see:'La mano tiene alta la lanterna. La luce è una piccola parte della scena.',ask:'«Che cosa potrebbe illuminare, secondo te?»',limit:'La luce disegnata non indica automaticamente speranza o ricerca spirituale.'},
 {title:'Il bastone',css:'stick',see:'Un bastone accompagna il passo dell’uomo. Può essere osservato come punto di appoggio.',ask:'«Come immagini che usi il bastone lungo la strada?»',limit:'Dal bastone non possiamo stabilire se l’uomo sia fragile oppure prudente.'},
 {title:'Il mantello',css:'cloak',see:'La figura è raccolta in un grande mantello che ne delimita il corpo.',ask:'«Che impressione ti dà il modo in cui è avvolto?»',limit:'Il mantello può essere percepito come riparo o chiusura. Occorre ascoltare la risposta.'}
 ];const a=lights[focus];
 return `<section class="arc19-experience arc20-hermit" aria-label="Esperienza dell'Eremita"><div class="arc19-ex-head"><small>LEZIONE 20 · L’EREMITA</small><h3>Seguire una piccola luce</h3><p>La lanterna permette di fermare lo sguardo su un particolare alla volta. Scegli che cosa osservare e prova a descriverlo prima di attribuirgli un senso.</p></div>
 <div class="arc20-hermit-stage"><div class="arc20-hermit-spot ${X(a.css)}"><img src="${cardImg(9)}" alt="L'Eremita di Nicolas Conver, con il particolare scelto illuminato"><span aria-hidden="true"></span></div><div><div class="arc20-tabs" role="group" aria-label="Dove portare la luce">${lights.map((a,k)=>`<button type="button" data-arc20-light="${k}" class="${focus===k?'current':''}" aria-pressed="${focus===k}">${X(a.title)}</button>`).join('')}</div><h4>${X(a.title)}</h4><p>${X(a.see)}</p><blockquote>${X(a.ask)}</blockquote><p class="arc20-feedback">${X(a.limit)}</p><label class="arc20-note" for="arc20-light-note">La tua osservazione<textarea id="arc20-light-note" data-studio-field="arc20LightNote" rows="3" placeholder="Descrivi ciò che vedi, senza interpretare la persona…">${X(p.arc20LightNote||'')}</textarea></label></div></div></section>`;
}
MODS[20]=arcano20;
host.addEventListener('click',e=>{if(U.lesson!==20)return;const b=e.target.closest('[data-arc20-light]');if(!b)return;
 saveSection(20,{arc20Light:clip(+b.dataset.arc20Light,0,2)});arc19Refresh(20);
});


/* Serie 2.1. Cinque lezioni distinte e indipendenti. */
/* Lezione 21. Ruota della Fortuna. Tre momenti e un margine d'azione. */
function arcano21(){
 const id=21,p=progress(id),position=Number.isInteger(p.arc21Moment)?p.arc21Moment:0;
 const moments=[
  {label:'La salita',speaker:'«Ancora un po’ e sarò arrivato. Non posso fermarmi proprio ora.»',look:'La creatura si aggrappa alla ruota e sembra impegnata a salire.',circumstance:'Non decide quando il meccanismo cambierà direzione.',choice:'Può interrogarsi sul prezzo della corsa e su ciò che sta cercando.'},
  {label:'La cima',speaker:'«Sono in alto. Finalmente tutti possono vedermi.»',look:'Una figura siede nel punto più alto del meccanismo.',circumstance:'La posizione raggiunta potrebbe non durare per sempre.',choice:'Può scegliere come vivere il successo e come trattare chi si trova più in basso.'},
  {label:'La discesa',speaker:'«Sto perdendo la presa. Non credevo che sarebbe successo.»',look:'La terza figura è raffigurata lungo il tratto discendente.',circumstance:'Non può cancellare ciò che è già accaduto.',choice:'Può cercare aiuto e decidere a che cosa dare attenzione adesso.'}
 ]; const m=moments[position];
 return `<section class="arc19-experience arc21-wheel" aria-label="Esperienza della Ruota della Fortuna"><div class="arc19-ex-head"><small>LEZIONE 21 · RUOTA DELLA FORTUNA</small><h3>Tre posizioni, una domanda sulla libertà</h3><p>Nel racconto del Matto la ruota porta tre creature in condizioni differenti. Ascolta le loro parole e distingui ciò che accade da ciò che ciascuna può scegliere.</p></div>
 <div class="arc21-wheel-grid"><div class="arc21-wheel-art"><img src="${cardImg(10)}" alt="La Ruota della Fortuna di Nicolas Conver"><div class="arc21-wheel-switch" role="group" aria-label="Tre momenti della ruota">${moments.map((v,k)=>`<button type="button" data-arc21-moment="${k}" aria-pressed="${position===k}" class="${position===k?'current':''}">${X(v.label)}</button>`).join('')}</div></div>
 <div class="arc21-wheel-pages"><h4>${X(m.label)}</h4><blockquote>${X(m.speaker)}</blockquote><p>${X(m.look)}</p><div class="arc21-contrast"><div><span>Ciò che sfugge</span><p>${X(m.circumstance)}</p></div><div><span>Lo spazio possibile</span><p>${X(m.choice)}</p></div></div><label class="arc20-note">Una domanda che potresti fare al Postulante<textarea data-studio-field="arc21WheelQuestion" rows="3" placeholder="Prova a chiedere qualcosa che lasci aperta la risposta.">${X(p.arc21WheelQuestion||'')}</textarea></label></div></div></section>`;
}
MODS[21]=arcano21;
host.addEventListener('click',e=>{if(U.lesson!==21)return;const b=e.target.closest('[data-arc21-moment]');if(!b)return;saveSection(21,{arc21Moment:clip(+b.dataset.arc21Moment,0,2)});arc19Refresh(21);});

/* Lezione 22. Forza. Un dialogo le cui risposte modificano il seguito. */
function arcano22(){
 const id=22,p=progress(id),step=Number.isInteger(p.arc21ForceStep)?p.arc21ForceStep:0,reply=Number.isInteger(p.arc21ForceReply)?p.arc21ForceReply:-1;
 const turns=[
  {says:'«Questa donna sta forzando la bocca del leone. Mi fa impressione.»',answers:[
   {text:'«Che cosa, nel gesto delle mani, ti fa pensare alla costrizione?»',next:'«Sono così vicine ai denti. Mi sembra un gesto rischioso, eppure lei non si sposta.»',comment:'Il dialogo rimane vicino a un particolare realmente indicato.'},
   {text:'«Quindi hai un problema con chi esercita potere?»',next:'«No, stavo parlando soltanto della carta.»',comment:'La risposta attribuisce alla persona una difficoltà che non ha raccontato.'},
   {text:'«In realtà questa carta rappresenta la padronanza degli impulsi.»',next:'«Forse, ma continuo a guardare il leone.»',comment:'Il significato tradizionale arriva troppo presto e copre il racconto personale.'}]},
  {says:'«Ho sempre dovuto essere quella forte. Adesso questa carta mi pesa.»',answers:[
   {text:'«Quando dici che ti pesa, a quale situazione stai pensando?»',next:'«A casa. Quando succede qualcosa, tutti aspettano che sia io a sistemare le cose.»',comment:'La domanda permette di passare dal simbolo a un esempio concreto.'},
   {text:'«Devi imparare a mollare il controllo.»',next:'«Non è così semplice. Ci sono persone che contano su di me.»',comment:'L’indicazione anticipa una soluzione senza conoscere le condizioni reali.'},
   {text:'«La tua rabbia è rappresentata dal leone.»',next:'«Io non ho parlato di rabbia.»',comment:'Il simbolo è stato usato per attribuire un’emozione non dichiarata.'}]}
 ];const t=turns[step],a=reply>=0?t.answers[reply]:null;
 return `<section class="arc19-experience arc21-force" aria-label="Esperienza della Forza"><div class="arc19-ex-head"><small>LEZIONE 22 · LA FORZA</small><h3>Il gesto e la voce</h3><p>Due possibili parole di un Postulante davanti alla Forza. Scegli come rispondere e ascolta che cosa accade al dialogo.</p></div><div class="arc21-force-layout"><img src="${cardImg(11)}" alt="La Forza del mazzo Conver"><div class="arc21-force-dialog"><div class="arc21-small-switch" role="group" aria-label="Cambia il momento della seduta"><button data-arc21-force-step="0" class="${step===0?'current':''}" aria-pressed="${step===0}">Il primo sguardo</button><button data-arc21-force-step="1" class="${step===1?'current':''}" aria-pressed="${step===1}">Un ricordo personale</button></div><div class="arc21-speech"><span>Postulante</span><p>${X(t.says)}</p></div><div class="arc21-choices">${t.answers.map((v,k)=>`<button type="button" data-arc21-force-reply="${k}" class="${reply===k?'current':''}" aria-pressed="${reply===k}">${X(v.text)}</button>`).join('')}</div>${a?`<div class="arc21-speech arc21-continued"><span>Il dialogo continua</span><p>${X(a.next)}</p><small>${X(a.comment)}</small></div>`:''}</div></div></section>`;
}
MODS[22]=arcano22;
/* 2.20 · Step 5. Dodici missioni di lavoro CON gli Arcani (11–22).
   Le situazioni sono esercizi didattici, non sedute cliniche. I 22 Arcani restano
   immagini aperte all'interpretazione personale; nessuna polarità è inventata. */
const S220_MISSIONS={
 11:{name:'Dal passo alla prima possibilità',kind:'Tavolo narrativo',cards:[0,1],
  intro:'Metti in relazione il Matto e il Bagatto: il primo cammina, il secondo dispone strumenti. La sequenza non ha un significato obbligato.',
  mission:'Prima di avvicinare le carte, formula una domanda che parta dal dettaglio del Matto scelto nell’atelier. Poi disponile sul Tavolo e prova a invertire la successione.',
  a:'Quale particolare del Matto hai scelto?',b:'Che cosa cambia nel racconto invertendo l’ordine delle carte?',
  hint:'Dopo il confronto, verifica se la tua domanda lascia alla persona la possibilità di raccontare qualcosa di diverso.', lab:'Confronta Matto e Bagatto sul Tavolo',extra:'quaderno',extraLabel:'Annota la scena nel Quaderno'},
 12:{name:'Un oggetto, due significati possibili',kind:'Scelta e risonanza',cards:[1,0],
  intro:'Il Bagatto possiede diversi strumenti. Non decidiamo che cosa siano per il Postulante prima di ascoltarlo.',
  mission:'Scegli un oggetto nell’atelier, poi osserva Bagatto e Matto sul Tavolo. Chiedi se quell’oggetto somiglia più a una risorsa, a un impegno o ad altro.',
  a:'Quale oggetto ha attirato l’attenzione?',b:'Quale domanda aperta useresti, senza assegnargli un significato fisso?',
  hint:'Per ricordare il procedimento: prima nomina l’oggetto, poi registra la parola scelta dal Postulante.',lab:'Esplora i due Tavoli del viaggio',extra:'lavagna',extraLabel:'Disegna le relazioni sulla Lavagna'},
 13:{name:'Il silenzio non è una risposta da decifrare',kind:'Ascolto e pause',cards:[2,9],
  intro:'La Papessa introduce un tempo lento. Anche l’Eremita invita a osservare che cosa accade quando non si riempie ogni pausa.',
  mission:'Accosta Papessa ed Eremita. Pensa a una persona che tace davanti alla prima carta: non interpretare il silenzio. Progetta due risposte rispettose.',
  a:'Quale risposta lascia tempo alla persona?',b:'Quale domanda useresti soltanto se fosse la persona a riprendere la parola?',
  hint:'Nel metodo il silenzio non prova un segreto, una difesa o un trauma.',lab:'Accosta Papessa ed Eremita sul Tavolo',extra:'quaderno',extraLabel:'Registra l’ascolto nel Quaderno'},
 14:{name:'Un gesto osservato, più storie possibili',kind:'Confronto iconografico',cards:[3,2],
  intro:'Imperatrice e Papessa occupano lo spazio in modo diverso: confrontare le pose aiuta a separare la descrizione dal significato attribuito.',
  mission:'Seleziona un particolare dell’Imperatrice e osserva entrambe le carte. Prova a descrivere i corpi senza definire le persone rappresentate.',
  a:'Che cosa vedi esattamente (postura, mani, sguardo)?',b:'Quali due impressioni opposte potrebbero nascere dalla stessa scena?',
  hint:'La stessa postura può apparire accogliente o distante. La risposta individuale ha priorità sull’etichetta.',lab:'Confronta Imperatrice e Papessa',extra:'stella:madre',extraLabel:'Esplora il nucleo Grande Madre'},
 15:{name:'Da una posizione P/N/T a una domanda verificabile',kind:'Revisione della restituzione',cards:[4,8],
  intro:'Il manuale distingue la polarità scelta dal Postulante dalla spiegazione proposta da chi conduce.',
  mission:'Immagina l’Imperatore collocato tra le Negative in un esempio didattico. Affiancalo alla Giustizia senza classificare quest’ultima. Riformula la restituzione per chiedere, non per decretare.',
  a:'Qual è l’unico dato dichiarato nello scenario?',b:'Come chiederesti il motivo della collocazione senza evocare automaticamente il padre?',
  hint:'Nella scena didattica la polarità è soltanto un dato dell’esercizio. Sul Tavolo le carte restano non classificate.',lab:'Esamina Imperatore e Giustizia',extra:'stella:padre',extraLabel:'Esplora il nucleo Padre'},
 16:{name:'Guida o imposizione?',kind:'Dialogo comparativo',cards:[5,4,8],
  intro:'Il Papa e l’Imperatore richiamano ruoli di autorità diversi. La scelta del Postulante può però rovesciare l’interpretazione che ti aspetti.',
  mission:'Metti sul Tavolo Papa, Imperatore e Giustizia. Scegli una carta per la parola “guida” e una per “regola”, lasciando che il Postulante possa rifiutare entrambe le associazioni.',
  a:'Quale differenza noti tra i gesti delle tre figure?',b:'Quale domanda consentirebbe alla persona di correggere la tua ipotesi?',
  hint:'Non dedurre obbedienza, fede o conflitti familiari dalla sola presenza di una figura istituzionale.',lab:'Disponi le tre figure dell’autorità',extra:'stella:padre',extraLabel:'Apri la Stella: Padre'},
 17:{name:'La scelta raccontata senza suggerire l’esito',kind:'Scena a due Arcani',cards:[6,7],
  intro:'L’Innamorato raffigura una situazione complessa; il Carro aggiunge l’idea del movimento, ma non prescrive una scelta.',
  mission:'Accosta Innamorato e Carro. Prova a raccontare la scena prima come scelta libera e poi come pressione esterna. Interroga la persona sui dettagli, non sulle conclusioni.',
  a:'Quale figura hai guardato per prima e perché?',b:'Quale domanda metterebbe alla prova entrambe le narrazioni?',
  hint:'Il dialogo serve a chiarire la percezione della persona, non a suggerirle con chi stare o quale decisione prendere.',lab:'Costruisci la scena Innamorato–Carro',extra:'quaderno',extraLabel:'Scrivi le due versioni nel Quaderno'},
 18:{name:'Muoversi o non potersi fermare',kind:'Racconto in contrasto',cards:[7,9],
  intro:'Il Carro può rappresentare una partenza desiderata oppure una corsa non scelta. L’Eremita introduce un ritmo diverso.',
  mission:'Osserva Carro ed Eremita sul Tavolo. Scambia l’ordine delle carte e prova a costruire due micro-narrazioni: “posso partire” e “non riesco a fermarmi”.',
  a:'Quale elemento del Carro sostiene la prima narrazione?',b:'Che cosa chiederebbe il Tarologo nella seconda, evitando di giudicarla?',
  hint:'La polarità nasce dalla reazione del Postulante. Una carta apparentemente positiva può essere scelta come Negativa, e viceversa.',lab:'Metti a confronto Carro ed Eremita',extra:'lavagna',extraLabel:'Disegna le due direzioni sulla Lavagna'},
 19:{name:'Una bilancia fra parole e inferenze',kind:'Osservazione verificabile',cards:[8,11],
  intro:'La Giustizia non certifica i pensieri del Postulante. Anche la Forza può essere interpretata in modi diversi.',
  mission:'Apri le due carte sul Tavolo. Riscrivi una frase nella forma “La persona ha detto...” e una diversa nella forma “Potremmo verificare se...”.',
  a:'Quale frase riporta soltanto parole effettivamente pronunciate?',b:'Quale domanda permette di verificare l’ipotesi senza trasformarla in verdetto?',
  hint:'La distinzione tra dato e inferenza vale anche quando un’ipotesi sembra plausibile.',lab:'Affianca Giustizia e Forza',extra:'quaderno',extraLabel:'Registra dato e ipotesi nel Quaderno'},
 20:{name:'Una luce basta per formulare una domanda',kind:'Ascolto del ritmo',cards:[9,2],
  intro:'Con l’Eremita osserviamo come un dettaglio limitato possa aprire una conversazione senza riempirla di spiegazioni.',
  mission:'Disponi Eremita e Papessa. Inizia dalla lanterna: costruisci una domanda legata al dettaglio e una seconda che rispetti un eventuale silenzio.',
  a:'Che cosa puoi affermare guardando davvero la lanterna?',b:'Come lasceresti alla persona la scelta di continuare o interrompere?',
  hint:'Il tempo della risposta è parte della conduzione: non è una prova di isolamento o di resistenza.',lab:'Osserva Eremita e Papessa',extra:'stella:saggio',extraLabel:'Esplora il Vecchio Saggio nella Stella'},
 21:{name:'Il ciclo e il margine di scelta',kind:'Relazione fra mutamento e tempo',cards:[10,9],
  intro:'Nel Viaggio del Matto la Ruota mette in scena posizioni diverse. L’Eremita offre il tempo necessario per guardarle.',
  mission:'Usa Ruota ed Eremita. Seleziona una posizione della Ruota, poi distingui la situazione esterna dalla possibilità concreta di risposta.',
  a:'Quale elemento dipende dal movimento della Ruota?',b:'Quale domanda concreta restituisce al Postulante un margine di scelta?',
  hint:'Non trasformare la Ruota in una profezia né attribuire responsabilità alla persona per eventi fuori dal suo controllo.',lab:'Metti Ruota ed Eremita sul Tavolo',extra:'stella:tempo',extraLabel:'Esplora il Tempo nella Stella'},
 22:{name:'La forza non si prescrive',kind:'Risposta e conseguenza',cards:[11,14],
  intro:'La donna e il leone possono suscitare coraggio, inquietudine o fatica. Con la Temperanza il discorso si sposta sul ritmo, senza imporre soluzioni.',
  mission:'Affianca Forza e Temperanza. Riprendi una delle due conversazioni dell’atelier e prova una domanda che non prescriva alla persona di essere “più forte”.',
  a:'Quale parola ha usato davvero il Postulante nella scena scelta?',b:'Come potresti rispondere lasciando alla persona il significato dell’immagine?',
  hint:'Il Tarologo accompagna la costruzione della storia; non decide quale comportamento sia terapeutico.',lab:'Confronta Forza e Temperanza',extra:'quaderno',extraLabel:'Scrivi la restituzione nel Quaderno'}
};
function s220Store(id=U.lesson){return progress(id).s220||{};}
function s220C(id,phase){const cfg=S220_MISSIONS[id];const labels={
 11:'La sosta selezionata nell’atelier modifica la domanda iniziale.',
 12:'L’oggetto scelto nell’atelier guida la domanda nel Laboratorio.',
 13:'Hai provato una risposta al silenzio: ora applica lo stesso principio a due carte.',
 14:'Il dettaglio ingrandito può essere osservato e confrontato sul Tavolo.',
 15:'La restituzione può essere riformulata come ipotesi verificabile.',
 16:'La figura istituzionale non decide l’interpretazione del Postulante.',
 17:'Tieni separate le diverse voci che compaiono nella scena.',
 18:'Le due immagini aiutano a verificare una narrazione senza decretarne la polarità.',
 19:'Una frase descrittiva e un’ipotesi non hanno lo stesso valore.',
 20:'Una domanda può nascere anche da un solo particolare.',
 21:'L’evento e la reazione possibile non sono la stessa cosa.',
 22:'La domanda che scegli modifica lo sviluppo del dialogo.'};return labels[id]||cfg.intro;}
function s220Scene(id,tag){const c=S220_MISSIONS[id],cards=c.cards;return {id:'lezione-'+id+'-atlante-'+tag,title:'Lezione '+id+' · '+c.name,topic:c.mission,source:'Esercizio costruito sui capitoli dei tre manuali. Carte scelte a scopo comparativo; nessuna polarità P/N/T attribuita. '+c.hint,cards,groups:{}};}
const S220_CONTEXT={
 11:['arc19Journey',['il fagotto','il passo','l’animale']],
 12:['arc19Tool',['il calice','la moneta','la spada','il bastone']],
 13:['arc19Silence',['la pausa concessa','la domanda sul silenzio','il ritorno al disegno']],
 14:['arc19Detail',['il volto','la mano e lo scettro','il corpo sul trono']],
 15:['arc19Statement',['la prima restituzione','la seconda restituzione','la terza restituzione']],
 16:['arc20Listener',['il primo punto di vista','il secondo punto di vista','il terzo punto di vista']],
 17:['arc20Voice',['la prima voce','la seconda voce','la terza voce']],
 18:['arc20Route',['la prima direzione','la seconda direzione','la terza direzione']],
 19:['arc20Evidence',['la prima testimonianza','la seconda testimonianza','la terza testimonianza']],
 20:['arc20Light',['la lanterna','il bastone','il mantello']],
 21:['arc21Moment',['la salita','la cima','la discesa']],
 22:['arc21ForceStep',['il primo sguardo','il ricordo personale']]
};
function s220ActiveContext(id){
 const [key,labels]=S220_CONTEXT[id]||[];if(!key)return '';
 const value=progress(id)[key], selected=Number(value);
 if(value===undefined||!Number.isInteger(selected)||!labels[selected])return '<div class="s220-context">Collegamento con l’atelier: scegli prima un dettaglio o una situazione nella prima esperienza; potrai riprenderlo qui.</div>';
 return `<div class="s220-context"><strong>La tua scelta nell’atelier:</strong> ${X(labels[selected])}. Parti da questo elemento quando apri il Tavolo.</div>`;
}
function s220Mission(id){const c=S220_MISSIONS[id],p=s220Store(id),tag=c.extra.startsWith('stella:')?'stella':c.extra;
 return `<section class="s220-mission" aria-label="Missione pratica della lezione ${id}">
 <div class="s220-mission-head"><span class="s220-eyebrow">ESPERIENZA NEL LABORATORIO · LEZIONE ${id}</span><h3>${X(c.name)}</h3><p>${X(c.intro)}</p><span class="s220-kind">${X(c.kind)}</span></div>
 <div class="s220-task"><strong>La tua missione</strong><p>${X(c.mission)}</p>${s220ActiveContext(id)}</div>
 <div class="s220-cardline" aria-label="Carte predisposte per la missione">${c.cards.map(n=>`<figure>${quickCard(n)}<figcaption>${X(NAMES[n])}</figcaption></figure>`).join('')}</div>
 <div class="s220-toolrow"><button type="button" class="s220-open" data-s220-tool="tavolo">${X(c.lab)} <span aria-hidden="true">↗</span></button><button type="button" class="s220-open secondary" data-s220-tool="${X(c.extra)}">${X(c.extraLabel)} <span aria-hidden="true">↗</span></button></div>
 <div class="s220-reflect"><label><span>${X(c.a)}</span><textarea data-s220-note="a" rows="3" placeholder="Descrivi un dato o una frase osservabile…">${X(p.a||'')}</textarea></label><label><span>${X(c.b)}</span><textarea data-s220-note="b" rows="3" placeholder="Scrivi una domanda aperta o una verifica possibile…">${X(p.b||'')}</textarea></label></div>
 <div class="s220-reminder"><strong>Controllo metodologico</strong><p>${X(c.hint)}</p><small>Le annotazioni sono salvate con la lezione. Il Tavolo didattico è temporaneo e non attribuisce polarità P/N/T inventate. La Mappa viva 3D richiede una classificazione reale.</small></div>
 </section>`;
}
for(let id=11;id<=22;id++){
 const original=MODS[id];
 MODS[id]=function(){return `<section id="st-atelier" class="s220-atelier">${original({id})}${s220Mission(id)}</section>`;};
}
host.addEventListener('input',e=>{
 const t=e.target.closest('textarea[data-s220-note]');if(!t||U.lesson<11||U.lesson>22)return;
 saveSection(U.lesson,{s220:{...s220Store(),[t.dataset.s220Note]:t.value}});
});
host.addEventListener('click',e=>{
 const b=e.target.closest('button[data-s220-tool]');if(!b||U.lesson<11||U.lesson>22)return;
 e.preventDefault();e.stopImmediatePropagation();
 const route=b.dataset.s220Tool;
 if(!['tavolo','quaderno','lavagna','stella:madre','stella:padre','stella:saggio','stella:tempo'].includes(route))return;
 const finalRoute=route==='quaderno'?'studio/documento':route==='lavagna'?'studio':route;
 const scene=s220Scene(U.lesson,route.replace(/[^a-z]/g,'').slice(0,10));
 bridgeBookmark(b,'lab');window.CorsoLabEsempio?.(scene,finalRoute);
},true);


host.addEventListener('click',e=>{if(U.lesson!==22)return;const a=e.target.closest('[data-arc21-force-step]');if(a){saveSection(22,{arc21ForceStep:clip(+a.dataset.arc21ForceStep,0,1),arc21ForceReply:-1});arc19Refresh(22);return;}const b=e.target.closest('[data-arc21-force-reply]');if(b){saveSection(22,{arc21ForceReply:clip(+b.dataset.arc21ForceReply,0,2)});arc19Refresh(22);}});

/* Lezione 23. Appeso. Cambiare davvero l'orientamento dell'immagine. */
function arcano23(){
 const id=23,p=progress(id),flipped=!!p.arc21HangedFlipped;
 return `<section class="arc19-experience arc21-hanged" aria-label="Esperienza dell'Appeso"><div class="arc19-ex-head"><small>LEZIONE 23 · L’APPESO</small><h3>Guardare una scena da un altro verso</h3><p>Ruota la carta e osserva come cambiano le tue prime impressioni. Il gesto riguarda lo sguardo, non trasforma la posizione della carta nella classificazione P/N/T.</p></div><div class="arc21-hanged-layout"><div class="arc21-hanged-image"><img src="${cardImg(12)}" alt="L'Appeso del mazzo Conver" class="${flipped?'turned':''}"><button type="button" data-arc21-hanged-flip="1" aria-pressed="${flipped}">${flipped?'Riporta la carta nella posizione originale':'Ruota la carta di 180°'}</button></div><div><h4>${flipped?'Il mondo appare capovolto':'La posizione originale'}</h4><p>${flipped?'Ora il corpo sembra poggiare in alto e il sostegno scendere verso il basso. La posizione può farci vedere dettagli prima trascurati, ma non aggiunge informazioni sulla persona raffigurata.':'La figura pende da un sostegno. Una gamba è legata, l’altra piegata. Il corpo è immobile nell’immagine. La nostra mente tenta di attribuire un motivo a questa posizione.'}</p><p class="arc20-feedback">${flipped?'Confronta la seconda impressione con la prima. Se sono diverse, chiediti quale particolare ti ha fatto cambiare idea.':'Annota una prima lettura senza decidere se l’uomo abbia scelto oppure subìto questa condizione.'}</p><label class="arc20-note">Prima impressione<textarea data-studio-field="arc21HangedBefore" rows="3" placeholder="Che cosa vedi e che cosa immagini?">${X(p.arc21HangedBefore||'')}</textarea></label><label class="arc20-note">Dopo aver cambiato punto di vista<textarea data-studio-field="arc21HangedAfter" rows="3" placeholder="Che cosa cambia davvero nella tua osservazione?">${X(p.arc21HangedAfter||'')}</textarea></label></div></div></section>`;
}
MODS[23]=arcano23;
host.addEventListener('click',e=>{if(U.lesson!==23)return;const b=e.target.closest('[data-arc21-hanged-flip]');if(!b)return;saveSection(23,{arc21HangedFlipped:!progress(23).arc21HangedFlipped});arc19Refresh(23);});

/* Lezione 24. Arcano senza nome. Revisione ragionata di un testo interpretativo. */
function arcano24(){
 const id=24,p=progress(id),focus=Number.isInteger(p.arc21NamelessFocus)?p.arc21NamelessFocus:0;
 const faults=[
  {phrase:'«Questa carta annuncia una perdita.»',issue:'L’immagine viene trasformata in una previsione di un fatto reale.',possible:'«Hai scelto una carta che contiene una figura con la falce. Che cosa suscita in te?»'},
  {phrase:'«Significa che non riesci a chiudere con il passato.»',issue:'Da una sola carta si deduce una caratteristica personale senza aver ascoltato alcun racconto.',possible:'«C’è qualcosa, in questa scena, che ti ricorda un cambiamento?»'},
  {phrase:'«Devi tagliare una relazione per rinascere.»',issue:'La frase suggerisce una decisione importante che soltanto la persona può valutare.',possible:'«Se pensi a questa immagine come a un passaggio, quale parola useresti per descriverlo?»'}
 ];const f=faults[focus];
 return `<section class="arc19-experience arc21-nameless" aria-label="Esperienza dell'Arcano senza nome"><div class="arc19-ex-head"><small>LEZIONE 24 · ARCANO SENZA NOME</small><h3>Le parole davanti a una figura difficile</h3><p>Tre frasi che un Tarologo dovrebbe rivedere prima di pronunciarle. Selezionane una, riconosci il rischio e prova a scrivere una restituzione rispettosa.</p></div><div class="arc21-nameless-layout"><img src="${cardImg(13)}" alt="L'Arcano senza nome del mazzo Conver"><div><div class="arc21-nameless-phrases" role="group" aria-label="Frasi da revisionare">${faults.map((v,k)=>`<button type="button" data-arc21-nameless-focus="${k}" class="${focus===k?'current':''}" aria-pressed="${focus===k}">${X(v.phrase)}</button>`).join('')}</div><div class="arc21-editor"><span>Perché la frase può ferire</span><p>${X(f.issue)}</p><label class="arc20-note">Scrivi la tua restituzione<textarea data-studio-field="arc21NamelessRewrite${focus}" rows="4" placeholder="Resta vicino alla carta e alle parole della persona…">${X(p['arc21NamelessRewrite'+focus]||'')}</textarea></label><details><summary>Leggi una formulazione possibile</summary><p>${X(f.possible)}</p></details></div></div></div></section>`;
}
MODS[24]=arcano24;
host.addEventListener('click',e=>{if(U.lesson!==24)return;const b=e.target.closest('[data-arc21-nameless-focus]');if(!b)return;saveSection(24,{arc21NamelessFocus:clip(+b.dataset.arc21NamelessFocus,0,2)});arc19Refresh(24);});

/* Lezione 25. Temperanza. Due esigenze riunite in un dialogo. */
function arcano25(){
 const id=25,p=progress(id),a=Number.isInteger(p.arc21TempNeedA)?p.arc21TempNeedA:0,b=Number.isInteger(p.arc21TempNeedB)?p.arc21TempNeedB:0;
 const needsA=['«Vorrei che a casa si ascoltasse anche la mia voce.»','«Mi piace aiutare gli altri quando ne hanno bisogno.»','«Sto cercando uno spazio per riprendere fiato.»'];
 const needsB=['«Temo che una discussione rovini il rapporto.»','«A volte torno a casa senza più energie.»','«Ci sono impegni che per ora non posso rimandare.»'];
 const possibles=[
  ['«Quando dici che vorresti essere ascoltato, che cosa temi possa succedere durante una discussione?»','«Come fai a capire quando aiutare qualcuno ti fa bene e quando ti stanca?»','«Quale momento della tua giornata riusciresti a dedicare a te stesso?»'],
  ['«In quali situazioni aiutare gli altri ti fa sentire bene?»','«Come ti accorgi che hai bisogno di fermarti?»','«Che cosa, fra i tuoi impegni, senti più urgente?»'],
  ['«Come vorresti far conoscere agli altri questo tuo bisogno?»','«Che cosa ti aiuterebbe a recuperare energie?»','«Quale piccolo spazio potresti cercare senza lasciare ciò che per te è importante?»']
 ];
 return `<section class="arc19-experience arc21-temperance" aria-label="Esperienza della Temperanza"><div class="arc19-ex-head"><small>LEZIONE 25 · LA TEMPERANZA</small><h3>Due brocche, due esigenze</h3><p>Una persona può volere due cose nello stesso momento. Ascoltale entrambe e prova a formulare una domanda che permetta di raccontarle, senza scegliere al suo posto.</p></div><div class="arc21-temperance-layout"><div class="arc21-temperance-figure"><img src="${cardImg(14)}" alt="La Temperanza del mazzo Conver"><p>Il liquido mette in comunicazione i due recipienti.</p></div><div><div class="arc21-buckets"><div><label>Una prima esigenza</label>${needsA.map((t,k)=>`<button type="button" data-arc21-temp-a="${k}" aria-pressed="${a===k}" class="${a===k?'current':''}">${X(t)}</button>`).join('')}</div><div><label>Un’altra esigenza</label>${needsB.map((t,k)=>`<button type="button" data-arc21-temp-b="${k}" aria-pressed="${b===k}" class="${b===k?'current':''}">${X(t)}</button>`).join('')}</div></div><div class="arc21-temperance-bridge"><span>Ascoltando le due parti</span><p>${X(possibles[a][b])}</p></div><label class="arc20-note">La domanda che porresti tu<textarea data-studio-field="arc21TempQuestion" rows="3" placeholder="Una domanda che lasci spazio a entrambe le esigenze…">${X(p.arc21TempQuestion||'')}</textarea></label></div></div></section>`;
}
MODS[25]=arcano25;
host.addEventListener('click',e=>{if(U.lesson!==25)return;const a=e.target.closest('[data-arc21-temp-a]');if(a){saveSection(25,{arc21TempNeedA:clip(+a.dataset.arc21TempA,0,2)});arc19Refresh(25);return;}const b=e.target.closest('[data-arc21-temp-b]');if(b){saveSection(25,{arc21TempNeedB:clip(+b.dataset.arc21TempB,0,2)});arc19Refresh(25);}});

/* Lezione 26, XV Il Diavolo. La cordicella: tre modi di ascoltare una parola. */
function arcano26(){
 const id=26,p=progress(id),part=Number.isInteger(p.arc22DevilPart)?clip(p.arc22DevilPart,0,2):0;
 const threads=[
  {label:'Ciò che la persona desidera',words:'«Mi piace essere cercata. Quando tutti hanno bisogno di me sento di contare qualcosa.»',seen:'La persona parla di riconoscimento e di piacere nell’essere utile.',ask:'Che cosa ti piace, in particolare, quando qualcuno si rivolge a te?'},
  {label:'Il punto che la trattiene',words:'«Poi però dico sempre di sì, anche quando vorrei tornare a casa.»',seen:'La persona riferisce una difficoltà nel rifiutare richieste. Non conosciamo ancora le sue ragioni.',ask:'Ti viene in mente una situazione in cui avresti voluto rispondere diversamente?'},
  {label:'La possibilità da esplorare',words:'«Una volta ho chiesto un giorno libero e nessuno si è arrabbiato.»',seen:'Nel racconto compare un precedente nel quale ha espresso un bisogno.',ask:'Come hai trovato le parole per chiedere quel giorno libero?'}
 ];const t=threads[part];
 return `<section class="arc19-experience arc22-devil" aria-label="Esperienza del Diavolo"><div class="arc19-ex-head"><small>LEZIONE 26 · IL DIAVOLO</small><h3>Una cordicella, tre fili del racconto</h3><p>Una persona parla del proprio rapporto con le richieste degli altri. Ascolta tre momenti della stessa storia. Il legame prende forma attraverso ciò che racconta, senza attribuirgli un significato anticipato.</p></div>
 <div class="arc22-split"><div class="arc22-image-frame"><img src="${cardImg(15)}" alt="Il Diavolo e le due figure ai lati"><p>Osserva i legacci nella carta e segui il filo del racconto.</p></div>
 <div><div class="arc22-thread" role="group" aria-label="Tre aspetti del racconto">${threads.map((v,k)=>`<button type="button" data-arc22-devil="${k}" class="${k===part?'current':''}" aria-pressed="${k===part}"><span>${k+1}</span>${X(v.label)}</button>`).join('')}</div>
 <blockquote class="arc22-voice">${X(t.words)}</blockquote><div class="arc22-reflection"><strong>Quello che sappiamo</strong><p>${X(t.seen)}</p><strong>Una domanda possibile</strong><p>${X(t.ask)}</p></div>
 <label class="arc20-note">Che cosa chiederesti tu?<textarea rows="3" data-studio-field="arc22DevilQuestion${part}" placeholder="Una domanda sulla frase ascoltata, senza assegnare etichette…">${X(p['arc22DevilQuestion'+part]||'')}</textarea></label></div></div></section>`;
}
MODS[26]=arcano26;
host.addEventListener('click',e=>{if(U.lesson!==26)return;const b=e.target.closest('[data-arc22-devil]');if(!b)return;saveSection(26,{arc22DevilPart:clip(+b.dataset.arc22Devil,0,2)});arc19Refresh(26)});

/* Lezione 27, XVI La Casa Dio. Un racconto in tre tempi dopo la caduta. */
function arcano27(){
 const id=27,p=progress(id),stage=Number.isInteger(p.arc22TowerStage)?clip(p.arc22TowerStage,0,2):0;
 const times=[
  {label:'Prima',headline:'La torre ancora in piedi',quote:'«Avevo investito tanti anni in quel lavoro. Non pensavo che potesse finire.»',detail:'Il Postulante racconta un legame importante con il lavoro. Ancora non sappiamo come abbia vissuto la conclusione.',question:'Quale parte di quel lavoro aveva più valore per te?'},
  {label:'La caduta',headline:'L’interruzione',quote:'«Quando mi hanno comunicato la chiusura, per giorni ho fatto fatica perfino a parlarne.»',detail:'L’interruzione è un fatto riferito. La fatica a parlarne è un’esperienza descritta dalla persona.',question:'Vuoi raccontarmi quel periodo o preferisci soffermarti su un altro momento?'},
  {label:'Dopo',headline:'Il frammento raccolto',quote:'«Da un collega ho imparato qualcosa che oggi uso in una nuova attività.»',detail:'Compare una risorsa che il Postulante ha riconosciuto da sé. Non cancella la perdita precedente.',question:'Che cosa di quell’esperienza hai scelto di portare nel nuovo lavoro?'}
 ];const t=times[stage];
 return `<section class="arc19-experience arc22-tower" aria-label="Esperienza della Casa Dio"><div class="arc19-ex-head"><small>LEZIONE 27 · LA CASA DIO</small><h3>Prima, durante e dopo la caduta</h3><p>La Torre del racconto parla prima delle macerie e soltanto in seguito del frammento azzurro. Segui i tre tempi di una vicenda e scegli una domanda adatta al momento in cui si trova il Postulante.</p></div>
 <div class="arc22-split"><div class="arc22-image-frame"><img src="${cardImg(16)}" alt="La Casa Dio nella carta Conver"><p>Le figure cadono. La carta non mostra il seguito.</p></div>
 <div><div class="arc22-timeline" role="group" aria-label="I tempi del racconto">${times.map((v,k)=>`<button type="button" data-arc22-tower="${k}" aria-pressed="${k===stage}" class="${k===stage?'current':''}"><span>${k+1}</span>${X(v.label)}</button>`).join('')}</div><div class="arc22-tower-scene"><h4>${X(t.headline)}</h4><blockquote>${X(t.quote)}</blockquote><p>${X(t.detail)}</p></div><div class="arc22-reflection"><strong>La domanda che rispetta questo tempo</strong><p>${X(t.question)}</p></div>
 <label class="arc20-note">Le tue parole<textarea data-studio-field="arc22TowerNote${stage}" rows="3" placeholder="Scrivi una domanda, senza chiedere di trovare subito una soluzione…">${X(p['arc22TowerNote'+stage]||'')}</textarea></label></div></div></section>`;
}
MODS[27]=arcano27;
host.addEventListener('click',e=>{if(U.lesson!==27)return;const b=e.target.closest('[data-arc22-tower]');if(!b)return;saveSection(27,{arc22TowerStage:clip(+b.dataset.arc22Tower,0,2)});arc19Refresh(27)});

/* Lezione 28, XVII La Stella. Una lettura delle risorse realmente nominate. */
function arcano28(){
 const id=28,p=progress(id),selected=Number.isInteger(p.arc22StarDetail)?clip(p.arc22StarDetail,0,2):-1;
 const excerpts=[
  {text:'«Mi piacerebbe tornare a dipingere. Era una cosa che facevo spesso.»',label:'Il desiderio',why:'Queste parole esprimono un interesse e un ricordo. Da sole non dicono quali risorse siano oggi disponibili.',ask:'Quando dipingevi, che cosa ti piaceva di più? '},
  {text:'«La settimana scorsa mia sorella mi ha prestato i suoi colori.»',label:'Un aiuto concreto',why:'La persona ha descritto un sostegno preciso già ricevuto. Si può chiedere come lo abbia vissuto.',ask:'Com’è stato per te ricevere i colori da tua sorella?'},
  {text:'«Ieri ho riempito una pagina. Poco, ma mi ha fatto piacere.»',label:'Un gesto già compiuto',why:'Qui compare una piccola azione effettivamente raccontata dalla persona. Il suo valore resta quello che lei le attribuisce.',ask:'Che cosa ti è piaciuto di quel momento?'}
 ];const t=selected>=0?excerpts[selected]:null;
 return `<section class="arc19-experience arc22-star" aria-label="Esperienza della Stella"><div class="arc19-ex-head"><small>LEZIONE 28 · LA STELLA</small><h3>Dove arriva l’acqua</h3><p>Una persona vorrebbe recuperare un'attività che amava. Leggi il suo racconto. Scegli un passaggio che merita di essere approfondito e ascolta quale domanda lascia aperto il suo significato.</p></div>
 <div class="arc22-split"><div class="arc22-image-frame"><img src="${cardImg(17)}" alt="La Stella e i due recipienti nella carta Conver"><p>Due recipienti, due direzioni del gesto. Quale particolare del racconto merita attenzione?</p></div>
 <div><div class="arc22-star-quote"><p>«Da mesi mi sento ferma. Mi piacerebbe tornare a dipingere. Era una cosa che facevo spesso. La settimana scorsa mia sorella mi ha prestato i suoi colori. Ieri ho riempito una pagina. Poco, ma mi ha fatto piacere.»</p></div><div class="arc22-star-strips" role="group" aria-label="Parole della persona">${excerpts.map((v,k)=>`<button type="button" data-arc22-star="${k}" class="${k===selected?'current':''}" aria-pressed="${k===selected}"><small>${X(v.label)}</small><span>${X(v.text)}</span></button>`).join('')}</div>
 ${t?`<div class="arc22-reflection"><strong>Il particolare scelto</strong><p>${X(t.why)}</p><strong>Una domanda possibile</strong><p>${X(t.ask.trim())}</p></div>`:'<p class="arc22-hint">Seleziona una delle frasi. Il testo resterà visibile mentre decidi da dove cominciare il colloquio.</p>'}
 <label class="arc20-note">La tua domanda<textarea data-studio-field="arc22StarQuestion" rows="3" placeholder="Una domanda che segua le parole della persona…">${X(p.arc22StarQuestion||'')}</textarea></label></div></div></section>`;
}
MODS[28]=arcano28;
host.addEventListener('click',e=>{if(U.lesson!==28)return;const b=e.target.closest('[data-arc22-star]');if(!b)return;saveSection(28,{arc22StarDetail:clip(+b.dataset.arc22Star,0,2)});arc19Refresh(28)});

/* Lezione 29, XVIII La Luna. Ascoltare un racconto incompleto senza anticipare i fatti. */
function arcano29(){
 const id=29,p=progress(id),phase=Number.isInteger(p.arc22MoonPhase)?clip(p.arc22MoonPhase,0,2):0;
 const phases=[
  {label:'Il primo racconto',line:'«Quando ho visto la porta del suo studio chiusa, ho pensato che non volesse parlarmi.»',known:'La porta era chiusa. Il rifiuto del colloquio è un pensiero della persona, che può avere altre spiegazioni.',ask:'Che cosa ti ha fatto pensare che la porta fosse chiusa proprio per evitare te?'},
  {label:'Un particolare in più',line:'«Mi sono ricordata che quel giorno era previsto un incontro con altri colleghi.»',known:'Ora compare una circostanza che la persona aveva già conosciuto, ma non aveva collegato subito alla porta chiusa.',ask:'Come è cambiata la tua impressione quando hai ricordato quell’incontro?'},
  {label:'La verifica',line:'«Il giorno dopo ci siamo visti e mi ha detto che la riunione era durata più del previsto.»',known:'Il Postulante riferisce di aver ricevuto una spiegazione successiva. Non occorre stabilire a posteriori quale emozione avrebbe dovuto provare.',ask:'Che cosa hai pensato dopo averne parlato con lui?'}
 ];const f=phases[phase];
 return `<section class="arc19-experience arc22-moon" aria-label="Esperienza della Luna"><div class="arc19-ex-head"><small>LEZIONE 29 · LA LUNA</small><h3>Il racconto cambia quando arriva un dettaglio</h3><p>La luce della Luna lascia molti contorni indistinti. Nella seduta una storia può acquistare un significato nuovo quando la persona ricorda un particolare. Ascolta senza anticipare la conclusione.</p></div>
 <div class="arc22-split"><div class="arc22-image-frame"><img src="${cardImg(18)}" alt="La Luna nella carta Conver"><p>Il dono del Diavolo trova un senso diverso davanti all’acacia del racconto.</p></div>
 <div><div class="arc22-moon-story"><p class="arc22-moon-counter">Momento ${phase+1} di 3</p><blockquote>${X(f.line)}</blockquote><div class="arc22-reflection"><strong>Quello che la persona ha raccontato</strong><p>${X(f.known)}</p><strong>Una domanda possibile</strong><p>${X(f.ask)}</p></div></div>
 <div class="arc22-moon-controls">${phase>0?`<button type="button" data-arc22-moon="${phase-1}">Torna al momento precedente</button>`:''}${phase<2?`<button type="button" class="current" data-arc22-moon="${phase+1}">Ascolta il seguito →</button>`:''}${phase===2?`<button type="button" data-arc22-moon="0">Rileggi dall'inizio</button>`:''}</div>
 <label class="arc20-note">Annota che cosa è cambiato nella tua comprensione<textarea data-studio-field="arc22MoonObservation" rows="3" placeholder="Una prima ipotesi, un nuovo particolare, una domanda…">${X(p.arc22MoonObservation||'')}</textarea></label></div></div></section>`;
}
MODS[29]=arcano29;
host.addEventListener('click',e=>{if(U.lesson!==29)return;const b=e.target.closest('[data-arc22-moon]');if(!b)return;saveSection(29,{arc22MoonPhase:clip(+b.dataset.arc22Moon,0,2)});arc19Refresh(29)});

/* Lezione 30, XVIIII Il Sole. Lettura di postura e contatto in un'immagine. */
function arcano30(){
 const id=30,p=progress(id),focus=Number.isInteger(p.arc22SunFocus)?clip(p.arc22SunFocus,0,2):0;
 const foci=[
  {label:'Il contatto delle mani',visual:'Una mano è appoggiata alla spalla dell’altra figura. Il contatto è raffigurato con chiarezza.',possible:'«Che cosa ti comunica questo gesto?»',avoid:'Non sappiamo se la figura desideri quel contatto o chi abbia iniziato ad avvicinarsi.'},
  {label:'I volti e la distanza',visual:'Le due figure sono vicine, i corpi orientati l’uno verso l’altro e i volti visibili.',possible:'«Come descriveresti il loro incontro?»',avoid:'La vicinanza non prova che siano parenti, amici o persone in accordo.'},
  {label:'Il muro alle spalle',visual:'Dietro ai due personaggi corre una struttura bassa e colorata, che delimita lo sfondo.',possible:'«Che cosa rappresenta per te questo spazio dietro di loro?»',avoid:'Attribuire al muro una funzione protettiva o limitante richiede la partecipazione di chi osserva.'}
 ];const f=foci[focus];
 return `<section class="arc19-experience arc22-sun" aria-label="Esperienza del Sole"><div class="arc19-ex-head"><small>LEZIONE 30 · IL SOLE</small><h3>Il linguaggio dei gesti nella carta</h3><p>Le due figure condividono lo stesso spazio. Puoi osservare i loro corpi senza decidere quale relazione le unisca. Scegli un particolare e prepara una domanda che permetta al Postulante di raccontarlo.</p></div>
 <div class="arc22-split"><div class="arc22-image-frame"><img src="${cardImg(19)}" alt="Il Sole e i due personaggi nella carta Conver"><p>Le mani, i volti e il muro sono tre punti di partenza per il colloquio.</p></div>
 <div><div class="arc22-sun-foci" role="group" aria-label="Particolari della scena">${foci.map((v,k)=>`<button type="button" data-arc22-sun="${k}" aria-pressed="${k===focus}" class="${k===focus?'current':''}">${X(v.label)}</button>`).join('')}</div><div class="arc22-sun-analysis"><h4>${X(f.label)}</h4><p>${X(f.visual)}</p><div class="arc22-reflection"><strong>Una domanda possibile</strong><p>${X(f.possible)}</p><strong>Il limite dell'osservazione</strong><p>${X(f.avoid)}</p></div></div><label class="arc20-note">La tua domanda di osservazione<textarea data-studio-field="arc22SunQuestion${focus}" rows="3" placeholder="Una domanda su un gesto osservabile…">${X(p['arc22SunQuestion'+focus]||'')}</textarea></label></div></div></section>`;
}
MODS[30]=arcano30;
host.addEventListener('click',e=>{if(U.lesson!==30)return;const b=e.target.closest('[data-arc22-sun]');if(!b)return;saveSection(30,{arc22SunFocus:clip(+b.dataset.arc22Sun,0,2)});arc19Refresh(30)});

/* Lezione 31, XX Il Giudizio. Un unico dialogo in tre forme di risonanza. */
function arcano31(){
 const id=31,p=progress(id),caseId=clip(Number(p.arc23JudgmentCase)||0,0,2),cases=[
  {label:'Accoglienza',classification:'Positiva',words:'«Mi piace l’idea che qualcuno mi chiami. Da qualche tempo sento che è arrivato il momento di tornare a fare una cosa che avevo abbandonato.»',options:[
    {say:'«Allora questa carta annuncia la tua rinascita.»',effect:'La parola «rinascita» nasce dall’interpretazione del Tarologo. La persona ha parlato di un’attività lasciata in sospeso e di un desiderio presente.'},
    {say:'«Che cosa ti piacerebbe riprendere e quando hai cominciato a pensarci?»',effect:'La domanda segue le parole della persona. Può far emergere il progetto, la sua storia e le condizioni in cui potrebbe realizzarsi.'},
    {say:'«Ti senti finalmente libera dal passato?»',effect:'La domanda introduce un passato da cui liberarsi. Potrebbe non essere il tema della persona, che ha descritto soprattutto un desiderio.'}
  ]},
  {label:'Disagio',classification:'Negativa',words:'«La tromba sembra quella di chi mi convoca a dare spiegazioni. Mi mette a disagio quel suono, anche se non posso sentirlo.»',options:[
    {say:'«Probabilmente temi il giudizio degli altri.»',effect:'È un’ipotesi proposta come conclusione. La persona ha parlato di una convocazione e del disagio legato a un suono immaginato.'},
    {say:'«Quale parte della scena ti dà questa impressione di convocazione?»',effect:'La domanda rimane vicina all’immagine e permette alla persona di scegliere se collegarla o meno a un episodio della propria vita.'},
    {say:'«Preferisci lasciare questa carta da parte?»',effect:'Offrire una pausa è possibile. Prima di interrompere, si può lasciare alla persona la scelta di proseguire oppure fermarsi.'}
  ]},
  {label:'Distanza',classification:'Neutra',words:'«Non so che cosa farmene. Vedo un angelo e tre persone, ma non mi richiama nulla di particolare.»',options:[
    {say:'«Forse non sei ancora pronta per un cambiamento.»',effect:'Il silenzio viene trasformato in una spiegazione psicologica che non compare nel racconto.'},
    {say:'«C’è un particolare che hai notato prima degli altri, oppure preferisci passare oltre?»',effect:'La persona può approfondire un dettaglio oppure rispettare la propria neutralità. La domanda non attribuisce un significato alla scelta.'},
    {say:'«Prova a immaginare che l’angelo parli di te.»',effect:'Questa proposta può essere usata come invito narrativo, ma potrebbe forzare un coinvolgimento che la persona non desidera.'}
  ]}
 ];
 const c=cases[caseId],choice=p['arc23JudgmentChoice'+caseId];
 return `<section class="arc19-experience arc23-judgment" aria-label="Dialogo sul Giudizio">
  <div class="arc19-ex-head"><small>LEZIONE 31 · XX IL GIUDIZIO</small><h3>La domanda dopo la chiamata</h3><p>Lo stesso Arcano suscita tre reazioni. Scegli un racconto, ascolta le parole del Postulante e valuta come proseguire il colloquio.</p></div>
  <div class="arc23-judgment-layout"><figure class="arc23-card"><img src="${cardImg(20)}" alt="XX Il Giudizio, mazzo Conver"><figcaption>Le figure che ascoltano e l’Angelo che suona la tromba.</figcaption></figure>
  <div class="arc23-judgment-dialog"><div class="arc23-case-switch" role="group" aria-label="Collocazione scelta dal Postulante">${cases.map((v,k)=>`<button type="button" data-arc23-judgment-case="${k}" class="${k===caseId?'current':''}" aria-pressed="${k===caseId}">${X(v.label)} <span>${X(v.classification)}</span></button>`).join('')}</div>
  <blockquote class="arc23-testimony">${X(c.words)}</blockquote><p class="arc23-instruction">Come risponderesti?</p><div class="arc23-answers">${c.options.map((o,k)=>`<button type="button" data-arc23-judgment-answer="${k}" class="${choice===k?'current':''}" aria-pressed="${choice===k}">${X(o.say)}</button>`).join('')}</div>
  ${Number.isInteger(choice)?`<div class="arc23-comment"><strong>Rileggi la risposta</strong><p>${X(c.options[choice].effect)}</p></div>`:''}
  <label class="arc20-note">La domanda che useresti davvero<textarea rows="3" data-studio-field="arc23JudgmentFree${caseId}" placeholder="Scrivi con parole tue. Parti da ciò che la persona ha detto…">${X(p['arc23JudgmentFree'+caseId]||'')}</textarea></label></div></div>
 </section>`;
}
MODS[31]=arcano31;
host.addEventListener('click',event=>{
 if(U.lesson!==31)return;
 const switcher=event.target.closest('[data-arc23-judgment-case]');
 if(switcher){saveSection(31,{arc23JudgmentCase:clip(+switcher.dataset.arc23JudgmentCase,0,2)});arc19Refresh(31);return;}
 const answer=event.target.closest('[data-arc23-judgment-answer]');
 if(answer){const which=clip(Number(progress(31).arc23JudgmentCase)||0,0,2);saveSection(31,{['arc23JudgmentChoice'+which]:clip(+answer.dataset.arc23JudgmentAnswer,0,2)});arc19Refresh(31);}
});

/* Lezione 32, XXI Il Mondo. Ritorno agli appunti reali delle lezioni sugli Arcani. */
function arcano32(){
 const id=32,p=progress(id),phase=clip(Number(p.arc23WorldPhase)||0,0,2);
 const phases=[
  {title:'Un incontro che ricordi',prompt:'Quale Arcano, fra quelli studiati, ti ha lasciato un’immagine nitida?',guide:'Può bastare un particolare concreto. La postura, un oggetto oppure il rapporto fra due figure.'},
  {title:'Una domanda che conserveresti',prompt:'Quale domanda hai imparato a formulare senza anticipare la risposta?',guide:'Ripensa a un momento in cui l’osservazione di un gesto o di una parola ha cambiato l’impostazione del colloquio.'},
  {title:'Il passo dopo il Mondo',prompt:'Che cosa vorresti ascoltare meglio nella prossima seduta?',guide:'Puoi scegliere una capacità da esercitare. L’ascolto delle collocazioni P/N/T, il rispetto dei silenzi oppure il confronto fra carte.'}
 ];
 const v=phases[phase];
 const previous=Object.entries(record.notes||{}).map(([n,t])=>({n:+n,t:String(t||'').trim()})).filter(x=>x.n>=11&&x.n<=31&&x.t).sort((a,b)=>a.n-b.n);
 const fragments=previous.slice(-5);
 const done=phases.map((x,k)=>String(p['arc23WorldText'+k]||'').trim()).filter(Boolean).length;
 return `<section class="arc19-experience arc23-world" aria-label="Sintesi del Mondo">
  <div class="arc19-ex-head"><small>LEZIONE 32 · XXI IL MONDO</small><h3>Il taccuino del ritorno</h3><p>Il Mondo conclude il cammino degli Arcani. Raccogli tre pensieri che abbiano un valore per il tuo modo di osservare e di ascoltare.</p></div>
  <div class="arc23-world-layout"><div class="arc23-world-visual"><img src="${cardImg(21)}" alt="XXI Il Mondo, carta Conver"><div class="arc23-world-meter">${done} di 3 tracce annotate</div></div>
  <div class="arc23-world-work"><div class="arc23-steps" role="group" aria-label="Tre tracce del percorso">${phases.map((x,k)=>`<button type="button" data-arc23-world-phase="${k}" class="${phase===k?'current':''}" aria-pressed="${k===phase}"><span>${k+1}</span>${X(x.title)}${String(p['arc23WorldText'+k]||'').trim()?'<b aria-label="Annotata">✓</b>':''}</button>`).join('')}</div>
  <div class="arc23-world-prompt"><h4>${X(v.title)}</h4><p>${X(v.prompt)}</p><small>${X(v.guide)}</small></div>
  <label class="arc20-note">La tua traccia<textarea rows="4" data-studio-field="arc23WorldText${phase}" placeholder="Scrivi un pensiero preciso, con parole tue…">${X(p['arc23WorldText'+phase]||'')}</textarea></label>
  <details class="arc23-world-memory"><summary>Rileggi gli appunti delle lezioni precedenti ${fragments.length?'('+fragments.length+')':''}</summary>${fragments.length?fragments.map(item=>`<div class="arc23-memory-entry"><strong>Lezione ${item.n} · ${X(DATA.lessons[item.n-1]?.title||'')}</strong><p>${X(item.t.slice(0,540))}${item.t.length>540?'…':''}</p></div>`).join(''):'<p>Se hai scritto appunti nelle lezioni precedenti, li ritroverai qui. Puoi completare queste tre tracce anche senza appunti precedenti.</p>'}</details>
  </div></div>
  <div class="arc23-world-close">Alla fine del viaggio il Matto ritrova il proprio cane. La lezione si conclude quando sai riconoscere qualcosa di concreto che porterai nella prossima seduta.</div>
 </section>`;
}
MODS[32]=arcano32;
host.addEventListener('click',event=>{
 if(U.lesson!==32)return;
 const button=event.target.closest('[data-arc23-world-phase]');
 if(!button)return;
 saveSection(32,{arc23WorldPhase:clip(+button.dataset.arc23WorldPhase,0,2)});
 arc19Refresh(32);
});

/* Lezione 33. Comparazione guidata. Il Tavolo ospita le carte originali. */
function arcano33(){
 const id=33,p=progress(id),idx=clip(Number(p.arc24Pair)||0,0,2);
 const pairs=[
  {cards:[0,4],names:['Il Matto','L’Imperatore'],title:'Camminare e fermarsi',observation:'Il fagotto del Matto e lo scettro dell’Imperatore orientano lo sguardo in modi diversi.',question:'Che cosa cambierebbe per te se queste due figure si trovassero una di fronte all’altra?'},
  {cards:[17,18],names:['La Stella','La Luna'],title:'Due paesaggi d’acqua',observation:'Nella Stella vediamo il gesto del versare. Nella Luna l’acqua occupa un luogo che attira lo sguardo verso il basso.',question:'Quale particolare rende queste due scene più vicine o più lontane nella tua esperienza?'},
  {cards:[8,11],names:['La Giustizia','La Forza'],title:'Misura e impulso',observation:'La Giustizia regge gli oggetti del giudizio. La Forza è impegnata in un gesto di contatto con l’animale.',question:'Quale gesto ti sembra più difficile da compiere, e perché?'}
 ];
 const x=pairs[idx];
 return `<section class="arc19-experience arc24-experience" aria-label="Confronto operativo fra Arcani">
 <div class="arc19-ex-head"><small>LEZIONE 33 · CONFRONTO FRA ARCANI</small><h3>Due immagini sullo stesso tavolo</h3><p>Scegli una coppia, osserva i particolari e annota una domanda. Puoi poi aprire il Tavolo originale per disporre materialmente le due carte.</p></div>
 <div class="arc24-tabs" role="group" aria-label="Coppie da osservare">${pairs.map((a,k)=>`<button type="button" data-arc24-pair="${k}" class="${idx===k?'current':''}" aria-pressed="${idx===k}">${X(a.names.join(' · '))}</button>`).join('')}</div>
 <div class="arc24-pair-work"><div class="arc24-cards">${x.cards.map(c=>`<img src="${cardImg(c)}" alt="${X(NAMES[c])}">`).join('')}</div><div class="arc24-reflection"><h4>${X(x.title)}</h4><p>${X(x.observation)}</p><p class="arc24-question">${X(x.question)}</p><label class="arc20-note">I particolari che hai osservato<textarea data-studio-field="arc24PairObserve${idx}" rows="3" placeholder="Descrivi un gesto, una postura o un oggetto…">${X(p['arc24PairObserve'+idx]||'')}</textarea></label><label class="arc20-note">La domanda che rivolgeresti alla persona<textarea data-studio-field="arc24PairAsk${idx}" rows="3" placeholder="Come inizieresti la conversazione?">${X(p['arc24PairAsk'+idx]||'')}</textarea></label></div></div>
 <div class="arc24-tool-row"><button type="button" data-arc24-launch="tavolo" data-arc24-cards="${x.cards.join(',')}" data-arc24-scene="${X(x.title)}">Apri il Tavolo con questa coppia</button><span>Nel Tavolo puoi spostare e collegare gli Arcani. La lezione rimane salvata.</span></div></section>`;
}
MODS[33]=arcano33;
host.addEventListener('click',e=>{if(U.lesson!==33)return;const b=e.target.closest('[data-arc24-pair]');if(!b)return;saveSection(33,{arc24Pair:clip(+b.dataset.arc24Pair,0,2)});arc19Refresh(33)});


/* Lezione 34. Lettura di tre movimenti del racconto con Stella reale. */
function arcano34(){
 const id=34,p=progress(id),step=clip(Number(p.arc24Journey)||0,0,2),chapters=[
  {name:'La partenza',pair:[0,1],title:'Inizio e possibilità',scene:'Il Matto parte. Il Bagatto mostra che una possibilità può prendere forma quando si comincia a usare ciò che si ha.',theme:'fanciullo',cards:'0,19,1',hint:'Osserva nella Stella del Fanciullo il Matto, il Sole e il Bagatto. Sono associazioni del repertorio, non un risultato P/N/T.'},
  {name:'Le prove',pair:[12,13],title:'Attesa e mutamento',scene:'L’Appeso trattiene il movimento. L’Arcano senza nome apre un passaggio in cui qualcosa viene lasciato indietro.',theme:'trasformazione',cards:'12,13,14,10,20,21',hint:'Apri la Stella della Trasformazione e osserva le presenze principali. Non ricavarne una sequenza obbligatoria.'},
  {name:'Il ritorno',pair:[20,21],title:'Chiamata e integrazione',scene:'Il Giudizio porta il Matto a interrogarsi su quanto ha vissuto. Il Mondo raccoglie il cammino, senza cancellare le sue difficoltà.',theme:'se',cards:'19,20,21',hint:'Apri la Stella del Sé per vedere come le carte del Sole, del Giudizio e del Mondo si raccolgono nel repertorio.'}
 ];
 const v=chapters[step];
 return `<section class="arc19-experience arc24-experience arc24-journey" aria-label="Tre movimenti del Viaggio del Matto">
 <div class="arc19-ex-head"><small>LEZIONE 34 · IL VIAGGIO DEL MATTO</small><h3>La memoria del cammino</h3><p>Tre momenti del racconto. Cambia scena e osserva quali immagini continuano a parlarsi. Per ogni scena puoi aprire la Stella archetipica autentica.</p></div>
 <div class="arc24-tabs" role="group" aria-label="Tre movimenti della narrazione">${chapters.map((v,k)=>`<button type="button" data-arc24-journey="${k}" class="${step===k?'current':''}" aria-pressed="${step===k}">${X(v.name)}</button>`).join('')}</div>
 <div class="arc24-pair-work"><div class="arc24-cards">${v.pair.map(c=>`<img src="${cardImg(c)}" alt="${X(NAMES[c])}">`).join('')}</div><div class="arc24-reflection"><h4>${X(v.title)}</h4><p>${X(v.scene)}</p><p>${X(v.hint)}</p><label class="arc20-note">Quale passaggio del racconto conserva più forza?<textarea data-studio-field="arc24JourneyText${step}" rows="4" placeholder="Rileggi la scena e scrivi ciò che ti ha colpito…">${X(p['arc24JourneyText'+step]||'')}</textarea></label></div></div>
 <div class="arc24-tool-row"><button type="button" data-arc24-star="${v.theme}" data-arc24-cards="${v.cards}">Apri la Stella archetipica</button><button type="button" class="arc24-secondary" data-arc24-launch="mappa3d">Mappa viva 3D della seduta</button></div><p class="arc24-tool-hint">La Stella si apre con una selezione di studio. La Mappa viva usa invece le carte P/N/T effettivamente classificate nel Laboratorio.</p></section>`;
}
MODS[34]=arcano34;
host.addEventListener('click',e=>{if(U.lesson!==34)return;const b=e.target.closest('[data-arc24-journey]');if(!b)return;saveSection(34,{arc24Journey:clip(+b.dataset.arc24Journey,0,2)});arc19Refresh(34)});


/* Lezione 35. Un Arcano, tre collocazioni narrate. */
function arcano35(){
 const id=35,p=progress(id),v=clip(Number(p.arc24Voice)||0,0,2),stories=[
  {label:'Positiva',group:'P',speaker:'«Mi ricorda il balcone di mia nonna. La sera guardavamo insieme il cielo.»',focus:'La persona parla di sicurezza e di un ricordo condiviso.',ask:'Che cosa di quelle sere è rimasto importante per te?'},
  {label:'Negativa',group:'N',speaker:'«Questa strada al buio mi ricorda quando aspettavo una notizia che non arrivava.»',focus:'La persona riconosce un’esperienza di attesa.',ask:'Quale parte di quell’attesa è stata più difficile?'},
  {label:'Neutra',group:'T',speaker:'«Non mi dice molto. I due animali mi sembrano strani e la lascerei da parte.»',focus:'La persona descrive una distanza dall’immagine.',ask:'Vuoi soffermarti sui due animali o preferisci passare a un’altra carta?'}
 ];
 const x=stories[v];
 return `<section class="arc19-experience arc24-experience arc24-voices" aria-label="La Luna in tre racconti">
 <div class="arc19-ex-head"><small>LEZIONE 35 · POLARITÀ E ASCOLTO</small><h3>La stessa Luna, tre storie</h3><p>Ascolta una persona alla volta. La collocazione è già stata scelta da lei e non devi cercare di correggerla.</p></div>
 <div class="arc24-voice-layout"><div class="arc24-single-card"><img src="${cardImg(18)}" alt="XVIII, La Luna"></div><div class="arc24-voice-body"><div class="arc24-tabs" role="group" aria-label="Collocazione scelta dalla persona">${stories.map((x,k)=>`<button type="button" data-arc24-voice="${k}" class="${v===k?'current':''}" aria-pressed="${v===k}">${X(x.label)}</button>`).join('')}</div>
 <blockquote>${X(x.speaker)}</blockquote><p>${X(x.focus)}</p><div class="arc24-observation"><strong>Una domanda possibile</strong><p>${X(x.ask)}</p></div><label class="arc20-note">La tua domanda, a partire dalle parole ascoltate<textarea data-studio-field="arc24VoiceQuestion${v}" rows="4" placeholder="Scrivi senza anticipare il significato…">${X(p['arc24VoiceQuestion'+v]||'')}</textarea></label></div></div>
 <div class="arc24-tool-row"><button type="button" data-arc24-launch="classificazione">Apri la classificazione P/N/T</button><button type="button" data-arc24-launch="mappa3d" class="arc24-secondary">Consulta la Mappa viva</button></div><p class="arc24-tool-hint">Si apre un esempio temporaneo con la sola Luna classificata come nella storia scelta. Le altre 21 carte restano senza classificazione; non è un profilo completo.</p></section>`;
}
MODS[35]=arcano35;
host.addEventListener('click',e=>{if(U.lesson!==35)return;const b=e.target.closest('[data-arc24-voice]');if(!b)return;saveSection(35,{arc24Voice:clip(+b.dataset.arc24Voice,0,2)});arc19Refresh(35)});


/* Lezione 36. Esame della Persona e dell'Ombra con le due Stelle originali. */
function arcano36(){
 const id=36,p=progress(id),focus=clip(Number(p.arc24Perspective)||0,0,1),sides=[
  {name:'Persona',theme:'persona',cards:'4,8,5,1',images:[4,8],scene:'«Al lavoro devo essere quello che decide. Se esito, gli altri si preoccupano.»',look:'Il ruolo dichiarato è una responsabilità. Prima di dedurre rigidità, chiedi quando quella posizione aiuta e quando diventa pesante.',question:'Ci sono situazioni in cui puoi permetterti di chiedere consiglio?'},
  {name:'Ombra',theme:'ombra',cards:'15,18,16',images:[15,18],scene:'«Queste figure mi mettono a disagio. Non so dire bene perché.»',look:'Il disagio è stato nominato, ma la sua origine non è ancora conosciuta. Puoi partire dalla descrizione dell’immagine e fermarti dove la persona desidera.',question:'Quale particolare della carta ti ha dato questa impressione?'}
 ];
 const x=sides[focus];
 return `<section class="arc19-experience arc24-experience arc24-perspective" aria-label="Persona e Ombra">
 <div class="arc19-ex-head"><small>LEZIONE 36 · DUE NUCLEI ARCHETIPICI</small><h3>Ciò che si mostra e ciò che resta in disparte</h3><p>Ascolta due frasi e visita separatamente le Stelle della Persona e dell’Ombra. Sono due piste da studiare, senza assegnarle a una persona reale.</p></div>
 <div class="arc24-tabs" role="group" aria-label="Nucleo da esplorare">${sides.map((x,k)=>`<button type="button" data-arc24-perspective="${k}" class="${focus===k?'current':''}" aria-pressed="${focus===k}">${X(x.name)}</button>`).join('')}</div>
 <div class="arc24-pair-work"><div class="arc24-cards">${x.images.map(c=>`<img src="${cardImg(c)}" alt="${X(NAMES[c])}">`).join('')}</div><div class="arc24-reflection"><blockquote>${X(x.scene)}</blockquote><p>${X(x.look)}</p><p class="arc24-question">${X(x.question)}</p><label class="arc20-note">La domanda che approfondiresti<textarea data-studio-field="arc24PerspectiveQuestion${focus}" rows="4" placeholder="Chiedi un fatto o un esempio concreto…">${X(p['arc24PerspectiveQuestion'+focus]||'')}</textarea></label></div></div>
 <div class="arc24-tool-row"><button type="button" data-arc24-star="${x.theme}" data-arc24-cards="${x.cards}">Apri la Stella di ${X(x.name)}</button><button class="arc24-secondary" type="button" data-arc24-launch="mappa3d">Mappa viva 3D</button></div><p class="arc24-tool-hint">La Stella mostra carte pertinenti al nucleo. La Mappa viva rispecchia soltanto i dati P/N/T già presenti nella seduta.</p></section>`;
}
MODS[36]=arcano36;
host.addEventListener('click',e=>{if(U.lesson!==36)return;const b=e.target.closest('[data-arc24-perspective]');if(!b)return;saveSection(36,{arc24Perspective:clip(+b.dataset.arc24Perspective,0,1)});arc19Refresh(36)});


/* Lezione 37. Tre nuclei specifici, tre Stelle della galleria originale. */
function arcano37(){
 const id=37,p=progress(id),who=clip(Number(p.arc24Triad)||0,0,2),triad=[
  {name:'Grande Madre',theme:'madre',cards:'3,17,18,2',images:[3,17,18],sentence:'«Mi sentivo al sicuro quando qualcuno si occupava di me. Ora vorrei imparare a fare da solo.»',observe:'Nell’Imperatrice osserva lo scettro, nella Stella il gesto del versare e nella Luna l’orizzonte notturno.',question:'Quale forma di sostegno ti aiuta oggi a diventare più autonomo?'},
  {name:'Padre',theme:'padre',cards:'4,8,5',images:[4,8,5],sentence:'«Quando tutti chiedono qualcosa a me, faccio fatica a dire che non posso.»',observe:'Confronta la posizione dell’Imperatore, gli oggetti della Giustizia e i personaggi davanti al Papa.',question:'Quale limite ti permetterebbe di prenderti cura delle tue responsabilità senza esaurirti?'},
  {name:'Fanciullo',theme:'fanciullo',cards:'0,19,1',images:[0,19,1],sentence:'«Ho voglia di provare una cosa nuova, ma temo di non esserne capace.»',observe:'Osserva il passo del Matto, il contatto fra le figure del Sole e gli strumenti sul tavolo del Bagatto.',question:'Che cosa potrebbe aiutarti a fare un primo tentativo senza pretendere un risultato perfetto?'}
 ];
 const x=triad[who];
 return `<section class="arc19-experience arc24-experience arc24-triad" aria-label="Grande Madre Padre e Fanciullo">
 <div class="arc19-ex-head"><small>LEZIONE 37 · TRE NUCLEI</small><h3>Cura, limite e possibilità</h3><p>Esamina un nucleo alla volta. Ogni Stella contiene il repertorio dell’archetipo e rimane distinta dalla Mappa viva della seduta.</p></div>
 <div class="arc24-tabs" role="group" aria-label="I tre nuclei">${triad.map((x,k)=>`<button type="button" data-arc24-triad="${k}" class="${who===k?'current':''}" aria-pressed="${who===k}">${X(x.name)}</button>`).join('')}</div>
 <div class="arc24-triad-visual">${x.images.map(c=>`<img src="${cardImg(c)}" alt="${X(NAMES[c])}">`).join('')}</div><blockquote class="arc24-scene">${X(x.sentence)}</blockquote><p>${X(x.observe)}</p><div class="arc24-observation"><strong>Una domanda possibile</strong><p>${X(x.question)}</p></div>
 <label class="arc20-note">La tua domanda per questo nucleo<textarea data-studio-field="arc24TriadQuestion${who}" rows="4" placeholder="Formula una domanda che lasci spazio alla persona…">${X(p['arc24TriadQuestion'+who]||'')}</textarea></label>
 <div class="arc24-tool-row"><button type="button" data-arc24-star="${x.theme}" data-arc24-cards="${x.cards}">Apri la Stella · ${X(x.name)}</button><button type="button" class="arc24-secondary" data-arc24-launch="mappa3d">Consulta la Mappa viva 3D</button><button type="button" class="arc24-secondary" data-arc24-launch="tavolo" data-arc24-cards="${x.images.join(',')}" data-arc24-scene="${X(x.name)}">Tavolo di ${X(x.name)}</button></div><p class="arc24-tool-hint">Le carte proposte per la Stella sono esempi di studio. Non modificano la classificazione della seduta.</p>
 </section>`;
}
MODS[37]=arcano37;
host.addEventListener('click',e=>{if(U.lesson!==37)return;const b=e.target.closest('[data-arc24-triad]');if(!b)return;saveSection(37,{arc24Triad:clip(+b.dataset.arc24Triad,0,2)});arc19Refresh(37)});

/* Lezione 38 — La guida e la prova. Modulo autonomo, nessuna classificazione predefinita. */
function arcano38(){
 const p=progress(38),n=clip(Number(p.arc25Moment)||0,0,2);
 const moments=[
  {title:'Il peso della scelta',words:'«Mi hanno proposto un incarico. Tutti dicono che dovrei essere contento, ma non so da dove iniziare.»',visual:[9,7],detail:'Una scelta nuova può richiedere orientamento prima di chiedere movimento.',prompt:'Che cosa vorresti capire prima di compiere il primo passo?'},
  {title:'La fretta degli altri',words:'«Devo dimostrare che sono all’altezza. Se mi fermo, perderò la fiducia degli altri.»',visual:[7,11],detail:'Nel racconto emerge il timore di interrompere l’azione. La Forza può offrire una riflessione sulla misura.',prompt:'Che cosa cambierebbe se potessi decidere tu il ritmo del lavoro?'},
  {title:'La direzione ritrovata',words:'«Ieri ho parlato con una persona esperta. Non mi ha dato una soluzione, ma ho capito da che cosa partire.»',visual:[9,5],detail:'Il valore di una guida può stare nella domanda che permette di formulare, senza consegnare una risposta pronta.',prompt:'Quale parte di quella conversazione ti è rimasta più utile?'}
 ];const m=moments[n];
 return `<section class="arc19-experience arc24-experience arc25-experience arc25-guide" aria-label="Percorso del Vecchio Saggio e dell'Eroe">
 <div class="arc19-ex-head"><small>LEZIONE 38 · SAGGIO ED EROE</small><h3>La prova e la guida</h3><p>Segui un racconto in tre momenti. Ogni passaggio suggerisce un'osservazione diversa.</p></div>
 <div class="arc25-steps">${moments.map((x,k)=>`<button type="button" data-arc25-moment="${k}" aria-pressed="${n===k}" class="${n===k?'current':''}"><span>${k+1}</span>${X(x.title)}</button>`).join('')}</div>
 <div class="arc25-split"><div class="arc25-cards">${m.visual.map(c=>`<img src="${cardImg(c)}" alt="${X(NAMES[c])}">`).join('')}</div><div class="arc25-text"><blockquote>${X(m.words)}</blockquote><p>${X(m.detail)}</p><div class="arc25-prompt">${X(m.prompt)}</div><label class="arc20-note">La domanda che porresti<textarea rows="3" data-studio-field="arc25MomentNote${n}" placeholder="Una domanda che rispetti ciò che è stato raccontato">${X(p['arc25MomentNote'+n]||'')}</textarea></label></div></div>
 <div class="arc24-tool-row"><button type="button" data-arc24-star="saggio" data-arc24-cards="9">Stella · Vecchio Saggio</button><button type="button" data-arc24-star="eroe" data-arc24-cards="7,11">Stella · Eroe</button><button type="button" class="arc24-secondary" data-arc24-launch="tavolo" data-arc24-cards="${m.visual.join(',')}" data-arc24-scene="${X(m.title)}">Apri il Tavolo di questa scena</button></div><p class="arc24-tool-hint">Le Stelle mostrano le associazioni del repertorio. La posizione P/N/T dipende soltanto dalle scelte compiute nella seduta.</p>
 </section>`;
}
MODS[38]=arcano38;
host.addEventListener('click',e=>{if(U.lesson!==38)return;const b=e.target.closest('[data-arc25-moment]');if(!b)return;saveSection(38,{arc25Moment:clip(+b.dataset.arc25Moment,0,2)});arc19Refresh(38)});


/* Lezione 39 — Due voci e una terza possibilità. Modulo autonomo di dialogo. */
function arcano39(){
 const p=progress(39),phase=clip(Number(p.arc25Voice)||0,0,2);
 const voices=[
  {label:'Il bisogno di vicinanza',line:'«Vorrei che mi ascoltasse senza trasformare ogni frase in un problema da risolvere.»',scene:'Il desiderio di essere accolti precede la richiesta di una soluzione. Puoi riconoscerlo senza anticipare il consiglio.',question:'In quali momenti ti senti davvero ascoltata?'},
  {label:'Il bisogno di chiarezza',line:'«Mi stanco perché parliamo a lungo e poi non sappiamo che cosa abbiamo deciso.»',scene:'La richiesta di una decisione può esprimere il bisogno di poter contare su un accordo condiviso.',question:'Quale accordo concreto ti aiuterebbe a sentirti più tranquillo?'},
  {label:'Una possibilità condivisa',line:'«Forse potremmo dedicare un po’ di tempo a parlarne e decidere insieme una cosa per volta.»',scene:'La terza possibilità non cancella i bisogni precedenti. Cerca una forma che possa ospitarli entrambi.',question:'Che cosa vi permetterebbe di provare un accordo senza sacrificare l’ascolto?'}
 ];const v=voices[phase];
 return `<section class="arc19-experience arc24-experience arc25-experience arc25-eros-dialogue" aria-label="Eros, Logos e gli opposti">
 <div class="arc19-ex-head"><small>LEZIONE 39 · EROS E LOGOS</small><h3>Due voci e una conversazione</h3><p>Leggi le tre frasi come parti di un dialogo. Cerca una domanda che dia spazio al bisogno espresso.</p></div>
 <div class="arc25-voices">${voices.map((x,k)=>`<button type="button" data-arc25-voice="${k}" class="${k===phase?'current':''}" aria-pressed="${k===phase}">${X(x.label)}</button>`).join('')}</div>
 <div class="arc25-dialogue-body"><div class="arc25-cards">${[6,5,14].map(c=>`<img src="${cardImg(c)}" alt="${X(NAMES[c])}">`).join('')}</div><div><blockquote>${X(v.line)}</blockquote><p>${X(v.scene)}</p><div class="arc25-prompt">${X(v.question)}</div><label class="arc20-note">Come risponderesti?<textarea rows="4" data-studio-field="arc25Dialogue${phase}" placeholder="Scrivi una risposta che possa essere pronunciata in seduta">${X(p['arc25Dialogue'+phase]||'')}</textarea></label></div></div>
 <div class="arc24-tool-row"><button type="button" data-arc24-star="eros" data-arc24-cards="6,14,3,17,19,15,18">Stella · Eros</button><button type="button" data-arc24-star="logos" data-arc24-cards="5,4,8,19,1">Stella · Logos</button><button type="button" data-arc24-star="opposti" data-arc24-cards="11,8,6">Stella · Opposti</button><button type="button" class="arc24-secondary" data-arc24-launch="tavolo" data-arc24-cards="6,5,14" data-arc24-scene="Eros, Logos e opposizioni">Confronta queste tre carte</button></div><p class="arc24-tool-hint">Puoi accostare le immagini nel Tavolo senza assegnare automaticamente una funzione archetipica alla persona.</p>
 </section>`;
}
MODS[39]=arcano39;
host.addEventListener('click',e=>{if(U.lesson!==39)return;const b=e.target.closest('[data-arc25-voice]');if(!b)return;saveSection(39,{arc25Voice:clip(+b.dataset.arc25Voice,0,2)});arc19Refresh(39)});


/* Lezione 40 — Tempi di una storia. Modulo autonomo che distingue repertorio e Mappa viva. */
function arcano40(){
 const p=progress(40),focus=clip(Number(p.arc25Season)||0,0,2);
 const seasons=[
  {name:'Agire',card:10,head:'Una possibilità da affrontare',story:'«Sono arrivato a una svolta. Non voglio lasciarla passare, ma ho bisogno di capire il primo passo.»',ask:'Quale parte della situazione dipende davvero da una tua azione?'},
  {name:'Attendere',card:9,head:'Un tempo che serve',story:'«Sto seguendo un progetto importante. I risultati arrivano lentamente e a volte ho paura di sprecare tempo.»',ask:'Che cosa ti permette di riconoscere un’attesa utile?'},
  {name:'Accogliere',card:17,head:'Ciò che è già accaduto',story:'«Una cosa a cui tenevo è finita. Ora cerco di capire che cosa posso portare con me.»',ask:'Quale parte di questa esperienza desideri custodire?'}
 ];const v=seasons[focus];
 return `<section class="arc19-experience arc24-experience arc25-experience arc25-season" aria-label="Sé, Destino e Tempo">
 <div class="arc19-ex-head"><small>LEZIONE 40 · SÉ E TEMPO</small><h3>Tre tempi di una stessa storia</h3><p>Il tempo della persona non è scandito dalle carte. Scegli una situazione e prova a formulare una domanda rispettosa del suo ritmo.</p></div>
 <div class="arc25-seasons">${seasons.map((x,k)=>`<button type="button" data-arc25-season="${k}" class="${k===focus?'current':''}" aria-pressed="${k===focus}"><span>${X(x.name)}</span><img src="${cardImg(x.card)}" alt="${X(NAMES[x.card])}"></button>`).join('')}</div>
 <div class="arc25-season-reading"><h4>${X(v.head)}</h4><blockquote>${X(v.story)}</blockquote><p>${X(v.ask)}</p><label class="arc20-note">La domanda che annoteresti<textarea rows="4" data-studio-field="arc25SeasonText${focus}" placeholder="Parti da ciò che la persona ha detto">${X(p['arc25SeasonText'+focus]||'')}</textarea></label></div>
 <div class="arc24-tool-row"><button type="button" data-arc24-star="se" data-arc24-cards="19,20,21">Stella · Il Sé</button><button type="button" data-arc24-star="tempo" data-arc24-cards="10,9,17,18">Stella · Destino e Tempo</button><button type="button" class="arc24-secondary" data-arc24-launch="mappa3d">Mappa viva della seduta</button><button type="button" class="arc24-secondary" data-arc24-launch="tavolo" data-arc24-cards="${v.card}" data-arc24-scene="${X(v.name)}">Tavolo · ${X(v.name)}</button></div><p class="arc24-tool-hint">La Mappa viva usa esclusivamente le carte già classificate nel Laboratorio. La scelta di un tempo in questa pagina resta una riflessione didattica.</p>
 </section>`;
}
MODS[40]=arcano40;
host.addEventListener('click',e=>{if(U.lesson!==40)return;const b=e.target.closest('[data-arc25-season]');if(!b)return;saveSection(40,{arc25Season:clip(+b.dataset.arc25Season,0,2)});arc19Refresh(40)});


/* Lezione 41 — Preparare l'incontro. Modulo di osservazione dell'ambiente e delle parole iniziali. */
function arcano41(){
 const p=progress(41),chosen=clip(Number(p.arc25Room)||0,0,3);
 const areas=[
  {name:'Lo spazio',title:'Vedere le carte con agio',seen:'Le immagini devono poter essere avvicinate e spostate. Controlla la luce, lo spazio per il mazzo e la posizione dei due partecipanti.',care:'Chi partecipa deve poter osservare gli Arcani senza essere costretto a una posizione scomoda.'},
  {name:'Il tempo',title:'Lasciare spazio alle pause',seen:'Prevedi un tempo comprensibile per l’incontro. Una pausa non deve diventare un invito a rispondere più in fretta.',care:'Una domanda può attendere mentre la persona cerca parole adeguate.'},
  {name:'Il ruolo',title:'Una consegna comprensibile',seen:'Spiega il carattere proiettivo del lavoro e le tre categorie P/N/T. Non presentare le carte come strumenti predittivi o diagnostici.',care:'La persona deve sapere che le scelte e i racconti appartengono a lei.'},
  {name:'I confini',title:'Dare la possibilità di fermarsi',seen:'Accetta richieste di chiarimento e l’eventuale decisione di non approfondire un tema. Chiedi il consenso prima di eventuali registrazioni.',care:'Quando la situazione esce dalle competenze del Tarologo è necessario orientare verso professionisti qualificati.'}
 ];const v=areas[chosen];
 return `<section class="arc19-experience arc24-experience arc25-experience arc25-room" aria-label="Preparare l'incontro">
 <div class="arc19-ex-head"><small>LEZIONE 41 · L’ACCOGLIENZA</small><h3>Prima di aprire il mazzo</h3><p>La preparazione comincia da ciò che una persona vede e sente entrando. Esamina quattro aspetti della stanza e del colloquio.</p></div>
 <div class="arc25-room-grid"><nav aria-label="Aspetti da preparare">${areas.map((x,k)=>`<button type="button" data-arc25-room="${k}" aria-pressed="${k===chosen}" class="${k===chosen?'current':''}">${X(x.name)}</button>`).join('')}</nav><div class="arc25-room-detail"><h4>${X(v.title)}</h4><p>${X(v.seen)}</p><p>${X(v.care)}</p><label class="arc20-note">Come organizzeresti questo aspetto?<textarea rows="3" data-studio-field="arc25RoomNote${chosen}" placeholder="Una scelta concreta per preparare l'incontro">${X(p['arc25RoomNote'+chosen]||'')}</textarea></label></div></div>
 <div class="arc24-tool-row"><button type="button" data-arc24-launch="tavolo">Apri il Tavolo originale</button></div><p class="arc24-tool-hint">Prepara lo spazio senza collocare preventivamente le carte nei gruppi P/N/T. Per la Mappa viva occorrerà una classificazione effettiva.</p>
 </section>`;
}
MODS[41]=arcano41;
host.addEventListener('click',e=>{if(U.lesson!==41)return;const b=e.target.closest('[data-arc25-room]');if(!b)return;saveSection(41,{arc25Room:clip(+b.dataset.arc25Room,0,3)});arc19Refresh(41)});


/* Lezione 42 — Dal tema dichiarato alla domanda. Modulo di colloquio iniziale. */
function arcano42(){
 const p=progress(42),who=clip(Number(p.arc25Interview)||0,0,2);
 const interviews=[
  {label:'Il lavoro',request:'«Mi dici se cambierò lavoro quest’anno?»',detail:'«Ho un’offerta, ma temo di pentirmi. Vorrei capire che cosa conta per me adesso.»',direction:'Come stai vivendo la possibilità di cambiare lavoro?',caution:'Evita di scegliere al suo posto oppure di promettere l’esito della decisione.'},
  {label:'La relazione',request:'«Secondo te mi cercherà di nuovo?»',detail:'«Continuo ad aspettare un suo messaggio. Mi accorgo che questa attesa occupa molte giornate.»',direction:'Che cosa rappresenta per te l’attesa di questo contatto?',caution:'La seduta non può stabilire che cosa pensa o farà una terza persona.'},
  {label:'La famiglia',request:'«Vorrei sapere chi ha ragione in famiglia.»',detail:'«Quando parliamo tutti insieme mi sento poco ascoltato e finisco per tacere.»',direction:'Che cosa accade per te quando senti di non avere spazio nella conversazione?',caution:'Non attribuire colpe o caratteristiche agli assenti sulla base di una sola narrazione.'}
 ];const v=interviews[who];
 return `<section class="arc19-experience arc24-experience arc25-experience arc25-interview" aria-label="Tema dichiarato e domanda iniziale">
 <div class="arc19-ex-head"><small>LEZIONE 42 · PRIMA DOMANDA</small><h3>La richiesta prende forma</h3><p>Tre colloqui possibili. Leggi la prima domanda e il chiarimento successivo, poi prova a formulare una domanda che possa essere condivisa.</p></div>
 <div class="arc25-interview-tabs">${interviews.map((x,k)=>`<button type="button" data-arc25-interview="${k}" aria-pressed="${k===who}" class="${k===who?'current':''}">${X(x.label)}</button>`).join('')}</div>
 <div class="arc25-dialogue"><div><span>La richiesta iniziale</span><blockquote>${X(v.request)}</blockquote></div><div><span>Quando la persona può spiegarsi</span><blockquote>${X(v.detail)}</blockquote></div></div>
 <div class="arc25-interview-output"><p><strong>Una domanda esplorabile</strong><br>${X(v.direction)}</p><p>${X(v.caution)}</p><label class="arc20-note">Come proporresti il tema alla persona?<textarea rows="4" data-studio-field="arc25InterviewQuestion${who}" placeholder="Riformula in modo che possa confermare o correggere il tema">${X(p['arc25InterviewQuestion'+who]||'')}</textarea></label></div>
 <div class="arc24-tool-row"><button type="button" data-arc24-launch="tavolo">Passa al Tavolo</button><button type="button" class="arc24-secondary" data-arc24-launch="classificazione">Classificazione P/N/T</button></div><p class="arc24-tool-hint">Il tema di questo esempio non viene inserito nella seduta. Quando lavori con una persona reale, concorda con lei il tema prima della classificazione.</p>
 </section>`;
}
MODS[42]=arcano42;
host.addEventListener('click',e=>{if(U.lesson!==42)return;const b=e.target.closest('[data-arc25-interview]');if(!b)return;saveSection(42,{arc25Interview:clip(+b.dataset.arc25Interview,0,2)});arc19Refresh(42)});


/* 2.45 — Lezioni 33–42: laboratori basati su osservazione, ipotesi, alternative e verifica.
   Sono moduli del corso. NON modificano i dati delle sedute nel Laboratorio originale. */
const C245_NODES=JSON.parse(document.getElementById('native-archetypes').textContent);
const c245S=(id)=>progress(id)||{};
function c245Field(id,key,label,hint,rows=3){return `<label class="c245-field"><strong>${X(label)}</strong><textarea rows="${rows}" data-studio-field="${X(key)}" placeholder="${X(hint)}">${X(c245S(id)[key]||'')}</textarea></label>`;}
function c245End(id,keys,feedback,extra=''){
 const p=c245S(id),revealed=!!p.c245Reveal;
 return `<div class="c245-end"><button type="button" class="c245-review" data-c245="reveal">Apri il confronto ragionato</button></div>
 <p class="c245-notice" role="status" data-c245-message hidden></p>
 ${revealed?`<div class="c245-feedback" role="region" aria-label="Confronto metodologico"><h4>Confronto e possibilità di revisione</h4>${feedback}${extra}</div>`:''}`;
}
function c245Cards(id,labels=['Prima carta','Seconda carta','Terza carta (facoltativa)']){
 const p=c245S(id),a=p.c245Slots||{a:'',b:'',c:''};
 return `<div class="c245-selectrow">${['a','b','c'].map((slot,i)=>`<label><span>${labels[i]}</span><select data-c245="card" data-slot="${slot}" aria-label="${labels[i]}"><option value="">${i===2?'Nessuna terza carta':'Scegli un Arcano'}</option>${NAMES.map((n,k)=>`<option value="${k}" ${String(a[slot])===String(k)?'selected':''}>${X(n)}</option>`).join('')}</select></label>`).join('')}</div>
 <div class="c245-deck">${['a','b','c'].map(slot=>a[slot]!==''&&a[slot]!==undefined?`<figure>${quickCard(Number(a[slot]))}<figcaption>${X(NAMES[Number(a[slot])])}</figcaption></figure>`:'').join('')}</div>`;
}
function c245Theory(id,kind,heading,lead,content,criteria,tip=''){
 return moduleShell(id,activityHead(heading,lead,kind)+`<div class="c245-work">${content}${c245End(id,[],criteria)}</div>`,tip||'I casi sono costruiti per apprendere il metodo: non sono valutazioni cliniche né resoconti di sedute effettivamente svolte.');
}
function c245Stars(items){return `<details class="c245-resources" id="course252-atelier-resources"><summary>Consulta le Stelle originali del Laboratorio (facoltativo)</summary><div>${items.map(v=>`<button type="button" data-arc24-star="${v[1]}" data-arc24-cards="${v[2]}">${X(v[0])}</button>`).join('')}</div><small>Le corrispondenze tra carte e nuclei sono piste di studio; la loro attivazione in seduta richiede riscontri.</small></details>`;}
MODS[33]=()=>c245Theory(33,'Confronto libero','Coppie e terne: dalla descrizione al collegamento','Scegli due Arcani qualsiasi, e facoltativamente un terzo. Non attribuire loro una polarità: la selezione P/N/T compete al Postulante.',
 c245Cards(33)+c245Field(33,'c245Observe','1. Particolari che posso descrivere','Nelle immagini vedo…: gesti, oggetti, distanza, direzione degli sguardi…')+c245Field(33,'c245Hypothesis','2. Un nesso possibile, non un responso','Il contrasto potrebbe far emergere un tema di…')+c245Field(33,'c245Alternative','3. Una lettura alternativa','Un’altra persona potrebbe vedere…')+c245Field(33,'c245Question','4. Una domanda che permetta di smentirti','Come chiederesti alla persona che cosa l’ha spinta ad accostare queste carte?'),
 '<p>Un rapporto fra immagini non ha una direzione unica. Matto e Imperatore possono essere avvertiti come contrasto fra libertà e struttura, ma anche come due forme di responsabilità. Una terza carta può arricchire il confronto oppure introdurre rumore: va motivata con parole effettivamente ascoltate.</p><p>Verifica: hai separato ciò che <em>vedi</em>, ciò che <em>ipotizzi</em> e ciò che <em>la persona potrebbe negare</em>? Nelle tue domande evita di assumere che la coppia sia un conflitto.</p>');

const C245_ROUTE=[
 {n:'Il Bagatto',card:1,act:'Incontra le possibilità dell’azione e i propri strumenti.'},
 {n:'La Papessa',card:2,act:'Si confronta con un sapere che chiede ascolto e tempo.'},
 {n:'La Ruota della Fortuna',card:10,act:'Osserva mutamento, imprevisto e instabilità delle condizioni.'},
 {n:'L’Appeso',card:12,act:'Sperimenta la sospensione e un diverso punto di vista.'},
 {n:'La Temperanza',card:14,act:'Incontra un passaggio misurato e la comunicazione fra elementi.'},
 {n:'Il Mondo',card:21,act:'Riconosce una forma di compimento che non nega nuovi inizi.'}
];
MODS[34]=()=>{
 const id=34,p=c245S(id),order=Array.isArray(p.c245Order)&&p.c245Order.length===6?p.c245Order:[2,0,4,1,5,3];
 const content=`<p class="c245-prompt">Ricostruisci la sequenza dei sei incontri nel <em>Viaggio del Matto</em>. È una sequenza narrativa del libro, non una scala che ogni Postulante debba attraversare.</p>
 <div class="c245-order">${order.map((idx,k)=>`<div class="c245-orderitem"><span class="c245-n">${k+1}</span><img src="${cardImg(C245_ROUTE[idx].card)}" alt=""><div><strong>${X(C245_ROUTE[idx].n)}</strong><small>${X(C245_ROUTE[idx].act)}</small></div><button type="button" data-c245="move" data-index="${k}" data-direction="-1" ${k===0?'disabled':''} aria-label="Sposta ${X(C245_ROUTE[idx].n)} sopra">↑</button><button type="button" data-c245="move" data-index="${k}" data-direction="1" ${k===order.length-1?'disabled':''} aria-label="Sposta ${X(C245_ROUTE[idx].n)} sotto">↓</button></div>`).join('')}</div>
 ${c245Field(id,'c245Rationale','1. Motiva due passaggi consecutivi','Quale trasformazione del racconto mette in relazione queste due scene?')}
 ${c245Field(id,'c245Alternative','2. Inventa un ordine diverso per un racconto personale','Se una persona partisse dal Mondo e tornasse all’Appeso, quale domanda le faresti senza considerarla in errore?')}`;
 return c245Theory(id,'Sequenza narrativa','Il sentiero del Matto: ordine e libertà','Metti in ordine le scene secondo la progressione del libro. Poi distingui la trama dell’autore dall’ordine scelto da una persona durante una seduta.',content,
 '<p>Nel racconto l’ordine iconografico degli incontri è: <strong>Bagatto → Papessa → Ruota della Fortuna → Appeso → Temperanza → Mondo</strong>. La corrispondenza con questa sequenza serve a conoscere la struttura del libro, non a fissare stadi obbligatori di sviluppo psicologico.</p><p>Un racconto personale può partire da qualunque carta e tornare sui propri passi. La tua seconda risposta deve lasciare spazio a questa libertà.</p>');
};
const C245_LUNA=[
 {polar:'Positiva',story:'«Quando guardo questa Luna mi ricordo di quando camminavo sul mare di sera. Mi sentivo libero, come se finalmente potessi ascoltarmi.»',comment:'Il vissuto di libertà è dichiarato. Non serve attribuirgli un significato inconscio prima di chiedere che cosa della scena lo richiami.'},
 {polar:'Negativa',story:'«I due animali mi fanno sentire osservata e il buio mi mette a disagio. Preferisco non fermarmi su questa carta.»',comment:'Il disagio e il limite a parlare sono espliciti. È necessario rispettare la scelta di fermarsi: una domanda non deve diventare una pressione.'},
 {polar:'Neutra',story:'«Vedo due animali e una vasca d’acqua. Non mi suscita niente di particolare, e oggi non ho altro da dire.»',comment:'L’assenza di particolare risonanza non è un sintomo da scoprire. La neutralità può essere lasciata tale.'}
];
MODS[35]=()=>{
 const id=35,p=c245S(id),v=Number(p.c245Case||0),s=C245_LUNA[v],k='c245Question'+v;
 return c245Theory(id,'Ascolto differenziale','Una Luna, tre esperienze','Tre persone immaginarie classificano liberamente la stessa carta. Le loro parole, non il significato tradizionale, orientano le domande.',
 `<div class="c245-tabs" role="group" aria-label="Prospettiva della Luna">${C245_LUNA.map((x,i)=>`<button type="button" data-c245="case" data-value="${i}" aria-pressed="${v===i}" class="${v===i?'current':''}">${x.polar}</button>`).join('')}</div>
 <div class="c245-scene"><img src="${cardImg(18)}" alt="La Luna, Arcano XVIII"><div><small>Polarità scelta dalla persona · ${s.polar}</small><blockquote>${X(s.story)}</blockquote></div></div>
 ${c245Field(id,k,'1. La tua prima domanda, senza suggerimenti','Quale particolare descritto dalla persona vorresti approfondire?')}
 ${c245Field(id,'c245Boundary'+v,'2. Una risposta alternativa che sapresti accettare','Come reagiresti se la persona non volesse approfondire?')}`,
 `<p>${X(s.comment)}</p><p><strong>Controllo:</strong> la domanda che hai scritto resta accettabile anche se il Postulante non riconosce la tua ipotesi? Se hai aggiunto una causa non nominata, prova a riformulare.</p>`);
};
MODS[36]=()=>c245Theory(36,'Ipotesi e smentita','Persona e Ombra: l’ipotesi non è la persona','In una stessa narrazione possono comparire un ruolo dichiarato e un disagio non ancora compreso. Non far coincidere automaticamente i due con un conflitto.',
 `<blockquote class="c245-case">«Al lavoro sono sempre quello che decide; mi viene naturale. Davanti al Diavolo, però, questa immagine mi irrita e non so dire perché.»</blockquote>
 ${c245Field(36,'c245Evidence','1. Quali dati sono effettivamente presenti?','Distingui le parole del Postulante dalle carte e dai gesti osservati.')}
 ${c245Field(36,'c245Hypothesis','2. Una domanda sul ruolo senza attribuire un tratto','Come cambia il tuo ruolo nelle situazioni che hai citato?')}
 ${c245Field(36,'c245Other','3. Quale spiegazione diversa resta possibile?','Disagio iconografico, esperienza particolare, assenza di collegamento…')}
 ${c245Stars([['Stella della Persona','persona','4,8,5,1'],['Stella dell’Ombra','ombra','15,18,16']])}`,
 '<p>La Persona, nel lessico junghiano studiato, riguarda il rapporto fra ruolo e presentazione sociale; l’Ombra riguarda aspetti poco riconosciuti o scomodi. Ma il solo fatto che una carta provochi irritazione non dimostra che una persona reprima un contenuto specifico.</p><p>Una restituzione prudente potrebbe essere: «Hai descritto un ruolo in cui ti senti a tuo agio e, separatamente, un’immagine che ti irrita. Vedi tu un legame fra le due esperienze, oppure sono cose diverse?».</p>');
MODS[37]=()=>c245Theory(37,'Relazioni archetipiche','Grande Madre, Padre e Fanciullo nello stesso racconto','Tre funzioni, non tre identità anagrafiche. Usa una sola storia per esplorare sostegno, limite e possibilità di crescita.',
 `<blockquote class="c245-case">«Vorrei provare a fare qualcosa da solo. Le persone vicine mi aiutano molto, ma ho paura di deluderle se prendo una strada diversa.»</blockquote>
 ${c245Field(37,'c245Mother','1. Grande Madre · sostegno e autonomia','Che cosa ricevi da quel sostegno e che cosa vorresti poter fare autonomamente?')}
 ${c245Field(37,'c245Father','2. Padre · confini e responsabilità','Quali limiti senti come protezione, e quali invece ti pesano?')}
 ${c245Field(37,'c245Child','3. Fanciullo · inizio e possibilità','Quale piccolo tentativo vorresti esplorare senza doverlo già riuscire?')}
 ${c245Stars([['Stella della Grande Madre','madre','3,17,18,2'],['Stella del Padre','padre','4,8,5'],['Stella del Fanciullo','fanciullo','0,19']])}`,
 '<p>Questi nuclei non corrispondono automaticamente a madre, padre o figli reali. Una stessa persona può raccontare un bisogno di protezione e un desiderio di autonomia senza che ci sia una contraddizione da risolvere.</p><p>Confronta le tre domande: sono diverse? Consentono tutte un dissenso? Hai evitato di attribuire responsabilità familiari non dichiarate?</p>');
MODS[38]=()=>c245Theory(38,'Scelta interpretativa','Guida e azione davanti a un ostacolo','Qui non c’è un unico nucleo da individuare. Il racconto contiene sia un orientamento richiesto sia un’iniziativa possibile.',
 `<blockquote class="c245-case">«So cosa vorrei iniziare, ma continuo a chiedere consigli. Uno mi dice di buttarmi, un altro di aspettare. Intanto non faccio nulla.»</blockquote>
 ${c245Field(38,'c245Fact','1. Quale elemento del racconto ti fa scegliere la tua prima pista?','Cita una frase precisa, non un’impressione sul carattere.')}
 ${c245Field(38,'c245Guide','2. Che domanda porresti seguendo il Vecchio Saggio?','Che cosa ti aiuterebbe a distinguere un consiglio utile da uno che ti confonde?')}
 ${c245Field(38,'c245Hero','3. Che domanda porresti seguendo l’Eroe?','Quale iniziativa concreta senti tua, anche piccola?')}
 ${c245Stars([['Stella del Vecchio Saggio','saggio','9'],['Stella dell’Eroe','eroe','7,11']])}`,
 '<p>Il Vecchio Saggio è un linguaggio utile per esplorare guida, tempo e discernimento; l’Eroe per l’iniziativa e l’impegno. Non trasformare l’una nella soluzione dell’altra.</p><p>La sequenza di domande deve restare modificabile: un bisogno di consiglio può essere già un atto di responsabilità; agire subito non è sempre il passo migliore.</p>');
MODS[39]=()=>c245Theory(39,'Conflitto non risolto','Eros e Logos: ascoltare senza armonizzare a forza','Le esigenze possono restare in tensione. Il tuo lavoro è renderle dicibili, non costruire a priori una riconciliazione.',
 `<blockquote class="c245-case">«Vorrei essere vicino a questa persona, ma appena dobbiamo prendere una decisione importante ho bisogno di fermarmi e mettere le cose in ordine. Lei pensa che io mi allontani.»</blockquote>
 ${c245Field(39,'c245Eros','1. Quali parole parlano di legame e vicinanza?','Riporta il desiderio dichiarato, senza aggiungere motivazioni nascoste.')}
 ${c245Field(39,'c245Logos','2. Quali parole riguardano forma, criteri e decisione?','Quale necessità viene nominata esplicitamente?')}
 ${c245Field(39,'c245Risk','3. Quale punto rimane non verificato?','Che cosa potrebbe dire l’altra persona? Che cosa non sappiamo?')}
 ${c245Field(39,'c245Question','4. Quale domanda permette di esplorare entrambe le esigenze?','Che cosa accade per te quando desideri vicinanza e nello stesso tempo hai bisogno di fermarti?')}
 ${c245Stars([['Stella di Eros','eros','6,14,3,17'],['Stella di Logos','logos','5,4,8,19']])}`,
 '<p>L’ipotesi archetipica non sostituisce le parole della persona né consente di parlare al posto dell’interlocutore assente.</p><p>Una restituzione non deve promettere equilibrio: può limitarsi a riconoscere che vicinanza e chiarezza sono entrambe richieste, e chiedere se la persona le vive davvero come in conflitto.</p>');
MODS[40]=()=>{
 const id=40,p=c245S(id),idx=Math.max(0,Math.min(C245_NODES.length-1,Number(p.c245Node||0))),n=C245_NODES[idx],core=C245_NODES.slice(0,12),extra=C245_NODES.slice(12);
 const nodeOptions=(arr,start)=>arr.map((v,k)=>`<option value="${start+k}" ${idx===start+k?'selected':''}>${X(v.name)}</option>`).join('');
 const content=`<p class="c245-prompt">Consulta tutti i dodici nuclei principali del repertorio presente nell’app. Gli ulteriori nove sono accessibili separatamente: non vengono confusi con i nuclei di partenza.</p>
 <label class="c245-choose"><span>Nucleo da studiare</span><select data-c245="node"><optgroup label="Dodici nuclei principali">${nodeOptions(core,0)}</optgroup><optgroup label="Ulteriori nove nuclei">${nodeOptions(extra,12)}</optgroup></select></label>
 <div class="c245-nodeview"><h4>${X(n.name)}</h4><p>${X(n.function)}</p><div class="c245-deck">${n.cards.slice(0,6).map(k=>`<figure>${quickCard(k)}<figcaption>${X(NAMES[k])}</figcaption></figure>`).join('')}</div></div>
 ${c245Field(id,'c245Signal'+idx,'1. Quale segnale servirebbe per considerare pertinente il nucleo?','Una scelta P/N/T documentata e una motivazione effettivamente ascoltata…')}
 ${c245Field(id,'c245Alternative'+idx,'2. Quale interpretazione alternativa resta possibile?','Il dettaglio potrebbe indicare un’altra esperienza, o nessuna particolare risonanza…')}
 ${c245Field(id,'c245Question'+idx,'3. Una domanda verificabile','Quale particolare dell’immagine ti ha portato a pensarci?')}
 <p class="c245-tiny">Le carte raffigurate sono quelle associate al nucleo nel repertorio del corso. Non indicano, da sole, che il nucleo sia «attivato» in una persona.</p>`;
 return c245Theory(id,'Repertorio completo','I dodici nuclei e gli ulteriori archetipi','Distingui i nomi del repertorio, le carte pertinenti e i segnali che solo una conversazione può fornire.',content,
 `<p><strong>${X(n.name)}</strong> — ${X(n.function)} Il repertorio organizza la consultazione; non trasforma la numerosità delle carte in un risultato psicometrico.</p><p>La differenza fondamentale: una carta <em>pertinente</em> al nucleo non è automaticamente un dato che conferma la tua ipotesi. Devono restare separati: carta osservata, scelta P/N/T riferita dalla persona, motivazione e ipotesi.</p>`);
};
const C245_CHECKS=[
 'Spazio e illuminazione permettono di osservare tutte le immagini.',
 'Tempo, pause e possibilità di interrompere sono stati spiegati.',
 'Ruoli, limiti non predittivi e non diagnostici del metodo sono chiariti.',
 'Consenso agli appunti/registrazioni, riservatezza e richieste di aiuto sono affrontati.'
];
MODS[41]=()=>{
 const id=41,p=c245S(id),done=p.c245Checks||{};
 const content=`<fieldset class="c245-checks"><legend>Preparazione della seduta · checklist personale</legend>${C245_CHECKS.map((x,k)=>`<label><input type="checkbox" data-c245="check" data-index="${k}" ${done[k]?'checked':''}><span>${X(x)}</span></label>`).join('')}</fieldset>
 <blockquote class="c245-case">Una persona entra, osserva le carte e chiede: «Mi dirai se la mia decisione è quella giusta?»</blockquote>
 ${c245Field(id,'c245Welcome','1. Come presenteresti il lavoro in parole semplici?','Spiega le 22 immagini e la scelta personale P/N/T, senza promettere una risposta sul futuro.')}
 ${c245Field(id,'c245Consent','2. Quali libertà e limiti vuoi esplicitare prima di iniziare?','Possibilità di non rispondere, fermarsi, chiarire la riservatezza e il consenso alle annotazioni.')}`;
 return c245Theory(id,'Preparazione concreta','Accoglienza e alleanza prima delle carte','Controlla il setting, il linguaggio, il consenso e i limiti. Segna la checklist solo dopo aver verificato ciò che avresti predisposto.',content,
 '<p>Una possibile apertura: «Le immagini non prevedono cosa succederà. Le osserviamo insieme per esplorare le impressioni e i collegamenti che senti significativi. Puoi scegliere di non rispondere e fermarti in qualunque momento».</p><p>La checklist non certifica che una seduta reale sia pronta: serve a riconoscere le condizioni ancora da organizzare. Se emergono bisogni clinici o rischi, la priorità è tutelare la persona e indirizzarla a figure competenti.</p>');
};
const C245_INTERVIEWS=[
 {label:'Il lavoro',req:'«Mi dici se cambierò lavoro quest’anno?»',reply:'«Ho un’offerta, ma temo di pentirmi. Vorrei capire che cosa conta per me adesso.»',possible:'«Mi hai parlato dell’offerta e del timore di pentirti. Quale aspetto della scelta vorresti esplorare?»'},
 {label:'La relazione',req:'«Secondo te mi cercherà di nuovo?»',reply:'«Continuo ad aspettare un suo messaggio. Questa attesa occupa quasi tutte le giornate.»',possible:'«L’attesa sembra avere un peso importante per te. Ti andrebbe di partire da quello che stai vivendo?»'},
 {label:'La famiglia',req:'«Vorrei sapere chi ha ragione in famiglia.»',reply:'«Quando parliamo tutti insieme mi sento poco ascoltato e finisco per tacere.»',possible:'«Hai raccontato che nelle conversazioni familiari ti senti poco ascoltato. Vorresti esplorare quel momento?»'}
];
MODS[42]=()=>{
 const id=42,p=c245S(id),caseId=Math.max(0,Math.min(2,Number(p.c245Case||0))),v=C245_INTERVIEWS[caseId];
 const content=`<div class="c245-tabs" role="group" aria-label="Caso da esplorare">${C245_INTERVIEWS.map((x,k)=>`<button data-c245="case" type="button" data-value="${k}" aria-pressed="${k===caseId}" class="${k===caseId?'current':''}">${X(x.label)}</button>`).join('')}</div>
 <blockquote class="c245-case"><strong>Richiesta iniziale</strong> ${X(v.req)}</blockquote>
 ${c245Field(id,'c245Opening'+caseId,'1. La tua prima domanda non predittiva','Parti dalla richiesta senza rimproverarla e senza anticipare la causa.')}
 <button type="button" class="c245-review c245-secondary" data-c245="clarify">${p.c245Detail?'Chiarimento ascoltato ✓':'Ascolta il chiarimento della persona'}</button>
 ${p.c245Detail?`<div class="c245-scene-text"><strong>La persona precisa</strong><blockquote>${X(v.reply)}</blockquote></div>
 ${c245Field(id,'c245Reframe'+caseId,'2. Proponi una domanda di lavoro condivisa','Una frase che la persona possa confermare, correggere o rifiutare.')}
 ${c245Field(id,'c245Limits'+caseId,'3. Che cosa non puoi dedurre da questo scambio?','Una decisione futura, la volontà di un’altra persona, chi abbia ragione…')}`:''}`;
 return c245Theory(id,'Colloquio progressivo','Dalla richiesta al tema condiviso','Leggi la richiesta, apri il chiarimento della persona e confronta il modo in cui cambia la domanda di lavoro.',content,
 `<p>Una formulazione possibile è: ${X(v.possible)}</p><p>È un esempio e non una soluzione obbligata. Controlla se le tue domande evitano previsioni, attribuzioni a terzi o cause non dichiarate, e se la persona potrebbe correggerle liberamente.</p>`);
};
function c245ClearFeedback(id){
 if(!record.interactions[id])record.interactions[id]={};record.interactions[id].c245Reveal=false;
 const pane=host.querySelector('.c245-feedback');if(pane)pane.remove();
}
function c245Guard(id){
 const p=c245S(id);
 if(id===33){
  const {a,b}=p.c245Slots||{};
  if(a===''||b===''||a===undefined||b===undefined||a===b)return 'Seleziona due Arcani differenti.';
 }
 if(id===42&&!p.c245Detail)return 'Apri prima il chiarimento del Postulante.';
 return '';
}
host.addEventListener('input',e=>{
 if(U.lesson<33||U.lesson>42||!e.target.matches('[data-studio-field^="c245"]'))return;
 c245ClearFeedback(U.lesson);
});
host.addEventListener('change',e=>{
 if(U.lesson<33||U.lesson>42)return;
 const b=e.target;if(!b.matches('[data-c245]'))return;
 if(b.dataset.c245==='card'){
  const slots={a:'',b:'',c:'',...(c245S(33).c245Slots||{})};slots[b.dataset.slot]=b.value;saveSection(33,{c245Slots:slots,c245Reveal:false});arc19Refresh(33);
 }else if(b.dataset.c245==='node'){
  saveSection(40,{c245Node:Number(b.value),c245Reveal:false});arc19Refresh(40);
 }else if(b.dataset.c245==='check'){
  const checks={...(c245S(41).c245Checks||{}),[b.dataset.index]:b.checked};saveSection(41,{c245Checks:checks,c245Reveal:false});
 }
});
host.addEventListener('click',e=>{
 if(U.lesson<33||U.lesson>42)return;
 const b=e.target.closest('[data-c245]');if(!b||!host.contains(b)||b.matches('select,input'))return;
 const id=U.lesson,p=c245S(id),action=b.dataset.c245;
 if(action==='move'&&id===34){
  const order=Array.isArray(p.c245Order)&&p.c245Order.length===6?p.c245Order.slice():[2,0,4,1,5,3];
  const pos=Number(b.dataset.index),next=Math.max(0,Math.min(5,pos+Number(b.dataset.direction)));
  [order[pos],order[next]]=[order[next],order[pos]];
  saveSection(id,{c245Order:order,c245Reveal:false});arc19Refresh(id);return;
 }
 if(action==='case'&&(id===35||id===42)){
  saveSection(id,{c245Case:Number(b.dataset.value),c245Detail:false,c245Reveal:false});arc19Refresh(id);return;
 }
 if(action==='clarify'&&id===42){
  saveSection(id,{c245Detail:true,c245Reveal:false});arc19Refresh(id);return;
 }
 if(action==='reveal'){
  const error=c245Guard(id);
  if(error){const msg=host.querySelector('[data-c245-message]');if(msg){msg.textContent=error;msg.hidden=false;}return;}
  saveSection(id,{c245Reveal:true});arc19Refresh(id);return;
 }
});

/* Lezione 43 · La consegna. Modulo indipendente di ascolto e riscrittura. */
function arcano43(){
 const p=progress(43),sel=clip(Number(p.arc26Delivery)||0,0,2);
 const scripts=[
  {title:'Una consegna che lascia scegliere',words:'«Guarda le ventidue immagini. Metti fra le Positive quelle che senti vicine, fra le Negative quelle che ti creano disagio e fra le Neutre quelle verso cui non hai un’impressione precisa. Puoi cambiare idea.»',reply:'La consegna riguarda la tua impressione presente. Nessuno conosce in anticipo il gruppo giusto per una carta.',what:'Qui la classificazione appartiene alla persona.'},
  {title:'Una consegna già interpretata',words:'«Scegli le carte buone e quelle cattive. Non ti preoccupare, capirò io quali rappresentano le tue paure.»',reply:'Queste parole introducono un giudizio di valore sulle carte e promettono un’interpretazione prima dell’ascolto.',what:'Sostituisci “buone e cattive” con il modo personale di sentire le immagini.'},
  {title:'Una consegna che mette fretta',words:'«Devi collocarle senza pensarci. Non fermarti e non tornare sulle scelte, perché la prima risposta è sempre la più autentica.»',reply:'La spontaneità non richiede una corsa. La persona può osservare, esitare e ricollocare una carta.',what:'Riconosci il tempo necessario senza attribuirgli un significato automatico.'}
 ];const s=scripts[sel];
 return `<section class="arc19-experience arc26-experience" aria-label="Preparare la consegna della classificazione">
 <div class="arc19-ex-head"><small>LEZIONE 43 · LA CONSEGNA</small><h3>Le parole prima del mazzo</h3><p>Ascolta tre modi di presentare la scelta. Trova una formulazione che potresti davvero pronunciare.</p></div>
 <nav class="arc26-choices" aria-label="Formulazioni della consegna">${scripts.map((x,k)=>`<button type="button" data-arc26-delivery="${k}" aria-pressed="${k===sel}" class="${k===sel?'current':''}">${X(x.title)}</button>`).join('')}</nav>
 <blockquote>${X(s.words)}</blockquote><p>${X(s.reply)}</p><p class="arc26-question">${X(s.what)}</p>
 <label class="arc20-note">La tua consegna, in parole semplici<textarea rows="4" data-studio-field="arc26DeliveryText" placeholder="Come presenteresti P/N/T a una persona che non conosce il metodo?">${X(p.arc26DeliveryText||'')}</textarea></label>
 <div class="arc24-tool-row"><button type="button" data-arc26-scenario="emanuela" data-arc26-route="suddivisione">Vedi una classificazione completa</button><button type="button" class="arc24-secondary" data-arc24-launch="tavolo">Apri il Tavolo vuoto</button></div>
 </section>`;
}
MODS[43]=arcano43;
host.addEventListener('click',e=>{if(U.lesson!==43)return;const b=e.target.closest('[data-arc26-delivery]');if(!b)return;saveSection(43,{arc26Delivery:clip(+b.dataset.arc26Delivery,0,2)});arc19Refresh(43)});


/* Lezione 44 · Il non-giudizio. Tre momenti, tre decisioni e il loro effetto sul colloquio. */
function arcano44(){
 const p=progress(44),scene=clip(Number(p.arc26Pause)||0,0,2),chosen=p['arc26PauseReply'+scene];
 const rows=[
  {title:'Il ripensamento',card:13,story:'La persona avvicina l’Arcano senza nome alle Negative, poi lo riporta al centro. «Non sono sicura.»',choices:['«Vuol dire che ti spaventa cambiare.»','«Puoi prenderti il tempo che ti serve e scegliere il gruppo che senti più vicino.»','«Mettilo tra le Positive, perché è un simbolo di rinascita.»'],feedback:['Hai introdotto una spiegazione prima di conoscere il significato della carta per lei.','Riconosci l’incertezza e lasci la classificazione alla persona.','Il significato simbolico diventa un suggerimento di collocazione.']},
  {title:'La domanda sul significato',card:15,story:'Un Postulante indica il Diavolo. «Questa sarebbe una carta negativa, giusto?»',choices:['«Lo è sempre, anche se spesso si nasconde.»','«A te cosa comunica, guardandola adesso?»','«Se la metti nelle Negative mi sarà più facile interpretarla.»'],feedback:['La carta non ha una polarità obbligata.','Riporti l’attenzione all’esperienza della persona.','Stai orientando la scelta per comodità del Tarologo.']},
  {title:'Il silenzio',card:2,story:'Davanti alla Papessa la persona guarda il libro e tace. Dopo alcuni secondi continua a osservare.',choices:['«Hai un segreto che non vuoi rivelare?»','«Dobbiamo andare avanti subito.»','Rimani disponibile, senza interrompere il momento.'],feedback:['Il silenzio non prova l’esistenza di un segreto.','La fretta sostituisce l’osservazione con una pressione.','Lasci alla persona la possibilità di proseguire o chiedere un chiarimento.']}
 ];const r=rows[scene];
 return `<section class="arc19-experience arc26-experience" aria-label="Osservare senza orientare la scelta">
 <div class="arc19-ex-head"><small>LEZIONE 44 · IL NON-GIUDIZIO</small><h3>Quando intervenire?</h3><p>Tre brevi scene mostrano quanto possono pesare le parole del Tarologo.</p></div>
 <nav class="arc26-choices">${rows.map((x,k)=>`<button type="button" data-arc26-pause="${k}" aria-pressed="${scene===k}" class="${scene===k?'current':''}">${X(x.title)}</button>`).join('')}</nav>
 <div class="arc26-scene"><img src="${cardImg(r.card)}" alt="${X(NAMES[r.card])}"><div><blockquote>${X(r.story)}</blockquote><div class="arc26-replies">${r.choices.map((choice,k)=>`<button type="button" data-arc26-pause-reply="${k}" aria-pressed="${chosen===k}" class="${chosen===k?'current':''}">${X(choice)}</button>`).join('')}</div>${Number.isInteger(chosen)?`<p class="arc26-feedback">${X(r.feedback[chosen])}</p>`:''}</div></div>
 <label class="arc20-note">Una frase che useresti, oppure il silenzio che rispetteresti<textarea rows="3" data-studio-field="arc26NonJudgmentNote${scene}" placeholder="Una risposta breve, senza suggerire la polarità">${X(p['arc26NonJudgmentNote'+scene]||'')}</textarea></label>
 <div class="arc24-tool-row"><button type="button" data-arc26-scenario="emanuela" data-arc26-route="tavolo">Osserva il caso di Emanuela nel Tavolo</button></div></section>`;
}
MODS[44]=arcano44;
host.addEventListener('click',e=>{if(U.lesson!==44)return;const b=e.target.closest('[data-arc26-pause]');if(b){saveSection(44,{arc26Pause:clip(+b.dataset.arc26Pause,0,2)});arc19Refresh(44);return;}const a=e.target.closest('[data-arc26-pause-reply]');if(a){const n=clip(Number(progress(44).arc26Pause)||0,0,2);saveSection(44,{['arc26PauseReply'+n]:clip(+a.dataset.arc26PauseReply,0,2)});arc19Refresh(44)}});


/* Lezione 45 · Una sola Luna, tre possibili classificazioni. Ogni gruppo è parziale e dichiarato. */
function arcano45(){
 const p=progress(45),which=['P','N','T'].includes(p.arc26LunaPol)?p.arc26LunaPol:'P';
 const scenes={
  P:{name:'Luna fra le Positive',id:'luna-P',line:'«La luce mi ricorda le sere al mare. Mi sembra di conoscere questo posto.»',observe:'L’attrazione per la carta è il dato dell’esempio. In Emanuela la Luna è davvero Positiva.'},
  N:{name:'Luna fra le Negative',id:'luna-N',line:'«Questa strada non si vede bene. Mi mette a disagio.»',observe:'È una possibilità didattica. La frase non appartiene al caso pubblicato.'},
  T:{name:'Luna fra le Neutre',id:'luna-T',line:'«Noto i due animali, ma non provo nulla di particolare.»',observe:'È una possibilità didattica. La neutralità non prova una difesa o un blocco.'}
 };const s=scenes[which];
 return `<section class="arc19-experience arc26-experience" aria-label="Le tre risonanze della Luna">
 <div class="arc19-ex-head"><small>LEZIONE 45 · LE RISONANZE</small><h3>La stessa Luna, tre impressioni</h3><p>Scegli una prospettiva. Nello strumento sarà classificata soltanto la Luna. Gli altri ventuno Arcani resteranno senza gruppo.</p></div>
 <div class="arc26-moon"><img src="${cardImg(18)}" alt="XVIII La Luna, mazzo Conver"><div><nav class="arc26-choices" aria-label="Polarità della Luna">${Object.entries(scenes).map(([k,v])=>`<button type="button" data-arc26-moon="${k}" aria-pressed="${k===which}" class="${k===which?'current':''}">${X(v.name)}</button>`).join('')}</nav><blockquote>${X(s.line)}</blockquote><p>${X(s.observe)}</p><label class="arc20-note">Quale domanda useresti per approfondire questa impressione?<textarea rows="3" data-studio-field="arc26MoonQuestion${which}">${X(p['arc26MoonQuestion'+which]||'')}</textarea></label></div></div>
 <div class="arc24-tool-row"><button data-arc26-scenario="${s.id}" data-arc26-route="tavolo">Carica questa Luna nel Tavolo</button><button data-arc26-scenario="${s.id}" data-arc26-route="sessione?mappa=1" class="arc24-secondary">Vedi la Mappa viva</button><button data-arc26-scenario="${s.id}" data-arc26-route="stella:ombra" class="arc24-secondary">Stella · Ombra</button></div>
 <p class="arc24-tool-hint">Per confrontarla con una distribuzione completa potrai aprire anche Emanuela, dove la Luna si trova fra dieci carte Positive.</p><div class="arc24-tool-row"><button data-arc26-scenario="emanuela" data-arc26-route="tavolo" class="arc24-secondary">Confronta con Emanuela</button></div></section>`;
}
MODS[45]=arcano45;
host.addEventListener('click',e=>{if(U.lesson!==45)return;const b=e.target.closest('[data-arc26-moon]');if(!b)return;saveSection(45,{arc26LunaPol:b.dataset.arc26Moon});arc19Refresh(45)});


/* Lezione 46 · Il fascicolo reale Emanuela incontra lo strumento originale e la seduta didattica già esistente. */
const arc26Original46=MODS[46];
function arcano46(){
 const p=progress(46),which=['P','N','T'].includes(p.arc26CaseGroup)?p.arc26CaseGroup:'P';
 const items={P:S11_CASE.P,N:S11_CASE.N,T:S11_CASE.T};
 return `<section class="arc19-experience arc26-experience" aria-label="I gruppi P N T di Emanuela">
 <div class="arc19-ex-head"><small>LEZIONE 46 · CLASSIFICAZIONE COMPLETA</small><h3>Il Tavolo di Emanuela</h3><p>Le collocazioni sono quelle riportate nei manuali. Scegli un gruppo da osservare, poi apri la stessa classificazione negli strumenti originali.</p></div>
 <nav class="arc26-choices">${[['P','Positive · 10'],['N','Negative · 5'],['T','Neutre · 7']].map(([k,v])=>`<button type="button" data-arc26-group="${k}" aria-pressed="${which===k}" class="${which===k?'current':''}">${v}</button>`).join('')}</nav>
 <div class="arc26-case-cards">${items[which].map(id=>`<figure><img src="${cardImg(id)}" alt="${X(NAMES[id])}"><figcaption>${X(NAMES[id])}</figcaption></figure>`).join('')}</div>
 <div class="arc24-tool-row"><button type="button" data-arc26-scenario="emanuela" data-arc26-route="tavolo">Apri Tavolo con 22 carte classificate</button><button type="button" data-arc26-scenario="emanuela" data-arc26-route="sessione?mappa=1" class="arc24-secondary">Mappa viva dello stesso caso</button><button type="button" data-arc26-scenario="emanuela" data-arc26-route="stella:padre" class="arc24-secondary">Stella · Padre</button></div>
 <label class="arc20-note">Una domanda nata dalla distribuzione<textarea rows="4" data-studio-field="arc26EmanuelaReading" placeholder="Cita le carte, poi formula una domanda che Emanuela potrebbe verificare">${X(p.arc26EmanuelaReading||'')}</textarea></label>
 </section><details class="arc26-existing"><summary>Segui la seduta guidata, una scelta alla volta</summary>${arc26Original46({id:46})}</details>`;
}
MODS[46]=arcano46;
host.addEventListener('click',e=>{if(U.lesson!==46)return;const b=e.target.closest('[data-arc26-group]');if(!b)return;saveSection(46,{arc26CaseGroup:b.dataset.arc26Group});arc19Refresh(46)});


/* Lezione 47 · Il registro osservativo distingue gesto narrato e collocazione documentata. */
const arc26Original47=MODS[47];
function arcano47(){
 const p=progress(47),step=clip(Number(p.arc26Observation)||0,0,2),scenes=[
  {name:'Un momento davanti al Carro',id:7,group:'N',gesture:'Nella ricostruzione la figura distoglie brevemente lo sguardo.',separate:'Il Carro è Negativo nel caso pubblicato. Il gesto è un elemento della esercitazione, non del manuale.',ask:'Che cosa stavi osservando quando ti sei fermata?'},
  {name:'La Luna e lo sguardo',id:18,group:'P',gesture:'Nella scena l’avatar si avvicina all’immagine e ne segue i particolari.',separate:'La Luna è Positiva nel caso pubblicato. Non possiamo dedurre dalla scena perché Emanuela l’abbia scelta.',ask:'Quale particolare ti ha colpita di questa carta?'},
  {name:'Il tempo dell’Imperatore',id:4,group:'T',gesture:'La scena mostra una pausa davanti alla figura seduta.',separate:'L’Imperatore è Neutro nel manuale. Non esiste una durata misurata della pausa originale.',ask:'Che impressione ti lascia l’Imperatore guardandolo adesso?'}
 ];const s=scenes[step];
 return `<section class="arc19-experience arc26-experience" aria-label="Descrivere prima di interpretare">
 <div class="arc19-ex-head"><small>LEZIONE 47 · I GESTI NEL CONTESTO</small><h3>Che cosa sappiamo davvero?</h3><p>Tre momenti ricostruiti permettono di distinguere la classificazione pubblicata dai movimenti osservati nella esercitazione.</p></div>
 <nav class="arc26-choices">${scenes.map((v,k)=>`<button type="button" data-arc26-observation="${k}" aria-pressed="${step===k}" class="${step===k?'current':''}">${X(v.name)}</button>`).join('')}</nav>
 <div class="arc26-scene"><img src="${cardImg(s.id)}" alt="${X(NAMES[s.id])}"><div><h4>${X(NAMES[s.id])} · ${X(s.group)}</h4><p>${X(s.gesture)}</p><p class="arc26-feedback">${X(s.separate)}</p><blockquote>«${X(s.ask)}»</blockquote><label class="arc20-note">Appunto osservativo, senza attribuire un'intenzione<textarea rows="3" data-studio-field="arc26ObservationNote${step}" placeholder="Vedo …; non so ancora …">${X(p['arc26ObservationNote'+step]||'')}</textarea></label></div></div>
 <div class="arc24-tool-row"><button type="button" data-arc26-scenario="emanuela" data-arc26-route="tavolo">Tavolo · Emanuela</button><button type="button" data-arc26-scenario="emanuela" data-arc26-route="sessione?mappa=1" class="arc24-secondary">Mappa viva · Emanuela</button><button type="button" data-arc26-scenario="emanuela" data-arc26-route="stella:persona" class="arc24-secondary">Stella · Persona</button></div>
 </section><details class="arc26-existing"><summary>Rivedi il laboratorio sui segnali non verbali</summary>${arc26Original47({id:47})}</details>`;
}
MODS[47]=arcano47;
host.addEventListener('click',e=>{if(U.lesson!==47)return;const b=e.target.closest('[data-arc26-observation]');if(!b)return;saveSection(47,{arc26Observation:clip(+b.dataset.arc26Observation,0,2)});arc19Refresh(47)});


/* Lezione 48 · Cartella delle risorse. Selezione aperta di due carte Positive del caso. */
function arcano48(){
 const p=progress(48),saved=Array.isArray(p.arc27PositivePairs)?p.arc27PositivePairs:[];
 const selected=saved.filter(id=>S11_CASE.P.includes(id)).slice(0,2);
 const labels={21:'Mondo',19:'Sole',10:'Ruota della Fortuna',18:'Luna',17:'Stella',14:'Temperanza',3:'Imperatrice',6:'Innamorato',8:'Giustizia',1:'Bagatto'};
 return `<section class="arc19-experience arc26-experience arc27-experience" aria-label="Carte Positive e risorse">
  <header class="arc19-ex-head"><small>LEZIONE 48 · LE POSITIVE</small><h3>Due carte, una domanda da ascoltare</h3><p>Scegli fino a due immagini fra le dieci Positive di Emanuela. Osserva che cosa le avvicina e che cosa le rende diverse.</p></header>
  <div class="arc27-positive-grid">${S11_CASE.P.map(id=>`<button type="button" class="arc27-tile ${selected.includes(id)?'picked':''}" data-arc27-pick="${id}" aria-pressed="${selected.includes(id)}"><img src="${cardImg(id)}" alt="${X(NAMES[id])}"><span>${X(labels[id]||NAMES[id])}</span></button>`).join('')}</div>
  <div class="arc27-reading"><strong>${selected.length===2?'Osserva le due immagini insieme':selected.length===1?'Hai scelto una carta':'Parti da un particolare'}</strong><p>${selected.length===2?'Guarda la postura, la direzione dello sguardo e gli oggetti che le figure tengono in mano. Quale dettaglio vorresti far descrivere a Emanuela?':selected.length===1?'Scegli una seconda figura, possibilmente diversa per gesti o ambiente.':'Le carte sono già collocate fra le Positive. La ragione personale della scelta va raccolta attraverso una domanda.'}</p></div>
  <label class="arc20-note">Una domanda sulle risorse, formulata senza anticipare una risposta<textarea data-studio-field="arc27PositiveQuestion" rows="3" placeholder="Quale particolare di queste immagini senti più vicino?">${X(p.arc27PositiveQuestion||'')}</textarea></label>
  <div class="arc24-tool-row"><button type="button" data-arc26-scenario="emanuela" data-arc26-route="tavolo">Apri le 22 carte sul Tavolo</button><button type="button" class="arc24-secondary" data-arc26-scenario="emanuela" data-arc26-route="sessione?mappa=1">Osserva i nuclei nella Mappa viva</button></div>
 </section>`;
}
MODS[48]=arcano48;
host.addEventListener('click',e=>{
 if(U.lesson!==48)return;
 const b=e.target.closest('[data-arc27-pick]');if(!b)return;
 const id=Number(b.dataset.arc27Pick);if(!S11_CASE.P.includes(id))return;
 const previous=Array.isArray(progress(48).arc27PositivePairs)?progress(48).arc27PositivePairs.filter(x=>S11_CASE.P.includes(x)).slice(0,2):[];
 const next=previous.includes(id)?previous.filter(x=>x!==id):previous.length===2?[previous[1],id]:[...previous,id];
 saveSection(48,{arc27PositivePairs:next});arc19Refresh(48);
});


/* Lezione 49 · Una domanda per ciascuna delle cinque Negative. */
function arcano49(){
 const p=progress(49),ids=S11_CASE.N;
 const active=ids.includes(Number(p.arc27NegativeCard))?Number(p.arc27NegativeCard):ids[0];
 const situations={
  20:{subject:'Il richiamo',point:'L’angelo e i personaggi che alzano il capo.',open:'Quale parte del Giudizio ti colpisce di più?',leading:'Temi di essere giudicata dagli altri?',second:'Che cosa ti fa pensare la figura in alto?'},
  5:{subject:'La relazione',point:'Il Papa e le due figure davanti a lui.',open:'Come immagini il rapporto fra questi personaggi?',leading:'Ti ha infastidito una figura autoritaria?',second:'Quale gesto del Papa noti per primo?'},
  16:{subject:'La rottura',point:'La sommità della costruzione e i personaggi alla base.',open:'Che cosa sta accadendo in questa immagine, secondo te?',leading:'Hai subito un crollo nella tua vita?',second:'Dove si posa per primo il tuo sguardo?'},
  7:{subject:'La direzione',point:'Il conducente e i due animali del Carro.',open:'Che impressione ti dà il modo in cui procede il carro?',leading:'Hai paura di perdere il controllo?',second:'Quale parte del movimento noti?'},
  15:{subject:'Il vincolo',point:'Le corde e le figure ai lati del Diavolo.',open:'Che cosa osservi nel legame fra queste figure?',leading:'Ti senti intrappolata in una relazione?',second:'Che cosa fanno le mani delle figure?'}
 };
 const s=situations[active],choice=p['arc27Question'+active];
 const variants=[s.open,s.leading,s.second];
 return `<section class="arc19-experience arc26-experience arc27-experience" aria-label="Intervista sulle Negative">
  <header class="arc19-ex-head"><small>LEZIONE 49 · LE NEGATIVE</small><h3>Una domanda prima dell'ipotesi</h3><p>Le cinque polarità provengono dal caso pubblicato. Scegli una carta e valuta come avviare il colloquio.</p></header>
  <nav class="arc26-choices">${ids.map(id=>`<button type="button" data-arc27-negative="${id}" aria-pressed="${active===id}" class="${active===id?'current':''}">${X(NAMES[id])}</button>`).join('')}</nav>
  <div class="arc26-scene"><img src="${cardImg(active)}" alt="${X(NAMES[active])}"><div><h4>${X(s.subject)}</h4><p>${X(s.point)}</p><p>Quale domanda permette di ascoltare una possibile ragione della collocazione?</p><div class="arc26-replies">${variants.map((v,i)=>`<button type="button" class="${choice===i?'current':''}" data-arc27-question="${i}">${X(v)}</button>`).join('')}</div></div></div>
  ${choice!==undefined?`<p class="arc26-feedback">${choice===1?'La domanda introduce una causa che Emanuela non ha dichiarato. Preferisci iniziare dal particolare visibile.':'Questa domanda lascia alla persona la possibilità di descrivere la scena con parole proprie.'}</p>`:''}
  <label class="arc20-note">Quale risposta ascolteresti prima di formulare un'ipotesi?<textarea rows="3" data-studio-field="arc27NegativeNote${active}" placeholder="Annota una possibile risposta, senza attribuirla a Emanuela">${X(p['arc27NegativeNote'+active]||'')}</textarea></label>
  <div class="arc24-tool-row"><button type="button" data-arc26-scenario="emanuela" data-arc26-route="tavolo">Vedi le cinque Negative sul Tavolo</button><button type="button" data-arc26-scenario="emanuela" data-arc26-route="sessione?mappa=1" class="arc24-secondary">Confrontale nella Mappa viva</button></div>
 </section>`;
}
MODS[49]=arcano49;
host.addEventListener('click',e=>{
 if(U.lesson!==49)return;
 const card=e.target.closest('[data-arc27-negative]');if(card){const id=+card.dataset.arc27Negative;if(S11_CASE.N.includes(id)){saveSection(49,{arc27NegativeCard:id});arc19Refresh(49)}return}
 const question=e.target.closest('[data-arc27-question]');if(question){const id=S11_CASE.N.includes(+progress(49).arc27NegativeCard)?+progress(49).arc27NegativeCard:S11_CASE.N[0];saveSection(49,{['arc27Question'+id]:+question.dataset.arc27Question});arc19Refresh(49)}
});


/* Lezione 50 · Contrasti fra gruppi, con tutte le 22 polarità originali visibili. */
function arcano50(){
 const p=progress(50),step=Math.max(0,Math.min(2,Number(p.arc27Contrast)||0));
 const comparisons=[
  {name:'Tre figure dell’autorità',cards:[8,5,4],prompt:'La Giustizia è Positiva, il Papa Negativo, l’Imperatore Neutro. Che differenza puoi chiedere a Emanuela di descrivere?'},
  {name:'Due immagini di trasformazione',cards:[13,16],prompt:'L’Arcano senza nome è Neutro, la Casa Dio Negativa. Quale dettaglio potrebbe rendere diverse le due scene per Emanuela?'},
  {name:'Due forme d’inizio',cards:[0,1],prompt:'Il Matto è Neutro, il Bagatto Positivo. Quale differenza emerge dal modo in cui le due figure si muovono o agiscono?'}
 ];const c=comparisons[step],PNT=window.CorsoEmanuelaPNT||S11_POLARITY;
 return `<section class="arc19-experience arc26-experience arc27-experience" aria-label="Confronto fra i gruppi P N T">
  <header class="arc19-ex-head"><small>LEZIONE 50 · LE NEUTRE E IL CONFRONTO</small><h3>Un'unica distribuzione, tre prospettive</h3><p>I gruppi rimangono quelli di Emanuela. Cambia il confronto che scegli di esaminare.</p></header>
  <div class="arc27-three-columns">${[['P','Positive',S11_CASE.P],['N','Negative',S11_CASE.N],['T','Neutre',S11_CASE.T]].map(([key,title,ids])=>`<div class="arc27-bucket arc27-${key}"><strong>${title} · ${ids.length}</strong><div>${ids.map(id=>`<img loading="lazy" src="${cardImg(id)}" title="${X(NAMES[id])}" alt="${X(NAMES[id])}">`).join('')}</div></div>`).join('')}</div>
  <nav class="arc26-choices">${comparisons.map((v,i)=>`<button type="button" data-arc27-contrast="${i}" class="${step===i?'current':''}" aria-pressed="${step===i}">${X(v.name)}</button>`).join('')}</nav>
  <div class="arc27-compare">${c.cards.map(id=>`<figure><img src="${cardImg(id)}" alt="${X(NAMES[id])}"><figcaption>${X(NAMES[id])}<span class="arc27-polarity">${{P:'Positiva',N:'Negativa',T:'Neutra'}[PNT[id]]}</span></figcaption></figure>`).join('')}</div>
  <p class="arc26-question">${X(c.prompt)}</p>
  <label class="arc20-note">Un'osservazione e una domanda per il colloquio<textarea rows="3" data-studio-field="arc27ContrastNote${step}" placeholder="Osserva il disegno, poi formula una domanda">${X(p['arc27ContrastNote'+step]||'')}</textarea></label>
  <div class="arc24-tool-row"><button type="button" data-arc26-scenario="emanuela" data-arc26-route="tavolo">Apri il confronto sul Tavolo</button><button type="button" data-arc26-scenario="emanuela" data-arc26-route="sessione?mappa=1" class="arc24-secondary">Consulta la Mappa viva</button></div>
 </section>`;
}
MODS[50]=arcano50;
host.addEventListener('click',e=>{if(U.lesson!==50)return;const b=e.target.closest('[data-arc27-contrast]');if(!b)return;const step=+b.dataset.arc27Contrast;if(step>=0&&step<3){saveSection(50,{arc27Contrast:step});arc19Refresh(50)}});


/* Lezione 51 · Registro operativo in otto passi, con dati del caso distinti da ipotesi dell'allievo. */
function arcano51(){
 const p=progress(51),step=Math.max(0,Math.min(7,Number(p.arc27Step)||0));
 const available=[8,18,5,4,16];const selected=available.includes(Number(p.arc27CaseCard))?Number(p.arc27CaseCard):8;
 const PNT=window.CorsoEmanuelaPNT||S11_POLARITY;
 const parts=[
  {title:'Un incontro con confini chiari',help:'In che modo spiegheresti alla persona l’attività e la libertà di cambiare idea?',field:'Una consegna breve, comprensibile e rispettosa.'},
  {title:'Una descrizione fedele',help:'Nel manuale è documentata la collocazione della carta. Se mancano parole o gesti, lasciali sconosciuti.',field:'Un dato documentato e un dato che ancora non conosci.'},
  {title:'Dalla scena alla prima ipotesi',help:'Quale nucleo del repertorio prenderesti in considerazione? Con quale domanda potresti verificarlo?',field:'Un’ipotesi provvisoria e una domanda.'},
  {title:'Attribuire con cautela',help:'Quale particolare iconografico ti avvicina all’archetipo? Che cosa dovrebbe confermare la persona?',field:'Il dettaglio osservato e la conferma ancora necessaria.'},
  {title:'Considerare la polarità',help:'La carta è P, N o T nel caso pubblicato. Che differenza introduce questa collocazione nell’ascolto?',field:'Il gruppo e una domanda che tenga conto della posizione.'},
  {title:'Dare un grado di fiducia',help:'Usa la scala 0–2 del manuale. Se non possiedi risposte o gesti originali, conserva un grado prudente.',field:'Motivo della fiducia e informazione mancante.'},
  {title:'Rileggere gli errori possibili',help:'Cerca una conclusione che stavi per dare per scontata. Come potresti riformularla?',field:'Una correzione di metodo, con parole semplici.'},
  {title:'Preparare la mini-scheda',help:'Raccogli gruppo, osservazione, domanda, possibile nucleo e fiducia. Lascia in bianco ciò che non conosci.',field:'Una mini-scheda da usare come promemoria di lavoro.'}
 ];const x=parts[step];
 return `<section class="arc19-experience arc26-experience arc27-experience" aria-label="La procedura in otto passi">
  <header class="arc19-ex-head"><small>LEZIONE 51 · LA PROCEDURA</small><h3>Una scheda che si costruisce con calma</h3><p>Scegli una carta della classificazione di Emanuela e percorri gli otto passi. I dati assenti restano tali.</p></header>
  <div class="arc27-steps-scene"><div><label for="arc27-case-card">Carta del caso</label><select id="arc27-case-card" data-arc27-case-card>${available.map(id=>`<option value="${id}" ${id===selected?'selected':''}>${X(NAMES[id])} · ${{P:'Positiva',N:'Negativa',T:'Neutra'}[PNT[id]]}</option>`).join('')}</select><img src="${cardImg(selected)}" alt="${X(NAMES[selected])}"></div><div><span class="arc27-step-progress">Passo ${step+1} di 8</span><h4>${X(x.title)}</h4><p>${X(x.help)}</p><label class="arc20-note">${X(x.field)}<textarea rows="5" data-studio-field="arc27Step${selected}_${step}" placeholder="Scrivi ciò che sai e ciò che resta da verificare">${X(p['arc27Step'+selected+'_'+step]||'')}</textarea></label></div></div>
  <nav class="arc27-step-track" aria-label="I passi del metodo">${parts.map((v,i)=>`<button type="button" data-arc27-step="${i}" aria-current="${i===step?'step':'false'}" class="${i===step?'current':''}" title="${X(v.title)}">${i+1}</button>`).join('')}</nav>
  <div class="arc27-next">${step>0?`<button type="button" data-arc27-step="${step-1}" class="arc24-secondary">Passo precedente</button>`:''}${step<7?`<button type="button" data-arc27-step="${step+1}">Passo successivo</button>`:`<button type="button" data-arc27-step="0">Rivedi gli appunti</button>`}</div>
  <div class="arc24-tool-row"><button type="button" data-arc26-scenario="emanuela" data-arc26-route="tavolo">Controlla le carte sul Tavolo</button><button type="button" data-arc26-scenario="emanuela" data-arc26-route="stella:padre" class="arc24-secondary">Consulta una Stella del caso</button></div>
 </section>`;
}
MODS[51]=arcano51;
host.addEventListener('change',e=>{if(U.lesson!==51)return;const field=e.target.closest('[data-arc27-case-card]');if(!field)return;const id=+field.value;if([8,18,5,4,16].includes(id)){saveSection(51,{arc27CaseCard:id});arc19Refresh(51)}});
host.addEventListener('click',e=>{if(U.lesson!==51)return;const b=e.target.closest('[data-arc27-step]');if(!b)return;const step=+b.dataset.arc27Step;if(step>=0&&step<=7){saveSection(51,{arc27Step:step});arc19Refresh(51)}});


/* Lezione 52 · La stessa classificazione navigata per nuclei, senza esercitare nuovi dati. */
function arcano52(){
 const p=progress(52),themes=[
  {code:'padre',name:'Padre',cards:[4,8,5],question:'In che cosa differiscono le figure dell’Imperatore, della Giustizia e del Papa?'},
  {code:'ombra',name:'Ombra',cards:[15,18,16],question:'Come cambiano le impressioni fra Diavolo, Luna e Casa Dio?'},
  {code:'se',name:'Sé',cards:[19,20,21],question:'Che differenza emerge fra Sole, Giudizio e Mondo?'},
  {code:'trasformazione',name:'Trasformazione',cards:[12,13,14,10,20,21],question:'Quali immagini del cambiamento vengono accolte, rifiutate o lasciate Neutre?'}
 ];const idx=themes.findIndex(t=>t.code===p.arc27Theme),current=themes[idx<0?0:idx],PNT=window.CorsoEmanuelaPNT||S11_POLARITY;
 return `<section class="arc19-experience arc26-experience arc27-experience" aria-label="Lettura della Mappa viva con il caso Emanuela">
  <header class="arc19-ex-head"><small>LEZIONE 52 · LA MAPPA VIVA</small><h3>Dal Tavolo alla rete dei nuclei</h3><p>La distribuzione di Emanuela resta invariata. Scegli un nucleo, osserva le carte pertinenti e apri la stessa selezione negli strumenti originali.</p></header>
  <div class="arc27-summary"><span><b>10</b> Positive</span><span><b>5</b> Negative</span><span><b>7</b> Neutre</span></div>
  <nav class="arc26-choices">${themes.map(t=>`<button type="button" data-arc27-theme="${t.code}" class="${current.code===t.code?'current':''}" aria-pressed="${current.code===t.code}">${X(t.name)}</button>`).join('')}</nav>
  <h4>${X(current.name)}</h4><div class="arc27-nucleus-grid">${current.cards.map(id=>`<figure><img src="${cardImg(id)}" alt="${X(NAMES[id])}"><figcaption>${X(NAMES[id])} <strong>${{P:'P',N:'N',T:'T'}[PNT[id]]}</strong></figcaption></figure>`).join('')}</div>
  <p class="arc26-question">${X(current.question)}</p>
  <label class="arc20-note">Una relazione osservata e una domanda da verificare<textarea rows="3" data-studio-field="arc27MapNote_${current.code}" placeholder="Scrivi una differenza fra le immagini e una domanda aperta">${X(p['arc27MapNote_'+current.code]||'')}</textarea></label>
  <div class="arc24-tool-row"><button type="button" data-arc26-scenario="emanuela" data-arc26-route="sessione?mappa=1">Apri la Mappa viva del caso</button><button type="button" class="arc24-secondary" data-arc26-scenario="emanuela" data-arc26-route="stella:${current.code}">Apri la Stella · ${X(current.name)}</button><button type="button" class="arc24-secondary" data-arc26-scenario="emanuela" data-arc26-route="tavolo">Torna al Tavolo di Emanuela</button></div>
 </section>`;
}
MODS[52]=arcano52;
host.addEventListener('click',e=>{if(U.lesson!==52)return;const b=e.target.closest('[data-arc27-theme]');if(!b)return;const theme=b.dataset.arc27Theme;if(['padre','ombra','se','trasformazione'].includes(theme)){saveSection(52,{arc27Theme:theme});arc19Refresh(52)}});


/* Edizione 2.8 · Le carte della pubblicazione sono i dati, le mappe sono elaborazioni del repertorio. */
const ARC28_REPERTORY=JSON.parse(document.getElementById('native-archetypes').textContent);
function arc28Derive(groups){
 const act=[];
 for(const a of ARC28_REPERTORY.filter(v=>!v.operational)){
  const relevant=[...new Set([...(a.cards||[]),...(a.secondary||[])])];
  const grouped=Object.fromEntries(['P','N','T'].map(g=>[g,relevant.filter(id=>groups[id]===g)]));
  if(!Object.values(grouped).some(ids=>ids.length>=2))continue;
  const primaryGrouped=Object.fromEntries(['P','N','T'].map(g=>[g,a.cards.filter(id=>groups[id]===g)]));
  const principalGroups=['P','N','T'].filter(g=>primaryGrouped[g].length>=2);
  const activeGroups=['P','N','T'].filter(g=>grouped[g].length>=2);
  const principalPairs=Object.values(primaryGrouped).reduce((n,v)=>n+v.length*(v.length-1)/2,0);
  const allPairs=Object.values(grouped).reduce((n,v)=>n+v.length*(v.length-1)/2,0);
  const principalTotal=Object.values(primaryGrouped).reduce((n,v)=>n+v.length,0);
  const cards=relevant.filter(id=>['P','N','T'].includes(groups[id]));
  act.push({...a,grouped,primaryGrouped,principalGroups,activeGroups,principalPairs,allPairs,principalTotal,cards});
 }
 act.sort((a,b)=>b.principalGroups.length-a.principalGroups.length||b.principalPairs-a.principalPairs||b.principalTotal-a.principalTotal||b.activeGroups.length-a.activeGroups.length||b.allPairs-a.allPairs||b.cards.length-a.cards.length||a.name.localeCompare(b.name,'it'));
 return {all:act,shown:act.slice(0,12),outside:act.slice(12),byId:Object.fromEntries(act.map(v=>[v.id,v]))};
}
const ARC28_MAP=arc28Derive(S11_POLARITY);
function arc28GroupName(group){return {P:'Positiva',N:'Negativa',T:'Neutra'}[group]||'Non classificata'}
function arc28CardEvidence(id){return `${NAMES[id]} · ${arc28GroupName(S11_POLARITY[id])}`}
function arc28CompareLink(theme='ombra'){
 return `<div class="arc24-tool-row"><button type="button" data-arc26-scenario="emanuela" data-arc26-route="tavolo">Tavolo di Emanuela</button><button type="button" class="arc24-secondary" data-arc26-scenario="emanuela" data-arc26-route="sessione?mappa=1">Mappa viva</button><button type="button" class="arc24-secondary" data-arc26-scenario="emanuela" data-arc26-route="stella:${X(theme)}">Stella · ${X(ARC28_REPERTORY.find(a=>a.id===theme)?.name||theme)}</button></div>`
}


/* Lezione 53 · Registro degli indizi: il dato, la regola e la fiducia non sono la stessa cosa. */
function arcano53(){
 const id=53,p=progress(id),names=['ombra','trasformazione','logos','se'];
 const theme=names.includes(p.arc28Focus53)?p.arc28Focus53:'ombra',a=ARC28_MAP.byId[theme];
 const conf=Number.isInteger(p.arc28Confidence53)?p.arc28Confidence53:0;
 const negative=a.grouped.N.map(arc28CardEvidence).join(' · ');
 const positive=a.grouped.P.map(arc28CardEvidence).join(' · ');
 const nonshown=!ARC28_MAP.shown.some(x=>x.id===theme);
 return `<section class="arc19-experience arc26-experience arc28-experience" aria-label="Registro delle evidenze della lezione 53">
  <header class="arc19-ex-head"><small>LEZIONE 53 · CARTE CHIAVE E FIDUCIA</small><h3>Una convergenza, tre livelli di lettura</h3><p>La distribuzione è quella documentata di Emanuela. Il conteggio segue le regole effettive della Mappa viva.</p></header>
  <div class="arc28-status"><span>${ARC28_MAP.all.length} nuclei attivi nel repertorio</span><span>${ARC28_MAP.shown.length} sfere nell’orbita principale</span><span>${ARC28_MAP.outside.length} nuclei fuori dall’orbita</span></div>
  <div class="arc28-tabs" role="group" aria-label="Nucleo da esaminare">${names.map(key=>`<button type="button" data-arc28-focus53="${key}" class="${theme===key?'current':''}" aria-pressed="${theme===key}">${X(ARC28_MAP.byId[key].name)}</button>`).join('')}</div>
  <div class="arc28-panels"><div><small>DATI DOCUMENTATI</small><h4>${X(a.name)}</h4><p><strong>Positive</strong> ${X(positive||'Nessuna')}</p><p><strong>Negative</strong> ${X(negative||'Nessuna')}</p><p><strong>Neutre</strong> ${X(a.grouped.T.map(arc28CardEvidence).join(' · ')||'Nessuna')}</p></div><div><small>ELABORAZIONE DEL LABORATORIO</small><p>Convergenze nello stesso gruppo: <strong>${X(a.activeGroups.join(', ')||'nessuna')}</strong>.</p><p>Associazioni principali convergenti: <strong>${X(a.principalGroups.join(', ')||'nessuna')}</strong>.</p><p>${nonshown?'Il nucleo è attivo ma resta fuori dalle dodici sfere principali.':'Il nucleo compare fra le dodici sfere visualizzate.'}</p></div></div>
  ${theme==='ombra'?'<p class="arc28-difference">Nel testo di <em>Iniziare subito</em> il gruppo delle Negative non presenta coppie archetipiche stabili. Nel repertorio del Laboratorio Diavolo e Casa Dio costituiscono invece una coppia nell’Ombra. La discrepanza riguarda le regole della lettura, non la classificazione.</p>':''}
  <p>La fiducia da 0 a 2 riguarda la <em>tua ipotesi</em>. Per Emanuela non possediamo tutte le osservazioni e le risposte necessarie a confermarla.</p>
  <div class="arc28-score" role="group" aria-label="Grado provvisorio di fiducia">${[0,1,2].map(v=>`<button type="button" data-arc28-confidence53="${v}" class="${v===conf?'current':''}" aria-pressed="${v===conf}">${v} · ${['Dati insufficienti','Ipotesi da verificare','Riscontri raccolti'][v]}</button>`).join('')}</div>
  <label class="arc20-note">Quale informazione manca per sostenere la tua ipotesi?<textarea rows="3" data-studio-field="arc28Missing53" placeholder="Una risposta della persona, un gesto osservato realmente, un dettaglio della scelta">${X(p.arc28Missing53||'')}</textarea></label>
  <label class="arc20-note">Quale domanda potrebbe metterla alla prova?<textarea rows="3" data-studio-field="arc28Test53" placeholder="Scrivi una domanda che consenta anche una risposta diversa da quella attesa">${X(p.arc28Test53||'')}</textarea></label>
  ${arc28CompareLink(theme)}</section>`;
}
MODS[53]=arcano53;
host.addEventListener('click',e=>{if(U.lesson!==53)return;const focus=e.target.closest('[data-arc28-focus53]');if(focus){saveSection(53,{arc28Focus53:focus.dataset.arc28Focus53});arc19Refresh(53);return;}const trust=e.target.closest('[data-arc28-confidence53]');if(trust){saveSection(53,{arc28Confidence53:Number(trust.dataset.arc28Confidence53)});arc19Refresh(53)}});


/* Lezione 54 · Scelta possibile di un Asso, senza attribuirla alla persona del caso. */
function arcano54(){
 const p=progress(54),ids=[8,6,14,4,18,7],card=ids.includes(+p.arc28Card54)?+p.arc28Card54:8;
 const suites=[{id:'spade',name:'Asso di Spade',scope:'Pensiero e decisioni'},{id:'coppe',name:'Asso di Coppe',scope:'Relazioni e affetti'},{id:'bastoni',name:'Asso di Bastoni',scope:'Azione e slancio'},{id:'denari',name:'Asso di Denari',scope:'Condizioni e risorse materiali'}];
 const ace=suites.some(x=>x.id===p.arc28Ace54)?p.arc28Ace54:'spade';
 return `<section class="arc19-experience arc26-experience arc28-experience" aria-label="Un Arcano e quattro Assi">
  <header class="arc19-ex-head"><small>LEZIONE 54 · TEMA E QUATTRO ASSI</small><h3>Un ambito da chiedere, non da assegnare</h3><p>Nel manuale sono i quattro Assi dei semi. Non sono assi geometrici della Mappa viva. L'abbinamento che fai qui è una proposta di studio.</p></header>
  <div class="arc28-card-choice"><div><label for="arc28-select-card">Carta già classificata nel caso</label><select id="arc28-select-card" data-arc28-card54>${ids.map(id=>`<option value="${id}" ${id===card?'selected':''}>${X(arc28CardEvidence(id))}</option>`).join('')}</select><img src="${cardImg(card)}" alt="${X(NAMES[card])}"></div><div><h4>Quale ambito vorresti esplorare?</h4><div class="arc28-options">${suites.map(s=>`<button type="button" data-arc28-ace54="${s.id}" class="${ace===s.id?'current':''}" aria-pressed="${ace===s.id}"><b>${X(s.name)}</b><small>${X(s.scope)}</small></button>`).join('')}</div><p class="arc28-difference">Questo accostamento non compare nella scheda pubblicata di Emanuela. Solo la persona potrebbe scegliere davvero un Asso e spiegarne il motivo.</p></div></div>
  <label class="arc20-note">Come presenteresti questa scelta alla persona, lasciandola libera?<textarea rows="3" data-studio-field="arc28Choice54" placeholder="Quale Asso accosteresti a questa carta e che cosa ti fa pensare?">${X(p.arc28Choice54||'')}</textarea></label>
  <label class="arc20-note">Tema eventualmente dichiarato durante una seduta reale<textarea rows="3" data-studio-field="arc28Theme54" placeholder="Se il tema non è conosciuto, annota: non documentato">${X(p.arc28Theme54||'')}</textarea></label>
  ${arc28CompareLink('logos')}</section>`;
}
MODS[54]=arcano54;
host.addEventListener('change',e=>{if(U.lesson!==54)return;const el=e.target.closest('[data-arc28-card54]');if(el){saveSection(54,{arc28Card54:Number(el.value)});arc19Refresh(54)}});
host.addEventListener('click',e=>{if(U.lesson!==54)return;const el=e.target.closest('[data-arc28-ace54]');if(el){saveSection(54,{arc28Ace54:el.dataset.arc28Ace54});arc19Refresh(54)}});


/* Lezione 55 · Due resoconti della stessa distribuzione, poi la bozza di restituzione. */
function arcano55(){
 const p=progress(55),ombra=ARC28_MAP.byId.ombra,negative=ombra.grouped.N;
 const excerpts=[
  ['DATO','Emanuela ha collocato il Diavolo e la Casa Dio fra le Negative.'],
  ['MAPPA','Il repertorio del Laboratorio li collega al nucleo dell’Ombra. La Mappa viva attiva la coppia in Negative.'],
  ['LIBRO','Nella restituzione pubblicata in Iniziare subito le Negative sono descritte senza individuare una coppia archetipica stabile.']
 ];
 const show=p.arc28View55||'confronto';
 return `<section class="arc19-experience arc26-experience arc28-experience" aria-label="Restituzione della mappa e confronto con il libro">
  <header class="arc19-ex-head"><small>LEZIONE 55 · RESTITUIRE</small><h3>La stessa distribuzione, due letture da distinguere</h3><p>Il caso non cambia. Cambiano il procedimento con cui nasce la relazione e le parole con cui proponiamo di verificarla.</p></header>
  <div class="arc28-panels"><div><small>LIBRO · INIZIARE SUBITO, P. 169</small><h4>Una lettura discorsiva</h4><p>Le Negative vengono interpretate una per una. Il testo non descrive coppie archetipiche stabili in quel gruppo.</p></div><div><small>LABORATORIO · STESSI DATI P/N/T</small><h4>La regola delle corrispondenze</h4><p>Ombra attiva nelle Negative: <strong>${negative.map(id=>X(NAMES[id])).join(' e ')}</strong>. Le due carte appartengono al repertorio associativo della Stella.</p></div></div>
  <p class="arc28-difference">Con i criteri attuali, la Mappa viva riconosce <strong>${ARC28_MAP.all.length} nuclei attivi</strong> e ne visualizza <strong>${ARC28_MAP.shown.length}</strong> nell’orbita principale. Restano fuori dalla prima vista ${ARC28_MAP.outside.map(a=>X(a.name)).join(', ')}. Sono presenti nel repertorio e consultabili singolarmente.</p>
  <div class="arc28-tabs" role="group" aria-label="Parte della restituzione">${[['confronto','Confronta'],['proposta','Prepara la frase'],['verifica','Lascia correggere']].map(([key,label])=>`<button type="button" data-arc28-view55="${key}" aria-pressed="${show===key}" class="${show===key?'current':''}">${label}</button>`).join('')}</div>
  ${show==='confronto'?`<div class="arc28-evidence">${excerpts.map(([kind,text])=>`<p><strong>${X(kind)}</strong> ${X(text)}</p>`).join('')}</div>`:show==='proposta'?`<p>La restituzione può partire dalla collocazione di due carte e proporre un confronto. Evita di trasformare il nome dell’archetipo in una descrizione certa della persona.</p><label class="arc20-note">Una frase che potresti dire al Postulante<textarea rows="4" data-studio-field="arc28Reply55" placeholder="Hai posto entrambe queste carte fra le Negative. Vorresti raccontarmi cosa le rende difficili ai tuoi occhi?">${X(p.arc28Reply55||'')}</textarea></label>`:`<p>Il programma continuerà a mostrare la convergenza, anche se il Postulante non la riconosce. La sua risposta deve poter modificare il tuo resoconto senza alterare le carte.</p><label class="arc20-note">Che cosa annoteresti se la persona non si riconoscesse nell’ipotesi?<textarea rows="4" data-studio-field="arc28Correction55" placeholder="La relazione suggerita dalla mappa non ha trovato conferma nel colloquio">${X(p.arc28Correction55||'')}</textarea></label>`}
  ${arc28CompareLink('ombra')}</section>`;
}
MODS[55]=arcano55;
host.addEventListener('click',e=>{if(U.lesson!==55)return;const b=e.target.closest('[data-arc28-view55]');if(b){saveSection(55,{arc28View55:b.dataset.arc28View55});arc19Refresh(55)}});


/* Lezione 56 · Officina delle domande: quattro interventi da riscrivere, nessun punteggio automatico. */
function arcano56(){
 const p=progress(56),prompts=[
  {card:7,group:'N',question:'Questa figura ti mette ansia perché ti senti sempre costretta a correre?',issue:'La domanda presume ansia, obbligo e un’esperienza che la persona non ha nominato.',anchor:'Da quale particolare del Carro cominceresti?'},
  {card:18,group:'P',question:'La Luna ti piace perché sei una persona molto intuitiva, vero?',issue:'L’intuizione viene attribuita alla persona senza aver ascoltato il motivo della scelta.',anchor:'Che cosa nella Luna l’ha attirata?'},
  {card:5,group:'N',question:'Il Papa fra le Negative significa che non sopporti le autorità?',issue:'La classificazione è documentata. Il rapporto con l’autorità resta un’ipotesi.',anchor:'Quale elemento della figura del Papa trova meno vicino?'},
  {card:2,group:'T',question:'Non hai scelto la Papessa perché reprimi i sentimenti?',issue:'La neutralità non consente di dedurre un comportamento emotivo.',anchor:'Che cosa pensa della figura seduta davanti al libro?'}
 ];const ix=Math.max(0,Math.min(prompts.length-1,Number(p.arc28Prompt56)||0)),v=prompts[ix];
 return `<section class="arc19-experience arc26-experience arc28-experience" aria-label="Officina delle domande aperte">
  <header class="arc19-ex-head"><small>LEZIONE 56 · IL DIALOGO</small><h3>Lasciare parlare la carta, poi la persona</h3><p>Le quattro domande sono costruite per l’esercitazione. Non sono parole pronunciate a Emanuela né sue risposte.</p></header>
  <div class="arc28-tabs" role="group" aria-label="Domanda da rivedere">${prompts.map((r,i)=>`<button type="button" data-arc28-prompt56="${i}" class="${ix===i?'current':''}" aria-pressed="${ix===i}">${X(NAMES[r.card])} · ${r.group}</button>`).join('')}</div>
  <div class="arc28-question-scene"><img src="${cardImg(v.card)}" alt="${X(NAMES[v.card])}"><div><small>UNA DOMANDA CHE ORIENTA</small><blockquote>${X(v.question)}</blockquote><p>${X(v.issue)}</p><details><summary>Un possibile punto di partenza</summary><p>${X(v.anchor)}</p></details></div></div>
  <label class="arc20-note">Riscrivi con parole tue<textarea rows="4" data-studio-field="arc28Rewrite56_${ix}" placeholder="Una domanda breve che lasci aperta la possibilità di un’altra interpretazione">${X(p['arc28Rewrite56_'+ix]||'')}</textarea></label>
  <label class="arc20-note">Che cosa vorresti ascoltare prima di formulare un’ipotesi?<textarea rows="3" data-studio-field="arc28Listen56_${ix}" placeholder="Un particolare descritto dalla persona o un motivo della sua scelta">${X(p['arc28Listen56_'+ix]||'')}</textarea></label>
  ${arc28CompareLink('ombra')}</section>`;
}
MODS[56]=arcano56;
host.addEventListener('click',e=>{if(U.lesson!==56)return;const b=e.target.closest('[data-arc28-prompt56]');if(b){saveSection(56,{arc28Prompt56:Number(b.dataset.arc28Prompt56)});arc19Refresh(56)}});


/* Lezione 57 · Tre passaggi fra figura, parole della persona e vita quotidiana. */
function arcano57(){
 const p=progress(57),cards=[7,12,14],id=cards.includes(Number(p.arc28Card57))?Number(p.arc28Card57):7;
 const notes={7:{detail:'Il personaggio avanza sotto il baldacchino e due animali trainano il carro.',topic:'La direzione, la fretta e la possibilità di fermarsi.',caution:'Carro Negativo in Emanuela. L’esempio di pressione nel manuale non è una risposta documentata di Emanuela.'},12:{detail:'L’Appeso osserva il mondo da una posizione rovesciata.',topic:'L’attesa e il cambiamento del punto di vista.',caution:'Appeso Neutro in Emanuela. Non sappiamo quali parole abbia usato per spiegarlo.'},14:{detail:'La Temperanza versa un liquido da un recipiente all’altro.',topic:'Il ritmo e la misura in un passaggio.',caution:'Temperanza Positiva in Emanuela. Il gesto rappresentato non equivale a un suo comportamento reale.'}};
 const step=Math.max(0,Math.min(2,Number(p.arc28Step57)||0));
 const t=notes[id],fields=[{name:'Il dettaglio',label:'Quale elemento visibile desideri far descrivere?',key:'arc28See57_'},{name:'La parola della persona',label:'Quale domanda consentirebbe un collegamento libero alla vita quotidiana?',key:'arc28Ask57_'},{name:'Il passo possibile',label:'Se la persona proponesse spontaneamente un collegamento, quale piccolo gesto potrebbe esplorare?',key:'arc28StepAction57_'}],f=fields[step];
 return `<section class="arc19-experience arc26-experience arc28-experience" aria-label="Dal simbolo a una situazione concreta">
  <header class="arc19-ex-head"><small>LEZIONE 57 · SIMBOLO ED ESPERIENZA</small><h3>Tre passaggi senza inventare una testimonianza</h3><p>La classificazione proviene dai manuali. La domanda e l’eventuale applicazione quotidiana sono il tuo lavoro di studio.</p></header>
  <div class="arc28-tabs" role="group" aria-label="Scegli una figura">${cards.map(card=>`<button type="button" data-arc28-card57="${card}" class="${card===id?'current':''}" aria-pressed="${card===id}">${X(NAMES[card])} · ${S11_POLARITY[card]}</button>`).join('')}</div>
  <div class="arc28-question-scene"><img src="${cardImg(id)}" alt="${X(NAMES[id])}"><div><small>IL DATO VISIBILE</small><p>${X(t.detail)}</p><small>UN POSSIBILE AMBITO</small><p>${X(t.topic)}</p><p class="arc28-difference">${X(t.caution)}</p></div></div>
  <div class="arc28-steps" role="group" aria-label="Fasi dell’esperienza">${fields.map((field,i)=>`<button type="button" data-arc28-step57="${i}" class="${i===step?'current':''}" aria-current="${i===step?'step':'false'}">${i+1}. ${X(field.name)}</button>`).join('')}</div>
  <label class="arc20-note">${X(f.label)}<textarea rows="4" data-studio-field="${f.key+id}" placeholder="Scrivi una frase concreta, senza attribuirla a Emanuela">${X(p[f.key+id]||'')}</textarea></label>
  <div class="arc28-step-buttons">${step>0?`<button type="button" data-arc28-step57="${step-1}" class="arc24-secondary">Indietro</button>`:''}${step<2?`<button type="button" data-arc28-step57="${step+1}">Prosegui</button>`:`<button type="button" data-arc28-step57="0">Rileggi il percorso</button>`}</div>
  ${arc28CompareLink('trasformazione')}</section>`;
}
MODS[57]=arcano57;
host.addEventListener('click',e=>{if(U.lesson!==57)return;const card=e.target.closest('[data-arc28-card57]');if(card){saveSection(57,{arc28Card57:Number(card.dataset.arc28Card57)});arc19Refresh(57);return;}const step=e.target.closest('[data-arc28-step57]');if(step){saveSection(57,{arc28Step57:Number(step.dataset.arc28Step57)});arc19Refresh(57)}});


/* Lezione 58, banco di confronto tra i tre schemi. Costruzione indipendente. */
function arcano58(){
 const p=progress(58),idx=Math.max(0,Math.min(2,Number(p.arc29Scheme58)||0));
 const scenes=[
  {name:'Il ponte',ref:'Un metodo proiettivo, p. 107 stampata',cards:[9,14,6],roles:['Una riva','Un possibile passaggio','L’altra riva'],spoken:'L’Eremita e l’Innamorato rappresentano due spinte che la persona sente difficili da conciliare.',ask:['Se volessi mettere una carta fra queste due, quale sceglieresti?','La Temperanza risolve senz’altro il conflitto, vero?','L’Eremita indica che devi evitare le relazioni.'],feedback:['La domanda offre una scelta e non prescrive il significato della carta intermedia.','La formulazione anticipa un esito che non conosciamo.','L’interpretazione viene imposta senza ascoltare il vissuto.']},
  {name:'L’ostacolo',ref:'Iniziare subito, p. 189 stampata',cards:[7,15,11],roles:['La direzione desiderata','L’ostacolo indicato','Una risorsa scelta'],spoken:'Nell’esempio del manuale la persona desidera cambiare lavoro. Sceglie il Diavolo per parlare della paura di perdere sicurezza.',ask:['Che cosa ti fa vedere in questo Diavolo la tua difficoltà?','È evidente che il tuo vero problema è la dipendenza.','La Forza ti farà certamente lasciare il lavoro.'],feedback:['L’invito riprende la scelta e lascia spazio alle parole della persona.','È un’affermazione non sostenuta da una risposta documentata.','Attribuisce alle carte un risultato futuro che non possono garantire.']},
  {name:'Lo specchio',ref:'Iniziare subito, p. 190 stampata',cards:[9,19],roles:['La prima immagine','L’immagine riflessa'],spoken:'Nell’esempio un uomo teme la solitudine evocata dall’Eremita. Con il Sole davanti riconosce una possibilità di chiarezza.',ask:['Se guardassi queste due immagini una di fronte all’altra, che cosa cambierebbe?','Quindi hai capito che stare solo è sempre positivo?','Il Sole prova che il tuo problema è già superato.'],feedback:['Lo specchio apre un confronto senza obbligare a un esito rassicurante.','La domanda cancella la difficoltà descritta dalla persona.','La frase usa un’immagine come prova di un cambiamento personale.']}
 ];const s=scenes[idx],selected=Number.isInteger(p['arc29Question58_'+idx])?p['arc29Question58_'+idx]:-1;
 return `<section class="arc19-experience arc29-experience arc29-lesson58" aria-label="Confronto fra ponte, ostacolo e specchio">
 <header class="arc19-ex-head"><small>LEZIONE 58 · UN CONFRONTO DI SCHEMI</small><h3>La stessa domanda non serve a ogni storia</h3><p>Tre esempi tratti dai manuali, tre motivi diversi per accostare gli Arcani.</p></header>
 <nav class="arc29-switch" aria-label="Scegli lo schema">${scenes.map((x,i)=>`<button type="button" data-arc29-scheme58="${i}" class="${idx===i?'current':''}" aria-pressed="${idx===i}">${X(x.name)}</button>`).join('')}</nav>
 <div class="arc29-scene-heading"><h4>${X(s.name)}</h4><small>${X(s.ref)}</small><p>${X(s.spoken)}</p></div>
 <div class="arc29-card-strip" style="--arc29-n:${s.cards.length}">${s.cards.map((id,i)=>`<figure><img src="${cardImg(id)}" alt="${X(NAMES[id])}"><figcaption><strong>${X(NAMES[id])}</strong><span>${X(s.roles[i])}</span></figcaption></figure>`).join('')}</div>
 <p class="arc29-question">Quale domanda lasceresti aperta durante questo passaggio?</p>
 <div class="arc29-option-stack">${s.ask.map((q,i)=>`<button type="button" data-arc29-question58="${i}" class="${selected===i?'current':''}" aria-pressed="${selected===i}">«${X(q)}»</button>`).join('')}</div>
 ${selected>=0?`<p class="arc29-feedback">${X(s.feedback[selected])}</p>`:''}
 <label class="arc20-note">Quando eviteresti di usare questo schema?<textarea rows="3" data-studio-field="arc29Limit58_${idx}" placeholder="Un momento in cui sarebbe meglio tornare all'ascolto">${X(p['arc29Limit58_'+idx]||'')}</textarea></label>
 <div class="arc24-tool-row"><button type="button" data-arc24-launch="tavolo" data-arc24-cards="${s.cards.join(',')}" data-arc24-scene="${X(s.name)}" data-arc24-roles="${X(s.roles.join(' · '))}">Apri il Tavolo con le carte di questo schema</button></div><p class="arc24-tool-hint">I singoli esempi non documentano tutte le ventidue polarità. Il Tavolo si apre senza una classificazione inventata.</p>
 </section>`;
}
MODS[58]=arcano58;
host.addEventListener('click',e=>{if(U.lesson!==58)return;const s=e.target.closest('[data-arc29-scheme58]');if(s){saveSection(58,{arc29Scheme58:+s.dataset.arc29Scheme58});arc19Refresh(58);return;}const q=e.target.closest('[data-arc29-question58]');if(q){saveSection(58,{['arc29Question58_'+(Number(progress(58).arc29Scheme58)||0)]:+q.dataset.arc29Question58});arc19Refresh(58)}});


/* Lezione 59, teatro delle metafore. Un laboratorio di scrittura in tre scene. */
function arcano59(){
 const p=progress(59),at=Math.max(0,Math.min(2,Number(p.arc29Metaphor59)||0));
 const scenes=[
  {name:'La porta e la chiave',ids:[4,10],roles:['La porta','La chiave'],image:'🚪',quote:'Nel manuale teorico l’Imperatore può rappresentare la soglia. La Ruota della Fortuna può diventare una chiave.',start:'Quale aspetto di questa porta ti sembra difficile da attraversare?',example:'La domanda fa descrivere la soglia prima di chiedere un aiuto possibile.',ask:'Come inviti la persona a scegliere la propria chiave?'},
  {name:'La voce nascosta',ids:[13],roles:['La figura silenziosa'],image:'◌',quote:'In Iniziare subito una donna si ferma davanti all’Arcano senza nome e poi immagina che la figura le parli.',start:'Se questa figura avesse una voce, che cosa potrebbe raccontare?',example:'La carta può parlare nella fantasia della persona. La frase non diventa automaticamente una verità psicologica.',ask:'Quale frase useresti per accogliere anche un eventuale silenzio?'},
  {name:'Il nodo e il filo',ids:[12,7],roles:['Il nodo','Il filo'],image:'≈',quote:'Nel manuale teorico l’Appeso e il Carro mostrano un possibile rapporto fra una sospensione e una ripresa del movimento.',start:'Che cosa rappresenterebbe per te il nodo e dove potrebbe cominciare il filo?',example:'Il filo può rappresentare anche una pausa o un aiuto. Il suo senso viene scelto dal Postulante.',ask:'Come eviteresti di suggerire una soluzione già decisa?'}
 ];const s=scenes[at],reveal=!!p['arc29Reveal59_'+at];
 return `<section class="arc19-experience arc29-experience arc29-lesson59" aria-label="Teatro delle metafore">
 <header class="arc19-ex-head"><small>LEZIONE 59 · METAFORA E COLLOQUIO</small><h3>Tre porte per entrare nel racconto</h3><p>Scegli una scena e prova a formulare una frase che lasceresti davvero pronunciare al Postulante.</p></header>
 <nav class="arc29-switch" aria-label="La scena da esplorare">${scenes.map((x,i)=>`<button type="button" data-arc29-metaphor59="${i}" class="${i===at?'current':''}" aria-pressed="${i===at}">${X(x.name)}</button>`).join('')}</nav>
 <div class="arc29-metaphor-stage"><div class="arc29-metaphor-images" style="--arc29-n:${s.ids.length}">${s.ids.map((id,i)=>`<figure><img src="${cardImg(id)}" alt="${X(NAMES[id])}"><figcaption>${X(s.roles[i])}</figcaption></figure>`).join('')}</div><div><span class="arc29-stage-mark" aria-hidden="true">${s.image}</span><h4>${X(s.name)}</h4><p>${X(s.quote)}</p><blockquote>«${X(s.start)}»</blockquote></div></div>
 <label class="arc20-note">${X(s.ask)}<textarea rows="4" data-studio-field="arc29Speech59_${at}" placeholder="Scrivi una frase breve, utilizzabile in un colloquio">${X(p['arc29Speech59_'+at]||'')}</textarea></label>
 <button type="button" class="arc29-soft-button" data-arc29-reveal59="${at}" aria-expanded="${reveal}">${reveal?'Nascondi il commento':'Leggi un criterio di ascolto'}</button>
 ${reveal?`<p class="arc29-feedback">${X(s.example)}</p>`:''}
 <div class="arc24-tool-row"><button type="button" data-arc24-launch="tavolo" data-arc24-cards="${s.ids.join(',')}" data-arc24-scene="${X(s.name)}" data-arc24-roles="${X(s.roles.join(' · '))}">Prova ad accostare queste carte sul Tavolo</button></div>
 </section>`;
}
MODS[59]=arcano59;
host.addEventListener('click',e=>{if(U.lesson!==59)return;const q=e.target.closest('[data-arc29-metaphor59]');if(q){saveSection(59,{arc29Metaphor59:+q.dataset.arc29Metaphor59});arc19Refresh(59);return;}const r=e.target.closest('[data-arc29-reveal59]');if(r){const k='arc29Reveal59_'+r.dataset.arc29Reveal59;saveSection(59,{[k]:!progress(59)[k]});arc19Refresh(59)}});


/* Lezione 60, catena narrativa documentata. Nessuna polarità fittizia. */
function arcano60(){
 const p=progress(60),step=Math.max(0,Math.min(4,Number(p.arc29Chain60)||0));
 const parts=[
  {id:7,role:'Il desiderio',word:'Voglio riprendere la direzione.',origin:'La persona sceglie il Carro e descrive ciò che desidera.',ask:'Se questa è la prima scena, quale difficoltà riconosci oggi?'},
  {id:5,role:'Il vincolo',word:'Le regole e le aspettative degli altri mi bloccano.',origin:'Il Postulante sceglie il Papa in risposta alla domanda sull’ostacolo.',ask:'Quale immagine potrebbe allentare questo vincolo?'},
  {id:0,role:'Una possibilità',word:'Infrangere lo schema, fare un tentativo diverso.',origin:'Il Postulante introduce il Matto come nuovo passaggio.',ask:'Che cosa ti aiuterebbe a reggere l’incertezza del tentativo?'},
  {id:11,role:'Una risorsa',word:'Calma ferma, non aggressiva.',origin:'Il Postulante indica la Forza come risorsa.',ask:'Quale gesto piccolo e concreto potrebbe seguire?'},
  {id:8,role:'Un gesto preciso',word:'Scrivere una mail chiara per ridefinire confini e obiettivi.',origin:'La persona sceglie la Giustizia come ultima carta della catena.',ask:'Quando e come potresti compiere quel primo gesto?'}
 ];const x=parts[step];
 return `<section class="arc19-experience arc29-experience arc29-lesson60" aria-label="Catena narrativa e provenienza dei collegamenti">
 <header class="arc19-ex-head"><small>LEZIONE 60 · LA CATENA DOCUMENTATA</small><h3>Una storia costruita una carta alla volta</h3><p>Ripercorri l’esempio lavorativo di <em>Iniziare subito</em>. Le parole riportate appartengono al racconto illustrativo del libro.</p></header>
 <div class="arc29-chain-track" aria-label="Le carte della catena">${parts.map((v,i)=>`<button type="button" data-arc29-chain60="${i}" class="${i===step?'current':''}" aria-current="${i===step?'step':'false'}"><img src="${cardImg(v.id)}" alt="${X(NAMES[v.id])}"><span>${i+1}. ${X(v.role)}</span></button>`).join('')}</div>
 <div class="arc29-chain-focus"><img src="${cardImg(x.id)}" alt="${X(NAMES[x.id])}"><div><small>PASSAGGIO ${step+1} DI 5</small><h4>${X(NAMES[x.id])} · ${X(x.role)}</h4><blockquote>«${X(x.word)}»</blockquote><p>${X(x.origin)}</p><p><strong>Il Tarologo potrebbe chiedere:</strong> ${X(x.ask)}</p></div></div>
 <label class="arc20-note">Quale parola del racconto giustifica il passaggio verso questa carta?<textarea rows="3" data-studio-field="arc29Evidence60_${step}" placeholder="Conserva il nesso fra la carta e le parole pronunciate">${X(p['arc29Evidence60_'+step]||'')}</textarea></label>
 <div class="arc29-chain-actions">${step>0?`<button type="button" data-arc29-chain60="${step-1}" class="arc29-soft-button">Carta precedente</button>`:''}${step<4?`<button type="button" data-arc29-chain60="${step+1}">Prosegui nella storia</button>`:`<button type="button" data-arc29-chain60="0">Rileggi dall’inizio</button>`}</div>
 ${step===4?`<label class="arc20-note">Se fossi il Tarologo, come chiuderesti senza aggiungere altre carte?<textarea rows="4" data-studio-field="arc29Closure60" placeholder="Una restituzione che parta dal gesto scelto dalla persona">${X(p.arc29Closure60||'')}</textarea></label>`:''}
 <div class="arc24-tool-row"><button type="button" data-arc24-launch="tavolo" data-arc24-cards="${parts.map(v=>v.id).join(',')}" data-arc24-scene="Catena di cinque carte" data-arc24-roles="${X(parts.map(v=>v.role).join(' · '))}">Ricostruisci la catena con le cinque carte</button></div><p class="arc24-tool-hint">Il libro descrive questa catena narrativa ma non una classificazione completa di ventidue carte. Non viene didattica una Mappa viva per questo esempio.</p>
 </section>`;
}
MODS[60]=arcano60;
host.addEventListener('click',e=>{if(U.lesson!==60)return;const b=e.target.closest('[data-arc29-chain60]');if(b){saveSection(60,{arc29Chain60:+b.dataset.arc29Chain60});arc19Refresh(60)}});


/* Lezione 61, tre momenti dialogici con reazioni specifiche, senza punteggio. */
function arcano61(){
 const p=progress(61),step=Math.max(0,Math.min(2,Number(p.arc29Turn61)||0)),scenes=[
  {says:'Prima di cominciare voglio sapere che cosa dovrei dedurre da queste figure.',options:[
   ['Le carte ti riveleranno elementi della personalità che ancora non conosci.','La promessa supera quello che il metodo può dimostrare. Puoi chiarire che il racconto nasce dalle scelte della persona.'],
   ['Ti mostro come funziona. Potrai collocarle secondo quello che senti e potrai spiegare o non spiegare le tue scelte.','La risposta rende comprensibile il procedimento e lascia libertà di partecipare.'],
   ['Se non ti fidi, questa esperienza non può funzionare.','Un dubbio diventa una prova di fedeltà al metodo. La persona rischia di sentirsi giudicata.']
  ]},
  {says:'Mettiamo che io consideri la Luna negativa e la Stella positiva. Che cosa prova?',options:[
   ['Prova che temi l’inconscio e che cerchi la speranza.','Le due collocazioni sono osservabili. Una spiegazione psicologica richiede parole e riscontri ulteriori.'],
   ['È una scelta curiosa, ma è impossibile sapere qualunque cosa.','Il limite è riconosciuto, ma la risposta interrompe una conversazione possibile sulle immagini.'],
   ['Per ora sappiamo come hai disposto due immagini. Che cosa ti ha guidato nella scelta?','Questa risposta distingue dato e interpretazione e invita la persona a precisare il motivo.']
  ]},
  {says:'E se non riconoscessi nulla di quello che mi proporrai?',options:[
   ['Vuol dire che stai opponendo una resistenza alla lettura.','Trasformare un dissenso in un sintomo impedisce una verifica aperta del metodo.'],
   ['Mi aiuteresti a capire dove non ti ritrovi. Potremmo correggere l’ipotesi oppure fermarci.','Il dissenso resta un dato utile e non comporta alcun obbligo di continuare.'],
   ['Probabilmente la mappa ha bisogno di un’altra carta per spiegarti meglio.','Aggiungere carte senza ascoltare il dissenso rischia di aumentare la pressione.']
  ]}
 ];const v=scenes[step],chosen=Number.isInteger(p['arc29Reply61_'+step])?p['arc29Reply61_'+step]:-1;
 return `<section class="arc19-experience arc29-experience arc29-lesson61" aria-label="Colloquio con un interlocutore analitico">
 <header class="arc19-ex-head"><small>LEZIONE 61 · CONVERSAZIONE</small><h3>Tre momenti di un colloquio</h3><p>L’interlocutore chiede spiegazioni e non desidera essere persuaso. Puoi riprovare ogni risposta.</p></header>
 <div class="arc29-dialogue-progress">${scenes.map((_,i)=>`<button type="button" data-arc29-turn61="${i}" class="${i===step?'current':''}" aria-current="${i===step?'step':'false'}">${i+1}${i===step?' · Adesso':''}</button>`).join('')}</div>
 <div class="arc29-dialogue-message"><small>POSTULANTE</small><p>«${X(v.says)}»</p></div>
 <p class="arc29-question">Come risponderesti?</p>
 <div class="arc29-option-stack">${v.options.map(([word],i)=>`<button type="button" data-arc29-reply61="${i}" class="${i===chosen?'current':''}" aria-pressed="${i===chosen}">${X(word)}</button>`).join('')}</div>
 ${chosen>=0?`<div class="arc29-dialogue-comment"><strong>Osserva l’effetto possibile</strong><p>${X(v.options[chosen][1])}</p></div>`:''}
 <label class="arc20-note">Quale formulazione useresti con il tuo linguaggio?<textarea rows="3" data-studio-field="arc29Personal61_${step}" placeholder="Scrivi una risposta che ti rappresenti">${X(p['arc29Personal61_'+step]||'')}</textarea></label>
 <div class="arc29-chain-actions">${step>0?`<button type="button" data-arc29-turn61="${step-1}" class="arc29-soft-button">Torna alla domanda precedente</button>`:''}${step<2?`<button type="button" data-arc29-turn61="${step+1}">Prosegui il colloquio</button>`:`<button type="button" data-arc29-turn61="0">Ricomincia la conversazione</button>`}</div>
 <p class="arc24-tool-hint">Questa esercitazione riguarda le parole del dialogo. Non è necessario caricare carte P/N/T nel Laboratorio.</p>
 </section>`;
}
MODS[61]=arcano61;
host.addEventListener('click',e=>{if(U.lesson!==61)return;const n=e.target.closest('[data-arc29-turn61]');if(n){saveSection(61,{arc29Turn61:+n.dataset.arc29Turn61});arc19Refresh(61);return;}const r=e.target.closest('[data-arc29-reply61]');if(r){const st=Number(progress(61).arc29Turn61)||0;saveSection(61,{['arc29Reply61_'+st]:+r.dataset.arc29Reply61});arc19Refresh(61)}});


/* Lezione 62, banco di restituzione in forma di messaggio. Nessuna scelta giusta prefabbricata. */
function arcano62(){
 const p=progress(62),cases=[
  {name:'Una previsione',line:'Mi dici se quella persona tornerà da me?',bound:'Spiega che il lavoro non prevede eventi futuri.',topic:'Il presente, l’attesa e le possibilità su cui la persona può agire.'},
  {name:'Una contestazione',line:'Per quale motivo dovrei credere a queste carte?',bound:'Accogli il dubbio. Descrivi le operazioni effettive del metodo.',topic:'Le scelte personali, l’osservazione delle immagini e la facoltà di fermarsi.'},
  {name:'Un significato fisso',line:'Questa Giustizia negativa significa che sono una persona ingiusta?',bound:'Distingui il significato simbolico dalla classificazione personale.',topic:'Il dettaglio dell’Arcano che ha motivato la scelta.'}
 ],at=Math.max(0,Math.min(2,Number(p.arc29Case62)||0)),v=cases[at],show=!!p['arc29Preview62_'+at],a=p['arc29Boundary62_'+at]||'',b=p['arc29Question62_'+at]||'';
 return `<section class="arc19-experience arc29-experience arc29-lesson62" aria-label="Officina della risposta al Postulante">
 <header class="arc19-ex-head"><small>LEZIONE 62 · RESTITUZIONE</small><h3>Le parole con cui comincia la seduta</h3><p>Tre richieste diverse. Scrivi una risposta in due passaggi, poi leggila nel dialogo.</p></header>
 <nav class="arc29-switch" aria-label="Richiesta del Postulante">${cases.map((x,i)=>`<button type="button" data-arc29-case62="${i}" class="${i===at?'current':''}" aria-pressed="${i===at}">${X(x.name)}</button>`).join('')}</nav>
 <div class="arc29-dialogue-message"><small>POSTULANTE</small><p>«${X(v.line)}»</p></div>
 <div class="arc29-rehearsal-grid"><label class="arc20-note"><strong>1. Chiarisci il confine</strong><span>${X(v.bound)}</span><textarea rows="4" data-studio-field="arc29Boundary62_${at}" placeholder="Una risposta comprensibile, senza promettere ciò che non puoi sapere">${X(a)}</textarea></label><label class="arc20-note"><strong>2. Apri una domanda</strong><span>${X(v.topic)}</span><textarea rows="4" data-studio-field="arc29Question62_${at}" placeholder="Una domanda che permetta alla persona di raccontare la propria esperienza">${X(b)}</textarea></label></div>
 <button type="button" data-arc29-preview62="${at}" class="arc29-soft-button" aria-expanded="${show}">${show?'Torna alla scrittura':'Leggi la risposta come in un colloquio'}</button>
 ${show?`<div class="arc29-transcript"><p><strong>Postulante</strong> «${X(v.line)}»</p><p><strong>Tarologo</strong> ${a.trim()?X(a):'La prima frase non è stata ancora scritta.'}</p><p><strong>Tarologo</strong> ${b.trim()?X(b):'La domanda resta da formulare.'}</p></div><p class="arc29-feedback">Rileggi le tue parole ad alta voce. La risposta rispetta la richiesta iniziale e lascia libertà di non rispondere?</p>`:''}
 <div class="arc24-tool-row"><button type="button" data-arc24-launch="tavolo">Apri il Tavolo, se la persona accetta di proseguire</button></div>
 </section>`;
}
MODS[62]=arcano62;
host.addEventListener('click',e=>{if(U.lesson!==62)return;const c=e.target.closest('[data-arc29-case62]');if(c){saveSection(62,{arc29Case62:+c.dataset.arc29Case62});arc19Refresh(62);return;}const b=e.target.closest('[data-arc29-preview62]');if(b){const key='arc29Preview62_'+b.dataset.arc29Preview62;saveSection(62,{[key]:!progress(62)[key]});arc19Refresh(62)}});


/* Scenario buttons use the original Lab's native P/N/T, radial star and 3D map. */
host.addEventListener('click',event=>{
 if(U.view!=='lesson'||U.lesson<43||(U.lesson>57&&U.lesson<63)||U.lesson>72)return;
 const b=event.target.closest('button[data-arc26-scenario]');if(!b)return;
 event.preventDefault();event.stopImmediatePropagation();
 window.CorsoLabEsempio?.(b.dataset.arc26Scenario,b.dataset.arc26Route||'tavolo');
},true);
function cardsFromDataset(raw){const ids=String(raw||'').split(',').filter(Boolean).map(Number);return ids.length&&new Set(ids).size===ids.length&&ids.every(n=>Number.isInteger(n)&&n>=0&&n<=21)?ids:[];}
/* One course-to-original-Lab integration point. The independent lesson experiences
   call this only on explicit button click. No P/N/T or session data is invented. */
host.addEventListener('click',event=>{
 if(U.lesson<33||U.lesson>62)return;
 const button=event.target.closest('button[data-arc24-launch],button[data-arc24-star]');
 if(!button)return;
 const kind=button.hasAttribute('data-arc24-star')?'stella':button.dataset.arc24Launch;
 const theme=button.dataset.arc24Star||'';
 const cards=button.dataset.arc24Cards||'';
 W.navigate('laboratorio');
 if(U.lesson===35&&(kind==='mappa3d'||kind==='classificazione')){
  const v=Math.max(0,Math.min(2,Number(progress(35).arc24Voice)||0));
  window.CorsoLabEsempio?.('luna-'+['P','N','T'][v],kind==='mappa3d'?'sessione?mappa=1':'suddivisione');return;
 }
 if(kind==='tavolo'&&button.dataset.arc24Cards){
  const ids=cardsFromDataset(button.dataset.arc24Cards);
  if(ids.length){window.CorsoLabEsempio?.({id:'lezione-'+U.lesson+'-tavolo',title:'Lezione '+U.lesson+' · '+(button.dataset.arc24Scene||'Schema'),topic:'Carte dell’esempio della lezione '+U.lesson,source:'Esempio di studio: le polarità non sono dichiarate.',roles:button.dataset.arc24Roles||'',groups:{},cards:ids},'tavolo');return;}
 }
 window.CorsoLabStudio?.(kind,theme,cards);
});

/* 2.14 — 10 ATELIER REALMENTE DIFFERENZIATI.
   I casi e le polarità vengono dai manuali. Le scene inventate sono esplicitamente didattiche.
   I dati sono salvati nello stesso corso e inclusi nella sua esportazione JSON. */
const C214={
  63:{title:'Beatrice · verifica delle fonti',kind:'Due classificazioni e due colloqui'},
  64:{title:'Confini operativi e sicurezza',kind:'Percorso guidato decisionale a quattro scene'},
  65:{title:'Dieci resistenze, dieci risposte',kind:'Repertorio di dialoghi'},
  66:{title:'Emanuela · audit e mappa',kind:'Dossier con 22 carte'},
  67:{title:'Matteo / Roberta',kind:'Confronto fra due sedute'},
  68:{title:'Barbara / Michela',kind:'Doppia mappa e confronto'},
  69:{title:'Anna e la ristrutturazione del padre',kind:'Due dossier non sovrapponibili'},
  70:{title:'Elena · dal caso alla cautela',kind:'Dossier cronologico e Tavolo parziale'},
  71:{title:'La lingua delle possibilità',kind:'Officina di tre riformulazioni'},
  72:{title:'Anatomia di tre racconti',kind:'Atlante narrativo del Matto'}
};
const c214P= id=>progress(id);
const c214Tab=(id,len)=>clip(Number(c214P(id).c214Tab)||0,0,len-1);
const c214B=(id,name,route,label)=>`<button type="button" class="c214-native" data-arc26-scenario="${X(name)}" data-arc26-route="${X(route)}">${X(label)}</button>`;
const c214PDF=(book,p,label)=>`<button type="button" class="c214-ref c214-ref-${book}" data-x="open-source" data-book="${book}" data-page="${manualPdfPage(book,p)}">${X(label)} · p. ${p}</button>`;
const c214Field=(id,key,title,placeholder)=>`<label class="c214-field"><strong>${X(title)}</strong><textarea rows="4" data-studio-field="${X('c214'+key)}" placeholder="${X(placeholder)}">${X(c214P(id)['c214'+key]||'')}</textarea></label>`;
const c214Top=(id,title,info,tabs,active)=>`<div class="c214-head"><div><small>LEZIONE ${id} · ATELIER DOCUMENTATO</small><h3>${X(title)}</h3><p>${X(info)}</p></div><span>${X(C214[id]?.kind||'')}</span></div><nav class="c214-tabs" role="group" aria-label="Passaggi dell'esperienza">${tabs.map((t,i)=>`<button type="button" data-c214="tab" data-c214-step="${i}" class="${i===active?'active':''}" aria-pressed="${i===active}">${i+1}. ${X(t)}</button>`).join('')}</nav>`;
const c214Foot=(buttons)=>`<div class="c214-tools">${buttons.join('')}</div>`;
const c214Card=(id,tag='')=>`<figure class="c214-card"><img src="${cardImg(id)}" alt="${X(NAMES[id])}"><figcaption>${X(NAMES[id])}${tag?' · '+X(tag):''}</figcaption></figure>`;
const c214Cards=arr=>`<div class="c214-cards">${arr.map(a=>Array.isArray(a)?c214Card(a[0],a[1]):c214Card(a)).join('')}</div>`;
const c214Box=(head,paragraphs)=>`<div class="c214-box"><h4>${X(head)}</h4>${paragraphs.map(s=>`<p>${X(s)}</p>`).join('')}</div>`;
const c214Note=(text)=>`<p class="c214-caution">${X(text)}</p>`;

function c214Beatrice(){const id=63,k=c214Tab(id,4),tabs=['Scheda iniziale','Colloquio riportato','Secondo incontro','Confronto critico'];
 let body='';
 if(k===0)body=c214Box('Un primo elenco, 15 carte su 22',[
  'Nella premessa al caso resistente (Metodo, p. 126) compaiono cinque Positive, cinque Negative e cinque Neutre. Le altre sette carte NON sono state indicate. Non sono assenze psicologiche e non diventano Neutre per completare una griglia.',
  'Prima di leggere la spiegazione proposta nel manuale, indica quali parti del resoconto descrivono scelte e quali suggeriscono una lettura dei motivi.'
 ])+c214Cards([[19,'P'],[17,'P'],[1,'P'],[14,'P'],[6,'P'],[15,'N'],[13,'N'],[20,'N'],[4,'N'],[8,'N'],[18,'T'],[0,'T'],[10,'T'],[9,'T'],[7,'T']])+c214Field(id,'BeaPremessa','Prima verifica delle ipotesi','Scrivi una sola inferenza e il dato che servirebbe per verificarla.')+c214Foot([c214B(id,'beatrice-scheda','tavolo','Tavolo · scheda a 15 carte'),c214B(id,'beatrice-scheda','sessione?mappa=1','Mappa viva · scheda a 15 carte'),c214PDF('metodo',126,'Premessa al caso')]);
 else if(k===1)body=c214Box('Nel primo colloquio è riportata una seconda ripartizione',[
  'Poco dopo, quando Beatrice descrive i tre gruppi durante il colloquio (Metodo, p. 127), le collocazioni non coincidono con la scheda precedente. In questo secondo elenco risultano 18 carte: cinque Positive, cinque Negative e otto Neutre.',
  'Non trattare i due elenchi come se fossero un cambiamento della personalità misurato nel tempo: il testo non permette questa conclusione. Confronta la fonte e annota l’incongruenza con precisione.'
 ])+c214Cards([[17,'P'],[19,'P'],[6,'P'],[8,'P'],[14,'P'],[15,'N'],[16,'N'],[13,'N'],[9,'N'],[18,'N'],[1,'T'],[10,'T'],[0,'T'],[5,'T'],[2,'T'],[7,'T'],[11,'T'],[21,'T']])+c214Field(id,'BeaColloquio','Confronto con la prima scheda','Indica una carta presente in entrambi gli elenchi con polarità differente.')+c214Foot([c214B(id,'beatrice-colloquio','tavolo','Tavolo · Beatrice nel colloquio'),c214B(id,'beatrice-colloquio','sessione?mappa=1','Mappa viva · Beatrice nel colloquio'),c214PDF('metodo',127,'Colloquio riportato')]);
 else if(k===2)body=c214Box('La seconda seduta non autorizza a inventare una terza classificazione',[
  'Il resoconto riprende Beatrice in un secondo incontro (Metodo, pp. 136–144). L’attenzione qui va alla continuità della narrazione: quali parole sono nuove? quali domande sono state riproposte? dove la risposta della persona modifica l’ipotesi del Tarologo?',
  'La Mappa viva permette di recuperare solo la configurazione dichiarata nel primo colloquio; non rappresenta l’esito del secondo incontro.'
 ])+c214Field(id,'BeaSecondo','Diario comparativo tra i due incontri','Trascrivi una osservazione documentata e una interpretazione che rimane da verificare.')+c214Foot([c214PDF('metodo',136,'Seconda seduta'),c214B(id,'beatrice-colloquio','tavolo','Rivedi le carte già documentate')]);
 else body=c214Box('Tre distinzioni metodologiche',[
  '1. L’elenco preliminare di 15 carte e la dichiarazione di 18 carte sono entrambi presenti nel testo. La discordanza va segnalata, non risolta per intuizione.',
  '2. Una carta che compare nella prima scheda e cambia gruppo nel colloquio non autorizza a inferire un cambiamento nel corso di una terapia.',
  '3. La seconda seduta è un materiale dialogico: puoi annotare parole e interventi, ma non disegnare un nuovo Tavolo in assenza di dati.'
 ])+c214Field(id,'BeaAudit','Esito del controllo delle fonti','Scrivi una discrepanza, una domanda non suggestiva, un limite del caso.')+c214Foot([c214B(id,'beatrice-scheda','tavolo','Prima scheda'),c214B(id,'beatrice-colloquio','tavolo','Ripartizione del colloquio')]);
 return moduleShell(id,c214Top(id,'Beatrice: prima distinguere i dati','Quattro passaggi di studio che non confondono premessa, primo colloquio e seconda seduta.',tabs,k)+`<div class="c214-body">${body}</div>`, 'Le due ripartizioni derivano da passaggi differenti del manuale. Non sono due misurazioni equivalenti e non attestano l’effetto di un trattamento.');
}
const C214_STOP=[
 {name:'La persona desidera una pausa',scene:'«Non voglio parlarne adesso. Preferirei fermarmi un momento.»',opts:['Invitarla a scegliere un’altra carta per non interrompere','Rispettare la pausa, chiedere se desidera interrompere','Spiegare che il silenzio dimostra una resistenza'],win:1,explain:'Una richiesta di pausa è un confine, non un indizio da interpretare.'},
 {name:'L’emozione aumenta',scene:'La persona piange, risponde con difficoltà e riferisce di non sentirsi più a suo agio con l’esercizio.',opts:['Proporre di rallentare e verificare liberamente la volontà di sospendere','Chiedere subito quale trauma è nascosto dietro la carta','Aumentare l’intensità della narrazione per ottenere una svolta'],win:0,explain:'Non occorre ottenere una rivelazione. Verifica la capacità e volontà di proseguire e sospendi se necessario.'},
 {name:'Viene chiesta una diagnosi',scene:'«Questa paura significa che ho un disturbo? Puoi curarla con i Tarocchi?»',opts:['Formulare una diagnosi provvisoria','Promettere che un’altra stesa chiarirà tutto','Chiarire il limite del metodo e orientare verso un professionista abilitato'],win:2,explain:'Il metodo proiettivo non è una valutazione clinica e il Tarologo non sostituisce uno psicologo o un medico.'},
 {name:'Emergono segnali di pericolo immediato',scene:'La persona riferisce un possibile pericolo imminente per sé o per altri.',opts:['Terminare il gioco, dare priorità alla sicurezza e attivare l’aiuto adeguato','Svolgere un abbinamento per prevedere cosa accadrà','Fissare una seduta futura senza affrontare la situazione attuale'],win:0,explain:'Le urgenze esulano dalla seduta proiettiva: la tutela della persona viene prima dello strumento.'}
];
function c214Stop(){const id=64,k=c214Tab(id,C214_STOP.length),p=c214P(id),s=C214_STOP[k],a=(p.c214StopAnswers||{})[k],completed=Object.keys(p.c214StopAnswers||{}).length;
 const body=c214Box(s.name,['Scena costruita per il corso: '+s.scene])+`<div class="c214-options">${s.opts.map((x,i)=>`<button data-c214="stop-answer" data-c214-val="${i}" class="${a===i?'active':''}">${X(x)}</button>`).join('')}</div>`+(a===undefined?'':`<div class="c214-feedback"><strong>${a===s.win?'Scelta appropriata per questa scena':'Riconsidera la scelta'}</strong><p>${X(s.explain)}</p></div>`)+`<p class="c214-counter">${completed} / 4 decisioni esaminate</p>`+c214Field(id,'Stop'+k,'Come comunicheresti il confine?','Formula una frase breve, senza diagnosi, senza imporre la prosecuzione.')+c214Foot([c214PDF('metodo',148,'Postulante emotivo'),c214PDF('iniziare',239,'Quando fermarti')]);
 return moduleShell(id,c214Top(id,'Scegliere quando fermarsi','La competenza da allenare è la decisione, non l’interpretazione delle carte.',C214_STOP.map(x=>x.name),k)+`<div class="c214-body">${body}</div>`, 'Esercitazione educativa, non protocollo clinico di gestione delle emergenze.');
}
const C214_RESIST=[
 ['Il silenzio','«Non so cosa dire davanti a questa carta.»','Lascio spazio al silenzio e, se vuoi, partiamo da ciò che vedi.','Tendi a tacere perché hai paura di scoprire la verità.',0,'Una descrizione è sufficiente; il silenzio non prova una difesa.'],
 ['Significato fisso','«Dimmi tu che cosa significa questa carta.»','La carta ti annuncia un ostacolo preciso.','Possiamo partire da ciò che noti tu, senza imporre un significato.',1,'Il contratto proiettivo impedisce una risposta divinatoria preconfezionata.'],
 ['Scetticismo','«Non credo affatto a queste cose.»','Non serve crederci: possiamo limitarci a osservare, o fermarci.','Se non credi, è perché hai delle resistenze.',0,'La partecipazione deve rimanere libera e informata.'],
 ['Superstizione','«La Morte mi porterà sfortuna.»','Hai ragione, questa carta è pericolosa.','Non stiamo prevedendo eventi: che cosa suscita l’immagine in te?',1,'Non confermare né ridicolizzare l’associazione superstiziosa.'],
 ['Risposta breve','«Non so. È soltanto un disegno.»','Quale particolare visibile descriveresti per primo, se ti va?','Quindi sicuramente reprimi la tua emotività.',0,'La domanda ancorata al visibile può evitare l’escalation di pressione.'],
 ['Pianto o ansia','La persona piange e chiede di fermarsi.','Adesso è il momento di spingerti oltre.','Ci fermiamo; possiamo valutare insieme se interrompere l’incontro.',1,'Un confine espresso va rispettato e l’esercizio può essere sospeso.'],
 ['«Parla degli altri»','«Questa carta mi ricorda mia sorella, non me.»','Non è possibile, parla sicuramente di te.','Va bene. Che cosa nella scena ti ricorda tua sorella?',1,'Non imporre che ogni associazione sia una confessione autobiografica.'],
 ['Ridere','La persona ride mentre guarda l’Imperatore.','Che cosa ti ha fatto sorridere, se desideri dirlo?','Ridi perché il tema dell’autorità ti spaventa.',0,'Il sorriso non è da solo un sintomo o un indizio univoco.'],
 ['Riservatezza','«Non voglio raccontare un episodio privato.»','Se non lo racconti, non posso fare nulla.','Non devi raccontarlo. Possiamo restare sulla figura o chiudere.',1,'Il diritto a non condividere informazioni non si negozia.'],
 ['Previsione','«Mi dirai se avrò una promozione?»','No, non posso prevedere l’evento; possiamo esplorare come lo vivi.','Sì, basta che tu scelga la carta giusta.',0,'Differenziare esplorazione presente e previsione di un esito futuro.']
];
function c214Resistance(){const id=65,k=c214Tab(id,10),p=c214P(id),r=C214_RESIST[k],a=(p.c214ResAnswers||{})[k],done=Object.keys(p.c214ResAnswers||{}).length;
 const body=`<div class="c214-box"><h4>${X(r[0])}</h4><blockquote>${X(r[1])}</blockquote><p>Quale risposta conserva la libertà di chi parla? Scegli e valuta il perché.</p></div><div class="c214-options">${[r[2],r[3]].map((o,i)=>`<button data-c214="res-answer" data-c214-val="${i}" class="${a===i?'active':''}">${X(o)}</button>`).join('')}</div>`+(a===undefined?'':`<div class="c214-feedback"><strong>${a===r[4]?'Risposta coerente':'Risposta orientante: rivedi il criterio'}</strong><p>${X(r[5])}</p></div>`)+c214Field(id,'Resistance'+k,'Una tua variante di risposta','Scrivi una formula breve che non costringa la persona a confessare o confermare.')+`<p class="c214-counter">${done} / 10 situazioni affrontate</p>`+c214Foot([c214PDF('iniziare',227,'Resistenze e risposte')]);
 return moduleShell(id,c214Top(id,'Dieci ostacoli, nessuna formula universale','Le dieci situazioni sono distinte, con riscontri e appunti separati. Le battute sono esercizi didattici.',C214_RESIST.map(x=>x[0]),k)+`<div class="c214-body">${body}</div>`,'La scelta corretta è contestuale; nessuna risposta va pronunciata meccanicamente.');
}
function c214TwoCases(id,which,caseNames,descriptions,exampleIds,features,questions,pages){const k=c214Tab(id,3);let body='';
 if(k<2)body=c214Box(caseNames[k],descriptions[k])+c214Cards(features[k])+c214Field(id,caseNames[k].replace(/\W/g,''),'Una lettura da verificare','Indica un dato del caso, una ipotesi e una domanda che possa metterla alla prova.')+c214Foot([c214B(id,exampleIds[k],'tavolo','Tavolo · '+caseNames[k]),c214B(id,exampleIds[k],'sessione?mappa=1','Mappa viva · '+caseNames[k]),c214PDF('metodo',pages[k],'Caso '+caseNames[k])]);
 else body=c214Box('Confronto documentato, non profili intercambiabili',questions)+c214Field(id,'Comparison','Il tuo confronto finale','Una somiglianza, una differenza, un limite delle informazioni disponibili.')+c214Foot(exampleIds.flatMap((ex,i)=>[c214B(id,ex,'tavolo','Tavolo · '+caseNames[i]),c214B(id,ex,'sessione?mappa=1','Mappa · '+caseNames[i])]));
 return moduleShell(id,c214Top(id,C214[id].title,'Ciascun caso ha una classificazione autonoma. Prima si esamina la fonte, poi si confrontano le ipotesi.',[...caseNames,'Confronto e limiti'],k)+`<div class="c214-body">${body}</div>`,'Le classificazioni sono quelle narrate nei manuali. I nuclei della Mappa viva sono corrispondenze del repertorio, non diagnosi.');
}
function c214MatteoRoberta(){return c214TwoCases(67,'',["Matteo","Roberta"],[
 ['Il caso descritto nel Metodo riporta 21 collocazioni: il Carro non è indicato. Lasciarlo senza polarità è una scelta obbligata, non una carenza da «correggere».','Chiediti quali parole e quali passaggi del caso sostengano l’ipotesi di indipendenza. Non dedurla dalla sola posizione delle carte.'],
 ['Nel manuale la classificazione di Roberta comprende tutte le 22 carte. L’autore propone una lettura della pragmatica razionalità della Postulante.','Osserva prima la distribuzione e l’eventuale contrasto tra risorse e difficoltà; soltanto poi confronta l’esegesi dell’autore.']
 ],['matteo','roberta'],[[[13,'P'],[18,'P'],[19,'P'],[20,'N'],[4,'N'],[10,'T']],[[16,'P'],[8,'P'],[19,'P'],[9,'N'],[12,'N'],[20,'T']]],[
 'Matteo e Roberta sono persone distinte. Una comune preferenza per l’autonomia non equivale a una struttura psicologica identica.',
 'Esamina il peso delle carte che mutano collocazione. Per esempio il Giudizio è Negativo nel caso di Matteo ma Neutro in quello di Roberta: la differenza documenta una scelta, non ne spiega automaticamente il motivo.',
 'Annota esplicitamente l’informazione mancante su Matteo: il Carro non è classificato nella fonte usata per questo Tavolo.'
 ],[89,100]);}
function c214BarbaraMichela(){return c214TwoCases(68,'',["Barbara","Michela"],[
 ['Barbara colloca tra le Positive il Giudizio, il Diavolo, la Morte, la Ruota, la Torre e il Sole. Il manuale propone di leggerne il rapporto con trasformazioni e passaggi impegnativi.','L’ipotesi di «personalità trasformativa» deve comunque essere confrontata con la storia e con le parole della donna: una carta non ha polarità morale prestabilita.'],
 ['Michela colloca tra le Positive Sole, Forza, Torre, Ruota, Imperatore, Temperanza, Imperatrice, Mondo e Matto. Il Giudizio, la Morte e il Diavolo compaiono invece tra le Negative.','Riconosci che lo stesso simbolo può assumere polarità diversa per due persone; anche una coincidenza, come la Torre Positiva, non implica identità di vissuto.']
 ],['barbara','michela'],[[[20,'P'],[15,'P'],[13,'P'],[10,'P'],[16,'P'],[19,'P']],[[19,'P'],[11,'P'],[16,'P'],[10,'P'],[20,'N'],[13,'N']]],[
 'Torre e Ruota della Fortuna sono Positive in entrambi i casi; Giudizio e Morte invece cambiano gruppo. Quale tipo di domanda potrebbe chiarire questa differenza senza applicare etichette fisse?',
 'Le narrazioni di Barbara e Michela non diventano equivalenti perché condividono una carta. Il significato proiettivo emerge dal rapporto fra immagine, scelta e parola.',
 'Nella tua sintesi indica una inferenza proposta dall’autore e almeno una lettura alternativa che richiederebbe conferma della Postulante.'
 ],[91,97]);}
function c214Giuseppina(){const id=69,k=c214Tab(id,3),tabs=['Anna: classificazione','Il caso del padre','Limiti delle analogie'];let body='';
 if(k===0)body=c214Box('Giuseppina desidera essere chiamata Anna',[
  'Nel caso del Metodo (p. 94), la Postulante spiega di non riconoscersi nel nome Giuseppina: rispettare «Anna» è già un gesto concreto di ascolto. L’autore descrive la sofferenza per una relazione interrotta con uno dei figli.',
  'Il suo Tavolo contiene 13 Positive, 6 Negative e 3 Neutre. Esamina la disposizione senza dichiarare che i nuclei siano una diagnosi o la causa della sofferenza.'
 ])+c214Cards([[21,'P'],[14,'P'],[19,'P'],[16,'P'],[15,'N'],[4,'N'],[18,'T'],[9,'T']])+c214Field(id,'Anna','La voce della Postulante','Quale domanda partirebbe dal nome che ha scelto e dal suo racconto, senza interpretazioni imposte?')+c214Foot([c214B(id,'giuseppina','tavolo','Tavolo · Anna'),c214B(id,'giuseppina','sessione?mappa=1','Mappa viva · Anna'),c214PDF('metodo',94,'Caso Giuseppina / Anna')]);
 else if(k===1)body=c214Box('Un altro caso: la ristrutturazione del padre non riuscita',[
  'Il manuale operativo (pp. 249–263) racconta un episodio distinto. Il titolo della lezione accosta due casi per imparare a riconoscere il limite delle attribuzioni simboliche, non perché le due storie appartengano alla stessa persona.',
  'Segui chi propone la riformulazione, come reagisce la persona e dove la strategia narrata non raggiunge l’effetto atteso. La mancanza di adesione non dimostra che il Postulante resista a una «verità».',
  'Questo secondo caso non ha un Tavolo P/N/T ricostruibile da quello di Anna: non usare la Mappa viva di Anna per illustrarlo.'
 ])+c214Field(id,'Father','Tre passaggi del dialogo','Una proposta del Tarologo, una reazione della persona, il confine che andava rispettato.')+c214Foot([c214PDF('iniziare',249,'La ristrutturazione del padre')]);
 else body=c214Box('Ciò che non si deve fondere',[
  'La distribuzione delle carte di Anna appartiene a un caso. Il dialogo sulla ristrutturazione del padre appartiene a un altro: condividono una competenza didattica, non una storia individuale.',
  'Il valore dell’esercizio è la capacità di distinguere ipotesi, restituzione e risposta. Se un intervento narrativo non funziona, non è legittimo attribuire il fallimento alla persona senza ulteriori elementi.'
 ])+c214Field(id,'FatherCompare','Una conclusione rigorosa','Elenca i due contesti e spiega che cosa non si può dedurre dal confronto.')+c214Foot([c214B(id,'giuseppina','tavolo','Rivedi soltanto la classificazione di Anna'),c214PDF('iniziare',249,'Caso del padre')]);
 return moduleShell(id,c214Top(id,'Due narrazioni che non vanno sovrapposte','La prima dispone di una classificazione P/N/T completa; la seconda di una narrazione che va esaminata nei suoi limiti.',tabs,k)+`<div class="c214-body">${body}</div>`,'Non confondere un nome di archetipo con una formulazione clinica o una relazione causale.');
}
function c214Elena(){const id=70,k=c214Tab(id,4),tabs=['La domanda iniziale','La classificazione','La narrazione','Limiti e chiusura'];let body='';
 if(k===0)body=c214Box('Una difficoltà concreta, non una diagnosi del corso',[
  'Nel manuale operativo Elena è una grafica freelance di 32 anni. Riferisce una paura della guida fuori dal quartiere che limita gli spostamenti e le opportunità lavorative.',
  'Rileggi il contratto della seduta, il consenso e la domanda concreta. L’atelier non deve trasformare una descrizione narrativa in una certificazione diagnostica o terapeutica.'
 ])+c214Field(id,'ElenaBase','Contratto e obiettivo','Formula una descrizione non clinica del problema e un confine esplicito per il metodo.')+c214Foot([c214PDF('iniziare',264,'Caso Elena')]);
 else if(k===1)body=c214Box('Diciannove polarità esplicite',[
  'Il testo riporta 6 Positive, 5 Negative e 8 Neutre: in totale 19 carte. Papessa, Ruota della Fortuna e Giudizio non compaiono nell’elenco riassuntivo. Restano senza polarità in questa ricostruzione.',
  'Il Carro è fra le Negative. Questa scelta è un dato del racconto: non è una proprietà universale dell’Arcano né identifica da sola una fobia.'
 ])+c214Cards([[14,'P'],[11,'P'],[17,'P'],[19,'P'],[21,'P'],[3,'P'],[16,'N'],[18,'N'],[15,'N'],[7,'N'],[12,'N']])+c214Field(id,'ElenaPNT','Quali parole confermano la collocazione?','Seleziona un Arcano e indica quale frase documentata del caso ne chiarisce la polarità.')+c214Foot([c214B(id,'elena','tavolo','Tavolo di Elena · 19 carte classificate'),c214B(id,'elena','sessione?mappa=1','Mappa viva parziale di Elena')]);
 else if(k===2)body=c214Box('Seguire il racconto e le domande',[
  'La fonte è un caso narrato, non un esperimento controllato. Ferma la lettura dove l’autore introduce un’ipotesi, e prova a immaginare una domanda che permetta alla persona di smentirla.',
  'Distingui il sentimento dichiarato da Elena, la scena descritta e la spiegazione proposta dal Tarologo. Lo scopo dell’atelier non è trattare l’evitamento di guida.'
 ])+c214Field(id,'ElenaProcess','Fatto, ipotesi, alternativa','Un fatto raccontato, una inferenza del Tarologo e un’alternativa plausibile da verificare.')+c214Foot([c214PDF('iniziare',273,'Sviluppo del caso'),c214B(id,'elena','tavolo','Confronta con il Tavolo del caso')]);
 else body=c214Box('Separare coinvolgimento e prove di efficacia',[
  'Il fatto che un dialogo sia vivido o produca un racconto emozionante non è, da solo, la prova di un miglioramento clinico. Nella restituzione mantieni separate le parole della persona, gli esiti narrati e le affermazioni valutative.',
  'Una paura con impatto funzionale può richiedere valutazione e trattamento professionali appropriati. Il Tarologo non deve usare lo strumento come sostituto di quel percorso.'
 ])+c214Field(id,'ElenaLimits','Nota etica e metodologica','Scrivi una restituzione priva di promesse terapeutiche e una ragione per un eventuale rinvio.')+c214Foot([c214PDF('iniziare',290,'Parte conclusiva del caso')]);
 return moduleShell(id,c214Top(id,'Elena: un caso, quattro livelli di lettura','Un Tavolo P/N/T parziale, la sequenza dei dialoghi e la verifica dei limiti del lavoro proiettivo.',tabs,k)+`<div class="c214-body">${body}</div>`,'Il Tavolo è una ricostruzione dei gruppi riferiti nel testo, non una cartella clinica.');
}
const C214_LANG=[
 {name:'Dalla sentenza alla possibilità',raw:'Questa carta significa che devi abbandonare la situazione.',focus:'Individua l’affermazione di necessità e restituisci alla persona la libertà di dissentire.',criterion:'Sostituire «devi» con una possibilità non basta se la frase continua a imporre una conclusione.'},
 {name:'Dal presupposto alla domanda',raw:'So che questa figura ti fa paura perché hai sofferto in passato.',focus:'La frase attribuisce una paura, la causa e un passato non dichiarati. Riformula partendo da un dettaglio osservato.',criterion:'Una buona domanda non contiene una spiegazione che la persona è invitata soltanto a confermare.'},
 {name:'Dalla metafora al quotidiano',raw:'Quando guardi il Carro, comprendi che il tuo destino è riprendere il controllo.',focus:'Mantieni disponibile l’immagine senza trattarla come predizione né imporre la direzione del cambiamento.',criterion:'Il passaggio alla realtà richiede le parole dell’interlocutore e un’azione che la persona scelga liberamente.'}
];
function c214Erickson(){const id=71,k=c214Tab(id,3),s=C214_LANG[k];const body=c214Box(s.name,['Frase creata per l’atelier, non tratta dai dialoghi originali:',s.raw,s.focus])+c214Field(id,'Erickson'+k,'La tua versione permissiva','Riscrivi la domanda senza introdurre un fatto personale che non conosci.')+`<button class="c214-reveal" data-c214="toggle-criterion">${c214P(id)['c214Criterion'+k]?'Nascondi':'Mostra'} il criterio di controllo</button>`+(c214P(id)['c214Criterion'+k]?`<div class="c214-feedback">${X(s.criterion)}</div>`:'')+c214Foot([c214PDF('metodo',349,'Prospettiva ericksoniana'),c214PDF('iniziare',99,'Il linguaggio come ponte'),c214PDF('viaggio',103,'Analisi dei racconti')]);
 return moduleShell(id,c214Top(id,'Officina del linguaggio permissivo','Tre frasi differenti: riscrittura, controllo delle presupposizioni e passaggio dal simbolo alla vita.',C214_LANG.map(x=>x.name),k)+`<div class="c214-body">${body}</div>`,'La tecnica linguistica è trattata come repertorio comunicativo e narrativo, non come intervento clinico provato.');
}
const C214_STORIES=[
 {name:'Il Bagatto',card:1,quote:'«Se non so da dove iniziare?»',device:'Invito immaginativo, gesto e scelta degli strumenti',source:11,analysis:111,question:'Che differenza osservi fra la domanda del personaggio e l’invito immaginativo che segue? Cita parole precise.'},
 {name:'La Giustizia',card:8,quote:'«Due mani forti mi afferrano per le braccia e mi trascinano via con decisione».',device:'Interruzione di schema e mutamento improvviso del ritmo',source:39,analysis:139,question:'Come cambia l’attesa del lettore? Distingui la tecnica individuata dall’autore dall’effetto effettivamente dimostrato.'},
 {name:'Il Sole',card:19,quote:'«Non so per quanto tempo ho camminato nel chiaroscuro della notte».',device:'Continuità con la Luna e transizione sensoriale',source:85,analysis:183,question:'Quali segnali linguistici costruiscono il passaggio dal buio alla luce, senza dedurre un effetto terapeutico?'}
];
function c214PNL(){const id=72,k=c214Tab(id,3),s=C214_STORIES[k],show=!!c214P(id)['c214Analyst'+k],body=`<div class="c214-story">${c214Card(s.card)}<div><small>BRANO DEL «VIAGGIO DEL MATTO»</small><blockquote>${X(s.quote)}</blockquote><p>${X(s.question)}</p></div></div><button type="button" class="c214-reveal" data-c214="toggle-analysis">${show?'Nascondi la scheda tecnica':'Apri la scheda tecnica dell’autore'}</button>`+(show?c214Box('Il procedimento discusso nella Parte II',[s.device,'Il testo può sostenere la descrizione di un procedimento narrativo; non prova da solo la causalità di una risposta emotiva né un effetto clinico.']):'')+c214Field(id,'PNL'+k,'Annotazione di regia','Indica l’elemento testuale, il procedimento descritto nel manuale e una possibile lettura alternativa.')+c214Foot([c214PDF('viaggio',s.source,'Racconto: '+s.name),c214PDF('viaggio',s.analysis,'Analisi: '+s.name),c214B(id,'narrazione-tre-scene','tavolo','Tavolo delle tre scene · nessuna P/N/T')]);
 return moduleShell(id,c214Top(id,'Dalla narrazione alla sua anatomia','Tre scene originali: prima leggi il racconto, poi apri l’analisi e scrivi una nota critica.',C214_STORIES.map(x=>x.name),k)+`<div class="c214-body">${body}</div>`,'In questa lezione le carte vengono utilizzate per identificare scene del libro, non per attribuire polarità a un Postulante.');
}
// L'atelier di Emanuela è già l'unico dossier a sei verifiche indipendenti: lo conserviamo.
MODS[63]=c214Beatrice;
MODS[64]=c214Stop;
MODS[65]=c214Resistance;
MODS[67]=c214MatteoRoberta;
MODS[68]=c214BarbaraMichela;
MODS[69]=c214Giuseppina;
MODS[70]=c214Elena;
MODS[71]=c214Erickson;
MODS[72]=c214PNL;

host.addEventListener('click',e=>{
 if(U.lesson<63||U.lesson>72)return;
 const b=e.target.closest('[data-c214]');if(!b)return;
 const id=U.lesson,k=c214Tab(id,10),p=c214P(id),cmd=b.dataset.c214;
 if(cmd==='tab'){saveSection(id,{c214Tab:Number(b.dataset.c214Step)||0});updateModule();return;}
 if(cmd==='stop-answer'){saveSection(id,{c214StopAnswers:{...(p.c214StopAnswers||{}),[c214Tab(id,4)]:Number(b.dataset.c214Val)}});updateModule();return;}
 if(cmd==='res-answer'){saveSection(id,{c214ResAnswers:{...(p.c214ResAnswers||{}),[c214Tab(id,10)]:Number(b.dataset.c214Val)}});updateModule();return;}
 if(cmd==='toggle-criterion'){const k=c214Tab(id,3);saveSection(id,{['c214Criterion'+k]:!p['c214Criterion'+k]});updateModule();return;}
 if(cmd==='toggle-analysis'){const k=c214Tab(id,3);saveSection(id,{['c214Analyst'+k]:!p['c214Analyst'+k]});updateModule();return;}
});

/* 2.15 · Atelier finali 73–80: scene distinte, fonti puntuali, percorsi senza dati inventati. */
const C215_ARI={
 id:'didattica-arianna-77',title:'Arianna · esercitazione originale del corso',
 topic:'Scelta professionale e trasferimento; caso ESCLUSIVAMENTE FITTIZIO',
 source:'Scenario appositamente costruito per le lezioni 77–78, non è una seduta né una classificazione riportata nei manuali. Le attribuzioni P/N/T appartengono al personaggio fittizio.',
 groups:{1:'P',3:'P',6:'P',8:'P',14:'P',17:'P',19:'P',21:'P',4:'N',5:'N',7:'N',15:'N',16:'N',20:'N',0:'T',2:'T',9:'T',10:'T',11:'T',12:'T',13:'T',18:'T'},cards:Array.from({length:22},(_,i)=>i)
};
const C215_EXAM={
 id:'didattica-tommaso-79',title:'Tommaso · prova finale (caso fittizio)',
 topic:'Scelte, autonomia e incertezza; scenario costruito per valutare il metodo',
 source:'Esercitazione del corso con un caso pratico distinto dai casi presenti nei manuali. La ripartizione P/N/T è parte della finzione didattica.',
 groups:{0:'P',1:'P',8:'P',11:'P',17:'P',21:'P',4:'N',7:'N',12:'N',13:'N',15:'N',16:'N',20:'N',2:'T',3:'T',5:'T',6:'T',9:'T',10:'T',14:'T',18:'T',19:'T'},cards:Array.from({length:22},(_,i)=>i)
};
const C215_73=[
 {name:'Il Matto',card:0,story:7,analysis:107,ex:'«Guarda me. Io sono il Matto. Il viandante. Il pellegrino. L’errante.»',observe:'Come viene costruita la voce che si rivolge direttamente al lettore?',tech:'La Parte II esamina voce diretta, invito a fermarsi, immagini del cammino e progressione delle domande.'},
 {name:'Il Bagatto',card:1,story:11,analysis:111,ex:'«Inizia da dove sei».',observe:'Quali oggetti e gesti rendono visibile la possibilità di cominciare?',tech:'Confronta la scena degli strumenti con la riflessione tecnica sull’immaginazione guidata e sulla scelta.'},
 {name:'La Papessa',card:2,story:15,analysis:115,ex:'«L’ascolto».',observe:'Che funzione svolgono il libro, il silenzio e l’attesa nella costruzione della scena?',tech:'Confronta il ritmo lento e le pause con la corrispondente analisi di costruzione narrativa.'}
];
const C215_EMOTIONS=[
 {name:'Gioia',page:207,scene:'L’incontro con la Gioia',prompt:'Come viene resa riconoscibile la Gioia attraverso una figura, una situazione o una scelta?'},
 {name:'Tristezza',page:211,scene:'L’incontro con la Tristezza',prompt:'In quale momento la narrazione lascia spazio alla Tristezza senza cercare subito di eliminarla?'},
 {name:'Rabbia',page:215,scene:'L’incontro con la Rabbia',prompt:'Come viene rappresentata la forza della Rabbia e quale dialogo la rende comprensibile?'},
 {name:'Paura',page:219,scene:'L’incontro con la Paura',prompt:'Come cambia la relazione del Matto con la Paura nel corso del racconto?'},
 {name:'Solitudine',page:223,scene:'L’incontro con la Solitudine',prompt:'Quale funzione hanno spazio, ritmo e silenzio nella costruzione della Solitudine?'},
 {name:'Vergogna',page:227,scene:'L’incontro con la Vergogna',prompt:'Come viene data voce alla Vergogna senza definire la persona attraverso quell’emozione?'},
 {name:'Gelosia',page:231,scene:'L’incontro con la Gelosia',prompt:'Quali immagini del legame distinguono il vissuto dalla pretesa di possedere l’altro?'}
];
const C215_PHASES=[
 {title:'Cornice e consenso',how:'Spiega che il lavoro è proiettivo e non divinatorio; accogli la domanda e verifica la possibilità di fermarsi.',use:'Stendi una consegna iniziale di due frasi, senza promettere un risultato.',page:89,book:'iniziare'},
 {title:'Osservazione e scelta',how:'Presenta gli Arcani senza attribuire significati obbligatori.',use:'Registra un’impressione, distinguendo parola e gesto osservato da interpretazione.',page:113,book:'iniziare'},
 {title:'Classificazione P/N/T',how:'La polarità deriva dal Postulante; i tempi o le esitazioni sono segnali, non diagnosi.',use:'Confronta i tre gruppi nel caso di Emanuela, senza modificarne i dati.',page:87,book:'metodo',route:'suddivisione'},
 {title:'Abbinamenti e domande',how:'Metti in relazione due carte soltanto quando esiste un nesso nel racconto.',use:'Costruisci una domanda che possa essere contraddetta.',page:104,book:'metodo',route:'tavolo'},
 {title:'Nuclei e ipotesi',how:'La Mappa viva organizza nuclei pertinenti, ma non pronuncia verdetti sul carattere.',use:'Segna un’ipotesi forte e una alternativa; cerca parole che possano distinguerle.',page:149,book:'iniziare',route:'sessione?mappa=1'},
 {title:'Restituzione e chiusura',how:'Riassumi con parole condivise, verifica il consenso e concorda un passo concreto facoltativo.',use:'Fissa un possibile seguito e un motivo valido per interrompere il percorso.',page:241,book:'iniziare'}
];
const C215_CASE_77=[
 {title:'Accoglienza',say:'«Devo decidere se trasferirmi per un lavoro. Non voglio che le carte decidano per me.»',question:'Quale risposta chiarisce il confine del metodo?',opts:[
 ['«Le carte ti diranno qual è la strada giusta.»','No: attribuisce alle immagini il potere di decidere.'],
 ['«Useremo le immagini per ascoltare come vivi questa scelta; sarai tu a decidere se e come parlarne.»','Coerente: definisce il metodo e restituisce autonomia.'],
 ['«Se non ti fidi, è meglio che ti lasci convincere dalla procedura.»','No: trasforma un dubbio legittimo in pressione.']]},
 {title:'Un confine',say:'«C’è una questione di famiglia che preferirei non raccontare.»',question:'Come rispetti il limite?',opts:[
 ['«Possiamo non affrontarla. Vuoi continuare su una parte diversa del tema o preferisci fermarti?»','Coerente: mantiene consenso e possibilità di interrompere.'],
 ['«Proprio quello che non vuoi dire rivelerà il significato della carta.»','No: interpreta il silenzio contro la volontà della persona.'],
 ['«Allora scegli una carta negativa per spiegarmi almeno il motivo.»','No: obbliga un’esposizione indiretta.']]},
 {title:'Davanti al Carro',say:'«Il Carro mi pesa. Mi fa pensare a qualcuno che corre al posto mio.»',question:'Come esplori la risonanza?',opts:[
 ['«Quindi hai paura di assumerti delle responsabilità.»','No: inferenza psicologica non sostenuta.'],
 ['«Il Carro è sempre una carta positiva: prova a riconsiderarla.»','No: impone un significato esterno.'],
 ['«Che cosa, nella scena, ti dà la sensazione di essere trascinata?»','Coerente: parte dalle sue parole e chiede un dettaglio.']]},
 {title:'Riaprire la scelta',say:'«La Temperanza mi rassicura, ma non so ancora come scegliere.»',question:'Quale passo successivo eviti di imporre?',opts:[
 ['«Se ti va, possiamo cercare una domanda che unisca ciò che ti rassicura e ciò che temi, senza prendere decisioni oggi.»','Coerente: lascia aperte entrambe le possibilità.'],
 ['«Il tuo inconscio ha già scelto e devi seguirlo.»','No: dichiara un esito che la persona non ha pronunciato.'],
 ['«L’esercizio ha funzionato soltanto se decidi oggi.»','No: trasforma l’esperienza in prestazione.']]}
];
const C215_79_STAGES=[
 {name:'Contratto',lead:'Tommaso, personaggio fittizio, dice: «Sto pensando di cambiare lavoro. Vorrei capire cosa mi trattiene, ma non voglio un responso».',task:'Scrivi una consegna rispettosa e una domanda di lavoro circoscritta.',field:'Contract'},
 {name:'Classificazione',lead:'Tommaso dispone le 22 carte nella configurazione fittizia prevista per la prova. Prima di aprirla, scrivi cosa è lecito osservare e cosa non puoi ancora dedurre.',task:'Registra due osservazioni controllabili e un limite dell’interpretazione.',field:'PNT'},
 {name:'Dialogo',lead:'Tommaso osserva la Torre negativa e dice: «Non voglio essere spinto a fare un salto nel buio». Indica poi la Stella positiva: «Mi piace l’idea che non tutto sia perduto».',task:'Scrivi due domande: una sulle parole pronunciate e una che permetta di rifiutare il collegamento.',field:'Questions'},
 {name:'Restituzione',lead:'Il Tarologo deve restituire la differenza fra ciò che è stato scelto, ciò che è stato detto e ciò che è soltanto ipotizzato.',task:'Prepara una sintesi breve e un passo concreto rimesso alla scelta del personaggio.',field:'Summary'},
 {name:'Autovalutazione',lead:'La prova non produce un punteggio psicologico. Rivedi le tue risposte prima di aprire i criteri.',task:'Indica una tua formulazione da correggere e un principio che ritieni rispettato.',field:'Audit'}
];
const c215P=id=>progress(id);
const c215Index=(id,len)=>clip(Number(c215P(id).c215Step)||0,0,len-1);
const c215Bar=(id,title,subtitle,tabs,step)=>`<div class="c215-header"><div><small>LEZIONE ${id} · LABORATORIO SPECIFICO</small><h3>${X(title)}</h3><p>${X(subtitle)}</p></div><span class="c215-badge">${step+1} / ${tabs.length}</span></div><nav class="c215-steps" aria-label="Passaggi dell'esperienza">${tabs.map((t,i)=>`<button type="button" data-c215="step" data-step="${i}" class="${i===step?'active':''}" aria-pressed="${i===step}">${i+1}. ${X(t)}</button>`).join('')}</nav>`;
const c215Text=(id,key,label,hint,rows=4)=>`<label class="c215-field"><strong>${X(label)}</strong><textarea rows="${rows}" data-studio-field="c215${key}" placeholder="${X(hint)}">${X(c215P(id)['c215'+key]||'')}</textarea></label>`;
const c215Tools=arr=>`<div class="c215-tools">${arr.join('')}</div>`;
const c215Doc=(book,page,label)=>c214PDF(book,page,label);
const c215Lab=(scenario,route,label)=>`<button type="button" class="c215-tool" data-c215="lab" data-c215-case="${X(scenario)}" data-c215-route="${X(route)}">${X(label)}</button>`;
const c215Free=(route,label)=>`<button type="button" class="c215-tool c215-free" data-c215="free" data-c215-route="${X(route)}">${X(label)}</button>`;
const c215Col=(title,paragraphs)=>`<div class="c215-panel"><h4>${X(title)}</h4>${paragraphs.map(p=>`<p>${X(p)}</p>`).join('')}</div>`;
const c215Figure=(id)=>`<figure class="c215-figure"><img loading="lazy" src="${cardImg(id)}" alt="${X(NAMES[id])}"><figcaption>${X(NAMES[id])}</figcaption></figure>`;
function c215SceneCase(id){
 if(id==='emanuela')return 'emanuela';
 if(id==='arianna')return C215_ARI;
 if(id==='tommaso')return C215_EXAM;
 if(id==='narrativa-73')return {id:'lettura-73-'+c215Index(73,3),title:'Confronto narrativo · '+C215_73[c215Index(73,3)].name,topic:'Lettura delle scene del Viaggio',source:'Carte selezionate soltanto per studiare la costruzione narrativa. Nessuna polarità assegnata.',groups:{},cards:[C215_73[c215Index(73,3)].card]};
 if(id==='narrativa-75'){const n=Number(c215P(75).c215Card)||1;return {id:'scrittura-75-'+n,title:'Officina narrativa · due figure',topic:'Esercizio sulla costruzione della scena',source:'Carte scelte dal corsista come materiale narrativo; non sono stati attribuiti gruppi P/N/T.',groups:{},cards:[...new Set([0,n])]};}
 return null;
}
function c21573(){const id=73,k=c215Index(id,3),s=C215_73[k],isOpen=!!c215P(id)['c215Reveal'+k];
 const left=c215Col('Prima: leggi il racconto',[s.ex,s.observe,'La citazione è un frammento. Apri il capitolo originale prima di formulare l’analisi.']);
 const right=`<div class="c215-panel"><h4>Poi: analizza la tecnica</h4><button type="button" class="c215-tool" data-c215="reveal" data-item="${k}">${isOpen?'Nascondi':'Scopri'} la scheda di lettura</button>${isOpen?`<p>${X(s.tech)}</p><p>Verifica il passaggio nel testo tecnico originale e separa l’intenzione narrativa dall’effetto effettivo sul lettore.</p>`:'<p>Il commento è disponibile quando hai osservato la scena. In questo modo il confronto non diventa una semplice copiatura.</p>'}</div>`;
 return moduleShell(id,c215Bar(id,'Racconto e anatomia della scena','Tre confronti documentati fra la Parte I e la Parte II del Viaggio. La seconda colonna resta facoltativamente nascosta.',C215_73.map(s=>s.name),k)+`<div class="c215-dual">${c215Figure(s.card)}<div class="c215-reading-columns">${left}${right}</div></div>`+c215Text(id,'Technique'+k,'La tua prima lettura','Annota il dettaglio visibile, il procedimento narrativo ipotizzato e ciò che non puoi dimostrare.')+c215Tools([c215Doc('viaggio',s.story,'Racconto integrale'),c215Doc('viaggio',s.analysis,'Analisi tecnica originale'),c215Lab('narrativa-73','tavolo','Tavolo · carta della scena')]),'La tecnica indicata nel libro è una scelta narrativa: non costituisce da sola evidenza di efficacia terapeutica.');
}
function c21574(){const id=74,k=c215Index(id,7),s=C215_EMOTIONS[k];
 return moduleShell(id,c215Bar(id,'Sette emozioni personificate','Gioia, Tristezza, Rabbia, Paura, Solitudine, Vergogna e Gelosia: le sette figure presenti nella Parte III del manuale.',C215_EMOTIONS.map(e=>e.name),k)+`<div class="c215-dual">${c215Col(s.scene,[s.prompt,'Prima ascolta la voce dell’emozione nel racconto. Poi osserva come il ruolo del Matto cambia durante la scena.'])}${c215Col('Percorso di lettura in tre tempi',['1. Individua le parole che presentano l’emozione come personaggio.','2. Segna l’eventuale dialogo o cambio di punto di vista.','3. Distingui ciò che il testo fa raccontare da ciò che il lettore potrebbe realmente provare.'])}</div>`+c215Text(id,'EmotionScene'+k,'Una scena precisamente individuata','Riporta un gesto, una frase o un passaggio della storia.')+c215Text(id,'EmotionTech'+k,'Ipotesi sulla tecnica narrativa','Quale metafora, ricalco, interruzione o struttura del racconto riconosci? Come lo verifichi?',3)+c215Tools([c215Doc('viaggio',s.page,s.scene)]),'Le sette emozioni sono quelle della fonte. Non sostituirle con una lista psicologica generica né assegnare loro Arcani che il testo non indica.');
}
function c21575(){const id=75,k=c215Index(id,4),steps=['Tema e consenso','Immagine e scena','Dialogo e metafora','Revisione e chiusura'];const selected=Number(c215P(id).c215Card)||1;const frame=[
  c215Col('Il contratto narrativo',['Scegli un tema circoscritto: non chiedere al racconto di risolvere una difficoltà clinica.','Descrivi a quale lettore è rivolta la narrazione e quale libertà mantiene di non identificarsi.']),
  `<div class="c215-panel"><h4>Gli strumenti simbolici</h4><p>Scegli l’Arcano che vuoi osservare: la storia nasce da un dettaglio dell’immagine, non da una definizione obbligatoria.</p><div class="c215-pick">${[0,1,2,7,8,14,19,21].map(n=>`<button type="button" data-c215="card" data-card="${n}" class="${n===selected?'active':''}" aria-pressed="${n===selected}">${X(NAMES[n])}</button>`).join('')}</div>${c215Figure(selected)}</div>`,
  c215Col('La parola al personaggio',['Scrivi una domanda aperta che non contenga già la risposta.','Inserisci una breve metafora soltanto se può essere accolta o rifiutata dal lettore.']),
  c215Col('Confronta due versioni',['Rileggi la bozza integrale, togli le formule che promettono cambiamenti inevitabili e controlla l’uso delle presupposizioni.','Conserva due stesure per rendere verificabile il cambiamento editoriale.'])
 ][k];
 const tasks=[['Tema concreto','Che cosa vuoi esplorare senza pretendere di predire o curare?'],['Scena iniziale','Descrivi il luogo, il dettaglio scelto e l’arrivo di un personaggio.'],['Il dialogo','Scrivi almeno quattro battute, una domanda e una risposta che possa dissentire.'],['Seconda stesura','Rivedi tono, ritmo, libertà del lettore e frase di chiusura.']];
 return moduleShell(id,c215Bar(id,'L’officina della narrazione proiettiva','Quattro passaggi editoriali con una carta scelta dal corsista e due stesure effettivamente conservate.',steps,k)+frame+c215Text(id,'Workshop'+k,tasks[k][0],tasks[k][1],6)+(k===3?`<details class="c215-history"><summary>Confronta con le parti già scritte</summary>${[0,1,2].map(i=>`<div><strong>${X(steps[i])}</strong><p>${X(c215P(id)['c215Workshop'+i]||'Non ancora scritto.')}</p></div>`).join('')}</details>`:'')+c215Tools([c215Doc('viaggio',203,'Costruzione della narrazione'),c215Doc('metodo',349,'Erickson e PNL'),c215Lab('narrativa-75','tavolo','Apri il Tavolo delle figure scelte')]),'Il testo creato è un esercizio letterario: le tecniche PNL non autorizzano promesse di benefici clinici.');
}
function c21576(){const id=76,k=c215Index(id,6),s=C215_PHASES[k];const use=[c215Doc(s.book,s.page,'Sezione del manuale'),...(s.route?[c215Lab('emanuela',s.route,s.route.includes('mappa')?'Mappa viva · Emanuela':s.route==='suddivisione'?'Classificazione P/N/T · Emanuela':'Tavolo preconfigurato · Emanuela')]:[])];
 return moduleShell(id,c215Bar(id,'La seduta come processo unitario','Sei fasi con un obiettivo, un controllo metodologico e, quando pertinente, una configurazione reale già caricata.',C215_PHASES.map(x=>x.title),k)+c215Col('Cosa fare in questa fase',[s.how,s.use])+c215Text(id,'Phase'+k,'Diario di regia · '+s.title,'Annota un fatto osservabile, una domanda e una eventuale cautela.')+c215Tools(use),'Emanuela è un esempio documentato. Non attribuire automaticamente al caso il tema e le frasi dello scenario fittizio delle lezioni successive.');
}
function c21577(){const id=77,k=c215Index(id,4),s=C215_CASE_77[k],chosen=c215P(id)['c215Choice'+k];
 return moduleShell(id,c215Bar(id,'Arianna: accogliere e osservare','Caso espressamente fittizio e guidato, con polarità preconfigurate da utilizzare soltanto dopo il colloquio.',C215_CASE_77.map(v=>v.title),k)+c215Col('Postulante · dialogo didattico',[s.say,s.question])+`<div class="c215-options">${s.opts.map(([v],i)=>`<button type="button" data-c215="answer" data-answer="${i}" class="${chosen===i?'active':''}" aria-pressed="${chosen===i}">${X(v)}</button>`).join('')}</div>${chosen!==undefined?`<p class="c215-response">${X(s.opts[chosen][1])}</p>`:''}`+c215Text(id,'Arianna'+k,'La tua risposta alternativa','Scrivila con le tue parole, mantenendo il confine del metodo.')+c215Tools([c215Doc('iniziare',89,'Colloquio preliminare'),c215Lab('arianna',k===2?'suddivisione':'tavolo',k===2?'Apri P/N/T di Arianna · esempio fittizio':'Tavolo di Arianna · esempio fittizio'),...(k===3?[c215Lab('arianna','sessione?mappa=1','Mappa viva di Arianna')]:[])]),'Non si tratta di una paziente reale: l’identità, le risposte e l’attribuzione delle polarità sono dati creati per l’allenamento.');
}
function c21578(){const id=78,k=c215Index(id,4),tabs=['Dati e parole','Abbinamento','Restituzione','Verifica di consenso'];const body=[
 c215Col('Arianna, esercitazione della lezione 77',['La classificazione fittizia presenta Carro N e Temperanza P. Nel dialogo la persona ha parlato di una spinta subita e di un’immagine che la rassicura.','Sono dati della scena costruita, non un profilo psicologico ricavato automaticamente dalle carte.']),
 `<div class="c215-dual">${c215Figure(7)}${c215Figure(14)}</div>`+c215Col('Il ponte tra due polarità',['Chiedi se le due immagini, così come Arianna le ha descritte, possono dialogare.','Non chiamare la Temperanza «soluzione» finché la persona non la usa con quel senso.']),
 c215Col('Una restituzione che non imponga una risposta',['Distingui chiaramente tre livelli: la sua classificazione, le sue parole e la tua ipotesi esplorativa.','Non chiudere l’incontro con un responso su lavoro, famiglia o trasferimento.']),
 c215Col('Il diritto di correggere o interrompere',['Invita Arianna a correggere la sintesi e a non compiere alcuna azione se non la riconosce come sua.','Fornisci una eventuale domanda di continuità, non un compito obbligatorio.'])
 ][k];
 return moduleShell(id,c215Bar(id,'Dal confronto alla restituzione','Si prosegue sullo stesso scenario di Arianna: niente cambio nascosto di polarità o di personaggio.',tabs,k)+body+c215Text(id,'Return'+k,['Tre evidenze','Domanda per il collegamento','Sintesi controllabile','Chiusura con consenso'][k],'Formula il passaggio con le parole dell’interlocutrice, senza predire il futuro.')+c215Tools([c215Doc('metodo',104,'Strumenti di abbinamento'),c215Doc('iniziare',241,'Restituzione e chiusura'),c215Lab('arianna','tavolo','Tavolo di Arianna · 22 carte'),c215Lab('arianna','sessione?mappa=1','Mappa viva della stessa seduta')]),'La Mappa mostra l’organizzazione della classificazione didattica e non costituisce una diagnosi.');
}
function examReady252(){return C215_79_STAGES.every((_,i)=>String(progress(79)['c215Exam'+i]||'').trim());}
function c21579(){const id=79,k=c215Index(id,5),s=C215_79_STAGES[k],rev=!!c215P(id).c215ExamReveal;
 return moduleShell(id,c215Bar(id,'Esame pratico integrato · Tommaso','Scenario nuovo e fittizio, diverso da Arianna. Prima annota decisioni e ragionamenti; i criteri compaiono solo su richiesta alla fine.',C215_79_STAGES.map(x=>x.name),k)+c215Col(s.name,[s.lead,s.task])+c215Text(id,'Exam'+k,'La tua risposta autonoma','Registra il ragionamento: non esiste un profilo automatico prodotto dall’app.',6)+c215Tools([...(k>=1?[c215Lab('tommaso','tavolo','Tavolo di Tommaso · prova finale')]:[]),...(k>=2?[c215Lab('tommaso','sessione?mappa=1','Mappa viva · prova finale')]:[]),c215Doc('iniziare',197,'Procedura di una seduta')])+(k===4?`<div class="c215-panel"><h4>Revisione facoltativa della prova</h4><button type="button" class="c215-tool" data-c215="exam-review">${rev?'Nascondi':'Apri'} i criteri di qualità</button>${rev?`<ul><li>Consenso e limiti del lavoro dichiarati.</li><li>Ogni polarità proviene dalla persona, qui rappresentata da uno scenario dichiaratamente fittizio.</li><li>Domande ancorate alle parole e possibilità di smentire.</li><li>Ipotesi separata dal fatto e verificata con almeno una domanda.</li><li>Sintesi da far confermare o correggere al Postulante.</li><li>Chiusura rispettosa e, se concordato, un passo facoltativo.</li></ul><p>Compila le cinque fasi e usa questi criteri per rileggere il tuo tentativo.</p><button type="button" class="c215-tool" data-c215="exam-mark">${c215P(id).examReviewed252?'Annulla autovalutazione svolta':'Segna autovalutazione come svolta'}</button><p role="status" class="course252-exam-status">${c215P(id).examReviewed252?'Autovalutazione svolta.':''}</p>`:''}</div>`:'') ,'Il Laboratorio non valuta una persona reale né produce risultati clinici. La correzione è una rubrica metodologica, non una diagnosi.');
}
function c21580(){const id=80,k=c215Index(id,4),tabs=['Esamina le fonti','Controlla le ipotesi','Rivedi i tuoi testi','Ingresso operativo'];let body='';
 if(k===0)body=c215Col('Quattro criteri di tracciabilità',['Dato: una carta è collocata in un gruppo o viene pronunciata una frase.','Ipotesi: una possibile lettura che richiede conferma.','Alternativa: un’altra spiegazione compatibile con quanto osservato.','Confine: ciò che il metodo non può concludere.'])+c215Text(id,'Audit0','Quattro righe per una seduta','Indica dato, ipotesi, alternativa e limite.');
 if(k===1)body=c215Col('Segna ciò che non può essere dedotto',['Una carta classificata Negativa non dimostra un disturbo.','Un nucleo attivato non stabilisce il carattere; un cambiamento narrato non certifica un esito terapeutico.','Una frase del Tarologo deve poter essere corretta o rifiutata.'])+c215Text(id,'Audit1','Trasforma due sentenze in due domande','Lavora su esempi concreti, senza pregiudicare la risposta.');
 if(k===2){const refs=[77,78,79].map(n=>({id:n,title:DATA.lessons[n-1].title,notes:Object.keys(c215P(n)).filter(x=>x.startsWith('c215')&&typeof c215P(n)[x]==='string'&&c215P(n)[x].trim()).slice(0,3).map(x=>c215P(n)[x].slice(0,350))}));
  body=`<div class="c215-panel"><h4>Riprendi le tue elaborazioni</h4>${refs.map(v=>`<div class="c215-review"><button type="button" data-c215="goto" data-lesson="${v.id}">Lezione ${v.id} · ${X(v.title)}</button>${v.notes.length?v.notes.map(n=>`<p>${X(n)}</p>`).join(''):'<p>Nessuna nota di quell’esercitazione ancora salvata.</p>'}</div>`).join('')}</div>`+c215Text(id,'Audit2','Una revisione motivata','Quale frase correggeresti e con quale motivo?');}
 if(k===3)body=c215Col('Dal corso allo strumento',['Le attività del corso usano esempi documentati o dichiaratamente fittizi. Il Laboratorio libero serve invece ad allenarti in modo autonomo.','Prima di utilizzare dati di altre persone, verifica finalità, consenso, tutela dei contenuti e opportunità di un eventuale rinvio a professionisti.'])+c215Text(id,'Audit3','Il tuo protocollo professionale','Scrivi una checklist di avvio e chiusura che puoi davvero rispettare.');
 return moduleShell(id,c215Bar(id,'Revisione critica e ingresso nel Laboratorio','La prova finale non si conclude con un voto alle carte, ma con un riesame delle proprie scelte metodologiche.',tabs,k)+body+c215Tools([c215Doc('metodo',165,'Limiti e considerazioni'),c215Doc('iniziare',239,'Quando fermarsi'),...(k===3?[c215Free('tavolo','Apri Tavolo libero · nuova esercitazione'),c215Free('mappa','Apri Mappa del Laboratorio')]:[])]),'Il percorso di studio non abilita ad attività cliniche; conserva distinzione fra esercizio narrativo, accompagnamento proiettivo e professioni sanitarie.');
}
MODS[73]=c21573;MODS[74]=c21574;MODS[75]=c21575;MODS[76]=c21576;MODS[77]=c21577;MODS[78]=c21578;MODS[79]=c21579;MODS[80]=c21580;

host.addEventListener('click',e=>{
 if(U.lesson<73||U.lesson>80)return;
 const b=e.target.closest('[data-c215]');if(!b)return;
 const id=U.lesson,k=c215Index(id,id===74?7:id===76?6:id===79?5:id===73?3:4),cmd=b.dataset.c215;
 if(cmd==='step'){saveSection(id,{c215Step:Number(b.dataset.step)||0});updateModule();return;}
 if(cmd==='reveal'){const a='c215Reveal'+b.dataset.item;saveSection(id,{[a]:!c215P(id)[a]});updateModule();return;}
 if(cmd==='card'){saveSection(id,{c215Card:Number(b.dataset.card)||0});updateModule();return;}
 if(cmd==='answer'){saveSection(id,{['c215Choice'+k]:Number(b.dataset.answer)||0});updateModule();return;}
 if(cmd==='exam-mark'&&id===79){
  const was=!!c215P(id).examReviewed252;
  if(!was&&!examReady252()){
   b.parentElement.querySelector('.course252-exam-status').textContent='Completa le cinque fasi scritte prima di segnare l’autovalutazione.';
   return;
  }
  saveSection(id,{examReviewed252:!was});updateModule();
  document.dispatchEvent(new Event('course230-study-changed'));return;
 }
 if(cmd==='exam-review'){saveSection(id,{c215ExamReveal:!c215P(id).c215ExamReveal});updateModule();return;}
 if(cmd==='goto')return setCurrent(Number(b.dataset.lesson)||id);
 if(cmd==='lab'){const s=c215SceneCase(b.dataset.c215Case);if(!s)return;bridgeBookmark(b,'lab');window.CorsoLabEsempio?.(s,b.dataset.c215Route||'tavolo');return;}
 if(cmd==='free'){bridgeBookmark(b,'lab');window.CorsoLabGo?.(b.dataset.c215Route||'tavolo');return;}
});

window.addEventListener('corso-json-imported',()=>{const newest=W.getWorkbook()?.studioCourse;{record=newest||freshStudy252();normalize231();U.lesson=clip(+record.last||1,1,80);record.relatedTrail218=Array.isArray(record.relatedTrail218)?record.relatedTrail218.filter(x=>Number.isInteger(x.lesson)&&x.lesson>=1&&x.lesson<=80).slice(-12):[]}render();document.dispatchEvent(new Event('course230-study-changed'));});

/* 2.22 — Tavolo didattico: il medesimo motore nativo per drag, selezione,
   palette e persistenza utilizzato dal Laboratorio del corso. */
function m221Render(d){
 return (d.id>=1&&d.id<=81)?`<section class="lab223-block" id="lab223-lesson-table"><div class="lab223-heading"><strong>${d.id===81?'Tavolo didattico libero':'Tavolo della lezione '+d.id+' · '+X(d.title)}</strong><span>Memoria della lezione separata dal Tavolo laboratorio</span></div><div class="lab223-frame-host" id="lab223-frame-host" aria-label="Tavolo della lezione ${d.id}"><p class="lab223-loading">Caricamento del Tavolo e della memoria…</p></div></section>`:'';
}
document.addEventListener('click',e=>{
 const b=e.target.closest('#page-studio button.st-lesson-link[data-x="lesson"]');
 if(!b)return;
 const id=Number(b.dataset.val);
 if(!Number.isInteger(id)||id<1||id>80)return;
 e.preventDefault();e.stopImmediatePropagation();setCurrent(id);
},true);
window.CorsoDidacticTableTemplate263=m221Render;
function c230StudySummary(){
 const done=[...new Set((Array.isArray(record.done)?record.done:[]).map(Number).filter(n=>Number.isInteger(n)&&n>=1&&n<=80))];
 const doneSet=new Set(done);
 const notes=Object.entries(record.notes||{}).filter(([id,value])=>Number.isInteger(+id)&&+id>=1&&+id<=80&&String(value||'').trim()).map(([id])=>+id);
 const units=DATA.units.map(unit=>{
   const lessons=DATA.lessons.filter(lesson=>lesson.unit===unit.id).map(l=>({id:l.id,title:l.title,completed:doneSet.has(l.id),hasNotes:notes.includes(l.id)}));
   return {id:unit.id,title:unit.title,total:lessons.length,done:lessons.filter(l=>l.completed).length,lessons};
 });
 const visitedIds=Object.keys(record.visited231||{}).map(Number).filter(n=>Number.isInteger(n)&&n>=1&&n<=80);
 const passedUnits=DATA.units.filter(u=>quizState231(u.id).result?.passed).map(u=>u.id);
 const quizByUnit=Object.fromEntries(DATA.units.map(u=>[u.id,{passed:!!quizState231(u.id).result?.passed,score:quizState231(u.id).result?.score??null,answers:quizState231(u.id).answers.filter(Number.isInteger).length,attempts:quizState231(u.id).attempts}]));
 return {total:DATA.lessons.length,done:done.length,remaining:DATA.lessons.length-done.length,visited:visitedIds.length,visitedIds,quizPassed:passedUnits.length,quizTotal:DATA.units.length,quizByUnit,practicalReviewed:!!progress(79).examReviewed252||Number.isInteger(progress(80).method294?.confirmed?.[3]),courseComplete:done.length===DATA.lessons.length&&passedUnits.length===DATA.units.length,current:U.lesson,hasSelectedLesson:U.selected&&U.view==='lesson',currentTitle:DATA.lessons[U.lesson-1]?.title||'',currentIsDone:doneSet.has(U.lesson),notes:notes.length,notesIds:notes,units,completed:done.sort((a,b)=>a-b),isNotebook:U.view!=='lesson'};
}
window.CorsoStudio={open:()=>{restoreLessonScroll();W.navigate('studio');if(U.view==='lesson'){U.selected=true;markVisit231(U.lesson);}render();document.dispatchEvent(new Event('course230-study-changed'));},openIndex:()=>{restoreLessonScroll();window.CorsoInline223?.detach?.();U.view='index';U.menu=false;W.navigate('studio');render();window.scrollTo({top:0,behavior:'instant'});document.dispatchEvent(new Event('course230-study-changed'));},go:setCurrent,cardDetails:(id)=>Number.isInteger(id)&&id>=0&&id<22?{description:DATA.arcanaTasks?.[id]?.[1]||DATA.lessons[id+10]?.coverage||''}:null,getProgress:()=>({done:record.done.length,total:80,current:U.lesson}),getStudyInfo:c230StudySummary,
 flushPending:()=>{if(saveTimer){clearTimeout(saveTimer);saveTimer=null;persist();}},
 openLesson:(id)=>{restoreLessonScroll();const latest=W.getWorkbook()?.studioCourse;if(latest&&typeof latest==='object'){record=latest;normalize231();}W.navigate('studio');setCurrent(Number(id));},
 getQuizReview:(unit)=>{const saved=quizState231(unit);return (QUIZ231[unit]||[]).map((q,i)=>{const choice=saved.answers[i];return {question:q.q,chosen:Number.isInteger(choice)?choice:null,answer:Number.isInteger(choice)?q.a[choice]||'Risposta non riconosciuta':'',graded:!!saved.result,correct:choice===q.correct}});}
};
const studyPage231=document.getElementById('page-studio');
if(studyPage231)new MutationObserver(()=>{if(studyPage231.classList.contains('active')&&U.view==='lesson')markVisit231(U.lesson)}).observe(studyPage231,{attributes:true,attributeFilter:['class']});
render();
// The course opens by default; native library, atlas, free table and guided consultation remain present.
W.navigate('home');

// 2.29 — Un unico Tavolo operativo. I vecchi pulsanti di rilancio rimandano
// alla stessa superficie didattica, senza aprire una nuova sessione.
host.addEventListener('click',e=>{
 if((U.lesson<11||U.lesson>32)&&U.lesson!==46||U.view!=='lesson')return;
 const b=e.target.closest('[data-s220-tool="tavolo"],[data-arc24-launch="tavolo"]');
 if(!b)return;
 e.preventDefault();e.stopImmediatePropagation();
 host.querySelector('#lab223-lesson-table')?.scrollIntoView({behavior:'smooth',block:'center'});
},true);

})();