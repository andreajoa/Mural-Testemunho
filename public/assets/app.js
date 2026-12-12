// Mural de Testemunhos — lógica (API real no D1; nenhum dado inventado)
const API = 'https://mural-testemunho-api.tdahma2.workers.dev';
const CATS = { 'Cura': '🩺', 'Provisão': '🌾', 'Família': '🏡', 'Libertação': '🕊️', 'Salvação': '✝️', 'Direção': '🧭', 'Gratidão': '🙌', 'Outros': '⭐' };
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const orados = new Set(store.get('mural:orados', []));
let filtro = document.documentElement.dataset.filtro || 'Todos', busca = '', itens = [], fim = false, carregando = false;
const abertoEm = Date.now();

function quando(iso) {
  const d = (Date.now() - new Date(iso)) / 1000;
  if (d < 60) return 'agora mesmo'; if (d < 3600) return `há ${Math.floor(d / 60)} min`; if (d < 86400) return `há ${Math.floor(d / 3600)} h`;
  if (d < 86400 * 30) { const n = Math.floor(d / 86400); return n === 1 ? 'ontem' : `há ${n} dias`; }
  return new Date(iso).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' });
}
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 3400); }

function cardHTML(t) {
  const ja = orados.has(t.id);
  return `<article class="card" id="t${t.id}" data-id="${t.id}">
    <header><span class="chip">${CATS[t.categoria] || '⭐'} ${esc(t.categoria)}</span><time datetime="${esc(t.criado)}">${quando(t.criado)}</time></header>
    <p class="txt">${esc(t.texto)}</p>
    <footer>
      <div class="who"><span class="av" aria-hidden="true">${esc((t.nome || 'A').trim()[0].toUpperCase())}</span><span><b>${esc(t.nome)}</b>${t.cidade ? `<small>${esc(t.cidade)}</small>` : ''}</span></div>
      <div class="acts">
        <button type="button" class="pray${ja ? ' on' : ''}" data-act="orar" aria-pressed="${ja}" aria-label="${ja ? 'Você orou por este testemunho' : 'Orar por este testemunho'}"><span aria-hidden="true">🙏</span> <span class="n">${t.oracoes}</span></button>
        <button type="button" class="ghost" data-act="share" aria-label="Compartilhar testemunho">↗</button>
        <button type="button" class="ghost" data-act="report" aria-label="Denunciar conteúdo impróprio" title="Denunciar">⚑</button>
      </div>
    </footer></article>`;
}

function render() {
  const g = $('#grid'), q = busca.toLowerCase();
  const lista = itens.filter(t => (filtro === 'Todos' || t.categoria === filtro) && (!q || (t.texto + ' ' + t.nome + ' ' + t.cidade).toLowerCase().includes(q)));
  $('#vazio').hidden = lista.length > 0 || carregando;
  g.innerHTML = lista.map(cardHTML).join('');
  window.dispatchEvent(new CustomEvent('mural:render'));
}

async function carregar(reset = false) {
  if (carregando || (fim && !reset)) return; carregando = true; $('#mais').disabled = true;
  if (reset) { itens = []; fim = false; }
  try {
    const p = new URLSearchParams(); if (filtro !== 'Todos') p.set('cat', filtro); if (itens.length) p.set('antes', itens[itens.length - 1].id);
    const j = await (await fetch(`${API}/api/testemunhos?${p}`)).json();
    itens = itens.concat(j.itens || []); fim = (j.itens || []).length < 24;
  } catch { toast('Não foi possível carregar agora. Tente de novo em instantes.'); }
  carregando = false; $('#mais').disabled = false; $('#mais').hidden = fim; render();
  const alvo = location.hash.match(/^#t(\d+)$/); if (alvo) { const el = document.getElementById('t' + alvo[1]); if (el) { el.classList.add('focus'); el.scrollIntoView({ block: 'center' }); } }
}

async function stats() {
  if (!$('#st-t')) return;
  try { const s = await (await fetch(API + '/api/stats')).json(); contar($('#st-t'), s.testemunhos); contar($('#st-o'), s.oracoes); } catch {}
}
function contar(el, alvo) {
  const ini = performance.now(), de = parseInt((el.textContent || '0').replace(/\D/g, ''), 10) || 0, dur = 1400;
  const passo = now => { const k = Math.min(1, (now - ini) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(de + (alvo - de) * e).toLocaleString('pt-BR'); if (k < 1) requestAnimationFrame(passo); };
  requestAnimationFrame(passo);
}

async function acao(id, act, btn) {
  const t = itens.find(x => x.id === id); if (!t) return;
  if (act === 'share') {
    const url = `${location.origin}/#t${id}`, text = `"${t.texto.slice(0, 140)}${t.texto.length > 140 ? '…' : ''}" — Mural de Testemunhos`;
    if (navigator.share) { try { await navigator.share({ title: 'Mural de Testemunhos', text, url }); } catch {} }
    else { try { await navigator.clipboard.writeText(`${text}\n${url}`); toast('Link copiado. Compartilhe onde quiser!'); } catch {} }
    return;
  }
  if (act === 'orar') {
    if (orados.has(id)) return toast('Você já orou por este testemunho. Deus abençoe!');
    orados.add(id); store.set('mural:orados', [...orados]); t.oracoes++;
    btn.classList.add('on', 'burst'); btn.querySelector('.n').textContent = t.oracoes; btn.setAttribute('aria-pressed', 'true');
    window.dispatchEvent(new CustomEvent('mural:orar', { detail: btn }));
    try { const r = await (await fetch(`${API}/api/testemunhos/${id}/orar`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })).json(); if (r.oracoes != null) { t.oracoes = r.oracoes; btn.querySelector('.n').textContent = r.oracoes; } } catch {}
    toast('🙏 Obrigado por orar. Sua oração foi somada!'); stats(); return;
  }
  if (act === 'report') { const d = $('#denuncia'); d.dataset.id = id; d.showModal(); }
}

function setupForm() {
  const f = $('#form'), ta = $('#texto'), cnt = $('#cnt');
  if (!f) return;
  const draft = store.get('mural:rascunho', null);
  if (draft) for (const k of ['nome', 'cidade', 'categoria', 'texto']) if (draft[k]) f.elements[k].value = draft[k];
  const upd = () => { cnt.textContent = ta.value.length; cnt.parentElement.classList.toggle('ok', ta.value.trim().length >= 60); store.set('mural:rascunho', { nome: f.elements.nome.value, cidade: f.elements.cidade.value, categoria: f.elements.categoria.value, texto: ta.value }); };
  f.addEventListener('input', upd); upd();
  f.addEventListener('submit', async e => {
    e.preventDefault(); const b = $('#enviar'); b.disabled = true; b.classList.add('busy');
    const body = { nome: f.elements.nome.value, cidade: f.elements.cidade.value, categoria: f.elements.categoria.value, texto: ta.value, site: f.elements.site.value, t: Date.now() - abertoEm };
    try {
      const r = await fetch(API + '/api/testemunhos', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); const j = await r.json();
      if (!r.ok) toast(j.erro || 'Não foi possível publicar agora.');
      else { f.reset(); store.set('mural:rascunho', null); upd(); if (j.item) itens.unshift(j.item); filtro = 'Todos'; marcarFiltro(); render(); stats(); const sm = $('#sucesso'); sm && sm.showModal(); window.dispatchEvent(new CustomEvent('mural:celebrar')); }
    } catch { toast('Sem conexão. Seu texto ficou salvo aqui; tente de novo.'); }
    b.disabled = false; b.classList.remove('busy');
  });
}
function marcarFiltro() { $$('#filtros button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cat === filtro))); }

function init() {
  $('#filtros').innerHTML = ['Todos', ...Object.keys(CATS)].map(c => `<button type="button" data-cat="${c}" aria-pressed="${c === filtro}">${c === 'Todos' ? '✦' : CATS[c]} ${c}</button>`).join('');
  $('#filtros').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; filtro = b.dataset.cat; marcarFiltro(); carregar(true); });
  let h; $('#busca').addEventListener('input', e => { clearTimeout(h); h = setTimeout(() => { busca = e.target.value.trim(); render(); }, 150); });
  $('#grid').addEventListener('click', e => { const b = e.target.closest('button[data-act]'); if (!b) return; acao(+b.closest('.card').dataset.id, b.dataset.act, b); });
  $('#mais').addEventListener('click', () => carregar());
  $$('[data-fechar]').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));
  $('#denuncia-ok').addEventListener('click', async () => {
    const d = $('#denuncia'), id = d.dataset.id; d.close();
    try { await fetch(`${API}/api/testemunhos/${id}/denunciar`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }); } catch {}
    toast('Obrigado. Após algumas denúncias o testemunho sai do mural.');
  });
  setupForm(); carregar(); stats();
}
document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
