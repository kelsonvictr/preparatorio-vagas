# Mapa dos capítulos (escopo de cada um — não invada o escopo do vizinho; cite "no Cap NN" quando precisar)

| Cap | Pasta | data-cap | Ícone |
|---|---|---|---|
| 01 | `01-guia-entrevista` | cap01 | 🎤 |
| 02 | `02-java-moderno` | cap02 | ☕ |
| 03 | `03-spring-boot-apis-rest` | cap03 | 🍃 |
| 04 | `04-arquitetura-clean-code-solid` | cap04 | 🏛️ |
| 05 | `05-bancos-sql-nosql` | cap05 | 🗄️ |
| 06 | `06-microsservicos-mensageria` | cap06 | 📨 |
| 07 | `07-typescript-angular` | cap07 | 🅰️ |
| 08 | `08-node-micro-frontend` | cap08 | 🧩 |
| 09 | `09-git-testes-qualidade-cicd` | cap09 | ✅ |
| 10 | `10-nuvem-docker-kubernetes-observabilidade` | cap10 | ☁️ |
| 11 | `11-ia-ponta-a-ponta-simulado` | cap11 | 🤖 |

Títulos para o `.chapter-nav` e a sidebar:
01 O jogo da entrevista · 02 Java 17 moderno · 03 Spring Boot e APIs REST · 04 Arquitetura, Clean Code e SOLID ·
05 Bancos de dados: SQL e NoSQL · 06 Microsserviços e mensageria · 07 TypeScript e Angular 17 ·
08 Node.js e Micro Front-end · 09 Git, testes, qualidade e CI/CD · 10 Docker, Kubernetes, Azure e observabilidade ·
11 IA, visão de ponta a ponta e simulado final.
Cap 01 → "anterior" = hub (`../../index.html`); Cap 11 → "próximo" = hub.

## 01 · O jogo da entrevista (guia completo, o capítulo mais importante para a postura)
Como ler uma vaga (requisitos × diferenciais; júnior/pleno/sênior; o que significam "autonomia" e "visão de ponta
a ponta, do refinamento à implantação"; transformar a lista de skills num plano de estudo que aponta para os caps
deste material, com links). Etapas do processo seletivo (triagem com tech recruiter, entrevista técnica, teste
prático/live coding/case, comportamental, conversa com gestor, proposta) e o que cada uma avalia. Antes da
entrevista: revisar os próprios projetos, pitch "fale sobre você" (presente → passado → futuro, 60–90 s),
3 histórias no método STAR, GitHub/LinkedIn. **Videochamada**: checklist técnico (câmera na altura dos olhos,
luz de frente, fone, internet, fundo, testar a ferramenta antes, nome certo na tela, notificações desligadas,
água, papel), etiqueta (olhar a câmera, microfone, entrar 5 min antes), o que fazer se a internet cair.
Durante: técnica da ponte (conceito → na prática → resultado), STAR no comportamental, pensar em voz alta no
live coding, perguntar para esclarecer, "não sei" honesto + como você chegaria lá, NUNCA inventar experiência,
tamanho de resposta (1–2 min), linguagem corporal na câmera. Perguntas comportamentais comuns (conflito, erro,
prazo apertado, aprender algo novo rápido, autonomia, trabalho em equipe, feedback). Perguntas para fazer ao
entrevistador. Erros que derrubam. Depois: agradecer, anotar o que caiu, lidar com o "não". Plano de estudo
com este material (ordem e tempo sugerido).
Vídeos: `pecas-processo-seletivo` (as etapas, peça por peça, do currículo à proposta) · `entrevista-fale-sobre-voce`
· `entrevista-nao-sei` (pergunta técnica que o candidato não domina; a ruim inventa e se enrola, a boa é honesta
e mostra raciocínio) · `entrevista-comportamental-star` (prazo apertado ou conflito; a ruim é vaga, a boa é STAR).

## 02 · Java 17 moderno
JDK × JRE × JVM e o caminho .java → bytecode → JVM; por que versões LTS (Java 17) importam; OO essencial do
zero (classe/objeto, encapsulamento, herança × composição, interface × classe abstrata, polimorfismo); tipos,
`var`, String (imutável, `==` × `equals`), text blocks; **records**; switch expressions; pattern matching no
`instanceof`; sealed classes (noção); Collections (List/Set/Map, ArrayList, HashMap — como funciona por dentro,
contrato equals/hashCode); Optional; lambdas e Streams (map/filter/collect, quando usar); exceções checked ×
unchecked; generics básico; imutabilidade.
Vídeos: `pecas-java-jvm` (do código à JVM, peça por peça) · `entrevista-java-record`
JÁ EXISTEM em `tooling/videos/roteiros/` (pode melhorar; mantenha os slugs).

## 03 · Spring Boot e APIs REST
HTTP do zero (cliente/servidor, requisição/resposta, métodos, status codes por família, headers, JSON); REST
(recurso, verbos, stateless, idempotência, boas URLs, versionamento); Spring Boot (o que é, starters,
auto-configuração, Tomcat embutido, application.properties/yml, profiles); IoC e injeção de dependência
(@Component/@Service/@Repository/@RestController, injeção por construtor × @Autowired em campo); camadas
Controller → Service → Repository; Spring Data JPA (entidade, repository, métodos derivados); DTO e Bean
Validation (@Valid); tratamento de erros com @RestControllerAdvice; documentação com OpenAPI/Swagger;
segurança em noção (autenticação × autorização, JWT, 401 × 403); Actuator em noção.
Vídeos: `pecas-api-spring` (a requisição atravessando Angular → Controller → Service → Repository → banco e
voltando) · `entrevista-rest` (ex.: "PUT ou PATCH? E o que é idempotência?").

## 04 · Arquitetura, Clean Code e SOLID
Por que arquitetura importa (mudança barata); MVC (no back e no front); arquitetura em camadas;
**Arquitetura Hexagonal** (Ports & Adapters: domínio no centro, portas de entrada/saída como interfaces,
adaptadores REST/JPA/Kafka; exemplo Java curto; testar o domínio sem banco); camadas × hexagonal × Clean
Architecture (comparação honesta, quando é overengineering); Clean Code (nomes, funções pequenas, comentários,
DRY/KISS/YAGNI, code smells comuns, refatoração); SOLID letra por letra com antes/depois em Java curto.
Vídeos: `pecas-hexagonal` (o domínio no centro, as portas e os adaptadores encaixando) · `entrevista-solid`
(ex.: "Me explica SOLID com um exemplo seu").

## 05 · Bancos de dados: SQL e NoSQL
Relacional do zero (tabela, linha, coluna, PK, FK, relacionamentos 1:N e N:N, normalização em noção); SQL
básico (SELECT/WHERE/ORDER BY/GROUP BY/HAVING, INNER × LEFT JOIN, INSERT/UPDATE/DELETE); índices (o que são,
custo); transações e ACID; os bancos da vaga: **DB2, Oracle, SQL Server** (e PostgreSQL) falam o mesmo SQL padrão
com dialetos (paginação LIMIT × FETCH FIRST × TOP; identity × sequence; ferramentas); procedures em noção;
**NoSQL**: tipos (documento, chave-valor, coluna larga, grafo), **MongoDB** (documento JSON/BSON, coleção,
embutir × referenciar, consulta `find`), consistência eventual em noção; quando usar SQL × NoSQL; Java
conversando com o banco (JDBC → JPA/Hibernate, problema N+1).
Vídeos: `pecas-banco` (do Repository ao banco: tabela, índice, transação; e o documento no Mongo) ·
`entrevista-sql-nosql` (ex.: "Quando você usaria MongoDB em vez de um relacional?").

## 06 · Microsserviços e mensageria
Monólito × microsserviços (o que se ganha e o que custa); comunicação síncrona (REST entre serviços) ×
assíncrona (mensagens/eventos); API Gateway; resiliência (timeout, retry, circuit breaker com Resilience4j);
consistência eventual, saga em noção, idempotência do consumidor; **RabbitMQ** (producer, exchange, routing
key, queue, consumer, ack) × **Kafka** (tópico, partição, offset, consumer group, retenção, reprocessar); quando
usar cada um; arquitetura orientada a eventos.
Vídeos: `pecas-mensageria` (pedido criado → evento → fila/tópico → vários consumidores) ·
`entrevista-kafka-rabbit` (ex.: "Kafka ou RabbitMQ? Por quê?").

## 07 · TypeScript e Angular 17
JavaScript → TypeScript (tipos, interface × type, union, generics, any × unknown, por que tipar); SPA e o que é
um framework; Angular CLI (ng new/serve/generate); **componentes standalone** (padrão no 17); template e data
binding (interpolação, property binding, event binding, two-way); **novo control flow** (@if, @for com track,
@switch); **signals** (signal, computed, effect) × RxJS; serviços e injeção de dependência (`inject()`);
HttpClient + Observable (subscribe, pipe, map; Observable × Promise); rotas (provideRouter, lazy loading com
loadComponent); comunicação entre componentes (input/output); formulários reativos em noção; @defer em noção.
Vídeos: `pecas-angular` (componente, template, serviço, HttpClient e a API se ligando) ·
`entrevista-angular` (ex.: "O que são signals e por que vieram?").

## 08 · Node.js e Micro Front-end
Node.js do zero (JavaScript fora do navegador, V8, event loop em noção, npm, package.json, package-lock,
semver, npm scripts); por que todo projeto Angular depende de Node (CLI, build, dev server, dependências);
Node no back-end em noção (uma API Express de 10 linhas). **Micro Front-end** (o problema do front monolito com
vários times; dividir por domínio; shell/host + remotes; ganhos e custos); **Module Federation** (Webpack) ×
**Native Federation** (padrão para Angular moderno, ESM + import maps, `@angular-architects/native-federation`,
`federation.manifest.json`, `loadRemoteModule`); dependências compartilhadas e versões; comunicação entre MFEs;
problemas comuns (versões diferentes de Angular, CSS vazando, deploy independente).
Vídeos: `pecas-micro-frontend` (shell carregando os remotes pelo manifesto) · `entrevista-micro-frontend`
(ex.: "Quando micro front-end vale a pena?").

## 09 · Git, testes, qualidade e CI/CD
Git do zero (repositório, commit, branch, merge × rebase, conflito, pull request e code review, gitflow ×
trunk-based, conventional commits); testes (pirâmide; unitário × integração × e2e; JUnit 5 + Mockito com AAA;
mocks; cobertura; no Angular: testes com Jasmine/Jest em noção; TDD em noção); **SonarQube** (análise estática:
bugs, vulnerabilidades, code smells, cobertura, duplicação, quality gate); cultura **DevOps**; **CI/CD** (pipeline
build → testes → Sonar → empacotar → deploy; CI × entrega contínua × implantação contínua; exemplo YAML curto de
GitHub Actions ou Azure Pipelines).
Vídeos: `pecas-pipeline` (do commit ao deploy, passando pelo quality gate) · `entrevista-testes` (ex.: "Como
você testa um service que depende do repository?").

## 10 · Docker, Kubernetes, Azure e observabilidade
Docker (imagem, container, Dockerfile, camadas, registry, docker compose); **Kubernetes** (cluster, node, pod,
deployment, réplicas, service, ingress, ConfigMap/Secret, probes liveness × readiness, rolling update,
autoscaling); **Azure** (IaaS × PaaS × SaaS; AKS, App Service, Azure DevOps, Azure SQL/Cosmos DB, Key Vault —
o mapa, sem decorar); **observabilidade** (logs, métricas, traces; monitoramento × observabilidade;
Prometheus/Grafana, OpenTelemetry, Actuator, correlation id; alertas; investigar lentidão em produção).
Vídeos: `pecas-kubernetes` (imagem → pod → deployment → service → ingress, com réplicas e um pod caindo) ·
`entrevista-observabilidade` (ex.: "A API ficou lenta em produção. O que você faz?").

## 11 · IA, visão de ponta a ponta e simulado final
**Desenvolvimento apoiado por IA/GenAI**: o que é um LLM em noção; assistentes de código (genéricos); usar com
responsabilidade (revisar tudo, testar, não colar segredo/código sensível, prompt como especificação, IA para
testes, revisão e documentação; o dev continua responsável); GenAI no produto em noção (RAG). **Visão de ponta a
ponta**: refinamento (história de usuário, critérios de aceite) → design → implementação → testes → code review
→ CI/CD → deploy → monitoramento → feedback; **autonomia** no dia a dia (como pedir ajuda bem, propor solução,
comunicar risco cedo); ágil em noção (sprint, daily, refinamento, review, retro). **Simulado final**: um
componente próprio do capítulo (JS local) que sorteia perguntas de TODOS os capítulos (40+ perguntas, filtro por
tema e nível), cronômetro de 2 min por resposta, botão para revelar a resposta-modelo e autoavaliação
(✅/🤔/❌) com placar salvo no localStorage; checklist da véspera e do dia.
Vídeos: `pecas-ponta-a-ponta` (do refinamento ao deploy e ao monitoramento) · `entrevista-ia-no-dia-a-dia`
("Como você usa IA no seu trabalho?") · `entrevista-ponta-a-ponta` ("Me conta um projeto do começo ao fim").
