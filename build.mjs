// Gera o Mural de Testemunhos estático em dist/ (NexaCloud roda: node build.mjs). Os testemunhos vêm ao vivo da API (D1).
import fs from 'node:fs';
import path from 'node:path';
import { vitrine, colunas } from './lib/ads.mjs';

const SITE = 'https://mural-testemunho.nexaclouds.online';
const DEV = 'https://30-dias-devocional.nexaclouds.online';
const NOME = 'Mural de Testemunhos';
const HOJE = new Date().toISOString().slice(0, 10);
const D = 'dist';
const SITE_ID = 'mural-testemunho';
let PG = 0, COL = ['', ''];
const abrir = (n) => { COL = colunas(SITE_ID, PG++, n); return `<div class="casca">${COL[0]}<div class="miolo">`; };
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

const BIBLIA = [
  { cat: 'Cura', quem: 'O homem que nasceu cego', ref: 'João 9:25', verso: 'Uma coisa sei: é que, havendo eu sido cego, agora vejo.', txt: 'Ele nasceu cego e pedia esmolas. Jesus passou barro nos seus olhos e mandou que se lavasse no tanque de Siloé. Ele voltou vendo. Quando os líderes o pressionaram, ele não tinha teologia para explicar, só um testemunho: antes eu não via, agora vejo.' },
  { cat: 'Salvação', quem: 'A mulher samaritana', ref: 'João 4:29', verso: 'Vinde, vede um homem que me disse tudo quanto tenho feito; porventura, não é este o Cristo?', txt: 'Ela foi buscar água ao meio-dia para não encontrar ninguém. Encontrou Jesus, que conhecia a sua história e mesmo assim lhe ofereceu água viva. Ela deixou o cântaro e correu para a cidade contando o que viveu, e muitos creram por causa do seu testemunho.' },
  { cat: 'Família', quem: 'Ana, mãe de Samuel', ref: '1 Samuel 1:27', verso: 'Por este menino orava eu; e o Senhor me concedeu a minha petição, que eu lhe tinha pedido.', txt: 'Ana não podia ter filhos e chorava a cada ano no templo. Derramou o coração diante de Deus em silêncio. Deus ouviu, e ela teve Samuel. Anos depois, ela voltou ao templo com o menino e contou a todos o que Deus fez.' },
  { cat: 'Provisão', quem: 'A viúva de Sarepta', ref: '1 Reis 17:16', verso: 'Da panela a farinha se não acabou, e da botija o azeite não faltou, conforme a palavra do Senhor.', txt: 'Ela tinha só um punhado de farinha e um pouco de azeite para a última refeição com o filho. Obedeceu à palavra do profeta e repartiu o pouco que tinha. A farinha e o azeite não acabaram até a chuva voltar.' },
  { cat: 'Libertação', quem: 'O homem de Gadara', ref: 'Marcos 5:19', verso: 'Vai para tua casa, para os teus, e anuncia-lhes quão grandes coisas o Senhor te fez e como teve misericórdia de ti.', txt: 'Ele vivia entre os sepulcros, preso a correntes que nada resolviam. Jesus o libertou e ele apareceu vestido e em perfeito juízo. Quis seguir Jesus, mas recebeu outra missão: voltar para casa e contar o que Deus tinha feito.' },
  { cat: 'Gratidão', quem: 'Davi', ref: 'Salmos 40:1-2', verso: 'Esperei com paciência no Senhor, e ele se inclinou para mim, e ouviu o meu clamor. Tirou-me dum lago horrível.', txt: 'Davi conheceu o fundo do poço: perseguição, culpa e medo. No Salmo 40 ele conta que esperou, clamou e foi tirado do lamaçal, com os pés firmados numa rocha e um cântico novo na boca, para que muitos vissem e confiassem no Senhor.' },
  { cat: 'Direção', quem: 'José do Egito', ref: 'Gênesis 50:20', verso: 'Vós bem intentastes mal contra mim, porém Deus o tornou em bem.', txt: 'Vendido pelos irmãos, acusado injustamente e esquecido na prisão, José parecia ter perdido tudo. Anos depois, governava o Egito e salvou a família da fome. Ao reencontrar os irmãos, resumiu sua história: o mal que fizeram, Deus transformou em bem.' },
  { cat: 'Outros', quem: 'O apóstolo Paulo', ref: '2 Timóteo 4:7', verso: 'Combati o bom combate, acabei a carreira, guardei a fé.', txt: 'Perseguidor da igreja, Paulo encontrou Jesus no caminho de Damasco e mudou de vida. Enfrentou naufrágios, prisões e açoites, e no fim escreveu de uma prisão o resumo do seu testemunho: combati, terminei, guardei a fé.' },
];
const CATS = [
  { slug: 'cura', cat: 'Cura', icone: '🩺', titulo: 'Testemunhos de cura', sub: 'Histórias reais de quem viu Deus agir na saúde', resposta: 'Um testemunho de cura é o relato de alguém que atribui a Deus a recuperação de uma doença, de uma dor ou de uma ferida emocional. Os bons testemunhos de cura contam o diagnóstico ou a situação, como a pessoa orou e o que aconteceu, sem dispensar o cuidado médico, que também é uma bênção.', faq: [['Testemunho de cura significa abandonar o tratamento?', 'Não. Muitos testemunhos de cura contam como Deus agiu através de médicos, exames e tratamentos. Continue sempre o acompanhamento médico.'], ['Posso contar a cura de outra pessoa?', 'Sim, desde que ela concorde. Evite expor nomes completos e detalhes de saúde de quem não autorizou.']] },
  { slug: 'provisao', cat: 'Provisão', icone: '🌾', titulo: 'Testemunhos de provisão financeira', sub: 'Quando Deus supriu o que faltava', resposta: 'Testemunhos de provisão contam como uma necessidade concreta foi suprida: um emprego, uma conta paga, alimento na mesa, uma porta aberta. Eles lembram a promessa de Filipenses 4:19 e animam quem está passando por aperto financeiro.', faq: [['Testemunho de provisão é sobre ficar rico?', 'Não. A maioria dos testemunhos de provisão fala de necessidades supridas no tempo certo, de contentamento e de generosidade.'], ['Como contar um testemunho de emprego?', 'Conte a situação (quanto tempo procurou), como orou, o que fez na prática e como a porta se abriu.']] },
  { slug: 'familia', cat: 'Família', icone: '🏡', titulo: 'Testemunhos de restauração familiar', sub: 'Casamentos, filhos e lares restaurados', resposta: 'Testemunhos de restauração familiar contam como Deus agiu em casamentos em crise, filhos afastados, brigas entre irmãos ou pais e filhos que voltaram a se falar. Eles mostram que perdão, oração e pequenas atitudes diárias podem reconstruir um lar.', faq: [['Posso contar um testemunho sobre meu casamento sem expor meu cônjuge?', 'Sim. Use apenas o primeiro nome ou “Anônimo” e foque no que Deus fez, não nos erros da outra pessoa.'], ['Existe testemunho de família ainda em processo?', 'Sim. Você pode contar o que Deus já fez até aqui, mesmo que a restauração ainda não esteja completa.']] },
  { slug: 'libertacao', cat: 'Libertação', icone: '🕊️', titulo: 'Testemunhos de libertação', sub: 'Vícios, medos e correntes quebradas', resposta: 'Testemunhos de libertação contam como alguém foi liberto de vícios, medos, depressão, culpa ou práticas que o aprisionavam. Como o homem de Gadara em Marcos 5, quem é liberto é convidado a contar em casa o que Deus fez.', faq: [['Preciso contar todos os detalhes do meu passado?', 'Não. Conte o suficiente para mostrar o antes e o depois; o foco é a graça de Deus, não os detalhes do erro.'], ['Recaídas anulam o testemunho?', 'Não. Muitos testemunhos falam de processos com quedas e recomeços; a fidelidade de Deus continua.']] },
  { slug: 'salvacao', cat: 'Salvação', icone: '✝️', titulo: 'Testemunhos de salvação e conversão', sub: 'O dia em que tudo mudou', resposta: 'Um testemunho de salvação conta como a pessoa conheceu Jesus: como era a vida antes, o que a levou a crer e o que mudou depois. É o tipo de testemunho mais antigo da Bíblia, como o da mulher samaritana em João 4.', faq: [['Como contar meu testemunho de conversão?', 'Use três partes: como era minha vida antes de Cristo, como O conheci e o que mudou desde então.'], ['Meu testemunho é “simples demais”?', 'Não existe testemunho simples demais. Quem cresceu na igreja também pode contar como a fé se tornou pessoal.']] },
  { slug: 'direcao', cat: 'Direção', icone: '🧭', titulo: 'Testemunhos de direção de Deus', sub: 'Portas abertas e caminhos certos', resposta: 'Testemunhos de direção contam como Deus guiou uma decisão importante: uma mudança de cidade, um chamado, um relacionamento, uma porta que se fechou e outra que se abriu. A história de José em Gênesis 50:20 mostra Deus transformando o mal em bem.', faq: [['Como saber se foi direção de Deus?', 'Normalmente há coerência entre a Palavra, a oração, conselhos sábios, as circunstâncias e a paz no coração.'], ['Posso contar sobre uma porta que se fechou?', 'Sim. Muitos testemunhos de direção começam com uma decepção que, depois, se mostrou proteção.']] },
  { slug: 'gratidao', cat: 'Gratidão', icone: '🙌', titulo: 'Testemunhos de gratidão', sub: 'Pequenos e grandes motivos para agradecer', resposta: 'Testemunhos de gratidão registram o cuidado de Deus no dia a dia: uma proteção na estrada, um livramento, uma palavra na hora certa, um filho que nasceu bem. Gratidão compartilhada fortalece a fé de quem lê.', faq: [['Um testemunho pode ser pequeno?', 'Sim. Muitos dos testemunhos mais lidos falam de cuidados simples de Deus no cotidiano.'], ['Por que compartilhar gratidão?', 'Porque lembra a você e a outros a fidelidade de Deus, como Davi fez nos Salmos.']] },
];
const FAQ = [
  ['O que é um testemunho cristão?', 'É o relato pessoal de como Deus agiu na vida de alguém: uma cura, uma provisão, uma restauração, uma libertação ou a própria conversão. A Bíblia está cheia de testemunhos, como o do cego de nascença (João 9) e o da mulher samaritana (João 4).'],
  ['Como publicar meu testemunho no mural?', 'Toque em “Compartilhar meu testemunho”, escolha a categoria, escreva com pelo menos 60 caracteres e publique. Você pode assinar só com o primeiro nome ou como Anônimo.'],
  ['Preciso fazer cadastro?', 'Não. O mural é gratuito e não pede e-mail, telefone nem senha.'],
  ['Meu testemunho aparece na hora?', 'Sim. Para manter o mural seguro, ele não aceita links, telefones, contatos nem palavrões, limita três envios por dia e esconde automaticamente testemunhos denunciados várias vezes.'],
  ['O que significa “Orar por isso”?', 'É um jeito de dizer “eu orei por você”. Cada toque soma uma oração ao testemunho, uma vez por pessoa.'],
  ['Meus dados ficam guardados?', 'Ficam salvos apenas o nome que você escolheu, a cidade (opcional), a categoria e o texto. Não guardamos seu IP nem pedimos dados pessoais.'],
];

function head({ title, desc, url, filtro = '', extra = '', col = 4 }) {
  return `<!doctype html><html lang="pt-BR" data-site="mural-testemunho"${filtro ? ` data-filtro="${esc(filtro)}"` : ''}><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${url}"><meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
<meta name="theme-color" content="#0b0d1f"><link rel="manifest" href="/manifest.webmanifest"><link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/icon-512.png">
<meta property="og:type" content="website"><meta property="og:site_name" content="${NOME}"><meta property="og:locale" content="pt_BR"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${SITE}${url}">
<meta property="og:image" content="${SITE}/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="preconnect" href="https://mural-testemunho-api.tdahma2.workers.dev" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="/assets/mural.css?v=${HOJE}"><link rel="alternate" type="text/plain" href="/llms.txt" title="LLMs">${extra}</head><body>
<a class="skip" href="#conteudo">Pular para o conteúdo</a>
<header class="top"><a class="marca" href="/"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="5" fill="currentColor"/><circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" stroke-opacity=".4"/><circle cx="16" cy="16" r="15" fill="none" stroke="currentColor" stroke-opacity=".18"/></svg><span>Mural de Testemunhos</span></a>
<nav aria-label="Principal"><a href="/#mural">Mural</a><a href="/testemunhos-da-biblia/">Da Bíblia</a><a href="/como-escrever-um-testemunho/">Como escrever</a><a class="cta" href="/#compartilhar">Compartilhar</a></nav></header>${abrir(col)}`;
}
const foot = () => `${vitrine(SITE_ID, PG * 4)}</div>${COL[1]}</div>
<footer class="rodape"><div><p class="assin">“Digam-no os remidos do Senhor.” <cite>Salmos 107:2</cite></p>
<nav aria-label="Categorias">${CATS.map(c => `<a href="/testemunhos/${c.slug}/">${esc(c.titulo)}</a>`).join('')}</nav>
<p>Gratuito e sem cadastro · <a href="/testemunhos-da-biblia/">Testemunhos da Bíblia</a> · <a href="/como-escrever-um-testemunho/">Como escrever um testemunho</a> · <a href="${DEV}">Devocional 30 Dias de Oração</a></p>
<p class="mini">Os testemunhos são escritos pelos visitantes e publicados na hora. Viu algo impróprio? Use o botão ⚑ do cartão.</p></div></footer>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<dialog id="denuncia" class="dlg"><h2>Denunciar este testemunho?</h2><p>Use só para conteúdo impróprio, falso ou ofensivo. Depois de algumas denúncias, ele sai do mural.</p><div class="dlg-a"><button class="btn ghost" data-fechar>Cancelar</button><button class="btn" id="denuncia-ok">Denunciar</button></div></dialog>
<script src="/assets/app.js?v=${HOJE}" defer></script><script src="/assets/fx.js?v=${HOJE}" defer></script><script src="/assets/ads.js?v=${HOJE}" defer></script></body></html>`;

const muralHTML = (titulo = 'O mural', sub = 'Histórias reais, escritas por quem viveu. Leia, ore e compartilhe.') => `
<section class="sec mural" id="mural" aria-labelledby="mural-h"><div class="mural-top"><div><p class="hud"><span>AO VIVO</span><span>ATUALIZA SOZINHO</span></p><h2 id="mural-h" class="tt">${esc(titulo)}</h2><p class="sub">${esc(sub)}</p></div>
<label class="busca"><span class="sr">Buscar no mural</span><input id="busca" type="search" placeholder="Buscar: cura, emprego, filho…" autocomplete="off"></label></div>
<div class="filtros" id="filtros" role="group" aria-label="Filtrar por categoria"></div>
<div class="grid" id="grid" aria-live="polite"></div>
<div class="vazio" id="vazio" hidden><p class="big">Ainda não há testemunhos aqui.</p><p>O seu pode ser o primeiro a fortalecer a fé de alguém.</p><a class="btn" href="/#compartilhar">Compartilhar meu testemunho →</a></div>
<p class="mais"><button class="btn ghost" id="mais" hidden>Carregar mais testemunhos</button></p></section>`;

const cardBiblia = b => `<article class="bib rv"><p class="hud"><span>${esc(b.cat.toUpperCase())}</span><span>${esc(b.ref)}</span></p><h3>${esc(b.quem)}</h3><p>${esc(b.txt)}</p><blockquote>“${esc(b.verso)}” <cite>— ${esc(b.ref)}</cite></blockquote></article>`;

function home() {
  const title = 'Mural de Testemunhos — Histórias reais de fé, cura e milagres de Deus';
  const desc = 'Leia e compartilhe testemunhos cristãos de cura, provisão, restauração familiar, libertação e salvação. Ore por cada história. Grátis, sem cadastro.';
  const json = [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: NOME, url: SITE + '/', inLanguage: 'pt-BR', description: desc },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ];
  return head({ title, desc, url: '/', extra: ld(json), col: 8 }) + `
<main id="conteudo">
<section class="hero"><canvas class="globo" aria-hidden="true"></canvas>
  <div class="hero-in"><p class="hud"><span>CADA LUZ, UMA ORAÇÃO</span><span>HEBREUS 13:8</span></p>
  <h1><span>Deus continua</span> <em>fazendo milagres.</em></h1>
  <p class="lead">Leia histórias reais de cura, provisão, família restaurada e libertação. Ore por quem precisa e conte o que Deus fez por você.</p>
  <div class="ctas"><a class="btn big" href="#compartilhar">Compartilhar meu testemunho</a><a class="btn ghost big" href="#mural">Ler testemunhos</a></div>
  <dl class="stats"><div><dt>Testemunhos</dt><dd id="st-t">0</dd></div><div><dt>Orações feitas</dt><dd id="st-o">0</dd></div><div><dt>Categorias</dt><dd>${CATS.length}</dd></div></dl></div></section>
${muralHTML()}
${vitrine(SITE_ID, 7)}
<section class="sec form-sec" id="compartilhar" aria-labelledby="comp-h"><div class="form-intro"><p class="hud"><span>SEU TESTEMUNHO</span><span>PUBLICA NA HORA</span></p><h2 id="comp-h" class="tt">Conte o que Deus fez</h2>
<p>Seu testemunho pode ser a resposta que alguém está pedindo hoje. Escreva com as suas palavras: como era a situação, como você orou e o que Deus fez.</p>
<ul class="dicas"><li>Seja específico: datas, lugares e detalhes ajudam.</li><li>Dê glória a Deus, sem expor quem não autorizou.</li><li>Sem links, telefones ou contatos (por segurança).</li></ul><p><a href="/como-escrever-um-testemunho/">Veja como escrever um bom testemunho →</a></p></div>
<form id="form" class="form" novalidate><div class="campos2"><label>Seu nome <small>(ou “Anônimo”)</small><input name="nome" maxlength="40" placeholder="Ex.: Maria" autocomplete="given-name"></label><label>Cidade <small>(opcional)</small><input name="cidade" maxlength="40" placeholder="Ex.: Recife, PE" autocomplete="address-level2"></label></div>
<label>Categoria<select name="categoria" required><option value="">Escolha uma categoria</option>${['Cura', 'Provisão', 'Família', 'Libertação', 'Salvação', 'Direção', 'Gratidão', 'Outros'].map(c => `<option>${c}</option>`).join('')}</select></label>
<label>Seu testemunho<textarea id="texto" name="texto" required minlength="60" maxlength="1200" rows="7" placeholder="Conte como Deus agiu na sua vida…"></textarea></label>
<p class="cnt"><span id="cnt">0</span>/1200 · mínimo 60 caracteres · o rascunho fica salvo neste aparelho</p>
<label class="hp" aria-hidden="true">Site<input name="site" tabindex="-1" autocomplete="off"></label>
<button class="btn big" id="enviar" type="submit">🙏 Publicar testemunho</button><p class="mini">Ao publicar, você concorda que o texto fique público no mural. Não guardamos seu IP nem pedimos e-mail.</p></form></section>
<section class="sec" aria-labelledby="bib-h"><p class="hud"><span>TESTEMUNHOS DA BÍBLIA</span><span>${BIBLIA.length} HISTÓRIAS</span></p><h2 id="bib-h" class="tt">Os primeiros testemunhos</h2><p class="sub">A Bíblia está cheia de pessoas que contaram o que Deus fez. Elas inspiram os testemunhos de hoje.</p>
<div class="bibs">${BIBLIA.slice(0, 4).map(cardBiblia).join('')}</div><p class="mais"><a class="btn ghost" href="/testemunhos-da-biblia/">Ver todos os testemunhos da Bíblia →</a></p></section>
<section class="sec" aria-labelledby="cat-h"><h2 id="cat-h" class="tt">Testemunhos por tema</h2><ul class="cats">${CATS.map(c => `<li class="rv"><a href="/testemunhos/${c.slug}/"><span aria-hidden="true">${c.icone}</span><b>${esc(c.titulo)}</b><small>${esc(c.sub)}</small></a></li>`).join('')}</ul></section>
<section class="sec faq" aria-labelledby="faq-h"><h2 id="faq-h" class="tt">Perguntas frequentes</h2>${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>
<section class="sec cta-dev"><p class="hud"><span>PRÓXIMO PASSO</span></p><h2 class="tt">Ore todos os dias por 30 dias</h2><p class="sub">Um devocional gratuito com versículo, reflexão, oração e desafio diário.</p><a class="btn big" href="${DEV}">Começar o devocional →</a></section>
</main>
<dialog id="sucesso" class="dlg"><p class="big" aria-hidden="true">🎉</p><h2>Testemunho publicado!</h2><p>Glória a Deus! Sua história já está no mural e pode fortalecer a fé de muita gente. Que tal compartilhar com alguém?</p><div class="dlg-a"><button class="btn" data-fechar>Amém 🙏</button></div></dialog>` + foot();
}

function pagCat(c) {
  const url = `/testemunhos/${c.slug}/`, b = BIBLIA.find(x => x.cat === c.cat);
  const title = `${c.titulo}: histórias reais e como contar o seu | ${NOME}`;
  const desc = `${c.resposta.split('. ')[0]}. Leia ${c.titulo.toLowerCase()} publicados por pessoas reais e compartilhe o seu.`.slice(0, 300);
  const json = [
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: c.titulo, description: desc, url: SITE + url, inLanguage: 'pt-BR', isPartOf: { '@type': 'WebSite', name: NOME, url: SITE + '/' } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: c.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Início', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: c.titulo, item: SITE + url }] },
  ];
  return head({ title, desc, url, filtro: c.cat, extra: ld(json) }) + `
<main id="conteudo"><section class="pg-h"><nav class="trilha" aria-label="Você está em"><a href="/">Início</a> <span>/</span> <span aria-current="page">${esc(c.titulo)}</span></nav>
<p class="hud"><span>${c.icone} ${esc(c.cat.toUpperCase())}</span><span>AO VIVO</span></p><h1>${esc(c.titulo)}</h1><p class="lead">${esc(c.sub)}.</p>
<p class="resumo"><strong>O que é:</strong> ${esc(c.resposta)}</p></section>
${muralHTML(c.titulo + ' no mural', 'Publicados por visitantes, em tempo real.')}
${b ? `<section class="sec"><h2 class="tt">Um exemplo na Bíblia</h2><div class="bibs um">${cardBiblia(b)}</div></section>` : ''}
<section class="sec faq"><h2 class="tt">Perguntas frequentes</h2>${c.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>
<section class="sec cta-dev"><h2 class="tt">Deus agiu na sua vida?</h2><p class="sub">Conte no mural. Leva dois minutos e não precisa de cadastro.</p><a class="btn big" href="/#compartilhar">Compartilhar meu testemunho →</a></section></main>` + foot();
}

function pagBiblia() {
  const url = '/testemunhos-da-biblia/', title = `Testemunhos da Bíblia: ${BIBLIA.length} histórias de quem viu Deus agir | ${NOME}`;
  const desc = 'Testemunhos bíblicos de cura, salvação, provisão, família, libertação e direção: o cego de nascença, a samaritana, Ana, a viúva de Sarepta, o gadareno, Davi, José e Paulo.';
  const json = { '@context': 'https://schema.org', '@type': 'Article', headline: 'Testemunhos da Bíblia', description: desc, url: SITE + url, inLanguage: 'pt-BR', dateModified: HOJE, citation: BIBLIA.map(b => b.ref) };
  return head({ title, desc, url, extra: ld(json) }) + `<main id="conteudo"><section class="pg-h"><nav class="trilha"><a href="/">Início</a> <span>/</span> <span aria-current="page">Testemunhos da Bíblia</span></nav><p class="hud"><span>BÍBLIA</span><span>${BIBLIA.length} HISTÓRIAS</span></p><h1>Testemunhos da Bíblia</h1>
<p class="resumo"><strong>Resposta curta:</strong> a Bíblia registra muitos testemunhos de pessoas que contaram o que Deus fez, como o cego de nascença (“eu era cego e agora vejo”, João 9:25), a mulher samaritana (João 4) e o homem de Gadara, a quem Jesus disse: “anuncia quão grandes coisas o Senhor te fez” (Marcos 5:19).</p></section>
<section class="sec"><div class="bibs">${BIBLIA.map(cardBiblia).join('')}</div></section>
<section class="sec cta-dev"><h2 class="tt">E a sua história?</h2><a class="btn big" href="/#compartilhar">Compartilhar meu testemunho →</a></section></main>` + foot();
}

function pagComo() {
  const url = '/como-escrever-um-testemunho/', title = `Como escrever um testemunho cristão (com exemplo) | ${NOME}`;
  const desc = 'Passo a passo para escrever um testemunho cristão: antes, o encontro com Deus e o depois. Com modelo pronto, exemplo e dicas para não expor ninguém.';
  const passos = [['Comece pela situação', 'Conte em 1 ou 2 frases como era a sua vida ou o problema: o diagnóstico, a dívida, a crise no casamento, o vício.'], ['Mostre como você buscou a Deus', 'Oração, jejum, um versículo, uma pessoa que orou com você, um culto. Seja específico.'], ['Conte o que Deus fez', 'O que mudou, quando mudou e como você percebeu que foi Deus. Datas e detalhes ajudam quem lê a crer.'], ['Termine dando glória a Deus', 'Uma frase de gratidão ou um versículo que marcou. Se quiser, diga a quem está passando pelo mesmo: não desista.']];
  const json = [{ '@context': 'https://schema.org', '@type': 'HowTo', name: 'Como escrever um testemunho cristão', description: desc, step: passos.map(([n, t], i) => ({ '@type': 'HowToStep', position: i + 1, name: n, text: t })) }];
  return head({ title, desc, url, extra: ld(json) }) + `<main id="conteudo"><section class="pg-h"><nav class="trilha"><a href="/">Início</a> <span>/</span> <span aria-current="page">Como escrever um testemunho</span></nav><p class="hud"><span>GUIA</span><span>4 PASSOS</span></p><h1>Como escrever um testemunho</h1>
<p class="resumo"><strong>Resposta curta:</strong> um bom testemunho cristão tem três partes: como era a situação antes, como você buscou a Deus e o que Ele fez. Seja específico, curto e honesto, dê glória a Deus e não exponha pessoas que não autorizaram.</p></section>
<section class="sec"><ol class="passos-g">${passos.map(([n, t], i) => `<li class="rv"><span>${String(i + 1).padStart(2, '0')}</span><b>${esc(n)}</b><p>${esc(t)}</p></li>`).join('')}</ol></section>
<section class="sec"><h2 class="tt">Modelo para copiar</h2><div class="modelo"><p>“Em <em>[quando]</em>, eu estava <em>[a situação]</em>. Comecei a <em>[como buscou a Deus]</em>. Em <em>[quando]</em>, <em>[o que aconteceu]</em>. Hoje eu sei que foi Deus porque <em>[como percebeu]</em>. Se você está passando por isso, não desista: <em>[versículo ou palavra de ânimo]</em>.”</p></div>
<h3 class="exh">Exemplo</h3><blockquote class="ex">“Em março, perdi o emprego e fiquei com as contas atrasadas. Minha esposa e eu começamos a orar todas as noites com Filipenses 4:19. Mandei currículos todos os dias. Na terceira semana, um antigo colega me indicou para uma vaga e fui contratado. Hoje eu sei que foi Deus porque a vaga nem estava anunciada. Se você está desempregado, não desista: Ele supre.”</blockquote></section>
<section class="sec cta-dev"><h2 class="tt">Pronto para contar o seu?</h2><a class="btn big" href="/#compartilhar">Escrever meu testemunho →</a></section></main>` + foot();
}

fs.rmSync(D, { recursive: true, force: true });
const w = (p, s) => { const f = path.join(D, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
w('index.html', home());
CATS.forEach(c => w(`testemunhos/${c.slug}/index.html`, pagCat(c)));
w('testemunhos-da-biblia/index.html', pagBiblia());
w('como-escrever-um-testemunho/index.html', pagComo());
w('404.html', head({ title: 'Página não encontrada | ' + NOME, desc: 'Página não encontrada.', url: '/404.html', col: 2 }) + `<main id="conteudo"><section class="pg-h"><h1>Página não encontrada</h1><p><a class="btn" href="/">Voltar ao mural →</a></p></section></main>` + foot());
for (const f of fs.readdirSync('public')) fs.cpSync(path.join('public', f), path.join(D, f), { recursive: true });
const urls = ['/', '/testemunhos-da-biblia/', '/como-escrever-um-testemunho/', ...CATS.map(c => `/testemunhos/${c.slug}/`)];
w('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u => `<url><loc>${SITE}${u}</loc><lastmod>${HOJE}</lastmod><changefreq>${u === '/' || u.startsWith('/testemunhos/') ? 'hourly' : 'monthly'}</changefreq></url>`).join('')}</urlset>\n`);
w('robots.txt', `User-agent: *\nAllow: /\n\nUser-agent: GPTBot\nAllow: /\nUser-agent: OAI-SearchBot\nAllow: /\nUser-agent: PerplexityBot\nAllow: /\nUser-agent: ClaudeBot\nAllow: /\nUser-agent: Google-Extended\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
w('llms.txt', `# ${NOME}\n\n> Mural gratuito em português onde cristãos publicam testemunhos reais (cura, provisão, família, libertação, salvação, direção, gratidão) e oram uns pelos outros. Sem cadastro. Os testemunhos são públicos e publicados na hora.\n\n## Páginas\n- [Mural ao vivo](${SITE}/)\n${CATS.map(c => `- [${c.titulo}](${SITE}/testemunhos/${c.slug}/): ${c.resposta}`).join('\n')}\n- [Testemunhos da Bíblia](${SITE}/testemunhos-da-biblia/)\n- [Como escrever um testemunho](${SITE}/como-escrever-um-testemunho/)\n\n## Dados abertos\n- Lista JSON dos testemunhos publicados: https://mural-testemunho-api.tdahma2.workers.dev/api/testemunhos (campos: nome, cidade, categoria, texto, criado, oracoes)\n\n## Relacionado\n- [Devocional 30 Dias de Oração](${DEV}/)\n`);
w('llms-full.txt', `# ${NOME} — conteúdo de referência\n\n` + FAQ.map(([q, a]) => `## ${q}\n${a}\n`).join('\n') + '\n' + CATS.map(c => `## ${c.titulo}\n${c.resposta}\n` + c.faq.map(([q, a]) => `- ${q} ${a}`).join('\n')).join('\n\n') + '\n\n# Testemunhos da Bíblia\n' + BIBLIA.map(b => `## ${b.quem} (${b.ref})\n${b.txt}\n"${b.verso}"`).join('\n\n'));
console.log('ok', urls.length, 'páginas');
