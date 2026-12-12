// Vídeos da vitrine já vêm embutidos no HTML. Aqui só: tocar o que está na tela, pausar o resto (bateria)
// e, se o iPhone estiver em Modo Pouca Energia (autoplay bloqueado), trocar por WebP animado, que toca mesmo assim.
(() => {
  const vs = [...document.querySelectorAll('video.adv')]; if (!vs.length) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { vs.forEach(v => { v.removeAttribute('autoplay'); v.pause(); }); return; }
  let trocado = false;
  const trocar = () => { if (trocado) return; trocado = true; document.querySelectorAll('video.adv').forEach(v => { const i = new Image(270, 480); i.src = '/ads/' + v.dataset.slug + '.webp'; i.alt = ''; i.decoding = 'async'; i.loading = 'lazy'; v.replaceWith(i); }); };
  const tocar = v => { if (trocado || !v.isConnected) return; if (v.preload === 'none') v.preload = 'auto'; const p = v.play(); if (p && p.catch) p.catch(e => { if (e && e.name === 'NotAllowedError') trocar(); }); };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !document.hidden) tocar(e.target); else e.target.pause(); }), { threshold: 0.2 });
  vs.forEach(v => io.observe(v));
  const naTela = v => { const r = v.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
  document.addEventListener('visibilitychange', () => { if (document.hidden) vs.forEach(v => v.pause()); else vs.filter(naTela).forEach(tocar); });
  // iOS Pouca Energia às vezes não rejeita play(): se os vídeos visíveis continuam parados, usa o WebP.
  setTimeout(() => { const vis = vs.filter(v => v.isConnected && naTela(v)); if (vis.length && vis.every(v => v.paused && v.readyState < 3)) trocar(); }, 4000);
})();
