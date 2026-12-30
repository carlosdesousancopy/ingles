// Base de dados dos apps: guarda os registros num repositório PARTICULAR do GitHub e junta os aparelhos.
// O mesmo arquivo serve ao inglês e ao Físico. O formato está no README do repositório base-apps.
//
// Regras que não podem mudar:
// - Só junta, nunca troca o que está lá pelo que está aqui. Aparelho vazio não apaga nada.
// - O aparelho sempre fica com a sua cópia; sem internet tudo funciona e o envio espera.
// - A chave fica só no aparelho (localStorage "base-gh-token"). Nunca neste código.
'use strict';
const BASE_TOKEN = 'base-gh-token';

// JSON com as chaves em ordem, para o mesmo valor dar sempre o mesmo texto
function baseTexto(v) {
  if (Array.isArray(v)) return '[' + v.map((x) => baseTexto(x === undefined ? null : x)).join(',') + ']';
  if (v && typeof v === 'object') return '{' + Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => JSON.stringify(k) + ':' + baseTexto(v[k])).join(',') + '}';
  return JSON.stringify(v === undefined ? null : v);
}
function baseMarca(s) { // marca curta do texto (cyrb53), para saber se mudou
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return s.length + '-' + (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
function baseB64(bytes) {
  let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
class BaseErro extends Error { constructor(tipo, msg) { super(msg || tipo); this.tipo = tipo; } }

// cfg: {app, repo, pasta, local, arquivo(chave,ent) -> nome do arquivo na pasta, vence?(chave,a,b) -> a | b | undefined,
//       capturar(poe,b) lê o app e chama poe(...), aplicar(b,mudou) leva os registros para o app,
//       pastas? subpastas onde ficam os arquivos de registros, lapide?(v) o que guardar de um apagado, primeira?(b,remoto), anexos?}
function criarBase(cfg) {
  const API = 'https://api.github.com/repos/' + cfg.repo;
  const aparelho = () => {
    const u = navigator.userAgent || '', toque = navigator.maxTouchPoints > 1;
    const n = /iPhone/.test(u) ? 'iphone' : /iPad/.test(u) || (/Macintosh/.test(u) && toque) ? 'ipad' : /Macintosh/.test(u) ? 'mac' : /Android/.test(u) ? 'android' : /Windows/.test(u) ? 'windows' : 'outro';
    return n + '-' + Math.random().toString(36).slice(2, 8).padEnd(6, '0');
  };
  const lerLocal = () => { try { const p = JSON.parse(localStorage.getItem(cfg.local) || 'null'); return p && p.reg && p.dev ? p : null; } catch { return null; } };
  const guardado = lerLocal();
  const b = guardado || { v: 1, dev: aparelho(), reg: {}, arq: {}, ligado: false, ok: null, erro: null };
  let novo = !guardado; // primeira vez neste aparelho: o que já existe não tem hora conhecida
  const ouvintes = [];
  const avisa = () => ouvintes.forEach((f) => { try { f(estado()); } catch {} });
  const guardar = (inteiro) => {
    // outra aba do mesmo aparelho pode ter guardado algo depois: junta antes de escrever
    const la = inteiro ? null : lerLocal(); if (la && la.dev === b.dev) juntar(la.reg);
    localStorage.setItem(cfg.local, JSON.stringify(b));
  };
  const chave = () => { try { return (localStorage.getItem(BASE_TOKEN) || '').trim(); } catch { return ''; } };

  // ---------- juntar ----------
  const entTexto = (e) => baseTexto(e.x ? { t: e.t, d: e.d, x: 1, v: e.v } : { t: e.t, d: e.d, v: e.v });
  function vence(k, a, z) {
    const r = cfg.vence && cfg.vence(k, a, z); if (r) return r;
    if (a.t !== z.t) return a.t > z.t ? a : z;
    const x = entTexto(a), y = entTexto(z);
    if (x.length !== y.length) return x.length > y.length ? a : z;
    return x >= y ? a : z;
  }
  // devolve quantos registros mudaram aqui
  function juntar(reg) {
    let n = 0;
    for (const k of Object.keys(reg)) {
      const e = reg[k]; if (!e || !Number.isFinite(e.t)) continue;
      const m = b.reg[k];
      if (!m) { b.reg[k] = e; n++; } else if (entTexto(m) !== entTexto(e) && vence(k, m, e) === e) { b.reg[k] = e; n++; }
    }
    return n;
  }

  // ---------- do app para os registros ----------
  // poe(chave, valor, {t: hora do registro, antigo: hora aproximada do que já existia}) grava se mudou; tira(chave) marca como apagado
  function capturar() {
    let n = 0;
    const hora = (m, o) => (novo ? (o && (o.antigo || o.t)) || 1 : Math.max((o && o.t) || Date.now(), m ? m.t + 1 : 1));
    const poe = (k, v, o) => {
      const m = b.reg[k]; if (m && !m.x && !(o && o.forca) && baseTexto(m.v) === baseTexto(v)) return;
      b.reg[k] = { t: hora(m, o), d: b.dev, v: JSON.parse(baseTexto(v)) }; n++;
    };
    const tira = (k) => { const m = b.reg[k]; if (!m || m.x) return; b.reg[k] = { t: Math.max(Date.now(), m.t + 1), d: b.dev, x: 1, v: cfg.lapide ? cfg.lapide(m.v) : undefined }; n++; };
    cfg.capturar(poe, tira, b);
    novo = false;
    return n;
  }
  // o app chama depois de cada mudança; um erro aqui nunca atrapalha o app
  function mudou() {
    try { if (capturar()) { guardar(); if (chave()) agendar(); avisa(); } else if (!lerLocal()) guardar(); } catch (e) { console.error('base', e); }
  }

  // ---------- arquivos ----------
  function fatias() {
    const f = {};
    for (const k of Object.keys(b.reg)) { const p = cfg.pasta + '/' + cfg.arquivo(k, b.reg[k]); (f[p] ||= {})[k] = b.reg[k]; }
    return f;
  }
  const escrever = (reg) => `{"app":${JSON.stringify(cfg.app)},"schema":1,"registros":{\n${Object.keys(reg).sort().map((k) => JSON.stringify(k) + ':' + entTexto(reg[k])).join(',\n')}\n}}\n`;
  function abrir(txt) {
    let o; try { o = JSON.parse(txt); } catch { throw new BaseErro('corrompido'); }
    if (!o || o.app !== cfg.app || !o.registros || typeof o.registros !== 'object') throw new BaseErro('corrompido');
    if (o.schema !== 1) throw new BaseErro('versao');
    return o.registros;
  }

  // ---------- GitHub ----------
  async function pedir(metodo, caminho, corpo, cru, tok) {
    const c = new AbortController(), fim = setTimeout(() => c.abort(), corpo ? 90000 : 25000);
    let r;
    try {
      // o "_" evita resposta guardada; a opção cache do fetch já fez o Safari recusar pedidos a outro endereço
      r = await fetch(API + caminho + (metodo === 'GET' ? '?_=' + Date.now().toString(36) : ''), { method: metodo, signal: c.signal, body: corpo ? JSON.stringify(corpo) : undefined,
        headers: { Authorization: 'Bearer ' + (tok || chave()), Accept: cru ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' } });
      if (r.ok) return cru ? (cru === 'blob' ? await r.blob() : await r.text()) : await r.json();
    } catch { throw new BaseErro('rede'); } finally { clearTimeout(fim); }
    const s = r.status, resto = r.headers.get('x-ratelimit-remaining');
    if (s === 401) throw new BaseErro('chave');
    if (s === 429 || (s === 403 && (resto === '0' || r.headers.get('retry-after')))) throw new BaseErro('limite');
    if (s === 403) throw new BaseErro('permissao');
    if (s === 404) throw new BaseErro('nada');
    if (s === 409 || s === 422) throw new BaseErro('conflito');
    throw new BaseErro('github', 'HTTP ' + s);
  }
  // antes de tudo: a chave enxerga o repositório, e ele continua particular
  async function conferir() {
    let r; try { r = await pedir('GET', ''); } catch (e) { throw e.tipo === 'nada' ? new BaseErro('acesso') : e; }
    if (r.private !== true) throw new BaseErro('publico');
  }
  const listar = async (pasta) => { try { const l = await pedir('GET', '/contents/' + pasta); return Array.isArray(l) ? l.filter((x) => x.type === 'file') : []; } catch (e) { if (e.tipo === 'nada') return []; throw e; } };
  const gravar = (caminho, conteudo, sha) => pedir('PUT', '/contents/' + caminho, { message: `${cfg.app}: ${b.dev}`, content: conteudo, ...(sha ? { sha } : {}) });

  async function rodada() {
    const pastas = cfg.pastas ? cfg.pastas.map((p) => cfg.pasta + '/' + p) : [cfg.pasta];
    const la = {}; for (const p of pastas) for (const x of await listar(p)) if (x.name.endsWith('.json')) la[x.path] = x.sha;
    // 1. trazer o que mudou lá
    const veio = {}, textos = {};
    for (const p of Object.keys(la)) {
      if (b.arq[p] && b.arq[p].sha === la[p] && b.ligado) continue;
      textos[p] = await pedir('GET', '/git/blobs/' + la[p], null, 'texto'); Object.assign(veio, abrir(textos[p]));
    }
    capturar(); // o que ele fez enquanto a rede respondia
    if (!b.ligado && cfg.primeira) { cfg.primeira(b, veio); guardar(true); }
    const chegou = juntar(veio);
    for (const p of Object.keys(textos)) b.arq[p] = { sha: la[p], m: baseMarca(textos[p]) };
    b.ligado = true; guardar();
    if (chegou) { cfg.aplicar(b, true); guardar(); }
    // 2. levar o que falta lá
    const f = fatias();
    for (const p of Object.keys(f)) {
      const txt = escrever(f[p]), m = baseMarca(txt), a = la[p] && b.arq[p];
      if (a && a.m === m) continue;
      const r = await gravar(p, baseB64(new TextEncoder().encode(txt)), la[p]);
      b.arq[p] = { sha: r.content.sha, m }; guardar();
    }
    return chegou;
  }

  let indo = null, relogio = null, primeiraEspera = 0;
  // manda e traz; devolve {ok} ou {ok:false, erro}
  function sincronizar() {
    if (!chave()) return Promise.resolve({ ok: false, erro: 'sem-chave' });
    if (indo) return indo;
    clearTimeout(relogio); relogio = null; primeiraEspera = 0;
    indo = (async () => {
      try {
        await conferir();
        let chegou = 0;
        for (let i = 0; ; i++) {
          try { chegou += await rodada(); break; } catch (e) {
            if (e.tipo !== 'conflito' || i >= 5) throw e;
            await new Promise((ok) => setTimeout(ok, 400 * 2 ** i * (0.6 + Math.random() * 0.8))); // outro aparelho gravou antes: lê de novo
          }
        }
        b.ok = Date.now(); b.erro = null; guardar();
        if (cfg.anexos) await cfg.anexos({ listar, gravar, pedir, b });
        return { ok: true, chegou };
      } catch (e) { b.erro = e.tipo || 'github'; try { guardar(); } catch {} if (!e.tipo) console.error('base', e); return { ok: false, erro: b.erro }; }
      finally {
        indo = null; avisa();
        if (!b.erro) { if (pendente()) agendar(); } else if (['rede', 'github', 'limite', 'conflito'].includes(b.erro)) { clearTimeout(relogio); relogio = setTimeout(sincronizar, 120000); } // passageiro: tenta de novo
      }
    })();
    avisa();
    return indo;
  }
  // junta várias mudanças num envio só: 15 s depois da última, no máximo 2 min depois da primeira
  function agendar() {
    const agora = Date.now(); primeiraEspera ||= agora;
    clearTimeout(relogio); relogio = setTimeout(sincronizar, Math.max(0, Math.min(15000, primeiraEspera + 120000 - agora)));
  }
  function pendente() { const f = fatias(); return Object.keys(f).some((p) => !b.arq[p] || b.arq[p].m !== baseMarca(escrever(f[p]))); }
  function estado() { return { ligada: !!chave(), indo: !!indo, ok: b.ok, erro: b.erro, pendente: pendente(), registros: Object.values(b.reg).filter((e) => !e.x).length, aparelho: b.dev }; }

  // ---------- início ----------
  function iniciar() {
    try { capturar(); cfg.aplicar(b, false); guardar(); } catch (e) { console.error('base', e); }
    let ultima = Date.now(); const tenta = () => { if (chave()) { ultima = Date.now(); sincronizar(); } };
    tenta();
    document.addEventListener('visibilitychange', () => { if (document.hidden ? pendente() : Date.now() - ultima > 20000) tenta(); });
    window.addEventListener('online', tenta);
    window.addEventListener('storage', (e) => { // outra aba aberta neste aparelho
      if (e.key !== cfg.local) return; const la = lerLocal(); if (!la) return;
      try { capturar(); if (juntar(la.reg)) { b.arq = la.arq; b.ligado = la.ligado; cfg.aplicar(b, true); avisa(); } } catch (x) { console.error('base', x); }
    });
  }
  return {
    iniciar, mudou, sincronizar, estado, aoMudar: (f) => ouvintes.push(f), dados: b, pedir,
    async serve(tok) { try { return (await pedir('GET', '', null, false, tok)).private === true; } catch { return false; } }, // esta chave abre a base?
    ligar(tok) { localStorage.setItem(BASE_TOKEN, tok.trim()); b.erro = null; return sincronizar(); },
    desligar() { localStorage.removeItem(BASE_TOKEN); clearTimeout(relogio); b.erro = null; guardar(); avisa(); },
  };
}
if (typeof module !== 'undefined') module.exports = { criarBase, baseTexto, baseMarca };
