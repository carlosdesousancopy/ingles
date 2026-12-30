"""Build app/data/content.json from the source files."""
import json, os
from common import load, units, copy_lines, APP

lessons = load('lessons.json')
cards = load('cards.json')
tests = load('tests.json')

out = {'version': 1, 'latest': lessons[-1]['id'], 'lessons': [], 'cards': [], 'tests': {}}
for l in lessons:
    meta_p = os.path.join(APP, 'audio', l['id'], 'meta.json')
    meta = json.load(open(meta_p)) if os.path.exists(meta_p) else None
    out['lessons'].append({
        'id': l['id'], 'label': l['label'], 'theme': l['theme'], 'title': l['title'], 'murphy': l['murphy'],
        'tags': l['tags'], 'text': l['text'], 'vocab': l['vocab'], 'say': l['say'], 'gram': l['gram'], 'ch': l['ch'],
        'steps': l.get('steps', []),
        **({'lesson': l['lesson']} if l.get('lesson') else {}),
        'units': [[u, e] for u, e in units(l['text'])],
        'lines': copy_lines(l['text']),
        'meta': meta,
    })
for c in cards:
    cid, tag, front, back, ans, box, last = c
    out['cards'].append({'id': cid, 'tag': tag, 'front': front, 'back': back, 'answer': ans, 'box': box, 'last': last})
names = {'diag': 'Diagnostic test', 'sim': 'Full practice test'}
for k, secs in tests.items():
    qs = []
    for sec, instr, items in secs:
        for q, opts, ans, why in items:
            qs.append({'sec': sec, 'instr': instr, 'q': q, 'opts': opts, 'a': 'ABCD'.index(ans), 'why': why})
    out['tests'][k] = {'name': names[k], 'qs': qs}

os.makedirs(os.path.join(APP, 'data'), exist_ok=True)
json.dump(out, open(os.path.join(APP, 'data', 'content.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('lessons', len(out['lessons']), 'cards', len(out['cards']), 'tests', {k: len(v['qs']) for k, v in out['tests'].items()})
