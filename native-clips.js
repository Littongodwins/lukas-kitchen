/* Keep native, keyboard-accessible playback controls and discourage casual
   saving. Publicly streamed media remains retrievable by determined visitors. */
(() => {
  'use strict';
  const videos = [...document.querySelectorAll('.native-video')];
  videos.forEach(video => {
    video.setAttribute('controlslist', 'nodownload');
    video.draggable = false;
    const preventSaveMenu = event => event.preventDefault();
    video.addEventListener('contextmenu', preventSaveMenu);
    video.addEventListener('dragstart', preventSaveMenu);
    video.addEventListener('play', () => {
      videos.forEach(other => { if (other !== video) other.pause(); });
    });
  });
})();
