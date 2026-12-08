/* GB_I18N_UNIVERSAL_V2: presentation only; never translate data values or HTML. */
(()=>{
 'use strict';
 /* GB_LANG16_V1 */
 const L=["pl", "en", "de", "fr", "es", "it", "pt", "nl", "cs", "sk", "ro", "hu", "uk", "lt", "bg", "ru"], PLMONTH=['styczeń','luty','marzec','kwiecień','maj','czerwiec','lipiec','sierpień','wrzesień','październik','listopad','grudzień'], GEN=['stycznia','lutego','marca','kwietnia','maja','czerwca','lipca','sierpnia','września','października','listopada','grudnia'];
 const lang=()=>{try{const x=window.gbI18n?.language||JSON.parse(localStorage.getItem('gb-rozliczenia-wyglad-v2')||'{}').lang||'pl';return L.includes(x)?x:'pl'}catch(e){return 'pl'}};
 const normalize=s=>String(s??'').trim().replace(/\s+/gu,' ');
 const catalog=new Set((window.gbUiCatalog||[]).map(normalize));
 /* GB_I18N_V2_STATS_FIX */
 const fixed={...(window.gbUiFixed||{}),...{"Razem za rok": {"en": "Annual total", "de": "Jahressumme", "fr": "Total annuel"}, "Kilometry z zamkniętych tras": {"en": "Distance from completed trips", "de": "Kilometer abgeschlossener Fahrten", "fr": "Kilomètres des trajets terminés"}, "Inne czynności": {"en": "Other work", "de": "Andere Arbeiten", "fr": "Autres tâches"}, "Dni z wpisem pracy": {"en": "Days with work entries", "de": "Tage mit Arbeitseintrag", "fr": "Jours avec saisie de travail"}, "Dni z wpisem trasy": {"en": "Days with trip entries", "de": "Tage mit Fahrteintrag", "fr": "Jours avec saisie de trajet"}, "Dni w domu": {"en": "Days at home", "de": "Tage zu Hause", "fr": "Jours à domicile"}, "Dni urlopu": {"en": "Leave days", "de": "Urlaubstage", "fr": "Jours de congé"}, "Stroiki pozostają na 70%. Ustawienia zapisują się automatycznie. Ta sekcja znika 1 stycznia.": {"en": "Decorations remain at 70%. Settings are saved automatically. This section disappears on 1 January.", "de": "Die Dekoration bleibt bei 70 %. Die Einstellungen werden automatisch gespeichert. Dieser Abschnitt verschwindet am 1. Januar.", "fr": "Les décorations restent à 70 %. Les paramètres sont enregistrés automatiquement. Cette section disparaît le 1er janvier."}, "Gigabajt — Kalendarz rozliczeń": {"en": "Gigabajt — Billing calendar", "de": "Gigabajt — Abrechnungskalender", "fr": "Gigabajt — Calendrier des décomptes"}}};
 const reverse=new Map();
 const old=window.gbI18n?.dictionaries||{};
 const known=new Map();
 for(const [l,dict] of Object.entries(old))for(const [k,v] of Object.entries(dict)){
  catalog.add(normalize(k));if(!known.has(k))known.set(k,{});known.get(k)[l]=v;
 }
 for(const [k,dict] of Object.entries(fixed)){catalog.add(k);known.set(k,{...known.get(k),...dict});}
 // Prefer source keys over coincidentally identical translated values (e.g. Polish So vs German So).
 for(const [k,dict] of known)for(const v of Object.values(dict))if(!catalog.has(normalize(v))&&!reverse.has(normalize(v)))reverse.set(normalize(v),k);
 const brand='Gigabajt — Kalendarz rozliczeń';
 const brandAliases=new Set([brand,...Object.values(fixed[brand]),'Gigabyt - Billing Calendar']);
 const canonical=x=>brandAliases.has(x)?brand:catalog.has(x)?x:reverse.get(x)||window.gbI18n?.source?.(x)||x;
 const ready=new Set(),checking=new Map(),failed=new Map(),queued=new Map();
 const records=new WeakMap(),attrs=new WeakMap(),writers=new WeakMap(),docs=new Map();
 const missing=new Set();let scheduled=false,dirtyAll=true,epoch=0,refreshTimer=0;
 let lastLanguage=lang();function nativeLang(){try{window.GBTranslate?.postMessage(JSON.stringify({op:'language',lang:lang()}))}catch(e){}}
 const skip='script,style,svg,canvas,textarea,input,[contenteditable=true],[data-gb-i18n-skip],.gb-birthday-header-v2713,#calendar .day,.money,#gbTime,#gbDate,#gbGpsStateLabel,#gbLanguage option';
 const countries={"Wielka Brytania":"GB","Niemcy":"DE","Polska":"PL","Francja":"FR","Austria":"AT","Belgia":"BE","Luksemburg":"LU","Holandia":"NL","Czechy":"CZ","Włochy":"IT","Hiszpania":"ES","Portugalia":"PT","Szwajcaria":"CH","Słowacja":"SK","Węgry":"HU","Dania":"DK","Szwecja":"SE","Norwegia":"NO","Irlandia":"IE","Rumunia":"RO","Bułgaria":"BG","Grecja":"GR","Słowenia":"SI","Litwa":"LT","Łotwa":"LV","Estonia":"EE","Chorwacja":"HR","Finlandia":"FI"};
 const weekdays=['Pn','Wt','Śr','Cz','Pt','So','Nd'];
 const caps=s=>s.charAt(0).toUpperCase()+s.slice(1);
 function pair(from,to){return [from,to].sort().join(':')}
 function check(from,to,download=false){
  if(from===to)return Promise.resolve(true);
  const k=pair(from,to);
  if(ready.has(k)&&!download)return Promise.resolve(true);
  if(checking.has(k)){const current=checking.get(k);return download&&!current.download?current.task.then(ok=>ok||check(from,to,true)):current.task;}
  if(!download&&failed.has('model:'+k))return Promise.resolve(false);
  const task=window.gbAutoI18n.request(from,to,from==='en'?'Settings':'Ustawienia',download)
   .then(()=>{ready.add(k);failed.delete('model:'+k);for(const key of failed.keys())if(key.startsWith(k+'|'))failed.delete(key);return true},()=>{failed.set('model:'+k,Date.now());return false})
   .finally(()=>{checking.delete(k);invalidate();});
  checking.set(k,{task,download});return task;
 }
 function download(l){return check(l==='pl'?'en':'pl',l,true)}
 function hasModel(l){return ready.has(pair(l==='pl'?'en':'pl',l))}
 function probe(l){return check(l==='pl'?'en':'pl',l)}
 // Keep time, dates, numeric values, road codes, URLs, acronyms and identifiers verbatim.
 const protectedRx=/https?:\/\/[^\s|]+|\b(?:[A-Z]{1,3}[- ]?\d{1,5}[A-Z]?|Gigabajt|ADR|GPS|DMC|PDF|JSON|HH:MM|VCI|PLN|UTC)\b|\d+(?:[.,:/–-]\d+)*(?:\s*%)?/gu;
 function parts(text){const tokens=[];const key=text.replace(protectedRx,m=>{tokens.push(m);return 'GBX'+String(tokens.length-1).padStart(3,'0')+'XGB'});return {key,tokens}}
 function restore(s,tokens){let ok=true;const counts=new Array(tokens.length).fill(0);const out=s.replace(/GBX(\d{3})XGB/g,(_,n)=>{const i=+n;if(i>=tokens.length){ok=false;return _}counts[i]++;return tokens[i]});return ok&&counts.every(n=>n===1)?out:null}
 function machine(from,to,raw){
  if(from===to)return raw;
  if(!window.gbAutoI18n||raw.length>4500)return null;
  const {key,tokens}=parts(raw);const k=pair(from,to)+'|'+JSON.stringify([from,to,key]);
  const cached=window.gbAutoI18n.cached(from,to,key);
  if(cached!==null){const result=restore(cached,tokens);if(result!==null)return result;failed.set(k,Date.now());return null}
  if(!ready.has(pair(from,to))){check(from,to).catch(()=>{});return null}
  if(!queued.has(k)&&!failed.has(k)&&queued.size<80){
   const job=window.gbAutoI18n.translate(from,to,key).then(x=>{if(restore(x,tokens)===null)failed.set(k,Date.now())},()=>failed.set(k,Date.now())).finally(()=>{queued.delete(k);if(!refreshTimer)refreshTimer=setTimeout(()=>{refreshTimer=0;invalidate()},100)});queued.set(k,job);
  }
  return null;
 }
 function dateWord(raw,l){
  let m=raw.match(/^([\p{L}]+)\s+(\d{4})$/u);let i=m?PLMONTH.indexOf(m[1].toLowerCase()):-1;
  if(i>=0)return caps(new Intl.DateTimeFormat(l,{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(Date.UTC(+m[2],i,1))));
  m=raw.match(/^(\d{1,2})\s+([\p{L}]+)$/u);i=m?GEN.indexOf(m[2].toLowerCase()):-1;
  if(i>=0&&+m[1]>0&&+m[1]<=31)return new Intl.DateTimeFormat(l==='en'?'en-GB':l,{day:'numeric',month:'long',timeZone:'UTC'}).format(new Date(Date.UTC(2026,i,+m[1])));
  return null;
 }
 function staticText(raw,l){
  if(l==='pl')return catalog.has(raw)||known.has(raw)||dateWord(raw,l)?raw:null;
  if(known.get(raw)?.[l])return known.get(raw)[l];
  if(raw==='Gigabajt — Kalendarz rozliczeń')return 'Gigabajt — '+(staticText('Kalendarz rozliczeń',l)||'Kalendarz rozliczeń');
  const metric=raw.match(/^([^:]+):(\s*)([+−-]?\d.*)$/u);
  if(metric){const k=canonical(metric[1].trim());
   const rest=metric[3].replace(/\b(?:PLN|km|h|min|s)\b|zł|[%€£]/gu,'');
   if((catalog.has(k)||known.has(k))&&/^[\d\s.,:+−–-]+$/u.test(rest)){
    const title=staticText(k,l);if(title)return title+':'+metric[2]+metric[3];
   }
  }
  if(countries[raw]){try{return new Intl.DisplayNames(l,{type:'region'}).of(countries[raw])}catch(e){}}
  const date=dateWord(raw,l);if(date)return date;const mi=PLMONTH.indexOf(raw.toLowerCase());if(mi>=0)return caps(new Intl.DateTimeFormat(l,{month:'long',timeZone:'UTC'}).format(new Date(Date.UTC(2026,mi,1))));
  const w=weekdays.indexOf(raw);if(w>=0)return new Intl.DateTimeFormat(l,{weekday:'short',timeZone:'UTC'}).format(new Date(Date.UTC(2026,0,5+w))).replace(/\.$/,'');
  // fixed variable templates, never translate numbers or customer data
  let m=raw.match(/^(Zakaz jazdy\s*[-–·]\s*do ko[nń]ca)\s+(\d+:\d\d)$/i);
  if(m)return (fixed['Zakaz jazdy - do końca'][l]||machine('pl',l,'Zakaz jazdy - do końca')||m[1])+' '+m[2];
  m=raw.match(/^(Podgląd na żywo —)\s+(.+)$/);if(m)return (fixed[m[1]]?.[l]||machine('pl',l,m[1])||m[1])+' '+(staticText(m[2],l)||m[2]);
  m=raw.match(/^(Ładowanie aplikacji\.\.\.|Pobieranie|Pobrano)\s+(\d+%)$/);if(m){const t=staticText(m[1],l);return (t||m[1])+' '+m[2]}
  m=raw.match(/^(Rozliczenie za)\s+(.+)$/);if(m){const d=dateWord(caps(m[2]),l);return (staticText(m[1],l)||m[1])+' '+(d||m[2])}
  m=raw.match(/^(Okres:)\s+(.+)$/);if(m)return (({en:'Period:',de:'Zeitraum:',fr:'Période :'})[l]||(machine('pl',l,"Okres:")||"Okres:")+"")+' '+m[2];
  m=raw.match(/^Co nowego w (v[\d.]+)\?$/);if(m)return (({en:'What’s new in',de:'Was ist neu in',fr:'Nouveautés de'})[l]||(machine('pl',l,"Co nowego w")||"Co nowego w")+"")+' '+m[1]+'?';
  m=raw.match(/^(.*?)\s*([•·])\s*(aktualny kraj)$/);if(m){const left=translateText(m[1],l);return left+' '+m[2]+' '+(fixed['aktualny kraj'][l]||machine('pl',l,'aktualny kraj')||m[3])}
  m=raw.match(/^GPS:\s*(.+)$/);if(m)return 'GPS: '+translateText(m[1],l);
  m=raw.match(/^(Sprawdz zakazy:|Dane pobrane:)\s*(.+)$/);if(m)return (machine('pl',l,m[1])||m[1])+' '+translateText(m[2],l);
  if(catalog.has(raw))return machine('pl',l,raw);
  m=raw.match(/^(Zestawienie miesięczne —)\s*(.+)$/);if(m)return (machine('pl',l,m[1])||m[1])+' '+m[2].split(' + ').map(x=>translateText(x,l)).join(' + ');
  m=raw.match(/^(styczeń|luty|marzec|kwiecień|maj|czerwiec|lipiec|sierpień|wrzesień|październik|listopad|grudzień):\s*(.+)$/i);if(m){const i=PLMONTH.indexOf(m[1].toLowerCase());return caps(new Intl.DateTimeFormat(l,{month:'long',timeZone:'UTC'}).format(new Date(Date.UTC(2026,i,1))))+': '+m[2]}
  m=raw.match(/^(Godziny|Godzina|Licznik|Przebieg|Praca godzinowa|Urlop):\s*(.+)$/);if(m)return (staticText(m[1],l)||m[1])+': '+m[2];
  m=raw.match(/^(Sprawdzam…|Nie udało się odczytać statystyk:|Nie udało się pobrać zakazów:|Brak zmian. Konflikty:)\s*(.*)$/);if(m)return (machine('pl',l,m[1])||m[1])+(m[2]?' '+m[2]:'');
  m=raw.match(/^(Dniówki|Kilometrówka)\s*✓$/);if(m)return (staticText(m[1],l)||m[1])+' ✓';
  m=raw.match(/^(100 lat, )(.+)!$/);if(m)return (({en:'Happy birthday, ',de:'Alles Gute, ',fr:'Joyeux anniversaire, '})[l]||(machine('pl',l,"Wszystkiego najlepszego")||"Wszystkiego najlepszego")+", ")+m[2]+'!';
  m=raw.match(/^Wszystkiego najlepszego, (.+)!$/);if(m)return (({en:'Happy birthday, ',de:'Alles Gute zum Geburtstag, ',fr:'Joyeux anniversaire, '})[l]||(machine('pl',l,"Wszystkiego najlepszego")||"Wszystkiego najlepszego")+", ")+m[1]+'!';
  // Only combinations of known source fragments; never pass user text to the model.
  if(raw.includes(' · ')||raw.includes(' — ')||raw.includes(' | ')){const sep=raw.includes(' | ')?' | ':raw.includes(' · ')?' · ':' — ';const ss=raw.split(sep);if(ss.every(x=>catalog.has(canonical(x))||known.has(canonical(x))||countries[canonical(x)]))return ss.map(x=>translateText(x,l)).join(sep);}

  return null;
 }
 function sourceLang(raw,mode){
  if(mode==='pl'||mode==='en')return mode;
  if(catalog.has(raw)||known.has(raw)||/[ąćęłńóśźż]/iu.test(raw)||/\b(zakaz|zakazy|jazdy|brak|dane|danych|obowiazuja|wyjatki|swieto|wlochy)\b/i.test(raw))return 'pl';
  if(/\b(vehicles?|trucks?|roads?|traffic|ban|restriction|without|with|from|until|public|holiday|driving|dosing|immaculate|conception|goods|except|over|only|national|sunday|saturday|direction|tonnes|transport|motorway|night|noise|of|the|and)\b/i.test(raw))return 'en';
  return null;
 }
 function translateText(value,l=lang(),mode=''){
  const raw=normalize(value);if(!raw||!/[\p{L}]/u.test(raw))return raw;
  // Preserve prefix/suffix emoji and control symbols.
  const m=raw.match(/^([^\p{L}\p{N}]*?)([\p{L}\p{N}].*?)([^\p{L}\p{N}\s.!?:)%]*?)$/u);
  const original=canonical(raw);
  if(l==='pl'&&!mode)return original;
  let t=staticText(original,l);if(t!==null&&t!==undefined)return t;
  if(m&&(m[1]||m[3])){const inner=normalize(m[2]);if(inner!==raw){const core=canonical(inner);const out=staticText(core,l);if(out!==null&&out!==undefined)return m[1]+out+m[3];}}
  if(mode){
   const exactEnglish={
    'Immaculate Conception':{pl:'Niepokalane Poczęcie NMP',de:'Mariä Empfängnis',fr:'Immaculée Conception'},
    'vehicles without Lärmarmzertifikat':{pl:'Pojazdy bez zaświadczenia o niskiej emisji hałasu (Lärmarmzertifikat)',de:'Fahrzeuge ohne Lärmarmzertifikat',fr:'Véhicules sans certificat de faible bruit (Lärmarmzertifikat)'}
   };
   for(const [key,translations] of Object.entries(exactEnglish))if(raw===key||raw.startsWith(key+' · '))return (translations[l]||machine('en',l,key)||key)+raw.slice(key.length);
   // Separate status sentences and source details, without mixing them into restriction calculations.
   if(raw.includes(' | '))return raw.split(' | ').map(x=>translateText(x,l,mode)).join(' | ');
   const source=sourceLang(raw,mode);if(source)return source===l?raw:(machine(source,l,raw)||raw);
  }
  if(!mode&&l!=='pl'&&!catalog.has(raw)&&/[ąćęłńóśźż]/iu.test(raw)&&raw.length<400){if(missing.size<2000)missing.add(raw)}
  return raw;
 }
 function record(n){let r=records.get(n);if(!r||n.nodeValue!==r.shown){let raw=n.nodeValue||'';const norm=normalize(raw);let src=canonical(norm);if(n.__gbOriginal&&(canonical(norm)===n.__gbOriginal||known.get(n.__gbOriginal)?.[lang()]===norm))src=n.__gbOriginal;r={raw:src===norm?raw:raw.replace(raw.trim(),()=>src),shown:raw};records.set(n,r)}return r;}
 function original(el){if(!el)return '';if(writers.has(el))return writers.get(el).raw;const w=el.ownerDocument.createTreeWalker(el,4);let n,result='';while(n=w.nextNode()){const r=records.get(n);result+=r&&n.nodeValue===r.shown?r.raw:n.nodeValue}return result}
 function write(el,raw,mode=''){if(!el)return;writers.set(el,{raw:String(raw),mode});const value=translateText(raw,lang(),mode);if(el.textContent!==value)el.textContent=value;}
 function processNode(n){const p=n.parentElement;if(!p||p.closest(skip)||p.closest('[data-gb-i18n-writer]'))return;
  if(p.closest('option')&&!p.closest('option').hasAttribute('value'))return; // preserve implicit option values
  const r=record(n),raw=r.raw.trim();if(!raw)return;
  const mode=p.closest('[data-gb-i18n-dynamic]')?.dataset.gbI18nDynamic||'';
  const result=translateText(raw,lang(),mode);
  if(mode&&result!==raw&&!p.hasAttribute('title'))p.title=raw;
  const next=result===normalize(raw)?r.raw:r.raw.replace(raw,()=>result);
  r.shown=next;if(n.nodeValue!==next)n.nodeValue=next;
 }
 function processAttrs(el){if(!el||el.closest('script,style,svg,canvas,[data-gb-i18n-skip]'))return;let a=attrs.get(el);if(!a){a={};attrs.set(el,a)}
  for(const name of ['title','aria-label','placeholder','alt','data-gb-native-label']){if(!el.hasAttribute(name)||name==='title'&&el.closest('[data-gb-i18n-dynamic]'))continue;const value=el.getAttribute(name);if(!value||value.length>600)continue;let r=a[name];if(!r||value!==r.shown){r={raw:value,shown:value};a[name]=r}const next=translateText(r.raw);r.shown=next;if(value!==next)el.setAttribute(name,next);}
 }
 function scan(root){if(!root)return;if(root.nodeType===3){processNode(root);return}if(root.nodeType!==1&&root.nodeType!==9)return;
  const doc=root.ownerDocument||root;const el=root.nodeType===9?root.body:root;if(!el)return;
  if(writers.has(el)){const w=writers.get(el);write(el,w.raw,w.mode)}
  const walker=doc.createTreeWalker(el,4);let n;while(n=walker.nextNode())processNode(n);
  processAttrs(el);for(const e of el.querySelectorAll('[title],[aria-label],[placeholder],[alt],[data-gb-native-label]'))processAttrs(e);
  for(const e of el.querySelectorAll('[data-gb-i18n-writer]')){const w=writers.get(e);if(w)write(e,w.raw,w.mode)}
  for(const f of el.querySelectorAll('iframe'))attachFrame(f);
 }
 const pending=new Set(),frames=new WeakSet();
 function attachFrame(f){if(!frames.has(f)){frames.add(f);f.addEventListener('load',()=>{try{attach(f.contentDocument);invalidate()}catch(e){}})}try{if(f.contentDocument?.body)attach(f.contentDocument)}catch(e){}}
 function attach(doc){if(!doc?.body||docs.has(doc))return;const mo=new MutationObserver(changes=>{for(const r of changes){if(r.type==='characterData'){const rec=records.get(r.target);if(rec?.shown===r.target.nodeValue)continue;pending.add(r.target)}else if(r.type==='attributes'){const rec=attrs.get(r.target)?.[r.attributeName];if(rec?.shown===r.target.getAttribute(r.attributeName))continue;pending.add(r.target)}else{for(const n of r.addedNodes)pending.add(n)}}schedule()});mo.observe(doc.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['title','aria-label','placeholder','alt','data-gb-native-label']});docs.set(doc,mo);dirtyAll=true;}
 function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(flush)}
 function invalidate(){dirtyAll=true;schedule()}
 function flush(){scheduled=false;const l=lang();if(l!==lastLanguage){lastLanguage=l;nativeLang();dirtyAll=true;probe(l).catch(()=>{})}
  if(dirtyAll){dirtyAll=false;pending.clear();for(const [d,mo] of docs){if(d!==document&&!d.defaultView?.frameElement?.isConnected){mo.disconnect();docs.delete(d);continue}scan(d)} }
  else{const batch=[...pending];pending.clear();for(const n of batch)if(n.isConnected)scan(n)}
  // GPS status is written by the original module, with a stable synchronous translation.
  window.dispatchEvent(new Event('gb-i18n-rendered'));
 }
 function stableWrite(el,raw,mode=''){if(!el)return;el.dataset.gbI18nWriter='1';write(el,raw,mode)}
 function owns(n){const r=records.get(n);return !!r&&r.shown===n.nodeValue}
 window.gbAutoUi=Object.freeze({text:translateText,original,write:stableWrite,owns,download,probe,hasModel,scan:invalidate,scanNow:()=>{dirtyAll=true;flush()},language:lang,missing:()=>[...missing].sort(),debug:()=>({ready:[...ready],pending:queued.size,failed:[...failed.keys()]})});
 // Native browser dialogs: translate known prompts only; never change return values.
 const nativeAlert=window.alert,nativeConfirm=window.confirm;
 window.alert=function(s){return nativeAlert.call(window,translateText(s))};window.confirm=function(s){return nativeConfirm.call(window,translateText(s))};
 function start(){document.documentElement.lang=lang();attach(document);nativeLang();probe(lang()).catch(()=>{});invalidate();}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
 document.addEventListener('change',e=>{if(e.target.id==='gbLanguage'){invalidate();probe(lang()).catch(()=>{})}});
 window.addEventListener('beforeprint',()=>{dirtyAll=true;flush()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)invalidate()});
 // Detect language changes and newly loaded documents, not a continuous full DOM scan.
 setInterval(()=>{if(lang()!==lastLanguage)invalidate()},500);
})();
