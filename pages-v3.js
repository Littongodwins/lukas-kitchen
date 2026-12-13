(() => {
const $ = s => document.querySelector(s);
const nav = $('.nav nav');const toggle=$('.mobile-toggle');
toggle?.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded', String(open));toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation')});
nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false')}));
try{const cart=JSON.parse(localStorage.getItem('lukas-concept-cart')||'{}');$('#cart-count').textContent=Object.values(cart).filter(n=>Number.isFinite(n)&&n>0).reduce((a,b)=>a+b,0)}catch{}
const dialog=$('#gallery-dialog');
if(dialog){
 const items=[...document.querySelectorAll('.gallery-item')];let visible=items;let current=0;let trigger;
 function show(i){current=(i+visible.length)%visible.length;const item=visible[current];$('#gallery-dialog-image').src=item.dataset.src;$('#gallery-dialog-image').alt=item.dataset.title+' — Lukas Kitchen';$('#gallery-dialog-title').textContent=item.dataset.title;$('#gallery-dialog-caption').textContent=item.dataset.caption;$('#gallery-position').textContent=(current+1)+' / '+visible.length;$('#gallery-prev').disabled=visible.length===1;$('#gallery-next').disabled=visible.length===1}
 document.querySelectorAll('[data-gallery-filter]').forEach(button=>button.addEventListener('click',()=>{const filter=button.dataset.galleryFilter;document.querySelectorAll('[data-gallery-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));items.forEach(item=>item.hidden=filter!=='all'&&item.dataset.category!==filter);visible=items.filter(item=>!item.hidden)}));
 items.forEach(item=>item.addEventListener('click',()=>{trigger=item;show(visible.indexOf(item));dialog.showModal();document.body.style.overflow='hidden'}));
 $('#gallery-prev').addEventListener('click',()=>show(current-1));$('#gallery-next').addEventListener('click',()=>show(current+1));$('.dialog-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('close',()=>{document.body.style.overflow='';trigger?.focus()});dialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight')show(current+1);if(e.key==='ArrowLeft')show(current-1)});
}
const form=$('#contact-form');
if(form){
 let message='';
 form.addEventListener('submit',e=>{e.preventDefault();message='Hello Lukas Kitchen,\n\nMy name is '+$('#contact-name').value.trim()+'. I am interested in '+$('#contact-topic').value.toLowerCase()+'.\n\n'+$('#contact-message').value.trim()+($('#contact-reply').value.trim()?'\n\nMy preferred contact: '+$('#contact-reply').value.trim():'');$('#contact-preview').textContent=message;$('#contact-result').hidden=false;$('#copy-feedback').textContent='Your message is ready to send in WhatsApp.';window.open('https://wa.me/256783838547?text='+encodeURIComponent(message),'_blank','noopener,noreferrer');$('#contact-result').scrollIntoView({behavior:'smooth',block:'nearest'})});
 $('#copy-enquiry').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(message);$('#copy-feedback').textContent='Enquiry copied.'}catch{$('#copy-feedback').textContent='Copy unavailable. Select the preview text to copy it manually.'}});
}
})();
