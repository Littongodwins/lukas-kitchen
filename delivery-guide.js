(() => {
  const field=document.getElementById('area-search');
  if(!field)return;
  const cards=[...document.querySelectorAll('details.delivery-card')], status=document.getElementById('area-status'), clear=document.getElementById('clear-area'), empty=document.getElementById('no-area-results');
  const normalize=value=>value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
  function search(selected){
    const q=normalize(field.value),terms=q.split(/\s+/).filter(Boolean);
    const suggestions=q&&window.LukasPlaces?window.LukasPlaces.search(q):[];
    let count=0;
    for(const card of cards){
      const text=normalize(card.dataset.search||'');
      const match=selected?card.dataset.zone===selected.zone:terms.every(term=>text.includes(term))||suggestions.some(r=>r.zone===card.dataset.zone);
      card.hidden=!match;if(match)count++;card.open=Boolean(q&&match);
    }
    empty.hidden=count!==0;clear.hidden=!q;
    status.textContent=selected?selected.name+' · '+selected.corridor+' · Individual delivery '+selected.rate:q?(count===0?'No matching delivery corridors.':count===1?'1 matching delivery corridor.':count+' matching delivery corridors.'):'Select a corridor to view neighbourhoods and package rates.';
  }
  field.addEventListener('input',()=>search());
  field.addEventListener('lukas:location-selected',e=>search(e.detail));
  clear.addEventListener('click',()=>{field.value='';search();field.dispatchEvent(new CustomEvent('lukas:location-clear'));field.focus()});
})();
