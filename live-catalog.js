(() => {
 const origin='https://lukas-kitchen-booking-register.godwin-1995.chatgpt.site';
 const escape=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
 const attempt=new Map();
 const timed=(url,options={},ms=7000)=>{const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),ms);return fetch(url,{...options,signal:ctl.signal}).finally(()=>clearTimeout(timer))};
 window.LukasLive={escape,async submit(kind,payload){
  const fingerprint=JSON.stringify(payload);let old=attempt.get(kind);
  if(!old||old.fingerprint!==fingerprint){old={fingerprint,id:crypto.randomUUID()};attempt.set(kind,old)}
  const r=await timed(origin+'/requests',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',body:JSON.stringify({...payload,kind,id:old.id})},10000);
  let data;try{data=await r.json()}catch{throw Error('Online request service is unavailable. Please try again.')}
  if(!r.ok){const e=Error(data.error||'Unable to save this request.');e.code=data.code;throw e}return data;
 }};
 window.LukasCatalogReady=(async()=>{
  try{
   const response=await timed(origin+'/catalogue',{cache:'no-store',credentials:'omit'},3500);if(!response.ok)throw Error('Catalogue unavailable');
   const data=await response.json();if(!Array.isArray(data.meals)||!Array.isArray(data.collections)||data.collections.length!==5)throw Error('Invalid catalogue');
   window.LUKAS_MEALS=data.meals;window.LUKAS_CATERING=data.collections;
   const list=document.querySelector('.platter-prices');if(list){list.replaceChildren();for(const m of data.meals.filter(m=>m.category==='platters')){
    const row=document.createElement('div'),label=document.createElement('b'),price=document.createElement('span');label.textContent=m.name.replace(/^Shareable platter\s*·\s*/i,'').replace(/–/g,' to ');price.textContent='UGX '+m.price.toLocaleString('en-UG');row.append(label,price);list.append(row);
   }}
   const from=document.getElementById('catering-from');if(from){const prices=data.collections.flatMap(p=>p.prices.map(t=>t.price));if(prices.length)from.textContent='2026 to 2027 package pricing · From UGX '+Math.min(...prices).toLocaleString('en-UG')}
   return true;
  }catch{return false}
 })();
})();
