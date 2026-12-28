/* Genuine PWA install prompts, with manual instructions on unsupported browsers. */
(() => {
  'use strict';
  const dialog = document.getElementById('install-app-dialog');
  const buttons = [...document.querySelectorAll('[data-install-app]')];
  const displayMode = window.matchMedia('(display-mode: standalone)');
  const isStandalone = () => displayMode.matches || navigator.standalone === true;
  const snoozeKey = 'lukas-install-snooze-until';
  const knownKey = 'lukas-install-confirmed';
  const week = 7 * 24 * 60 * 60 * 1000;
  let deferredPrompt = null, lastFocus = null, priorOverflow = '';
  let installing = false, installedHere = false, state = 'intro', completionTimer = 0;
  let dismissedHere = false, lastInteraction = 0, attempts = 0;
  const getStored = key => {try {return localStorage.getItem(key)} catch {return null}};
  const putStored = (key,value) => {try {localStorage.setItem(key,String(value))} catch {}};
  const removeStored = key => {try {localStorage.removeItem(key)} catch {}};
  const snooze = () => {dismissedHere = true;putStored(snoozeKey,Date.now()+week)};
  const announce = message => {const live=dialog?.querySelector('[data-install-live]');if(live)live.textContent=message};
  function showState(next, message='') {
    state = next;
    dialog?.querySelectorAll('[data-install-state]').forEach(node => node.hidden=node.dataset.installState!==next);
    if(message)announce(message);
    // Move focus when switching away from the button just activated.
    if(dialog?.open && next!=='intro') {
      const nextButton=dialog.querySelector('[data-install-state="'+next+'"] button:not([hidden])');
      (nextButton||dialog.querySelector('.install-close'))?.focus({preventScroll:true});
    }
  }
  function hideInstallActions() {
    document.querySelectorAll('[data-install-promo]').forEach(el=>el.hidden=true);
    buttons.forEach(btn=>btn.hidden=true);
  }
  function updateInstalled() {
    if (isStandalone()) {
      installedHere=true;
      clearTimeout(completionTimer);
      putStored(knownKey,'1');
      hideInstallActions();
      if(dialog?.open)dialog.close();
    } else if(installedHere || getStored(knownKey)==='1') hideInstallActions();
  }
  function openOffer(auto=false) {
    if (!dialog || dialog.open || isStandalone() || installedHere || installing) return;
    if (document.querySelector('#modal-overlay:not([hidden]), dialog[open]')) return;
    lastFocus=document.activeElement;
    priorOverflow=document.body.style.overflow;
    showState('intro');
    dialog.showModal();
    document.body.style.overflow='hidden';
    dialog.querySelector(auto?'.install-close':'[data-install-start]')?.focus({preventScroll:true});
  }
  function openManual() {
    const ua=navigator.userAgent||'';
    const ios=/iPhone|iPad|iPod/i.test(ua)||(/Macintosh/i.test(ua)&&navigator.maxTouchPoints>1);
    const android=/Android/i.test(ua);
    // An actual mobile-sized desktop window still receives the correct desktop instructions.
    const platform=ios?'ios':android?'android':'desktop';
    dialog?.querySelectorAll('[data-install-platform]').forEach(node=>node.hidden=node.dataset.installPlatform!==platform);
    showState('manual','Follow the steps to add Lukas Kitchen to your home screen.');
  }
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    if(isStandalone())return;
    // A browser offering installation again can indicate a previous uninstall.
    removeStored(knownKey);
    installedHere=false;
    document.querySelectorAll('[data-install-promo]').forEach(el=>el.hidden=false);
    buttons.forEach(btn=>btn.hidden=false);
    deferredPrompt=event;
  });
  window.addEventListener('appinstalled', () => {
    installedHere=true;installing=false;deferredPrompt=null;
    clearTimeout(completionTimer);
    putStored(knownKey,'1');
    hideInstallActions();
    if(isStandalone()){updateInstalled();return;}
    if(dialog?.open)showState('success','Lukas Kitchen has been added. Open its icon when ready.');
  });
  displayMode.addEventListener?.('change',updateInstalled);
  function setProgress(title, text) {
    const heading=dialog?.querySelector('[data-install-progress-title]');
    const content=dialog?.querySelector('[data-install-progress-text]');
    if(heading)heading.textContent=title;
    if(content)content.textContent=text;
    showState('prompt',title+' '+text);
  }
  async function install() {
    if(!dialog?.open || installing || isStandalone() || installedHere)return;
    if(!deferredPrompt){openManual();return;}
    const nativePrompt=deferredPrompt;
    deferredPrompt=null;installing=true;
    setProgress('Opening installation…','Confirm in your browser. It usually takes less than a minute.');
    try {
      // Called directly within the user's button click, while activation is valid.
      await nativePrompt.prompt();
      const result=await nativePrompt.userChoice;
      if(installedHere || isStandalone()){installing=false;updateInstalled();return;}
      if(result?.outcome==='accepted'){
        if(dialog.open)setProgress('Installing Lukas Kitchen…','Almost there. Your browser will finish adding the app.');
        completionTimer=setTimeout(()=>{
          installing=false;
          if(!installedHere && !isStandalone() && dialog.open)showState('accepted','Installation requested. Look for Lukas Kitchen in your apps.');
        },15000);
        return;
      }
      installing=false;
      snooze();
      if(dialog.open)dialog.close();
    } catch {
      installing=false;
      if(!installedHere && dialog.open)openManual();
    }
  }
  const dismiss=()=>{snooze();if(dialog?.open)dialog.close()};
  buttons.forEach(button=>button.addEventListener('click',()=>openOffer(false)));
  dialog?.querySelector('[data-install-start]')?.addEventListener('click',install);
  dialog?.querySelector('.install-close')?.addEventListener('click',dismiss);
  dialog?.querySelectorAll('[data-install-dismiss]').forEach(button=>button.addEventListener('click',dismiss));
  dialog?.addEventListener('click',event=>{if(event.target===dialog)dismiss()});
  dialog?.addEventListener('cancel',()=>snooze());
  dialog?.addEventListener('close',()=>{
    document.body.style.overflow=priorOverflow;
    if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
    lastFocus=null;
  });
  // Avoid surprising users during an order, a booking, typing, or another dialog.
  for(const event of ['pointerdown','keydown','input','scroll']) {
    document.addEventListener(event,()=>{lastInteraction=Date.now()},{passive:true});
  }
  function tryAutomaticOffer() {
    if(!dialog || window.self!==window.top || isStandalone() || installedHere || dismissedHere || getStored(knownKey)==='1' || Number(getStored(snoozeKey)||0)>Date.now())return;
    if(new URLSearchParams(location.search).has('view'))return;
    const active=document.activeElement;
    const busy=dialog.open || document.hidden || installing || document.querySelector('#modal-overlay:not([hidden]), dialog[open]') || active?.matches('input,textarea,select,[contenteditable="true"]') || (lastInteraction && Date.now()-lastInteraction<4000);
    if(busy){if(++attempts<=5)setTimeout(tryAutomaticOffer,5000);return;}
    // One invitation per visit. Later manual installations remain available.
    openOffer(true);
  }
  // Retain casual-media-saving deterrents without disabling normal page interaction.
  for(const type of ['contextmenu','dragstart']) {
    document.addEventListener(type,event=>{
      if(event.target instanceof Element && event.target.closest('img, video'))event.preventDefault();
    });
  }
  if('serviceWorker' in navigator && location.protocol==='https:') {
    const register=()=>navigator.serviceWorker.register('./service-worker.js',{scope:'./'}).catch(()=>{});
    if(document.readyState==='complete')register();else window.addEventListener('load',register,{once:true});
  }
  updateInstalled();
  setTimeout(tryAutomaticOffer,6500);
})();
