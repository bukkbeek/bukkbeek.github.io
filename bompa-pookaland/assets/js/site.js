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
    // Names and lines are the game's own.
    const units = [
      ['swordsman', 'Stabby', 'Swordsman', 'Stabs your enemies.'],
      ['pikeman', 'Pokey', 'Pikeman', 'Holds the line with a long pike.'],
      ['archer', 'Shooty', 'Archer', 'Shoots arrows from afar.'],
      ['knight', 'Tin Bompa', 'Knight', 'A strong tin bompa.'],
      ['mountedswordsman', 'Gallop Stabby', 'Cavalry', 'You knew him long ago.'],
      ['mountedpikeman', 'Gallop Pokey', 'Cavalry', 'Good as a last option.'],
      ['lancer', 'Lancer', 'Cavalry', 'Charges like dust, vanishes in seconds.'],
      ['catapult', 'Yeetapult', 'Siege', 'Hurls rocks at walls from far away.'],
      ['ballista', 'Ballista', 'Siege', 'Fires huge bolts over long range.'],
      ['flamethrower', 'Tosta', 'Siege', 'Burns everything in front of it.'],
      ['ram', 'Ram', 'Siege', 'Batters gates and walls.'],
      ['wizard', 'Wizard', 'Support', 'Heals nearby soldiers and turns an enemy to your side.'],
      ['flagbearer', 'Wiggler', 'Support', 'Speeds up the attacks of nearby soldiers.'],
      ['shieldbearer', 'Shieldbearer', 'Support', 'Walks in front and soaks up blows.'],
      ['torchbearer', 'Torchbearer', 'Support', 'Lights the arrows of nearby archers.'],
      ['builder', 'Bonkitect', 'Support', 'Wanders about and builds siege machines in battle.'],
      ['farmer', 'Croppler', 'Worker', 'Tries to grow turnips from mud.'],
      ['villager', 'Villager', 'Worker', 'Works for the King, but does nothing.'],
      ['merchant', 'Deal Bompa', 'Worker', 'He knows everything.'],
      ['king', 'King', 'Management', 'The great leader of the kingdom.'],
      ['sheep', 'Sheep', 'Sheep', 'Did not ask to be here.'],
    ];
    const list = $('.army-list', army), pic = $('.army-pic', army), swap = $('#undead');
    const name = $('.army-name', army), kind = $('.army-kind', army), line = $('.army-line', army);
    let now = 7;
    const show = () => {
      const [id, n, k, l] = units[now];
      const dead = swap.checked;
      army.classList.toggle('is-undead', dead);
      pic.src = `assets/units/${dead ? 'undead' : 'red'}/${id}.webp`;
      pic.alt = `${n}${dead ? ', undead, with glowing red eyes' : ''}`;
      name.textContent = n; kind.textContent = k;
      line.textContent = l;
      if (!calm) pic.animate([{ transform: 'scale(.86,1.1) translateY(-6%)' }, { transform: 'scale(1.07,.93)' }, { transform: 'none' }], { duration: 340, easing: 'ease-out' });
      $$('button', list).forEach((b, i) => {
        b.setAttribute('aria-pressed', i === now);
        $('img', b).src = `assets/units/thumbs/${dead ? 'undead' : 'red'}/${units[i][0]}.webp`;
      });
    };
    units.forEach(([id, n], i) => {
      const li = document.createElement('li');
      li.innerHTML = `<button type="button" title="${n}"><img src="assets/units/thumbs/red/${id}.webp" alt="${n}" width="160" height="160" loading="lazy"></button>`;
      li.firstChild.addEventListener('click', () => { now = i; show(); });
      list.append(li);
    });
    swap.addEventListener('change', show);
    show();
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
