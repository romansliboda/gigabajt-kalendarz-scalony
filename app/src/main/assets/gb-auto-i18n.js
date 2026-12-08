(()=>{
 "use strict";
 let serial=Promise.resolve(),seq=0;

 function request(from,to,text,download=false){
  const run=()=>new Promise((resolve,reject)=>{
   const bridge=window.GBTranslate;
   if(!bridge)return reject(Error("Brak tlumacza"));
   const id="gbauto"+Date.now()+"_"+(++seq);
   const timer=setTimeout(()=>{
    bridge.onmessage=null;
    reject(Error("Timeout"));
   },download?300000:20000);

   function done(ok,value){
    clearTimeout(timer);
    bridge.onmessage=null;
    if(ok)resolve(value);
    else reject(Error(value));
   }

   bridge.onmessage=e=>{
    try{
     const r=JSON.parse(e.data);
     if(r.id!==id)return;
     done(r.ok,r.text);
    }catch(err){done(false,"Blad odpowiedzi")}
   };

   try{
    bridge.postMessage(JSON.stringify({
     id,from,to,text,download
    }));
   }catch(e){done(false,e.message)}
  });
  const result=serial.then(run);
  serial=result.catch(()=>{});
  return result;
 }

 function key(from,to,text){
  return "gb-i18n-cache-v1:"+JSON.stringify([from,to,text]);
 }

 function cached(from,to,text){
  try{return localStorage.getItem(key(from,to,text))}
  catch(e){return null}
 }

 async function translate(from,to,text){
  if(from===to)return text;
  const old=cached(from,to,text);
  if(old!==null)return old;
  const result=await request(from,to,text,false);
  if(typeof result!=="string"||!result.trim())
   throw Error("Puste tlumaczenie");
  try{localStorage.setItem(key(from,to,text),result)}
  catch(e){}
  return result;
 }

 window.gbAutoI18n=Object.freeze({
  request,translate,cached
 });
})();
