(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const hasGSAP = typeof window.gsap !== 'undefined';
  const loader = $('.loader');

  /* ---------- Accent colour switcher (persisted per viewer) ---------- */
  const root = document.documentElement;
  function setAccent(btn, save = true) {
    root.style.setProperty('--accent', btn.dataset.accent);
    root.style.setProperty('--soft', btn.dataset.soft);
    root.style.setProperty('--accent-2', btn.dataset.accent2);
    window.__accent = btn.dataset.accent; window.__accent2 = btn.dataset.accent2;
    $$('.swatch').forEach(s => s.classList.toggle('is-active', s === btn));
    $('meta[name="theme-color"]').setAttribute('content', btn.dataset.soft);
    if (save) { try { localStorage.setItem('amal-accent', btn.dataset.accent); } catch (e) {} }
  }
  $$('.swatch').forEach(b => b.addEventListener('click', () => {
    setAccent(b);
    if (hasGSAP && !reduce) gsap.fromTo('.mark', { '--ms': 0 }, { '--ms': 1, duration: .8, ease: 'back.out(2)', stagger: .04 });
  }));
  try {
    const saved = localStorage.getItem('amal-accent');
    const b = saved && $$('.swatch').find(s => s.dataset.accent === saved);
    if (b) setAccent(b, false);
  } catch (e) {}

  /* ---------- Organic morphing blobs (SVG) ---------- */
  function blobPath(t, cx, cy, R, seed) {
    const n = 8, pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r = R * (1 + .09 * Math.sin(3 * a + t + seed) + .06 * Math.sin(5 * a - t * 1.3 + seed * 2) + .04 * Math.cos(2 * a + t * .7));
      pts.push([cx + Math.cos(a) * r * 1.02, cy + Math.sin(a) * r]);
    }
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return d + 'Z';
  }
  const b1 = $('#blobPath'), b2 = $('#blobPath2');
  let blobT = 0, blobsVisible = true;
  function drawBlobs() {
    b1.setAttribute('d', blobPath(blobT, 310, 330, 245, 0));
    b2.setAttribute('d', blobPath(blobT * .8, 300, 320, 235, 2.1));
  }
  drawBlobs();
  if (!reduce) {
    const io = new IntersectionObserver(es => { blobsVisible = es.some(e => e.isIntersecting); });
    $$('.hero__visual,.about__visual').forEach(el => io.observe(el));
    (function loop() { if (blobsVisible && !document.hidden) { blobT += .012; drawBlobs(); } requestAnimationFrame(loop); })();
  }

  /* ---------- Hero: 3D tool orbit (depth-sorted around the portrait) ---------- */
  const orbs = $$('.orb'), heroVis = $('.hero__visual');
  let orbA = 0, orbSpeed = .0045, orbBoost = 0;
  function placeOrbs() {
    const w = heroVis.clientWidth, rx = w * (innerWidth < 640 ? .4 : .5), ry = w * .125;
    orbs.forEach((o, i) => {
      const a = orbA + i * (Math.PI * 2 / orbs.length);
      const x = Math.cos(a) * rx, y = Math.sin(a) * ry, d = (Math.sin(a) + 1) / 2; // d: 0 back → 1 front
      const s = .72 + d * .38;
      o.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s.toFixed(3)})`;
      o.style.opacity = (.45 + d * .55).toFixed(2);
      o.style.zIndex = d > .5 ? 7 : 1;
      o.parentElement.style.zIndex = 'auto';
      o.style.filter = d < .35 ? `blur(${((.35 - d) * 4).toFixed(1)}px)` : 'none';
    });
  }
  $('.orbit').style.zIndex = 'auto';
  orbs.forEach(o => { o.style.position = 'absolute'; heroVis.appendChild(o); });
  placeOrbs();
  if (!reduce) (function spinOrbs() {
    if (blobsVisible && !document.hidden) { orbBoost *= .94; orbA += orbSpeed + orbBoost; placeOrbs(); }
    requestAnimationFrame(spinOrbs);
  })();
  heroVis.addEventListener('pointerenter', () => { orbBoost = .03; });

  /* ---------- Hero: Zdog pseudo-3D shapes ---------- */
  window.__accent = getComputedStyle(root).getPropertyValue('--accent').trim() || '#FFB53D';
  if (window.Zdog) {
    const cvs = $('.zdog');
    const scene = new Zdog.Illustration({ element: cvs, resize: true, onResize(w) { this.zoom = w / 600; } });
    const tilt = new Zdog.Anchor({ addTo: scene });
    const ink = '#111111';
    const torus = new Zdog.Ellipse({ addTo: tilt, diameter: 64, stroke: 16, color: window.__accent, translate: { x: -215, y: -150, z: 40 } });
    const cone = new Zdog.Cone({ addTo: tilt, diameter: 54, length: 62, stroke: false, color: ink, backface: '#333', translate: { x: 225, y: 170, z: -20 }, rotate: { x: -Zdog.TAU / 4 } });
    const cube = new Zdog.Box({ addTo: tilt, width: 46, height: 46, depth: 46, stroke: false, color: '#fff', leftFace: '#f3e1d4', rightFace: '#e8cbb8', topFace: '#ffffff', bottomFace: '#d9b9a3', translate: { x: 235, y: -195, z: -30 } });
    const ball = new Zdog.Shape({ addTo: tilt, stroke: 38, color: window.__accent, translate: { x: -240, y: 150, z: 60 } });
    const dots = [[-120, -250, 10, 10], [150, -255, 20, 8], [-265, 20, -40, 9], [265, 40, 30, 7]].map(([x, y, z, s]) => new Zdog.Shape({ addTo: tilt, stroke: s, color: ink, translate: { x, y, z } }));
    const hemi = new Zdog.Hemisphere({ addTo: tilt, diameter: 40, stroke: false, color: '#ffb4c8', backface: ink, translate: { x: -40, y: -275, z: 0 } });
    let tx = 0, ty = 0, rx = 0, ry = 0, t = 0;
    heroVis.closest('.hero').addEventListener('pointermove', e => { tx = (e.clientY / innerHeight - .5) * .5; ty = (e.clientX / innerWidth - .5) * .7; });
    (function anim() {
      if (blobsVisible && !document.hidden) {
        t += .016; rx += (tx - rx) * .05; ry += (ty - ry) * .05;
        tilt.rotate.x = rx; tilt.rotate.y = ry;
        torus.rotate.x = t * .9; torus.rotate.y = t * .6;
        cone.rotate.z = t * .8; cube.rotate.x = t * .5; cube.rotate.y = t * .7; hemi.rotate.y = t; hemi.rotate.x = Math.sin(t) * .6;
        torus.translate.y = -150 + Math.sin(t * 1.3) * 12; ball.translate.y = 150 + Math.cos(t * 1.1) * 14; cube.translate.y = -195 + Math.sin(t * .9 + 1) * 10;
        torus.color = ball.color = window.__accent;
        scene.updateRenderGraph();
      }
      if (!reduce) requestAnimationFrame(anim);
    })();
  }

  /* ---------- Hero: cursor spotlight ---------- */
  const heroEl = $('.hero');
  heroEl.addEventListener('pointermove', e => { const r = heroEl.getBoundingClientRect(); heroEl.style.setProperty('--mx', (e.clientX - r.left) + 'px'); heroEl.style.setProperty('--my', (e.clientY - r.top) + 'px'); });

  /* ---------- Live local clock (Kerala) ---------- */
  const clock = $('#clock');
  const tick = () => { clock.textContent = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }).format(new Date()) + ' IST'; };
  tick(); setInterval(tick, 15000);

  /* ---------- Nav: scrolled state, hide on scroll down, mobile menu, active link ---------- */
  const nav = $('.nav'), burger = $('.burger');
  let lastY = 0;
  function onScroll(y) {
    nav.classList.toggle('is-scrolled', y > 40);
    nav.classList.toggle('is-hidden', y > lastY && y > 400 && !nav.classList.contains('open'));
    lastY = y;
  }
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  $$('.nav__links a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); }));
  addEventListener('keydown', e => { if (e.key === 'Escape') nav.classList.remove('open'); });
  const secIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) $$('.nav__links a').forEach(a => a.classList.toggle('is-current', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('section[id]').forEach(s => secIO.observe(s));

  /* ---------- Resume tabs ---------- */
  const tabs = $$('.tabs button');
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => {
      tabs.forEach(x => x.setAttribute('aria-selected', x === t));
      $$('.panel').forEach(p => p.classList.toggle('is-active', p.dataset.panel === t.dataset.tab));
      const p = $(`.panel[data-panel="${t.dataset.tab}"]`);
      if (hasGSAP && !reduce) gsap.from(p.children, { y: 20, opacity: 0, duration: .6, stagger: .06, ease: 'power3.out' });
    });
    t.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = tabs[(i + (e.key === 'ArrowDown' ? 1 : -1) + tabs.length) % tabs.length]; n.focus(); n.click(); }
    });
  });

  /* ---------- Work filter ---------- */
  $$('.filters button').forEach(b => b.addEventListener('click', () => {
    $$('.filters button').forEach(x => x.classList.toggle('is-active', x === b));
    $$('.proj').forEach(p => p.classList.toggle('is-out', b.dataset.filter !== 'all' && p.dataset.cat !== b.dataset.filter));
  }));

  /* ---------- Testimonial carousel ---------- */
  const quotes = $$('.quote'), countEl = $('.testi__count b');
  let qi = 0, qTimer;
  function showQuote(i) {
    qi = (i + quotes.length) % quotes.length;
    quotes.forEach((q, k) => q.classList.toggle('is-on', k === qi));
    countEl.textContent = qi + 1;
    if (matchMedia('(max-width:900px)').matches) quotes[qi].scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  const autoQuote = () => { clearInterval(qTimer); if (!reduce) qTimer = setInterval(() => showQuote(qi + 1), 5000); };
  $$('.testi__nav .round').forEach(b => b.addEventListener('click', () => { showQuote(qi + +b.dataset.dir); autoQuote(); }));
  quotes.forEach((q, k) => q.addEventListener('mouseenter', () => { showQuote(k); autoQuote(); }));
  showQuote(0); autoQuote();

  /* ---------- Copy email + toast ---------- */
  const toast = $('.toast');
  function say(msg) { toast.textContent = msg; toast.classList.add('show'); setTimeout(() => toast.classList.remove('show'), 2200); }
  $$('.copy').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); say('Email copied — talk soon ✦'); }
    catch (e) { say(b.dataset.copy); }
  }));

  /* ---------- Counters ---------- */
  function runCounters() {
    $$('.count').forEach(el => {
      const to = +el.dataset.to, pad = +(el.dataset.pad || 0), suf = el.dataset.suffix || '';
      const fmt = v => String(Math.round(v)).padStart(pad, '0') + suf;
      if (reduce || !hasGSAP) { el.textContent = fmt(to); return; }
      const o = { v: 0 };
      gsap.to(o, { v: to, duration: 1.8, ease: 'power2.out', onUpdate: () => el.textContent = fmt(o.v), scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });
  }

  /* ---------- 3D tilt cards (vanilla-tilt) ---------- */
  if (fine && !reduce && window.VanillaTilt) {
    VanillaTilt.init($$('.tilt'), { max: 7, speed: 600, glare: true, 'max-glare': .12, perspective: 900, scale: 1.015 });
  }

  /* ---------- Custom cursor + magnetic buttons + hero depth parallax ---------- */
  if (fine && !reduce) {
    const cur = $('.cursor'), label = $('.cursor__label');
    let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
    addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; cur.classList.add('is-on'); });
    (function loop() { cx += (mx - cx) * .18; cy += (my - cy) * .18; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); })();
    $$('[data-cursor]').forEach(el => {
      el.addEventListener('mouseenter', () => { label.textContent = el.dataset.cursor; cur.classList.add('is-big'); });
      el.addEventListener('mouseleave', () => cur.classList.remove('is-big'));
    });
    if (hasGSAP) {
      $$('.magnetic').forEach(el => {
        el.addEventListener('mousemove', e => {
          const r = el.getBoundingClientRect();
          gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * .3, y: (e.clientY - r.top - r.height / 2) * .4, duration: .4, ease: 'power3.out' });
        });
        el.addEventListener('mouseleave', () => gsap.to(el, { x: 0, y: 0, duration: .7, ease: 'elastic.out(1,.4)' }));
      });
      const hv = $('.hero__visual');
      $('.hero').addEventListener('mousemove', e => {
        const dx = e.clientX / innerWidth - .5, dy = e.clientY / innerHeight - .5;
        gsap.to('.photo', { x: dx * 16, y: dy * 8, duration: 1, ease: 'power3.out' });
        gsap.to('.hero__visual .blob', { x: dx * -22, y: dy * -14, duration: 1.2, ease: 'power3.out' });
        gsap.to('.hv-ring--1', { x: dx * -36, y: dy * -24, duration: 1.4, ease: 'power3.out' });
        gsap.to('.hero__visual .script', { x: dx * 34, y: dy * 16, duration: 1.2, ease: 'power3.out' });
        gsap.to('.float-chip', { x: dx * 40, y: dy * 26, duration: 1.4, ease: 'power3.out' });
      });
    }
  }

  /* ---------- Without GSAP: show everything and stop here ---------- */
  if (!hasGSAP) { loader && loader.remove(); addEventListener('scroll', () => onScroll(scrollY), { passive: true }); runCounters(); return; }

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Smooth scroll (Lenis) — native scroll stays intact ---------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    lenis.on('scroll', ({ scroll }) => { ScrollTrigger.update(); onScroll(scroll); });
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href'); const t = id.length > 1 && $(id);
      if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -70 }); }
      else if (id === '#top') { e.preventDefault(); lenis.scrollTo(0); }
    }));
  } else addEventListener('scroll', () => onScroll(scrollY), { passive: true });

  /* ---------- Split headings into words for reveals ---------- */
  $$('.split').forEach(h => {
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(w => {
          if (!w) return;
          if (/^\s+$/.test(w)) { frag.append(w); return; }
          const o = document.createElement('span'); o.className = 'w-o'; o.style.cssText = 'display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.08em';
          const i = document.createElement('span'); i.className = 'w-i'; i.style.display = 'inline-block'; i.textContent = w;
          o.append(i); frag.append(o);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') {
        if (n.classList.contains('mark')) { n.classList.add('w-i'); const o = document.createElement('span'); o.className = 'w-o'; o.style.cssText = 'display:inline-block;overflow:hidden;vertical-align:top;padding:0 .15em .08em;margin:0 -.15em'; n.replaceWith(o); o.append(n); }
        else walk(n);
      }
    });
    walk(h);
  });

  /* ---------- Intro (loader + hero build) — replayable ---------- */
  function heroIntro() {
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('.hero__name .word', { yPercent: 110, duration: 1.3, stagger: .12 })
      .from('.hero .reveal-up', { y: 24, opacity: 0, duration: 1, stagger: .07 }, '-=1')
      .from('.hero__visual .blob', { scale: 0, transformOrigin: '50% 50%', duration: 1.4, ease: 'elastic.out(1,.6)' }, '-=1.3')
      .from('.hv-ring', { scale: .6, opacity: 0, duration: 1.4, stagger: .1 }, '-=1.3')
      .from('.photo', { yPercent: 30, opacity: 0, duration: 1.3 }, '-=1.3')
      .from('.zdog', { scale: .7, opacity: 0, duration: 1.4 }, '-=1.1')
      .from('.orb', { opacity: 0, duration: .8, stagger: .06, clearProps: 'opacity' }, '-=1')
      .from('.spin-badge', { scale: 0, rotate: -180, duration: 1.2, ease: 'back.out(1.7)' }, '-=.9')
      .from('.script text', { opacity: 0, x: -40, duration: 1.2 }, '-=1')
      .from('.float-chip', { scale: 0, opacity: 0, duration: .9, stagger: .15, ease: 'back.out(2)' }, '-=.8')
      .from('.nav', { yPercent: -100, opacity: 0, duration: 1 }, '-=1.4')
      .from('.hero__foot', { opacity: 0, duration: .8 }, '-=.8');
    return tl;
  }
  function playLoader(done) {
    if (reduce) { loader.remove(); done(); return; }
    loader.style.display = 'flex'; gsap.set(loader, { yPercent: 0 });
    const n = $('.loader__count span'), o = { v: 0 };
    lenis && lenis.stop();
    gsap.timeline()
      .to(o, { v: 100, duration: 1.4, ease: 'power2.inOut', onUpdate: () => n.textContent = Math.round(o.v) })
      .to(loader, { yPercent: -100, duration: 1, ease: 'expo.inOut', onComplete: () => { loader.style.display = 'none'; lenis && lenis.start(); } })
      .add(done, '-=.55');
  }
  playLoader(heroIntro);
  $('.replay').addEventListener('click', () => { (lenis ? lenis.scrollTo(0, { immediate: true }) : scrollTo(0, 0)); playLoader(heroIntro); });

  if (reduce) { runCounters(); return; }

  /* ---------- Scroll-driven reveals ---------- */
  $$('.split').forEach(h => {
    if (h.closest('.hero')) return;
    gsap.from($$('.w-i', h), { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: .06, scrollTrigger: { trigger: h, start: 'top 88%' } });
  });
  $$('.section .reveal-up, .section .eyebrow, .section .muted, .about__copy .btn').forEach(el => {
    gsap.from(el, { y: 26, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%' } });
  });
  [['.svc', .06], ['.proj', .15], ['.process li', .1], ['.quote', .1], ['.post', .08], ['.plan', .1], ['.contact__card', .12], ['.tabs button', .05], ['.logos span', .05]].forEach(([s, st]) => {
    ScrollTrigger.batch(s, { start: 'top 90%', once: true, onEnter: els => gsap.from(els, { y: 50, opacity: 0, rotateX: -12, transformPerspective: 800, duration: 1, ease: 'power3.out', stagger: st, clearProps: 'transform,opacity' }) });
  });
  gsap.from('.about__visual .blob', { scale: .4, rotate: -40, transformOrigin: '50% 50%', ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'center center', scrub: 1 } });
  gsap.from('.about__visual img', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'center center', scrub: 1 } });

  // hero exits with depth (desktop only)
  if (matchMedia('(min-width:901px)').matches) {
  gsap.to('.hero__visual', { yPercent: 18, scale: .94, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__copy', { yPercent: -12, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  // marquee speeds up with scroll velocity
  const track = $('.marquee__track');
  ScrollTrigger.create({ onUpdate: s => { const v = Math.min(Math.abs(s.getVelocity()) / 1200, 3); track.style.animationDuration = (28 / (1 + v)) + 's'; } });

  // project image parallax
  $$('.proj__img img').forEach(img => gsap.fromTo(img, { yPercent: -8 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));

  // giant footer name fills as you arrive
  gsap.fromTo('.bigname span', { '--fill': '0%' }, { '--fill': '100%', ease: 'none', scrollTrigger: { trigger: '.bigname', start: 'top 95%', end: 'bottom 85%', scrub: 1 } });
  gsap.from('.bigname span', { yPercent: 40, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: 1 } });

  runCounters();
  addEventListener('load', () => ScrollTrigger.refresh());
})();
