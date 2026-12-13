(() => {
  const videos = [...document.querySelectorAll('.native-video')];
  videos.forEach(v => v.addEventListener('play', () => { videos.forEach(other => { if(other !== v) other.pause(); }); }));
})();
