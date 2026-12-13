const meals=[{id:'combo',name:'Meat combo lunchbox',price:35000,desc:'Grilled chicken, sliced beef, pilau, gonja, chapati, wedges, gravy and juice.',img:'lunchbox-food-hd.webp',category:'meals'},{id:'goat',name:'Goat pilau',price:35000,desc:'Goat pilau served with gravy, salad and juice.',img:'traditional-buffet.webp',category:'meals'},{id:'smaller',name:'Everyday lunchbox',price:30000,desc:'A smaller chicken and beef meal with sides, gravy and juice.',img:'lunchbox-food-hd.webp',category:'meals'},{id:'6',name:'Shareable platter · 6 people',price:210000,desc:'Sharing trays for six guests. Chicken, chapati, plantain and rice feature in our platter menu.',img:'group-meal-hd.webp',category:'platters'},{id:'12',name:'Shareable platter · 10–13 people',price:350000,desc:'Generous sharing trays for your family and friends.',img:'group-meal-hd.webp',category:'platters'},{id:'20',name:'Shareable platter · 20 people',price:650000,desc:'Prepared for larger group celebrations. No buffet setup.',img:'group-meal-hd.webp',category:'platters'},{id:'30',name:'Shareable platter · 30 people',price:820000,desc:'Bulk food for group gatherings and office meals.',img:'group-meal-hd.webp',category:'platters'},{id:'50',name:'Shareable platter · 50 people',price:1250000,desc:'Large-format sharing package. Delivery or pickup.',img:'group-meal-hd.webp',category:'platters'},{id:'breakfast',name:'Corporate breakfast snack pack',price:15000,desc:'Chicken thigh, beef samosa, breakfast potatoes and chapati roll. Minimum 30 packs.',img:'corporate-breakfast.webp',category:'specials',min:30},{id:'visit',name:'School visiting-day lunchbox',price:35000,desc:'Lunchbox for school visiting days. Place your order ahead of time.',img:'lunchbox-food-hd.webp',category:'specials'},{id:'eid',name:'Holiday meat combo',price:35000,desc:'A festive meat combo for holiday celebrations.',img:'lunchbox-food-hd.webp',category:'specials'}];
const money=n=>'UGX '+n.toLocaleString('en-UG');let cart={};try{cart=JSON.parse(localStorage.getItem('lukas-concept-cart')||'{}')}catch{};let filter='meals';const $=s=>document.querySelector(s);let lastFocus=null;const rates=[[20,1200000],[40,2000000],[50,2500000],[70,3000000],[80,3600000],[100,4500000],[200,9000000],[250,11500000],[300,13500000],[400,18000000],[500,18000000],[600,22500000],[700,27000000],[800,31500000],[900,36000000],[1000,40500000]];
function renderMenu(){const list=meals.filter(m=>m.category===filter);$('#menu-grid').innerHTML=list.map(m=>`<article class="food-card"><img src="assets/${m.img}" loading="lazy" decoding="async" alt="Lukas Kitchen food and catering"><div class="food-body"><h3>${m.name}</h3><p>${m.desc}</p><div class="food-bottom"><b>${money(m.price)}${m.min?' / pack':''}</b><button class="add" data-add="${m.id}">Add to bag</button></div></div></article>`).join('');document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.filter===filter)))}
function save(){try{localStorage.setItem('lukas-concept-cart',JSON.stringify(cart))}catch{};renderCart()}
function toast(msg){const x=$('#toast');x.textContent=msg;x.classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>x.classList.remove('show'),2200)}
function add(id){const m=meals.find(x=>x.id===id);if(!m)return;cart[id]=(cart[id]||0)+(cart[id]?1:m.min||1);save();toast(m.name+' added to bag')}
function renderCart(){let sum=0,qty=0;const rows=Object.entries(cart).filter(([id,n])=>n>0&&meals.some(m=>m.id===id)).map(([id,n])=>{const m=meals.find(x=>x.id===id);sum+=m.price*n;qty+=n;return `<div class="cart-line"><img src="assets/${m.img}" alt=""><div class="detail"><b>${m.name}</b><small>${money(m.price*n)}</small></div><div class="qty"><button data-qty="${id}" data-delta="-1" aria-label="Decrease ${m.name}">−</button><span>${n}</span><button data-qty="${id}" data-delta="1" aria-label="Increase ${m.name}">+</button></div><button class="close" data-remove="${id}" aria-label="Remove ${m.name}">×</button></div>`}).join('');$('#cart-count').textContent=qty;$('#cart-items').innerHTML=rows||'<p class="empty">Your bag is empty. Explore the menu and add a meal or platter.</p>';$('#cart-total').textContent=money(sum);$('#review-order').disabled=!qty;$('#review-order').style.opacity=qty?1:0.5;$('#order-summary').hidden=true;updateDelivery()}
function openModal(kind,event){lastFocus=document.activeElement;$('#modal-overlay').hidden=false;$('#cart-drawer').hidden=kind!=='cart';$('#booking-modal').hidden=kind!=='booking';document.body.style.overflow='hidden';if(kind==='cart'){renderCart();$('#cart-drawer .close').focus()}else{if(event)$('#event-type').value=event;$('#quote-summary').hidden=true;updateEstimate();$('#booking-modal .close').focus()}}
function closeModal(){$('#modal-overlay').hidden=true;$('#cart-drawer').hidden=true;$('#booking-modal').hidden=true;document.body.style.overflow='';lastFocus?.focus()}
function updateEstimate(){let count=Number($('#guest-count').value);let local=$('#menu-type').value==='Standard local buffet';let matched=rates.find(r=>r[0]>=count);let exact=local&&count>=15&&count<=1000&&(!$('#event-date').value||$('#event-date').value.startsWith('2027-'))&&matched;$('#estimate-price').textContent=exact?money(matched[1]):'Custom quotation';$('#estimate-note').textContent=exact?`2027 local buffet guide for up to ${matched[0]} guests. Extras and transport excluded.`:'Request a tailored quotation for your date, menu, venue and guest count.';return exact?money(matched[1]):'Custom quotation'}
function setFilter(c){filter=c;renderMenu()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.filter)setFilter(b.dataset.filter);if(b.dataset.add)add(b.dataset.add);if(b.dataset.open)openModal(b.dataset.open,b.dataset.event);if(b.hasAttribute('data-close'))closeModal();if(b.dataset.qty){const id=b.dataset.qty,m=meals.find(x=>x.id===id),n=(cart[id]||0)+Number(b.dataset.delta);if(n<(m.min||1)){delete cart[id]}else cart[id]=n;save()}if(b.dataset.remove){delete cart[b.dataset.remove];save()}});$('#modal-overlay').addEventListener('click',closeModal);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#modal-overlay').hidden)closeModal();if(e.key==='Tab'&&!$('#modal-overlay').hidden){const panel=$('#cart-drawer').hidden?$('#booking-modal'):$('#cart-drawer');const focusables=[...panel.querySelectorAll('button:not(:disabled),input,select,a[href]')].filter(el=>el.offsetParent!==null);let first=focusables[0],last=focusables.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});$('.mobile-toggle').addEventListener('click',e=>{let isOpen=$('.nav nav').classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',String(isOpen));e.currentTarget.setAttribute('aria-label',isOpen?'Close navigation':'Open navigation')});document.querySelectorAll('.nav nav a').forEach(a=>a.addEventListener('click',()=>{$('.nav nav').classList.remove('open');$('.mobile-toggle').setAttribute('aria-expanded','false')}));$('#browse-platters').addEventListener('click',()=>{setFilter('platters');$('#menu').scrollIntoView()});$('#guest-count').addEventListener('input',updateEstimate);$('#menu-type').addEventListener('change',updateEstimate);const zones=window.LUKAS_DELIVERY_ZONES || [];
const zoneSelect=$('#delivery-zone'),sizeSelect=$('#delivery-size'),fulfilment=$('#fulfilment');
let manuallySized=false;
for(const z of zones){
 const option=document.createElement('option');option.value=z.id;option.textContent=z.name;zoneSelect.append(option);
 if(z.further){const far=document.createElement('option');far.value=z.id+'-far';far.textContent=z.name+' — further areas';zoneSelect.append(far)}
}
const other=document.createElement('option');other.value='other';other.textContent='Other delivery area';zoneSelect.append(other);
function getDeliveryRate(){
 if(fulfilment.value==='Pickup')return 'Pickup — no delivery fee';
 if(!zoneSelect.value)return 'Select your area';
 const id=zoneSelect.value.replace(/-far$/,'');const z=zones.find(z=>z.id===id);
 if(!z)return 'Share your address for a delivery quote';
 if(sizeSelect.value==='bulky')return z.bulky||'UGX 10,000–20,000 (bulky order guide)';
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
function sendRequest(summary, selector, label){
 const target=$(selector);
 target.textContent=summary;
 const link=document.createElement('a');link.href=whatsapp(summary);link.target='_blank';link.rel='noopener noreferrer';link.className='button wide request-link';link.textContent=label;
 target.append(document.createElement('br'),link);target.hidden=false;
 window.open(link.href,'_blank','noopener,noreferrer');
}
const today = new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Kampala',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
const date = Object.fromEntries(today.map(x=>[x.type,x.value]));
const minimumDate = date.year+'-'+date.month+'-'+date.day;
$('#event-date').min=minimumDate;$('#order-date').min=minimumDate;
$('#event-date').addEventListener('change',updateEstimate);
$('#booking-form').addEventListener('submit',e=>{
 e.preventDefault();
 const services=[...document.querySelectorAll('.checks input:checked')].map(x=>x.value);
 const message=['Hello Lukas Kitchen! I would like a catering quotation.','','Event: '+$('#event-type').value,'Guests: '+$('#guest-count').value,'Date: '+$('#event-date').value,'Venue: '+$('#venue').value.trim(),'Menu: '+$('#menu-type').value,'Extras: '+(services.join(', ')||'None selected'),'Base package: '+updateEstimate(),'','Please share the final quotation and availability.'].join('\n');
 sendRequest(message,'#quote-summary','Open WhatsApp again');
});
$('#review-order').addEventListener('click',()=>{
 const rows=Object.entries(cart).filter(([id,n])=>Number.isFinite(n)&&n>0&&meals.some(m=>m.id===id)).map(([id,n])=>{const m=meals.find(x=>x.id===id);return n+' × '+m.name+' — '+money(n*m.price)});
 if(!rows.length)return;
 if(fulfilment.value==='Delivery'&&!zoneSelect.value){zoneSelect.focus();toast('Choose your delivery area');return;}
 if(!$('#order-date').checkValidity()){$('#order-date').reportValidity();return}
 const message=['Hello Lukas Kitchen! I would like to place this order.','',...rows,'','Subtotal: '+$('#cart-total').textContent,'Fulfilment: '+fulfilment.value,...(fulfilment.value==='Delivery'?['Delivery zone: '+zoneSelect.options[zoneSelect.selectedIndex].text,'Package: '+sizeSelect.options[sizeSelect.selectedIndex].text,'Delivery rate guide: '+getDeliveryRate()]:[]),'Preferred date: '+($('#order-date').value||'To be arranged'),'Delivery area / pickup notes: '+($('#order-location').value.trim()||'To be arranged'),'','Please advise transport and payment arrangements.'].join('\n');
 sendRequest(message,'#order-summary','Open WhatsApp again');
});
renderMenu();renderCart();

const view=new URLSearchParams(location.search).get('view');if(view==='cart'||view==='booking'){openModal(view);history.replaceState(null,'',location.pathname+location.hash)}
