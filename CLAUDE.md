# Preparatório Vagas (Programa AI)

Material de apoio para devs que vão encarar entrevistas tech em vagas Full Stack Java + Angular. Usa os tópicos
típicos dessas vagas como mapa, mas **serve para qualquer vaga com essas skills: nunca citar empresa, recrutador
ou anúncio**. Público iniciante: tudo do zero, extremamente didático. Nunca incentivar inventar experiência.

- Regras de escrita e componentes: `context/SPEC-CAPITULO.md`. Escopo de cada capítulo: `context/CAPITULOS.md`.
- Regras do workspace valem (ver `../CLAUDE.md`): ligaduras desligadas, escapar `<>&` em `<pre>`, pt-BR.
- `shared/prep.css` + `shared/prep.js`: filme passo a passo, liga colunas, classifica, flashcards, relâmpago,
  checklist com progresso (o hub lê `pv:ck:capNN`), Liga Pontos 3D (`data-liga3d`).
- Conferência sem navegador: `python3 tooling/checar.py`.

## Vídeos
Dois formatos, ambos no visual 3D do Cap 15 do Fullstack (nada de 8-bit, decisão do professor em 14/12/2026),
gerados por `tooling/videos/motor/video.py` a partir de `tooling/videos/roteiros/<slug>.json`: `pecas` (peça por
peça) e `entrevista` (entrevista simulada: resposta ruim, pausa do Tico, resposta boa). Elenco Tico/Beto/Lia, vozes ElevenLabs (chave no
Keychain, nunca no HTML).
```
python3 tooling/videos/motor/video.py validar todos
python3 tooling/videos/motor/video.py ensaio <slug>        # sem custo
python3 tooling/videos/motor/video.py custo                # caracteres de voz
python3 tooling/videos/motor/video.py tudo <slug>          # vozes (custa) + montar + render
python3 tooling/inserir-videos.py                          # troca <div data-video> pelo player
```
O repositório guarda só as vozes dos projetos (`projetos/*/voz/`); o resto se regenera.
