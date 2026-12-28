/* Booking capacity for catering events. Dates are Kampala calendar dates, not UTC timestamps.
   The public feed contains counts only. The business must maintain a complete shared register.
   Null tracked dates mean that availability is not yet verified, not that all dates are free. */
(() => {
  'use strict';
  const LIMIT=5;
  const toISO=(d)=>[d.getUTCFullYear(),String(d.getUTCMonth()+1).padStart(2,'0'),String(d.getUTCDate()).padStart(2,'0')].join('-');
  const asDate=s=>new Date(s+'T12:00:00Z');
  const shift=(s,n)=>{const d=asDate(s);d.setUTCDate(d.getUTCDate()+n);return toISO(d)};
  const validISO=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(asDate(s).getTime())&&toISO(asDate(s))===s;
  const localToday=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Kampala',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day};
  const clean=raw=>{
    const counts={};for(const [date,count] of Object.entries(raw?.confirmedCounts||{}))if(validISO(date)&&Number.isSafeInteger(count)&&count>=0)counts[date]=count;
    const from=validISO(raw?.trackedFrom)?raw.trackedFrom:null,through=validISO(raw?.trackedThrough)?raw.trackedThrough:null;
    return {counts,from,through:from&&through&&through>=from?through:null,updatedAt:raw?.updatedAt||null,apiEndpoint:typeof raw?.apiEndpoint==='string'&&raw.apiEndpoint.startsWith('https://')?raw.apiEndpoint:null};
  };
  function getStatus(schedule,date,today=localToday()){
    if(!validISO(date)||date<today)return {state:'past',remaining:0};
    if(Object.prototype.hasOwnProperty.call(schedule.counts,date)){
      const count=schedule.counts[date];return {state:count>=LIMIT?'full':'open',remaining:Math.max(0,LIMIT-count)};
    }
    if(schedule.from&&schedule.through&&date>=schedule.from&&date<=schedule.through)return {state:'open',remaining:LIMIT};
    return {state:'unknown',remaining:null};
  }
  function alternatives(schedule,date,today=localToday(),count=3){
    const available=[],unknown=[];
    for(let i=1;i<=90;i++){const day=shift(date,i),s=getStatus(schedule,day,today);
      if(s.state==='open')available.push({date:day,...s});
      if(s.state==='unknown')unknown.push({date:day,...s});
      if(available.length>=count)break;
    }
    return available.concat(unknown).slice(0,count);
  }
  const initial=clean({});
  window.LukasBookingCapacity={limit:LIMIT,clean,getStatus,alternatives,shift,localToday};
  const dateInput=document.getElementById('event-date'),panel=document.getElementById('booking-availability');
  if(!panel||!dateInput)return;
  const message=document.getElementById('availability-message'),toggle=document.getElementById('availability-toggle'),calendar=document.getElementById('availability-calendar'),grid=document.getElementById('availability-grid'),monthTitle=document.getElementById('availability-month'),prev=document.getElementById('availability-prev'),next=document.getElementById('availability-next'),suggestions=document.getElementById('availability-alternatives');
  let schedule=initial,month=localToday().slice(0,7)+'-01',loading=false,lastCheck=0,inflight=null;
  const fmt=(s,opts)=>new Intl.DateTimeFormat('en-UG',{timeZone:'UTC',...opts}).format(asDate(s));
  const current=()=>getStatus(schedule,dateInput.value);
  function dateLabel(){return validISO(dateInput.value)?fmt(dateInput.value,{weekday:'short',day:'numeric',month:'long',year:'numeric'}):'Choose event date'}
  function select(date){dateInput.value=date;dateInput.dispatchEvent(new Event('change',{bubbles:true}));month=date.slice(0,7)+'-01';calendar.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.textContent=dateLabel();toggle.focus({preventScroll:true})}
  function showAlternatives(date){
    suggestions.replaceChildren();
    if(!validISO(date)||getStatus(schedule,date).state!=='full'){suggestions.hidden=true;return;}
    const dates=alternatives(schedule,date);
    if(!dates.length){suggestions.hidden=true;return;}
    const p=document.createElement('p');p.textContent='Try another date';suggestions.append(p);
    const list=document.createElement('div');list.className='availability-chips';
    for(const d of dates){const b=document.createElement('button');b.type='button';b.className='availability-chip';b.textContent=fmt(d.date,{weekday:'short',day:'numeric',month:'short'});b.setAttribute('aria-label',b.textContent+(d.state==='open'?' — '+d.remaining+' slots shown':' — request availability'));b.addEventListener('click',()=>select(d.date));list.append(b)}
    suggestions.append(list);
    if(dates.some(d=>d.state==='unknown')){const note=document.createElement('small');note.textContent='Our Customer Care Team will confirm dates shown as request availability.';suggestions.append(note)}
    suggestions.hidden=false;
  }
  function renderStatus(){
    dateInput.setCustomValidity('');
    const date=dateInput.value;
    if(loading&&!lastCheck){message.textContent='Checking the booking calendar…';message.dataset.state='unknown';return;}
    if(!date){message.textContent='Select your preferred event date. Our Customer Care Team will assist with confirmation.';message.dataset.state='unknown';suggestions.hidden=true;return;}
    const status=current();
    message.dataset.state=status.state;
    if(status.state==='full'){
      message.textContent='This date is fully booked. Please choose an alternative below.';
      dateInput.setCustomValidity('This date is fully booked. Choose another event date.');
    }else if(status.state==='past'){
      message.textContent='Please choose today or a future event date.';
      dateInput.setCustomValidity('Choose a current or future event date.');
    }else if(status.state==='open'){
      message.textContent=status.remaining===1?'Only 1 event slot remains. Our Customer Care Team will confirm your booking.':''+status.remaining+' event slots available. Our Customer Care Team will confirm your booking.';
    }else message.textContent='Date selected. Our Customer Care Team will get back to you to confirm availability.';
    showAlternatives(date);
  }
  function renderCalendar(){
    grid.replaceChildren();monthTitle.textContent=fmt(month,{month:'long',year:'numeric'});
    const today=localToday(),first=asDate(month),offset=(first.getUTCDay()+6)%7;
    prev.disabled=month<=today.slice(0,7)+'-01';
    for(const day of ['M','T','W','T','F','S','S']){const t=document.createElement('span');t.className='availability-weekday';t.textContent=day;grid.append(t)}
    for(let i=0;i<offset;i++){const blank=document.createElement('span');blank.setAttribute('aria-hidden','true');grid.append(blank)}
    const end=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();
    for(let i=1;i<=end;i++){
      const iso=month.slice(0,8)+String(i).padStart(2,'0'),status=getStatus(schedule,iso,today);
      const b=document.createElement('button');b.type='button';b.className='availability-day';b.dataset.state=status.state;
      b.textContent=String(i);b.disabled=status.state==='past';if(status.state==='full')b.setAttribute('aria-disabled','true');
      b.setAttribute('aria-label',fmt(iso,{weekday:'long',day:'numeric',month:'long',year:'numeric'})+', '+(status.state==='full'?'fully booked':status.state==='past'?'past date':status.state==='open'?status.remaining+' slots shown':'request date'));
      if(iso===dateInput.value)b.setAttribute('aria-current','date');
      b.addEventListener('click',()=>{if(status.state==='full'){message.textContent='This date is fully booked. Please choose an alternative below.';message.dataset.state='full';showAlternatives(iso);return;}select(iso)});grid.append(b);
    }
  }
  function moveMonth(delta){
    const d=asDate(month);d.setUTCMonth(d.getUTCMonth()+delta);month=toISO(d);renderCalendar();
  }
  async function refresh(force=false){
    if(inflight)return inflight;if(!force&&lastCheck&&Date.now()-lastCheck<20000)return schedule;
    loading=true;renderStatus();
    inflight=(async()=>{
      try{
        const res=await fetch('booking-capacity.json?v='+Date.now(),{cache:'no-store',credentials:'same-origin'});
        if(!res.ok)throw new Error('Calendar not available');
        let fresh=clean(await res.json());
        if(fresh.apiEndpoint){
          const url=new URL(fresh.apiEndpoint);url.searchParams.set('from',localToday());url.searchParams.set('through',shift(localToday(),365));
          try{const r=await fetch(url.href,{cache:'no-store',credentials:'omit'});if(!r.ok)throw Error('Live calendar unavailable');fresh=clean(await r.json());}catch{fresh=initial;}
        }
        schedule=fresh;
      }catch{schedule=initial}
      finally{loading=false;lastCheck=Date.now();inflight=null;renderStatus();if(!calendar.hidden)renderCalendar()}
      return schedule;
    })();
    return inflight;
  }
  dateInput.addEventListener('change',()=>{if(validISO(dateInput.value))month=dateInput.value.slice(0,7)+'-01';renderStatus();if(!calendar.hidden)renderCalendar();refresh()});
  toggle.addEventListener('click',()=>{const open=calendar.hidden;calendar.hidden=!open;toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'Close calendar':dateLabel();if(open){month=(validISO(dateInput.value)?dateInput.value:localToday()).slice(0,7)+'-01';renderCalendar();refresh(true)}});
  prev.addEventListener('click',()=>moveMonth(-1));next.addEventListener('click',()=>moveMonth(1));
  // Check again at handoff. This is an availability guide, never a booking reservation.
  window.LukasBookingCapacity.checkDate=async(date)=>{await refresh(true);return getStatus(schedule,date)};
  window.LukasBookingCapacity.refresh=refresh;
  window.LukasBookingCapacity.requireDate=()=>{if(!validISO(dateInput.value)){message.textContent='Please select your event date.';message.dataset.state='past';if(calendar.hidden)toggle.click();toggle.focus();return false}return true;};
  dateInput.addEventListener('focus',()=>refresh());
  renderStatus();
  refresh();
})();
