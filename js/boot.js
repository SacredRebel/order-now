(() => {
  const scene = document.querySelector('.scene');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
  if (calm || !gl) return window.startSVGCeremony();
  scene.classList.add('is3d');
  const fallback = (err) => { console.error(err); scene.classList.remove('is3d'); scene.querySelector('canvas')?.remove(); window.startSVGCeremony(); };
  let started = false;
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting || started) return;
    started = true;
    io.disconnect();
    import('./ceremony3d.js').then((m) => m.start(scene)).catch(fallback);
  }, { rootMargin: '700px 0px' });
  io.observe(scene);
})();
