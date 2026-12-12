// Mural — esfera 3D de luzes (canvas 2D com projeção em perspectiva), revelação dos cartões e partículas de oração.
(() => {
  const H = document.documentElement; H.classList.add('js');
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Blocos e cartões aparecem em cascata
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
  $$('.rv').forEach(el => io.observe(el));
  addEventListener('mural:render', () => $$('#grid .card:not(.in)').forEach((c, i) => { c.classList.add('rv-c'); c.style.transitionDelay = Math.min(i, 8) * 60 + 'ms'; io.observe(c); }));

  // Luzes que sobem do botão "Orar"
  function luzes(el, n = 18, cor) {
    if (reduce || !el) return; const r = el.getBoundingClientRect(), x0 = r.left + r.width / 2, y0 = r.top + r.height / 2;
    for (let i = 0; i < n; i++) { const s = document.createElement('i'); s.className = 'luz'; if (cor) s.style.background = cor; document.body.appendChild(s);
      const dx = (Math.random() - .5) * 140, dy = -80 - Math.random() * 180;
      s.animate([{ transform: `translate(${x0}px,${y0}px) scale(1)`, opacity: 1 }, { transform: `translate(${x0 + dx}px,${y0 + dy}px) scale(.2)`, opacity: 0 }], { duration: 1000 + Math.random() * 700, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => s.remove(); }
    pulso = 1;
  }
  addEventListener('mural:orar', e => luzes(e.detail));
  addEventListener('mural:celebrar', () => { const b = $('#enviar'); luzes(b, 60); });

  // Esfera de luzes
  let pulso = 0;
  const cv = $('canvas.globo'); if (!cv) return;
  const ctx = cv.getContext('2d', { alpha: true }); if (!ctx) return;
  const N = innerWidth < 700 ? 420 : 900, pts = [];
  const ouro = [[255, 226, 163], [240, 197, 107], [242, 158, 142], [143, 183, 255], [255, 255, 255]];
  for (let i = 0; i < N; i++) { // distribuição de Fibonacci na esfera
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963;
    const c = ouro[Math.random() < .55 ? 0 : Math.random() * ouro.length | 0];
    pts.push({ x: Math.cos(th) * r, y, z: Math.sin(th) * r, c, s: .6 + Math.random() * 1.4, f: Math.random() * 6.28 });
  }
  const dpr = Math.min(2, devicePixelRatio || 1);
  let W = 0, Hh = 0;
  const tam = () => { W = cv.clientWidth; Hh = cv.clientHeight; cv.width = W * dpr; cv.height = Hh * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  tam(); addEventListener('resize', tam);
  let mx = 0, my = 0; addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  let visivel = true, a = 0, ult = 0;
  new IntersectionObserver(e => { visivel = e[0].isIntersecting; if (visivel) requestAnimationFrame(loop); }).observe(cv);
  function desenha(t) {
    ctx.clearRect(0, 0, W, Hh);
    const R = Math.min(W, Hh) * (W < 700 ? .46 : .38), cx = W / 2, cy = Hh * .52, fov = 2.6;
    const ry = a + mx * .6, rx = .35 + my * .3 + Math.sin(t / 4000) * .08, cy1 = Math.cos(ry), sy1 = Math.sin(ry), cx1 = Math.cos(rx), sx1 = Math.sin(rx);
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.25); g.addColorStop(0, `rgba(240,197,107,${.16 + pulso * .2})`); g.addColorStop(.6, 'rgba(60,70,160,.06)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hh);
    ctx.globalCompositeOperation = 'lighter';
    for (const p of pts) {
      let x = p.x * cy1 - p.z * sy1, z = p.x * sy1 + p.z * cy1, y = p.y * cx1 - z * sx1; z = p.y * sx1 + z * cx1;
      const k = fov / (fov + z), px = cx + x * R * k, py = cy + y * R * k, prof = (1 - z) / 2;
      const al = (.15 + prof * .85) * (.55 + .45 * Math.sin(t / 700 + p.f)) * (1 + pulso);
      ctx.fillStyle = `rgba(${p.c[0]},${p.c[1]},${p.c[2]},${Math.min(1, al)})`;
      const s = p.s * k * (1 + pulso * .8); ctx.fillRect(px - s / 2, py - s / 2, s, s);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  function loop(t) {
    if (!visivel || document.hidden) return;
    if (t - ult > 33) { a += reduce ? 0 : .0035; pulso *= .94; ult = t; desenha(t); }
    if (!reduce) requestAnimationFrame(loop);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) requestAnimationFrame(loop); });
  requestAnimationFrame(loop);
})();
