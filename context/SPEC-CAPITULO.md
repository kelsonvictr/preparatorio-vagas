# SPEC — Como escrever um capítulo do Preparatório Vagas

Leia TUDO antes de escrever. O arquivo final é `capitulos/NN-slug/index.html` (+ `ligaNN.js` e os roteiros
de vídeo em `tooling/videos/roteiros/`).

## O material

**Preparatório Vagas** · material de apoio da **Programa AI** (prof. Kelson Almeida) para devs que precisam se
preparar para entrevistas técnicas. Ele usa como mapa os tópicos que aparecem em vagas **Full Stack Java +
Angular** (Java 17, Spring Boot, microsserviços, APIs REST, Angular 17, TypeScript, Node.js, Native Federation,
Arquitetura Hexagonal, MVC, Clean Code, SOLID, bancos relacionais e NoSQL — DB2, Oracle, SQL Server, MongoDB —,
Git, SonarQube, testes unitários, DevOps, CI/CD; diferenciais: Kafka, RabbitMQ, Kubernetes, Azure,
observabilidade, Micro Front-end, desenvolvimento apoiado por IA/GenAI; postura: autonomia e visão de ponta a
ponta, do refinamento à implantação). **Serve para qualquer vaga com essas skills**: NUNCA cite empresa,
recrutador ou anúncio específico. Fale sempre "vagas desse perfil", "a vaga pede", "o entrevistador".

### Público

Bons alunos, mas **iniciantes nesses assuntos**. Explique **do zero**: todo termo é definido na primeira vez que
aparece (sigla por extenso + o que é). Nada de "como todos sabem". O prof. Kelson exige material
**extremamente didático**: o porquê de cada coisa, exemplo concreto, o que aparece na tela, o erro previsível.
Didática progressiva: um conceito por vez, analogia ANTES do termo técnico, e depois volte ao termo técnico
dizendo onde a analogia não é literal.

### Os dois objetivos de cada capítulo

1. **Entender de verdade** o assunto (teoria gradual, animação, código curto e realista).
2. **Saber falar dele numa entrevista**: quais perguntas costumam cair, como responder bem (técnica da ponte:
   conceito em 1 frase → "na prática, quando eu..." → resultado), e como uma resposta ruim soa.
   **Nunca** incentive inventar experiência: a orientação é ligar ao que a pessoa fez de verdade (curso,
   faculdade, projeto pessoal, estágio) e, quando não fez, dizer com honestidade como faria/estudou.

## Esqueleto obrigatório da página

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="description" content="UMA FRASE sobre o capítulo.">
<title>Cap NN · Título | Preparatório Vagas · Programa AI</title>
<link rel="icon" href="../../assets/favicon.svg">
<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=JetBrains+Mono:wght@400;600;700&family=Nunito:wght@400;600;700;800;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../../shared/styles.css">
<link rel="stylesheet" href="../../shared/components.css">
<link rel="stylesheet" href="../../shared/animations.css">
<link rel="stylesheet" href="../../shared/interview.css">
<link rel="stylesheet" href="../../shared/liga-pontos.css">
<link rel="stylesheet" href="../../shared/prep.css">
<style>
  /* CSS específico do capítulo (pouco). Se usar fonte mono numa classe nova:
     font-variant-ligatures:none; font-feature-settings:"liga" 0,"clig" 0,"calt" 0; */
</style>
</head>
<body>

<div class="bg-grid"></div>
<div class="bg-orbs"><div class="orb"></div><div class="orb"></div><div class="orb"></div></div>
<div class="progress-track"><div class="progress-bar"></div></div>

<button class="menu-toggle" onclick="openSidebar()" aria-label="Abrir menu">☰</button>
<div class="sidebar-overlay" onclick="closeSidebar()"></div>
<nav class="sidebar-nav">
  <button class="sidebar-close" onclick="closeSidebar()" aria-label="Fechar menu">✕</button>
  <div class="sidebar-header">
    <div class="sidebar-logo"><span class="pa-logo mini"><img src="../../assets/logo-full.svg" alt="Programa AI"></span></div>
    <h3>☕ Cap NN · Título curto</h3>
    <a class="sidebar-back" href="../../index.html">← Mapa do preparatório</a>
  </div>
  <div class="sidebar-group">
    <div class="sidebar-group-title">Neste capítulo</div>
    <a class="sidebar-link" onclick="goTo('id-da-secao')"><span class="dot" style="background:var(--accent5)"></span> Nome da seção</a>
    <!-- um link por seção -->
  </div>
</nav>

<section class="hero">
  <div class="hero-icons" data-motion="float">☕ 🎤 🚀</div>
  <span class="hero-badge">Cap NN · Preparatório Vagas</span>
  <h1>Título do capítulo</h1>
  <p class="subtitle">Uma frase dizendo o que a pessoa vai dominar aqui.</p>
  <div class="vaga-pede"><span>Java 17</span><span>Spring Boot</span><span class="dif">Kafka (diferencial)</span></div>
</section>

<div class="container">
  <!-- .tldr-box logo no início -->
  <!-- seções -->
  <!-- checklist + chapter-nav -->
</div>

<footer class="footer">
  <span class="pa-logo mini"><img src="../../assets/logo-full.svg" alt="Programa AI"></span><br>
  Preparatório Vagas · material de apoio da <strong>Programa AI</strong> · Prof. Kelson Almeida
</footer>

<script src="../../shared/scripts.js" defer></script>
<script src="../../shared/liga-pontos-local.js" defer></script>
<script src="../../shared/liga-pontos.js" defer></script>
<script src="./ligaNN.js" defer></script>
<script src="../../shared/prep.js" defer></script>
<script type="module" src="../../shared/motion-fx.js"></script>
</body>
</html>
```

## Seções

```html
<section class="step-section" id="minha-secao">
  <div class="step-header">
    <div class="step-number sn-purple">1</div>
    <div>
      <div class="step-title">Título da seção</div>
      <div class="step-sub">subtítulo curto</div>
    </div>
  </div>
  <div class="card">...conteúdo...</div>
</section>
<div class="section-connector"><div class="line"></div></div>
```
Variantes do número: `sn-red sn-blue sn-green sn-yellow sn-purple sn-main sn-mint`. NÃO ponha `visible`.

## Roteiro do capítulo (ordem recomendada)

1. **⏱️ TL;DR** (`.tldr-box`): o resumo de 60 segundos.
2. **🎯 Por que isso cai na entrevista**: o que o entrevistador quer descobrir com esse tema (curto).
3. Para **cada conceito** (4 a 7 conceitos por capítulo), uma seção com:
   analogia (`.analogy`) → conceito (`.concept`) → mecanismo em passos → código curto se fizer sentido
   (máx. ~15 linhas, comentado) → limite/armadilha (`.warning` ou `.bug-box`) → 🎤 `.talk-box` →
   quando útil, 🤖 `.robot-box` (como NÃO responder) e 💬 `.iq-card` (pergunta provável).
4. **🎬 Pelo menos 2 animações `.filme`** (ver abaixo) mostrando o mecanismo dos conceitos principais.
5. **🧩 Vídeo 3D "peça por peça"** (placeholder `data-video`, formato `pecas`) na parte TEÓRICA, no ponto em
   que as peças do capítulo já foram apresentadas uma a uma: ele monta o quadro inteiro, peça por peça, e
   mostra como elas se ligam. É o vídeo principal do capítulo.
6. **📹 Entrevista simulada** (placeholder `data-video`) numa seção "Entrevista simulada", com a explicação
   escrita logo abaixo (o que a resposta ruim errou, o que a boa acertou).
7. **Jogos**: Liga Pontos 3D (1–2 paradas + tabuleiro final), pelo menos 1 `.liga2`, pelo menos 1
   `.classifica`, 1–2 `.relampago`, 2–3 quizzes, flashcards `.flips` na revisão.
8. **📋 Perguntas que costumam cair**: 8 a 12 perguntas prováveis, cada uma num `.toggler` (olhinho) com uma
   resposta-modelo em 1ª pessoa no formato da técnica da ponte, marcadas por nível
   (🟢 básica · 🟡 intermediária · 🔴 avançada/diferencial).
9. **🃏 Revisão relâmpago**: `.flips` com 6–8 cartas.
10. **✅ Checklist do capítulo** (`.checklist` com `data-cap`) + `.chapter-nav`.

Tamanho: página rica — entre 900 e 1500 linhas de HTML. Conteúdo tecnicamente correto (confira versões,
nomes de anotações, comandos).

## Componentes da base (interview.css / components.css)

```html
<div class="tldr-box"><div class="tldr-title">⏱️ Se você só tiver 60 segundos</div><ul><li><strong>X</strong> é ...</li></ul></div>
<div class="analogy"><div class="analogy-title">💡 Analogia: o restaurante</div><p>...</p></div>
<div class="concept"><div class="concept-title">📘 O que é, de verdade</div><p>...</p></div>
<div class="tip"><span class="tip-icon">💡</span><div class="tip-content">...</div></div>
<div class="warning"><span class="warning-icon">⚠️</span><div class="warning-content">...</div></div>
<div class="bug-box"><span class="bug-icon">🐛</span><div class="bug-content">...</div></div>

<div class="talk-box">
  <div class="talk-title">🎤 Na entrevista, fale assim</div>
  <div class="talk-quote">No projeto da API de produtos que fiz no curso, eu ...</div>
  <div class="talk-why"><strong>Por que funciona:</strong> ...</div>
</div>
<div class="robot-box"><div class="robot-title">🤖 Como NÃO responder</div><div class="robot-quote">"..."</div></div>

<div class="iq-card">
  <div class="iq-q"><span class="iq-avatar">🧑‍💼</span> "Pergunta do entrevistador?"</div>
  <div class="iq-body"><p class="text-dim" style="font-size:0.9rem">Como estruturar...</p><div class="talk-box" style="margin-bottom:0">...</div></div>
</div>

<div class="toggler">
  <div class="toggler-header" onclick="toggleSection(this)"><span>👀 Tente responder antes de abrir</span><span class="toggler-arrow">▼</span></div>
  <div class="toggler-body">...resposta...</div>
</div>

<div class="quiz">
  <div class="quiz-q"><span class="q-emoji">🧠</span> Pergunta?</div>
  <div class="quiz-options">
    <button class="quiz-opt" onclick="checkQuiz(this,false)">errada plausível</button>
    <button class="quiz-opt" data-correct="true" onclick="checkQuiz(this,true)">certa</button>
    <button class="quiz-opt" onclick="checkQuiz(this,false)">errada</button>
  </div>
  <div class="quiz-feedback" data-correct="Boa!" data-wrong="Quase!" data-explain="explicação de 1–2 frases."></div>
</div>

<div class="keyword-grid"><div class="keyword-chip"><span class="emoji">📦</span><span class="kw-name">Nome</span><span class="kw-desc">descrição</span></div></div>

<div class="tabela-wrap"><table class="tabela"><tr><th>…</th></tr><tr><td>…</td></tr></table></div>
```

### Código (syntax highlight MANUAL)
`.kw` keyword · `.fn` função · `.st` string · `.cm` comentário · `.num` número · `.tp` tipo · `.op` operador ·
`.var` variável · `.punc` pontuação · `.dec` anotação
```html
<div class="code-block">
  <div class="code-header"><div class="dots"><div class="dot"></div><div class="dot"></div><div class="dot"></div></div><span class="filename">ProdutoResponse.java</span><span class="lang-badge js">Java</span></div>
<pre><span class="kw">public record</span> <span class="tp">ProdutoResponse</span><span class="punc">(</span><span class="tp">Long</span> id<span class="punc">,</span> <span class="tp">String</span> nome<span class="punc">)</span> <span class="punc">{}</span></pre>
</div>
```
**REGRAS DE OURO do `<pre>`/`<code>`:** escapar SEMPRE `<` → `&lt;`, `>` → `&gt;`, `&` → `&amp;`
(`List&lt;String&gt;`, `() -&gt; x`, `a &gt;= b`, `a &amp;&amp; b`). O conteúdo começa logo após `<pre>`.
Na primeira lambda/arrow (`->` em Java, `=>` em TS) do capítulo, avise que a IDE pode desenhar `→`/`⇒`
mas se digita `-` + `>` (ou `=` + `>`).

### Terminal
```html
<div class="terminal" data-typewriter>
  <div class="terminal-header"><span class="dot r"></span><span class="dot y"></span><span class="dot g"></span><span class="title">terminal</span></div>
  <div class="terminal-body"><span class="prompt">$</span> <span class="typed" data-text="git status"></span><span class="cursor"></span><br><span class="out">On branch main</span></div>
</div>
```

## Componentes NOVOS deste material (shared/prep.css + prep.js)

### 🎬 `.filme` — animação controlada passo a passo (OBRIGATÓRIO: pelo menos 2 por capítulo)
Sem autoplay; o aluno (ou o professor no telão) aperta "Próximo ▶" e cada passo mexe UMA coisa, devagar
(transição de 1,6 s). Atores são posicionados em % (centro do ator) e podem **viajar** entre passos.
```html
<div class="filme" data-filme data-titulo="🎬 A viagem de uma requisição">
  <div class="filme-palco" style="height:320px">
    <div class="ator caixa" data-x="12" data-y="50">🧑‍💻<b>Cliente</b><small>Angular</small></div>
    <div class="ator caixa" data-x="50" data-y="50" data-brilha="3">🍃<b>Controller</b></div>
    <div class="ator caixa" data-x="88" data-y="50" data-passos="3-5">🗄️<b>Banco</b></div>
    <div class="ator pacote" data-passos="2-3" data-pos="2:18,30;3:50,30">GET /produtos</div>
    <div class="ator pacote verde" data-passos="4-5" data-x="50" data-y="70" data-pos="5:15,70">200 OK · JSON</div>
    <div class="ator rotulo" data-x="50" data-y="92" data-troca="4:resposta voltando">pedido indo</div>
  </div>
  <ol class="filme-legendas">
    <li>O usuário clica em <b>Produtos</b> na tela.</li>
    <li>O Angular manda um <b>GET /produtos</b> para a API.</li>
    <li>...</li><li>...</li><li>...</li>
  </ol>
</div>
```
- `data-x`/`data-y`: posição inicial (%). `data-pos="passo:x,y;passo:x,y"`: a partir daquele passo o ator vai
  (viajando) até lá. `data-passos="2-4,6"`: em que passos aparece (sem atributo = sempre).
- `data-brilha`, `data-apaga`, `data-treme` = passos com destaque, apagado (cinza) ou tremendo (erro).
- `data-troca="passo:HTML;passo:HTML"` troca o conteúdo a partir do passo (não use `;` dentro do HTML).
- Classes: `caixa` (cartão), `pacote` (+ `verde`, `vermelho`, `azul`, `roxo`) para o que viaja, `rotulo` para texto.
- 4 a 8 passos; cada legenda é a narração do passo (1–2 frases). Altura do palco 280–360px.
  Mantenha atores com texto curto (cabe em telas de 360px de largura: ~5 atores por linha no máximo).

### 🔌 `.liga2` — liga pontos em colunas (pelo menos 1 por capítulo)
```html
<div class="liga2" data-liga2 data-titulo="🔌 Ligue cada anotação ao que ela faz" data-sub="Clique à esquerda e depois no par à direita.">
  <ul class="liga2-esq">
    <li data-par="a" data-porque="frase curta do porquê">@RestController</li>
    <li data-par="b">@Service</li>
  </ul>
  <ul class="liga2-dir">
    <li data-par="a">recebe as requisições HTTP</li>
    <li data-par="b">guarda a regra de negócio</li>
  </ul>
</div>
```
4 a 6 pares. A coluna da direita é embaralhada pelo script.

### 🗂️ `.classifica` — mande cada carta ao balde certo (pelo menos 1 por capítulo)
```html
<div class="classifica" data-classifica data-titulo="🗂️ SQL ou NoSQL?" data-sub="Clique numa carta e depois no balde.">
  <div class="cl-baldes">
    <div class="cl-balde" data-b="sql"><span class="cl-balde-nome">🗄️ Relacional</span></div>
    <div class="cl-balde" data-b="nosql"><span class="cl-balde-nome">🍃 NoSQL</span></div>
  </div>
  <div class="cl-cartas">
    <button class="cl-carta" data-b="sql" data-porque="porquê do acerto" data-dica="dica se errar">Saldo da conta</button>
  </div>
</div>
```
6 a 10 cartas, 2 a 4 baldes.

### 🃏 `.flips` — flashcards
```html
<div class="flips">
  <button class="flip"><div class="flip-in"><div class="flip-f">Pergunta curta?</div><div class="flip-v">Resposta curta.</div></div></button>
</div>
```

### ⚡ `.relampago` — desafio com cronômetro (1–2 por capítulo)
```html
<div class="relampago" data-min="2">
  <p><strong>Em voz alta, 2 minutos:</strong> explique ... como se fosse para o entrevistador.</p>
  <div class="toggler">
    <div class="toggler-header" onclick="toggleSection(this)"><span>👀 Ver uma resposta-modelo</span><span class="toggler-arrow">▼</span></div>
    <div class="toggler-body">...</div>
  </div>
</div>
```

### ✅ `.checklist` — progresso salvo (o hub mostra a % de cada capítulo)
```html
<ul class="checklist" data-cap="capNN">
  <li><label><input type="checkbox"> Sei explicar X em uma frase e dar um exemplo.</label></li>
</ul>
```
`data-cap` = `cap01`…`cap11` (o número do seu capítulo). 6 a 10 itens, todos no formato "Sei explicar / sei
responder...".

### 🔗 Liga Pontos 3D — o jogo de arquitetura (OBRIGATÓRIO)
O aluno anda com um boneco 3D, puxa um cabo entre duas peças que conversam e escolhe **o que faz a ligação**.
Mostra que ele enxerga como as peças se ligam (visão de engenharia que a entrevista procura). Dados em
`capitulos/NN-slug/ligaNN.js`:
```js
/* 🔗 Liga Pontos · Cap NN: ... */
window.LIGA_CAPNN = {
  widget: 'liga-capNN',
  pontos: [
    { id: 'front', emoji: '🅰️', nome: 'Angular', x: 10, y: 30, desc: 'a tela que o usuário usa.' },
    { id: 'api', emoji: '🍃', nome: 'API Spring', x: 50, y: 70, desc: 'recebe pedidos e aplica as regras.' }
    // 6 a 9 pontos, x/y em % (5–95), espalhados, sem ponte passando por cima de outro ponto
  ],
  ligacoes: [
    { id: 'front-api', de: 'front', para: 'api', rotulo: 'HTTP + JSON',
      missao: 'Situação-problema que NÃO entrega o nome das peças (1–2 frases).',
      com: { certa: 'o que faz a ligação', erradas: ['confusão real de iniciante', 'outra confusão real'] },
      porque: 'por que essa é a ligação (1–2 frases).' }
    // 6 a 8 ligações; nunca dois com o mesmo par de pontos
  ]
};
```
No HTML (a 1ª vez que o jogo aparece, coloque a caixa `.lp-porque`):
```html
<section class="step-section lp-secao" id="liga-1"> ... <div class="card">
  <div class="lp-porque"><strong>Por que este jogo existe.</strong> Em entrevista, quem enxerga como as peças se ligam ...</div>
  <ol class="steps"><li>Leia a <strong>missão</strong>, ande com o boneco até um ponto e <strong>pegue o cabo</strong>.</li><li><strong>Leve o cabo</strong> até o ponto que conversa com o primeiro.</li><li>Escolha <strong>a peça</strong> que faz a ligação.</li></ol>
  <div class="lp-area" data-liga3d="LIGA_CAPNN" data-cap="capNN" data-so="front-api,api-banco"></div>
</div></section>
...
<div class="lp-area" data-liga3d="LIGA_CAPNN" data-cap="capNN" data-final></div>   <!-- tabuleiro completo, perto do fim -->
```
Paradas com 2–3 ligações cada (`data-so`), o tabuleiro final (`data-final`) pede as que faltam.

## 🧩📹 Vídeos (OBRIGATÓRIO: 1 vídeo `pecas` + 1 `entrevista` por capítulo; os dois no visual 3D do Cap 15 do Fullstack, nada de 8-bit)

Os vídeos são gerados por um motor (`tooling/videos/motor/video.py`) a partir de um **roteiro JSON** que você
escreve em `tooling/videos/roteiros/<slug>.json`. Você NÃO gera vozes nem renderiza: escreve o roteiro, valida,
faz um ensaio visual sem voz e coloca o placeholder no capítulo. O professor gera vozes e renderiza depois.

Elenco fixo (bonecos 3D em voxel, Tico é o robô): **Tico** (robô narrador/coach, `"quem": "LLM"`), **Beto** (dev, erra e aprende,
`"BETO"`), **Lia** (curiosa; nas entrevistas faz a **tech lead entrevistadora**, `"LIA"`). Pode citar o
"professor Kelson" de leve. A voz lê `texto`; a legenda mostra `legenda` (use quando a voz precisar de
número/sigla por extenso: `"texto": "Java dezessete"`, `"legenda": "Java 17"`; "Programa Aí" → legenda
"Programa AI"; siglas que a voz lê mal: escreva como se fala, ex. "jota pê á" → legenda "JPA"; "ésse quê éle" →
"SQL"; "á pê í" fica "API" mesmo). Falas curtas (máx. 160 caracteres no texto, 125 na legenda), pt-BR falado.
Sem `<`, `>`, `->`, `=>` na legenda.

### Formato "pecas" (3D, estilo do último capítulo do curso Fullstack) — o vídeo da TEORIA
Um tabuleiro 3D (mesa de madeira, tapete, piso) onde as peças do assunto **caem uma a uma** quando a fala as
cita, ganham etiqueta, e depois são **ligadas por cabos** com rótulo; **pacotes** viajam entre elas (uma
requisição, uma mensagem, um evento); peças podem **brilhar**, dar **erro** (tremem, X vermelho) ou **ok**; um
**editor** no canto digita um trecho curto de código "que o dev escreveu"; **títulos** grandes fecham cada
peça ("Esse é o Controller"); legenda karaokê palavra por palavra; contador "PEÇAS n/N"; no fim, "PARABÉNS!".
As vozes são do mesmo elenco (Tico narra; Lia pergunta; Beto erra/se surpreende).
```json
{
  "tipo": "pecas",
  "capitulo": "03-spring-boot-apis-rest",
  "titulo": "A API Spring, peça por peça",
  "falas": [
    {"quem": "LLM", "texto": "Uma API Spring tem poucas peças. Vamos montar uma, peça por peça."},
    {"quem": "LLM", "texto": "Primeiro, quem pede: a tela feita em Angular."},
    {"quem": "LIA", "texto": "E quem recebe esse pedido?"},
    {"quem": "LLM", "texto": "O Controller. Ele é a porta de entrada da API."}
  ],
  "pecas": [
    {"id": "front", "nome": "Angular", "sub": "a tela", "forma": "tela", "cor": "#dd0031", "x": -5, "z": 1, "em": [2, 3]},
    {"id": "ctrl", "nome": "Controller", "sub": "a porta de entrada", "forma": "caixa", "cor": "#6db33f", "x": -1, "z": -1, "em": [4, 1]},
    {"id": "banco", "nome": "PostgreSQL", "sub": "guarda os dados", "forma": "cilindro", "cor": "#336791", "x": 5, "z": 0, "em": 9}
  ],
  "ligacoes": [{"de": "front", "para": "ctrl", "rotulo": "HTTP + JSON", "em": [5, 2]}],
  "pacotes": [{"de": "front", "para": "ctrl", "texto": "GET /produtos", "em": [6, 0]}],
  "destaques": [{"peca": "ctrl", "em": [7, 1], "tipo": "brilho"}],
  "titulos": [{"em": [8, 0], "texto": "Esse é o Controller", "sub": "a porta de entrada da API"}],
  "editor": [{"em": [7, 0], "arquivo": "ProdutoController.java", "codigo": "@RestController\n@RequestMapping(\"/produtos\")\npublic class ProdutoController {"}],
  "fim": {"titulo": "PARABÉNS!", "sub": "A API, peça por peça"}
}
```
- 10 a 20 falas (~70–120 s). Uma peça nova por vez, sempre que a fala a nomeia (`em` aponta a palavra).
- `forma`: `caixa` (serviço/componente) · `cilindro` (banco de dados) · `tela` (front/navegador/app) ·
  `servidor` (máquina/cluster) · `placa` (regra, contrato, interface) · `pessoa` (usuário/dev/entrevistador) ·
  `nuvem` (cloud) · `fila` (fila/tópico de mensagens) · `cadeado` (segurança/token) · `engrenagem` (pipeline,
  processo, ferramenta).
- `cor`: hexadecimal (`#dd0031` Angular, `#3178c6` TS, `#6db33f` Spring, `#f89820` Java, `#336791` Postgres,
  `#47a248` Mongo, `#ff6600` RabbitMQ, `#231f20` Kafka, `#2496ed` Docker, `#326ce5` K8s, `#0078d4` Azure,
  `#4e9bcd` Sonar, `#f05032` Git...).
- Tabuleiro: `x` de -7 (esquerda) a 7 (direita), `z` de -4 (fundo) a 4 (frente). Peças a pelo menos 2,6 em x OU
  2,2 em z umas das outras. Até 9 peças. `nome` ≤ 18, `sub` ≤ 24, `rotulo` ≤ 20, `texto` do pacote ≤ 18,
  título ≤ 32 (sub ≤ 40), editor ≤ 6 linhas de ≤ 46 caracteres e **sem `->` nem `=>`**.
- `destaques.tipo`: `brilho` (padrão), `erro`, `ok`.
- Rode `ensaio <slug>` e olhe o contact sheet: o motor avisa quando um cabo, pacote ou destaque vem antes da peça cair (adia 0,5 s). Peças altas (servidor, engrenagem, pessoa, tela) no fundo; baixas na frente.

### Formato "entrevista" (videochamada simulada)
Lia (tech lead) pergunta → Beto responde MAL (tentativa 1) → Tico pausa e explica por quê → rebobina → Beto
responde BEM (tentativa 2, técnica da ponte, com exemplo honesto de projeto de estudo) → Tico explica por que
funcionou → Lia reage (pode puxar uma pergunta de aprofundamento) → Tico fecha com a regra.
```json
{
  "tipo": "entrevista",
  "capitulo": "02-java-moderno",
  "titulo": "Entrevista simulada · record no Java 17",
  "tema": "Java 17",
  "pergunta": "Pra que serve um record no Java?",
  "falas": [
    {"quem": "LLM", "momento": "abertura", "texto": "Entrevista simulada! A Lia faz a tech lead, o Beto é o candidato, e eu pauso quando precisar."},
    {"quem": "LIA", "momento": "pergunta", "texto": "Beto, me conta: pra que serve um record no Java?"},
    {"quem": "BETO", "momento": "ruim", "texto": "..."},
    {"quem": "LLM", "momento": "analise_ruim", "texto": "Pausa! ..."},
    {"quem": "BETO", "momento": "boa", "texto": "..."},
    {"quem": "LLM", "momento": "analise_boa", "texto": "..."},
    {"quem": "LIA", "momento": "reacao", "texto": "..."},
    {"quem": "LLM", "momento": "regra", "texto": "A regra: ..."}
  ],
  "ruim": ["Decorou a documentação", "Não disse pra que usa", "Nenhum exemplo real"],
  "boa": ["Uso em uma frase: DTO", "Exemplo do projeto dele", "Vantagem: imutável"],
  "fim": {"titulo": "MANDOU BEM!", "frase_html": "Conceito + <b>o que eu fiz</b> + resultado."}
}
```
Momentos em ordem: `abertura` (opcional) · `pergunta` · `ruim` · `analise_ruim` · `boa` · `analise_boa` ·
`reacao` (opcional) · `regra`. Cada momento pode ter 1–2 falas. Total 8–14 falas (~70–100 s).
`pergunta` ≤ 64 caracteres (aparece no topo da chamada) · `tema` ≤ 22 · tópicos `ruim`/`boa`: 2–3 cada,
≤ 34 caracteres · `fim.frase_html` ≤ 90 caracteres (pode usar `<b>`).
Varie o TIPO de erro da tentativa 1 entre capítulos: decoreba robótica, resposta vaga/genérica, inventar
experiência e se enrolar, "nunca usei" e parar, falar demais sem estrutura, errar conceito com confiança,
desqualificar a pergunta. E varie o tipo de acerto (honestidade + raciocínio, exemplo concreto, trade-off).

### Comandos (rode da pasta `preparatorio-vagas/`)
```bash
python3 tooling/videos/motor/video.py validar <slug>     # tem que dar "ok"
python3 tooling/videos/motor/video.py ensaio <slug>      # monta com silêncio; deve terminar com "0 error(s)"
cd tooling/videos/projetos/<slug> && npx --yes hyperframes@0.8.222 snapshot --at 1.2,8,20,35,50 -o snaps --no-end
# depois LEIA snaps/contact-sheet.jpg (Read) e confira: texto cabendo, nada estourando, quadros na hora certa
```
Nomes de slug: `pecas-<tema>` e `entrevista-<tema>` (minúsculas, hífens). Não rode
`vozes`/`render`. O ensaio vale para os dois formatos.

### Placeholder no capítulo
```html
<div data-video="entrevista-java-record"></div>
```
O professor troca automaticamente por um player (720 px, sem autoplay, capa e transcrição). Logo depois do
placeholder da entrevista, escreva em HTML a análise (o que errou × o que acertou) — o aluno pode estar sem som.

## ⚠️ Regras inegociáveis
1. Escapar `<`, `>`, `&` em `<pre>`/`<code>` (e em atributos `data-*` também use `&lt;` `&gt;`).
2. Português do Brasil. Termos técnicos em inglês quando forem o jargão real, explicados na 1ª aparição.
3. Analogia ANTES do conceito. Um conceito por vez. Nada de "tudo o que você vai aprender" no começo.
4. Nunca citar empresa/anúncio específico. Nunca incentivar inventar experiência.
5. Emojis com moderação (títulos, atores do filme). Não em todo parágrafo.
6. Sem dependências novas (sem CDN além das fontes). Tudo funciona abrindo o arquivo pelo navegador.
7. Não edite `shared/` nem arquivos de outros capítulos. Se faltar algo, faça CSS local no `<style>`.
