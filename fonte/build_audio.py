"""Generate lesson audio with Kokoro (voice af_heart).
Per lesson: u01.mp3.. (normal), u01s.mp3.. (slow), w01.mp3.. (vocab words),
full.mp3 (whole text), lento.mp3 (whole text, slow), meta.json (unit offsets)."""
import os, sys, json, subprocess, tempfile
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from common import load, units, tts_text, APP

VOICE = 'af_heart'
VOICES = os.environ.get('KOKORO_DIR', os.path.expanduser('~/voices'))
_REL = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'
os.makedirs(VOICES, exist_ok=True)
for _f in ('kokoro-v1.0.int8.onnx', 'voices-v1.0.bin'):
    if not os.path.exists(os.path.join(VOICES, _f)):
        subprocess.run(['curl', '-sSfL', '-o', os.path.join(VOICES, _f), _REL + _f], check=True)
K = Kokoro(os.path.join(VOICES, 'kokoro-v1.0.int8.onnx'), os.path.join(VOICES, 'voices-v1.0.bin'))
NORMAL, SLOW = 0.95, 0.72


def synth(text, speed):
    s, sr = K.create(tts_text(text), voice=VOICE, speed=speed, lang='en-us')
    return np.asarray(s, dtype=np.float32), sr


def mp3(samples, sr, path):
    with tempfile.NamedTemporaryFile(suffix='.wav') as t:
        sf.write(t.name, samples, sr)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', t.name, '-ac', '1', '-ar', '24000',
                        '-codec:a', 'libmp3lame', '-b:a', '48k', path], check=True)


def trim(s, sr):
    thr = 0.01
    idx = np.where(np.abs(s) > thr)[0]
    if not len(idx):
        return s
    a = max(0, idx[0] - int(0.03 * sr)); b = min(len(s), idx[-1] + int(0.08 * sr))
    return s[a:b]


def build(lesson):
    d = os.path.join(APP, 'audio', lesson['id'])
    os.makedirs(d, exist_ok=True)
    meta = {'units': [], 'slow': []}
    full, slow = [], []
    sr = 24000
    off_n = off_s = 0.0
    lead = np.zeros(int(0.4 * sr), dtype=np.float32)
    full.append(lead); slow.append(lead); off_n = off_s = 0.4
    for i, (u, ends) in enumerate(units(lesson['text']), 1):
        for speed, store, key, tag in ((NORMAL, full, 'units', ''), (SLOW, slow, 'slow', 's')):
            s, sr = synth(u, speed)
            s = trim(s, sr)
            mp3(s, sr, os.path.join(d, f'u{i:02d}{tag}.mp3'))
            gap = (0.45 if ends else 0.18) * (1.5 if tag else 1)
            start = off_n if not tag else off_s
            dur = len(s) / sr
            meta[key].append([round(start, 2), round(dur, 2)])
            store.append(s); store.append(np.zeros(int(gap * sr), dtype=np.float32))
            if tag:
                off_s += dur + gap
            else:
                off_n += dur + gap
        print(lesson['id'], i, flush=True)
    mp3(np.concatenate(full), sr, os.path.join(d, 'full.mp3'))
    mp3(np.concatenate(slow), sr, os.path.join(d, 'lento.mp3'))
    for j, (w, _) in enumerate(lesson['vocab'], 1):
        s, sr = synth(w, 0.9)
        mp3(trim(s, sr), sr, os.path.join(d, f'w{j:02d}.mp3'))
    json.dump(meta, open(os.path.join(d, 'meta.json'), 'w'))


if __name__ == '__main__':
    only = sys.argv[1:]
    for l in load('lessons.json'):
        if not only or l['id'] in only:
            build(l)
    print('done')
