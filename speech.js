// Pronunciation: compares what speech recognition heard with the lesson sentence, word by word.
// Recognition only says which words it understood; it does not measure each sound exactly.
(function (root) {
  const EXP = {
    "i'm": 'i am', "you're": 'you are', "he's": 'he is', "she's": 'she is', "it's": 'it is', "we're": 'we are',
    "they're": 'they are', "that's": 'that is', "there's": 'there is', "what's": 'what is', "who's": 'who is',
    "isn't": 'is not', "aren't": 'are not', "wasn't": 'was not', "weren't": 'were not', "don't": 'do not',
    "doesn't": 'does not', "didn't": 'did not', "can't": 'can not', cannot: 'can not', "won't": 'will not',
    "i've": 'i have', "you've": 'you have', "we've": 'we have', "they've": 'they have', "i'll": 'i will',
    "you'll": 'you will', "he'll": 'he will', "she'll": 'she will', "we'll": 'we will', "they'll": 'they will',
    "it'll": 'it will', "i'd": 'i would', "you'd": 'you would', "he'd": 'he would', "she'd": 'she would',
    "we'd": 'we would', "they'd": 'they would', "haven't": 'have not', "hasn't": 'has not', "hadn't": 'had not',
    "couldn't": 'could not', "shouldn't": 'should not', "wouldn't": 'would not', "mustn't": 'must not',
    "let's": 'let us', im: 'i am', dont: 'do not', didnt: 'did not', cant: 'can not', wont: 'will not', "gonna": 'going to', "wanna": 'want to', ok: 'okay',
  };

  const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
    'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function numWords(n) {
    if (n < 20) return ONES[n];
    if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : '');
    if (n < 1000) return ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + numWords(n % 100) : '');
    if (n < 10000) return numWords(Math.floor(n / 1000)) + ' thousand' + (n % 1000 ? ' ' + numWords(n % 1000) : '');
    return String(n);
  }

  function clean(s) {
    return String(s).toLowerCase().replace(/[’‘`´]/g, "'").replace(/[“”"]/g, ' ').replace(/[—–]/g, ' ');
  }

  // Texto do cartão: expande contrações e tira pontuação.
  function norm(s) {
    return clean(s).replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean)
      .map((w) => EXP[w] || w.replace(/^'+|'+$/g, '')).join(' ').replace(/\s+/g, ' ').trim();
  }

  // Palavras da frase alvo. Números viram curinga (o reconhecedor escreve números de vários jeitos).
  function targetWords(text) {
    const out = [];
    clean(text).split(/\s+/).filter(Boolean).forEach((raw) => {
      const shown = raw.replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, '');
      if (!shown) return;
      if (/\d/.test(shown)) { out.push({ w: shown, key: null, wild: true }); return; }
      const e = EXP[shown];
      if (e) { e.split(' ').forEach((k, i) => out.push({ w: i ? '' : shown, key: k, part: i > 0 })); return; }
      out.push({ w: shown, key: shown.replace(/'s$/, "'s").replace(/'/g, '') });
    });
    return out;
  }

  function heardWords(text) {
    const out = [];
    clean(text).replace(/(\d+):(\d+)/g, '$1 $2').split(/\s+/).filter(Boolean).forEach((raw) => {
      const t = raw.replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, '');
      if (!t) return;
      if (/^\d+$/.test(t)) { numWords(parseInt(t, 10)).split(' ').forEach((x) => out.push(x)); return; }
      const e = EXP[t];
      if (e) e.split(' ').forEach((x) => out.push(x)); else out.push(t.replace(/'/g, ''));
    });
    return out;
  }

  function lev(a, b) {
    const m = a.length, n = b.length;
    if (!m) return n; if (!n) return m;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  }

  // 0 = igual, 1 = parecido, 2 = diferente
  function sim(t, h) {
    if (t === h) return 0;
    const d = lev(t, h), L = Math.max(t.length, h.length);
    if (L <= 3) return d <= 1 && t[0] === h[0] ? 1 : 2;
    return d / L <= 0.34 ? 1 : 2;
  }

  // Alinha alvo × ouvido. Palavra a mais no que foi ouvido custa pouco (o reconhecedor às vezes inventa).
  function align(target, heard) {
    const T = target, H = heard, m = T.length, n = H.length;
    const INS = 0.35, DEL = 1;
    const cost = (t, h) => (t.wild ? 0 : [0, 0.5, 1.2][sim(t.key, h)]);
    const D = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    const P = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(''));
    for (let i = 1; i <= m; i++) { D[i][0] = D[i - 1][0] + (T[i - 1].wild ? 0 : DEL); P[i][0] = 'd'; }
    for (let j = 1; j <= n; j++) { D[0][j] = D[0][j - 1] + INS; P[0][j] = 'i'; }
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const s = D[i - 1][j - 1] + cost(T[i - 1], H[j - 1]);
        const d = D[i - 1][j] + (T[i - 1].wild ? 0 : DEL);
        const ins = D[i][j - 1] + (T[i - 1].wild ? 0 : INS);
        if (s <= d && s <= ins) { D[i][j] = s; P[i][j] = 's'; } else if (d <= ins) { D[i][j] = d; P[i][j] = 'd'; } else { D[i][j] = ins; P[i][j] = 'i'; }
      }
    }
    const res = T.map((t) => ({ ...t, st: t.wild ? 'skip' : 'miss', heard: '' }));
    let i = m, j = n;
    while (i > 0 || j > 0) {
      const p = i > 0 && j > 0 ? P[i][j] : i > 0 ? 'd' : 'i';
      if (p === 's') {
        const t = T[i - 1], h = H[j - 1];
        if (!t.wild) { const s = sim(t.key, h); res[i - 1].st = s === 0 ? 'ok' : s === 1 ? 'close' : 'miss'; res[i - 1].heard = h; }
        else res[i - 1].heard = h;
        i--; j--;
      } else if (p === 'd') { i--; } else { j--; }
    }
    return res;
  }

  function score(res) {
    const c = res.filter((r) => !r.wild);
    if (!c.length) return 100;
    const pts = c.reduce((a, r) => a + (r.st === 'ok' ? 1 : r.st === 'close' ? 0.5 : 0), 0);
    return Math.round((100 * pts) / c.length);
  }

  // Junta partes de contração de volta numa palavra só, para mostrar.
  function display(res) {
    const out = [];
    res.forEach((r) => {
      if (r.part && out.length) {
        const last = out[out.length - 1];
        const rank = { ok: 0, skip: 0, close: 1, miss: 2 };
        if (rank[r.st] > rank[last.st]) last.st = r.st;
        last.heard = (last.heard + ' ' + r.heard).trim();
      } else out.push({ w: r.w, st: r.st, heard: r.heard, key: r.key });
    });
    return out;
  }

  function check(targetText, alternatives) {
    const T = targetWords(targetText);
    let best = null;
    (alternatives.length ? alternatives : ['']).forEach((alt) => {
      const r = align(T, heardWords(alt));
      const s = score(r);
      if (!best || s > best.score) best = { score: s, words: display(r), heard: alt };
    });
    return best;
  }

  const RULES = [
    [(w) => /[^aeiou]ed$/.test(w) && w.length > 3, '<b>-ed ending</b> (e.g. <i>{w}</i>): don’t say the “e”. After p, k, f, s, sh, ch it sounds like /t/ (walked = WALKT). After t or d it is an extra syllable /id/ (wanted). Otherwise it sounds like /d/ (warned = WORND).'],
    [(w) => /th/.test(w), '<b>TH</b> (e.g. <i>{w}</i>): put the tip of your tongue between your teeth and push air out. Don’t change it to f, t or d.'],
    [(w) => /^h/.test(w) && !/^(hour|honest|honou?r)/.test(w), '<b>H at the start</b> (e.g. <i>{w}</i>): it is a soft breath of air, like the Portuguese “r” in “rato”, but lighter. In English it is not silent.'],
    [(w) => /tion$|sion$/.test(w), '<b>-tion</b> (e.g. <i>{w}</i>): sounds like “shun”. station = STAY-shun.'],
    [(w) => /^(kn|wr)|mb$|gh/.test(w), '<b>Silent letter</b> (e.g. <i>{w}</i>): the k in “know”, the w in “write”, the b in “climb” and the gh in “night” make no sound.'],
    [(w) => /^r|[^aeiou]r/.test(w), '<b>English R</b> (e.g. <i>{w}</i>): curl your tongue back without touching the roof of your mouth. It is not the Portuguese “rr” in “carro”.'],
    [(w) => /^w/.test(w), '<b>W</b> (e.g. <i>{w}</i>): sounds like a quick “oo”. would = WOOD, work = WURK.'],
    [(w) => /[bdgkpt]$/.test(w) && w.length > 2, '<b>End on the consonant</b> (e.g. <i>{w}</i>): don’t add an “ee” sound at the end. “book”, not “booky”.'],
    [(w) => /^[^aeiou]*i[^aeiou]+$/.test(w), '<b>Short I</b> (e.g. <i>{w}</i>): shorter and more open than the Portuguese “i”. “live” is different from “leave”.'],
  ];

  // Tips, from the words that failed and the lesson’s “Say it” note.
  function tips(words, sayNote) {
    const said = words.filter((w) => w.st === 'close' || (w.st === 'miss' && w.heard));
    const unheard = words.filter((w) => w.st === 'miss' && !w.heard);
    const bad = said.map((w) => w.w.replace(/'/g, ''));
    const out = [];
    if (unheard.length >= 2) out.push('Some words were not heard (red, with nothing under them). Say the whole sentence in one go, without a long pause, close to the microphone.');
    else if (unheard.length === 1) bad.push(unheard[0].w.replace(/'/g, ''));
    if (sayNote) {
      const low = sayNote.toLowerCase();
      const hit = bad.find((w) => w.length > 2 && low.includes(w));
      if (hit) out.push('<b>Lesson tip:</b> ' + escapeHtml(sayNote));
    }
    const used = new Set();
    for (const w of bad) {
      for (let i = 0; i < RULES.length && out.length < 3; i++) {
        if (used.has(i)) continue;
        if (RULES[i][0](w)) { out.push(RULES[i][1].replace('{w}', escapeHtml(w))); used.add(i); break; }
      }
      if (out.length >= 3) break;
    }
    if (bad.length && !out.length) out.push('Listen to the sentence at slow speed and repeat it word by word, then put it all together.');
    return out;
  }

  function escapeHtml(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

  // Browser speech recognition (Safari on iPhone has it, but it may fail in the home-screen app).
  function supported() { return !!(root.SpeechRecognition || root.webkitSpeechRecognition); }

  // iOS Safari often never marks a result as final, keeps listening after you stop talking,
  // or ends without a final result. So we keep the latest text and judge once, with whatever
  // was heard, when listening ends. In hold mode the person decides when to stop (by releasing
  // the button); otherwise we stop after a short silence.
  function listen({ onInterim, onFinal, onError, onEnd, onStatus, hold = false, silenceMs = 1600, maxMs = 15000 }) {
    const SR = root.SpeechRecognition || root.webkitSpeechRecognition;
    const rec = new SR();
    rec.lang = 'en-US';
    rec.interimResults = true;
    rec.maxAlternatives = 5;
    rec.continuous = !!hold;
    let finalAlts = null, last = '', judged = false, ended = false, quiet = null, errored = false;
    const status = (t) => { onStatus && onStatus(t); };
    // If Safari never sends 'end' after we stop it, finish on our own.
    const nativeStop = rec.stop.bind(rec);
    rec.stop = () => { try { nativeStop(); } catch (e) {} setTimeout(finish, 1500); };
    const stop = () => rec.stop();
    const maxT = setTimeout(stop, maxMs);
    function judge() {
      if (judged) return; judged = true;
      clearTimeout(quiet); clearTimeout(maxT);
      const alts = hold ? (last ? [last].concat(finalAlts || []) : finalAlts) : finalAlts || (last ? [last] : null);
      if (alts && alts.some((a) => a.trim())) onFinal && onFinal(alts);
      else if (!errored) onError && onError('no-speech');
    }
    rec.onstart = () => status('started');
    rec.onaudiostart = () => status('mic on');
    rec.onspeechstart = () => status('voice detected');
    rec.onspeechend = () => status('voice stopped');
    rec.onresult = (e) => {
      let joined = '';
      for (let k = 0; k < e.results.length; k++) joined += ' ' + e.results[k][0].transcript;
      joined = joined.replace(/\s+/g, ' ').trim();
      if (joined) last = joined;
      const r = e.results[e.results.length - 1];
      status('result ' + e.results.length + (r.isFinal ? ' final' : ''));
      if (r.isFinal && !hold) {
        const alts = [];
        for (let i = 0; i < r.length; i++) alts.push(r[i].transcript);
        if (e.results.length > 1) alts.unshift(joined);
        finalAlts = alts;
        stop();
      } else {
        if (r.isFinal && e.results.length === 1) { finalAlts = []; for (let i = 1; i < r.length; i++) finalAlts.push(r[i].transcript); }
        onInterim && onInterim(joined);
        if (!hold) { clearTimeout(quiet); quiet = setTimeout(stop, silenceMs); }
      }
    };
    rec.onnomatch = () => status('no match');
    rec.onerror = (e) => {
      const err = e.error || 'error';
      status('error: ' + err);
      if (err === 'no-speech' || err === 'aborted') return; // judged at the end with whatever was heard
      errored = true; onError && onError(err);
    };
    function finish() { if (ended) return; ended = true; status('ended'); judge(); onEnd && onEnd(); }
    rec.onend = finish;
    rec.start();
    return rec;
  }

  const api = { norm, check, tips, targetWords, heardWords, align, score, numWords, supported, listen, EXP };
  root.Speech = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
