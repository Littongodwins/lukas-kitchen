(() => {
  const dialog = document.getElementById('clip-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const frame = document.getElementById('clip-frame');
  const title = document.getElementById('clip-dialog-title');
  const original = document.getElementById('clip-original');
  let trigger = null, priorOverflow = '';
  document.querySelectorAll('a[data-clip]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
      const id = link.dataset.clip;
      if (!/^[A-Za-z0-9_-]+$/.test(id)) return;
      event.preventDefault();
      if (dialog.open) return;
      trigger = link;
      priorOverflow = document.body.style.overflow;
      title.textContent = link.dataset.clipTitle;
      frame.title = link.dataset.clipTitle + ' — Instagram reel';
      original.href = link.href;
      frame.src = 'https://www.instagram.com/reel/' + id + '/embed/';
      dialog.showModal();
      document.body.style.overflow = 'hidden';
      dialog.querySelector('.clip-close').focus();
    });
  });
  dialog.querySelector('.clip-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    frame.src = 'about:blank';
    document.body.style.overflow = priorOverflow;
    trigger?.focus();
  });
})();
