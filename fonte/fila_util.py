"""Fila de lições: o app recebe uma por vez, só depois que o Carlos termina a atual.

python3 fonte/fila_util.py liberar <id>   -> FILA_VAZIA | IGNORADO <motivo> | PROXIMA <arquivo>
python3 fonte/fila_util.py pendente       -> PROXIMA <arquivo> se a atual já foi feita e a fila tem lição; senão NADA
python3 fonte/fila_util.py aviso          -> imprime título e corpo do aviso das 11h (linha 1 = título)
"""
import datetime, json, os, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILA = os.path.join(RAIZ, 'fonte', 'fila')
FEITAS = os.path.join(FILA, 'feitas.txt')


def conteudo():
    return json.load(open(os.path.join(RAIZ, 'data', 'content.json'), encoding='utf-8'))


def atual():
    c = conteudo()
    return next(l for l in c['lessons'] if l['id'] == c['latest'])


def feitas():
    if not os.path.exists(FEITAS):
        return set()
    return {ln.split()[0] for ln in open(FEITAS, encoding='utf-8') if ln.strip()}


def fila():
    return sorted(f for f in os.listdir(FILA) if f.endswith('.md') and f[:3].isdigit())


def liberar(lid):
    lid = (lid or '').strip()
    cur = atual()
    if lid != cur['id']:
        print('IGNORADO', f'a lição atual do app é {cur["id"]}, não {lid or "(vazio)"}')
        return
    if lid not in feitas():
        with open(FEITAS, 'a', encoding='utf-8') as f:
            f.write(f'{lid} {datetime.date.today().isoformat()}\n')
    q = fila()
    print(f'PROXIMA fonte/fila/{q[0]}' if q else 'FILA_VAZIA')


def pendente():
    q = fila()
    print(f'PROXIMA fonte/fila/{q[0]}' if q and atual()['id'] in feitas() else 'NADA')


def aviso():
    cur, q = atual(), fila()
    nome = f'{cur["label"]}: {cur["title"]}'
    if cur['id'] not in feitas():
        print(f'Lição de hoje: {nome}')
        print(f'A lição de hoje está no app: {nome}. Quando terminar, toque em "Lesson done" no app e crie o aviso no GitHub; a próxima lição chega sozinha.')
    elif q:
        print('Lição nova a caminho')
        print(f'Você terminou {nome}. A próxima ({q[0][4:-3]}) ainda não foi publicada; se não aparecer em alguns minutos, avise o Albu.')
    else:
        print('Sem lição nova hoje')
        print(f'Você terminou {nome}. A fila está vazia: o Tenente Albu prepara as lições da semana no domingo.')


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    if cmd == 'liberar':
        liberar(sys.argv[2] if len(sys.argv) > 2 else '')
    elif cmd == 'pendente':
        pendente()
    elif cmd == 'aviso':
        aviso()
    else:
        sys.exit(__doc__)
