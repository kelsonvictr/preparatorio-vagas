/* 🎯 Simulado final · banco de perguntas de TODOS os capítulos do Preparatório Vagas
 *
 * Cada pergunta: { id, cap, n, p, r }
 *   cap = '01'..'11' (tema = capítulo)   n = 'b' 🟢 básica · 'i' 🟡 intermediária · 'a' 🔴 avançada/diferencial
 *   p   = a pergunta como o entrevistador faria
 *   r   = resposta-modelo CURTA, em 1ª pessoa, na técnica da ponte (conceito → "na prática, quando eu..." → resultado).
 *         Trechos entre [colchetes] são para você trocar pelo que fez DE VERDADE. Nunca invente experiência:
 *         se não fez, diga como faria ou como estudou.
 * Texto puro (o simulado.js mostra com textContent): não use HTML aqui.
 */
window.SIMULADO_TEMAS = {
  '01': { nome: 'O jogo da entrevista', icone: '🎤', pasta: '01-guia-entrevista' },
  '02': { nome: 'Java 17 moderno', icone: '☕', pasta: '02-java-moderno' },
  '03': { nome: 'Spring Boot e APIs REST', icone: '🍃', pasta: '03-spring-boot-apis-rest' },
  '04': { nome: 'Arquitetura, Clean Code e SOLID', icone: '🏛️', pasta: '04-arquitetura-clean-code-solid' },
  '05': { nome: 'Bancos SQL e NoSQL', icone: '🗄️', pasta: '05-bancos-sql-nosql' },
  '06': { nome: 'Microsserviços e mensageria', icone: '📨', pasta: '06-microsservicos-mensageria' },
  '07': { nome: 'TypeScript e Angular 17', icone: '🅰️', pasta: '07-typescript-angular' },
  '08': { nome: 'Node.js e Micro Front-end', icone: '🧩', pasta: '08-node-micro-frontend' },
  '09': { nome: 'Git, testes, qualidade e CI/CD', icone: '✅', pasta: '09-git-testes-qualidade-cicd' },
  '10': { nome: 'Docker, Kubernetes, Azure e observabilidade', icone: '☁️', pasta: '10-nuvem-docker-kubernetes-observabilidade' },
  '11': { nome: 'IA e visão de ponta a ponta', icone: '🤖', pasta: '11-ia-ponta-a-ponta-simulado' }
};

window.SIMULADO_PERGUNTAS = [
  /* ───── 01 · O jogo da entrevista ───── */
  { id: 'c01-1', cap: '01', n: 'b', p: 'Fale um pouco sobre você.',
    r: 'Hoje eu estudo desenvolvimento full stack com Java, Spring Boot e Angular, e estou terminando [o projeto que você fez, ex.: uma API de pedidos com tela em Angular]. Cheguei aqui por [sua origem real: faculdade, curso, outra área], e o que mais gostei foi [uma parte concreta]. Agora busco uma vaga em que eu possa entregar de ponta a ponta e crescer no back-end.' },
  { id: 'c01-2', cap: '01', n: 'i', p: 'Me conta de uma vez em que você errou.',
    r: 'Situação: no [projeto da faculdade/curso], eu subi uma mudança sem rodar os testes. Tarefa: a entrega era no dia seguinte. Ação: quando o colega avisou que a tela quebrou, eu assumi, reverti o commit, corrigi e passei a rodar os testes antes de todo push. Resultado: entregamos no prazo e eu nunca mais subi sem teste.' },
  { id: 'c01-3', cap: '01', n: 'b', p: 'O que você faz quando não sabe a resposta de uma pergunta técnica?',
    r: 'Eu digo com honestidade que não trabalhei com aquilo, e mostro como eu chegaria lá: o que eu já sei de parecido, onde eu pesquisaria e como testaria. Por exemplo, se não conheço uma ferramenta de fila, eu comparo com o que sei de REST e penso no que mudaria. Prefiro mostrar raciocínio a inventar.' },
  { id: 'c01-4', cap: '01', n: 'i', p: 'Me conta de um prazo apertado que você enfrentou.',
    r: 'Situação: [no TCC/projeto], faltava uma semana e duas funcionalidades. Tarefa: eu era responsável pela API. Ação: listei com o grupo o que era essencial, cortei o que era enfeite, avisei o professor cedo sobre o risco e entreguei primeiro o fluxo principal com testes. Resultado: entregamos o essencial funcionando, e o resto entrou depois.' },
  { id: 'c01-5', cap: '01', n: 'b', p: 'Você tem alguma pergunta para nós?',
    r: 'Tenho, sim. Como é o dia a dia do time: vocês trabalham com sprints, como é o code review? E o que uma pessoa nesta vaga precisa entregar bem nos primeiros três meses? Isso me ajuda a entender onde eu já contribuo e o que preciso estudar.' },

  /* ───── 02 · Java 17 moderno ───── */
  { id: 'c02-1', cap: '02', n: 'b', p: 'Qual a diferença entre JDK, JRE e JVM?',
    r: 'A JVM é a máquina virtual que executa o bytecode. O JRE é a JVM mais as bibliotecas para rodar programas. O JDK é tudo isso mais as ferramentas de desenvolvimento, como o compilador javac. Na prática, eu instalo o JDK 17 para programar, o javac gera o .class e a JVM roda o mesmo bytecode em qualquer sistema.' },
  { id: 'c02-2', cap: '02', n: 'b', p: 'Qual a diferença entre == e equals ao comparar Strings?',
    r: 'O == compara se são o mesmo objeto na memória; o equals compara o conteúdo. Com String eu sempre uso equals, porque duas Strings com o mesmo texto podem ser objetos diferentes. No meu projeto de estudo, um teste falhou justamente por um == em String, e trocar por equals resolveu.' },
  { id: 'c02-3', cap: '02', n: 'i', p: 'Pra que serve um record no Java?',
    r: 'Record é uma forma curta de declarar uma classe só de dados e imutável: o Java gera construtor, acessores, equals, hashCode e toString. Eu uso como DTO; no meu projeto, o ProdutoResponse virou uma linha. Como é imutável, ninguém altera o dado no meio do caminho por acidente.' },
  { id: 'c02-4', cap: '02', n: 'i', p: 'Como um HashMap funciona por dentro e por que equals e hashCode andam juntos?',
    r: 'O HashMap usa o hashCode da chave para escolher um balde e o equals para achar a chave certa dentro dele. Se dois objetos são iguais pelo equals, precisam ter o mesmo hashCode; senão o mapa procura no balde errado e não encontra. Por isso, quando sobrescrevo um, sobrescrevo o outro, ou uso record, que já gera os dois.' },
  { id: 'c02-5', cap: '02', n: 'i', p: 'Qual a diferença entre exceção checked e unchecked?',
    r: 'Checked herda de Exception e o compilador obriga a tratar ou declarar com throws, como IOException. Unchecked herda de RuntimeException e não é obrigatória, como NullPointerException. Na prática, para regra de negócio violada eu crio uma unchecked, e um handler global transforma em resposta HTTP.' },
  { id: 'c02-6', cap: '02', n: 'a', p: 'Quando usar Optional e quando não usar?',
    r: 'Uso Optional como retorno de método que pode não achar nada, como buscar um cliente por id: deixa explícito que pode vir vazio e evita null esquecido. Não uso em campo de entidade nem em parâmetro de método. No meu repositório de estudo, o findById devolve Optional e eu uso orElseThrow para virar um 404.' },

  /* ───── 03 · Spring Boot e APIs REST ───── */
  { id: 'c03-1', cap: '03', n: 'b', p: 'PUT ou PATCH? E o que é idempotência?',
    r: 'PUT substitui o recurso inteiro; PATCH altera só alguns campos. Idempotente é a operação que, repetida, deixa o mesmo resultado: PUT e DELETE são, POST não é. Na minha API de estudo, uso PUT para atualizar o produto completo e PATCH só para mudar o status do pedido.' },
  { id: 'c03-2', cap: '03', n: 'b', p: 'Qual a diferença entre 401 e 403?',
    r: '401 é "não sei quem você é": falta autenticação ou o token é inválido. 403 é "sei quem você é, mas você não pode": falta permissão. Na prática, sem token a API devolve 401; com token de usuário comum tentando uma rota de admin, 403.' },
  { id: 'c03-3', cap: '03', n: 'i', p: 'O que é injeção de dependência e por que por construtor?',
    r: 'Injeção de dependência é o Spring criar os objetos e entregar para quem precisa, em vez de cada classe dar new. Prefiro por construtor porque a dependência fica obrigatória e explícita, o campo pode ser final, e no teste eu passo um mock direto no construtor, sem subir o Spring.' },
  { id: 'c03-4', cap: '03', n: 'i', p: 'Como você trata erros numa API Spring?',
    r: 'Centralizo num @RestControllerAdvice com métodos @ExceptionHandler: cada exceção vira um status e um JSON de erro padronizado. No meu projeto, produto não encontrado vira 404 e falha de @Valid vira 400 com a lista de campos. O controller fica limpo e o front sempre recebe o mesmo formato.' },
  { id: 'c03-5', cap: '03', n: 'i', p: 'Por que usar DTO em vez de devolver a entidade?',
    r: 'O DTO é o contrato da API; a entidade é o modelo do banco. Separando, eu não exponho campos internos, evito problemas de serialização com relacionamentos e posso mudar o banco sem quebrar o front. No meu projeto, o ProdutoRequest tem as validações e o ProdutoResponse só o que a tela usa.' },

  /* ───── 04 · Arquitetura, Clean Code e SOLID ───── */
  { id: 'c04-1', cap: '04', n: 'i', p: 'O que é arquitetura hexagonal?',
    r: 'É deixar o domínio no centro, sem depender de framework, e conversar com o mundo por portas, que são interfaces. Os adaptadores, como o controller REST e o repositório JPA, implementam ou usam essas portas. O ganho que eu vi estudando: testo a regra de negócio sem banco e troco a tecnologia de fora sem mexer no centro.' },
  { id: 'c04-2', cap: '04', n: 'i', p: 'Me explica SOLID com um exemplo seu.',
    r: 'Vou pegar duas letras. S: cada classe com um motivo para mudar; no meu projeto, separei o cálculo do frete do envio de e-mail. D: depender de abstração; o service recebe uma interface de repositório, então no teste eu passo um mock. Resultado: mudanças pequenas não quebram coisas longe.' },
  { id: 'c04-3', cap: '04', n: 'b', p: 'O que é Clean Code para você?',
    r: 'É código que outra pessoa lê e entende rápido: nomes que dizem a intenção, funções pequenas que fazem uma coisa, sem duplicação desnecessária. Na prática, quando revisei meu projeto antigo, renomeei variáveis como x e lista2 e quebrei um método de 80 linhas em quatro; os testes continuaram passando e ficou fácil de mudar.' },
  { id: 'c04-4', cap: '04', n: 'a', p: 'Quando uma arquitetura hexagonal é exagero?',
    r: 'Quando o sistema é um CRUD simples, com pouca regra de negócio e vida curta: as camadas extras viram cerimônia. Eu começaria com camadas bem separadas e evoluiria quando a regra crescer ou houver várias entradas e saídas. A decisão é um trade-off entre custo de hoje e facilidade de mudar amanhã.' },

  /* ───── 05 · Bancos SQL e NoSQL ───── */
  { id: 'c05-1', cap: '05', n: 'b', p: 'Qual a diferença entre INNER JOIN e LEFT JOIN?',
    r: 'INNER JOIN traz só as linhas que têm par nas duas tabelas. LEFT JOIN traz todas as linhas da tabela da esquerda, e onde não há par as colunas da direita vêm nulas. Na prática, para listar todos os clientes, inclusive os sem pedido, eu uso LEFT JOIN.' },
  { id: 'c05-2', cap: '05', n: 'i', p: 'O que é um índice e qual o custo dele?',
    r: 'Índice é uma estrutura à parte, como o índice de um livro, que deixa a busca por uma coluna muito mais rápida. O custo é espaço e escrita mais lenta, porque todo INSERT e UPDATE atualiza o índice. No meu projeto, criei índice na coluna de data dos pedidos porque o filtro por período estava lento.' },
  { id: 'c05-3', cap: '05', n: 'i', p: 'O que significa ACID?',
    r: 'Atomicidade: a transação acontece inteira ou nada. Consistência: o banco sai de um estado válido para outro. Isolamento: transações simultâneas não se atrapalham. Durabilidade: confirmado, não se perde. O exemplo clássico é a transferência: debitar e creditar têm que acontecer juntos; no Spring eu uso @Transactional para isso.' },
  { id: 'c05-4', cap: '05', n: 'i', p: 'Quando você usaria MongoDB em vez de um banco relacional?',
    r: 'Quando os dados têm formato variável e são lidos juntos, como um catálogo de produtos com atributos diferentes por categoria: o documento guarda tudo junto. Para dinheiro, estoque e relações fortes, fico no relacional por causa das transações e das constraints. Não é qual é melhor, é qual combina com o dado.' },
  { id: 'c05-5', cap: '05', n: 'a', p: 'O que é o problema N+1?',
    r: 'É quando o ORM faz uma consulta para buscar a lista e mais uma para cada item ao acessar um relacionamento preguiçoso: 1 + N consultas. Eu percebo ligando o log de SQL. Resolvo trazendo junto numa consulta só, com JOIN FETCH ou @EntityGraph, e o tempo da listagem cai bastante.' },

  /* ───── 06 · Microsserviços e mensageria ───── */
  { id: 'c06-1', cap: '06', n: 'i', p: 'Monólito ou microsserviços?',
    r: 'Monólito é um único sistema implantado de uma vez; microsserviços são vários serviços pequenos, cada um com seu deploy e seus dados. Microsserviços dão escala e times independentes, mas cobram rede, observabilidade e consistência eventual. Para um time pequeno começando, eu iria de monólito bem modularizado e separaria quando a dor aparecer.' },
  { id: 'c06-2', cap: '06', n: 'i', p: 'Kafka ou RabbitMQ? Por quê?',
    r: 'RabbitMQ é um broker de filas: entrega a mensagem para um consumidor, que confirma com ack, e ela sai da fila; ótimo para tarefas e roteamento. Kafka é um log de eventos distribuído: guarda as mensagens por um tempo, vários grupos leem no próprio ritmo e dá para reprocessar. Para "pedido criado" que vários serviços consomem e talvez reprocessem, eu iria de Kafka.' },
  { id: 'c06-3', cap: '06', n: 'a', p: 'O que é um circuit breaker?',
    r: 'É um disjuntor entre serviços: se o serviço chamado começa a falhar muito, o circuito abre e as chamadas falham rápido ou vão para um fallback, em vez de travar esperando. Depois de um tempo, ele testa de novo. No Spring, eu usaria o Resilience4j, junto com timeout e retry.' },
  { id: 'c06-4', cap: '06', n: 'a', p: 'Como garantir que um consumidor não processe a mesma mensagem duas vezes?',
    r: 'Na prática, a entrega costuma ser "pelo menos uma vez", então eu faço o consumidor idempotente: cada mensagem tem um id, e antes de processar eu verifico numa tabela se aquele id já foi tratado. Se já foi, ignoro. Assim uma mensagem repetida não cobra o cliente duas vezes.' },

  /* ───── 07 · TypeScript e Angular 17 ───── */
  { id: 'c07-1', cap: '07', n: 'b', p: 'Por que usar TypeScript em vez de JavaScript puro?',
    r: 'TypeScript é JavaScript com tipos, verificados antes de rodar. O erro de passar texto onde era número aparece no editor, não na tela do usuário, e o autocompletar melhora muito. No meu projeto Angular, criei uma interface Produto e o compilador me mostrou na hora um campo com nome errado.' },
  { id: 'c07-2', cap: '07', n: 'i', p: 'O que são signals no Angular e por que vieram?',
    r: 'Signal é um valor reativo: quando muda, o Angular sabe exatamente o que depende dele e atualiza só aquilo. Tem signal para o valor, computed para derivados e effect para efeitos colaterais. No meu projeto, o total do carrinho virou um computed dos itens, sem subscribe manual.' },
  { id: 'c07-3', cap: '07', n: 'i', p: 'Qual a diferença entre Observable e Promise?',
    r: 'A Promise entrega um valor só, uma vez, e começa a executar na hora. O Observable pode entregar vários valores ao longo do tempo, só executa quando alguém se inscreve e pode ser cancelado. O HttpClient do Angular devolve Observable; eu uso pipe com map para transformar a resposta antes de mostrar.' },
  { id: 'c07-4', cap: '07', n: 'b', p: 'O que é um componente standalone?',
    r: 'É um componente que declara as próprias dependências no campo imports, sem precisar de um NgModule. No Angular 17 é o padrão do ng new. Na prática, meus componentes importam só o que usam, e a rota carrega com loadComponent, o que facilita o lazy loading.' },

  /* ───── 08 · Node.js e Micro Front-end ───── */
  { id: 'c08-1', cap: '08', n: 'b', p: 'Por que um projeto Angular precisa do Node.js?',
    r: 'O Angular roda no navegador, mas as ferramentas de desenvolvimento rodam no Node: a CLI, o build, o servidor de desenvolvimento e o npm, que instala as dependências do package.json. Por isso a primeira coisa que eu instalo num projeto Angular é o Node na versão suportada.' },
  { id: 'c08-2', cap: '08', n: 'i', p: 'Quando micro front-end vale a pena?',
    r: 'Quando vários times mexem no mesmo front grande e um trava o deploy do outro: cada domínio vira um remote com deploy próprio, e um shell junta tudo. Custa complexidade de versões, CSS e comunicação. Para um time só, eu não usaria; organizaria bem o monólito de front.' },
  { id: 'c08-3', cap: '08', n: 'a', p: 'Module Federation ou Native Federation?',
    r: 'Os dois carregam remotes em tempo de execução. O Module Federation nasceu no Webpack. O Native Federation usa padrões do navegador, módulos ES e import maps, e funciona com o build moderno do Angular. Num Angular atual, eu iria de Native Federation, com um manifesto apontando para os remotes.' },

  /* ───── 09 · Git, testes, qualidade e CI/CD ───── */
  { id: 'c09-1', cap: '09', n: 'b', p: 'Qual a diferença entre merge e rebase?',
    r: 'Merge junta as branches criando um commit de merge e preserva o histórico como aconteceu. Rebase reaplica os meus commits em cima da outra branch e deixa o histórico linear. Eu uso rebase na minha branch local antes do pull request, e nunca reescrevo uma branch compartilhada.' },
  { id: 'c09-2', cap: '09', n: 'i', p: 'Como você testa um service que depende do repository?',
    r: 'Teste unitário com JUnit 5 e Mockito: crio um mock do repository, defino com when o que ele devolve, chamo o método do service e verifico o resultado. Sigo o padrão AAA: arrange, act, assert. Assim testo só a regra de negócio, rápido e sem banco.' },
  { id: 'c09-3', cap: '09', n: 'b', p: 'O que é a pirâmide de testes?',
    r: 'É a ideia de ter muitos testes unitários, que são rápidos e baratos, menos testes de integração e poucos testes ponta a ponta, que são lentos e frágeis. No meu projeto, a regra de desconto tem vários unitários, o repositório tem alguns de integração e o fluxo de compra tem um teste ponta a ponta.' },
  { id: 'c09-4', cap: '09', n: 'i', p: 'O que o SonarQube faz? E o que é quality gate?',
    r: 'O SonarQube faz análise estática: aponta bugs, vulnerabilidades, code smells, duplicação e mostra a cobertura de testes. O quality gate é a régua mínima: se o código novo não passar, a pipeline barra o merge. Isso tira a discussão de opinião e deixa a qualidade como critério objetivo.' },
  { id: 'c09-5', cap: '09', n: 'i', p: 'Qual a diferença entre CI e CD?',
    r: 'CI, integração contínua, é verificar cada mudança automaticamente: build e testes a cada push. CD pode ser entrega contínua, quando o artefato fica sempre pronto e o deploy é um clique, ou implantação contínua, quando passa em tudo e vai sozinho para produção. No meu projeto de estudo, o GitHub Actions roda build e testes em todo pull request.' },

  /* ───── 10 · Docker, Kubernetes, Azure e observabilidade ───── */
  { id: 'c10-1', cap: '10', n: 'b', p: 'Qual a diferença entre imagem e container?',
    r: 'A imagem é o pacote imutável com a aplicação e tudo de que ela precisa, como uma receita congelada. O container é a imagem rodando, um processo isolado. Da mesma imagem eu subo vários containers. No meu projeto, o Dockerfile gera a imagem da API e o docker compose sobe a API e o Postgres juntos.' },
  { id: 'c10-2', cap: '10', n: 'i', p: 'O que são pod, deployment e service no Kubernetes?',
    r: 'Pod é a menor unidade, onde o container roda. Deployment diz quantas réplicas eu quero e cuida de recriar pods que caem e de atualizar a versão aos poucos. Service dá um endereço estável e distribui o tráfego entre os pods, que vêm e vão. Juntos, mantêm a API no ar mesmo se um pod morrer.' },
  { id: 'c10-3', cap: '10', n: 'i', p: 'Qual a diferença entre liveness e readiness probe?',
    r: 'Liveness pergunta "você está vivo?": se falhar, o Kubernetes reinicia o container. Readiness pergunta "você está pronto para receber tráfego?": se falhar, o pod sai do service até ficar pronto, sem reiniciar. No Spring, o Actuator expõe os dois endpoints de health.' },
  { id: 'c10-4', cap: '10', n: 'a', p: 'A API ficou lenta em produção. O que você faz?',
    r: 'Primeiro confirmo o tamanho do problema nas métricas: quais endpoints, desde quando, se coincide com um deploy. Depois sigo um trace de uma requisição lenta para ver onde o tempo está, banco ou serviço externo, e uso o correlation id para achar os logs. Se foi o deploy, reverto antes de investigar com calma.' },
  { id: 'c10-5', cap: '10', n: 'i', p: 'O que são logs, métricas e traces?',
    r: 'Log é o registro de um evento, com detalhe. Métrica é um número no tempo, como latência e taxa de erro, bom para alertas. Trace é o caminho de uma requisição entre os serviços, mostrando quanto tempo cada parte levou. Juntos formam a observabilidade: entender o que acontece por dentro olhando o que sai.' },

  /* ───── 11 · IA e visão de ponta a ponta ───── */
  { id: 'c11-1', cap: '11', n: 'b', p: 'Como você usa IA no seu dia a dia de desenvolvimento?',
    r: 'Uso como um par de programação: peço para explicar um erro, sugerir casos de teste ou um primeiro rascunho. Mas leio cada linha, rodo os testes e não colo senha nem dado real. No meu projeto de estudo, a IA sugeriu comparar texto com ==, e o teste pegou. Ela acelera; quem responde pelo código sou eu.' },
  { id: 'c11-2', cap: '11', n: 'b', p: 'O que é um LLM?',
    r: 'LLM é um modelo de linguagem grande: foi treinado com muito texto e gera a resposta prevendo, pedaço por pedaço, o que é mais provável vir em seguida. Por isso ele escreve bem, mas pode inventar com confiança, a chamada alucinação. Na prática, trato o que ele gera como rascunho a ser conferido.' },
  { id: 'c11-3', cap: '11', n: 'i', p: 'Como você garante que um código gerado por IA está correto?',
    r: 'Do mesmo jeito que garanto o meu: entendo antes de aceitar, escrevo ou rodo testes que cobrem os critérios de aceite e passo pelo code review e pela pipeline. Se não consigo explicar uma linha para um colega, ela não entra. Para mim, código da IA não tem crédito de confiança extra.' },
  { id: 'c11-4', cap: '11', n: 'a', p: 'O que é RAG e quando você usaria?',
    r: 'RAG é geração aumentada por recuperação: antes de perguntar ao modelo, o sistema busca nos documentos da empresa os trechos mais relevantes e coloca junto no prompt. Eu usaria num chatbot que responde sobre políticas internas que mudam sempre: atualizou o documento, a resposta muda, sem treinar modelo. E dá para mostrar a fonte.' },
  { id: 'c11-5', cap: '11', n: 'b', p: 'O que é critério de aceite?',
    r: 'São as condições testáveis que dizem quando uma história está pronta, combinadas antes de codar, muitas vezes no formato dado, quando, então. Por exemplo: dado um período sem pedidos, quando filtro, então vejo a mensagem "nenhum pedido". Eu transformo cada critério num teste.' },
  { id: 'c11-6', cap: '11', n: 'i', p: 'Me conta um projeto seu do começo ao fim.',
    r: 'No curso, fiz [uma API de pedidos com tela em Angular]. Comecei escrevendo as histórias e os critérios de aceite, desenhei o contrato da API, implementei com testes, a pipeline rodava a cada push e subi num container. Olhando os logs, achei uma consulta lenta e criei um índice. Se fosse para produção, eu monitoraria latência e taxa de erro.' },
  { id: 'c11-7', cap: '11', n: 'i', p: 'Você está travado numa tarefa há horas. O que faz?',
    r: 'Eu me dou um tempo limite tentando sozinho e anoto o que tentei. Passou disso, peço ajuda com contexto: o que eu queria, o que fiz, o erro exato e minha hipótese. E aviso cedo se isso ameaça o prazo. Autonomia, para mim, é não ficar parado em silêncio, não é fazer tudo sozinho.' },
  { id: 'c11-8', cap: '11', n: 'a', p: 'Que cuidados de segurança você tem ao usar um assistente de IA?',
    r: 'Nunca colo senha, token, chave de API nem dado pessoal de cliente. Código da empresa só na ferramenta que a empresa aprovou e conforme a política dela. E reviso o que volta procurando falha de segurança, como SQL montado com concatenação ou dependência desconhecida. Na dúvida, pergunto ao time antes.' }
];
