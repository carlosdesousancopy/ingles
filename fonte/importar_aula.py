"""Importa uma lição do Tenente Albu (formato .md combinado) para lessons.json e cards.json.

Uso: python3 importar_aula.py caminho/da/licao.md   -> imprime o id da aula nova, ou JA_EXISTE <id>
"""
import json, os, re, sys, html, unicodedata
from common import SRC

HEAD = re.compile(r'^#\s*Li[çc][ãa]o\s*:\s*(.+)$', re.I)
FIELD = re.compile(r'^(R[óo]tulo|Tema|Murphy|ID)\s*:\s*(.+)$', re.I)
SEC = re.compile(r'^##(?!#)\s*(.+?)\s*$')  # '### ...' fica dentro da seção (títulos da lição completa)
SECS = {'ordem do dia': 'steps', 'texto': 'text', 'palavras': 'vocab', 'say it': 'say', 'gramatica': 'gram',
        'gramática': 'gram', 'desafio': 'ch', 'exercicios': 'ex', 'exercícios': 'ex',
        'licao completa': 'lesson', 'lição completa': 'lesson', 'explicacao': 'lesson', 'explicação': 'lesson',
        'the lesson': 'lesson'}


def plain(s):
    return re.sub(r'\*+', '', s).strip()


def to_html(s):
    s = html.escape(s.strip(), quote=False)
    s = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)
    s = re.sub(r'(?<!\*)\*(?!\s)(.+?)\*', r'<i>\1</i>', s)
    return re.sub(r'\s*\n\s*', '<br>', s)


def lesson_html(lines):
    """Seção opcional "## Lição completa": a explicação inteira, mostrada no app como na b1a.
    ### Título    -> <h3>
    > frase | nota -> exemplo (<p class="ex">frase <span>nota</span></p>)
    | a | b |      -> linha de tabela
    outra linha    -> parágrafo.  **negrito**, *itálico*."""
    out, rows = [], []
    def inline(t):
        return to_html(t).replace('<br>', ' ')
    def flush():
        if rows:
            out.append('<table>' + ''.join('<tr>' + ''.join(f'<td>{inline(c)}</td>' for c in r) + '</tr>' for r in rows) + '</table>')
            rows.clear()
    for raw in lines:
        t = raw.strip()
        if not t:
            flush(); continue
        if t.startswith('|'):
            rows.append([c.strip() for c in t.strip('|').split('|')]); continue
        flush()
        if t.startswith('###'):
            out.append(f'<h3>{inline(t.lstrip("#").strip())}</h3>')
        elif t.startswith('>'):
            frase, _, nota = t[1:].strip().partition(' | ')
            out.append(f'<p class="ex">{inline(frase)}' + (f' <span>{inline(nota)}</span>' if nota.strip() else '') + '</p>')
        else:
            out.append(f'<p>{inline(t)}</p>')
    flush()
    return ''.join(out)


def slug(label):
    s = unicodedata.normalize('NFKD', label).encode('ascii', 'ignore').decode().lower()
    s = s.replace('bloco', 'b').replace('dia', 'd')
    return re.sub(r'[^a-z0-9]', '', s)[:20] or 'aula'


def parse(md):
    out = {'title': None, 'label': None, 'theme': '', 'murphy': '', 'id': None}
    sec, buf = None, {}
    for raw in md.splitlines():
        line = raw.rstrip()
        m = HEAD.match(line.strip())
        if m:
            out['title'] = m.group(1).strip(); sec = None; continue
        m = SEC.match(line.strip())
        if m:
            key = unicodedata.normalize('NFC', m.group(1).strip().lower())
            sec = SECS.get(key) or SECS.get(unicodedata.normalize('NFKD', key).encode('ascii', 'ignore').decode())
            if sec: buf.setdefault(sec, [])
            continue
        m = FIELD.match(line.strip())
        if m and sec is None:
            k = m.group(1).lower()
            k = 'label' if k.startswith('r') else 'theme' if k == 'tema' else k
            out[k] = m.group(2).strip(); continue
        if sec:
            buf[sec].append(line)
    if not out['title'] or not out['label'] or 'text' not in buf:
        raise SystemExit('ERRO: faltam "# Lição:", "Rótulo:" ou "## Texto"')
    item = lambda ls: [re.sub(r'^\s*(?:\d+[.)]|[-•*])\s+', '', l).strip() for l in ls if re.match(r'^\s*(?:\d+[.)]|[-•*])\s+', l)]
    out['steps'] = [to_html(s) for s in item(buf.get('steps', []))]
    out['text'] = re.sub(r'\s+', ' ', ' '.join(buf['text'])).strip()
    vocab = []
    for v in item(buf.get('vocab', [])):
        parts = re.split(r'\s+[—–-]\s+|\s*:\s+', v, maxsplit=1)
        vocab.append([plain(parts[0]), plain(parts[1]) if len(parts) > 1 else ''])
    out['vocab'] = vocab
    out['say'] = plain(' '.join(l.strip() for l in buf.get('say', []) if l.strip()))
    out['gram'] = to_html('\n'.join(l for l in buf.get('gram', []) if l.strip()))
    out['lesson'] = lesson_html(buf['lesson']) if buf.get('lesson') else ''
    out['ch'] = to_html(' '.join(l.strip() for l in buf.get('ch', []) if l.strip()))
    ex = []
    for e in item(buf.get('ex', [])):
        parts = [p.strip() for p in e.split('|')]
        if len(parts) < 2:
            continue
        accepted = [a.strip() for a in parts[2].split(';') if a.strip()] if len(parts) > 2 else []
        answers = accepted or [plain(parts[1])]
        ex.append((parts[0], parts[1], answers))
    out['ex'] = ex
    out['id'] = out['id'] or slug(out['label'])
    return out


def main(path):
    L = json.load(open(os.path.join(SRC, 'lessons.json'), encoding='utf-8'))
    C = json.load(open(os.path.join(SRC, 'cards.json'), encoding='utf-8'))
    a = parse(open(path, encoding='utf-8').read())
    if any(l['id'] == a['id'] or l['label'].lower() == a['label'].lower() for l in L):
        print('JA_EXISTE', a['id']); return
    tag = a['label']
    L.append({'id': a['id'], 'label': a['label'], 'theme': a['theme'], 'title': a['title'], 'murphy': a['murphy'],
              'tags': [tag], 'text': a['text'], 'vocab': a['vocab'], 'say': a['say'], 'gram': a['gram'], 'ch': a['ch'],
              'steps': a['steps'], **({'lesson': a['lesson']} if a['lesson'] else {})})
    for i, (q, ans, answers) in enumerate(a['ex'], 1):
        C.append([f"en-{a['id']}-{i:02d}", tag, q, ans, answers, 1, ''])
    json.dump(L, open(os.path.join(SRC, 'lessons.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump(C, open(os.path.join(SRC, 'cards.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(a['id'])


if __name__ == '__main__':
    main(sys.argv[1])
