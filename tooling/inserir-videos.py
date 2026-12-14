#!/usr/bin/env python3
"""Troca cada <div data-video="slug"></div> dos capítulos pelo player (720 px, sem autoplay, capa, transcrição).

Só insere vídeos já publicados (capitulos/<cap>/video/<slug>.mp4). Pode rodar de novo: o player inserido
carrega data-video-pronto="slug" e é regenerado. Uso: python3 tooling/inserir-videos.py
"""
from pathlib import Path
import html
import json
import re

RAIZ = Path(__file__).resolve().parents[1]
ROT = RAIZ / 'tooling/videos/roteiros'
PROJ = RAIZ / 'tooling/videos/projetos'
NOMES = {'LLM': 'Tico', 'BETO': 'Beto', 'LIA': 'Lia'}
TIPO = {
    'pecas': ('🧩', 'Peça por peça', 'Aperte play: as peças entram uma a uma e se ligam.'),
    'entrevista': ('📹', 'Entrevista simulada', 'A Lia faz a tech lead, o Beto é o candidato e o Tico pausa para explicar.'),
    'conceito': ('🎮', 'Fase 8-bit', 'Tico, Beto e Lia explicam na sala da Programa AI.'),
}


def duracao(slug):
    f = PROJ / slug / 'publicado.json'
    if not f.exists():
        return ''
    s = round(json.loads(f.read_text())['duracao'])
    m, s = divmod(s, 60)
    return f'{m} min {s:02d} s' if m else f'{s} s'


def player(slug):
    r = json.loads((ROT / f'{slug}.json').read_text())
    ic, rot, leg = TIPO[r['tipo']]
    nomes = dict(NOMES)
    if r['tipo'] == 'entrevista':
        nomes.update({'LIA': 'Lia (tech lead)', 'BETO': 'Beto (candidato)', 'LLM': 'Tico (narrador)'})
    falas = ''.join(f'<li><strong>{nomes[f["quem"]]}:</strong> {html.escape(f.get("legenda", f["texto"]))}</li>' for f in r['falas'])
    dur = duracao(slug)
    dur = f' ({dur}, com som)' if dur else ' (com som)'
    titulo = html.escape(r.get('titulo', slug))
    return (f'<figure class="video-8bit" data-video-pronto="{slug}" aria-labelledby="v-{slug}">'
            f'<video controls preload="none" playsinline poster="video/{slug}-capa.jpg" width="1920" height="1080">'
            f'<source src="video/{slug}.mp4" type="video/mp4">Seu navegador não reproduz vídeo. Use a transcrição abaixo.</video>'
            f'<figcaption id="v-{slug}"><b>{ic} {rot} · {titulo}</b>{dur}. {leg}</figcaption>'
            f'<details><summary>Transcrição do vídeo</summary><ol class="transcricao">{falas}</ol></details></figure>')


def main():
    total = 0
    for idx in sorted((RAIZ / 'capitulos').glob('*/index.html')):
        txt = idx.read_text()
        novo = txt

        def troca(m):
            slug = m.group(1) or m.group(2)
            if not (idx.parent / 'video' / f'{slug}.mp4').exists() or not (ROT / f'{slug}.json').exists():
                return m.group(0)
            return player(slug)
        novo = re.sub(r'<div data-video="([a-z0-9-]+)"></div>|<figure class="video-8bit" data-video-pronto="([a-z0-9-]+)".*?</figure>',
                      troca, novo, flags=re.S)
        n = len(re.findall(r'data-video-pronto=', novo))
        falta = re.findall(r'<div data-video="([a-z0-9-]+)"></div>', novo)
        if novo != txt:
            idx.write_text(novo)
        total += n
        print(f'{idx.parent.name}: {n} player(s)' + (f' · sem vídeo ainda: {", ".join(falta)}' if falta else ''))
    print(f'total: {total}')


if __name__ == '__main__':
    main()
