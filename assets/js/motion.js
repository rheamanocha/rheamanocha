/* Small delights: About highlighter, "open me" cursor tag, case study animations. */
(() => {
  const root = document.getElementById('app');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (cls, html) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; return d; };
  const whenSeen = (n, fn) => new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: .6 }).observe(n);

  const tag = el('cursor-tag', 'open me'); tag.setAttribute('aria-hidden', 'true'); document.body.append(tag);
  const labels = { 'catch-up-in-word': 'catch me up', 'gather-agent': 'gather round', 'stream-screen-recording': 'hit record', 'health-navigation': 'flip through' };
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.addEventListener('pointermove', e => {
      const on = e.target.closest && e.target.closest('#app a[href*="#case-"]');
      if (on) tag.textContent = labels[(on.getAttribute('href').match(/#case-([a-z0-9-]+)/) || [])[1]] || 'open me';
      tag.classList.toggle('on', !!on);
      tag.style.transform = `translate(${e.clientX + 14}px,${e.clientY + 14}px) rotate(-4deg)`;
    });
    addEventListener('hashchange', () => tag.classList.remove('on'));
  }

  const scenes = {
    'catch-up-in-word': ['catch', 'A busy document with comments and edits turns into a short summary',
      '<div class="m-doc">' + '<i></i>'.repeat(7) + '<b class="c1">3 comments</b><b class="c2">Edited</b><b class="c3">@you</b></div><div class="m-sum"><strong>&#10022; Here’s what changed</strong><i></i><i></i><i></i></div>'],
    'stream-screen-recording': ['record', 'A mock screen share where the presenter moves their camera out of the way of a chart and changes its shape',
      '<div class="m-screen"><i></i><i></i><div class="m-bars"><u></u><u></u><u></u></div><div class="m-cam"><span></span></div></div>']
  };

  function enhance() {
    const slug = (location.hash.match(/^#case-([a-z0-9-]+)/) || [])[1];
    const h = root.querySelector('.about-hero h1');
    if (h && !h.querySelector('.hl') && h.textContent.includes('feel obvious')) {
      h.innerHTML = h.innerHTML.replace('feel obvious', '<span class="hl">feel obvious</span>');
      setTimeout(() => h.querySelector('.hl').classList.add('on'), 350);
    }
    const head = root.querySelector('.cs-head');
    if (!head) return;
    const s = scenes[slug];
    if (s && !root.querySelector('.scene')) {
      const box = el('scene scene-' + s[0], s[2]); box.setAttribute('role', 'img'); box.setAttribute('aria-label', s[1]);
      // sit with the part of the story it illustrates
      const want = s[0] === 'catch' ? ['The problem'] : ['Design decisions', 'Four gaps to close'];
      const sec = want.map(t => [...root.querySelectorAll('.cs-sec')].find(x => x.querySelector('h2, h3')?.textContent === t)).find(Boolean);
      if (sec) sec.append(box); else head.after(box);
      if (still) box.classList.add('go');
      else whenSeen(box, () => {
        // loop: before, after, repeat
        const cam = box.querySelector('.m-cam');
        // camera: shift left, try each shape there, then head back
        const frames = [[true, 'circle'], [true, 'square'], [true, 'cutout'], [true, 'star'], [false, 'circle']];
        let n = 0;
        const step = () => {
          if (!box.isConnected) return;
          if (!cam) return setTimeout(step, box.classList.toggle('go') ? 3200 : 2200);
          const [left, shape] = frames[n++ % frames.length];
          box.classList.toggle('go', left); cam.dataset.shape = shape;
          setTimeout(step, 1700);
        };
        setTimeout(step, cam ? 1400 : 700);
      });
    }
  }
  new MutationObserver(enhance).observe(root, { childList: true });
  addEventListener('hashchange', enhance);
  enhance();
})();
