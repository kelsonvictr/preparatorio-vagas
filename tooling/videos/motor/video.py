#!/usr/bin/env python3
"""Motor de vídeos do Preparatório Vagas (Tico/Beto/Lia, vozes ElevenLabs, HyperFrames).

Três formatos, todos descritos por um roteiro JSON em tooling/videos/roteiros/<slug>.json:

  tipo "pecas"       3D "peça por peça" (three.js, estilo do Cap 15 do curso Fullstack): tabuleiro na sala da
                     Programa AI; as peças caem com quique quando a fala as nomeia, cabos com rótulo ligam as
                     peças, pacotes voam em arco, destaques (brilho, erro, ok), editor digitando no canto, títulos
                     grandes, legenda palavra por palavra, "PEÇAS n/N", câmera automática e confete no fim.
                     A cena é genérica (motor/pecas/cena.js) e lê os tempos de assets/timings.js. Ver motor/pecas/LEIAME.md.
  tipo "entrevista"  entrevista simulada em 3D, no mesmo visual: a Lia (tech lead) e o Beto (candidato) frente a frente
                     na mesa da sala da Programa AI. A Lia pergunta, o Beto responde MAL (TENTATIVA 1), a sala congela
                     e o Tico (robô) vem para a frente explicar por quê (X vermelho sobre o Beto, tópicos na hora das
                     palavras), REBOBINANDO, o Beto responde BEM (TENTATIVA 2, selo verde, +1 PONTO), o Tico explica e
                     fecha com a regra. Cena em motor/entrevista/cena.js; câmera automática enquadra quem fala.
  tipo "conceito"    (LEGADO, fora do material desde 14/12/2026) estilo dos vídeos 8-bit do curso Fullstack: a sala da Programa AI em 8-bit, telão com quadros
                     que aparecem conforme a fala, turma reagindo, cartão "FASE COMPLETA!".

Uso (de qualquer pasta):
  python3 tooling/videos/motor/video.py validar  <slug|todos>     confere o roteiro (tamanhos, campos) sem gastar nada
  python3 tooling/videos/motor/video.py ensaio   <slug>           monta com vozes FALSAS (silêncio) para ver a cena
  python3 tooling/videos/motor/video.py vozes    <slug...>        gera as vozes (gasta créditos ElevenLabs) + whisper
  python3 tooling/videos/motor/video.py montar   <slug...>        monta compositions + carve da trilha + check
  python3 tooling/videos/motor/video.py render   <slug...>        renderiza e publica em capitulos/<cap>/video/
  python3 tooling/videos/motor/video.py tudo     <slug...>        vozes + montar + render
  python3 tooling/videos/motor/video.py custo    [slug...]        caracteres de voz que cada roteiro vai gastar
"""
from pathlib import Path
import html
import json
import re
import shutil
import subprocess
import sys

MOTOR = Path(__file__).resolve().parent
RAIZ = MOTOR.parents[2]                     # preparatorio-vagas/
ROTEIROS = MOTOR.parent / 'roteiros'
PROJETOS = MOTOR.parent / 'projetos'
SKILL = Path.home() / '.claude/skills/video-8bit-didatico/scripts'
CARVE = Path.home() / '.claude/skills/hyperframes-audio/scripts/carve.mjs'
HF = ['npx', '--yes', 'hyperframes@0.8.222']
sys.path.insert(0, str(MOTOR / 'pixel8'))
import lib  # noqa: E402
from lib import P as COR, svg, boneco, BETO, BETO_BOCA, LIA, LIA_BOCA, TICO, TICO_BOCA  # noqa: E402

PAPEIS = {'LLM', 'BETO', 'LIA'}
NOME_PAPEL = {'LLM': 'tico', 'BETO': 'beto', 'LIA': 'lia'}
SPRITES = {n: getattr(lib, n) for n in ('BANCO', 'SERVIDOR', 'CAIXA', 'DISQUETE', 'LAPTOP', 'MONSTRO', 'ESTRELA',
                                         'TOMADA', 'PLUGUE', 'GARRAFA', 'TICO2', 'COMANDA_LUT', 'CADERNO_LUT')}
ESC = html.escape


# ═════════════════════════════════════════════ roteiro e projeto
def carrega(slug):
    arq = ROTEIROS / f'{slug}.json'
    if not arq.exists():
        sys.exit(f'Roteiro não encontrado: {arq}')
    r = json.loads(arq.read_text())
    r.setdefault('slug', slug)
    return r


def todos():
    return sorted(p.stem for p in ROTEIROS.glob('*.json'))


def erros_roteiro(r):
    e = []
    if r.get('tipo') not in ('entrevista', 'conceito', 'pecas'):
        e.append('tipo deve ser "entrevista", "conceito" ou "pecas"')
    if not r.get('capitulo') or not (RAIZ / 'capitulos' / r.get('capitulo', '-')).exists():
        e.append(f'capitulo inexistente: {r.get("capitulo")}')
    falas = r.get('falas') or []
    if not 6 <= len(falas) <= (22 if r.get('tipo') == 'pecas' else 18):
        e.append(f'{len(falas)} falas (use de 6 a 18; pecas até 22)')
    for i, f in enumerate(falas, 1):
        if f.get('quem') not in PAPEIS:
            e.append(f'fala {i}: quem deve ser LLM (Tico), BETO ou LIA')
        t = f.get('texto', '')
        if not t.strip():
            e.append(f'fala {i}: texto vazio')
        if len(t) > 160:
            e.append(f'fala {i}: {len(t)} caracteres (máx. 160)')
        if len(f.get('legenda', t)) > 125:
            e.append(f'fala {i}: legenda com {len(f.get("legenda", t))} caracteres (máx. 125, divida a fala)')
        if re.search(r'[<>]|->|=>', f.get('legenda', t)):
            e.append(f'fala {i}: não use < > -> => na legenda')
    if r.get('tipo') == 'pecas':
        e += erros_pecas(r, len(falas))
        return e
    if r.get('tipo') == 'entrevista':
        mom = [f.get('momento') for f in falas]
        for m in ('pergunta', 'ruim', 'analise_ruim', 'boa', 'analise_boa', 'regra'):
            if m not in mom:
                e.append(f'falta fala com momento "{m}"')
        ordem = ['abertura', 'pergunta', 'ruim', 'analise_ruim', 'boa', 'analise_boa', 'reacao', 'regra']
        idx = [ordem.index(m) if m in ordem else -1 for m in mom]
        if -1 in idx:
            e.append('momento inválido em alguma fala (use: ' + ', '.join(ordem) + ')')
        elif idx != sorted(idx):
            e.append('momentos fora de ordem: ' + ' > '.join(ordem))
        if len(r.get('pergunta', '')) > 64:
            e.append(f'pergunta com {len(r.get("pergunta", ""))} caracteres (máx. 64)')
        for lado in ('ruim', 'boa'):
            bl = r.get(lado) or []
            if not 2 <= len(bl) <= 3:
                e.append(f'"{lado}" precisa de 2 ou 3 tópicos')
            for b in bl:
                if len(b) > 34:
                    e.append(f'tópico "{b}" com {len(b)} caracteres (máx. 34)')
        if len(r.get('tema', '')) > 22:
            e.append('tema com mais de 22 caracteres')
        if len((r.get('fim') or {}).get('frase', '')) > 90:
            e.append('fim.frase com mais de 90 caracteres')
    else:
        qs = r.get('quadros') or []
        if not qs:
            e.append('conceito precisa de "quadros"')
        for qi, q in enumerate(qs, 1):
            lay = q.get('layout', 'fluxo')
            if lay not in ('fluxo', 'lista', 'vs', 'grade'):
                e.append(f'quadro {qi}: layout inválido')
            if len(q.get('titulo', '')) > 30:
                e.append(f'quadro {qi}: título com mais de 30 caracteres')
            itens = q.get('itens') or []
            if lay == 'vs':
                cols = q.get('colunas') or []
                if len(cols) != 2:
                    e.append(f'quadro {qi}: vs precisa de 2 colunas')
                itens = [it for c in cols for it in c.get('itens', [])]
                for c in cols:
                    if len(c.get('titulo', '')) > 12:
                        e.append(f'quadro {qi}: título de coluna "{c.get("titulo")}" com mais de 12 caracteres')
            lim = {'fluxo': 10, 'grade': 14, 'lista': 34, 'vs': 18}[lay]
            maxn = {'fluxo': 4, 'grade': 6, 'lista': 5, 'vs': 4}[lay]
            if lay != 'vs' and not 1 <= len(itens) <= maxn:
                e.append(f'quadro {qi}: {len(itens)} itens (layout {lay} aceita até {maxn})')
            for it in itens:
                for linha in it.get('texto', '').split('|'):
                    if len(linha) > lim:
                        e.append(f'quadro {qi}: "{linha}" com {len(linha)} caracteres (layout {lay}: máx. {lim} por linha; use | para quebrar)')
                if it.get('sprite') and it['sprite'] not in SPRITES:
                    e.append(f'quadro {qi}: sprite {it["sprite"]} não existe ({", ".join(SPRITES)})')
        if len(r.get('titulo', '')) > 26:
            e.append('titulo (faixa) com mais de 26 caracteres')
        if len((r.get('fim') or {}).get('frase', '')) > 110:
            e.append('fim.frase com mais de 110 caracteres')
    return e


FORMAS = ('caixa', 'cilindro', 'tela', 'servidor', 'placa', 'pessoa', 'nuvem', 'fila', 'cadeado', 'engrenagem')


def erros_pecas(r, nf):
    e = []
    def ok_em(x, onde):
        if x is None:
            return
        f = x[0] if isinstance(x, list) else x
        if not isinstance(f, int) or not 1 <= f <= nf:
            e.append(f'{onde}: "em" aponta para fala {f} (existem {nf})')
    pecas = r.get('pecas') or []
    ids = [p.get('id') for p in pecas]
    if not 2 <= len(pecas) <= 9:
        e.append(f'{len(pecas)} peças (use de 2 a 9)')
    for p in pecas:
        o = f'peça {p.get("id")}'
        if p.get('forma', 'caixa') not in FORMAS:
            e.append(f'{o}: forma inválida (use {", ".join(FORMAS)})')
        if len(p.get('nome', '')) > 18: e.append(f'{o}: nome com mais de 18 caracteres')
        if len(p.get('sub', '')) > 24: e.append(f'{o}: sub com mais de 24 caracteres')
        if not (-7 <= float(p.get('x', 0)) <= 7 and -4 <= float(p.get('z', 0)) <= 4):
            e.append(f'{o}: x deve ficar entre -7 e 7 e z entre -4 e 4')
        ok_em(p.get('em'), o)
    pos = [(float(p.get('x', 0)), float(p.get('z', 0))) for p in pecas]
    for i in range(len(pos)):
        for j in range(i + 1, len(pos)):
            if abs(pos[i][0] - pos[j][0]) < 2.6 and abs(pos[i][1] - pos[j][1]) < 2.2:
                e.append(f'peças {ids[i]} e {ids[j]} muito perto (afaste: 2,6 em x ou 2,2 em z)')
    for chave, campos in (('ligacoes', ('de', 'para')), ('pacotes', ('de', 'para')), ('destaques', ('peca',))):
        for x in r.get(chave) or []:
            for c in campos:
                if x.get(c) not in ids:
                    e.append(f'{chave}: "{x.get(c)}" não é id de peça')
            ok_em(x.get('em'), chave)
            if len(x.get('rotulo', '')) > 20: e.append(f'{chave}: rótulo "{x.get("rotulo")}" com mais de 20 caracteres')
            if len(x.get('texto', '')) > 18: e.append(f'{chave}: texto "{x.get("texto")}" com mais de 18 caracteres')
    for t in r.get('titulos') or []:
        ok_em(t.get('em'), 'titulos')
        if len(t.get('texto', '')) > 32: e.append(f'título "{t.get("texto")}" com mais de 32 caracteres')
        if len(t.get('sub', '')) > 40: e.append(f'sub do título com mais de 40 caracteres')
    for ed in r.get('editor') or []:
        ok_em(ed.get('em'), 'editor')
        linhas = ed.get('codigo', '').split('\n')
        if len(linhas) > 6: e.append(f'editor {ed.get("arquivo")}: mais de 6 linhas')
        for l in linhas:
            if len(l) > 46: e.append(f'editor {ed.get("arquivo")}: linha com mais de 46 caracteres: {l}')
            if '->' in l or '=>' in l: e.append(f'editor {ed.get("arquivo")}: sem -> ou => no código do vídeo')
    if len(r.get('titulo', '')) > 40:
        e.append('titulo com mais de 40 caracteres')
    return e


def roteiro_voz(r):
    return {f'{i:02d}': [{k: v for k, v in (('role', f['quem']), ('text', f['texto']), ('legenda', f.get('legenda'))) if v}]
            for i, f in enumerate(r['falas'], 1)}


def prepara(r):
    d = PROJETOS / r['slug']
    for sub in ('voz', 'assets/fonts', 'assets/sfx', 'assets/voz', 'assets/audio', 'compositions'):
        (d / sub).mkdir(parents=True, exist_ok=True)
    for f in (MOTOR / 'fonts').iterdir():
        shutil.copy(f, d / 'assets/fonts' / f.name)
    shutil.copy(MOTOR / 'gsap.min.js', d / 'assets/gsap.min.js')
    shutil.copy(MOTOR / 'cast.json', d / 'voz/cast.json')
    (d / 'voz/roteiro.json').write_text(json.dumps(roteiro_voz(r), ensure_ascii=False, indent=2))
    (d / 'hyperframes.json').write_text(json.dumps({'paths': {'blocks': 'compositions', 'assets': 'assets'}}, indent=2))
    (d / 'meta.json').write_text(json.dumps({'id': r['slug'], 'name': r['slug']}))
    (d / '.gitignore').write_text('node_modules/\nsnapshots/\nrenders/\n.hyperframes/\n.thumbnails/\n.waveform-cache/\n')
    return d


# ═════════════════════════════════════════════ vozes
def vozes(slug):
    r = carrega(slug)
    d = prepara(r)
    subprocess.run(['node', str(SKILL / 'generate-audio.mjs'), '--project', str(d / 'voz'), '--generate'], check=True)
    for f in (d / 'voz/audio').glob('*.mp3'):
        shutil.copy(f, d / 'assets/voz' / f.name)
    subprocess.run(['python3', str(SKILL / 'palavras.py'), str(d)], check=True)


def vozes_falsas(d, r):
    """Ensaio: silêncio com a duração estimada pelo texto (sem gastar créditos)."""
    man = {}
    for k, v in roteiro_voz(r).items():
        dur = round(max(1.4, len(v[0]['text']) * 0.068), 2)
        nome = f'ensaio-{k}.mp3'
        alvo = d / 'assets/voz' / nome
        if not alvo.exists():
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', str(dur),
                            '-b:a', '64k', str(alvo)], check=True)
        man[k] = [{'file': nome, 'role': v[0]['role'], 'text': v[0]['text'], 'duration': dur}]
    (d / 'voz/audio').mkdir(parents=True, exist_ok=True)
    (d / 'voz/audio/manifest.js').write_text('window.VOZES = ' + json.dumps(man, ensure_ascii=False) + ';\n')
    pal = {}
    for k, v in man.items():
        ws = v[0]['text'].split()
        pal[k] = [[w, round(v[0]['duration'] * i / max(1, len(ws)), 2)] for i, w in enumerate(ws)]
    (d / 'voz/palavras.json').write_text(json.dumps(pal, ensure_ascii=False))


# ═════════════════════════════════════════════ peças comuns
def quando(F, ks, alvo, padrao):
    """alvo = número da fala (1-based) ou [fala, palavra]. Devolve o tempo global."""
    if alvo is None:
        return padrao
    if isinstance(alvo, (int, float)):
        alvo = [int(alvo), None]
    k = ks[int(alvo[0]) - 1]
    if alvo[1] is None:
        return F[k]['s']
    return lib.palavra(F, k, int(alvo[1]))


def legenda_txt(r, i):
    f = r['falas'][i]
    return f.get('legenda', f['texto'])


# ═════════════════════════════════════════════ formato ENTREVISTA (3D, estilo do Cap 15 do Fullstack)
ENTREVISTA = MOTOR / 'entrevista'
SOM_ENTREVISTA = {'titulo': ('ding', .6), 'abre': ('whoosh', .6), 'pergunta': ('pop', .7), 'congela': ('boom', .45),
                  'x': ('erro', .6), 'topico_mal': ('pop', .6), 'rebobina': ('moer', .5), 'rebobina2': ('whoosh', .6),
                  'ok': ('ding', .7), 'topico_bem': ('snap', .8), 'ponto': ('tada', .6), 'regra': ('sino', .5),
                  'card': ('whoosh', .6), 'fim': ('tada', .7)}
# câmera: um tiro por fala (quem fala), com tiros extras nas viradas
TIRO_PAPEL = {'LIA': 'lia', 'BETO': 'beto', 'LLM': 'tico'}


def ordem_entrevista(r):
    """Pausa antes de cada fala. As viradas ganham respiro para os títulos: TENTATIVA 1 antes da resposta ruim,
    REBOBINANDO + TENTATIVA 2 antes da boa, e a abertura com o título ENTREVISTA SIMULADA."""
    pausas = {'abertura': 0.4, 'pergunta': 0.6, 'ruim': 1.5, 'analise_ruim': 1.2, 'boa': 3.1, 'analise_boa': 1.2,
              'reacao': 1.0, 'regra': 1.0}
    o, ant = [], None
    for i, f in enumerate(r['falas'], 1):
        m = f.get('momento')
        p = 2.9 if i == 1 else (pausas.get(m, 0.45) if m != ant else 0.4)
        o.append((f'{i:02d}', p)); ant = m
    return o


def topicos_na_fala(d, F, ks, lado_ks, textos, a, b):
    """Cada tópico (X ou ✓) entra quando o Tico diz uma palavra dele; sem palavra em comum, entra espaçado.
    Os tempos ficam em ordem e com pelo menos 1,1 s entre um e outro."""
    arq = d / 'voz/palavras.json'
    pal = json.loads(arq.read_text()) if arq.exists() else {}
    faladas = []  # (tempo global, palavra normalizada)
    for k in lado_ks:
        for j, w in enumerate(pal.get(k, [])):
            faladas.append((lib.palavra(F, k, j), norm(w[0])))
    n = len(textos)
    passo = (b - a) / (n + 0.4)
    padrao = [a + 0.6 + i * passo for i in range(n)]
    ts, desde = [], 0
    for i, txt in enumerate(textos):
        chave = {norm(w) for w in re.split(r'[\s/.,·()+:-]+', txt) if len(norm(w)) >= 3} - PARADAS
        t = None
        for j in range(desde, len(faladas)):
            if faladas[j][1] in chave or any(len(c) >= 5 and faladas[j][1].startswith(c[:5]) for c in chave):
                t, desde = faladas[j][0] - 0.2, j + 1
                break
        t = padrao[i] if t is None else t
        if ts:
            t = max(t, ts[-1] + 1.1)
        ts.append(round(min(t, b - 0.8 - (n - 1 - i) * 0.6), 3))
    return ts


def cena_entrevista(r, F, d):
    """Tempos de tudo (títulos, câmera, pausas do Tico, tópicos, selos, fim) + efeitos sonoros."""
    ks = list(F)
    mom = {k: r['falas'][i].get('momento') for i, k in enumerate(ks)}
    def grupo(m):
        return [k for k in ks if mom[k] == m]
    def ini(m):
        g = grupo(m); return F[g[0]]['s'] if g else None
    def fim(m):
        g = grupo(m); return F[g[-1]]['s'] + F[g[-1]]['d'] if g else None
    ult = F[ks[-1]]
    fim_fala = ult['s'] + ult['d']
    E = {'pergunta': ini('pergunta') - 0.1,
         'pausa1': fim('ruim') + 0.25, 'pausa1_fim': fim('analise_ruim') + 0.35,
         'pausa2': fim('boa') + 0.25, 'pausa2_fim': fim('analise_boa') + 0.35,
         'regra': ini('regra') - 0.3, 'card': fim_fala + 0.9}
    E['t1'] = ini('ruim') - 1.35
    E['rebobina'] = E['pausa1_fim'] + 0.15
    E['t2'] = ini('boa') - 1.5
    E['ponto'] = (ini('reacao') + 0.3) if ini('reacao') is not None else E['pausa2'] + 0.8
    E['ok_fim'] = E['ponto'] if ini('reacao') is not None else E['regra']  # o selo dá lugar ao +1 PONTO
    if ini('abertura') is not None:
        E['abre'], E['abre_fim'] = ini('abertura') - 0.1, fim('abertura') + 0.3
    E = {k: round(v, 3) for k, v in E.items()}
    total = round(E['card'] + 4.2, 2)

    # o Tico vem para a frente nas falas dele e na regra; a sala congela nas pausas e na regra
    frente = []
    for k in ks:
        if F[k]['role'] != 'LLM':
            continue
        a, b = F[k]['s'] - 0.6, F[k]['s'] + F[k]['d'] + 0.4
        if frente and a - frente[-1][1] < 1.6:
            frente[-1][1] = b
        else:
            frente.append([a, b])
    frente[-1][1] = max(frente[-1][1], total + 1)
    congela = [[E['pausa1'], E['pausa1_fim']], [E['pausa2'], E['pausa2_fim']], [E['regra'], total + 1]]

    tiros = [[0, 'geral', 0]]
    def tiro(t, nome, rapido=0):
        t = round(max(0, t), 3)
        if tiros[-1][1] == nome:
            return
        if len(tiros) > 1 and t - tiros[-1][0] < 0.9:  # dois cortes colados: fica só o último
            tiros[-1][1:] = [nome, rapido]
            return
        tiros.append([t, nome, rapido])
    for i, k in enumerate(ks):
        m, quem = mom[k], F[k]['role']
        if m == 'ruim' and k == grupo('ruim')[0]:
            tiro(E['t1'] - 0.2, 'dupla')
            tiro(F[k]['s'] - 0.4, 'beto')
        elif m == 'boa' and k == grupo('boa')[0]:
            tiro(E['rebobina'], 'geral', 1)
            tiro(E['t2'] + 0.2, 'dupla')
            tiro(F[k]['s'] - 0.4, 'beto')
        elif quem == 'LLM':
            tiro(F[k]['s'] - 0.7, 'tico')
        elif m == 'reacao':  # a Lia reage com os dois em cena (o +1 PONTO aparece sobre o Beto)
            tiro(F[k]['s'] - 0.4, 'dupla' if quem == 'LIA' else TIRO_PAPEL[quem] + '2')
        else:
            tiro(F[k]['s'] - 0.4, TIRO_PAPEL[quem])

    tr = topicos_na_fala(d, F, ks, grupo('analise_ruim'), r['ruim'], F[grupo('analise_ruim')[0]]['s'], E['pausa1_fim'])
    tb = topicos_na_fala(d, F, ks, grupo('analise_boa'), r['boa'], F[grupo('analise_boa')[0]]['s'], E['pausa2_fim'])
    tema = r.get('tema', '')
    tits = [{'texto': 'TENTATIVA 1', 'sub': '', 't': E['t1'], 'dur': 1.3},
            {'texto': 'REBOBINANDO', 'sub': '', 't': E['rebobina'] + 0.1, 'dur': 1.2},
            {'texto': 'TENTATIVA 2', 'sub': '', 't': E['t2'] + 0.15, 'dur': 1.3}]
    tits.insert(0, {'texto': 'ENTREVISTA SIMULADA', 'sub': tema, 't': 0.25, 'dur': 2.35})
    fimr = r.get('fim') or {}
    regra = fimr.get('frase_html', ESC(fimr.get('frase', '')))
    chaves = {norm(w) for w in r.get('palavras_chave') or []}
    linhas = [{'s': F[k]['s'], 'd': F[k]['d'], 'quem': F[k]['role'], 'w': palavras_legenda(r, F, k, i, chaves)} for i, k in enumerate(ks)]
    nomes = {}
    if 'abre' in E:  # na abertura, cada papel aparece quando o Tico fala o nome
        arq = d / 'voz/palavras.json'
        pal = json.loads(arq.read_text()) if arq.exists() else {}
        k0 = grupo('abertura')[0]
        for papel in ('lia', 'beto', 'tico'):
            j = next((j for j, w in enumerate(pal.get(k0, [])) if norm(w[0]) == papel), None)
            nomes[papel] = lib.palavra(F, k0, j) - 0.1 if j is not None else None
        base = F[k0]['s'] + 0.3
        for i, papel in enumerate(('lia', 'beto', 'tico')):
            nomes[papel] = round(nomes[papel] if nomes[papel] is not None else base + i * 1.2, 3)
        nomes['beto'] = max(nomes['beto'], nomes['lia'] + 0.6)
        nomes['tico'] = max(nomes['tico'], nomes['beto'] + 0.6)
    T = {'total': total, 'ev': E, 'tiros': tiros, 'frente': frente, 'congela': congela, 'titulos': tits,
         'linhas': linhas, 'nomes': nomes, 'regra': regra,
         'ruim': [{'texto': x, 't': t} for x, t in zip(r['ruim'], tr)],
         'boa': [{'texto': x, 't': t} for x, t in zip(r['boa'], tb)],
         'quadro': r.get('quadro', 'Preparatório Vagas · Prof. Kelson')}

    sfx = []
    def som(nome, t):
        arq, vol = SOM_ENTREVISTA[nome]
        if 0 <= t < total - 0.3:
            sfx.append((f'assets/sfx/{arq}.mp3', round(t, 3), vol))
    som('abre', 0.2); som('titulo', 0.35)
    som('pergunta', E['pergunta'] + 0.1)
    som('titulo', E['t1'] + 0.05)
    som('congela', E['pausa1']); som('x', E['pausa1'] + 0.55)
    for t in tr:
        som('topico_mal', t)
    som('rebobina', E['rebobina']); som('rebobina2', E['rebobina'] + 0.9)
    som('titulo', E['t2'] + 0.2)
    som('congela', E['pausa2']); som('ok', E['pausa2'] + 0.15)
    for t in tb:
        som('topico_bem', t)
    som('ponto', E['ponto'])
    som('regra', E['regra'] + 0.1)
    som('card', E['card']); som('fim', E['card'] + 0.3)
    return T, sorted(sfx, key=lambda s: s[1]), total


def pagina_entrevista(r, total, audios):
    fimr = r.get('fim') or {}
    frase = fimr.get('frase_html', ESC(fimr.get('frase', '')))
    rodape = r.get('rodape', 'Entrevista simulada · ' + r.get('tema', '') + ' · Preparatório Vagas · Programa AI')
    return f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1920, height=1080" />
<title>{ESC(r.get('titulo', r['slug']))} · Preparatório Vagas · Programa AI</title>
<link rel="stylesheet" href="assets/hud.css" />
<script type="importmap">{{"imports": {{"three": "./assets/vendor/three.module.js", "three/addons/": "./assets/vendor/addons/"}}}}</script>
<script src="assets/gsap.min.js"></script>
<script src="assets/timings.js"></script>
</head>
<body style="width:1920px;height:1080px">
<div id="root" data-composition-id="main" data-start="0" data-duration="{total}" data-width="1920" data-height="1080" data-fps="30">
  <canvas id="cena" width="1920" height="1080"></canvas>
  <div id="vhs" data-layout-allow-overlap data-layout-allow-occlusion></div>
  <div id="rotulos" data-layout-ignore></div>
  <div id="pergunta" data-layout-ignore><span class="tag">PERGUNTA</span><span class="txt">{ESC(r['pergunta'])}</span></div>
  <div id="pausa" data-layout-ignore><i></i><i></i>PAUSA DO TICO</div>
  <div id="painel" data-layout-ignore></div>
  <div id="titulo-peca" data-layout-ignore><span id="titulo-texto"></span><span id="titulo-sub"></span></div>
  <div id="legenda" data-layout-ignore><span id="quem"></span><span id="palavra"></span></div>
  <div id="fim" data-layout-allow-overlap data-layout-allow-occlusion><img src="assets/logo-full.svg" alt="Programa AI" />
    <h1>{ESC(fimr.get('titulo', 'MANDOU BEM!'))}</h1><div class="frase">{frase}</div><div class="rodape">{ESC(rodape)}</div></div>
{audios}
</div>
<script>
  // A cena 3D é desenhada no hf-seek (assets/cena.js); a linha do tempo GSAP só registra a composição.
  window.__timelines = window.__timelines || {{}};
  window.__timelines["main"] = gsap.timeline({{ paused: true }});
</script>
<script type="module" src="assets/cena.js"></script>
</body>
</html>
'''


def faixas_audio(d, F, sfx, total):
    """Trilha (faixa 9), vozes (8) e efeitos (1 a 7, sem sobrepor na mesma faixa)."""
    tags = [f'<audio id="trilha" src="assets/audio/trilha.wav" data-start="0" data-duration="{total}" data-track-index="9" data-volume="0.28"></audio>']
    tags += [f'<audio id="voz-{k}" src="assets/voz/{f["file"]}" data-start="{f["s"]}" data-duration="{f["d"]}" data-track-index="8"></audio>'
             for k, f in F.items()]
    durs, livre = {}, {}
    for i, (arq, t, vol) in enumerate(sfx):
        dur = durs.setdefault(arq, round(lib.duracao(d / arq), 3))
        dur = min(dur, round(total - t, 3))
        faixa = next((f for f in range(7, 0, -1) if livre.get(f, -1) <= t), 1)
        livre[faixa] = t + dur + .01
        tags.append(f'<audio id="sfx-{i:03d}" src="{arq}" data-start="{t}" data-duration="{dur}" data-track-index="{faixa}" data-volume="{vol}"></audio>')
    return '\n'.join(tags)


def montar_entrevista(d, r, F):
    # mesma base 3D do formato pecas (three.js, fontes, efeitos, logo), com a cena e o HUD da entrevista
    for sub in ('vendor', 'sfx', 'fonts'):
        shutil.copytree(PECAS / sub, d / 'assets' / sub, dirs_exist_ok=True)
    shutil.copy(PECAS / 'logo-full.svg', d / 'assets/logo-full.svg')
    for arq in ('cena.js', 'hud.css'):
        shutil.copy(ENTREVISTA / arq, d / 'assets' / arq)
    T, sfx, total = cena_entrevista(r, F, d)
    (d / 'assets/timings.js').write_text('// Gerado por tooling/videos/motor/video.py a partir do roteiro. Fonte única de tempo da cena.\n'
                                         f'window.T = {json.dumps(T, ensure_ascii=False)};\n')
    lib.chiptune.salvar(d / 'assets/audio/trilha.wav', trilha_marimba(total, 150 + sum(map(ord, r['slug'])) % 50))
    (d / 'index.html').write_text(pagina_entrevista(r, total, faixas_audio(d, F, sfx, total)))
    print(f'{r["slug"]}: {len(F)} falas, {len(sfx)} efeitos, {total}s')
    return total


# ═════════════════════════════════════════════ formato CONCEITO (sala 8-bit, telão com quadros)
CSS_CONCEITO = """
.quadro{position:absolute;inset:0}
.quadro h4{margin:0 0 20px;font-size:24px;font-weight:400;color:#29366f;white-space:nowrap}
.itens{position:absolute;left:0;right:0;top:56px;bottom:0;display:flex}
.itens.fluxo{align-items:center;justify-content:center;gap:16px}
.itens.grade{flex-wrap:wrap;align-content:center;justify-content:center;gap:16px}
.itens.lista{flex-direction:column;justify-content:center;gap:14px}
.itens.vs{gap:18px}
.coluna{flex:1;display:flex;flex-direction:column;gap:12px;padding:14px;border:5px solid #1a1c2c;background:#fff}
.coluna h5{margin:0 0 6px;font-size:22px;font-weight:400;text-align:center}
.item{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:14px 10px;border:5px solid #1a1c2c;text-align:center;box-sizing:border-box}
.fluxo .item{width:190px;min-height:170px;font-size:18px;line-height:1.5}
.grade .item{width:265px;min-height:110px;font-size:17px;line-height:1.5}
.lista .item{flex-direction:row;justify-content:flex-start;gap:18px;padding:10px 18px;font-family:"Pixelify Sans",monospace;font-weight:700;font-size:34px;line-height:1.15;text-align:left}
.vs .item{flex-direction:row;justify-content:flex-start;gap:12px;padding:8px 12px;font-family:"Pixelify Sans",monospace;font-weight:700;font-size:28px;text-align:left}
.item .lin{display:block}
.seta{flex:none;width:0;height:0;border-top:16px solid transparent;border-bottom:16px solid transparent;border-left:22px solid #1a1c2c}
.marca{position:absolute;right:-14px;top:-18px;padding:6px 8px;font-family:"Press Start 2P",monospace;font-size:18px;color:#f4f4f4;border:4px solid #1a1c2c}
.marca.ok{background:#257179}.marca.x{background:#b13e53}
.risco{position:absolute;left:-6px;right:-6px;top:50%;height:8px;background:#b13e53;transform:rotate(-8deg)}
"""


def conteudo_item(it):
    linhas = ''.join(f'<span class="lin">{ESC(l)}</span>' for l in it['texto'].split('|'))
    spr = svg(SPRITES[it['sprite']], 6) if it.get('sprite') else ''
    return spr + f'<span>{linhas}</span>'


def cena_conceito(r, F):
    ks = list(F)
    ultimo = F[ks[-1]]
    TOTAL = round(ultimo['s'] + ultimo['d'] + 4.8, 2)
    T = {'fimcard': round(ultimo['s'] + ultimo['d'] + 0.4, 2), 'telao': 2.5}
    js_extra, sfx, quadros_html = [], [], []
    qs = r['quadros']
    t_q = [max(2.5, quando(F, ks, q.get('desde', 1), 2.5) - 0.2) for q in qs]
    n_item = 0
    for qi, q in enumerate(qs):
        lay = q.get('layout', 'fluxo')
        ts = t_q[qi]
        T[f'q{qi}'] = round(ts, 2)
        partes, itens = [], []
        if lay == 'vs':
            cols = []
            for ci, c in enumerate(q['colunas']):
                cor = c.get('cor', 'w')
                bloco = []
                for it in c.get('itens', []):
                    iid = f'it{n_item}'; n_item += 1
                    itens.append((iid, it))
                    bloco.append(f'<div class="item" id="cena-{iid}" style="background:{COR[it.get("cor", cor)]}">{conteudo_item(it)}</div>')
                cols.append(f'<div class="coluna"><h5>{ESC(c.get("titulo", ""))}</h5>{"".join(bloco)}</div>')
            partes = cols
        else:
            for j, it in enumerate(q.get('itens', [])):
                iid = f'it{n_item}'; n_item += 1
                itens.append((iid, it))
                if lay == 'fluxo' and j:
                    partes.append(f'<div class="seta" id="cena-{iid}-seta"></div>')
                partes.append(f'<div class="item" id="cena-{iid}" style="background:{COR[it.get("cor", "w")]}">{conteudo_item(it)}</div>')
        quadros_html.append(f'<div class="quadro" id="cena-q{qi}"><h4>{ESC(q.get("titulo", ""))}</h4>'
                            f'<div class="itens {lay}">{"".join(partes)}</div></div>')
        js_extra.append(f'tl.set(P("q{qi}"), {{ opacity: 0 }}, 0); tl.set(P("q{qi}"), {{ opacity: 1 }}, T.q{qi});')
        if qi:
            js_extra.append(f'tl.set(P("q{qi - 1}"), {{ opacity: 0 }}, T.q{qi});')
        for j, (iid, it) in enumerate(itens):
            t = round(max(ts + 0.15, quando(F, ks, it.get('em'), ts + 0.5 + j * 0.8)), 2)
            T[iid] = t
            js_extra.append(f'tl.set(P("{iid}"), {{ opacity: 0 }}, 0); surge("{iid}", T.{iid});')
            if lay == 'fluxo' and f'<div class="seta" id="cena-{iid}-seta">' in ''.join(partes):
                js_extra.append(f'tl.set(P("{iid}-seta"), {{ opacity: 0 }}, 0); surge("{iid}-seta", T.{iid});')
            sfx.append(('assets/sfx/blip.wav', t, 0.3))
            m = it.get('marca')
            if m:
                tm = round(quando(F, ks, m.get('em'), t + 1.2), 2)
                T[f'{iid}m'] = tm
                tipo = m.get('tipo', 'ok')
                if tipo in ('ok', 'x'):
                    quadros_html[-1] = quadros_html[-1].replace(
                        f'id="cena-{iid}" style', f'id="cena-{iid}" style', 1)
                    # carimbo dentro do item
                    alvo = f'<div class="item" id="cena-{iid}"'
                    pos = quadros_html[-1].find(alvo)
                    fecha = quadros_html[-1].find('>', pos) + 1
                    quadros_html[-1] = quadros_html[-1][:fecha] + f'<span class="marca {tipo}" id="cena-{iid}-m">{"OK" if tipo == "ok" else "X"}</span>' + quadros_html[-1][fecha:]
                    js_extra.append(f'tl.set(P("{iid}-m"), {{ opacity: 0 }}, 0); surge("{iid}-m", T.{iid}m);')
                    sfx.append(('assets/sfx/pronto.wav' if tipo == 'ok' else 'assets/sfx/gameover.wav', tm, 0.4))
                elif tipo == 'risca':
                    alvo = f'<div class="item" id="cena-{iid}"'
                    pos = quadros_html[-1].find(alvo)
                    fecha = quadros_html[-1].find('>', pos) + 1
                    quadros_html[-1] = quadros_html[-1][:fecha] + f'<span class="risco" id="cena-{iid}-m"></span>' + quadros_html[-1][fecha:]
                    js_extra.append(f'tl.set(P("{iid}-m"), {{ opacity: 0 }}, 0); surge("{iid}-m", T.{iid}m);')
                    sfx.append(('assets/sfx/lixo.wav', tm, 0.4))
                elif tipo == 'pisca':
                    js_extra.append(f'pisca("{iid}", T.{iid}m, 3);')
                elif tipo == 'treme':
                    js_extra.append(f'treme("{iid}", T.{iid}m);')
                    sfx.append(('assets/sfx/gameover.wav', tm, 0.35))
    for ri, re_ in enumerate(r.get('reacoes', [])):
        t = round(quando(F, ks, re_.get('em'), 5), 2)
        T[f'rea{ri}'] = t
        js_extra.append(f'reage({int(re_.get("aluno", ri % 4)) % 4}, {json.dumps(re_.get("txt", "UAU"))}, T.rea{ri});')
        sfx.append(('assets/sfx/coin.wav', t, 0.25))
    tela = '<div class="tela">' + ''.join(quadros_html) + '</div>'
    fimr = r.get('fim') or {}
    hud = r.get('hud') or ['PREPARATORIO VAGAS', 'FASE 1']
    corpo = lib.cena_padrao('cena', tela, (ESC(hud[0]), f'<b>{ESC(hud[1])}</b>'),
                            (ESC(r.get('faixa_topo', 'SALA DA PROGRAMA AI')), ESC(r['titulo'].upper())),
                            (ESC(fimr.get('titulo', 'FASE COMPLETA!')), ESC(fimr.get('sub', '+1 CONCEITO')),
                             fimr.get('frase_html', ESC(fimr.get('frase', '')))))
    js = ['tl.set([P("fimcard"), P("telao")], { opacity: 0 }, 0);', 'faixa(0.1, 2.3);',
          'tl.fromTo(P("telao"), { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "steps(2)" }, T.telao);']
    js += [f'falar("{NOME_PAPEL[F[k]["role"]]}", "{k}");' for k in ks]
    js += js_extra + ['fimDeFase(T.fimcard);']
    sfx = [('assets/sfx/start.wav', 0.3, 0.5)] + sfx + [('assets/sfx/fanfarra.wav', T['fimcard'], 0.55)]
    meio = TOTAL * 0.55
    secoes = [(0, 3.5, 132, ['C', 'G'], 'intro'), (3.5, meio, 120, ['C', 'G', 'Am', 'F'], 'fase1'),
              (meio, T['fimcard'], 126, ['F', 'C', 'G', 'Am'], 'fase2'), (T['fimcard'], TOTAL, 110, ['Am', 'F', 'C', 'G'], 'final')]
    return CSS_CONCEITO, corpo, '\n'.join(js), T, sfx, TOTAL, secoes


def ordem_conceito(r):
    return [(f'{i:02d}', 2.7 if i == 1 else float(f.get('pausa', 0.45))) for i, f in enumerate(r['falas'], 1)]


# ═════════════════════════════════════════════ formato PECAS (3D peça por peça, estilo do Cap 15 do Fullstack)
PECAS = MOTOR / 'pecas'
SOM_PECAS = {'peca': ('pop', .7), 'ligacao': ('snap', .7), 'ligacao_fim': ('pop', .5), 'pacote': ('whoosh', .7),
             'chega': ('pop', .6), 'brilho': ('sino', .55), 'erro': ('erro', .7), 'ok': ('ding', .6), 'titulo': ('ding', .7),
             'editor': ('digita', .35), 'final': ('tada', .75), 'card': ('whoosh', .6)}
PARADAS = set('a o e é as os um uma uns umas de da do das dos em no na nos nas por pra para com sem que se ao à'
              ' mas ou já não sim ele ela eles elas isso esse essa este esta aqui ali lá eu você tu nós the and'.split())


def norm(x):
    import unicodedata
    x = unicodedata.normalize('NFD', x.lower())
    return re.sub(r'[^a-z0-9@_]', '', ''.join(c for c in x if unicodedata.category(c) != 'Mn'))


def ordem_pecas(r):
    """Pausa antes de cada fala; a fala que tem um título ganha respiro depois dela."""
    def fala(x):
        return None if x is None else int(x[0] if isinstance(x, list) else x)
    com_titulo = {fala(t.get('em')) for t in r.get('titulos') or []}
    o = []
    for i, f in enumerate(r['falas'], 1):
        p = 1.0 if i == 1 else float(f.get('pausa', 0.45))
        if i - 1 in com_titulo:
            p = max(p, 1.0)
        o.append((f'{i:02d}', p))
    return o


def chaves_legenda(r):
    """Palavras que a legenda pinta de amarelo: nomes das peças, siglas, números, @anotações e as do roteiro."""
    ch = set()
    for p in r.get('pecas') or []:
        ch |= {norm(w) for w in re.split(r'[\s/.,·()-]+', p.get('nome', '')) if len(norm(w)) >= 3}
    ch |= {norm(w) for w in r.get('palavras_chave') or []}
    return ch - PARADAS


def palavras_legenda(r, F, k, i, chaves):
    """Legenda escrita (campo legenda) com o tempo das palavras FALADAS (texto): a j-ésima escrita usa a palavra
    falada proporcional. Cada item: [palavra, tempo global, 1 se é palavra-chave]."""
    f = F[k]
    escritas = legenda_txt(r, i).replace('...', '…').split()
    ws, n = f['w'], len(escritas)
    out = []
    for j, w in enumerate(escritas):
        if ws:
            tw = ws[round(j * (len(ws) - 1) / max(1, n - 1))]
        else:
            tw = f['d'] * j / max(1, n)
        nw = norm(w)
        kw = nw in chaves or bool(re.search(r'\d', w)) or w.startswith('@') or len(re.findall(r'[A-Z]', w)) >= 2
        out.append([w, round(f['s'] + tw, 3), int(kw and nw not in PARADAS)])
    return out


def cena_pecas(r, F):
    """Tempos de tudo (peças, cabos, pacotes, destaques, títulos, editor, fim) + efeitos sonoros."""
    ks = list(F)
    ult = F[ks[-1]]
    fim_fala = ult['s'] + ult['d']
    fimr = r.get('fim') or {}
    t_final = quando(F, ks, fimr.get('em'), ult['s'])
    if fimr.get('em') is None:  # o "PARABÉNS!" não atropela o último título
        t_tits = [quando(F, ks, x.get('em'), 0) for x in r.get('titulos') or [] if x.get('em') is not None]
        t_final = max([t_final] + [t + 3.3 for t in t_tits])
    t_final = round(t_final, 3)
    t_card = round(max(fim_fala + 0.6, t_final + 3.0), 3)
    total = round(t_card + 3.6, 2)
    sfx = []
    def som(nome, t):
        arq, vol = SOM_PECAS[nome]
        if 0 <= t < total - 0.3:
            sfx.append((f'assets/sfx/{arq}.mp3', round(t, 3), vol))

    pecas, seq = [], 0
    for p in r['pecas']:
        if p.get('em') is None:
            t = F[ks[0]]['s'] + 0.4 + seq * 0.7; seq += 1
        else:
            t = quando(F, ks, p['em'], 0)
        pecas.append({'id': p['id'], 'nome': p.get('nome', p['id']), 'sub': p.get('sub', ''), 'forma': p.get('forma', 'caixa'),
                      'cor': p.get('cor', '#3d9bf0'), 'x': float(p.get('x', 0)), 'z': float(p.get('z', 0)), 't': round(t, 3)})
        som('peca', t + 0.35)
    tp = {p['id']: p['t'] for p in pecas}
    def depois(t, ids, onde):
        """Cabo, pacote ou destaque nunca acontece antes de a peça cair: adia e avisa."""
        cai = max(tp[i] for i in ids)
        if t < cai - 0.05:
            print(f'  aviso: {onde} em {t:.2f}s, antes de a peça aparecer ({cai:.2f}s): adiado; ajuste o "em"')
        return max(t, cai + 0.5)
    ligs = []
    for l in r.get('ligacoes') or []:
        t = depois(quando(F, ks, l.get('em'), max(tp[l['de']], tp[l['para']]) + 1.0), (l['de'], l['para']), f'ligacao {l["de"]}/{l["para"]}')
        ligs.append({**{k: l[k] for k in ('de', 'para', 'rotulo', 'cor') if l.get(k)}, 't': round(t, 3)})
        som('ligacao', t); som('ligacao_fim', t + 0.85)
    pacs = []
    for x in r.get('pacotes') or []:
        t = depois(quando(F, ks, x.get('em'), max(tp[x['de']], tp[x['para']]) + 1.6), (x['de'], x['para']), f'pacote {x["de"]}/{x["para"]}')
        pacs.append({**{k: x[k] for k in ('de', 'para', 'texto', 'cor') if x.get(k)}, 't': round(t, 3)})
        som('pacote', t); som('chega', t + 1.55)
    dests = []
    for x in r.get('destaques') or []:
        t = depois(quando(F, ks, x.get('em'), tp[x['peca']] + 1.2), (x['peca'],), f'destaque {x["peca"]}')
        tipo = x.get('tipo', 'brilho') if x.get('tipo', 'brilho') in ('brilho', 'erro', 'ok') else 'brilho'
        dests.append({'peca': x['peca'], 'tipo': tipo, 'texto': x.get('texto', ''), 't': round(t, 3)})
        som(tipo, t + (0.15 if tipo != 'brilho' else 0))
    ords = sorted(tp.values())
    tits = []
    for i, x in enumerate(r.get('titulos') or []):
        t = quando(F, ks, x.get('em'), ords[min(i, len(ords) - 1)] + 2.5)
        tits.append({'texto': x.get('texto', ''), 'sub': x.get('sub', ''), 't': round(t, 3)})
        som('titulo', t)
    eds = []
    for i, x in enumerate(r.get('editor') or []):
        t = quando(F, ks, x.get('em'), max(0.5, ords[min(i, len(ords) - 1)] - 0.5))
        e = {'arquivo': x.get('arquivo', 'codigo'), 'codigo': x.get('codigo', ''), 't': round(t, 3)}
        for k in ('autor', 'segura'):
            if k in x:
                e[k] = x[k]
        eds.append(e)
        som('editor', t + 0.15)
    som('final', t_final); som('card', t_card)
    chaves = chaves_legenda(r)
    linhas = [{'s': F[k]['s'], 'd': F[k]['d'], 'w': palavras_legenda(r, F, k, i, chaves)} for i, k in enumerate(ks)]
    titulo = r.get('titulo', r['slug'])
    if ',' in titulo:  # "A API Spring, peça por peça": o que vem depois da vírgula ganha destaque no cartão final
        a, b = titulo.rsplit(',', 1)
        h1 = f'{ESC(a)}, <em>{ESC(b.strip())}</em>'
    else:
        h1 = ESC(titulo)
    T = {'total': total, 'card': t_card, 'pecas': pecas, 'ligacoes': ligs, 'pacotes': pacs, 'destaques': dests,
         'titulos': tits, 'editor': eds, 'linhas': linhas, 'quadro': r.get('quadro', 'Preparatório Vagas · Prof. Kelson'),
         'fim': {'t': t_final, 'titulo': fimr.get('titulo', 'PARABÉNS!'), 'sub': fimr.get('sub', titulo)}}
    rodape = r.get('rodape', 'Preparatório Vagas · Prof. Kelson · Programa AI')
    return T, sorted(sfx, key=lambda s: s[1]), total, h1, rodape


def trilha_marimba(total, seed):
    """Marimba leve em Sol maior, 112 bpm (a mesma receita da trilha do Cap 15 do Fullstack), com semente fixa."""
    np = lib.chiptune.np
    SR = lib.chiptune.SR
    def env(n, a=.004, rr=.25):
        tt = np.arange(n) / SR
        return np.minimum(1, tt / a) * np.exp(-tt / rr)
    def nota(f, dur, rr=.25, timbre=(1, .35, .12)):
        n = int(dur * SR); tt = np.arange(n) / SR
        return sum(a * np.sin(2 * np.pi * f * (i + 1) * tt) for i, a in enumerate(timbre)) * env(n, .004, rr)
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    rng = np.random.default_rng(seed); beat = 60 / 112; n_total = int(total * SR); mus = np.zeros(n_total)
    acordes = [[67, 71, 74], [64, 67, 71], [72, 76, 79], [62, 66, 69]]; padrao = [0, 2, 1, 2, 0, 1, 2, 1]; b = 0
    while b * beat * .5 < total:
        i0 = int(b * beat * .5 * SR); ac = acordes[(b // 8) % 4]
        x = nota(hz(ac[padrao[b % 8]]), .6, .18, (1, .25, .05)) * .22
        if b % 4 == 0:
            xb = nota(hz(ac[0] - 24), .9, .4, (1, .5, .1)) * .3; mus[i0:i0 + len(xb)] += xb[:max(0, n_total - i0)]
        hat = rng.normal(0, 1, int(.03 * SR)) * env(int(.03 * SR), .001, .01) * (.05 if b % 2 else .025)
        mus[i0:i0 + len(x)] += x[:max(0, n_total - i0)]; mus[i0:i0 + len(hat)] += hat[:max(0, n_total - i0)]; b += 1
    f = int(2.5 * SR); mus[-f:] *= np.linspace(1, 0, f); mus[:int(.5 * SR)] *= np.linspace(0, 1, int(.5 * SR))
    return mus * .9


def pagina_pecas(titulo, total, h1, rodape, audios):
    return f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1920, height=1080" />
<title>{ESC(titulo)} · Preparatório Vagas · Programa AI</title>
<link rel="stylesheet" href="assets/hud.css" />
<script type="importmap">{{"imports": {{"three": "./assets/vendor/three.module.js", "three/addons/": "./assets/vendor/addons/"}}}}</script>
<script src="assets/gsap.min.js"></script>
<script src="assets/timings.js"></script>
</head>
<body style="width:1920px;height:1080px">
<div id="root" data-composition-id="main" data-start="0" data-duration="{total}" data-width="1920" data-height="1080" data-fps="30">
  <canvas id="cena" width="1920" height="1080"></canvas>
  <div id="rotulos"></div>
  <div id="editor"><div class="barra"><i></i><i></i><i></i><span id="editor-titulo" data-layout-ignore>Editor</span></div><div id="editor-texto" data-layout-ignore></div></div>
  <div id="pecas">PEÇAS <b id="pecas-n">0</b></div>
  <div id="titulo-peca" data-layout-ignore><span id="titulo-texto"></span><span id="titulo-sub"></span></div>
  <div id="legenda" data-layout-ignore><span id="palavra"></span></div>
  <div id="fim" data-layout-allow-overlap data-layout-allow-occlusion><img src="assets/logo-full.svg" alt="Programa AI" /><h1>{h1}</h1><p>{ESC(rodape)}</p></div>
{audios}
</div>
<script>
  // A cena 3D é desenhada no hf-seek (assets/cena.js); a linha do tempo GSAP só registra a composição.
  window.__timelines = window.__timelines || {{}};
  window.__timelines["main"] = gsap.timeline({{ paused: true }});
</script>
<script type="module" src="assets/cena.js"></script>
</body>
</html>
'''


def montar_pecas(d, r, F):
    for sub in ('vendor', 'sfx', 'fonts'):
        shutil.copytree(PECAS / sub, d / 'assets' / sub, dirs_exist_ok=True)
    for arq in ('cena.js', 'hud.css', 'logo-full.svg'):
        shutil.copy(PECAS / arq, d / 'assets' / arq)
    T, sfx, total, h1, rodape = cena_pecas(r, F)
    (d / 'assets/timings.js').write_text('// Gerado por tooling/videos/motor/video.py a partir do roteiro. Fonte única de tempo da cena.\n'
                                         f'window.T = {json.dumps(T, ensure_ascii=False)};\n')
    lib.chiptune.salvar(d / 'assets/audio/trilha.wav', trilha_marimba(total, 150 + sum(map(ord, r['slug'])) % 50))
    tags = [f'<audio id="trilha" src="assets/audio/trilha.wav" data-start="0" data-duration="{total}" data-track-index="9" data-volume="0.28"></audio>']
    tags += [f'<audio id="voz-{k}" src="assets/voz/{f["file"]}" data-start="{f["s"]}" data-duration="{f["d"]}" data-track-index="8"></audio>'
             for k, f in F.items()]
    durs, livre = {}, {}
    for i, (arq, t, vol) in enumerate(sfx):
        dur = durs.setdefault(arq, round(lib.duracao(d / arq), 3))
        dur = min(dur, round(total - t, 3))
        faixa = next((f for f in range(7, 0, -1) if livre.get(f, -1) <= t), 1)
        livre[faixa] = t + dur + .01
        tags.append(f'<audio id="sfx-{i:03d}" src="{arq}" data-start="{t}" data-duration="{dur}" data-track-index="{faixa}" data-volume="{vol}"></audio>')
    (d / 'index.html').write_text(pagina_pecas(r.get('titulo', r['slug']), total, h1, rodape, '\n'.join(tags)))
    print(f'{r["slug"]}: {len(F)} falas, {len(T["pecas"])} peças, {len(sfx)} efeitos, {total}s')
    return total


# ═════════════════════════════════════════════ montar / render / publicar
def montar(slug, ensaio=False):
    r = carrega(slug)
    e = erros_roteiro(r)
    if e:
        sys.exit(f'{slug}: roteiro com problemas:\n  - ' + '\n  - '.join(e))
    d = prepara(r)
    if ensaio:
        vozes_falsas(d, r)
    elif not (d / 'voz/audio/manifest.js').exists() or 'ensaio-' in (d / 'voz/audio/manifest.js').read_text():
        sys.exit(f'{slug}: sem vozes. Rode "vozes {slug}" (ou "ensaio {slug}").')
    if r['tipo'] == 'pecas':
        F = lib.tempos(d, ordem_pecas(r))
        total = montar_pecas(d, r, F)
    elif r['tipo'] == 'entrevista':
        F = lib.tempos(d, ordem_entrevista(r))
        total = montar_entrevista(d, r, F)
    else:  # conceito (legado, sala 8-bit)
        F = lib.tempos(d, ordem_conceito(r))
        css, corpo, js, T, sfx, total, secoes = cena_conceito(r, F)
        lib.preparar_audio(d, total, secoes)
        sfx = [s for s in sfx if (d / s[0]).exists() and s[1] < total - 0.3]
        lib.montar(d, F, total, css, corpo, js, T, sfx, r.get('titulo', slug))
    subprocess.run(['node', str(CARVE), '--comp', 'index.html', '--bed', 'trilha'], cwd=d, check=False,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    ck = subprocess.run([*HF, 'check'], cwd=d, capture_output=True, text=True)
    saida = (ck.stdout + ck.stderr).strip().splitlines()
    resumo = [l.strip() for l in saida if 'Check ' in l or 'error(s)' in l]
    print(f'{slug}: {total}s · ' + (' · '.join(resumo[-2:]) if resumo else '?'))
    if ck.returncode:
        print('\n'.join(saida[-25:]))
    return d, total


def render(slug):
    r = carrega(slug)
    d = PROJETOS / slug
    (d / 'renders').mkdir(exist_ok=True)
    bruto = d / 'renders/h.mp4'
    subprocess.run([*HF, 'render', str(d), '-o', str(bruto), '--quality', 'delivery', '--quiet'], check=True)
    dest = RAIZ / 'capitulos' / r['capitulo'] / 'video'
    dest.mkdir(parents=True, exist_ok=True)
    final = dest / f'{slug}.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(bruto), '-c:v', 'libx264', '-preset', 'slow', '-crf', '27',
                    '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', str(final)], check=True)
    capa = r.get('capa')
    if capa is None and r.get('tipo') == 'pecas':  # plano geral com todas as peças, no "PARABÉNS!"
        capa = json.loads((d / 'assets/timings.js').read_text().split('=', 1)[1].strip().rstrip(';'))['fim']['t'] + 1.2
    elif capa is None and r.get('tipo') == 'entrevista':  # título ENTREVISTA SIMULADA sobre a sala
        capa = 1.6
    capa = float(capa if capa is not None else 1.4)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(capa), '-i', str(final), '-frames:v', '1', '-vf', 'scale=1280:-2',
                    '-q:v', '4', str(dest / f'{slug}-capa.jpg')], check=True)
    bruto.unlink()
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(final)], text=True))
    (d / 'publicado.json').write_text(json.dumps({'duracao': round(dur, 1)}))
    print(f'publicado {final.relative_to(RAIZ)} ({dur:.1f} s, {final.stat().st_size // 1024} KB)')


def custo(slugs):
    total = 0
    for s in slugs:
        n = sum(len(f['texto']) for f in carrega(s)['falas'])
        total += n
        print(f'{s:40s} {n:6d}')
    print(f'{"TOTAL":40s} {total:6d} caracteres')


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    cmd, args = sys.argv[1], sys.argv[2:]
    if args == ['todos'] or (cmd in ('custo', 'validar') and not args):
        args = todos()
    if cmd == 'validar':
        ruins = 0
        for s in args:
            e = erros_roteiro(carrega(s))
            print(f'{s}: ' + ('ok' if not e else '\n  - ' + '\n  - '.join(e)))
            ruins += bool(e)
        sys.exit(1 if ruins else 0)
    elif cmd == 'custo':
        custo(args)
    elif cmd == 'ensaio':
        for s in args:
            montar(s, ensaio=True)
    elif cmd == 'vozes':
        for s in args:
            vozes(s)
    elif cmd == 'montar':
        for s in args:
            montar(s)
    elif cmd == 'render':
        for s in args:
            render(s)
    elif cmd == 'tudo':
        for s in args:
            vozes(s); montar(s); render(s)
    else:
        sys.exit(__doc__)
