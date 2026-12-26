(() => {
  const links = Array.from(document.querySelectorAll('.site-gallery-link'));
  if (!links.length || typeof HTMLDialogElement === 'undefined') return;
  const dialog = document.createElement('dialog');
  dialog.className = 'site-gallery-dialog';
  dialog.setAttribute('aria-label', 'Project photo viewer');
  dialog.innerHTML = '<button type="button" class="gallery-close" aria-label="Close photo viewer">×</button><img alt=""><div class="gallery-controls"><button type="button" class="gallery-prev">Previous</button><span class="gallery-count" aria-live="polite"></span><button type="button" class="gallery-next">Next</button></div>';
  document.body.appendChild(dialog);
  if (typeof dialog.showModal !== 'function') return;
  const image = dialog.querySelector('img');
  const count = dialog.querySelector('.gallery-count');
  let index = 0;
  let opener;
  function showPhoto(next) {
    index = (next + links.length) % links.length;
    image.src = links[index].href;
    image.alt = links[index].dataset.caption || 'Project photo ' + (index + 1);
    count.textContent = (index + 1) + ' / ' + links.length;
  }
  links.forEach((link, position) => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      showPhoto(position);
      dialog.showModal();
      dialog.querySelector('.gallery-close').focus();
    });
  });
  dialog.querySelector('.gallery-close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.gallery-prev').addEventListener('click', () => showPhoto(index - 1));
  dialog.querySelector('.gallery-next').addEventListener('click', () => showPhoto(index + 1));
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); showPhoto(index - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); showPhoto(index + 1); }
  });
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { if (opener) opener.focus(); });
})();
