# Formato `pecas` (3D, peça por peça)

Cena three.js genérica, no estilo dos vídeos "peça por peça" do Cap 15 do curso Fullstack. O roteiro
(`tooling/videos/roteiros/pecas-*.json`, formato em `context/SPEC-CAPITULO.md`) vira, no `video.py montar`/`ensaio`,
um projeto HyperFrames em `tooling/videos/projetos/<slug>/` com:

- `assets/timings.js`: `window.T`, o tempo de tudo (gerado; é a única fonte de tempo da cena);
- `assets/cena.js`, `hud.css`, `vendor/` (three r181), `fonts/` (Nunito, JetBrains Mono), `sfx/`, `logo-full.svg`:
  cópias desta pasta (edite aqui, não no projeto);
- `assets/audio/trilha.wav`: marimba em Sol maior, 112 bpm, semente fixa por slug; o carve abre espaço para as vozes.

Tudo é função do tempo `t` do `hf-seek`: nada de relógio, nada de aleatório sem semente. Ensaio, snapshot e render
dão o mesmo quadro no mesmo segundo.

## Formas (`pecas[].forma`)

Toda peça tem uma etiqueta branca com o `nome` em negrito e o `sub` menor embaixo, na cor `cor`.

| forma | desenho | etiqueta |
|---|---|---|
| `caixa` | caixa arredondada com faixa no topo (serviço, componente) | na frente |
| `cilindro` | banco de dados com anéis e tampa clara | curvada na frente |
| `tela` | monitor no pé; a tela tem a barra na `cor`, o `nome` e o `sub` | é a própria tela |
| `servidor` | rack com 3 gavetas e LEDs piscando | no alto da frente |
| `placa` | placa em dois postes (regra, contrato, interface) | na placa |
| `pessoa` | boneco com a camiseta na `cor` | crachá inclinado na base |
| `nuvem` | nuvem de esferas numa haste | na frente da nuvem |
| `fila` | bandeja com mensagens que ondulam e painel no fundo | no painel |
| `cadeado` | cadeado com arco de metal e fechadura | no corpo |
| `engrenagem` | engrenagem girando devagar sobre uma base | na base |

## Eventos

- **Peça** (`em`): cai com quique e amassa ao tocar o tabuleiro (efeito `pop`). Sem `em`, as peças sem `em` caem
  em sequência (0,7 s) logo no começo da primeira fala. O contador "PEÇAS n/N" conta as que já caíram.
- **`ligacoes`**: cabo amarelo (ou `cor`) que se desenha em arco de A até B em 0,9 s; chip amarelo com o `rotulo`
  por 3,4 s e, depois, o rótulo fica como plaquinha no alto do arco (cresce um pouco nos planos gerais).
- **`pacotes`**: cartão com o `texto` voa em arco do topo de A ao topo de B em 1,6 s, com chip em fonte mono
  seguindo o cartão; A dá um pulinho ao soltar e B ao receber. Para pergunta e resposta, use dois pacotes.
- **`destaques`** (3,6 s): `brilho` = a peça acende em amarelo e pulsa, anel no tabuleiro; `erro` = treme, fica
  vermelha, X vermelho em cima, anel vermelho; `ok` = pulinho, brilho verde e selo verde com ✓. Campo opcional
  `texto` (≤ 18) vira um chip (vermelho no erro, verde no ok, amarelo no brilho).
- **`titulos`**: texto amarelo grande com contorno + `sub` branco, 3,2 s, no alto da tela (os chips somem enquanto
  isso). A fala do título ganha 1 s de respiro depois dela.
- **`editor`**: janela escura no canto superior esquerdo, título `arquivo · o dev escreveu` (opcional `autor`
  troca o "o dev escreveu"), digita o `codigo` em JetBrains Mono SEM ligaduras, com realce (palavras-chave,
  `@anotações`, strings, comentários). Some 3 s depois de terminar (opcional `segura`, em segundos) ou quando o
  próximo editor entra. Enquanto ele aparece, a cena 3D desliza para a direita.
- **`fim`**: `titulo`/`sub` grandes + confete no começo da última fala (ou em `fim.em`; se a última fala tiver
  título, o fim espera ele sair); depois, cartão com o logo, o `titulo` do roteiro (o trecho depois da última
  vírgula em amarelo) e o rodapé "Preparatório Vagas · Prof. Kelson · Programa AI" (opcional `rodape`).
- **Legenda**: uma palavra por vez, grande, embaixo, com o tempo da voz. Amarelas: palavras do `nome` das peças,
  siglas (2+ maiúsculas), números, `@anotações` e as do campo opcional `palavras_chave` (lista).
- **Câmera** (automática): abre num plano da sala; cada acontecimento (peça, cabo, pacote, destaque) ganha um tiro
  que enquadra as peças envolvidas, chegando ~1 s antes da palavra; acontecimentos a menos de 1,7 s viram um tiro
  só; depois de ~3,4 s sem nada, volta ao plano geral das peças já montadas; se há peça na frente do alvo, a
  câmera sobe para olhar por cima. No fim, plano geral de todas.

Campos opcionais aceitos além do formato da SPEC: `pausa` (por fala), `palavras_chave`, `quadro` (texto do quadro
verde na parede), `rodape`, `capa` (segundo da capa; padrão: o plano geral do "PARABÉNS!"), `ligacoes[].cor`,
`pacotes[].cor`, `destaques[].texto`, `editor[].autor`, `editor[].segura`, `fim.em`.

## Dicas para quem escreve roteiro

- O `em` de cabo, pacote e destaque deve vir DEPOIS do `em` das peças envolvidas. Se vier antes, o motor adia o
  evento para 0,5 s depois de a peça cair e o `ensaio`/`montar` imprime um aviso (no mesmo instante: adia sem avisar).
- Peças altas (`servidor`, `engrenagem`, `pessoa`, `tela`) na frente (z maior) escondem as de trás nos planos
  gerais: ponha as altas no fundo (z negativo) e as baixas (`caixa`, `fila`, `cadeado`) na frente.
- Eventos colados (< 1,7 s) dividem o mesmo enquadramento; espalhe-os pela fala se quiser um close em cada um.
- O canto superior esquerdo é do editor: evite deixar a peça que ele explica em x muito negativo e z negativo.
