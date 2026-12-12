// Vitrine de projetos (anúncios próprios em vídeo HyperFrames, sem som, em loop).
// Desktop largo: duas colunas laterais fixas que alternam os projetos. Celular/tablet: faixa horizontal no meio do conteúdo.
// Bateria: só toca o que está visível, pausa com a aba oculta; se o iPhone bloquear vídeo (Modo Pouca Energia), troca por WebP animado.
(() => {
  const SITE = document.documentElement.dataset.site || 'site';
  const ADS = [
    ['flownexa', 'FlowNexa', 'Comentário vira venda no Direct, 24h', 'https://flownex.online'],
    ['atenza', 'Atenza', 'WhatsApp com IA que atende e vende', 'https://atenza.online'],
    ['gilberto-superacao', 'Livro Superação', 'Gilberto de Souza · Amazon', 'https://www.amazon.com.br/dp/B0H9R8ZK7T'],
    ['nexacloud', 'NexaCloud', 'Domínio + hospedagem na nuvem', 'https://nexaclouds.online'],
    ['trilha', 'Trilha Aprova', 'Apostilas + simulados + audiobook', 'https://concursotrilhaaprova.online'],
    ['novamail', 'NovaMail', 'Newsletter e podcast com 0% de taxa', 'https://novaemail.online'],
    ['caaneuro', 'CAA Neuro', 'App gratuito para autismo e TDAH', 'https://caaneuro.online'],
    ['gilberto-trocado', 'Como Vencer a Dor', 'Gilberto de Souza · Amazon', 'https://www.amazon.com.br/dp/B0H2LM4TXH'],
    ['naidioma', 'NAidioma', 'Inglês e 8 idiomas grátis com IA', 'https://naidioma.nexaclouds.online'],
    ['amb-boutique', 'AMB Boutique', 'Moda feminina · looks exclusivos', 'https://ambboutique.online'],
    ['citeshelf', 'CiteShelf', 'Seus produtos recomendados pelo ChatGPT', 'https://citeshelf.online'],
    ['tudosume', 'Tudo Sumé', 'Notícias do Cariri com fonte oficial', 'https://tudosume.click'],
    ['nova', 'NOVA', 'Anúncios em motion a partir de uma URL', 'https://nova.nexaclouds.online'],
    ['followme', 'FollowMe', 'Crescimento para Instagram e TikTok', 'https://followm.click'],
    ['verotask', 'VeroTask', 'Profissionais locais em Orlando, FL', 'https://www.verotask.online'],
  ].map(([slug, name, tag, url]) => ({ slug, name, tag, url }));
  const BASE = '/ads/';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let videoBlocked = false; // Modo Pouca Energia / economia de dados
  const href = a => { const u = new URL(a.url); u.searchParams.set('utm_source', SITE); u.searchParams.set('utm_medium', 'house_ad'); u.searchParams.set('utm_campaign', 'vitrine'); return u.href; };

  function media(a) {
    if (reduce) return `<img src="${BASE}${a.slug}.jpg" alt="" width="360" height="640" loading="lazy" decoding="async">`;
    if (videoBlocked) return `<img src="${BASE}${a.slug}.webp" alt="" width="270" height="480" loading="lazy" decoding="async">`;
    return `<video muted playsinline loop autoplay disablepictureinpicture disableremoteplayback preload="none" poster="${BASE}${a.slug}.jpg" width="360" height="640" aria-hidden="true"><source src="${BASE}${a.slug}.mp4" type="video/mp4"></video>`;
  }
  const card = a => `<a class="adc" href="${href(a)}" target="_blank" rel="sponsored noopener" aria-label="${a.name}: ${a.tag} (abre em nova aba)">
      <span class="adc-m">${media(a)}</span><span class="adc-t"><b>${a.name}</b><small>${a.tag}</small><em>Conhecer →</em></span></a>`;

  // Visibilidade: só toca o que está na tela.
  const io = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target; if (!(v instanceof HTMLVideoElement)) return;
    if (e.isIntersecting && !document.hidden) tocar(v); else v.pause();
  }), { threshold: 0.25 });
  function tocar(v) {
    if (v.preload === 'none') { v.preload = 'auto'; v.load(); }
    const p = v.play(); if (p && p.catch) p.catch(() => trocarPorImagem(v));
  }
  function trocarPorImagem(v) {
    // iOS em Modo Pouca Energia recusa autoplay: usa o WebP animado (imagem toca mesmo assim).
    videoBlocked = true;
    document.querySelectorAll('.adc video').forEach(x => { const slug = x.querySelector('source').src.split('/').pop().replace('.mp4', ''); const img = new Image(270, 480); img.src = BASE + slug + '.webp'; img.alt = ''; img.decoding = 'async'; x.replaceWith(img); });
  }
  const observar = root => root.querySelectorAll('video').forEach(v => io.observe(v));
  document.addEventListener('visibilitychange', () => document.querySelectorAll('.adc video').forEach(v => document.hidden ? v.pause() : null));

  // Faixas no conteúdo (todas as telas; no desktop largo ficam escondidas pelo CSS se houver colunas).
  document.querySelectorAll('[data-vitrine]').forEach((el, i) => {
    const ordem = ADS.slice(i * 5 % ADS.length).concat(ADS.slice(0, i * 5 % ADS.length));
    el.innerHTML = `<p class="vit-h"><span>Projetos que apoiam este site</span><small>toque para conhecer</small></p><div class="vit-row">${ordem.map(card).join('')}</div>`;
    observar(el);
  });

  // Colunas laterais (telas ≥ 1360px): cada coluna alterna metade dos projetos a cada 2 voltas (16 s).
  const largo = matchMedia('(min-width: 1360px)');
  let timers = [];
  function colunas() {
    timers.forEach(clearInterval); timers = [];
    document.querySelectorAll('.ad-rail').forEach(r => r.remove());
    if (!largo.matches) return;
    [ADS.filter((_, i) => i % 2 === 0), ADS.filter((_, i) => i % 2 === 1)].forEach((lista, lado) => {
      const r = document.createElement('aside'); r.className = 'ad-rail ' + (lado ? 'dir' : 'esq'); r.setAttribute('aria-label', 'Projetos que apoiam este site');
      let k = lado; const mostrar = () => { r.innerHTML = `<p class="vit-h"><span>Apoio</span></p>` + card(lista[k % lista.length]); observar(r); r.classList.remove('in'); requestAnimationFrame(() => r.classList.add('in')); };
      mostrar(); document.body.appendChild(r);
      timers.push(setInterval(() => { if (!document.hidden && !r.matches(':hover')) { k++; mostrar(); } }, 16000 + lado * 3000));
    });
  }
  colunas(); largo.addEventListener('change', colunas);
})();
