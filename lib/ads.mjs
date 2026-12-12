// Vitrine de projetos EMBUTIDA no HTML (gerada no build): <video> autoplay/muted/loop/playsinline já na página.
// O script /assets/ads.js só economiza bateria (pausa fora da tela) e troca por WebP animado no Modo Pouca Energia do iPhone.
export const ADS = [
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

const link = (a, site, onde) => { const u = new URL(a.url); u.searchParams.set('utm_source', site); u.searchParams.set('utm_medium', 'house_ad'); u.searchParams.set('utm_campaign', onde); return u.href.replace(/&/g, '&amp;'); };
const gira = s => ADS.slice(s % ADS.length).concat(ADS.slice(0, s % ADS.length));

export const card = (a, site, onde) => `<a class="adc" href="${link(a, site, onde)}" target="_blank" rel="sponsored noopener" aria-label="${a.name}: ${a.tag} (abre em nova aba)"><span class="adc-m"><video class="adv" data-slug="${a.slug}" autoplay muted loop playsinline disablepictureinpicture disableremoteplayback preload="none" poster="/ads/${a.slug}.jpg" width="360" height="640" aria-hidden="true" tabindex="-1"><source src="/ads/${a.slug}.mp4" type="video/mp4"></video></span><span class="adc-t"><b>${a.name}</b><small>${a.tag}</small><em>Conhecer →</em></span></a>`;

// Faixa horizontal no meio/fim do conteúdo (celular e tablet; some no desktop largo, onde estão as colunas).
export const vitrine = (site, seed = 0) => `<aside class="vitrine so-celular" aria-label="Projetos que apoiam este site"><p class="vit-h"><span>Projetos que apoiam este site</span><small>toque para conhecer</small></p><div class="vit-row">${gira(seed).map(a => card(a, site, 'faixa')).join('')}</div></aside>`;

// Colunas laterais que fazem parte do layout (desktop). n vídeos por lado, girando por página.
export function colunas(site, seed = 0, n = 3) {
  const l = gira(seed * n * 2), esq = l.filter((_, i) => i % 2 === 0).slice(0, n), dir = l.filter((_, i) => i % 2 === 1).slice(0, n);
  const col = (lado, xs) => `<aside class="ad-col ${lado}" aria-label="Projetos que apoiam este site"><p class="vit-h"><span>Apoio</span></p>${xs.map(a => card(a, site, 'coluna')).join('')}</aside>`;
  return [col('esq', esq), col('dir', dir)];
}
