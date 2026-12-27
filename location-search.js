/* Fast local place suggestions, built from the published delivery card. No tracking or map key. */
(() => {
  const zones=window.LUKAS_DELIVERY_ZONES||[];
  const normalize=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const aliases={
    kigoowa:['Kigowa','Kigoowa Road'], najeera:['Najjera'], kisaasi:['Kisasi'],
    kyalivajjala:['Kyaliwajjala','Kyaliwajala'], rubaga:['Lubaga'], gaba:['Ggaba'],
    lungujja:['Lungujja'], 'abayita ababiri':['Abaita Ababiri']
  };
  const records=zones.flatMap(z=>[...(z.areas||[]).map(name=>({name,far:false})),...(z.farAreas||[]).map(name=>({name,far:true}))].filter(a=>! /^(nearby areas|surrounding areas|further entebbe road areas)$/i.test(a.name)).map(a=>{
    const base=a.name.replace(/\s*\(.*\)$/,'');
    const names=[a.name,base,...(aliases[normalize(base)]||[])];
    return {name:a.name,base,zone:z.id,zoneId:z.id+(a.far?'-far':''),corridor:z.name,rate:a.far?z.further:z.individual,names:names.map(normalize)};
  }));
  function distance(a,b){let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=0;i<a.length;i++){let c=[i+1];for(let j=0;j<b.length;j++)c.push(Math.min(c[j]+1,p[j+1]+1,p[j]+(a[i]===b[j]?0:1)));p=c;}return p[b.length];}
  function matches(value){
    const q=normalize(value);if(q.length<2)return [];
    const ranked=records.map(r=>{
      let score=Infinity;
      for(const name of r.names){
        if(name===q)score=Math.min(score,0);
        else if(name.startsWith(q))score=Math.min(score,1+(name.length-q.length)/100);
        else if(name.includes(q))score=Math.min(score,3);
        else if(q.startsWith(name+' '))score=Math.min(score,2);
        else if(q.length>=4&&q.length<=24&&distance(name,q)<=1)score=Math.min(score,4);
      }
      return {r,score};
    }).filter(x=>Number.isFinite(x.score)).sort((a,b)=>a.score-b.score||a.r.name.localeCompare(b.r.name));
    return ranked.slice(0,7).map(x=>x.r);
  }
  window.LukasPlaces={search:matches};
  function setup(input,mode){
    if(!input)return;
    const parent=mode==='guide'?input.closest('.delivery-search-wrap'):input;
    const shell=document.createElement('span');shell.className='place-combobox'+(mode==='guide'?' place-guide':'');
    parent.before(shell);shell.append(parent);
    const panel=document.createElement('span');panel.className='place-panel';panel.hidden=true;
    const list=document.createElement('span');list.id=input.id+'-suggestions';list.className='place-list';list.setAttribute('role','listbox');list.setAttribute('aria-label','Suggested locations');
    const foot=document.createElement('span');foot.className='place-footer';
    panel.append(list,foot);shell.append(panel);
    input.setAttribute('autocomplete','off');input.setAttribute('role','combobox');input.setAttribute('aria-autocomplete','list');input.setAttribute('aria-controls',list.id);input.setAttribute('aria-expanded','false');
    let items=[],active=-1,selected=null;
    const zone=mode==='order'?document.getElementById('delivery-zone'):null;
    const changeZone=value=>{if(zone&&[...zone.options].some(o=>o.value===value)){zone.value=value;zone.dispatchEvent(new Event('change',{bubbles:true}));}};
    function close(){panel.hidden=true;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');active=-1;}
    function choose(record){
      if(record.custom){if(zone)changeZone('other');selected=null;}
      else{
        // Preserve a full typed street/address when it already starts with the named area.
        const typed=normalize(input.value);
        input.value=record.names.some(n=>typed.startsWith(n+' '))&&mode!=='guide'?input.value:record.name;
        selected=record;
        if(zone)changeZone(record.zoneId);
      }
      close();
      input.dispatchEvent(new CustomEvent('lukas:location-selected',{bubbles:true,detail:record}));
      input.focus({preventScroll:true});close();
    }
    function render(){
      const value=input.value.trim();if(normalize(value).length<2){close();return;}
      items=matches(value);
      if(mode==='order')items.push({name:value,custom:true,corridor:'Use this address · request a delivery quote'});
      list.replaceChildren();foot.replaceChildren();active=-1;
      for(const [i,r] of items.entries()){
        const option=document.createElement('span');option.className='place-option';option.id=list.id+'-'+i;option.setAttribute('role','option');option.setAttribute('aria-selected','false');
        const pin=document.createElement('span');pin.className='place-pin';pin.setAttribute('aria-hidden','true');pin.textContent=r.custom?'+':'⌖';
        const text=document.createElement('span');text.className='place-option-text';const name=document.createElement('strong');name.textContent=r.name;const sub=document.createElement('small');sub.textContent=r.corridor+(mode==='guide'&&r.rate?' · '+r.rate:'');text.append(name,sub);option.append(pin,text);
        option.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')e.preventDefault()});
        option.addEventListener('click',()=>choose(r));list.append(option);
      }
      if(!items.length){const empty=document.createElement('span');empty.className='place-empty';empty.textContent=mode==='venue'?'Keep typing your venue or street.':'No matching listed neighbourhood.';list.append(empty);}
      const link=document.createElement('a');link.textContent='Find this place in Google Maps';link.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(value+', Kampala, Uganda');link.target='_blank';link.rel='noopener noreferrer';foot.append(link);
      panel.hidden=false;input.setAttribute('aria-expanded','true');
    }
    function highlight(i){
      if(!items.length)return;active=(i+items.length)%items.length;
      [...list.querySelectorAll('[role=option]')].forEach((o,k)=>o.setAttribute('aria-selected',String(k===active)));
      const el=list.querySelectorAll('[role=option]')[active];input.setAttribute('aria-activedescendant',el.id);el.scrollIntoView({block:'nearest'});
    }
    input.addEventListener('input',()=>{
      if(selected&&!selected.names.some(n=>normalize(input.value)===n||normalize(input.value).startsWith(n+' '))){if(zone&&zone.value===selected.zoneId)changeZone('');selected=null;}
      render();
    });
    input.addEventListener('focus',()=>{if(!selected)render()});
    input.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&!panel.hidden){e.stopPropagation();e.preventDefault();close();}
      else if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(panel.hidden)render();if(items.length&&!panel.hidden){e.preventDefault();highlight(active<0?(e.key==='ArrowUp'?items.length-1:0):active+(e.key==='ArrowDown'?1:-1));}}
      else if(e.key==='Enter'&&!panel.hidden&&active>=0){e.preventDefault();choose(items[active]);}

    });
    shell.addEventListener('focusout',()=>setTimeout(()=>{if(!shell.contains(document.activeElement))close()},150));
    document.addEventListener('pointerdown',e=>{if(!shell.contains(e.target))close()});
    input.addEventListener('lukas:location-clear',()=>{selected=null;close()});
  }
  setup(document.getElementById('area-search'),'guide');
  setup(document.getElementById('order-location'),'order');
  setup(document.getElementById('venue'),'venue');
})();
