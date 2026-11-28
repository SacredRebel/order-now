(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const $ = (s) => document.querySelector(s);
  let seed = 7;
  const rnd = (a, b) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); };
  const el = (tag, attrs) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); return n; };
  const place = (group, x, y, child) => { const g = el('g', { transform: `translate(${x} ${y})` }); g.appendChild(child); $(group).appendChild(g); return child; };

  const meatC = ['#7a3410', '#9c4a1a', '#b8612a', '#5e270b', '#c9743b'];
  const shavings = [];
  for (let i = 0; i < 28; i++) {
    const s = rnd(.8, 1.4);
    shavings.push(place('#meat', rnd(360, 600), rnd(272, 322), el('path', { d: `M${-14 * s} 0 q${14 * s} ${-10 * s} ${28 * s} 0 q${-14 * s} ${6 * s} ${-28 * s} 0z`, fill: meatC[i % 5], transform: `rotate(${rnd(-40, 40)})` })));
  }
  const lettuce = [];
  for (let i = 0; i < 8; i++) lettuce.push(place('#lettuce', 360 + i * 34 + rnd(-6, 6), rnd(250, 270), el('path', { d: 'M-30 4 q8 -24 20 -8 q10 -22 20 -4 q12 -18 22 6 q-30 16 -62 6z', fill: i % 2 ? '#5fbf3a' : '#8fd14f', transform: `rotate(${rnd(-25, 25)})` })));
  const tomato = [];
  for (let i = 0; i < 5; i++) {
    const g = el('g', {});
    g.append(el('circle', { r: 17, fill: '#e5322d', stroke: '#ff8a6a', 'stroke-width': 3 }), el('ellipse', { cx: -6, cy: -3, rx: 3, ry: 5, fill: '#ffd27a' }), el('ellipse', { cx: 6, cy: -3, rx: 3, ry: 5, fill: '#ffd27a' }), el('ellipse', { cx: 0, cy: 7, rx: 5, ry: 3, fill: '#ffd27a' }));
    tomato.push(place('#tomato', 385 + i * 50 + rnd(-8, 8), rnd(282, 298), g));
  }
  const cabbage = [];
  for (let i = 0; i < 12; i++) cabbage.push(place('#cabbage', rnd(365, 600), rnd(270, 300), el('line', { x1: -15, y1: 0, x2: 15, y2: 0, stroke: i % 2 ? '#c0306e' : '#9b2a8a', 'stroke-width': 5, 'stroke-linecap': 'round', transform: `rotate(${rnd(-60, 60)})` })));
  const onion = [];
  for (let i = 0; i < 8; i++) onion.push(place('#onion', rnd(370, 595), rnd(262, 296), el('ellipse', { rx: 12, ry: 9, fill: 'none', stroke: '#d9a3d0', 'stroke-width': 4 })));
  const chili = [];
  for (let i = 0; i < 34; i++) chili.push(place('#chili', rnd(360, 600), rnd(246, 300), el('circle', { r: rnd(2, 3.6), fill: i % 3 ? '#c4160f' : '#ff3b1f' })));

  const cap = $('#cap'), lines = $('#lines'), totalEl = $('#total');
  const money = { v: 0 };
  const fmt = (n) => '$' + Math.round(n).toLocaleString('en-US');
  const setCap = (t) => { cap.textContent = t; gsap.fromTo(cap, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .3, ease: 'power3.out' }); };
  const addLine = (name, price) => {
    const li = document.createElement('li');
    li.innerHTML = `<span>${name}</span><b class="${price ? '' : 'free'}">${price ? fmt(price) : 'a gift'}</b>`;
    lines.appendChild(li);
    gsap.from(li, { opacity: 0, x: 16, duration: .35, ease: 'power3.out' });
    gsap.to(money, { v: money.v + price, duration: .6, ease: 'power2.out', onUpdate: () => (totalEl.textContent = fmt(money.v)) });
  };
  const phases = [...document.querySelectorAll('#journey li')];
  const setPhase = (n) => phases.forEach((li, i) => li.classList.toggle('on', i < n));
  const step = (tl, at, caption, name, price, phase) => tl.call(() => { setCap(caption); addLine(name, price); if (phase) setPhase(phase); }, null, at);

  gsap.to('#stripes', { x: -28, duration: .5, repeat: -1, ease: 'none' });
  gsap.to('#halo', { rotation: 360, svgOrigin: '480 280', duration: 90, repeat: -1, ease: 'none' });
  gsap.to('#heat', { opacity: .6, duration: .9, repeat: -1, yoyo: true, ease: 'sine.inOut' });

  const sW = $('#sauceW'), sR = $('#sauceR');
  const lenW = sW.getTotalLength(), lenR = sR.getTotalLength();
  const drop = (arr, extra = {}) => ({ y: -460, rotation: () => rnd(-90, 90), opacity: 0, ...extra });
  const land = { y: 0, rotation: () => rnd(-25, 25), opacity: 1, duration: .6, ease: 'back.out(1.6)', stagger: { each: .04, from: 'random' } };

  gsap.set('#knife', { x: 0, y: 110 });
  gsap.set('#stamp', { x: 640, y: 112, rotation: -14, transformOrigin: '50% 50%' });
  gsap.set(sW, { strokeDasharray: lenW, strokeDashoffset: lenW, opacity: 0 });
  gsap.set(sR, { strokeDasharray: lenR, strokeDashoffset: lenR, opacity: 0 });
  gsap.set(['#wrap', '#steam'], { opacity: 0 });
  const tl = gsap.timeline({ paused: true });
  tl.fromTo('#back', { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: .6, ease: 'back.out(1.8)' }, 0)
    .fromTo(['#front', '#toast'], { y: 80, opacity: 0 }, { y: 0, opacity: (i) => (i ? .18 : 1), duration: .5, ease: 'power3.out' }, 0);
  step(tl, 0, 'Prepare · The sacred pita opens to receive.', 'Sacred pita', 0, 1);

  step(tl, .8, 'Prepare · The master carves with intention.', 'Flame-kissed meat, carved mindfully', 4999);
  tl.to('#knife', { y: 400, duration: .32, repeat: 5, yoyo: true, ease: 'sine.inOut' }, .8);
  shavings.forEach((s, i) => {
    const t = s.parentNode.transform.baseVal.consolidate().matrix;
    const at = .9 + i * .065;
    const sy = rnd(130, 400);
    tl.fromTo(s, { x: 210 - t.e, opacity: 0 }, { x: 0, opacity: 1, duration: .7, ease: 'power1.out', immediateRender: true }, at)
      .fromTo(s, { y: sy - t.f }, { y: 0, duration: .7, ease: 'back.in(2.2)', immediateRender: true }, at);
  });
  tl.to('#knife', { y: 110, duration: .3, ease: 'power3.out' }, 3);

  const seq = [
    [3.2, 'Experience · Greens for the heart chakra.', 'Heart-chakra lettuce', 1250, lettuce, 2],
    [4.0, 'Experience · Tomatoes, ripe with root energy.', 'Root-chakra tomatoes', 980, tomato],
    [4.8, 'Experience · Red cabbage to open the third eye.', 'Third-eye red cabbage', 777, cabbage],
    [5.6, 'Experience · Onion. Peel back the layers of the self.', 'Onion (layers of the self)', 1337, onion],
  ];
  seq.forEach(([at, c, n, p, arr, ph]) => { step(tl, at, c, n, p, ph); tl.fromTo(arr, drop(), { ...land }, at); });

  step(tl, 6.5, 'Integrate · Garlic sauce, given unconditionally.', 'Unconditional garlic sauce', 2500, 3);
  tl.set(sW, { opacity: 1 }, 6.5).to(sW, { strokeDashoffset: 0, duration: .9, ease: 'power2.inOut' }, 6.5);
  step(tl, 7.5, 'Integrate · Hot sauce for the shadow work.', 'Shadow-work hot sauce', 1844);
  tl.set(sR, { opacity: 1 }, 7.5).to(sR, { strokeDashoffset: 0, duration: .8, ease: 'power2.inOut' }, 7.5);
  step(tl, 8.4, 'Integrate · Chili flakes of fierce awakening.', 'Kundalini chili flakes', 400);
  tl.fromTo(chili, { y: -360, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: 'power2.in', stagger: { each: .015, from: 'random' } }, 8.4);

  step(tl, 9.3, 'Embody · Wrapped in light, ready to materialize.', 'Light-body wrapping', 500, 4);
  tl.fromTo('#wrap', { y: 160, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: 'expo.out' }, 9.3)
    .fromTo('#stamp', { scale: 2.6, opacity: 0 }, { scale: 1, opacity: 1, duration: .28, ease: 'power4.in' }, 10)
    .to('#kebab', { keyframes: { x: [-10, 9, -6, 4, 0] }, duration: .35, ease: 'none' }, 10.28)
    .call(() => { setCap('Activated. Mit alles. Your kebab awaits.'); document.getElementById('ceremony').classList.add('done'); }, null, 10.4)
    .to('#steam', { opacity: .55, duration: .4 }, 10.4);
  gsap.to('#steam path', { y: -18, duration: 1.4, repeat: -1, yoyo: true, ease: 'sine.inOut', stagger: .25 });

  const reset = () => { lines.innerHTML = ''; money.v = 0; totalEl.textContent = '$0'; document.getElementById('ceremony').classList.remove('done'); setPhase(0); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { tl.progress(1); return; }
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { tl.play(); io.disconnect(); } }, { threshold: .35 });
  io.observe($('.scene'));
  $('#replay').addEventListener('click', () => { reset(); tl.restart(); });
})();
