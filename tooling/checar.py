#!/usr/bin/env python3
"""Confere um capítulo do Preparatório Vagas contra a SPEC (sem navegador).

Uso: python3 tooling/checar.py capitulos/02-java-moderno [outros...]   (ou sem argumentos: todos)
"""
from html.parser import HTMLParser
from pathlib import Path
import json
import re
import subprocess
import sys

RAIZ = Path(__file__).resolve().parents[1]
ROT = RAIZ / 'tooling/videos/roteiros'
_arq = RAIZ / 'tooling/.proibidos'
PROIBIDOS = [l.strip() for l in _arq.read_text().splitlines() if l.strip()] if _arq.exists() else []
PERMITIDAS = {'span', 'b', 'strong', 'em', 'i', 'br', 'mark', 'u'}


class Leitor(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.pilha, self.problemas, self.ids, self.cont = [], [], [], {}

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if any(t in ('pre', 'code') for t in self.pilha) and tag not in PERMITIDAS:
            self.problemas.append(f'tag <{tag}> dentro de <pre>/<code> (linha {self.getpos()[0]}): esqueceu de escapar < ?')
        if tag not in ('br', 'img', 'input', 'meta', 'link', 'hr', 'source'):
            self.pilha.append(tag)
        if 'id' in a:
            self.ids.append(a['id'])
        for c in (a.get('class') or '').split():
            self.cont[c] = self.cont.get(c, 0) + 1
        for k in ('data-filme', 'data-liga2', 'data-classifica', 'data-liga3d', 'data-video'):
            if k in a:
                self.cont[k] = self.cont.get(k, 0) + 1
                if k == 'data-video':
                    self.cont.setdefault('_videos', []).append(a[k])
        if a.get('data-video-pronto'):  # player já inserido por inserir-videos.py
            self.cont.setdefault('_videos', []).append(a['data-video-pronto'])

    def handle_endtag(self, tag):
        if tag in self.pilha:
            while self.pilha and self.pilha.pop() != tag:
                pass

    def handle_data(self, data):
        if any(t in ('pre', 'code') for t in self.pilha) and ('->' in data or '=>' in data):
            pass  # texto cru com seta: só acontece se não estiver escapado; HTMLParser já converteu? (convert_charrefs=False mantém)


def checa(pasta):
    pasta = Path(pasta)
    idx = pasta / 'index.html'
    if not idx.exists():
        return [f'{idx} não existe']
    txt = idx.read_text()
    L = Leitor(); L.feed(txt)
    p = list(L.problemas)
    # setas/comparações cruas dentro de <pre>
    for m in re.finditer(r'<pre[^>]*>(.*?)</pre>', txt, re.S):
        bloco = re.sub(r'</?(span|b|strong|em|i|mark|u)\b[^>]*>', '', m.group(1))
        if re.search(r'->|=>|[^&]&&|<=|>=|<[A-Za-z?]', bloco):
            linha = txt[:m.start()].count('\n') + 1
            p.append(f'<pre> perto da linha {linha} tem <, >, -> ou && sem escapar')
    exig = {'tldr-box': 1, 'talk-box': 4, 'analogy': 3, 'quiz': 2, 'data-filme': 2, 'data-liga2': 1,
            'data-classifica': 1, 'data-liga3d': 2, 'relampago': 1, 'flip': 6, 'checklist': 1, 'chapter-nav': 1, 'toggler': 8}
    for k, n in exig.items():
        if L.cont.get(k, 0) < n:
            p.append(f'poucos "{k}": {L.cont.get(k, 0)} (mínimo {n})')
    dup = {i for i in L.ids if L.ids.count(i) > 1}
    if dup:
        p.append(f'ids repetidos: {sorted(dup)}')
    for v in L.cont.get('_videos', []):
        r = ROT / f'{v}.json'
        if not r.exists():
            p.append(f'placeholder data-video="{v}" sem roteiro em tooling/videos/roteiros/')
        else:
            cap = json.loads(r.read_text()).get('capitulo')
            if cap != pasta.name:
                p.append(f'roteiro {v}: "capitulo" é {cap}, esperado {pasta.name}')
    tipos = [json.loads((ROT / f'{v}.json').read_text()).get('tipo') for v in L.cont.get('_videos', []) if (ROT / f'{v}.json').exists()]
    for t in ('pecas', 'entrevista'):
        if t not in tipos:
            p.append(f'falta vídeo do tipo "{t}" no capítulo')
    for js in pasta.glob('liga*.js'):
        ok = subprocess.run(['node', '-e', f'global.window={{}};require({json.dumps(str(js.resolve()))});const d=Object.values(window)[0];'
                             'const ids=new Set(d.pontos.map(p=>p.id));for(const l of d.ligacoes){if(!ids.has(l.de)||!ids.has(l.para))throw new Error("ligação "+l.id+" com ponto inexistente");'
                             'if(!l.com||!l.com.certa||!l.com.erradas||l.com.erradas.length<2)throw new Error("ligação "+l.id+" sem com.certa/erradas");}'
                             'console.log(JSON.stringify(d.ligacoes.map(l=>l.id)))'], capture_output=True, text=True)
        if ok.returncode:
            p.append(f'{js.name}: {ok.stderr.strip().splitlines()[-1] if ok.stderr.strip() else "erro"}')
            continue
        ids_lig = set(json.loads(ok.stdout.strip().splitlines()[-1]))
        for m in re.finditer(r'<[^>]*data-so="([^"]+)"[^>]*>', txt):
            for i in (x.strip() for x in m.group(1).split(',')):
                if i and i not in ids_lig:
                    p.append(f'data-so cita a ligação "{i}", que não existe em {js.name}')
    # termos proibidos (empresa, recrutador...) ficam fora do git, em tooling/.proibidos (um por linha)
    for termo in PROIBIDOS:
        if re.search(re.escape(termo), txt, re.I):
            p.append(f'cita um termo proibido de tooling/.proibidos: {termo}')
    return p


if __name__ == '__main__':
    alvos = sys.argv[1:] or sorted(str(d) for d in (RAIZ / 'capitulos').iterdir() if d.is_dir())
    falhou = 0
    for a in alvos:
        pr = checa(a)
        print(f'{Path(a).name}: ' + ('OK' if not pr else f'{len(pr)} problema(s)\n  - ' + '\n  - '.join(pr)))
        falhou += bool(pr)
    sys.exit(1 if falhou else 0)
