// Inglês: aulas do Tenente Albu, linhas para copiar, pronúncia e revisão em um app só.
'use strict';
const KEY = 'ingles-v1';
const $ = (s, el = document) => el.querySelector(s);
const view = $('#view');
const player = $('#player');
let C = null; // content
let S = null; // progresso

// ---------- ícones ----------
const IC = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  book: '<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  cards: '<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 6V4h12a2 2 0 0 1 2 2v12h-4"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  play: '<path d="M7 4l13 8-13 8z" fill="currentColor"/>',
  pause: '<path d="M7 4h4v16H7zM13 4h4v16h-4z" fill="currentColor"/>',
  ear: '<path d="M6 9a6 6 0 0 1 12 0c0 4-4 5-4 8a3 3 0 0 1-6 0"/><path d="M10 9a2 2 0 0 1 4 0"/>',
  slow: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  pdf: '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 14h6M9 18h4"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V4h12"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z"/>',
  fire: '<path d="M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-4 5-4 7-1-1-2-2-2-4-2 2-3 5-3 9 0 4 3 7 7 7z"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" fill="currentColor"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  down: '<path d="M12 4v12M6 11l6 6 6-6M5 20h14"/>',
};
const icon = (n, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${IC[n] || ''}</svg>`;
document.querySelectorAll('[data-ic]').forEach((el) => { el.outerHTML = icon(el.dataset.ic); });
$('#back').innerHTML = icon('back');

// ---------- utilidades ----------
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>').replace(/\n/g, '<br>');
const pad = (n) => String(n).padStart(2, '0');
function today(d = new Date()) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2200); }
async function copyText(txt) {
  try { await navigator.clipboard.writeText(txt); toast('Copied'); }
  catch { const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); toast('Copied'); }
}

// ---------- progresso ----------
const RANKS = [
  ['Recruit', 0], ['Private', 100], ['Corporal', 300], ['Third Sergeant', 600], ['Second Sergeant', 1000],
  ['First Sergeant', 1500], ['Warrant Officer', 2200], ['Officer Cadet', 3000], ['Second Lieutenant', 4000],
  ['First Lieutenant', 5200], ['Captain', 6600], ['Major', 8200],
];
function rankOf(xp) { let i = 0; while (i + 1 < RANKS.length && xp >= RANKS[i + 1][1]) i++; return i; }
function insignia(i) {
  let g = '';
  if (i === 0) g = '<circle cx="20" cy="20" r="6" fill="none" stroke="#a98a45" stroke-width="3"/>';
  else if (i <= 6) {
    const n = Math.min(i, 3);
    for (let k = 0; k < n; k++) { const y = 10 + k * 8; g += `<path d="M8 ${y + 8} L20 ${y} L32 ${y + 8}" fill="none" stroke="#a98a45" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`; }
    if (i >= 3) g += `<path d="M9 ${12 + n * 8 + 3} Q20 ${18 + n * 8 + 6} 31 ${12 + n * 8 + 3}" fill="none" stroke="#a98a45" stroke-width="3" stroke-linecap="round"/>`;
    if (i === 6) g = '<path d="M12 8h16l-8 10z M12 22h16l-8 10z" fill="#a98a45"/>';
  } else {
    const n = i - 6; // 1..5 estrelas
    const cols = Math.min(n, 3), rows = n > 3 ? 2 : 1;
    let k = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < (r === 0 ? cols : n - 3); c++, k++) {
      const w = r === 0 ? cols : n - 3; const x = 20 + (c - (w - 1) / 2) * 11; const y = rows === 1 ? 20 : 14 + r * 12;
      g += `<path transform="translate(${x - 5} ${y - 5}) scale(.42)" d="M12 1l3.2 6.6 7.3 1-5.3 5.1 1.3 7.2L12 17.5 5.5 21l1.3-7.2L1.5 8.6l7.3-1z" fill="#a98a45"/>`;
    }
  }
  return `<svg viewBox="0 0 40 40">${g}</svg>`;
}

function blank() { return { v: 1, xp: 0, current: null, minimal: false, log: {}, lines: {}, said: {}, heardAudio: {}, ch: {}, cards: {}, ex: {}, tests: {} }; }
function load() { try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { return blank(); } }
function save() { localStorage.setItem(KEY, JSON.stringify(S)); B?.mudou(); }
function day(d = today()) { return (S.log[d] ||= { xp: 0, lines: 0, said: 0, cards: 0, ex: 0, listened: [], ch: false }); }
function addXP(n, what) {
  const before = rankOf(S.xp);
  S.xp += n; day().xp += n; save(); paintChip();
  const after = rankOf(S.xp);
  if (after > before) levelUp(after);
  else if (what) toast(`+${n} XP · ${what}`);
}
function streak() {
  let d = new Date(); let n = 0;
  const fez = (g) => g && (g.xp > 0 || Object.values(g.marks || {}).some(Boolean));
  if (!fez(S.log[today(d)])) d.setDate(d.getDate() - 1);
  while (fez(S.log[today(d)])) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function levelUp(i) {
  const el = document.createElement('div'); el.className = 'levelup';
  el.innerHTML = `<div class="box"><div class="insignia" style="margin:0 auto 12px;width:80px;height:80px">${insignia(i)}</div><div class="tiny" style="color:var(--gold2);font-weight:800;letter-spacing:1px">PROMOTION</div><h2 style="margin:6px 0 4px">${RANKS[i][0]}</h2><p class="muted">Good work. Keep it up.</p><button class="btn gold block">Continue</button></div>`;
  el.addEventListener('click', () => el.remove()); document.body.appendChild(el);
}
function paintChip() { const r = rankOf(S.xp); $('#xpchip').innerHTML = `${icon('star', 'style="width:14px;height:14px"')} ${S.xp} XP`; $('#xpchip').title = RANKS[r][0]; }

// ---------- base de dados (base.js) ----------
// Guarda o progresso no repositório particular base-apps e junta iPhone, iPad e computador.
// Aqui fica só a tradução entre o S deste app e os registros. S continua inteiro neste aparelho.
let B = null, basePinta = () => {};
const CONTA = ['xp', 'lines', 'said', 'cards', 'ex', 'tests']; // contas do dia: cada aparelho guarda a sua parte e o total é a soma
const novoDia = () => ({ xp: 0, lines: 0, said: 0, cards: 0, ex: 0, listened: [], ch: false });
function partesDoDia(reg, menos) { // {dia: {xp: soma dos aparelhos, ...}}
  const r = {};
  for (const k in reg) { const [t, d, ap] = k.split('/'); if (t !== 'dia' || ap === menos) continue; const o = (r[d] ||= {}); CONTA.forEach((c) => { if (reg[k].v[c]) o[c] = (o[c] || 0) + reg[k].v[c]; }); }
  return r;
}
const xpFora = (reg, menos) => Object.keys(reg).reduce((n, k) => (k.startsWith('xpfora/') && k !== 'xpfora/' + menos ? n + reg[k].v : n), 0);
const textoDaLicao = (reg, id) => Object.keys(reg).filter((k) => k.startsWith(`desafio/${id}/`)).map((k) => reg[k]).sort((a, z) => z.t - a.t || (a.d < z.d ? 1 : -1))[0]; // o mais novo; os outros ficam guardados
const REGRAS = {
  capturar(poe, tira, b) {
    const reg = b.reg, outros = partesDoDia(reg, b.dev); let soma = 0;
    for (const [d, g] of Object.entries(S.log)) {
      const k = `dia/${d}/${b.dev}`, antes = reg[k]?.v || {}, meu = {};
      CONTA.forEach((c) => { const n = Math.max(antes[c] || 0, (g[c] || 0) - (outros[d]?.[c] || 0)); if (n > 0) meu[c] = n; });
      if (Object.keys(meu).length) poe(k, meu);
      soma += g.xp || 0;
      (g.listened || []).forEach((l) => poe(`ouviu/${d}/${l}`, true));
      if (g.ch) poe(`escreveu/${d}`, true);
      if (g.marks) {
        Object.entries(g.marks).forEach(([m, v]) => poe(`marca/${d}/${m}`, !!v));
        for (const m in reg) if (m.startsWith(`marca/${d}/`) && !(m.slice(`marca/${d}/`.length) in g.marks)) tira(m);
      }
    }
    const fora = Math.max(reg['xpfora/' + b.dev]?.v || 0, S.xp - soma - xpFora(reg, b.dev)); if (fora > 0) poe('xpfora/' + b.dev, fora);
    for (const [l, a] of Object.entries(S.lines)) {
      for (let i = 0; i < a.length; i++) if (a[i] || reg[`linha/${l}/${i}`]) poe(`linha/${l}/${i}`, !!a[i]);
      for (const k in reg) if (k.startsWith(`linha/${l}/`) && +k.split('/')[2] >= a.length) poe(k, false); // "Start over"
    }
    for (const [l, o] of Object.entries(S.said)) for (const i in o) poe(`fala/${l}/${i}`, o[i]);
    for (const l in S.heardAudio) if (S.heardAudio[l]) poe(`audio/${l}`, true);
    for (const [l, t] of Object.entries(S.ch)) { const m = textoDaLicao(reg, l); if (m ? m.v !== t : t) poe(`desafio/${l}/${b.dev}`, t, { forca: true }); }
    for (const [c, v] of Object.entries(S.cards)) poe(`cartao/${c}`, v, { antigo: Date.parse(v.last) || 1 });
    for (const [l, v] of Object.entries(S.ex)) poe(`exercicio/${l}`, v);
    for (const [k, v] of Object.entries(S.tests)) poe(`teste/${k}`, v);
    if (S.current) poe('ajuste/licao', S.current);
    if (S.minimal || reg['ajuste/leve']) poe('ajuste/leve', !!S.minimal);
  },
  // Escreve dentro do S que já existe (as telas abertas seguram pedaços dele). Nunca tira nada que só está aqui.
  aplicar(b, mudou) {
    const reg = b.reg, dias = partesDoDia(reg); let xp = xpFora(reg);
    for (const d in dias) { const g = (S.log[d] ||= novoDia()); CONTA.forEach((c) => { if (c in dias[d]) g[c] = dias[d][c]; }); xp += dias[d].xp || 0; }
    S.xp = xp;
    for (const k in reg) {
      const e = reg[k], p = k.split('/'), [t, a, c] = p;
      if (t === 'ouviu') { const g = (S.log[a] ||= novoDia()); g.listened ||= []; if (!g.listened.includes(c)) g.listened.push(c); }
      else if (t === 'escreveu') (S.log[a] ||= novoDia()).ch = true;
      else if (t === 'marca') { const m = ((S.log[a] ||= novoDia()).marks ||= {}), q = p.slice(2).join('/'); if (e.x) delete m[q]; else m[q] = e.v; }
      else if (t === 'linha') { const l = (S.lines[a] ||= []); while (l.length <= +c) l.push(false); l[+c] = e.v; }
      else if (t === 'fala') (S.said[a] ||= {})[c] = e.v;
      else if (t === 'audio') S.heardAudio[a] = true;
      else if (t === 'desafio') S.ch[a] = textoDaLicao(reg, a).v;
      else if (t === 'cartao') S.cards[p.slice(1).join('/')] = { ...e.v };
      else if (t === 'exercicio') S.ex[a] = { ...e.v };
      else if (t === 'teste') S.tests[a] = { ...e.v };
    }
    if (reg['ajuste/licao'] && lesson(reg['ajuste/licao'].v)) S.current = reg['ajuste/licao'].v;
    if (reg['ajuste/leve']) S.minimal = reg['ajuste/leve'].v;
    if (b.ligado) S.junto = true; // a partir daqui este S já tem a soma dos outros aparelhos
    localStorage.setItem(KEY, JSON.stringify(S));
    if (mudou) { paintChip(); if (/^#\/(licao|aulas|exercicios|testes|linhas|falar|revisao|progresso)$/.test(location.hash)) { const y = window.scrollY; go(); window.scrollTo(0, y); } }
  },
  // Primeira ligação deste aparelho: um dia igual ao de lá é cópia (progresso exportado e importado), não estudo a mais
  primeira(b, la) {
    const outros = partesDoDia(la);
    for (const k of Object.keys(b.reg)) {
      const [t, d, ap] = k.split('/'); if (t !== 'dia' || ap !== b.dev || !outros[d]) continue;
      const v = b.reg[k].v, igual = CONTA.every((c) => (v[c] || 0) === (outros[d][c] || 0));
      if (S.junto || igual) { const r = {}; CONTA.forEach((c) => { const n = (v[c] || 0) - (outros[d][c] || 0); if (n > 0) r[c] = n; }); if (Object.keys(r).length) b.reg[k].v = r; else delete b.reg[k]; }
    }
    const x = b.reg['xpfora/' + b.dev]; if (x) { x.v -= xpFora(la); if (x.v <= 0) delete b.reg['xpfora/' + b.dev]; }
  },
  // Recordes valem pelo maior; o resto, pelo mais novo
  vence(k, a, z) {
    const n = k.startsWith('fala/') ? (e) => e.v : k.startsWith('exercicio/') ? (e) => e.v.right : k.startsWith('teste/') ? (e) => e.v.best : null;
    if (n) return n(a) === n(z) ? undefined : n(a) > n(z) ? a : z;
    if (k.startsWith('dia/') || k.startsWith('xpfora/')) { const s = (e) => (typeof e.v === 'number' ? e.v : CONTA.reduce((m, c) => m + (e.v[c] || 0), 0)); return s(a) === s(z) ? undefined : s(a) > s(z) ? a : z; }
  },
};
const BASE_AVISO = {
  'sem-chave': 'No key saved on this device.', rede: 'This device could not reach GitHub. It will try again by itself.', chave: 'GitHub did not accept the key. It may have expired: make a new one and save it here.',
  acesso: 'This key cannot see the folder "base-apps". Check the repository chosen for the key.', permissao: 'This key can read but not write. It needs Contents: Read and write.',
  publico: 'The folder "base-apps" is public, so nothing was sent. Make it private first.', limite: 'GitHub asked to wait a little. It will be sent later.',
  corrompido: 'The saved file could not be read, so nothing was sent and nothing was changed.', versao: 'The saved file is from a newer app. Close the app and open it again.',
};
const baseAviso = (e) => BASE_AVISO[e] || 'GitHub did not answer well. It will try again later.';
// Se a chave da base foi colada no campo do "Lesson done", ela é reconhecida e a base liga do mesmo jeito
async function acharChave() {
  const t = (localStorage.getItem(GH_KEY) || '').trim();
  if (!B || !t || B.estado().ligada || !(await B.serve(t)) || B.estado().ligada) return false;
  const r = await B.ligar(t); toast(r.ok ? 'Saved in GitHub' : 'Not saved in GitHub yet');
  if (location.hash === '#/ajustes') go();
  return true;
}
function baseEstado() {
  const e = B.estado(); if (!e.ligada) return 'Off. Your progress is only on this device.';
  if (e.erro) return baseAviso(e.erro);
  if (e.indo && !e.ok) return 'Connecting...';
  const q = e.ok ? new Date(e.ok) : null, h = q && `${today(q) === today() ? 'today' : `${MESES[q.getMonth()]} ${q.getDate()}`}, ${pad(q.getHours())}:${pad(q.getMinutes())}`;
  return `${q ? `Last saved in GitHub: ${h}.` : 'Not sent yet.'}${e.pendente ? ' New progress waiting to be sent.' : ''}`;
}
// Importar um arquivo junta com o que já existe: fica o maior de cada conta, e nada daqui some
function juntaProgresso(d) {
  const somaDias = (o) => Object.values(o.log || {}).reduce((n, g) => n + (g.xp || 0), 0);
  const fora = Math.max(0, S.xp - somaDias(S), (d.xp || 0) - somaDias(d)); // XP que não está em dia nenhum
  for (const [k, g] of Object.entries(d.log || {})) {
    const m = (S.log[k] ||= novoDia());
    CONTA.forEach((c) => { if ((g[c] || 0) > (m[c] || 0)) m[c] = g[c]; });
    m.listened = [...new Set([...(m.listened || []), ...(g.listened || [])])]; m.ch = !!(m.ch || g.ch);
    if (g.marks) m.marks = { ...g.marks, ...m.marks };
  }
  S.xp = somaDias(S) + fora;
  for (const [l, a] of Object.entries(d.lines || {})) { const m = (S.lines[l] ||= []); for (let i = 0; i < a.length; i++) m[i] = !!(m[i] || a[i]); }
  for (const [l, o] of Object.entries(d.said || {})) { const m = (S.said[l] ||= {}); for (const i in o) m[i] = Math.max(m[i] ?? 0, o[i]); }
  Object.assign(S.heardAudio, d.heardAudio);
  for (const [l, t] of Object.entries(d.ch || {})) if (!S.ch[l]) S.ch[l] = t;
  for (const [c, v] of Object.entries(d.cards || {})) if (!S.cards[c] || v.last > S.cards[c].last) S.cards[c] = v;
  for (const [l, v] of Object.entries(d.ex || {})) if (!S.ex[l] || v.right > S.ex[l].right) S.ex[l] = v;
  for (const [k, v] of Object.entries(d.tests || {})) if (!S.tests[k] || v.best > S.tests[k].best) S.tests[k] = v;
}

// ---------- revisão (Leitner, igual ao app Revisão Leitner) ----------
function cardState(c) { return S.cards[c.id] || { box: c.box, last: c.last }; }
function isDue(c, d = new Date()) {
  const st = cardState(c), t = today(d), dow = d.getDay();
  if (st.box >= 4 || st.last === t) return false;
  if (st.box === 1) return true;
  if (st.box === 2) return [2, 4, 6].includes(dow);
  if (st.box === 3) return dow === 0;
  return false;
}
function dueCards() { return C.cards.filter((c) => isDue(c)); }
function gradeCard(c, ok) {
  const st = cardState(c);
  S.cards[c.id] = { box: ok ? Math.min(4, st.box + 1) : 1, last: today() };
  day().cards++; save();
}
// Pergunta aberta: ele escreve a resposta, e a certa aparece embaixo da dele (Carlos, 30/12/2026)
function openBox(ctl, go) {
  ctl.innerHTML = `<textarea id="ans" rows="3" autocomplete="off" spellcheck="false" lang="en" aria-label="Your answer" placeholder="Write your answer in English"></textarea><div class="row" style="margin-top:10px"><button class="btn gold grow" id="show" disabled>Check</button><button class="btn" id="skip">I don't know</button></div>`;
  const a = $('#ans'), b = $('#show');
  a.oninput = () => { b.disabled = !a.value.trim(); };
  b.onclick = () => go(a.value.trim()); $('#skip').onclick = () => go('');
}
const openAnswer = (c, given) => `${given ? `<div class="back" style="color:inherit"><span class="tiny">You wrote</span><br>${esc(given).replace(/\n/g, '<br>')}</div>` : ''}<div class="back"><span class="tiny">Right answer</span><br>${md(c.back)}</div>`;
function answerOk(c, input) {
  if (!c.answer) return null;
  const v = Speech.norm(input);
  if (!v) return false;
  return c.answer.some((a) => Speech.norm(a) === v);
}

// ---------- current lesson ----------
// Labels come from the Lieutenant in Portuguese ("Dia 9", "Bloco 1 · Dia A"); show them in English.
const tagLbl = (t) => String(t).replace(/\bBloco\b/g, 'Block').replace(/\bDia\b/g, 'Day');
const lbl = (l) => tagLbl(l.label);
function lesson(id) { return C.lessons.find((l) => l.id === id); }
function currentLesson() { return lesson(S.current) || C.lessons[C.lessons.length - 1]; }
function lessonCards(l) { return C.cards.filter((c) => l.tags.includes(c.tag)); }
function linesDone(l) { return (S.lines[l.id] || []).filter(Boolean).length; }
function aud(l, f) { return `audio/${l.id}/${f}`; }
const u2 = (i) => pad(i + 1);

// ---------- arquivos (PDF e MP3) ----------
// No app da tela de início do iPhone, abrir um PDF ou MP3 direto não tem como voltar.
// Por isso eles abrem numa tela do próprio app, com botão de voltar e um botão para salvar/compartilhar.
function fileHref(f, name) {
  return '#/ver?' + new URLSearchParams({ f, n: name, b: location.hash || '#/hoje' }).toString();
}
function fileTile(f, name, ic, label, small) {
  return `<a href="${esc(fileHref(f, name))}">${icon(ic)}<div>${label}<small>${small}</small></div></a>`;
}
let pdfLib = null;
function loadPdfLib() {
  if (pdfLib) return pdfLib;
  pdfLib = new Promise((ok, bad) => {
    const s = document.createElement('script'); s.src = 'vendor/pdfjs/pdf.min.js';
    s.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdfjs/pdf.worker.min.js'; ok(window.pdfjsLib); };
    s.onerror = () => { pdfLib = null; bad(new Error('pdf.js')); };
    document.head.appendChild(s);
  });
  return pdfLib;
}

// ---------- áudio ----------
const P = { lesson: null, mode: 'n', unit: null, rate: 1 };
function setMedia(title) {
  if (!('mediaSession' in navigator)) return;
  try {
    navigator.mediaSession.metadata = new MediaMetadata({ title, artist: 'English · Lieutenant Albu', album: 'Lessons', artwork: [{ src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }] });
    navigator.mediaSession.setActionHandler('play', () => player.play());
    navigator.mediaSession.setActionHandler('pause', () => player.pause());
  } catch {}
}
function playFile(src, title) {
  player.src = src; player.playbackRate = 1; player.play().catch((e) => { if (e.name !== 'AbortError') toast(e.name === 'NotAllowedError' ? 'Tap again to play' : 'This audio did not open'); });
  setMedia(title);
}
function playLesson(l, mode) {
  const same = P.lesson === l.id && P.mode === mode && P.unit === null && player.src.endsWith(mode === 'n' ? 'full.mp3' : 'lento.mp3');
  P.lesson = l.id; P.mode = mode; P.unit = null;
  if (same && player.paused) { player.play(); return; }
  if (same) { player.pause(); return; }
  playFile(aud(l, mode === 'n' ? 'full.mp3' : 'lento.mp3'), `${lbl(l)}: ${l.title}${mode === 's' ? ' (slow)' : ''}`);
}
function playUnit(l, i, slow) {
  P.lesson = l.id; P.unit = i; P.mode = slow ? 's' : 'n';
  playFile(aud(l, `u${u2(i)}${slow ? 's' : ''}.mp3`), `${lbl(l)}: sentence ${i + 1}`);
}
function curUnitFromTime() {
  const l = lesson(P.lesson); if (!l || !l.meta) return -1;
  if (P.unit !== null) return P.unit;
  const arr = P.mode === 's' ? l.meta.slow : l.meta.units; const t = player.currentTime;
  for (let i = arr.length - 1; i >= 0; i--) if (t >= arr[i][0] - 0.05) return i;
  return -1;
}
player.addEventListener('timeupdate', () => {
  const i = curUnitFromTime();
  document.querySelectorAll('.reading .u').forEach((el) => el.classList.toggle('cur', +el.dataset.i === i && !player.paused));
  const bar = $('#pbar'); if (bar && player.duration) bar.style.width = (100 * player.currentTime / player.duration) + '%';
  const l = lesson(P.lesson);
  if (l && P.unit === null && player.duration && player.currentTime / player.duration > 0.85) markListened(l);
});
['play', 'pause', 'ended'].forEach((ev) => player.addEventListener(ev, () => { paintPlayButtons(); paintMini(); if (ev !== 'play') document.querySelectorAll('.reading .u.cur').forEach((e) => e.classList.remove('cur')); }));
function markListened(l) {
  const d = day(); if (d.listened.includes(l.id)) return;
  d.listened.push(l.id); S.heardAudio[l.id] = true; save(); addXP(10, 'listened to the text');
}
function paintPlayButtons() {
  document.querySelectorAll('[data-play]').forEach((b) => {
    const playing = !player.paused && P.unit === null && P.mode === b.dataset.play && P.lesson === b.dataset.l;
    b.innerHTML = icon(playing ? 'pause' : 'play');
  });
}
function paintMini() {
  const m = $('#mini'); const l = lesson(P.lesson);
  const onLessonPage = location.hash === `#/aula/${P.lesson}`;
  if (!l || P.unit !== null || player.paused && player.currentTime === 0 || onLessonPage || !player.src) { m.hidden = true; return; }
  m.hidden = false;
  m.innerHTML = `<button class="play" style="width:40px;height:40px" id="mplay">${icon(player.paused ? 'play' : 'pause')}</button><div class="t">${esc(lbl(l))} · ${esc(l.title)}${P.mode === 's' ? ' · slow' : ''}</div><a class="btn sm ghost" href="#/aula/${l.id}">Open</a>`;
  $('#mplay').onclick = () => (player.paused ? player.play() : player.pause());
}

// ---------- telas ----------
const luz = (src, nome) => `<div class="luz"><img src="${src}" alt=""><h2>${nome}</h2></div>`;
// fundo de página inteira: a obra viva no alto, escura atrás do texto e toda escura quando rola (Review: mapa das constelações, escolha do Carlos)
const tela = (img, nome) => `<div class="tela t-${img}"></div><div class="luz lisa"><h2>${nome}</h2></div>`;
const rolar = () => { const t = $('.tela'); if (t) t.style.setProperty('--s', Math.min(1, window.scrollY / 220).toFixed(2)); };
window.addEventListener('scroll', rolar, { passive: true });
const routes = [];
function route(re, fn) { routes.push([re, fn]); }
function go() {
  view.querySelectorAll('audio').forEach((a) => a.pause());
  const h = location.hash || '#/hoje';
  for (const [re, fn] of routes) {
    const m = h.match(re);
    if (m) {
      const tab = fn(...m.slice(1)) || 'hoje';
      document.querySelectorAll('#tabs a').forEach((a) => a.classList.toggle('on', a.dataset.tab === tab));
      document.body.classList.toggle('inicio', !!view.querySelector('.roda')); document.body.classList.toggle('obra', !!view.querySelector('.luz')); document.body.classList.toggle('comtela', !!view.querySelector('.tela'));
      view.scrollTop = 0; window.scrollTo(0, 0); paintMini(); paintPlayButtons();
      return;
    }
  }
  location.hash = '#/hoje';
}
function head(title, backTo) {
  $('#title').textContent = title;
  const b = $('#back'); b.hidden = !backTo; b.onclick = () => { location.hash = backTo; };
}

// ARQUIVO: PDF ou MP3 dentro do app, com voltar
route(/^#\/ver\?(.*)$/, (qs) => {
  const q = new URLSearchParams(qs);
  const f = q.get('f') || '', name = q.get('n') || f.split('/').pop();
  let back = q.get('b') || '#/hoje';
  if (!/^#\/[^?]*$/.test(back)) back = '#/hoje';
  if (!/^(pdf|audio)\/[\w-]+(\/[\w-]+)?\.(pdf|mp3)$/.test(f)) { location.hash = back; return; }
  const isPdf = f.endsWith('.pdf');
  const type = isPdf ? 'application/pdf' : 'audio/mpeg';
  head(name.replace(/\.(pdf|mp3)$/, ''), back);
  view.innerHTML = `
  <div class="row" style="margin-bottom:14px"><a class="btn gold grow" href="${esc(back)}">${icon('back')} Back</a><button class="btn grow" id="fshare" disabled>${icon('down')} Save / share</button></div>
  <div id="fbody">${isPdf ? '<p class="muted" id="fmsg" style="text-align:center">Opening the PDF...</p><div class="pdfpages" id="pages"></div>'
    : `<section class="card"><div class="tiny" style="margin-bottom:10px">${esc(name)}</div><audio id="faud" controls playsinline preload="auto" src="${esc(f)}" style="width:100%"></audio></section>`}</div>
  <a class="btn block" href="${esc(back)}" style="margin-top:14px">${icon('back')} Back</a>`;
  const shareBtn = $('#fshare'); let blob = null;
  shareBtn.onclick = async () => {
    if (!blob) return toast('Still loading, try again');
    const file = new File([blob], name, { type });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: name }); } catch (e) { if (e.name !== 'AbortError') toast('Could not share'); }
      return;
    }
    const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
  };
  const fa = $('#faud'); if (fa) fa.onplay = () => player.pause();
  const here = location.hash;
  (async () => {
    try { const r = await fetch(f); if (!r.ok) throw new Error(r.status); blob = await r.blob(); shareBtn.disabled = false; }
    catch { if (isPdf && location.hash === here) $('#fmsg').textContent = 'Could not open the file. Check the internet and try again.'; return; }
    if (!isPdf) return;
    try {
      const lib = await loadPdfLib();
      const doc = await lib.getDocument({ data: new Uint8Array(await blob.arrayBuffer()), isEvalSupported: false }).promise;
      if (location.hash !== here) return;
      $('#fmsg').remove();
      const box = $('#pages'); const dpr = Math.min(2, window.devicePixelRatio || 1);
      for (let i = 1; i <= doc.numPages; i++) {
        if (location.hash !== here) return;
        const page = await doc.getPage(i);
        const w = box.clientWidth || 360; const vp1 = page.getViewport({ scale: 1 });
        const vp = page.getViewport({ scale: (w / vp1.width) * dpr });
        const c = document.createElement('canvas'); c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
        box.appendChild(c);
        await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
      }
    } catch { if (location.hash === here) { const m = $('#fmsg'); if (m) m.textContent = 'Could not show the PDF here. Use "Save / share" to open it.'; } }
  })();
  return back.startsWith('#/linhas') ? 'linhas' : back.startsWith('#/hoje') ? 'hoje' : 'aulas';
});

// Libera a próxima lição no GitHub (Ação liberar-licao). Com a chave salva nos ajustes, vai direto;
// sem chave, abre o aviso "Done: <id>" no GitHub para tocar em Create. A chave fica só neste aparelho.
const GH_KEY = 'ingles-gh-token';
async function liberarProxima(l, txt) {
  const tok = (localStorage.getItem(GH_KEY) || '').trim();
  if (!tok) {
    toast('Tap "Create" on GitHub to unlock the next lesson.');
    window.open(`https://github.com/carlosdesousancopy/ingles/issues/new?title=${encodeURIComponent(`Done: ${l.id}`)}&body=${encodeURIComponent(txt)}`, '_blank');
    return;
  }
  try {
    const r = await fetch('https://api.github.com/repos/carlosdesousancopy/ingles/actions/workflows/liberar-licao.yml/dispatches', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tok}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
      body: JSON.stringify({ ref: 'main', inputs: { licao: l.id } }),
    });
    if (r.status === 204) toast('Done! The next lesson arrives in 2 or 3 minutes.');
    else if (r.status === 401 || r.status === 403 || r.status === 404) toast('GitHub refused the key. Check it in Settings.');
    else toast(`GitHub error ${r.status}. Try again later.`);
  } catch { toast('No internet. Try again when you are online.'); }
}

// Cidades em aquarela dos marcadores: imagens do próprio Carlos (img/marca-*.jpg), para todos, também sem internet.
// A versão anterior guardava desenhos comprados só no aparelho ("My pictures"); o que ficou guardado lá é apagado.
function apagarFotosAntigas() { try { if ('indexedDB' in window) indexedDB.deleteDatabase('ingles-fotos'); } catch {} }

// Tela inicial: marca-páginas lado a lado que rolam, fundo claro como na foto, a cidade inteira atrás e a obra num quadro pequeno (escolha do Carlos, 28/12/2026)
const BOTOES = [['Today', '#/licao', 'hoje', '#477f9e'], ['Lessons', '#/aulas', 'licoes', '#a56a26'], ['Exercises', '#/exercicios', 'exercicios', '#2f7f86'], ['Tests', '#/testes', 'testes', '#8a6d2f'], ['Lines', '#/linhas', 'linhas', '#9a4630'], ['Speak', '#/falar', 'falar', '#62588f'], ['Review', '#/revisao', 'ceu', '#b4532a']];
let vez = 0;
route(/^#\/hoje$/, () => {
  head('English');
  view.innerHTML = `<nav class="roda" aria-label="Sections">${BOTOES.map(([n, h, img, tom]) => `<a class="cidade" href="${h}" draggable="false" style="--tom:${tom}"><img class="atras" src="img/marca-${img}.jpg" width="780" height="1688" alt="" draggable="false"><span class="quadro"><img src="img/obra-${img}.jpg" width="900" height="900" alt="" draggable="false"></span><b>${n}</b></a>`).join('')}</nav>
  <button class="seta e" aria-label="Previous">${icon('next')}</button><button class="seta d" aria-label="Next">${icon('next')}</button>
  <div class="pontos">${BOTOES.map(([n]) => `<button aria-label="Show ${n}"><i></i></button>`).join('')}</div>`;
  const roda = $('.roda'), telas = [...view.querySelectorAll('.cidade')], pts = [...view.querySelectorAll('.pontos button')], [ant, prox] = view.querySelectorAll('.seta');
  const calmo = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches, N = telas.length;
  const largo = () => roda.clientWidth >= 700, fim = () => roda.scrollWidth - roda.clientWidth;
  const alvo = (k) => Math.max(0, Math.min(fim(), largo() ? telas[k].offsetLeft - telas[0].offsetLeft : telas[k].offsetLeft + telas[k].offsetWidth / 2 - roda.clientWidth / 2));
  const pinta = () => {
    const junto = roda.scrollWidth <= roda.clientWidth + 2;
    document.body.classList.toggle('juntos', junto);
    if (roda.clientWidth && !junto) vez = telas.reduce((m, _, k) => (Math.abs(alvo(k) - roda.scrollLeft) < Math.abs(alvo(m) - roda.scrollLeft) ? k : m), 0);
    pts.forEach((p, k) => { p.classList.toggle('on', k === vez); p.setAttribute('aria-current', k === vez); });
    ant.disabled = roda.scrollLeft < 3; prox.disabled = roda.scrollLeft > fim() - 3;
  };
  const vai = (k) => { k = Math.max(0, Math.min(N - 1, k)); roda.scrollTo?.({ left: alvo(k), behavior: calmo ? 'auto' : 'smooth' }); };
  const poe = () => { roda.scrollLeft = alvo(vez); pinta(); };
  roda.onscroll = pinta;
  pts.forEach((p, k) => (p.onclick = () => vai(k)));
  ant.onclick = () => vai(vez - 1); prox.onclick = () => vai(vez + 1);
  // mouse: arrastar também passa de tela
  let p0 = null, s0 = 0, v0 = 0, moveu = false;
  roda.onpointerdown = (e) => { moveu = false; if (e.pointerType === 'mouse') { p0 = e.clientX; s0 = roda.scrollLeft; v0 = vez; } };
  window.onpointermove = (e) => { if (p0 === null || !roda.isConnected) return; const d = p0 - e.clientX; if (Math.abs(d) > 6) { moveu = true; roda.style.scrollSnapType = 'none'; roda.scrollLeft = s0 + d; } };
  window.onpointerup = (e) => { if (p0 === null) return; const d = p0 - e.clientX; p0 = null; if (!moveu || !roda.isConnected) return; vai(vez === v0 && Math.abs(d) > 40 ? v0 + Math.sign(d) : vez); setTimeout(() => { roda.style.scrollSnapType = ''; }, 500); };
  telas.forEach((t, k) => (t.onclick = (e) => { if (moveu) { e.preventDefault(); moveu = false; } else vez = k; }));
  roda.onwheel = (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) roda.scrollLeft += e.deltaY; };
  window.onkeydown = (e) => { if (!roda.isConnected) return; const m = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (m) { e.preventDefault(); if (document.body.classList.contains('juntos')) telas[Math.max(0, Math.min(N - 1, telas.indexOf(document.activeElement) + m))].focus(); else vai(vez + m); } };
  window.onresize = () => { if (roda.isConnected) poe(); };
  document.body.classList.add('inicio'); poe();
  return 'hoje';
});

// A LIÇÃO DE HOJE (dentro do botão Today)
route(/^#\/licao$/, () => {
  head('Today', '#/hoje');
  const l = currentLesson(), d = day();
  const nLines = l.lines.length, lDone = linesDone(l);
  const due = dueCards().length;
  const exTot = lessonCards(l).length;
  const min = S.minimal;
  const items = min ? [
    ['lines5', lDone >= 5, `Copy 5 lines`, `${Math.min(lDone, 5)} of 5`, `#/linhas/${l.id}`],
    ['ex4', d.ex >= 4, `Exercises 1 to 4`, `${Math.min(d.ex, 4)} of 4 done today`, `#/exercicio/${l.id}`],
  ] : [
    ['listen', d.listened.includes(l.id), 'Listen to the whole text', 'Normal or slow', `#/aula/${l.id}`],
    ['lines', lDone >= nLines, `Copy the ${nLines} lines by hand`, `${lDone} of ${nLines}`, `#/linhas/${l.id}`],
    ['ex', d.ex >= exTot && exTot > 0, 'Do the exercises', `${Math.min(d.ex, exTot)} of ${exTot} today`, `#/exercicio/${l.id}`],
    ['say', d.said >= 5, 'Say 5 sentences out loud', `${Math.min(d.said, 5)} of 5`, `#/falar/${l.id}/1`],
    ['review', due === 0, 'Today\'s review', due ? `${due} cards waiting` : 'Nothing due today', '#/revisao'],
    ['challenge', !!S.ch[l.id], 'Write the challenge', S.ch[l.id] ? 'Written' : 'Two sentences of your own', `#/aula/${l.id}#desafio`],
  ];
  // a bolinha marca com o dedo; o que ele marcar vale mais do que a contagem do app
  const marks = (d.marks ||= {}), mk = (k) => `${l.id}:${k}`;
  items.forEach((x) => { x.auto = x[1]; if (mk(x[0]) in marks) x[1] = marks[mk(x[0])]; });
  const done = items.filter((x) => x[1]).length, prox = items.findIndex((x) => !x[1]);
  view.innerHTML = tela('hoje', 'Today') + `
  <div class="licao"><p class="tt">${esc(l.title)}</p><p>${done} of ${items.length} steps done</p></div>
  <ul class="steps">${items.map(([k, ok, t, s, href], n) => `<li class="${ok ? 'ok' : ''} ${n === prox ? 'prox' : ''}"><button class="marca" data-k="${k}" role="checkbox" aria-checked="${ok}" aria-label="${esc(t)}"><span class="chk ${ok ? 'on' : ''}">${ok ? icon('check') : ''}</span></button><a href="${href}"><div class="corpo"><div class="t">${t}</div><div class="sub">${s}</div></div><span class="vai">${icon('next')}</span></a></li>`).join('')}</ul>
  <button class="btn gold block report" id="report">Lesson done: tell the Lieutenant</button>
  <label class="switch"><input type="checkbox" id="minimal" ${min ? 'checked' : ''}><div><b>Hard day</b><div class="tiny">Only 5 lines and exercises 1 to 4. Never zero.</div></div></label>`;
  view.querySelectorAll('.marca').forEach((b) => (b.onclick = () => {
    const it = items.find((x) => x[0] === b.dataset.k), y = window.scrollY; if (!it[1] === it.auto) delete marks[mk(it[0])]; else marks[mk(it[0])] = !it[1]; save(); go(); window.scrollTo(0, y);
    view.querySelector(`.marca[data-k="${b.dataset.k}"]`)?.focus({ preventScroll: true });
    if (!it[1] && done + 1 === items.length) toast('All steps done today');
  }));
  $('#minimal').onchange = (e) => { S.minimal = e.target.checked; save(); go(); };
  $('#report').onclick = () => {
    const ex = S.ex[l.id];
    const txt = [`Lieutenant Albu, I finished lesson ${lbl(l)}: ${l.title}.`,
      `Steps done today: ${done} of ${items.length}${done ? ` (${items.filter((x) => x[1]).map((x) => x[2]).join('; ')})` : ''}.`,
      `Lines copied: ${lDone} of ${nLines}.`,
      `Exercises in the app: ${ex ? `${ex.right} of ${ex.total} correct` : 'done in my notebook'}.`,
      `Sentences spoken today: ${d.said}. Review due: ${due} cards.`,
      S.ch[l.id] ? `Challenge:\n${S.ch[l.id]}` : 'Challenge: not written yet.',
      min ? 'Today was a hard day: I did the minimum.' : ''].filter(Boolean).join('\n');
    copyText(txt);
    liberarProxima(l, txt);
  };
  return 'hoje';
});

// AULAS, EXERCÍCIOS E TESTES: cada um no seu botão
function lessonItem(l, href, sub) {
  const isCur = l.id === currentLesson().id;
  return `<a class="item" href="${href}"><div class="grow"><div class="t">${esc(l.title)}</div><div class="s">${sub}</div></div>${isCur ? '<span class="pill">today</span>' : ''}</a>`;
}
route(/^#\/aulas$/, () => {
  head('Lessons', '#/hoje');
  view.innerHTML = tela('licoes', 'Lessons') + `<div class="list">${C.lessons.slice().reverse().map((l) => lessonItem(l, `#/aula/${l.id}`, `${esc(l.theme)}${S.heardAudio[l.id] ? ', listened' : ''}`)).join('')}</div>`;
  return 'aulas';
});
route(/^#\/exercicios$/, () => {
  head('Exercises', '#/hoje');
  view.innerHTML = tela('exercicios', 'Exercises') + `<p class="muted" style="margin:0 4px 12px">The exercises from each of the Lieutenant's lessons. Answer here and the app corrects you.</p><div class="list">${C.lessons.slice().reverse().map((l) => {
    const n = lessonCards(l).length; const best = S.ex[l.id];
    return lessonItem(l, `#/exercicio/${l.id}`, `${n} exercises${best ? ` · best: ${best.right} of ${best.total}` : ''}`);
  }).join('')}</div>`;
  return 'aulas';
});
route(/^#\/testes$/, () => {
  head('Tests', '#/hoje');
  view.innerHTML = tela('testes', 'Tests') + Object.entries(C.tests).map(([k, t]) => {
    const b = S.tests[k];
    return `<a class="item" href="#/teste/${k}"><div class="grow"><div class="t">${esc(t.name)}</div><div class="s">${t.qs.length} questions, ${b ? `best score ${b.best}` : 'not taken yet'}</div></div></a>`;
  }).join('') + `<div class="dl">${Object.entries(C.tests).map(([k, t]) => fileTile(`pdf/teste-${k}.pdf`, `${t.name}.pdf`, 'pdf', esc(t.name), 'PDF with answer key')).join('')}</div>`;
  return 'aulas';
});

// AULA: tudo o que ele faz na lição fica nesta página, na ordem
const passo = (n, t, id) => `<div class="sec-title passo"${id ? ` id="${id}"` : ''}><i>${n}</i>${t}</div>`;
function linhasNaLicao(l) {
  const st = (S.lines[l.id] ||= []), box = $('#cop');
  const conta = () => { $('#lcount').textContent = `${st.filter(Boolean).length} of ${l.lines.length}`; };
  box.querySelectorAll('.lines li').forEach((li) => {
    const i = +li.dataset.i, c = li.querySelector('.chk');
    const pinta = () => { li.classList.toggle('on', !!st[i]); c.classList.toggle('on', !!st[i]); c.innerHTML = st[i] ? icon('check') : ''; };
    li.onclick = () => {
      st[i] = !st[i]; if (st[i]) { day().lines++; addXP(2); } save(); pinta(); conta();
      if (st[i] && st.filter(Boolean).length === l.lines.length) addXP(15, 'all lines copied');
    };
    pinta();
  });
  conta();
}
route(/^#\/aula\/(\w+)(?:#(\w+))?$/, (id, anchor) => {
  const l = lesson(id); if (!l) { location.hash = '#/aulas'; return; }
  head(lbl(l), '#/aulas');
  const units = l.units.map(([u], i) => `<span class="u" data-i="${i}">${esc(u)}</span>`).join(' ');
  const hasAudio = !!l.meta;
  view.innerHTML = `
  <section class="card rosto"><div>
    <div class="tiny">${esc(l.theme)}</div>
    <h2 style="margin:4px 0 6px">${esc(l.title)}</h2>
    ${l.id === currentLesson().id ? '<span class="pill a">Today\'s lesson</span>' : `<button class="btn sm" id="setcur">Study this one today</button>`}
  </div></section>
  ${l.steps.length ? `<section class="card"><h3>Today's orders</h3><ol style="margin:0;padding-left:20px">${l.steps.map((s) => `<li style="margin:6px 0">${s}</li>`).join('')}</ol></section>` : ''}
  ${passo(1, 'Read and listen')}
  <section class="card">
    ${hasAudio ? `<div class="player"><button class="play" data-play="n" data-l="${l.id}" aria-label="Play normal"></button><div class="prog"><div class="bar"><i id="pbar" style="width:0"></i></div><div class="tiny" style="margin-top:6px">Tap a sentence to hear just that one</div></div>
      <div class="speed"><button class="btn sm" data-play="s" data-l="${l.id}" aria-label="Play slow"></button><span class="tiny" style="align-self:center">slow</span></div></div><hr>` : '<p class="tiny">The audio for this lesson has not been made yet.</p>'}
    <div class="reading">${units}</div>
  </section>
  ${passo(2, 'Words')}
  <section class="card vocab">${l.vocab.map(([w, m], i) => `<div class="v"><button class="icon-btn" data-w="${i}" aria-label="Listen to ${esc(w)}">${icon('ear')}</button><b>${esc(w)}</b><span>${esc(m)}</span></div>`).join('')}</section>
  ${passo(3, 'Pronunciation')}
  <section class="card"><p style="margin:0 0 14px">${esc(l.say)}</p><a class="btn block" href="#/falar/${l.id}/1">${icon('mic')} Say 5 sentences out loud</a></section>
  ${passo(4, l.lesson ? 'The lesson' : 'Grammar')}
  ${l.lesson ? `<section class="card gram aulinha">${l.lesson}</section><div class="sub-title">Grammar in short</div>` : ''}
  <section class="card gram">${l.gram}</section>
  ${passo(5, 'Copy the text by hand', 'copiar')}
  <details class="card" id="cop"><summary><span>Tick each line as you copy it</span><b id="lcount"></b></summary><ul class="lines">${l.lines.map((x, i) => `<li data-i="${i}"><span class="n">${i + 1}</span><span class="tx">${esc(x)}</span><span class="chk"></span></li>`).join('')}</ul></details>
  ${passo(6, 'Challenge', 'desafio')}
  <section class="card">
    <p style="margin-top:0">${l.ch}</p>
    <textarea id="chtext" placeholder="Write here...">${esc(S.ch[l.id] || '')}</textarea>
    <div class="row wrap" style="margin-top:10px"><button class="btn gold grow" id="chsave">Save</button><button class="btn grow" id="chcopy">${icon('copy')} Copy for the Lieutenant</button></div>
  </section>
  ${lessonCards(l).length ? `<a class="btn gold block" href="#/exercicio/${l.id}">${icon('book')} Go to the exercises</a>` : ''}
  <div class="sec-title">Download</div>
  <div class="dl">
    ${fileTile(`pdf/${l.id}-aula.pdf`, `${lbl(l)} - lesson.pdf`, 'pdf', 'Lesson PDF', 'text, grammar, exercises')}
    ${fileTile(`pdf/${l.id}-linhas.pdf`, `${lbl(l)} - lines.pdf`, 'pen', 'Lines PDF', 'to copy by hand')}
    ${hasAudio ? `${fileTile(aud(l, 'full.mp3'), `${lbl(l)} - text.mp3`, 'music', 'MP3 audio', 'normal speed')}
    ${fileTile(aud(l, 'lento.mp3'), `${lbl(l)} - text slow.mp3`, 'slow', 'MP3 audio', 'slow')}` : ''}
  </div>`;
  const sc = $('#setcur'); if (sc) sc.onclick = () => { S.current = l.id; save(); toast('This is today\'s lesson'); go(); };
  view.querySelectorAll('[data-play]').forEach((b) => (b.onclick = () => playLesson(l, b.dataset.play)));
  if (hasAudio) view.querySelectorAll('.reading .u').forEach((s) => (s.onclick = () => { playUnit(l, +s.dataset.i, P.mode === 's'); document.querySelectorAll('.reading .u').forEach((e) => e.classList.toggle('cur', e === s)); }));
  view.querySelectorAll('[data-w]').forEach((b) => (b.onclick = () => { P.unit = -1; P.lesson = l.id; playFile(aud(l, `w${u2(+b.dataset.w)}.mp3`), l.vocab[+b.dataset.w][0]); }));
  linhasNaLicao(l);
  $('#chsave').onclick = () => {
    const v = $('#chtext').value.trim(); const had = !!S.ch[l.id]; S.ch[l.id] = v; save();
    if (v && !had) { day().ch = true; addXP(10, 'challenge written'); } else toast('Saved');
  };
  $('#chcopy').onclick = () => { const v = $('#chtext').value.trim(); if (!v) return toast('Write it first'); copyText(`${lbl(l)} - Challenge\n${v}`); };
  if (anchor) setTimeout(() => document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth' }), 50);
  return 'aulas';
});

// EXERCÍCIOS de uma aula
route(/^#\/exercicio\/(\w+)$/, (id) => {
  const l = lesson(id); if (!l) { location.hash = '#/exercicios'; return; }
  head(`Exercises · ${lbl(l)}`, `#/exercicios`);
  const list = lessonCards(l); let i = 0; const res = [];
  if (!list.length) { view.innerHTML = '<p class="muted">This lesson has no exercises in the app.</p>'; return 'aulas'; }
  function show() {
    if (i >= list.length) return finish();
    const c = list[i];
    view.innerHTML = `<div class="row between tiny" style="margin-bottom:8px"><span>${i + 1} of ${list.length}</span><span>${res.filter((r) => r.ok).length} correct</span></div>
    <div class="bar green" style="margin-bottom:14px"><i style="width:${Math.round(100 * i / list.length)}%"></i></div>
    <section class="card flash">${md(c.front)}<div id="resp"></div></section>
    <div id="ctl"></div>`;
    const ctl = $('#ctl');
    if (c.answer) {
      ctl.innerHTML = `<input type="text" id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Your answer"><div class="row" style="margin-top:10px"><button class="btn gold grow" id="ok">Check</button><button class="btn" id="skip">I don't know</button></div>`;
      const ans = $('#ans'); ans.focus();
      const verify = (given) => {
        const ok = given === null ? false : answerOk(c, given);
        reveal(c, ok, given || '');
      };
      $('#ok').onclick = () => verify(ans.value); ans.onkeydown = (e) => { if (e.key === 'Enter') verify(ans.value); };
      $('#skip').onclick = () => verify(null);
    } else {
      openBox(ctl, (g) => reveal(c, g ? null : false, g));
    }
  }
  function reveal(c, ok, given) {
    $('#resp').innerHTML = c.answer ? `<div class="back">${md(c.back)}</div>` : openAnswer(c, given);
    const ctl = $('#ctl');
    if (ok === null) {
      ctl.innerHTML = `<p class="muted" style="text-align:center">Compare it with your answer.</p><div class="grid2"><button class="btn" id="no">I got it wrong</button><button class="btn gold" id="yes">I got it right</button></div>`;
      $('#yes').onclick = () => record(c, true, given); $('#no').onclick = () => record(c, false, given);
    } else {
      ctl.innerHTML = `<div class="result ${ok ? 'good' : 'bad'}">${ok ? '<b>Correct.</b>' : `<b>Not this time.</b>${given ? ` You wrote: <i>${esc(given)}</i>` : ''}`}</div>
      <div class="row" style="margin-top:10px">${ok ? '' : '<button class="btn" id="fix">Actually, I got it right</button>'}<button class="btn gold grow" id="nx">Next</button></div>`;
      $('#nx').onclick = () => record(c, ok, given);
      const f = $('#fix'); if (f) f.onclick = () => record(c, true, given);
    }
  }
  function record(c, ok, given) {
    res.push({ c, ok, given }); day().ex++; save(); addXP(ok ? 3 : 1); i++; show();
  }
  function finish() {
    const right = res.filter((r) => r.ok).length;
    const best = S.ex[l.id]; if (!best || right > best.right) S.ex[l.id] = { right, total: list.length }; save();
    const txt = `${lbl(l)} - Exercises\n` + res.map((r, k) => `${k + 1}. ${r.c.front.replace(/\*/g, '')}\n   ${r.given || '(done in my notebook)'} ${r.ok ? '✔' : '✘'}`).join('\n');
    view.innerHTML = `<section class="card" style="text-align:center"><div class="score">${right}/${list.length}</div><p class="muted">${right === list.length ? 'All correct. Excellent.' : right >= list.length * 0.7 ? 'Very good. Review the ones you missed.' : 'Let\'s review calmly and try again.'}</p></section>
    <section class="card">${res.map((r, k) => `<div style="padding:8px 0;border-top:1px solid var(--line)"><span class="pill ${r.ok ? 'g' : ''}">${r.ok ? 'correct' : 'review'}</span> ${md(r.c.front)}<div class="tiny" style="margin-top:4px">${md(r.c.back)}</div></div>`).join('')}</section>
    <div class="grid2"><button class="btn" id="again">Do it again</button><button class="btn gold" id="cp">${icon('copy')} Copy for the Lieutenant</button></div>`;
    $('#again').onclick = () => { i = 0; res.length = 0; show(); };
    $('#cp').onclick = () => copyText(txt);
  }
  show(); return 'aulas';
});

// TESTE
route(/^#\/teste\/(\w+)$/, (k) => {
  const t = C.tests[k]; if (!t) { location.hash = '#/testes'; return; }
  head(t.name, '#/testes');
  let i = 0, right = 0;
  function show() {
    if (i >= t.qs.length) {
      const b = S.tests[k]; if (!b || right > b.best) S.tests[k] = { best: right, date: today() }; day().tests = (day().tests || 0) + 1; save(); addXP(20, 'test finished');
      view.innerHTML = `<section class="card" style="text-align:center"><div class="tiny">${esc(t.name).toUpperCase()}</div><div class="score" style="margin:8px 0">${right}/${t.qs.length}</div><p class="muted">${Math.round(100 * right / t.qs.length)}% correct</p></section><div class="grid2"><button class="btn" id="again">Do it again</button><a class="btn gold" href="#/testes">Back</a></div>`;
      $('#again').onclick = () => { i = 0; right = 0; show(); };
      return;
    }
    const q = t.qs[i];
    view.innerHTML = `<div class="row between tiny" style="margin-bottom:8px"><span>${esc(q.sec)}</span><span>${i + 1} of ${t.qs.length}</span></div>
    <div class="bar" style="margin-bottom:14px"><i style="width:${Math.round(100 * i / t.qs.length)}%"></i></div>
    <section class="card"><div class="tiny" style="margin-bottom:6px">${esc(q.instr)}</div><div style="font-family:var(--serif);font-size:20px">${q.q || ''}</div>
    ${q.opts.map((o, j) => `<button class="opt" data-j="${j}"><b>${'ABCD'[j]})</b> ${esc(o)}</button>`).join('')}<div id="why"></div></section><div id="nx"></div>`;
    view.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
      const j = +b.dataset.j; const ok = j === q.a; if (ok) right++;
      view.querySelectorAll('.opt').forEach((x) => { x.disabled = true; if (+x.dataset.j === q.a) x.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      $('#why').innerHTML = `<div class="result ${ok ? 'good' : 'bad'}">${ok ? '<b>Correct.</b> ' : '<b>Answer: ' + 'ABCD'[q.a] + '.</b> '}${esc(q.why)}</div>`;
      $('#nx').innerHTML = `<button class="btn gold block">${i + 1 < t.qs.length ? 'Next' : 'See result'}</button>`;
      $('#nx button').onclick = () => { i++; show(); };
    }));
  }
  show(); return 'aulas';
});

// LINHAS
route(/^#\/linhas$/, () => {
  head('Texts to copy', '#/hoje');
  view.innerHTML = tela('linhas', 'Lines') + `<p class="muted" style="margin:0 4px 12px">A folder with each lesson's text in numbered lines. Copy them by hand and tick each line when you finish it.</p><div class="list">${C.lessons.slice().reverse().map((l) => {
    const n = l.lines.length, d = linesDone(l);
    return lessonItem(l, `#/linhas/${l.id}`, `${d} of ${n} lines${d === n ? ' · complete' : ''}`);
  }).join('')}</div>`;
  return 'linhas';
});
route(/^#\/linhas\/(\w+)$/, (id) => {
  const l = lesson(id); if (!l) { location.hash = '#/linhas'; return; }
  head(`Lines · ${lbl(l)}`, '#/linhas');
  const st = (S.lines[l.id] ||= []);
  function paint() {
    const d = st.filter(Boolean).length;
    $('#lcount').textContent = `${d} of ${l.lines.length}`; $('#lbar').style.width = Math.round(100 * d / l.lines.length) + '%';
  }
  view.innerHTML = `<section class="card"><div class="row between"><div><div class="tiny">Text to copy</div><h3 style="margin:2px 0">${esc(l.title)}</h3></div><b id="lcount"></b></div><div class="bar green" style="margin-top:10px"><i id="lbar"></i></div></section>
  <section class="card"><ul class="lines">${l.lines.map((x, i) => `<li data-i="${i}" class="${st[i] ? 'on' : ''}"><span class="n">${i + 1}</span><span class="tx">${esc(x)}</span><span class="chk ${st[i] ? 'on' : ''}">${st[i] ? icon('check') : ''}</span></li>`).join('')}</ul></section>
  <div class="grid2"><a class="btn gold" href="${esc(fileHref(`pdf/${l.id}-linhas.pdf`, `${lbl(l)} - lines.pdf`))}">${icon('pdf')} PDF to print</a><button class="btn" id="reset">Start over</button></div>
  <p class="tiny" style="text-align:center;margin-top:12px">Hard day? Minimum: 5 lines. Never zero.</p>`;
  view.querySelectorAll('.lines li').forEach((li) => (li.onclick = () => {
    const i = +li.dataset.i; st[i] = !st[i]; li.classList.toggle('on', st[i]);
    const c = li.querySelector('.chk'); c.classList.toggle('on', st[i]); c.innerHTML = st[i] ? icon('check') : '';
    if (st[i]) { day().lines++; addXP(2); } save(); paint();
    if (st[i] && st.filter(Boolean).length === l.lines.length) addXP(15, 'all lines copied');
  }));
  $('#reset').onclick = () => { if (confirm('Untick all the lines of this lesson?')) { S.lines[l.id] = []; save(); go(); } };
  paint(); return 'linhas';
});

// FALAR
let rec = null, mediaRec = null;
// Página dentro do Claude: no Safari e em todo navegador do iPhone/iPad (WebKit) o reconhecimento não abre num quadro embutido.
const naPagina = !!(window.claude && window.claude.use);
const soTeclado = () => naPagina && (!Speech.supported() || !/Chrome\//.test(navigator.userAgent));
route(/^#\/falar$/, () => {
  head('Speak', '#/hoje');
  const ok = Speech.supported();
  view.innerHTML = tela('falar', 'Speak') + `<section class="card"><h3>How it works</h3><p class="muted" style="margin:0">Listen to the sentence, then ${soTeclado() ? 'tap the box and <b>say it with the microphone on your keyboard</b>.' : '<b>hold the red button</b> while you repeat it out loud, and let go when you finish.'} Words turn <span style="color:var(--green)">green</span> when they were understood, <span style="color:var(--amber)">yellow</span> when they were close and <span style="color:var(--red)">red</span> when they were not understood. Then you get tips. <b>In the app on the Home Screen</b>, use the keyboard dictation box under the sentence: tap it, tap the microphone on the keyboard and say the sentence.</p>
  <p class="tiny" style="margin-bottom:0">Recognition shows which words were understood. It does not measure each sound exactly, so use the tips and the slow audio as a guide.${ok || soTeclado() ? '' : ' <b>This device does not offer speech recognition here:</b> you can record your voice and compare it with the audio.'}</p></section>
  <div class="list">${C.lessons.slice().reverse().map((l) => {
    const s = S.said[l.id] || {}; const n = Object.keys(s).length;
    return lessonItem(l, `#/falar/${l.id}/1`, `${n} of ${l.units.length} sentences practiced`);
  }).join('')}</div>`;
  return 'falar';
});
route(/^#\/falar\/(\w+)\/(\d+)$/, (id, nStr) => {
  const l = lesson(id); if (!l) { location.hash = '#/falar'; return; }
  const n = Math.max(1, Math.min(l.units.length, +nStr)); const i = n - 1;
  head(`Speak · ${lbl(l)}`, '#/falar');
  const best = (S.said[l.id] ||= {});
  const target = l.units[i][0];
  view.innerHTML = `
  <div class="units" style="margin-bottom:12px">${l.units.map((_, k) => `<button data-k="${k + 1}" class="${k === i ? 'on' : ''} ${best[k] >= 80 ? 'g' : best[k] !== undefined ? 'a' : ''}">${k + 1}</button>`).join('')}</div>
  <section class="card say-card">
    <div class="tiny">Sentence ${n} of ${l.units.length}</div>
    <div class="target">${esc(target)}</div>
    <div class="grid2"><button class="btn" id="hear">${icon('ear')} Listen</button><button class="btn" id="slow">${icon('slow')} Slow</button></div>
    <button class="btn rec block hold" id="talk" style="margin-top:10px;min-height:64px">${icon('mic')} Hold to speak</button>
    <div id="live" class="heard" style="min-height:22px;margin-top:8px;text-align:center"></div>
    <div id="diag" class="tiny" style="text-align:center;opacity:.7;margin-top:4px"></div>
    <div class="dict" id="dictbox">
      <div class="tiny" id="dicthint"><b>Or use the keyboard dictation:</b> tap the box, then tap the microphone on the keyboard and say the sentence. Set the keyboard to English first (globe key).</div>
      <input type="text" id="dict" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" inputmode="text" lang="en" placeholder="Tap here, then the keyboard mic">
      <button class="btn gold block" id="dcheck">Check what I said</button>
    </div>
  </section>
  <div id="out"></div>
  <div class="grid2"><a class="btn" href="#/falar/${l.id}/${Math.max(1, n - 1)}">Previous</a><a class="btn gold" href="#/falar/${l.id}/${Math.min(l.units.length, n + 1)}">Next ${icon('next')}</a></div>`;
  view.querySelectorAll('.units button').forEach((b) => (b.onclick = () => { location.hash = `#/falar/${l.id}/${b.dataset.k}`; }));
  $('#hear').onclick = () => playUnit(l, i, false);
  $('#slow').onclick = () => playUnit(l, i, true);
  const talk = $('#talk'), live = $('#live'), out = $('#out'), diag = $('#diag');
  const useRecognition = () => Speech.supported() && !S.noRecognition;
  const idleLabel = () => (useRecognition() ? `${icon('mic')} Hold to speak` : `${icon('mic')} Hold to record`);
  talk.innerHTML = idleLabel();
  // Keyboard dictation: works in the home-screen app, where the iPhone blocks speech recognition.
  const dict = $('#dict'), dbox = $('#dictbox');
  const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  if (standalone || !useRecognition()) dbox.classList.add('main');
  const checkDict = () => {
    clearTimeout(quieto);
    const t = dict.value.trim();
    if (!t) { dict.focus(); live.textContent = 'The box is empty. Tap it, then the microphone on the keyboard, and say the sentence.'; return; }
    dict.blur(); player.pause();
    showResult(Speech.check(target, [t]));
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  $('#dcheck').onclick = checkDict;
  dict.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); checkDict(); } });
  // Com o ditado, corrige sozinho quando a frase inteira chegou e ele parou de falar.
  let quieto = null;
  dict.addEventListener('input', () => {
    clearTimeout(quieto);
    const n = Speech.heardWords(dict.value).length, alvo = Speech.heardWords(target).length;
    if (n >= alvo * 0.9) quieto = setTimeout(() => { if (dict.isConnected && dict.value.trim()) checkDict(); }, 1800);
  });
  dict.addEventListener('focus', () => { dict.value = ''; out.innerHTML = ''; live.textContent = ''; });
  // Hold the button while speaking, let go when finished.
  let holding = false, downAt = 0, steps = [], shortTap = false;
  const HOLD_MSG = 'Keep holding the button while you say the sentence, and let go when you finish.';
  const note = (t) => { steps.push(t); diag.textContent = steps.join(' → '); };
  talk.oncontextmenu = (e) => e.preventDefault();
  talk.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    try { talk.setPointerCapture(e.pointerId); } catch {}
    if (holding) return;
    holding = true; shortTap = false; downAt = Date.now(); steps = []; diag.textContent = '';
    if (useRecognition()) recognize(); else record();
  });
  const release = () => {
    if (!holding) return;
    holding = false;
    const short = (shortTap = Date.now() - downAt < 500);
    if (rec) { try { rec.stop(); } catch {} }
    if (mediaRec && mediaRec.state === 'recording') mediaRec.stop();
    if (short) live.textContent = HOLD_MSG;
  };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => talk.addEventListener(ev, release));

  const micState = async () => { try { const p = await Promise.race([window.claude.use('permissions'), new Promise((ok) => setTimeout(ok, 4000, null))]); return p ? await p.state('speech') : null; } catch { return null; } };
  function semMic() {
    if (!talk.isConnected) return;
    talk.style.display = 'none'; diag.textContent = ''; dbox.classList.add('main');
    $('#dicthint').innerHTML = '<b>1.</b> Tap the box. <b>2.</b> Keyboard in English (globe key). <b>3.</b> Tap the keyboard microphone and say the whole sentence. The score comes by itself when you finish.';
    dict.placeholder = 'Tap here and speak'; live.textContent = '';
  }
  if (naPagina) { if (soTeclado()) semMic(); else micState().then((s) => { if (s === 'unavailable') semMic(); }); }
  async function negado() {
    const s = await micState();
    if (s === 'unavailable' || s === null) return semMic();
    dbox.classList.add('main');
    live.textContent = 'Allow the microphone when the page asks. The page reloads once: then hold the red button again. If you said no, use the keyboard microphone below.';
  }

  function toRecording(msg) {
    if (naPagina) return semMic();
    S.noRecognition = true; save();
    live.innerHTML = msg; dbox.classList.add('main');
    talk.classList.remove('live'); talk.innerHTML = idleLabel();
  }
  function recognize() {
    if (rec) { try { rec.abort(); } catch {} rec = null; }
    player.pause();
    out.innerHTML = '';
    talk.classList.add('live'); talk.innerHTML = `${icon('mic')} Listening... let go when done`; live.textContent = 'Speak now';
    try {
      let me = null;
      me = rec = Speech.listen({
        hold: true, maxMs: 30000,
        onStatus: note,
        onInterim: (t) => { live.textContent = t; },
        onFinal: (alts) => showResult(Speech.check(target, alts)),
        onError: (err) => {
          if (err === 'no-speech') live.textContent = shortTap ? HOLD_MSG : "I didn't hear anything. Hold the button, wait half a second, say the whole sentence, then let go.";
          else if (err === 'service-not-allowed') toRecording('Speech recognition does not work in this mode on the iPhone. To see what you said, use the keyboard dictation box below. The red button now records your voice so you can compare it with the model.');
          else if (err === 'not-allowed' && naPagina) negado();
          else if (err === 'not-allowed') live.innerHTML = 'The microphone or speech recognition is not allowed. On the iPhone: Settings > Apps > Safari > Microphone, and Settings > Privacy & Security > Speech Recognition.';
          else if (err === 'audio-capture') live.textContent = 'The microphone is busy or not available. Close other apps that use it and try again.';
          else if (err === 'network') live.textContent = 'Speech recognition needs internet. Check your connection and try again.';
          else live.textContent = 'Speech recognition failed (' + err + '). Try again.';
        },
        onEnd: () => { if (rec !== me) return; rec = null; talk.classList.remove('live'); talk.innerHTML = idleLabel(); },
      });
      note('start sent');
    } catch (e) {
      rec = null; note('start failed: ' + (e && (e.name || e.message) || e));
      toRecording('This device did not allow speech recognition. Use the keyboard dictation box below to see what you said. The red button now records your voice.');
    }
  }
  function showResult(r) {
    live.textContent = '';
    const tips = Speech.tips(r.words, l.say);
    const label = r.score >= 90 ? 'Excellent' : r.score >= 75 ? 'Very good' : r.score >= 50 ? 'Almost there' : 'Let\'s try again';
    const col = r.score >= 75 ? 'var(--green)' : r.score >= 50 ? 'var(--amber)' : 'var(--red)';
    out.innerHTML = `<section class="card"><div class="row"><div class="score" style="color:${col}">${r.score}</div><div><b>${label}</b><div class="tiny">out of 100</div></div></div>
    <div class="chips">${r.words.map((w) => `<span class="chip ${w.st}">${esc(w.w)}${(w.st === 'close' || w.st === 'miss') && w.heard ? `<small>heard: ${esc(w.heard)}</small>` : ''}</span>`).join('')}</div>
    <div class="heard">I heard: “${esc(r.heard)}”</div>
    ${tips.length ? `<ul class="tips">${tips.map((t) => `<li>${t}</li>`).join('')}</ul>` : ''}</section>`;
    const prev = best[i]; if (prev === undefined || r.score > prev) best[i] = r.score;
    day().said++; save(); addXP(r.score >= 75 ? 5 : 2, r.score >= 75 ? 'good pronunciation' : 'practiced');
    view.querySelector(`.units button[data-k="${n}"]`)?.classList.add(best[i] >= 80 ? 'g' : 'a');
  }
  async function record() {
    if (mediaRec && mediaRec.state === 'recording') { mediaRec.stop(); return; }
    note('recording');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') { live.textContent = 'This device does not allow recording here.'; return; }
    try {
      player.pause();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks = []; mediaRec = new MediaRecorder(stream);
      mediaRec.ondataavailable = (e) => chunks.push(e.data);
      mediaRec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop()); talk.classList.remove('live'); talk.innerHTML = idleLabel();
        const url = URL.createObjectURL(new Blob(chunks, { type: mediaRec.mimeType }));
        out.innerHTML = `<section class="card"><h3>Compare</h3><p class="muted">Listen to your voice, then to the model. Pay attention to word endings, “th” and “-ed”.</p><audio controls src="${url}" style="width:100%"></audio><div class="grid2" style="margin-top:10px"><button class="btn" id="m1">${icon('ear')} Model</button><button class="btn" id="m2">${icon('slow')} Model slow</button></div></section>`;
        $('#m1').onclick = () => playUnit(l, i, false); $('#m2').onclick = () => playUnit(l, i, true);
        if (best[i] === undefined) best[i] = 0; day().said++; save(); addXP(2, 'practiced');
      };
      mediaRec.start(); talk.classList.add('live'); talk.innerHTML = `${icon('mic')} Recording... let go when done`;
      if (!holding) mediaRec.stop(); // let go before the microphone opened
    } catch { live.textContent = 'The microphone was not allowed.'; }
  }
  return 'falar';
});

// CONSISTENCY: um quadradinho por dia, 16 semanas, só do que ficou registrado (Carlos, 29/12/2026)
const MESES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], SEMANA = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
function feitoNoDia(k) {
  const g = S.log[k] || {}, m = Object.entries(g.marks || {}).filter((x) => x[1]).map((x) => x[0].split(':')[1]), r = [];
  if (g.listened?.length || m.includes('listen')) r.push('Listening');
  if (g.lines || m.includes('lines') || m.includes('lines5')) r.push('Lines');
  if (g.ex || m.includes('ex') || m.includes('ex4')) r.push('Exercises');
  if (g.said || m.includes('say')) r.push('Speaking');
  if (g.cards || m.includes('review')) r.push('Review');
  if (g.ch || m.includes('challenge')) r.push('Writing');
  if (g.tests || Object.values(S.tests).some((t) => t.date === k)) r.push('Test');
  if (!r.length && g.xp > 0) r.push('Study');
  return r;
}
function constancia(el) {
  const mais = (k, n) => { const [a, m, d] = k.split('-').map(Number); return today(new Date(a, m - 1, d + n)); };
  const n = (k) => feitoNoDia(k).length; let esc = null;
  const pinta = (foco) => {
    const hoje = today(), [A, M, G] = hoje.split('-').map(Number); if (!esc || esc > hoje) esc = hoje;
    let mes = 0; for (let i = 1; i <= G; i++) if (n(hoje.slice(0, 8) + pad(i))) mes++;
    let seq = 0, k = n(hoje) ? hoje : mais(hoje, -1); while (n(k)) { seq++; k = mais(k, -1); }
    let best = 0, r = 0, ant = null; const dias = [...new Set([...Object.keys(S.log), ...Object.values(S.tests).map((t) => t.date)])].filter((x) => x && x <= hoje && n(x)).sort();
    for (const x of dias) { r = ant && mais(ant, 1) === x ? r + 1 : 1; ant = x; best = Math.max(best, r); }
    const ini = mais(hoje, -((new Date(A, M - 1, G).getDay() + 6) % 7) - 105);
    let g = '<span></span>', um = -1;
    for (let w = 0; w < 16; w++) { const m = +mais(ini, w * 7).slice(5, 7) - 1; g += `<span class="m">${m !== um && w < 15 ? MESES[m].slice(0, 3) : ''}</span>`; um = m; }
    for (let l = 0; l < 7; l++) { g += `<span>${['Mon', '', 'Wed', '', 'Fri', '', 'Sun'][l]}</span>`; for (let w = 0; w < 16; w++) { const x = mais(ini, w * 7 + l); g += x > hoje ? '<span></span>' : `<button type="button" data-k="${x}" data-n="${[0, 1, 1, 2, 2][n(x)] ?? 3}" aria-pressed="${x === esc}" tabindex="${x === esc ? 0 : -1}" aria-label="${MESES[+x.slice(5, 7) - 1]} ${+x.slice(8)}: ${feitoNoDia(x).join(', ') || 'nothing recorded'}"></button>`; } }
    const [ea, em, ed] = esc.split('-').map(Number), f = feitoNoDia(esc);
    el.innerHTML = `<h3>Consistency</h3><p class="lema" lang="la">Nulla dies sine linea</p><p class="trad">No day without a line</p>
    <div class="nums"><div><b>${mes} <i>of</i> ${G}</b><span>days in ${MESES[M - 1]}</span></div><div><b>${seq}</b><span>${seq === 1 ? 'day' : 'days'} in a row</span></div><div><b>${best}</b><span>best streak</span></div></div>
    <div class="grade" role="group" aria-label="Consistency, one square per day">${g}</div>
    <div class="leg"><span><i></i>none</span><span><i data-n="1"></i>1 or 2</span><span><i data-n="2"></i>3 or 4</span><span><i data-n="3"></i>5 or more</span></div>
    <div class="dia" aria-live="polite"><p>${esc === hoje ? 'Today, ' : ''}${SEMANA[new Date(ea, em - 1, ed).getDay()]}, ${MESES[em - 1]} ${ed}</p><p>${f.length ? f.join(', ') : esc === hoje ? 'Nothing recorded yet.' : 'Nothing recorded.'}</p></div>`;
    if (foco) $('.grade [aria-pressed="true"]', el)?.focus();
  };
  el.onclick = (e) => {
    const g = e.target.closest('.grade'); if (!g) return; let b = e.target.closest('button');
    if (!b) { let p = 28; g.querySelectorAll('button').forEach((x) => { const q = x.getBoundingClientRect(), d = Math.hypot(e.clientX - q.left - q.width / 2, e.clientY - q.top - q.height / 2); if (d < p) { p = d; b = x; } }); }
    if (b) { esc = b.dataset.k; pinta(true); }
  };
  el.onkeydown = (e) => { const d = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!d || !e.target.closest('.grade')) return; const x = mais(esc, d); if (!el.querySelector(`[data-k="${x}"]`)) return; e.preventDefault(); esc = x; pinta(true); };
  pinta();
}

// REVISÃO
route(/^#\/revisao$/, () => {
  head('Review', '#/hoje');
  const counts = [1, 2, 3, 4].map((b) => C.cards.filter((c) => cardState(c).box === b).length);
  const due = dueCards();
  const dow = new Date().getDay();
  const plan = ['Sunday: boxes 1 and 3', 'Monday: box 1', 'Tuesday: boxes 1 and 2', 'Wednesday: box 1', 'Thursday: boxes 1 and 2', 'Friday: box 1', 'Saturday: boxes 1 and 2'][dow];
  const tags = [...new Set(C.cards.map((c) => c.tag))];
  view.innerHTML = tela('ceu', 'Review') + `
  <section class="hero" style="text-align:center"><div class="tiny" style="font-weight:600">Today's review</div><div class="score" style="margin:8px 0">${due.length}</div><div class="muted">${due.length ? 'cards waiting for you' : 'Nothing due today. Good work.'}</div>
  ${due.length ? '<a class="btn gold block" style="margin-top:14px" href="#/revisao/sessao">Start review</a>' : ''}</section>
  <div class="boxes" style="margin-bottom:14px">${counts.map((n, k) => `<div><b>${n}</b><span>${k < 3 ? 'Box ' + (k + 1) : 'Mastered'}</span></div>`).join('')}</div>
  <section class="card constancia" id="constancia"></section>
  <section class="card"><h3>How it works</h3><p class="muted" style="margin:0">Right answer: the card moves up one box. Wrong answer: it goes back to box 1. Box 1 every day, box 2 on Tuesday, Thursday and Saturday, box 3 on Sunday. Today: ${plan}.</p></section>
  <section class="card"><h3>Free practice</h3><p class="muted" style="margin-top:0">Practice any group without changing the boxes.</p><select id="tg" style="width:100%;min-height:44px;border-radius:12px;border:1px solid var(--line);padding:8px"><option value="">All cards (${C.cards.length})</option>${tags.map((t) => `<option value="${esc(t)}">${esc(tagLbl(t))}</option>`).join('')}</select><button class="btn block" style="margin-top:10px" id="free">Practice</button></section>
  <a class="item" href="#/progresso"><div class="grow"><div class="t">Progress</div><div class="s">${RANKS[rankOf(S.xp)][0]}, ${S.xp} XP</div></div></a>
  <a class="item" href="#/ajustes"><div class="grow"><div class="t">Settings</div><div class="s">${B?.estado().ligada && B.estado().erro ? esc(baseEstado()) : 'Offline use, saving in GitHub and key'}</div></div></a>`;
  constancia($('#constancia'));
  $('#free').onclick = () => { location.hash = '#/revisao/livre/' + encodeURIComponent($('#tg').value || 'todos'); };
  return 'revisao';
});
route(/^#\/revisao\/(sessao|livre\/(.+))$/, (kind, tagEnc) => {
  const free = kind.startsWith('livre');
  const tag = free ? decodeURIComponent(tagEnc) : null;
  const list = free ? shuffle(C.cards.filter((c) => tag === 'todos' || c.tag === tag)) : shuffle(dueCards());
  head(free ? 'Free practice' : 'Today\'s review', '#/revisao');
  let i = 0, right = 0;
  function show() {
    if (i >= list.length) {
      view.innerHTML = `<section class="card" style="text-align:center"><div class="score">${right}/${list.length}</div><p class="muted">${free ? 'Practice finished. The boxes did not change.' : 'Today\'s review is done.'}</p></section><a class="btn gold block" href="#/revisao">Back</a>`;
      if (!free && list.length) addXP(10, 'review finished');
      return;
    }
    const c = list[i], st = cardState(c);
    view.innerHTML = `<div class="row between tiny" style="margin-bottom:8px"><span>${esc(tagLbl(c.tag))} · ${st.box < 4 ? 'box ' + st.box : 'mastered'}</span><span>${i + 1} of ${list.length}</span></div>
    <div class="bar" style="margin-bottom:14px"><i style="width:${Math.round(100 * i / list.length)}%"></i></div>
    <section class="card flash">${md(c.front)}<div id="resp"></div></section><div id="ctl"></div>`;
    const ctl = $('#ctl');
    if (c.answer) {
      ctl.innerHTML = `<input type="text" id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type the answer"><div class="row" style="margin-top:10px"><button class="btn gold grow" id="ok">Check</button><button class="btn" id="skip">Show</button></div>`;
      const ans = $('#ans'); ans.focus();
      const v = (g) => done(g === null ? false : answerOk(c, g), g);
      $('#ok').onclick = () => v(ans.value); ans.onkeydown = (e) => { if (e.key === 'Enter') v(ans.value); };
      $('#skip').onclick = () => v(null);
    } else {
      openBox(ctl, (g) => {
        if (!g) return done(false, null);
        $('#resp').innerHTML = openAnswer(c, g);
        ctl.innerHTML = `<p class="muted" style="text-align:center">Compare it with your answer.</p><div class="grid2"><button class="btn" id="no">I got it wrong</button><button class="btn gold" id="yes">I got it right</button></div>`;
        $('#yes').onclick = () => next(c, true); $('#no').onclick = () => next(c, false);
      });
    }
  }
  function done(ok, given) {
    $('#resp').innerHTML = `<div class="back">${md(c0().back)}</div>`;
    $('#ctl').innerHTML = `<div class="result ${ok ? 'good' : 'bad'}">${ok ? '<b>Correct.</b>' : `<b>Not this time.</b>${given ? ` You wrote: <i>${esc(given)}</i>` : ''}`}</div><div class="row" style="margin-top:10px">${ok ? '' : '<button class="btn" id="fix">Actually, I got it right</button>'}<button class="btn gold grow" id="nx">Next</button></div>`;
    $('#nx').onclick = () => next(c0(), ok); const f = $('#fix'); if (f) f.onclick = () => next(c0(), true);
  }
  const c0 = () => list[i];
  function next(c, ok) {
    if (ok) right++;
    if (!free) gradeCard(c, ok);
    addXP(ok ? 3 : 1); i++; show();
  }
  show(); return 'revisao';
});


// PROGRESSO: os postos já alcançados
route(/^#\/progresso$/, () => {
  head('Progress', '#/revisao');
  const r = rankOf(S.xp), nx = RANKS[r + 1];
  const pct = nx ? Math.round(100 * (S.xp - RANKS[r][1]) / (nx[1] - RANKS[r][1])) : 100;
  view.innerHTML = `${luz('img/obra-ceu.jpg', 'Progress')}
  <section class="card" style="text-align:center"><h2>${RANKS[r][0]}</h2><div class="muted">${nx ? `${nx[1] - S.xp} XP to ${nx[0]}` : 'Highest rank'}</div><div class="bar" style="margin-top:12px"><i style="width:${pct}%"></i></div>
  <div class="stats"><div class="stat"><b>${streak()}</b><span>day streak</span></div><div class="stat"><b>${S.xp}</b><span>total XP</span></div><div class="stat"><b>${Object.keys(S.heardAudio).length}</b><span>texts heard</span></div></div></section>
  <section class="card"><h3>Ranks</h3><ul class="postos">${RANKS.map(([n, x], i) => `<li class="${i <= r ? 'foi' : ''}">${insignia(i)}<span class="n">${n}</span><span>${x} XP</span></li>`).join('')}</ul></section>
  <a class="btn block" href="#/ajustes">${icon('gear')} Offline use and settings</a>`;
  return 'hoje';
});

// AJUSTES
route(/^#\/ajustes$/, () => {
  head('Settings', '#/revisao');
  view.innerHTML = `
  <section class="card"><h3>Use offline</h3><p class="muted" style="margin-top:0">Downloads all the audio and PDFs to this device. Do it once on Wi-Fi.</p><button class="btn gold block" id="dlall">${icon('down')} Download everything</button><div class="bar" style="margin-top:10px"><i id="dlbar" style="width:0"></i></div><div class="tiny" id="dlmsg" style="margin-top:6px"></div></section>
  ${B ? `<section class="card"><h3>Save in GitHub</h3><p class="muted" style="margin-top:0">Your progress goes to your private folder and comes back on iPhone, iPad and computer. This device also keeps its own copy.</p><p id="bst" role="status" style="font-weight:600"></p>${B.estado().ligada ? '<div class="grid2"><button class="btn gold" id="bnow">Save now</button><button class="btn" id="bdel">Remove key</button></div>' : `<input type="password" id="bkey" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Key for saving" placeholder="github_pat_..." style="width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:1px solid var(--line, #ccc);font-size:16px"><button class="btn gold block" id="bsave" style="margin-top:10px">Save key and connect</button>`}</section>` : ''}
  <section class="card"><h3>Copy in a file</h3><p class="muted" style="margin-top:0">An extra copy of your progress. Importing a file adds to what is here and deletes nothing.</p><div class="grid2"><button class="btn" id="exp">Export</button><label class="btn" style="cursor:pointer">Import<input type="file" id="imp" accept="application/json" hidden></label></div></section>
  ${S.noRecognition ? '<section class="card"><h3>Speech recognition</h3><p class="muted" style="margin-top:0">It is off because it failed on this device. You can try it again.</p><button class="btn block" id="sron">Try speech recognition again</button></section>' : ''}
  <section class="card"><h3>Key for "Lesson done"</h3><p class="muted" style="margin-top:0">With this key, "Lesson done" unlocks the next lesson by itself. The key stays only on this device.</p><input type="password" id="ghkey" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="github_pat_..." style="width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:1px solid var(--line, #ccc);font-size:16px"><div class="grid2" style="margin-top:10px"><button class="btn gold" id="ghsave">Save key</button><button class="btn" id="ghdel">Remove key</button></div><div class="tiny" id="ghmsg" style="margin-top:6px"></div></section>
  <section class="card"><h3>Install on iPhone</h3><ol class="muted" style="margin:0;padding-left:20px"><li>Open this address in Safari.</li><li>Tap Share (the square with the arrow).</li><li>Tap “Add to Home Screen”.</li></ol></section>
  <section class="card"><h3>About</h3><p class="muted" style="margin:0">Lessons by Lieutenant Albu. Recorded voice: Kokoro (synthetic voice). ${C.lessons.length} lessons, ${C.cards.length} cards, ${Object.keys(C.tests).length} tests.</p></section>`;
  $('#ghmsg').textContent = localStorage.getItem(GH_KEY) ? 'A key is saved on this device.' : 'No key saved.';
  $('#ghsave').onclick = () => { const v = $('#ghkey').value.trim(); if (!/^(github_pat_|ghp_)/.test(v)) return toast('That does not look like a GitHub key'); localStorage.setItem(GH_KEY, v); $('#ghkey').value = ''; toast('Key saved'); go(); acharChave(); };
  $('#ghdel').onclick = () => { localStorage.removeItem(GH_KEY); toast('Key removed'); go(); };
  if (B) {
    const st = $('#bst'), pinta = () => { if (st.isConnected) st.textContent = baseEstado(); }; pinta(); basePinta = pinta;
    const bs = $('#bsave'), bn = $('#bnow'), bd = $('#bdel');
    const vai = async (p, b) => { b.disabled = true; st.textContent = 'Connecting...'; const r = await p; toast(r.ok ? 'Saved in GitHub' : 'Not saved in GitHub yet'); if (location.hash === '#/ajustes') go(); };
    if (bs) bs.onclick = () => { const v = $('#bkey').value.trim(); if (!/^(github_pat_|ghp_)/.test(v)) return toast('That does not look like a GitHub key'); vai(B.ligar(v), bs); };
    if (bn) bn.onclick = () => vai(B.sincronizar(), bn);
    if (bd) bd.onclick = () => { B.desligar(); toast('Key removed. Your progress stays here.'); go(); };
  }
  const sr = $('#sron'); if (sr) sr.onclick = () => { S.noRecognition = false; save(); toast('Turned back on'); go(); };
  $('#exp').onclick = () => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' }));
    a.download = `english-progress-${today()}.json`; a.click();
  };
  $('#imp').onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { const d = JSON.parse(await f.text()); if (typeof d.xp !== 'number') throw 0; juntaProgresso(d); save(); paintChip(); toast('Progress imported'); }
    catch { toast('Invalid file'); }
  };
  $('#dlall').onclick = async () => {
    const urls = [];
    C.lessons.forEach((l) => {
      urls.push(`pdf/${l.id}-aula.pdf`, `pdf/${l.id}-linhas.pdf`);
      if (!l.meta) return;
      urls.push(aud(l, 'full.mp3'), aud(l, 'lento.mp3'));
      l.units.forEach((_, i) => urls.push(aud(l, `u${u2(i)}.mp3`), aud(l, `u${u2(i)}s.mp3`)));
      l.vocab.forEach((_, i) => urls.push(aud(l, `w${u2(i)}.mp3`)));
    });
    Object.keys(C.tests).forEach((k) => urls.push(`pdf/teste-${k}.pdf`));
    const btn = $('#dlall'); btn.disabled = true; let ok = 0, fail = 0;
    for (let k = 0; k < urls.length; k++) {
      try { const r = await fetch(urls[k]); if (r.ok) { await r.arrayBuffer(); ok++; } else fail++; } catch { fail++; }
      $('#dlbar').style.width = Math.round(100 * (k + 1) / urls.length) + '%'; $('#dlmsg').textContent = `${k + 1} of ${urls.length}`;
    }
    btn.disabled = false;
    $('#dlmsg').textContent = fail ? `${ok} files downloaded, ${fail} failed. Try again with internet.` : `Done: ${ok} files saved on this device.`;
  };
  return 'hoje';
});

// ---------- versão nova ----------
// O app aberto pelo ícone volta da memória sem recarregar, e podia ficar dias na versão antiga.
// Ao voltar para a tela ele procura versão nova e recarrega sozinho, mas só numa tela sem nada escrito ou tocando.
// O progresso não depende disso: cada toque já fica guardado no aparelho.
function cuidaVersao() {
  const sw = navigator.serviceWorker, tinha = !!sw.controller; let nova = false, olhou = Date.now();
  const troca = () => {
    if (!nova || !/^(#\/(hoje|licao|aulas|exercicios|testes|linhas|falar|revisao|progresso|ajustes))?$/.test(location.hash) || !player.paused) return;
    if ([...view.querySelectorAll('input[type=text],input[type=password],textarea')].some((x) => x.value || x === document.activeElement)) return;
    nova = false; location.reload();
  };
  sw.addEventListener('controllerchange', () => { if (tinha) { nova = true; troca(); } });
  window.addEventListener('hashchange', troca);
  sw.register('sw.js', { updateViaCache: 'none' }).then((r) => {
    document.addEventListener('visibilitychange', () => { if (document.hidden) return; troca(); if (Date.now() - olhou > 60000) { olhou = Date.now(); r.update().catch(() => {}); } });
  }).catch(() => {});
}

// ---------- início ----------
async function start() {
  S = load();
  try {
    const r = await fetch('data/content.json', { cache: 'no-cache' });
    C = await r.json();
  } catch {
    view.innerHTML = '<p class="card">Could not load the lessons. Open the app once with internet.</p>'; return;
  }
  const latest = C.latest || C.lessons[C.lessons.length - 1].id;
  let novaAula = false;
  if (S.seenLatest && S.seenLatest !== latest && lesson(latest)) { S.current = latest; novaAula = true; }
  S.seenLatest = latest;
  if (!S.current || !lesson(S.current)) S.current = latest;
  if (typeof criarBase === 'function') {
    B = criarBase({ app: 'ingles', repo: 'carlosdesousancopy/base-apps', pasta: 'ingles', local: 'ingles-v1:base', arquivo: () => 'progresso.json', ...REGRAS });
    B.aoMudar(() => basePinta());
  }
  save();
  paintChip();
  apagarFotosAntigas();
  window.addEventListener('hashchange', go);
  go();
  B?.iniciar(); acharChave();
  if (novaAula) toast('New lesson from the Lieutenant: ' + lbl(currentLesson()));
  if ('serviceWorker' in navigator && location.protocol === 'https:') cuidaVersao();
}
start();
