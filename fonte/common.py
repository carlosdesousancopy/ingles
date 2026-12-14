import json, re, os, textwrap

SRC = os.path.dirname(os.path.abspath(__file__))
_up = os.path.dirname(SRC)
APP = os.environ.get('INGLES_APP') or (os.path.join(_up, 'app') if os.path.isdir(os.path.join(_up, 'app')) else _up)

ABBR = ('Dr.', 'Mr.', 'Mrs.', 'St.', 'Lt.', 'a.m.', 'p.m.')


def load(name):
    return json.load(open(os.path.join(SRC, name), encoding='utf-8'))


def sentences(text):
    """Split a lesson text into sentences."""
    out, cur = [], ''
    toks = text.split(' ')
    for i, t in enumerate(toks):
        cur = (cur + ' ' + t).strip()
        nxt = toks[i + 1] if i + 1 < len(toks) else ''
        end = re.search(r'[.!?]["”]?$', t) and t not in ABBR
        if end and (not nxt or re.match(r'["“A-Z0-9]', nxt)):
            out.append(cur)
            cur = ''
    if cur:
        out.append(cur)
    return out


def units(text, maxw=20):
    """Speaking units: sentences, with long ones split at the comma nearest the middle.
    Returns list of (text, ends_sentence)."""
    res = []
    for s in sentences(text):
        parts = [s]
        changed = True
        while changed:
            changed = False
            new = []
            for p in parts:
                w = p.split(' ')
                if len(w) > maxw:
                    cands = [i for i, x in enumerate(w[:-3]) if x.endswith((',', ';', ':')) and 4 <= i + 1 <= len(w) - 4]
                    if cands:
                        mid = len(w) / 2
                        i = min(cands, key=lambda k: abs(k + 1 - mid))
                        new += [' '.join(w[:i + 1]), ' '.join(w[i + 1:])]
                        changed = True
                        continue
                new.append(p)
            parts = new
        for j, p in enumerate(parts):
            res.append((p, j == len(parts) - 1))
    return res


def copy_lines(text, target=20):
    """Wrap the text into about `target` lines for hand copying."""
    width = max(40, int(len(text) / target) + 4)
    lines = textwrap.wrap(text, width)
    while len(lines) > target and width < 90:
        width += 2
        lines = textwrap.wrap(text, width)
    return lines


TTS_FIX = [
    ('1813', 'eighteen thirteen'), ('1812', 'eighteen twelve'), ('1887', 'eighteen eighty-seven'),
    ('21:40', 'twenty-one forty'), ('the year 480', 'the year four eighty'), ('the year 529', 'the year five twenty-nine'),
    ('2022', 'twenty twenty-two'), ('Ora et labora', 'Ora et labora'), ('Nicomachean', 'Nicomakean'),
]


def tts_text(s):
    for a, b in TTS_FIX:
        s = s.replace(a, b)
    return s.replace('“', '"').replace('”', '"')
