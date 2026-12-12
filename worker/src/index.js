// API do Mural de Testemunhos — testemunhos salvos no D1, orações e denúncias contadas uma vez por pessoa.
// Nenhum IP é guardado: só um resumo (hash) com sal secreto, para limitar envios e votos repetidos.
const CATS = ['Cura', 'Provisão', 'Família', 'Libertação', 'Salvação', 'Direção', 'Gratidão', 'Outros'];
const ORIGIN_OK = /^https:\/\/mural-testemunho(-[a-z0-9-]+)?\.nexaclouds\.online$/;
const BLOQ = /(https?:\/\/|www\.|\.com\b|\.net\b|\.br\b|@[a-z0-9]|pix\b|whats?app|telegram|\b\d{2}\s?9?\d{4}[-\s]?\d{4}\b|porra|caralho|puta|merda|buceta|cacete|viado|arrombad|fdp\b|pqp\b)/i;
const LIM_DIA = 3, OCULTAR = 3;

const json = (d, s = 200, h = {}) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', ...h } });
const limpa = (s, n) => String(s ?? '').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
async function hash(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join(''); }
const pub = r => ({ id: r.id, nome: r.nome, cidade: r.cidade, categoria: r.categoria, texto: r.texto, criado: r.criado, oracoes: r.oracoes });

export default {
  async fetch(req, env) {
    const u = new URL(req.url), origin = req.headers.get('origin') || '';
    const cors = ORIGIN_OK.test(origin) ? { 'access-control-allow-origin': origin, vary: 'origin' } : {};
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors, 'access-control-allow-methods': 'GET,POST', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' } });
    const r = await rota(req, env, u, origin).catch(e => json({ erro: 'Falha temporária. Tente de novo.' , d: String(e).slice(0, 80) }, 500));
    for (const [k, v] of Object.entries(cors)) r.headers.set(k, v);
    return r;
  }
};

async function rota(req, env, u, origin) {
  const p = u.pathname.replace(/\/+$/, '');
  const ip = req.headers.get('cf-connecting-ip') || '0';
  const salt = env.SALT || 'mural';
  if (req.method === 'GET' && p === '/api/testemunhos') {
    const cat = u.searchParams.get('cat'), antes = parseInt(u.searchParams.get('antes') || '0', 10);
    let q = "SELECT * FROM testemunhos WHERE status='publicado'", b = [];
    if (cat && CATS.includes(cat)) { q += ' AND categoria=?'; b.push(cat); }
    if (antes > 0) { q += ' AND id<?'; b.push(antes); }
    const rs = await env.DB.prepare(q + ' ORDER BY id DESC LIMIT 24').bind(...b).all();
    return json({ itens: rs.results.map(pub) }, 200, { 'cache-control': 'no-store' });
  }
  if (req.method === 'GET' && p === '/api/stats') {
    const s = await env.DB.prepare("SELECT COUNT(*) AS t, COALESCE(SUM(oracoes),0) AS o, COUNT(DISTINCT categoria) AS c FROM testemunhos WHERE status='publicado'").first();
    return json({ testemunhos: s.t, oracoes: s.o, categorias: s.c });
  }
  if (req.method !== 'POST') return json({ erro: 'Não encontrado' }, 404);
  if (!ORIGIN_OK.test(origin)) return json({ erro: 'Origem não permitida' }, 403);
  let body = {}; try { body = await req.json(); } catch { return json({ erro: 'Envie JSON' }, 400); }

  if (p === '/api/testemunhos') {
    if (body.site) return json({ ok: true, item: null }); // armadilha para robôs
    if (!(Number(body.t) >= 8000)) return json({ erro: 'Leve um tempinho para escrever seu testemunho 🙂' }, 400);
    const nome = limpa(body.nome, 40) || 'Anônimo', cidade = limpa(body.cidade, 40), texto = limpa(body.texto, 1200), categoria = CATS.includes(body.categoria) ? body.categoria : null;
    if (!categoria) return json({ erro: 'Escolha uma categoria.' }, 400);
    if (texto.length < 60) return json({ erro: 'Conte um pouco mais (pelo menos 60 caracteres).' }, 400);
    if (BLOQ.test(texto) || BLOQ.test(nome) || BLOQ.test(cidade)) return json({ erro: 'Por segurança, o mural não aceita links, telefones, contatos nem palavrões.' }, 400);
    const dia = new Date().toISOString().slice(0, 10), h = await hash(ip + salt + dia);
    const e = await env.DB.prepare('SELECT n FROM envios WHERE ip=? AND dia=?').bind(h, dia).first();
    if (e && e.n >= LIM_DIA) return json({ erro: 'Você já compartilhou 3 testemunhos hoje. Volte amanhã!' }, 429);
    const dup = await env.DB.prepare('SELECT id FROM testemunhos WHERE texto=?').bind(texto).first();
    if (dup) return json({ erro: 'Este testemunho já está no mural.' }, 409);
    await env.DB.prepare('INSERT INTO envios(ip,dia,n) VALUES(?,?,1) ON CONFLICT(ip,dia) DO UPDATE SET n=n+1').bind(h, dia).run();
    const row = await env.DB.prepare('INSERT INTO testemunhos(nome,cidade,categoria,texto,ip) VALUES(?,?,?,?,?) RETURNING *').bind(nome, cidade, categoria, texto, h).first();
    return json({ ok: true, item: pub(row) }, 201);
  }
  const m = p.match(/^\/api\/testemunhos\/(\d+)\/(orar|denunciar)$/);
  if (m) {
    const id = +m[1], tipo = m[2], h = await hash(ip + salt);
    const ins = await env.DB.prepare('INSERT OR IGNORE INTO acoes(tipo,tid,ip) VALUES(?,?,?)').bind(tipo, id, h).run();
    if (ins.meta.changes) {
      if (tipo === 'orar') await env.DB.prepare('UPDATE testemunhos SET oracoes=oracoes+1 WHERE id=?').bind(id).run();
      else await env.DB.prepare(`UPDATE testemunhos SET denuncias=denuncias+1, status=CASE WHEN denuncias+1>=${OCULTAR} THEN 'oculto' ELSE status END WHERE id=?`).bind(id).run();
    }
    const t = await env.DB.prepare('SELECT oracoes FROM testemunhos WHERE id=?').bind(id).first();
    return json({ ok: true, novo: !!ins.meta.changes, oracoes: t ? t.oracoes : 0 });
  }
  if (p === '/api/admin/ocultar' && env.ADMIN && req.headers.get('authorization') === 'Bearer ' + env.ADMIN) {
    await env.DB.prepare("UPDATE testemunhos SET status=? WHERE id=?").bind(body.status === 'publicado' ? 'publicado' : 'oculto', +body.id).run();
    return json({ ok: true });
  }
  return json({ erro: 'Não encontrado' }, 404);
}
