(()=>{
 const el=id=>document.getElementById(id);let busy=null,last=null,err='';
 function t(v){return window.gbAutoUi?.text(v)||v}
 function paint(){const b=el('gbLanguageDownload'),s=el('gbLanguage'),p=el('gbLanguageProgress'),o=el('gbLanguageStatus');if(!b||!s||!p||!o)return;
  if(!b.dataset.icon)b.dataset.icon=b.innerHTML;
  const size=Math.round(s.getBoundingClientRect().height);if(size>0){const v=size+'px';if(b.style.width!==v)b.style.width=v;if(b.style.height!==v)b.style.height=v;b.style.flex='0 0 '+v;b.style.boxSizing='border-box';b.style.minWidth='0';}
  const ok=window.gbAutoUi?.hasModel(s.value),icon=ok?'✓':b.dataset.icon;if(b.innerHTML!==icon)b.innerHTML=icon;
  b.style.color=ok?'#6ee78b':'white';b.style.fontSize='25px';b.disabled=!!busy||!!ok;s.disabled=!!busy;
  p.hidden=!busy;p.style.display=busy?'block':'none';
  const label=busy?t('Pobieranie...'):err?t('Nie udało się pobrać'):ok?t('Gotowe'):'';if(o.textContent!==label)o.textContent=label;o.dataset.gbI18nSkip='1';
 }
 async function run(){const s=el('gbLanguage');if(!s||busy||!window.gbAutoUi)return;busy=s.value;err='';paint();try{if(!await window.gbAutoUi.download(busy))err='1'}catch(e){err='1'}finally{busy=null;paint();window.gbAutoUi.scan()}}
 document.addEventListener('click',e=>{if(e.target.closest?.('#gbLanguageDownload'))run()});
 function sync(){const b=el('gbLanguageDownload');if(b!==last){last=b;err='';if(b){paint();window.gbAutoUi?.probe(el('gbLanguage').value).then(paint)}}}
 new MutationObserver(sync).observe(document.body,{childList:true,subtree:true});
 window.addEventListener('gb-i18n-rendered',paint);window.addEventListener('resize',paint);
 // auto UI loads after this script; initial attach after DOM ready.
 document.addEventListener('DOMContentLoaded',()=>{last=null;sync();paint()});sync();
})();
