const displayWords = value => String(value ?? '').replace(/–/g,' to ').replace(/—/g,', ');
(async()=>{
await window.LukasCatalogReady;
const esc=window.LukasLive.escape;
const meals=window.LUKAS_MEALS||[{id:'combo',name:'Meat combo lunchbox',price:35000,desc:'Grilled chicken, sliced beef, pilau, gonja, chapati, wedges, gravy and juice.',img:'lunchbox-food-hd.webp',category:'meals'},{id:'goat',name:'Goat pilau',price:35000,desc:'Goat pilau served with gravy, salad and juice.',img:'traditional-buffet.webp',category:'meals'},{id:'smaller',name:'Everyday lunchbox',price:30000,desc:'A smaller chicken and beef meal with sides, gravy and juice.',img:'lunchbox-food-hd.webp',category:'meals'},{id:'6',name:'Shareable platter · 6 people',price:210000,desc:'Sharing trays for six guests. Chicken, chapati, plantain and rice feature in our platter menu.',img:'group-meal-hd.webp',category:'platters'},{id:'12',name:'Shareable platter · 10–13 people',price:350000,desc:'Generous sharing trays for your family and friends.',img:'group-meal-hd.webp',category:'platters'},{id:'20',name:'Shareable platter · 20 people',price:650000,desc:'Prepared for larger group celebrations. No buffet setup.',img:'group-meal-hd.webp',category:'platters'},{id:'30',name:'Shareable platter · 30 people',price:820000,desc:'Bulk food for group gatherings and office meals.',img:'group-meal-hd.webp',category:'platters'},{id:'50',name:'Shareable platter · 50 people',price:1250000,desc:'Large-format sharing package. Delivery or pickup.',img:'group-meal-hd.webp',category:'platters'},{id:'breakfast',name:'Corporate breakfast snack pack',price:15000,desc:'Chicken thigh, beef samosa, breakfast potatoes and chapati roll. Minimum 30 packs.',img:'corporate-breakfast.webp',category:'specials',min:30},{id:'visit',name:'School visiting-day lunchbox',price:35000,desc:'Lunchbox for school visiting days. Place your order ahead of time.',img:'lunchbox-food-hd.webp',category:'specials'},{id:'eid',name:'Holiday meat combo',price:35000,desc:'A festive meat combo for holiday celebrations.',img:'lunchbox-food-hd.webp',category:'specials'}];
const money=n=>'UGX '+n.toLocaleString('en-UG');let cart={};try{cart=JSON.parse(localStorage.getItem('lukas-concept-cart')||'{}')}catch{};let filter='meals';const $=s=>document.querySelector(s);let lastFocus=null;const collections=window.LUKAS_CATERING||[];
const collectionSelect=$("#menu-type");for(const opt of collectionSelect.options){const p=collections.find(x=>x.id===opt.value);if(p)opt.textContent=p.name;}
for(const [id,n] of Object.entries(cart)){const m=meals.find(x=>x.id===id);if(!m||!Number.isSafeInteger(n)||n<(m.min||1)||n>1000)delete cart[id];}
function renderMenu(){const list=meals.filter(m=>m.category===filter);$('#menu-grid').innerHTML=list.map(m=>`<article class="food-card"><img src="assets/${esc(m.img)}" loading="lazy" decoding="async" alt="Lukas Kitchen food and catering"><div class="food-body"><h3>${esc(displayWords(m.name))}</h3><p>${esc(displayWords(m.desc))}</p><div class="food-bottom"><b>${money(m.price)}${m.min>1?' / pack':''}</b><button type="button" class="add" data-add="${esc(m.id)}" aria-label="Add ${esc(displayWords(m.name))} to bag"><span class="add-label">Add to bag</span><svg class="add-check" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="m4 10 4 4 8-8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div></div></article>`).join('');document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.filter===filter)))}
function save(){try{localStorage.setItem('lukas-concept-cart',JSON.stringify(cart))}catch{};renderCart()}
function toast(msg){const x=$('#toast');x.textContent=msg;x.classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>x.classList.remove('show'),2200)}
const addFeedbackTimers=new WeakMap();
let bagPulseTimer;
function showAddFeedback(button,quantity){
 if(!button)return;
 clearTimeout(addFeedbackTimers.get(button));
 const label=button.querySelector('.add-label');
 if(!label)return;
 label.textContent='Added ('+quantity+')';
 button.classList.remove('is-added');
 void button.offsetWidth;
 button.classList.add('is-added');
 addFeedbackTimers.set(button,setTimeout(()=>{
  button.classList.remove('is-added');
  label.textContent='Add to bag';
 },1500));
 const bag=$('.nav .bag');
 if(bag){
  clearTimeout(bagPulseTimer);
  bag.classList.remove('bag-pulse');
  void bag.offsetWidth;
  bag.classList.add('bag-pulse');
  bagPulseTimer=setTimeout(()=>bag.classList.remove('bag-pulse'),520);
 }
}
function add(id,button){
 const m=meals.find(x=>x.id===id);if(!m)return;
 const previous=cart[id]||0;
 const next=Math.min(1000,previous+(previous?1:m.min||1));
 if(next===previous){toast('Maximum quantity reached for '+displayWords(m.name));return;}
 cart[id]=next;save();
 showAddFeedback(button,next);
 toast(displayWords(m.name)+' added to bag. '+next+' in your bag.');
}
function changeQuantity(button){
 const id=button.dataset.qty,m=meals.find(x=>x.id===id);if(!m)return;
 const n=(cart[id]||0)+Number(button.dataset.delta);
 if(n>1000){toast('Maximum quantity reached for '+displayWords(m.name));return;}
 if(n<(m.min||1))delete cart[id];else cart[id]=n;
 save();
 const replacement=[...document.querySelectorAll('#cart-items [data-qty]')].find(b=>b.dataset.qty===id&&b.dataset.delta===button.dataset.delta);
 (replacement||$('#cart-items [data-qty]')||$('#cart-drawer .close'))?.focus({preventScroll:true});
}
function removeItem(button){
 delete cart[button.dataset.remove];
 save();
 ($('#cart-items [data-remove]')||$('#cart-drawer .close'))?.focus({preventScroll:true});
}
function renderCart(){let sum=0,qty=0;const rows=Object.entries(cart).filter(([id,n])=>n>0&&meals.some(m=>m.id===id)).map(([id,n])=>{const m=meals.find(x=>x.id===id);sum+=m.price*n;qty+=n;return `<div class="cart-line"><img src="assets/${esc(m.img)}" alt=""><div class="detail"><b>${esc(displayWords(m.name))}</b><small>${money(m.price*n)}</small></div><div class="qty" aria-label="Quantity"><button type="button" data-qty="${esc(id)}" data-delta="-1" aria-label="Decrease ${esc(displayWords(m.name))}">−</button><span aria-label="Quantity ${n}">${n}</span><button type="button" data-qty="${esc(id)}" data-delta="1" aria-label="Increase ${esc(displayWords(m.name))}">+</button></div><button type="button" class="close" data-remove="${esc(id)}" aria-label="Remove ${esc(displayWords(m.name))}">×</button></div>`}).join('');$('#cart-count').textContent=qty;$('#cart-items').innerHTML=rows||'<p class="empty">Your bag is empty. Explore the menu and add a meal or platter.</p>';$('#cart-total').textContent=money(sum);$('#review-order').disabled=!qty;$('#review-order').style.opacity=qty?1:0.5;$('#order-summary').hidden=true;updateDelivery()}
function openModal(kind,event,packageId){lastFocus=document.activeElement;$('#modal-overlay').hidden=false;$('#cart-drawer').hidden=kind!=='cart';$('#booking-modal').hidden=kind!=='booking';document.body.style.overflow='hidden';if(kind==='cart'){renderCart();$('#cart-drawer').scrollTop=0;$('#cart-drawer .close').focus({preventScroll:true})}else{if(event)$('#event-type').value=event;if(packageId&&[...$('#menu-type').options].some(o=>o.value===packageId))$('#menu-type').value=packageId;$('#quote-summary').hidden=true;updateEstimate();$('#booking-modal .close').focus()}}
function closeModal(){$('#modal-overlay').hidden=true;$('#cart-drawer').hidden=true;$('#booking-modal').hidden=true;document.body.style.overflow='';lastFocus?.focus()}
let activeCollectionId=null;
const tierField=$('#tier-field'), tierSelect=$('#package-tier');
function currentCollection(){return collections.find(p=>p.id===$('#menu-type').value)}
function renderExtras(p){
 const id=p?.id||'custom';
 if(activeCollectionId===id)return;
 activeCollectionId=id;
 const extras=p?p.extras:['Welcome snacks','Desserts','Fresh fruit','Tea service','Barbecue','Premium setup'];
 $('#extra-options').replaceChildren();
 for(const extra of extras){
  const label=document.createElement('label'),input=document.createElement('input');
  input.type='checkbox';input.value=extra;label.append(input,document.createTextNode(extra));$('#extra-options').append(label);
 }
 $('#extra-options').hidden=!extras.length;
 $('#quote-extras').querySelector('legend').textContent=extras.length?'Optional services':'Event arrangements';
 $('#extras-note').textContent=p?p.extraNote:'Additional services will be included in your tailored quotation.';
}
function updateEstimate(preferredTier){
 const p=currentCollection(), count=Number($('#guest-count').value);
 renderExtras(p);
 const eventDate=$('#event-date').value;
 const inCataloguePeriod=!eventDate||/^(2026|2027)-/.test(eventDate);
 const matches=p&&inCataloguePeriod&&Number.isInteger(count)&&count>0?p.prices.filter(t=>count>=t.minimum&&count<=t.maximum):[];
 const previous=typeof preferredTier==='string'?preferredTier:tierSelect.value;
 const chosen=matches.find(t=>t.label===previous)||matches[0];
 const signature=(p?.id||'custom')+':'+matches.map(t=>t.label).join('|');
 if(tierSelect.dataset.signature!==signature){
  tierSelect.replaceChildren();
  for(const t of matches){const o=document.createElement('option');o.value=t.label;o.textContent=displayWords(t.label)+' guests: '+money(t.price);tierSelect.append(o)}
  tierSelect.dataset.signature=signature;
 }
 if(chosen)tierSelect.value=chosen.label;
 tierField.hidden=!matches.length;
 tierSelect.disabled=!matches.length;
 $('#estimate-price').textContent=chosen?money(chosen.price):'Custom quotation';
 $('#estimate-note').textContent=chosen?'Published '+p.name+' package for '+displayWords(chosen.label)+' guests. '+(p.id==='luxury'?'Final inclusions and transport arrangements are agreed for your event.':'Additional services and transport are quoted separately.'):!inCataloguePeriod?'The published rates cover 2026 to 2027. Request a tailored quotation for your event date.':'For guest counts not listed, request a tailored quotation from Lukas Kitchen.';
 $('#estimate-deposit').textContent=chosen?p.deposit+'% booking deposit on package budget: '+money(chosen.price*p.deposit/100)+(p.deposit===20?(p.id==='reception'?'. Bring payment to 50% three weeks before the event; balance on arrival.':'. 50% of the total quotation is due three weeks before the event; balance on arrival.'):p.id==='luxury'?'. Remaining 50% before service begins.':'.'):'';
 return chosen?money(chosen.price)+' ('+displayWords(chosen.label)+' guest package)':'Custom quotation';
}
function setFilter(c){filter=c;renderMenu()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.filter)setFilter(b.dataset.filter);if(b.dataset.add)add(b.dataset.add,b);if(b.dataset.open)openModal(b.dataset.open,b.dataset.event,b.dataset.package);if(b.hasAttribute('data-close'))closeModal();if(b.dataset.qty)changeQuantity(b);if(b.dataset.remove)removeItem(b);});$('#modal-overlay').addEventListener('click',closeModal);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#modal-overlay').hidden)closeModal();if(e.key==='Tab'&&!$('#modal-overlay').hidden){const panel=$('#cart-drawer').hidden?$('#booking-modal'):$('#cart-drawer');const focusables=[...panel.querySelectorAll('button:not(:disabled),input,select,a[href]')].filter(el=>el.offsetParent!==null);let first=focusables[0],last=focusables.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});$('.mobile-toggle').addEventListener('click',e=>{let isOpen=$('.nav nav').classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',String(isOpen));e.currentTarget.setAttribute('aria-label',isOpen?'Close navigation':'Open navigation')});document.querySelectorAll('.nav nav a').forEach(a=>a.addEventListener('click',()=>{$('.nav nav').classList.remove('open');$('.mobile-toggle').setAttribute('aria-expanded','false')}));$('#browse-platters').addEventListener('click',()=>{setFilter('platters');$('#menu').scrollIntoView()});$('#guest-count').addEventListener('input',updateEstimate);$('#menu-type').addEventListener('change',()=>{tierSelect.value='';updateEstimate()});tierSelect.addEventListener('change',()=>updateEstimate());const zones=window.LUKAS_DELIVERY_ZONES || [];
const zoneSelect=$('#delivery-zone'),sizeSelect=$('#delivery-size'),fulfilment=$('#fulfilment');
let manuallySized=false;
for(const z of zones){
 const option=document.createElement('option');option.value=z.id;option.textContent=z.name;zoneSelect.append(option);
 if(z.further){const far=document.createElement('option');far.value=z.id+'-far';far.textContent=z.name+': further areas';zoneSelect.append(far)}
}
const other=document.createElement('option');other.value='other';other.textContent='Other delivery area';zoneSelect.append(other);
function getDeliveryRate(){
 if(fulfilment.value==='Pickup')return 'Pickup: no delivery fee';
 if(!zoneSelect.value)return 'Select your area';
 const id=zoneSelect.value.replace(/-far$/,'');const z=zones.find(z=>z.id===id);
 if(!z)return 'Share your address for a delivery quote';
 if(sizeSelect.value==='bulky')return z.bulky||'UGX 10,000 to 20,000 (bulky order guide)';
 return zoneSelect.value.endsWith('-far')&&z.further?z.further:z.individual;
}
function updateDelivery(){
 const pickup=fulfilment.value==='Pickup';
 document.querySelectorAll('.delivery-field').forEach(el=>el.hidden=pickup);
 if(!manuallySized){
  const entries=Object.entries(cart).filter(([id,n])=>Number.isFinite(n)&&n>0&&meals.some(m=>m.id===id));
  const bulky=entries.some(([id,n])=>n>1||meals.find(m=>m.id===id).category==='platters')||entries.length>1;
  sizeSelect.value=bulky?'bulky':'individual';
 }
 $('#delivery-rate').textContent=getDeliveryRate();
}
fulfilment.addEventListener('change',updateDelivery);
zoneSelect.addEventListener('change',updateDelivery);
sizeSelect.addEventListener('change',()=>{manuallySized=true;updateDelivery()});
const whatsapp = msg => 'https://wa.me/256783838547?text='+encodeURIComponent(msg);
function sendRequest(summary,selector,reference){
 const target=$(selector);target.replaceChildren();
 const title=document.createElement('strong');title.textContent='Request received: '+reference;
 const note=document.createElement('p');note.textContent='Thank you. Our Customer Care Team has received your request and will get back to you. You may continue on WhatsApp for assistance.';
 const link=document.createElement('a');link.href=whatsapp('Reference: '+reference+'\n'+summary);link.target='_blank';link.rel='noopener noreferrer';link.className='button wide request-link';link.textContent='Continue to WhatsApp';
 target.append(title,note,link);target.hidden=false;target.scrollIntoView({block:'nearest',behavior:'smooth'});
}
function requestError(selector,msg){
 const target=$(selector);target.textContent=msg;target.hidden=false;target.scrollIntoView({block:'nearest',behavior:'smooth'});
}
function contactFields(prefix){const name=$('#'+prefix+'-name'),phone=$('#'+prefix+'-phone'),email=$('#'+prefix+'-email');name.setCustomValidity(name.value.trim()?'':'Enter your name.');phone.setCustomValidity(/^\+?\d{7,15}$/.test(phone.value.trim().replace(/[\s()-]/g,''))?'':'Enter a valid contact number.');for(const field of [name,phone,email])if(!field.reportValidity())return null;return {customer:name.value.trim(),phone:phone.value.trim(),email:email.value.trim()}}
for(const id of ['order-name','order-phone','booking-name','booking-phone'])$('#'+id).addEventListener('input',e=>e.target.setCustomValidity(''));
const today = new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Kampala',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
const date = Object.fromEntries(today.map(x=>[x.type,x.value]));
const minimumDate = date.year+'-'+date.month+'-'+date.day;
$('#event-date').min=minimumDate;$('#order-date').min=minimumDate;
$('#event-date').addEventListener('change',updateEstimate);
$('#booking-form').addEventListener('submit',async e=>{
 e.preventDefault();
 const button=e.currentTarget.querySelector('button[type=submit]'),eventDate=$('#event-date').value;
 if(button.disabled)return;if(!window.LukasBookingCapacity?.requireDate())return;const contact=contactFields('booking');if(!contact)return;
 button.disabled=true;const original=button.textContent;button.textContent='Saving request…';
 try{
  if(window.LukasBookingCapacity?.checkDate){const status=await window.LukasBookingCapacity.checkDate(eventDate);if($('#event-date').value!==eventDate)return;if(status.state==='full'||status.state==='past'){document.getElementById('availability-toggle').focus();return;}}
  const services=[...document.querySelectorAll('#extra-options input:checked')].map(x=>x.value),p=currentCollection(),guests=Number($('#guest-count').value);
  const tier=!tierSelect.disabled?p?.prices.find(t=>t.label===tierSelect.value&&guests>=t.minimum&&guests<=t.maximum):null;
  const data={...contact,date:eventDate,eventType:$('#event-type').value,guests,venue:$('#venue').value.trim(),collection:p?.id||'custom',tier:tier?.label||null,expectedPrice:tier?.price??null,extras:services};
  const result=await window.LukasLive.submit('booking',data);
  const message=['Hello Lukas Kitchen! I would like a catering quotation.','Customer: '+contact.customer,'Event: '+data.eventType,'Guests: '+guests,'Date: '+eventDate,'Venue: '+data.venue,'Collection: '+(p?.name||'Customized menu'),'Extras: '+(services.join(', ')||'None selected'),'Published package budget: '+updateEstimate(),'Please share the final quotation and availability.'].join('\n');
  sendRequest(message,'#quote-summary',result.reference);
 }catch(e){if(e.code==='FULL')await window.LukasBookingCapacity?.refresh(true);requestError('#quote-summary',e.name==='AbortError'?'Connection timed out. Please try again. Your request reference is retained for retries.':e.message)}
 finally{button.disabled=false;button.textContent=original}
});
$('#review-order').addEventListener('click',async()=>{
 const button=$('#review-order');if(button.disabled)return;
 const items=Object.entries(cart).filter(([id,n])=>Number.isSafeInteger(n)&&n>0&&meals.some(m=>m.id===id)).map(([id,quantity])=>({id,quantity,price:meals.find(m=>m.id===id).price}));
 if(!items.length)return;
 if(fulfilment.value==='Delivery'&&!zoneSelect.value){zoneSelect.focus();toast('Choose your delivery area');return;}
 if(fulfilment.value==='Delivery'&&!$('#order-location').value.trim()){toast('Enter your delivery address');$('#order-location').focus();return;}
 if(!$('#order-date').checkValidity()){$('#order-date').reportValidity();return}
 const contact=contactFields('order');if(!contact)return;
 const data={...contact,items,fulfilment:fulfilment.value,date:$('#order-date').value,location:$('#order-location').value.trim(),deliveryZone:fulfilment.value==='Delivery'?zoneSelect.options[zoneSelect.selectedIndex].text:'',packageSize:sizeSelect.options[sizeSelect.selectedIndex].text,deliveryGuide:getDeliveryRate()};
 button.disabled=true;const original=button.textContent;button.textContent='Saving order…';
 try{
  const result=await window.LukasLive.submit('order',data);
  const rows=items.map(i=>{const m=meals.find(m=>m.id===i.id);return i.quantity+' × '+displayWords(m.name)+': '+money(i.quantity*m.price)});
  const message=['Hello Lukas Kitchen! I would like to place this order.','Customer: '+contact.customer,...rows,'Subtotal: '+money(result.subtotal??items.reduce((s,i)=>s+i.price*i.quantity,0)),'Fulfilment: '+data.fulfilment,'Delivery guide: '+data.deliveryGuide,'Preferred date: '+(data.date||'To be arranged'),'Address: '+(data.location||'To be arranged'),'Please advise payment and transport arrangements.'].join('\n');
  sendRequest(message,'#order-summary',result.reference);
 }catch(e){requestError('#order-summary',e.name==='AbortError'?'Connection timed out. Please try again. Your request reference is retained for retries.':e.message)}
 finally{button.disabled=false;button.textContent=original}
});
renderMenu();renderCart();

const params=new URLSearchParams(location.search),view=params.get('view');
if(view==='cart'||view==='booking'){
 if(view==='booking'){
  const packageId=params.get('package'),guestValue=params.get('guests');
  if(packageId&&[...$('#menu-type').options].some(o=>o.value===packageId))$('#menu-type').value=packageId;
  if(guestValue!==null&&(guestValue===''||/^\d+$/.test(guestValue)&&Number(guestValue)>=2&&Number(guestValue)<=1000))$('#guest-count').value=guestValue;
  updateEstimate(params.get('tier')||'');
 }
 openModal(view);history.replaceState(null,'',location.pathname+location.hash);
}

})().catch(error=>console.error("Lukas Kitchen startup:",error));
