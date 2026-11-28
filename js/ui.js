window.CeremonyUI = (() => {
  const $ = (s) => document.querySelector(s);
  const cap = $('#cap'), lines = $('#lines'), totalEl = $('#total'), ceremony = $('#ceremony');
  const phases = [...document.querySelectorAll('#journey li')];
  const money = { v: 0 };
  const fmt = (n) => '$' + Math.round(n).toLocaleString('en-US');
  const setCap = (t) => { cap.textContent = t; gsap.fromTo(cap, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .3, ease: 'power3.out' }); };
  const addLine = (name, price) => {
    if ([...lines.children].some((li) => li.firstElementChild.textContent === name)) return;
    const li = document.createElement('li');
    li.innerHTML = `<span>${name}</span><b class="${price ? '' : 'free'}">${price ? fmt(price) : 'a gift'}</b>`;
    lines.appendChild(li);
    gsap.from(li, { opacity: 0, x: 16, duration: .35, ease: 'power3.out' });
    gsap.to(money, { v: money.v + price, duration: .6, ease: 'power2.out', overwrite: true, onUpdate: () => (totalEl.textContent = fmt(money.v)) });
  };
  const setPhase = (n) => phases.forEach((li, i) => li.classList.toggle('on', i < n));
  const step = (tl, at, caption, name, price, phase) => tl.call(() => { setCap(caption); addLine(name, price); if (phase) setPhase(phase); }, null, at);
  const finish = (tl, at) => tl.call(() => { setCap('Activated. Mit alles. Your kebab awaits.'); ceremony.classList.add('done', 'seen'); }, null, at);
  const reset = () => { gsap.killTweensOf(money); lines.innerHTML = ''; money.v = 0; totalEl.textContent = '$0'; ceremony.classList.remove('done'); setPhase(0); };
  const STEPS = {
    pita: [0, 'Prepare · The sacred pita opens to receive.', 'Sacred pita', 0, 1],
    meat: [.8, 'Prepare · The master carves with intention.', 'Flame-kissed meat, carved mindfully', 4999],
    lettuce: [3.2, 'Experience · Greens for the heart chakra.', 'Heart-chakra lettuce', 1250, 2],
    tomato: [4.0, 'Experience · Tomatoes, ripe with root energy.', 'Root-chakra tomatoes', 980],
    cabbage: [4.8, 'Experience · Red cabbage to open the third eye.', 'Third-eye red cabbage', 777],
    onion: [5.6, 'Experience · Onion. Peel back the layers of the self.', 'Onion (layers of the self)', 1337],
    garlic: [6.5, 'Integrate · Garlic sauce, given unconditionally.', 'Unconditional garlic sauce', 2500, 3],
    hot: [7.5, 'Integrate · Hot sauce for the shadow work.', 'Shadow-work hot sauce', 1844],
    chili: [8.4, 'Integrate · Chili flakes of fierce awakening.', 'Kundalini chili flakes', 400],
    wrap: [9.3, 'Embody · Wrapped in light, ready to materialize.', 'Light-body wrapping', 500, 4],
  };
  const steps = (tl) => Object.values(STEPS).forEach((s) => step(tl, ...s));
  const loop = (tl, target, onReset) => {
    const again = () => { reset(); onReset?.(); tl.restart(); };
    tl.eventCallback('onComplete', again);
    if (target) new IntersectionObserver(([e]) => (e.isIntersecting ? tl.play() : tl.pause()), { threshold: .35 }).observe(target);
    $('#replay').addEventListener('click', again);
  };
  const snapTotal = () => { gsap.killTweensOf(money); money.v = Object.values(STEPS).reduce((s, x) => s + x[3], 0); totalEl.textContent = fmt(money.v); };
  return { STEPS, steps, finish, reset, loop, snapTotal };
})();
