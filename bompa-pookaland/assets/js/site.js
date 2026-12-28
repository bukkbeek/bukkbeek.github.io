(() => {
  const cfg = window.BOMPA || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Settings from config.js ---------- */
  if (cfg.steamUrl) {
    $$('[data-steam]').forEach((a) => {
      a.href = cfg.steamUrl;
      a.removeAttribute('aria-disabled');
      a.textContent = a.dataset.steam || 'Wishlist on Steam';
    });
  }
  $$('[data-fact]').forEach((el) => { if (cfg[el.dataset.fact]) el.textContent = cfg[el.dataset.fact]; });
  if (cfg.email) {
    $$('[data-contact]').forEach((a) => {
      a.href = `mailto:${cfg.email}`;
      if (a.dataset.contact === 'show') a.textContent = cfg.email;
    });
  }
  if (cfg.youtubeId) {
    const id = encodeURIComponent(cfg.youtubeId);
    $$('[data-needs-trailer]').forEach((el) => { el.hidden = false; });
    $$('[data-trailer-link]').forEach((a) => { a.href = `https://www.youtube.com/watch?v=${id}`; });
    // Nothing is asked of YouTube until the visitor presses play.
    $$('[data-trailer]').forEach((b) => b.addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
      f.title = 'Bompa Pookaland: Hold My Castle! reveal trailer';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      f.allowFullscreen = true;
      b.replaceWith(f); f.focus();
    }));
  }

  /* ---------- Clips are fetched when they come on screen, and play only while they are there ---------- */
  const thrifty = !!(navigator.connection && navigator.connection.saveData);
  const size = thrifty || Math.min(innerWidth, screen.width) <= 700 ? '_s' : '';   // phones get the 480p files
  const still = calm || thrifty;
  const clips = $$('video[data-clip]');
  if (!still && 'IntersectionObserver' in window) {
    const play = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting }) => {
      if (!isIntersecting) { v.pause(); return; }
      if (!v.src) v.src = `${v.dataset.clip}${size}.mp4`;
      // A phone saving its battery refuses to start clips by itself: offer the play button instead.
      v.play().catch((err) => { if (err.name === 'NotAllowedError') v.controls = true; });
    }), { threshold: .25 });
    clips.forEach((v) => play.observe(v));
  } else clips.forEach((v) => { if (!size) v.poster = `${v.dataset.clip}.webp`; v.src = `${v.dataset.clip}${size}.mp4`; v.controls = true; });

  /* ---------- Copy buttons ---------- */
  $$('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    const text = $(b.dataset.copy).innerText.trim();
    const was = b.textContent;
    try { await navigator.clipboard.writeText(text); b.textContent = 'Copied'; }
    catch { getSelection().selectAllChildren($(b.dataset.copy)); b.textContent = 'Selected, now copy'; }
    setTimeout(() => { b.textContent = was; }, 1800);
  }));

  /* ---------- The army ---------- */
  const army = $('#army');
  if (army) {
    const swap = $('#undead'), stage = $('.army-stage', army);
    const show = () => {
      army.classList.toggle('is-undead', swap.checked);
      if (!calm) stage.animate([{ transform: 'scale(.95,1.06)' }, { transform: 'scale(1.02,.97)' }, { transform: 'none' }], { duration: 340, easing: 'ease-out' });
    };
    swap.addEventListener('change', show);

    // Amber sparks drift up from the torches and the flamethrower while they are on screen.
    const glow = $('.army-glow', army), pick = (a, b) => a + Math.random() * (b - a);
    if (!calm && 'IntersectionObserver' in window) {
      const sparks = glow.cloneNode();
      sparks.classList.remove('army-glow');
      $$('.flame', glow).forEach((g) => {
        const f = g.cloneNode();
        for (let i = 0; i < 12; i++) {
          const s = document.createElementNS('http://www.w3.org/2000/svg', 'rect'), w = pick(5, 10), t = pick(1.8, 3.6);
          s.setAttribute('x', -w / 2); s.setAttribute('y', -w / 2); s.setAttribute('width', w); s.setAttribute('height', w);
          s.setAttribute('fill', ['#ffb52e', '#ffd257', '#ff8f2b'][i % 3]);
          s.style.cssText = `--x:${pick(-20, 20)}px;--drift:${pick(-45, 45)}px;--rise:${pick(-170, -80)}px;--t:${t}s;--d:${-pick(0, t)}s`;
          f.append(s);
        }
        sparks.append(f);
      });
      glow.after(sparks);
      new IntersectionObserver(([e]) => [glow, sparks].forEach((l) => l.classList.toggle('is-seen', e.isIntersecting))).observe(glow);
    }
    if (swap.checked) show();   // some browsers remember the switch after a reload
  }

  /* ---------- The hand of castle cards ---------- */
  const hand = $('#hand');
  if (hand) {
    const cards = $$('.card', hand);
    const lay = () => cards.forEach((c, i) => { 
      c.style.setProperty('--i', i); c.dataset.at = i;
      if (i < 5 && c.dataset.src) { c.src = c.dataset.src; delete c.dataset.src; }   // one card ahead of the hand
    });
    const deal = () => {
      const top = cards[0];
      top.classList.add('is-dealt');
      setTimeout(() => { cards.push(cards.shift()); lay(); top.classList.remove('is-dealt'); }, calm ? 0 : 260);
    };
    lay();
    hand.addEventListener('click', deal);
    $('#deal').addEventListener('click', deal);
  }

})();
