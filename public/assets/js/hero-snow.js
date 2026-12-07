// Borë e lehtë në sfondin e ballinës: vetëm në dimër (dhjetor – shkurt).
const hero = document.querySelector('[data-hero]');
const canvas = hero?.querySelector('[data-snow]');
const month = new Date().getMonth();
const winter = month === 11 || month <= 1;

if (canvas && winter) {
  const ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  // Tri shtresa: larg (të vogla, të ngadalta), mes, afër (të mëdha, të buta).
  const LAYERS = [
    { share: 0.5, r: [1.1, 1.9], v: [0.3, 0.6], a: [0.4, 0.65], soft: 0.3 },
    { share: 0.34, r: [2.0, 3.4], v: [0.6, 1.0], a: [0.65, 0.9], soft: 0.45 },
    { share: 0.16, r: [4.0, 7.0], v: [1.1, 1.8], a: [0.5, 0.8], soft: 0.9 },
  ];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const sprite = (() => { // një fjollë e butë, e vizatuar një herë
    const s = document.createElement('canvas'); s.width = s.height = 64;
    const c = s.getContext('2d'); const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(240,246,255,0.9)');
    g.addColorStop(0.7, 'rgba(225,236,255,0.25)'); g.addColorStop(1, 'rgba(225,236,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64); return s;
  })();

  let W = 0, H = 0, flakes = [], raf = 0, visible = true, t = 0;
  const make = (L, top) => ({
    L, x: Math.random() * W, y: top ? -10 - Math.random() * 40 : Math.random() * H,
    r: rnd(...L.r), v: rnd(...L.v), a: rnd(...L.a), ph: Math.random() * 6.28, sw: rnd(0.3, 1.1),
  });
  function size() {
    const r = hero.getBoundingClientRect();
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(W < 640 ? 110 : 240, Math.round((W * H) / 6000));
    flakes = LAYERS.flatMap((L) => Array.from({ length: Math.round(n * L.share) }, () => make(L, false)));
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    const wind = Math.sin(t * 0.0045) * 0.35 + 0.15;
    for (const f of flakes) {
      if (!still) {
        f.y += f.v;
        f.x += wind * f.v + Math.sin(t * 0.012 * f.sw + f.ph) * 0.35 * f.sw;
        if (f.y > H + 12) Object.assign(f, make(f.L, true));
        if (f.x > W + 12) f.x = -12; else if (f.x < -12) f.x = W + 12;
      }
      const d = f.r * (2 + f.L.soft * 2);
      ctx.globalAlpha = f.a;
      ctx.drawImage(sprite, f.x - d / 2, f.y - d / 2, d, d);
    }
    ctx.globalAlpha = 1;
  }
  function loop() { t++; draw(); raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0; }
  const play = () => { if (!raf && !still) raf = requestAnimationFrame(loop); };

  size();
  draw();
  hero.classList.add('is-winter');
  new ResizeObserver(() => { size(); draw(); }).observe(hero);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) play(); }).observe(hero);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) play(); });
  play();
}
