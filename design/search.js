(() => {
  const dialog = document.querySelector('#site-search, #search-dialog');
  if (!dialog) return;
  const input = dialog.querySelector('input[type=search]');
  const out = dialog.querySelector('#site-results, #search-results');
  const status = document.createElement('p');
  status.className = 'search-status';
  status.setAttribute('role', 'status');
  input.after(status);
  out.removeAttribute('aria-live');
  let pending, request = 0;
  const clean = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

  async function render() {
    const serial = ++request;
    out.replaceChildren();
    status.textContent = '';
    let data;
    try {
      pending ??= fetch('/design/search.json?v=20261211').then(r => {
        if (!r.ok) throw Error();
        return r.json();
      });
      data = await pending;
    } catch {
      if (serial !== request) return;
      pending = null;
      status.textContent = 'Search is unavailable. Use the menu to browse the school, tuition and family resources.';
      return;
    }
    if (serial !== request) return;
    const q = clean(input.value);
    const tokens = q.split(' ').filter(Boolean);
    const matches = data.map(x => {
      if (!q) return {x, score: x.popular || 0};
      const title = clean(x.title);
      const text = clean([title, x.description, x.keywords].join(' '));
      if (!tokens.every(t => text.includes(t))) return {x, score: 0};
      const relevance = title === q ? 100 : title.startsWith(q) ? 80 : title.includes(q) ? 60 : 30;
      return {x, score: relevance + tokens.filter(t => title.includes(t)).length};
    }).filter(m => m.score).sort((a,b) => b.score - a.score).slice(0,8);
    status.textContent = !q ? 'Popular destinations' : matches.length
      ? matches.length + ' matching destination' + (matches.length === 1 ? '' : 's')
      : 'No matches. Try “tuition”, “dress code”, or “teachers”.';
    for (const {x} of matches) {
      const a = document.createElement('a'), h = document.createElement('strong'), p = document.createElement('p');
      a.href = x.url;
      h.textContent = x.title;
      p.textContent = x.description;
      a.append(h,p);
      a.addEventListener('click', () => dialog.close());
      out.append(a);
    }
  }

  function open() {
    if (!dialog.open) dialog.showModal();
    render();
    input.focus();
  }
  document.querySelectorAll('#site-search-open, #search-open, [data-open-search]').forEach(el => el.addEventListener('click',open));
  input.addEventListener('input', render);
  dialog.querySelector('#search-close')?.addEventListener('click', () => dialog.close());
  input.addEventListener('keydown', async e => {
    if (e.isComposing) return;
    if (e.key === 'Escape') { e.preventDefault(); dialog.close(); return; }
    if (!['ArrowDown','Enter'].includes(e.key)) return;
    e.preventDefault();
    const serial = request;
    await pending?.catch(() => {});
    if (!dialog.open || serial !== request) return;
    const first = out.querySelector('a');
    if (e.key === 'Enter') first?.click();
    else first?.focus();
  });
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const b = dialog.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) dialog.close();
  });
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); }
  });
})();
