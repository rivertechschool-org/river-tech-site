(() => {
  const menu = document.querySelector('#rt-menu');
  const toggle = document.querySelector('[aria-controls="rt-menu"]');
  if (menu && toggle) {
    new MutationObserver(() => {
      const expanded = menu.classList.contains('open');
      toggle.setAttribute('aria-expanded',String(expanded));
      if (expanded) menu.querySelector('.close-btn').focus();
      else toggle.focus({preventScroll:true});
    }).observe(menu,{attributeFilter:['class']});
    menu.addEventListener('keydown', e => {
      if(e.key === 'Escape') menu.querySelector('.close-btn').click();
    });
  }
  document.querySelectorAll('.rt-cover,.rt-enlarge').forEach(link => {
    link.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || !window.HTMLDialogElement) return;
      const id = link.dataset.film;
      // File-based previews open the real film on YouTube (embeds need an HTTP referrer).
      if (id && (location.protocol === 'file:' || location.protocol === 'about:')) return;
      e.preventDefault();
      const modal = document.createElement('dialog');
      modal.className = 'rt-modal';
      const heading = document.createElement('header');
      const title = id ? link.dataset.title : link.querySelector('img').alt;
      modal.setAttribute('aria-label',title);
      const close = document.createElement('button');
      close.setAttribute('aria-label','Close');
      close.textContent = '×';
      close.onclick = () => modal.close();
      heading.append(title,close);
      modal.append(heading);
      if (id) {
        const frame = document.createElement('iframe');
        frame.title = title;
        frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        frame.allowFullscreen = true;
        frame.referrerPolicy = 'strict-origin-when-cross-origin';
        frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&playsinline=1';
        const external = document.createElement('a');
        external.href = link.href;
        external.textContent = 'Watch on YouTube ↗';
        external.target = '_blank';
        external.rel = 'noopener';
        modal.append(frame,external);
      } else {
        const img = document.createElement('img');
        img.src = link.querySelector('img').src;
        img.alt = title;
        modal.append(img);
      }
      modal.addEventListener('click',ev => { if(ev.target === modal) modal.close() });
      modal.addEventListener('close',() => {modal.remove();link.focus({preventScroll:true})},{once:true});
      document.body.append(modal);
      modal.showModal();
    });
  });
})();
