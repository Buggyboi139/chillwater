// chillwaterfishing.com: the picture viewer and the postcards' arrows. Every page works without this file:
// a picture is a link to its full size. Nothing loads from another site.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // The viewer: a [data-view] link opens its picture over the page, among the page's others. Arrows, swipes
  // and the arrow keys move through them; Escape, Close or the background closes it, and the focus goes back.
  const box = document.createElement('div');
  box.className = 'viewer'; box.hidden = true;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Picture viewer');
  box.innerHTML = '<figure><div class="v-media"></div><figcaption></figcaption></figure>'
    + '<button class="v-close" type="button" aria-label="Close">×</button>'
    + '<button class="v-prev" type="button" aria-label="Previous picture">‹</button>'
    + '<button class="v-next" type="button" aria-label="Next picture">›</button>'
    + '<span class="v-count" aria-live="polite"></span>';
  document.body.append(box);
  const media = box.querySelector('.v-media'), cap = box.querySelector('figcaption'), count = box.querySelector('.v-count');
  const rest = [...document.body.children].filter((x) => x !== box);
  let list = [], at = 0, back = null;
  const show = (k) => {
    at = (k + list.length) % list.length;
    const it = list[at], img = new Image();
    // Its size before it loads, from the thumbnail's width and height: no layout shift as the full size arrives.
    if (it.w && it.h) { img.width = it.w; img.height = it.h; img.style.setProperty('--ar', String(it.w / it.h)); }
    img.src = it.src; img.alt = it.cap;
    media.replaceChildren(img);
    cap.textContent = it.cap;
    const many = list.length > 1;
    for (const b of box.querySelectorAll('.v-prev, .v-next')) b.hidden = !many;
    count.textContent = many ? `${at + 1} of ${list.length}` : '';
    if (many) new Image().src = list[(at + 1) % list.length].src;
  };
  const open = (items, k) => {
    list = items; back = document.activeElement;
    show(k); box.hidden = false;
    document.documentElement.classList.add('viewing');
    for (const x of rest) x.inert = true;
    box.querySelector('.v-close').focus();
  };
  const close = () => {
    box.hidden = true; media.replaceChildren();
    document.documentElement.classList.remove('viewing');
    for (const x of rest) x.inert = false;
    back?.focus();
  };
  box.querySelector('.v-close').addEventListener('click', close);
  box.querySelector('.v-prev').addEventListener('click', () => show(at - 1));
  box.querySelector('.v-next').addEventListener('click', () => show(at + 1));
  box.addEventListener('click', (e) => { if (e.target === box || e.target.tagName === 'FIGURE' || e.target.classList.contains('v-media')) close(); });
  addEventListener('keydown', (e) => {
    if (box.hidden) return;
    const rtl = document.dir === 'rtl';
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft' && list.length > 1) show(at + (rtl ? 1 : -1));
    else if (e.key === 'ArrowRight' && list.length > 1) show(at + (rtl ? -1 : 1));
    else if (e.key === 'Tab') {
      const f = [...box.querySelectorAll('button:not([hidden])')], i = f.indexOf(document.activeElement);
      e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  let x0 = null;
  box.addEventListener('touchstart', (e) => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  box.addEventListener('touchend', (e) => {
    if (x0 == null || list.length < 2) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1));
  }, { passive: true });
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-view]');
    if (!el || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const seen = new Map();
    for (const x of document.querySelectorAll('[data-view]')) {
      const src = x.getAttribute('href');
      const t = x.querySelector('img');
      if (!seen.has(src)) seen.set(src, { src, cap: x.dataset.cap || '', w: +t?.getAttribute('width') || 0, h: +t?.getAttribute('height') || 0 });
    }
    const all = [...seen.values()];
    open(all, all.findIndex((x) => x.src === el.getAttribute('href')));
  });

  // The postcards' arrows.
  const strip = document.querySelector('[data-strip]');
  document.querySelector('.arrows')?.removeAttribute('hidden');
  for (const b of document.querySelectorAll('.arrows button')) {
    b.addEventListener('click', () => {
      const dir = +b.dataset.dir * (getComputedStyle(strip).direction === 'rtl' ? -1 : 1);
      strip.scrollBy({ left: dir * strip.clientWidth * 0.8, behavior: calm ? 'auto' : 'smooth' });
    });
  }
})();
