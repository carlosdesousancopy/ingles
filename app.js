// Inglês: aulas do Tenente Albu, linhas para copiar, pronúncia e revisão em um app só.
'use strict';
const KEY = 'ingles-v1';
const $ = (s, el = document) => el.querySelector(s);
const view = $('#view');
const player = $('#player');
let C = null; // conteúdo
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
  try { await navigator.clipboard.writeText(txt); toast('Copiado'); }
  catch { const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); toast('Copiado'); }
}

// ---------- progresso ----------
const RANKS = [
  ['Recruta', 0], ['Soldado', 100], ['Cabo', 300], ['Terceiro-Sargento', 600], ['Segundo-Sargento', 1000],
  ['Primeiro-Sargento', 1500], ['Subtenente', 2200], ['Aspirante', 3000], ['Segundo-Tenente', 4000],
  ['Primeiro-Tenente', 5200], ['Capitão', 6600], ['Major', 8200],
];
function rankOf(xp) { let i = 0; while (i + 1 < RANKS.length && xp >= RANKS[i + 1][1]) i++; return i; }
function insignia(i) {
  let g = '';
  if (i === 0) g = '<circle cx="20" cy="20" r="6" fill="none" stroke="#f5b942" stroke-width="3"/>';
  else if (i <= 6) {
    const n = Math.min(i, 3);
    for (let k = 0; k < n; k++) { const y = 10 + k * 8; g += `<path d="M8 ${y + 8} L20 ${y} L32 ${y + 8}" fill="none" stroke="#f5b942" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`; }
    if (i >= 3) g += `<path d="M9 ${12 + n * 8 + 3} Q20 ${18 + n * 8 + 6} 31 ${12 + n * 8 + 3}" fill="none" stroke="#f5b942" stroke-width="3" stroke-linecap="round"/>`;
    if (i === 6) g = '<path d="M12 8h16l-8 10z M12 22h16l-8 10z" fill="#f5b942"/>';
  } else {
    const n = i - 6; // 1..5 estrelas
    const cols = Math.min(n, 3), rows = n > 3 ? 2 : 1;
    let k = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < (r === 0 ? cols : n - 3); c++, k++) {
      const w = r === 0 ? cols : n - 3; const x = 20 + (c - (w - 1) / 2) * 11; const y = rows === 1 ? 20 : 14 + r * 12;
      g += `<path transform="translate(${x - 5} ${y - 5}) scale(.42)" d="M12 1l3.2 6.6 7.3 1-5.3 5.1 1.3 7.2L12 17.5 5.5 21l1.3-7.2L1.5 8.6l7.3-1z" fill="#f5b942"/>`;
    }
  }
  return `<svg viewBox="0 0 40 40">${g}</svg>`;
}

function blank() { return { v: 1, xp: 0, current: null, minimal: false, log: {}, lines: {}, said: {}, heardAudio: {}, ch: {}, cards: {}, ex: {}, tests: {} }; }
function load() { try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { return blank(); } }
function save() { localStorage.setItem(KEY, JSON.stringify(S)); }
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
  if (!(S.log[today(d)]?.xp > 0)) d.setDate(d.getDate() - 1);
  while (S.log[today(d)]?.xp > 0) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function levelUp(i) {
  const el = document.createElement('div'); el.className = 'levelup';
  el.innerHTML = `<div class="box"><div class="insignia" style="margin:0 auto 12px;width:80px;height:80px">${insignia(i)}</div><div class="tiny" style="color:var(--gold2);font-weight:800;letter-spacing:1px">PROMOÇÃO</div><h2 style="margin:6px 0 4px">${RANKS[i][0]}</h2><p class="muted">Bom trabalho. Continue assim.</p><button class="btn gold block">Continuar</button></div>`;
  el.addEventListener('click', () => el.remove()); document.body.appendChild(el);
}
function paintChip() { const r = rankOf(S.xp); $('#xpchip').innerHTML = `${icon('star', 'style="width:14px;height:14px"')} ${S.xp} XP`; $('#xpchip').title = RANKS[r][0]; }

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
function answerOk(c, input) {
  if (!c.answer) return null;
  const v = Speech.norm(input);
  if (!v) return false;
  return c.answer.some((a) => Speech.norm(a) === v);
}

// ---------- aula atual ----------
function lesson(id) { return C.lessons.find((l) => l.id === id); }
function currentLesson() { return lesson(S.current) || C.lessons[C.lessons.length - 1]; }
function lessonCards(l) { return C.cards.filter((c) => l.tags.includes(c.tag)); }
function linesDone(l) { return (S.lines[l.id] || []).filter(Boolean).length; }
function aud(l, f) { return `audio/${l.id}/${f}`; }
const u2 = (i) => pad(i + 1);

// ---------- áudio ----------
const P = { lesson: null, mode: 'n', unit: null, rate: 1 };
function setMedia(title) {
  if (!('mediaSession' in navigator)) return;
  try {
    navigator.mediaSession.metadata = new MediaMetadata({ title, artist: 'Inglês · Tenente Albu', album: 'Aulas', artwork: [{ src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }] });
    navigator.mediaSession.setActionHandler('play', () => player.play());
    navigator.mediaSession.setActionHandler('pause', () => player.pause());
  } catch {}
}
function playFile(src, title) {
  player.src = src; player.playbackRate = 1; player.play().catch(() => toast('Toque de novo para tocar'));
  setMedia(title);
}
function playLesson(l, mode) {
  const same = P.lesson === l.id && P.mode === mode && P.unit === null && player.src.endsWith(mode === 'n' ? 'full.mp3' : 'lento.mp3');
  P.lesson = l.id; P.mode = mode; P.unit = null;
  if (same && player.paused) { player.play(); return; }
  if (same) { player.pause(); return; }
  playFile(aud(l, mode === 'n' ? 'full.mp3' : 'lento.mp3'), `${l.label}: ${l.title}${mode === 's' ? ' (devagar)' : ''}`);
}
function playUnit(l, i, slow) {
  P.lesson = l.id; P.unit = i; P.mode = slow ? 's' : 'n';
  playFile(aud(l, `u${u2(i)}${slow ? 's' : ''}.mp3`), `${l.label}: frase ${i + 1}`);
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
  d.listened.push(l.id); S.heardAudio[l.id] = true; save(); addXP(10, 'ouviu o texto');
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
  m.innerHTML = `<button class="play" style="width:40px;height:40px" id="mplay">${icon(player.paused ? 'play' : 'pause')}</button><div class="t">${esc(l.label)} · ${esc(l.title)}${P.mode === 's' ? ' · devagar' : ''}</div><a class="btn sm ghost" href="#/aula/${l.id}">Abrir</a>`;
  $('#mplay').onclick = () => (player.paused ? player.play() : player.pause());
}

// ---------- telas ----------
const routes = [];
function route(re, fn) { routes.push([re, fn]); }
function go() {
  const h = location.hash || '#/hoje';
  for (const [re, fn] of routes) {
    const m = h.match(re);
    if (m) {
      const tab = fn(...m.slice(1)) || 'hoje';
      document.querySelectorAll('#tabs a').forEach((a) => a.classList.toggle('on', a.dataset.tab === tab));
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

// HOJE
route(/^#\/hoje$/, () => {
  head('Inglês');
  const r = rankOf(S.xp), nx = RANKS[r + 1];
  const pct = nx ? Math.round(100 * (S.xp - RANKS[r][1]) / (nx[1] - RANKS[r][1])) : 100;
  const l = currentLesson(), d = day();
  const nLines = l.lines.length, lDone = linesDone(l);
  const due = dueCards().length;
  const exTot = lessonCards(l).length;
  const min = S.minimal;
  const items = min ? [
    [lDone >= 5, `Copiar 5 linhas`, `${Math.min(lDone, 5)} de 5`, `#/linhas/${l.id}`],
    [d.ex >= 4, `Exercícios 1 a 4`, `${Math.min(d.ex, 4)} de 4 feitos hoje`, `#/exercicio/${l.id}`],
  ] : [
    [d.listened.includes(l.id), 'Ouvir o texto inteiro', 'Normal ou devagar', `#/aula/${l.id}`],
    [lDone >= nLines, `Copiar as ${nLines} linhas à mão`, `${lDone} de ${nLines}`, `#/linhas/${l.id}`],
    [d.ex >= exTot && exTot > 0, 'Fazer os exercícios', `${Math.min(d.ex, exTot)} de ${exTot} hoje`, `#/exercicio/${l.id}`],
    [d.said >= 5, 'Falar 5 frases em voz alta', `${Math.min(d.said, 5)} de 5`, `#/falar/${l.id}/1`],
    [due === 0, 'Revisão do dia', due ? `${due} cartões esperando` : 'Nada pendente hoje', '#/revisao'],
    [!!S.ch[l.id], 'Escrever o desafio', S.ch[l.id] ? 'Escrito' : 'Duas frases suas', `#/aula/${l.id}#desafio`],
  ];
  const done = items.filter((x) => x[0]).length;
  const greet = (() => { const h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; })();
  view.innerHTML = `
  <section class="hero">
    <div class="rank"><div class="insignia">${insignia(r)}</div><div class="grow"><div class="hi">${greet}</div><div class="rk">${RANKS[r][0]}</div>
    <div class="bar"><i style="width:${pct}%"></i></div><div class="tiny" style="margin-top:4px">${nx ? `${S.xp} de ${nx[1]} XP para ${nx[0]}` : 'Posto máximo'}</div></div></div>
    <div class="stats"><div class="stat"><b>${streak()}</b><span>dias seguidos</span></div><div class="stat"><b>${d.xp}</b><span>XP hoje</span></div><div class="stat"><b>${done}/${items.length}</b><span>missão</span></div></div>
  </section>
  <section class="card">
    <div class="row between"><div><div class="tiny">AULA DE HOJE</div><h2 style="margin:2px 0">${esc(l.label)} · ${esc(l.title)}</h2><div class="muted" style="font-size:14px">${esc(l.theme)} · Murphy ${esc(l.murphy)}</div></div></div>
    <div class="bar green" style="margin:12px 0 4px"><i style="width:${Math.round(100 * done / items.length)}%"></i></div>
    <ul class="mission">${items.map(([ok, t, s, href]) => `<li><span class="chk ${ok ? 'on' : ''}">${ok ? icon('check') : ''}</span><a href="${href}"><div>${t}</div><div class="sub">${s}</div></a>${icon('next', 'style="width:18px;height:18px;color:var(--mute)"')}</li>`).join('')}</ul>
    <button class="btn ${done === items.length ? 'gold' : ''} block" id="report" style="margin-top:12px">${icon('copy')} Concluí a aula: avisar o Tenente</button>
    <label class="switch" style="margin-top:12px"><input type="checkbox" id="minimal" ${min ? 'checked' : ''}><div><b>Dia difícil</b><div class="tiny">Mínimo: copiar 5 linhas + exercícios 1 a 4. Nunca zero.</div></div></label>
  </section>
  <a class="btn block" href="#/ajustes">${icon('gear')} Baixar para usar sem internet e outros ajustes</a>`;
  $('#minimal').onchange = (e) => { S.minimal = e.target.checked; save(); go(); };
  $('#report').onclick = () => {
    const ex = S.ex[l.id];
    const txt = [`Tenente Albu, concluí a aula ${l.label}: ${l.title}.`,
      `Linhas copiadas: ${lDone} de ${nLines}.`,
      `Exercícios no app: ${ex ? `${ex.right} de ${ex.total} certos` : 'feitos no caderno'}.`,
      `Frases faladas hoje: ${d.said}. Revisão pendente: ${due} cartões.`,
      S.ch[l.id] ? `Challenge:\n${S.ch[l.id]}` : 'Challenge: ainda não escrito.',
      min ? 'Hoje foi dia difícil: fiz o mínimo.' : ''].filter(Boolean).join('\n');
    copyText(txt).then(() => toast('Copiado. Cole no chat do Tenente.'));
  };
  return 'hoje';
});

// AULAS (lista, exercícios e testes)
function seg(on) {
  return `<div class="seg"><button data-h="#/aulas" class="${on === 'a' ? 'on' : ''}">Aulas</button><button data-h="#/exercicios" class="${on === 'e' ? 'on' : ''}">Exercícios</button><button data-h="#/testes" class="${on === 't' ? 'on' : ''}">Testes</button></div>`;
}
function bindSeg() { view.querySelectorAll('.seg button[data-h]').forEach((b) => (b.onclick = () => { location.hash = b.dataset.h; })); }
function lessonItem(l, href, sub) {
  const isCur = l.id === currentLesson().id;
  return `<a class="item" href="${href}"><div class="badge">${esc(l.label.replace('Bloco 1 · ', 'B1 '))}</div><div class="grow"><div class="t">${esc(l.title)}</div><div class="s">${sub}</div></div>${isCur ? '<span class="pill a">hoje</span>' : ''}</a>`;
}
route(/^#\/aulas$/, () => {
  head('Aulas');
  view.innerHTML = seg('a') + `<div class="list">${C.lessons.slice().reverse().map((l) => lessonItem(l, `#/aula/${l.id}`, `${esc(l.theme)} · Murphy ${esc(l.murphy)}${S.heardAudio[l.id] ? ' · ouvida' : ''}`)).join('')}</div>`;
  bindSeg(); return 'aulas';
});
route(/^#\/exercicios$/, () => {
  head('Exercícios');
  view.innerHTML = seg('e') + `<p class="muted" style="margin:0 4px 12px">Os exercícios de cada aula do Tenente. Faça primeiro à mão no caderno, depois confira aqui.</p><div class="list">${C.lessons.slice().reverse().map((l) => {
    const n = lessonCards(l).length; const best = S.ex[l.id];
    return lessonItem(l, `#/exercicio/${l.id}`, `${n} exercícios${best ? ` · melhor: ${best.right} de ${best.total}` : ''}`);
  }).join('')}</div>`;
  bindSeg(); return 'aulas';
});
route(/^#\/testes$/, () => {
  head('Testes');
  view.innerHTML = seg('t') + Object.entries(C.tests).map(([k, t]) => {
    const b = S.tests[k];
    return `<a class="item" href="#/teste/${k}"><div class="badge">${t.qs.length}<br><small>questões</small></div><div class="grow"><div class="t">${esc(t.name)}</div><div class="s">${b ? `Melhor resultado: ${b.best} de ${t.qs.length}` : 'Ainda não feito'}</div></div></a>`;
  }).join('') + `<div class="dl">${Object.entries(C.tests).map(([k, t]) => `<a href="pdf/teste-${k}.pdf" download="${esc(t.name)}.pdf">${icon('pdf')}<div>${esc(t.name)}<small>PDF com gabarito</small></div></a>`).join('')}</div>`;
  bindSeg(); return 'aulas';
});

// AULA
route(/^#\/aula\/(\w+)(?:#(\w+))?$/, (id, anchor) => {
  const l = lesson(id); if (!l) { location.hash = '#/aulas'; return; }
  head(l.label, '#/aulas');
  const units = l.units.map(([u], i) => `<span class="u" data-i="${i}">${esc(u)}</span>`).join(' ');
  const hasAudio = !!l.meta;
  view.innerHTML = `
  <section class="card">
    <div class="tiny">${esc(l.theme).toUpperCase()} · MURPHY ${esc(l.murphy).toUpperCase()}</div>
    <h2 style="margin:4px 0 6px">${esc(l.title)}</h2>
    ${l.id === currentLesson().id ? '<span class="pill a">Aula de hoje</span>' : `<button class="btn sm" id="setcur">Estudar esta hoje</button>`}
  </section>
  ${l.steps.length ? `<section class="card"><h3>Ordem do dia</h3><ol style="margin:0;padding-left:20px">${l.steps.map((s) => `<li style="margin:6px 0">${s}</li>`).join('')}</ol></section>` : ''}
  <section class="card">
    ${hasAudio ? `<div class="player"><button class="play" data-play="n" data-l="${l.id}" aria-label="Tocar normal"></button><div class="prog"><div class="bar"><i id="pbar" style="width:0"></i></div><div class="tiny" style="margin-top:6px">Toque numa frase para ouvir só ela</div></div>
      <div class="speed"><button class="btn sm" data-play="s" data-l="${l.id}" aria-label="Tocar devagar"></button><span class="tiny" style="align-self:center">devagar</span></div></div><hr>` : '<p class="tiny">Áudio desta aula ainda não foi gerado.</p>'}
    <div class="reading">${units}</div>
  </section>
  <div class="sec-title">Palavras</div>
  <section class="card vocab">${l.vocab.map(([w, m], i) => `<div class="v"><button class="icon-btn" data-w="${i}" aria-label="Ouvir ${esc(w)}">${icon('ear')}</button><b>${esc(w)}</b><span>${esc(m)}</span></div>`).join('')}</section>
  <div class="say"><b>Say it:</b> ${esc(l.say)}</div>
  <div class="sec-title">Gramática</div>
  <section class="card gram">${l.gram}</section>
  <div class="sec-title" id="desafio">Desafio</div>
  <section class="card">
    <p style="margin-top:0">${l.ch}</p>
    <textarea id="chtext" placeholder="Write here...">${esc(S.ch[l.id] || '')}</textarea>
    <div class="row wrap" style="margin-top:10px"><button class="btn gold grow" id="chsave">Salvar</button><button class="btn grow" id="chcopy">${icon('copy')} Copiar para o Tenente</button></div>
  </section>
  <div class="grid2" style="margin-bottom:14px"><a class="btn" href="#/linhas/${l.id}">${icon('pen')} Linhas</a><a class="btn" href="#/exercicio/${l.id}">${icon('book')} Exercícios</a><a class="btn" href="#/falar/${l.id}/1">${icon('mic')} Falar</a><a class="btn" href="#/revisao">${icon('cards')} Revisão</a></div>
  <div class="sec-title">Baixar</div>
  <div class="dl">
    <a href="pdf/${l.id}-aula.pdf" download="${esc(l.label)} - aula.pdf">${icon('pdf')}<div>Aula em PDF<small>texto, gramática, exercícios</small></div></a>
    <a href="pdf/${l.id}-linhas.pdf" download="${esc(l.label)} - linhas.pdf">${icon('pen')}<div>Linhas em PDF<small>para copiar à mão</small></div></a>
    ${hasAudio ? `<a href="${aud(l, 'full.mp3')}" download="${esc(l.label)} - texto.mp3">${icon('music')}<div>Áudio MP3<small>velocidade normal</small></div></a>
    <a href="${aud(l, 'lento.mp3')}" download="${esc(l.label)} - texto devagar.mp3">${icon('slow')}<div>Áudio MP3<small>devagar</small></div></a>` : ''}
  </div>`;
  const sc = $('#setcur'); if (sc) sc.onclick = () => { S.current = l.id; save(); toast('Esta é a aula de hoje'); go(); };
  view.querySelectorAll('[data-play]').forEach((b) => (b.onclick = () => playLesson(l, b.dataset.play)));
  if (hasAudio) view.querySelectorAll('.reading .u').forEach((s) => (s.onclick = () => { playUnit(l, +s.dataset.i, P.mode === 's'); document.querySelectorAll('.reading .u').forEach((e) => e.classList.toggle('cur', e === s)); }));
  view.querySelectorAll('[data-w]').forEach((b) => (b.onclick = () => { P.unit = -1; P.lesson = l.id; playFile(aud(l, `w${u2(+b.dataset.w)}.mp3`), l.vocab[+b.dataset.w][0]); }));
  $('#chsave').onclick = () => {
    const v = $('#chtext').value.trim(); const had = !!S.ch[l.id]; S.ch[l.id] = v; save();
    if (v && !had) { day().ch = true; addXP(10, 'desafio escrito'); } else toast('Salvo');
  };
  $('#chcopy').onclick = () => { const v = $('#chtext').value.trim(); if (!v) return toast('Escreva primeiro'); copyText(`${l.label} - Challenge\n${v}`); };
  if (anchor) setTimeout(() => document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth' }), 50);
  return 'aulas';
});

// EXERCÍCIOS de uma aula
route(/^#\/exercicio\/(\w+)$/, (id) => {
  const l = lesson(id); if (!l) { location.hash = '#/exercicios'; return; }
  head(`Exercícios · ${l.label}`, `#/exercicios`);
  const list = lessonCards(l); let i = 0; const res = [];
  if (!list.length) { view.innerHTML = '<p class="muted">Esta aula não tem exercícios no app.</p>'; return 'aulas'; }
  function show() {
    if (i >= list.length) return finish();
    const c = list[i];
    view.innerHTML = `<div class="row between tiny" style="margin-bottom:8px"><span>${i + 1} de ${list.length}</span><span>${res.filter((r) => r.ok).length} certos</span></div>
    <div class="bar green" style="margin-bottom:14px"><i style="width:${Math.round(100 * i / list.length)}%"></i></div>
    <section class="card flash">${md(c.front)}<div id="back"></div></section>
    <div id="ctl"></div>`;
    const ctl = $('#ctl');
    if (c.answer) {
      ctl.innerHTML = `<input type="text" id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Sua resposta"><div class="row" style="margin-top:10px"><button class="btn gold grow" id="ok">Verificar</button><button class="btn" id="skip">Não sei</button></div>`;
      const ans = $('#ans'); ans.focus();
      const verify = (given) => {
        const ok = given === null ? false : answerOk(c, given);
        reveal(c, ok, given || '');
      };
      $('#ok').onclick = () => verify(ans.value); ans.onkeydown = (e) => { if (e.key === 'Enter') verify(ans.value); };
      $('#skip').onclick = () => verify(null);
    } else {
      ctl.innerHTML = `<button class="btn gold block" id="show">Mostrar resposta</button>`;
      $('#show').onclick = () => reveal(c, null, '');
    }
  }
  function reveal(c, ok, given) {
    $('#back').innerHTML = `<div class="back">${md(c.back)}</div>`;
    const ctl = $('#ctl');
    if (ok === null) {
      ctl.innerHTML = `<p class="muted" style="text-align:center">Compare com o que você escreveu no caderno.</p><div class="grid2"><button class="btn" id="no">Errei</button><button class="btn gold" id="yes">Acertei</button></div>`;
      $('#yes').onclick = () => record(c, true, given); $('#no').onclick = () => record(c, false, given);
    } else {
      ctl.innerHTML = `<div class="result ${ok ? 'good' : 'bad'}">${ok ? '<b>Certo.</b>' : `<b>Não foi dessa vez.</b>${given ? ` Você escreveu: <i>${esc(given)}</i>` : ''}`}</div>
      <div class="row" style="margin-top:10px">${ok ? '' : '<button class="btn" id="fix">Na verdade acertei</button>'}<button class="btn gold grow" id="nx">Próximo</button></div>`;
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
    const txt = `${l.label} - Exercises\n` + res.map((r, k) => `${k + 1}. ${r.c.front.replace(/\*/g, '')}\n   ${r.given || '(feito no caderno)'} ${r.ok ? '✔' : '✘'}`).join('\n');
    view.innerHTML = `<section class="card" style="text-align:center"><div class="score">${right}/${list.length}</div><p class="muted">${right === list.length ? 'Tudo certo. Excelente.' : right >= list.length * 0.7 ? 'Muito bom. Revise os que errou.' : 'Vamos revisar com calma e tentar de novo.'}</p></section>
    <section class="card">${res.map((r, k) => `<div style="padding:8px 0;border-top:1px solid var(--line)"><span class="pill ${r.ok ? 'g' : ''}">${r.ok ? 'certo' : 'revisar'}</span> ${md(r.c.front)}<div class="tiny" style="margin-top:4px">${md(r.c.back)}</div></div>`).join('')}</section>
    <div class="grid2"><button class="btn" id="again">Fazer de novo</button><button class="btn gold" id="cp">${icon('copy')} Copiar para o Tenente</button></div>`;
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
      const b = S.tests[k]; if (!b || right > b.best) S.tests[k] = { best: right, date: today() }; save(); addXP(20, 'teste concluído');
      view.innerHTML = `<section class="card" style="text-align:center"><div class="tiny">${esc(t.name).toUpperCase()}</div><div class="score" style="margin:8px 0">${right}/${t.qs.length}</div><p class="muted">${Math.round(100 * right / t.qs.length)}% de acerto</p></section><div class="grid2"><button class="btn" id="again">Fazer de novo</button><a class="btn gold" href="#/testes">Voltar</a></div>`;
      $('#again').onclick = () => { i = 0; right = 0; show(); };
      return;
    }
    const q = t.qs[i];
    view.innerHTML = `<div class="row between tiny" style="margin-bottom:8px"><span>${esc(q.sec)}</span><span>${i + 1} de ${t.qs.length}</span></div>
    <div class="bar" style="margin-bottom:14px"><i style="width:${Math.round(100 * i / t.qs.length)}%"></i></div>
    <section class="card"><div class="tiny" style="margin-bottom:6px">${esc(q.instr)}</div><div style="font-family:var(--serif);font-size:20px">${q.q || ''}</div>
    ${q.opts.map((o, j) => `<button class="opt" data-j="${j}"><b>${'ABCD'[j]})</b> ${esc(o)}</button>`).join('')}<div id="why"></div></section><div id="nx"></div>`;
    view.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
      const j = +b.dataset.j; const ok = j === q.a; if (ok) right++;
      view.querySelectorAll('.opt').forEach((x) => { x.disabled = true; if (+x.dataset.j === q.a) x.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      $('#why').innerHTML = `<div class="result ${ok ? 'good' : 'bad'}">${ok ? '<b>Certo.</b> ' : '<b>Resposta: ' + 'ABCD'[q.a] + '.</b> '}${esc(q.why)}</div>`;
      $('#nx').innerHTML = `<button class="btn gold block">${i + 1 < t.qs.length ? 'Próxima' : 'Ver resultado'}</button>`;
      $('#nx button').onclick = () => { i++; show(); };
    }));
  }
  show(); return 'aulas';
});

// LINHAS
route(/^#\/linhas$/, () => {
  head('Textos a serem copiados');
  view.innerHTML = `<p class="muted" style="margin:0 4px 12px">Uma pasta com o texto de cada aula em linhas numeradas. Copie à mão e marque cada linha que terminar.</p><div class="list">${C.lessons.slice().reverse().map((l) => {
    const n = l.lines.length, d = linesDone(l);
    return lessonItem(l, `#/linhas/${l.id}`, `${d} de ${n} linhas${d === n ? ' · completo' : ''}`);
  }).join('')}</div>`;
  return 'linhas';
});
route(/^#\/linhas\/(\w+)$/, (id) => {
  const l = lesson(id); if (!l) { location.hash = '#/linhas'; return; }
  head(`Linhas · ${l.label}`, '#/linhas');
  const st = (S.lines[l.id] ||= []);
  function paint() {
    const d = st.filter(Boolean).length;
    $('#lcount').textContent = `${d} de ${l.lines.length}`; $('#lbar').style.width = Math.round(100 * d / l.lines.length) + '%';
  }
  view.innerHTML = `<section class="card"><div class="row between"><div><div class="tiny">TEXTO A SER COPIADO</div><h3 style="margin:2px 0">${esc(l.title)}</h3></div><b id="lcount"></b></div><div class="bar green" style="margin-top:10px"><i id="lbar"></i></div></section>
  <section class="card"><ul class="lines">${l.lines.map((x, i) => `<li data-i="${i}" class="${st[i] ? 'on' : ''}"><span class="n">${i + 1}</span><span class="tx">${esc(x)}</span><span class="chk ${st[i] ? 'on' : ''}">${st[i] ? icon('check') : ''}</span></li>`).join('')}</ul></section>
  <div class="grid2"><a class="btn gold" href="pdf/${l.id}-linhas.pdf" download="${esc(l.label)} - linhas.pdf">${icon('pdf')} PDF para imprimir</a><button class="btn" id="reset">Recomeçar</button></div>
  <p class="tiny" style="text-align:center;margin-top:12px">Dia difícil? Mínimo: 5 linhas. Nunca zero.</p>`;
  view.querySelectorAll('.lines li').forEach((li) => (li.onclick = () => {
    const i = +li.dataset.i; st[i] = !st[i]; li.classList.toggle('on', st[i]);
    const c = li.querySelector('.chk'); c.classList.toggle('on', st[i]); c.innerHTML = st[i] ? icon('check') : '';
    if (st[i]) { day().lines++; addXP(2); } save(); paint();
    if (st[i] && st.filter(Boolean).length === l.lines.length) addXP(15, 'todas as linhas copiadas');
  }));
  $('#reset').onclick = () => { if (confirm('Desmarcar todas as linhas desta aula?')) { S.lines[l.id] = []; save(); go(); } };
  paint(); return 'linhas';
});

// FALAR
route(/^#\/falar$/, () => {
  head('Falar');
  const ok = Speech.supported();
  view.innerHTML = `<section class="card"><h3>Como funciona</h3><p class="muted" style="margin:0">Ouça a frase, toque em <b>Falar</b> e repita em voz alta. As palavras ficam <span style="color:var(--green)">verdes</span> quando foram entendidas, <span style="color:var(--amber)">amarelas</span> quando ficaram parecidas e <span style="color:var(--red)">vermelhas</span> quando não foram entendidas. Depois vêm dicas em português.</p>
  <p class="tiny" style="margin-bottom:0">O reconhecimento mostra quais palavras foram entendidas. Ele não mede cada som com exatidão, então use as dicas e o áudio devagar como guia.${ok ? '' : ' <b>Este aparelho não oferece reconhecimento de voz aqui:</b> você poderá gravar sua voz e comparar com o áudio.'}</p></section>
  <div class="list">${C.lessons.slice().reverse().map((l) => {
    const s = S.said[l.id] || {}; const n = Object.keys(s).length;
    return lessonItem(l, `#/falar/${l.id}/1`, `${n} de ${l.units.length} frases praticadas`);
  }).join('')}</div>`;
  return 'falar';
});
let rec = null, mediaRec = null;
route(/^#\/falar\/(\w+)\/(\d+)$/, (id, nStr) => {
  const l = lesson(id); if (!l) { location.hash = '#/falar'; return; }
  const n = Math.max(1, Math.min(l.units.length, +nStr)); const i = n - 1;
  head(`Falar · ${l.label}`, '#/falar');
  const best = (S.said[l.id] ||= {});
  const target = l.units[i][0];
  view.innerHTML = `
  <div class="units" style="margin-bottom:12px">${l.units.map((_, k) => `<button data-k="${k + 1}" class="${k === i ? 'on' : ''} ${best[k] >= 80 ? 'g' : best[k] !== undefined ? 'a' : ''}">${k + 1}</button>`).join('')}</div>
  <section class="card say-card">
    <div class="tiny">FRASE ${n} DE ${l.units.length}</div>
    <div class="target">${esc(target)}</div>
    <div class="grid2"><button class="btn" id="hear">${icon('ear')} Ouvir</button><button class="btn" id="slow">${icon('slow')} Devagar</button></div>
    <button class="btn rec block" id="talk" style="margin-top:10px;min-height:56px">${icon('mic')} Falar</button>
    <div id="live" class="heard" style="min-height:22px;margin-top:8px;text-align:center"></div>
  </section>
  <div id="out"></div>
  <div class="grid2"><a class="btn" href="#/falar/${l.id}/${Math.max(1, n - 1)}">Anterior</a><a class="btn gold" href="#/falar/${l.id}/${Math.min(l.units.length, n + 1)}">Próxima ${icon('next')}</a></div>`;
  view.querySelectorAll('.units button').forEach((b) => (b.onclick = () => { location.hash = `#/falar/${l.id}/${b.dataset.k}`; }));
  $('#hear').onclick = () => playUnit(l, i, false);
  $('#slow').onclick = () => playUnit(l, i, true);
  const talk = $('#talk'), live = $('#live'), out = $('#out');
  const useRecognition = Speech.supported() && !S.noRecognition;
  if (!useRecognition) { talk.innerHTML = `${icon('mic')} Gravar minha voz`; }
  talk.onclick = () => (useRecognition ? recognize() : record());

  function recognize() {
    if (rec) { try { rec.stop(); } catch {} return; }
    player.pause();
    talk.classList.add('live'); talk.innerHTML = `${icon('mic')} Ouvindo... toque para parar`; live.textContent = 'Fale agora';
    try {
      rec = Speech.listen({
        onInterim: (t) => { live.textContent = t; },
        onFinal: (alts) => showResult(Speech.check(target, alts)),
        onError: (err) => {
          if (err === 'no-speech') live.textContent = 'Não ouvi nada. Tente de novo, mais perto do microfone.';
          else if (err === 'service-not-allowed') {
            live.innerHTML = 'O reconhecimento de voz não funciona neste modo do iPhone. Troquei para gravar sua voz e comparar com o modelo. (No Safari normal ele pode funcionar.)';
            S.noRecognition = true; save(); talk.onclick = record; setTimeout(() => { talk.innerHTML = `${icon('mic')} Gravar minha voz`; }, 0);
          } else if (err === 'not-allowed') {
            live.innerHTML = 'O microfone não foi liberado. No iPhone: Ajustes > Safari > Microfone, e Ajustes > Privacidade > Reconhecimento de Fala.';
          } else if (err !== 'aborted') live.textContent = 'O reconhecimento de voz falhou (' + err + '). Tente de novo.';
        },
        onEnd: () => { rec = null; talk.classList.remove('live'); talk.innerHTML = `${icon('mic')} Falar de novo`; },
      });
    } catch (e) {
      rec = null; talk.classList.remove('live'); live.textContent = 'Este aparelho não deixou usar o reconhecimento de voz. Use a gravação.';
      S.noRecognition = true; save(); talk.innerHTML = `${icon('mic')} Gravar minha voz`; talk.onclick = record;
    }
  }
  function showResult(r) {
    live.textContent = '';
    const tips = Speech.tips(r.words, l.say);
    const label = r.score >= 90 ? 'Excelente' : r.score >= 75 ? 'Muito bom' : r.score >= 50 ? 'Quase lá' : 'Vamos de novo';
    const col = r.score >= 75 ? 'var(--green)' : r.score >= 50 ? 'var(--amber)' : 'var(--red)';
    out.innerHTML = `<section class="card"><div class="row"><div class="score" style="color:${col}">${r.score}</div><div><b>${label}</b><div class="tiny">de 100</div></div></div>
    <div class="chips">${r.words.map((w) => `<span class="chip ${w.st}">${esc(w.w)}${(w.st === 'close' || w.st === 'miss') && w.heard ? `<small>ouvi: ${esc(w.heard)}</small>` : ''}</span>`).join('')}</div>
    <div class="heard">Entendi: “${esc(r.heard)}”</div>
    ${tips.length ? `<ul class="tips">${tips.map((t) => `<li>${t}</li>`).join('')}</ul>` : ''}</section>`;
    const prev = best[i]; if (prev === undefined || r.score > prev) best[i] = r.score;
    day().said++; save(); addXP(r.score >= 75 ? 5 : 2, r.score >= 75 ? 'boa pronúncia' : 'praticou');
    view.querySelector(`.units button[data-k="${n}"]`)?.classList.add(best[i] >= 80 ? 'g' : 'a');
  }
  async function record() {
    if (mediaRec && mediaRec.state === 'recording') { mediaRec.stop(); return; }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') { live.textContent = 'Este aparelho não deixa gravar aqui.'; return; }
    try {
      player.pause();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks = []; mediaRec = new MediaRecorder(stream);
      mediaRec.ondataavailable = (e) => chunks.push(e.data);
      mediaRec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop()); talk.classList.remove('live'); talk.innerHTML = `${icon('mic')} Gravar de novo`;
        const url = URL.createObjectURL(new Blob(chunks, { type: mediaRec.mimeType }));
        out.innerHTML = `<section class="card"><h3>Compare</h3><p class="muted">Ouça sua voz e depois o modelo. Repare no fim das palavras, no “th” e no “-ed”.</p><audio controls src="${url}" style="width:100%"></audio><div class="grid2" style="margin-top:10px"><button class="btn" id="m1">${icon('ear')} Modelo</button><button class="btn" id="m2">${icon('slow')} Modelo devagar</button></div></section>`;
        $('#m1').onclick = () => playUnit(l, i, false); $('#m2').onclick = () => playUnit(l, i, true);
        if (best[i] === undefined) best[i] = 0; day().said++; save(); addXP(2, 'praticou');
      };
      mediaRec.start(); talk.classList.add('live'); talk.innerHTML = `${icon('mic')} Gravando... toque para parar`;
    } catch { live.textContent = 'O microfone não foi liberado.'; }
  }
  return 'falar';
});

// REVISÃO
route(/^#\/revisao$/, () => {
  head('Revisão');
  const counts = [1, 2, 3, 4].map((b) => C.cards.filter((c) => cardState(c).box === b).length);
  const due = dueCards();
  const dow = new Date().getDay();
  const plan = ['Domingo: caixas 1 e 3', 'Segunda: caixa 1', 'Terça: caixas 1 e 2', 'Quarta: caixa 1', 'Quinta: caixas 1 e 2', 'Sexta: caixa 1', 'Sábado: caixas 1 e 2'][dow];
  const tags = [...new Set(C.cards.map((c) => c.tag))];
  view.innerHTML = `
  <section class="hero" style="text-align:center"><div class="tiny" style="color:var(--gold2);font-weight:800">REVISÃO DE HOJE</div><div class="score" style="margin:8px 0">${due.length}</div><div class="muted">${due.length ? 'cartões esperando por você' : 'Nada pendente hoje. Bom trabalho.'}</div>
  ${due.length ? '<a class="btn gold block" style="margin-top:14px" href="#/revisao/sessao">Começar revisão</a>' : ''}</section>
  <div class="boxes" style="margin-bottom:14px">${counts.map((n, k) => `<div><b>${n}</b><span>${k < 3 ? 'Caixa ' + (k + 1) : 'Dominados'}</span></div>`).join('')}</div>
  <section class="card"><h3>Como funciona</h3><p class="muted" style="margin:0">Acertou, o cartão sobe uma caixa. Errou, volta para a caixa 1. Caixa 1 todo dia, caixa 2 terça, quinta e sábado, caixa 3 domingo. Hoje: ${plan}.</p></section>
  <section class="card"><h3>Treino livre</h3><p class="muted" style="margin-top:0">Pratique qualquer grupo sem mudar as caixas.</p><select id="tg" style="width:100%;min-height:44px;border-radius:12px;background:#0d1430;border:1px solid var(--line);padding:8px"><option value="">Todos os cartões (${C.cards.length})</option>${tags.map((t) => `<option>${esc(t)}</option>`).join('')}</select><button class="btn block" style="margin-top:10px" id="free">Treinar</button></section>`;
  $('#free').onclick = () => { location.hash = '#/revisao/livre/' + encodeURIComponent($('#tg').value || 'todos'); };
  return 'revisao';
});
route(/^#\/revisao\/(sessao|livre\/(.+))$/, (kind, tagEnc) => {
  const free = kind.startsWith('livre');
  const tag = free ? decodeURIComponent(tagEnc) : null;
  const list = free ? shuffle(C.cards.filter((c) => tag === 'todos' || c.tag === tag)) : shuffle(dueCards());
  head(free ? 'Treino livre' : 'Revisão do dia', '#/revisao');
  let i = 0, right = 0;
  function show() {
    if (i >= list.length) {
      view.innerHTML = `<section class="card" style="text-align:center"><div class="score">${right}/${list.length}</div><p class="muted">${free ? 'Treino concluído. As caixas não mudaram.' : 'Revisão de hoje concluída.'}</p></section><a class="btn gold block" href="#/revisao">Voltar</a>`;
      if (!free && list.length) addXP(10, 'revisão concluída');
      return;
    }
    const c = list[i], st = cardState(c);
    view.innerHTML = `<div class="row between tiny" style="margin-bottom:8px"><span>${esc(c.tag)} · ${st.box < 4 ? 'caixa ' + st.box : 'dominado'}</span><span>${i + 1} de ${list.length}</span></div>
    <div class="bar" style="margin-bottom:14px"><i style="width:${Math.round(100 * i / list.length)}%"></i></div>
    <section class="card flash">${md(c.front)}<div id="back"></div></section><div id="ctl"></div>`;
    const ctl = $('#ctl');
    if (c.answer) {
      ctl.innerHTML = `<input type="text" id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Digite a resposta"><div class="row" style="margin-top:10px"><button class="btn gold grow" id="ok">Verificar</button><button class="btn" id="skip">Mostrar</button></div>`;
      const ans = $('#ans'); ans.focus();
      const v = (g) => done(g === null ? false : answerOk(c, g), g);
      $('#ok').onclick = () => v(ans.value); ans.onkeydown = (e) => { if (e.key === 'Enter') v(ans.value); };
      $('#skip').onclick = () => v(null);
    } else {
      ctl.innerHTML = `<button class="btn gold block" id="show">Mostrar resposta</button>`;
      $('#show').onclick = () => {
        $('#back').innerHTML = `<div class="back">${md(c.back)}</div>`;
        ctl.innerHTML = `<div class="grid2"><button class="btn" id="no">Errei</button><button class="btn gold" id="yes">Acertei</button></div>`;
        $('#yes').onclick = () => next(c, true); $('#no').onclick = () => next(c, false);
      };
    }
  }
  function done(ok, given) {
    $('#back').innerHTML = `<div class="back">${md(c0().back)}</div>`;
    $('#ctl').innerHTML = `<div class="result ${ok ? 'good' : 'bad'}">${ok ? '<b>Certo.</b>' : `<b>Não foi dessa vez.</b>${given ? ` Você escreveu: <i>${esc(given)}</i>` : ''}`}</div><div class="row" style="margin-top:10px">${ok ? '' : '<button class="btn" id="fix">Na verdade acertei</button>'}<button class="btn gold grow" id="nx">Próximo</button></div>`;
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

// AJUSTES
route(/^#\/ajustes$/, () => {
  head('Ajustes', '#/hoje');
  view.innerHTML = `
  <section class="card"><h3>Usar sem internet</h3><p class="muted" style="margin-top:0">Baixa todos os áudios e PDFs para o aparelho. Faça uma vez com Wi-Fi.</p><button class="btn gold block" id="dlall">${icon('down')} Baixar tudo</button><div class="bar" style="margin-top:10px"><i id="dlbar" style="width:0"></i></div><div class="tiny" id="dlmsg" style="margin-top:6px"></div></section>
  <section class="card"><h3>Guardar o progresso</h3><p class="muted" style="margin-top:0">Seu progresso fica só neste aparelho. Exporte de vez em quando para não perder.</p><div class="grid2"><button class="btn" id="exp">Exportar</button><label class="btn" style="cursor:pointer">Importar<input type="file" id="imp" accept="application/json" hidden></label></div></section>
  ${S.noRecognition ? '<section class="card"><h3>Reconhecimento de voz</h3><p class="muted" style="margin-top:0">Está desligado porque falhou neste aparelho. Você pode tentar de novo.</p><button class="btn block" id="sron">Tentar reconhecimento de novo</button></section>' : ''}
  <section class="card"><h3>Instalar no iPhone</h3><ol class="muted" style="margin:0;padding-left:20px"><li>Abra este endereço no Safari.</li><li>Toque em Compartilhar (o quadrado com a seta).</li><li>Toque em “Adicionar à Tela de Início”.</li></ol></section>
  <section class="card"><h3>Sobre</h3><p class="muted" style="margin:0">Aulas do Tenente Albu. Voz das gravações: Kokoro (voz sintética). ${C.lessons.length} aulas, ${C.cards.length} cartões, ${Object.keys(C.tests).length} testes.</p></section>`;
  const sr = $('#sron'); if (sr) sr.onclick = () => { S.noRecognition = false; save(); toast('Ligado de novo'); go(); };
  $('#exp').onclick = () => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' }));
    a.download = `ingles-progresso-${today()}.json`; a.click();
  };
  $('#imp').onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { const d = JSON.parse(await f.text()); if (typeof d.xp !== 'number') throw 0; S = Object.assign(blank(), d); save(); paintChip(); toast('Progresso importado'); }
    catch { toast('Arquivo inválido'); }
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
      $('#dlbar').style.width = Math.round(100 * (k + 1) / urls.length) + '%'; $('#dlmsg').textContent = `${k + 1} de ${urls.length}`;
    }
    btn.disabled = false;
    $('#dlmsg').textContent = fail ? `${ok} arquivos baixados, ${fail} falharam. Tente de novo com internet.` : `Pronto: ${ok} arquivos guardados no aparelho.`;
  };
  return 'hoje';
});

// ---------- início ----------
async function start() {
  S = load();
  try {
    const r = await fetch('data/content.json', { cache: 'no-cache' });
    C = await r.json();
  } catch {
    view.innerHTML = '<p class="card">Não consegui carregar as aulas. Abra o app uma vez com internet.</p>'; return;
  }
  const latest = C.latest || C.lessons[C.lessons.length - 1].id;
  let novaAula = false;
  if (S.seenLatest && S.seenLatest !== latest && lesson(latest)) { S.current = latest; novaAula = true; }
  S.seenLatest = latest;
  if (!S.current || !lesson(S.current)) S.current = latest;
  save();
  paintChip();
  window.addEventListener('hashchange', go);
  go();
  if (novaAula) toast('Aula nova do Tenente: ' + currentLesson().label);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
start();
