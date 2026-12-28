(async() => {
 await window.LukasCatalogReady;
 const e=value=>window.LukasLive.escape(String(value??'').replace(/–/g,' to ').replace(/—/g,', '));
 const data=window.LUKAS_CATERING||[];
 const $=s=>document.querySelector(s);
 const money=n=>'UGX '+n.toLocaleString('en-UG');
 const list=xs=>'<ul class="catalogue-list">'+xs.map(x=>'<li>'+e(x)+'</li>').join('')+'</ul>';
 let current=data.find(p=>p.id===location.hash.slice(1))||data[0];
 if(!current)return;
 const tabs=$('#collection-tabs'),mobile=$('#collection-select'),panel=$('#collection-panel');
 tabs.innerHTML=data.map(p=>'<button type="button" data-collection="'+p.id+'" aria-pressed="false">'+e(p.short)+'</button>').join('');
 mobile.innerHTML=data.map(p=>'<option value="'+p.id+'">'+e(p.name)+'</option>').join('');
 const selection=(id,changeHash=true)=>{
  current=data.find(p=>p.id===id)||data[0];
  tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.collection===current.id)));
  mobile.value=current.id;
  if(changeHash)history.replaceState(null,'',location.pathname+location.search+'#'+current.id);
  render();
 };
 function render(){
  const p=current;
  panel.innerHTML=`<article class="collection-card">
   <div class="collection-image"><img src="assets/${p.image}" alt="Lukas Kitchen food and event service" loading="lazy" decoding="async"><span>FROM ${money(Math.min(...p.prices.map(t=>t.price)))}</span></div>
   <div class="collection-body">
    <h3>${e(p.name)}</h3><p>${e(p.description)}</p>
    <div class="collection-quote">
     <label for="collection-tier">Select guest package</label>
     <select id="collection-tier">${p.prices.map((t,i)=>`<option value="${i}">${e(t.label)} guests: ${money(t.price)}</option>`).join('')}<option value="custom">Other guest count / tailored quote</option></select>
     <div class="collection-price" aria-live="polite"><span>Published package budget</span><strong id="collection-budget"></strong><small id="collection-deposit"></small></div>
     <a class="button wide" id="collection-request" href="index.html?view=booking">Request this package</a>
    </div>
   </div></article>
   <div class="catalogue-details">
    <details><summary>View full menu <span aria-hidden="true">+</span></summary><div class="details-content menu-groups">${p.menu.map(g=>'<div><h4>'+e(g.title)+'</h4>'+list(g.items)+'</div>').join('')}</div></details>
    <details><summary>What's included &amp; additional services <span aria-hidden="true">+</span></summary><div class="details-content"><h4>Package inclusions</h4>${list(p.inclusions)}<h4>${p.extras.length?'Optional extras':'Event arrangements'}</h4>${p.extras.length?list(p.extras):''}<p>${e(p.extraNote)}</p></div></details>
    <details><summary>Full guest-count price list <span aria-hidden="true">+</span></summary><div class="details-content"><table class="catalogue-rates"><caption>2026 to 2027 published package pricing</caption><thead><tr><th scope="col">Guests</th><th scope="col">Total package</th><th scope="col"><span class="sr-only">Choose</span></th></tr></thead><tbody>${p.prices.map((t,i)=>`<tr><td>${e(t.label)}</td><td>${money(t.price)}</td><td><button type="button" data-tier="${i}" aria-label="Select ${t.label} guest package">Select</button></td></tr>`).join('')}</tbody></table></div></details>
    <details><summary>Booking &amp; payment terms <span aria-hidden="true">+</span></summary><div class="details-content">${list(p.terms)}<p>Payment and availability are arranged with Lukas Kitchen directly. <a href="tel:+256783838547">+256 783 838 547</a>.</p></div></details>
   </div>`;
  const picker=$('#collection-tier');
  function quote(){
   const t=p.prices[Number(picker.value)];
   const custom=picker.value==='custom'||!t;
   $('#collection-budget').textContent=custom?'Tailored quotation':money(t.price);
   $('#collection-deposit').textContent=custom?'Contact us for your guest count and requirements.':p.deposit+'% booking deposit: '+money(t.price*p.deposit/100)+'. Final quotation may include extras.';
   const params=new URLSearchParams({view:'booking',package:p.id});
   if(!custom){params.set('tier',t.label);params.set('guests',String(t.maximum));}
   else params.set('guests','');
   $('#collection-request').href='index.html?'+params.toString();
  }
  picker.addEventListener('change',quote);
  panel.querySelectorAll('[data-tier]').forEach(b=>b.addEventListener('click',()=>{picker.value=b.dataset.tier;quote();picker.focus();picker.scrollIntoView({block:'center',behavior:'smooth'})}));
  quote();
 }
 tabs.addEventListener('click',e=>{const b=e.target.closest('[data-collection]');if(b)selection(b.dataset.collection)});
 mobile.addEventListener('change',()=>selection(mobile.value));
 window.addEventListener('hashchange',()=>{const p=data.find(x=>x.id===location.hash.slice(1));if(p)selection(p.id,false)});
 selection(current.id,false);
})();
