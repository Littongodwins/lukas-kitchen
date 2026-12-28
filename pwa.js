/* The install experience does not require an account or any private data. */
(() => {
  'use strict';
  const dialog = document.getElementById('install-app-dialog');
  const buttons = [...document.querySelectorAll('[data-install-app]')];
  let deferredPrompt = null, lastFocus = null, priorOverflow = '';
  const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  function updateInstalled() {
    if (!isStandalone()) return;
    document.querySelectorAll('[data-install-promo]').forEach(el => el.hidden = true);
    buttons.forEach(btn => btn.hidden = true);
  }
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferredPrompt = event;
  });
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    document.querySelectorAll('[data-install-promo]').forEach(el => el.hidden = true);
    buttons.forEach(btn => btn.hidden = true);
    if (dialog?.open) dialog.close();
  });
  function showInstructions() {
    if (!dialog || dialog.open || isStandalone()) return;
    lastFocus = document.activeElement;
    priorOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    dialog.querySelector('.install-close').focus();
  }
  async function install() {
    if (isStandalone()) return;
    if (deferredPrompt) {
      const prompt = deferredPrompt;
      deferredPrompt = null;
      try {
        await prompt.prompt();
        const result = await prompt.userChoice;
        if (result?.outcome === 'accepted') return;
      } catch {}
    }
    showInstructions();
  }
  buttons.forEach(button => button.addEventListener('click', install));
  dialog?.querySelector('.install-close').addEventListener('click', () => dialog.close());
  dialog?.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog?.addEventListener('close', () => {
    document.body.style.overflow = priorOverflow;
    lastFocus?.focus();
  });
  // Suppress only casual save/drag actions on visual media, not navigation or text.
  for (const type of ['contextmenu', 'dragstart']) {
    document.addEventListener(type, event => {
      if (event.target instanceof Element && event.target.closest('img, video')) event.preventDefault();
    });
  }
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./service-worker.js', {scope:'./'}).catch(() => {});
    }, {once:true});
  }
  updateInstalled();
})();
