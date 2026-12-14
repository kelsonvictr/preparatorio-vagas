/* 🔗 Liga Pontos · Cap 06: a loja em microsserviços, do clique no Angular até os consumidores de eventos.
   Parada 1 (depois da resiliência): front-gateway, gateway-pedidos, pedidos-pagamento.
   Parada 2 (depois do Kafka): pedidos-rabbit, rabbit-estoque, pedidos-kafka.
   Tabuleiro final: rabbit-email e kafka-analytics (e o que tiver faltado). */
window.LIGA_CAP06 = {
  widget: 'liga-cap06',
  pontos: [
    { id: 'front', emoji: '🅰️', nome: 'Loja Angular', x: 8, y: 45, desc: 'a tela onde o cliente clica em "Finalizar compra".' },
    { id: 'gateway', emoji: '🚪', nome: 'API Gateway', x: 26, y: 18, desc: 'a portaria: endereço único que confere o crachá (token) e encaminha cada pedido ao serviço certo.' },
    { id: 'pedidos', emoji: '🧾', nome: 'Serviço de Pedidos', x: 46, y: 50, desc: 'microsserviço Spring Boot dono dos pedidos e do banco de pedidos.' },
    { id: 'pagamento', emoji: '💳', nome: 'Serviço de Pagamento', x: 22, y: 84, desc: 'aprova ou recusa a cobrança. Às vezes fica lento.' },
    { id: 'rabbit', emoji: '🐇', nome: 'RabbitMQ', x: 67, y: 26, desc: 'o correio com triagem: a exchange lê a routing key e põe a mensagem nas filas certas.' },
    { id: 'estoque', emoji: '📦', nome: 'Serviço de Estoque', x: 90, y: 10, desc: 'dá baixa nos produtos de cada pedido.' },
    { id: 'email', emoji: '✉️', nome: 'Serviço de E-mail', x: 91, y: 45, desc: 'avisa o cliente que o pedido foi recebido.' },
    { id: 'kafka', emoji: '📜', nome: 'Kafka', x: 68, y: 80, desc: 'o livro de registro: guarda os eventos em ordem por dias, e cada grupo lê no seu ritmo.' },
    { id: 'analytics', emoji: '📊', nome: 'Analytics', x: 91, y: 90, desc: 'o time de dados: monta relatórios com todos os pedidos.' }
  ],
  ligacoes: [
    { id: 'front-gateway', de: 'front', para: 'gateway', rotulo: 'HTTPS + token',
      missao: 'A tela precisa falar com cinco serviços diferentes, mas não pode guardar o endereço de cada um nem mandar a senha do usuário a cada clique.',
      com: { certa: 'Uma requisição HTTP para um endereço só, com o token no cabeçalho', erradas: ['Uma mensagem na fila do RabbitMQ para cada serviço', 'O Angular abre conexão direta com o banco de cada serviço'] },
      porque: 'O navegador fala HTTP. O gateway é o único endereço que ele conhece, e o token prova quem é o usuário sem mandar a senha de novo.' },
    { id: 'gateway-pedidos', de: 'gateway', para: 'pedidos', rotulo: 'rota /api/pedidos/**',
      missao: 'Chegou um POST /api/pedidos na portaria. Como ela sabe para qual microsserviço encaminhar?',
      com: { certa: 'Uma regra de rota: tudo que começa com /api/pedidos vai para o Serviço de Pedidos', erradas: ['Ela publica um evento no Kafka e espera alguém responder', 'Ela mesma calcula o pedido, para economizar uma chamada'] },
      porque: 'O gateway roteia pelo caminho (e confere o token). Regra de negócio não mora nele: fica no serviço dono do assunto.' },
    { id: 'pedidos-pagamento', de: 'pedidos', para: 'pagamento', rotulo: 'REST + circuit breaker',
      missao: 'O pedido só pode ser confirmado se o pagamento for aprovado. Mas o serviço de pagamento às vezes demora 40 segundos e trava todas as threads.',
      com: { certa: 'Chamada REST síncrona com timeout curto e circuit breaker com fallback', erradas: ['Chamada REST sem timeout, esperando o tempo que for preciso', 'Publicar no Kafka e confirmar o pedido sem saber se pagou'] },
      porque: 'Precisa da resposta para decidir, então é síncrono. O timeout limita a espera e o circuit breaker para de insistir num serviço que está caindo.' },
    { id: 'pedidos-rabbit', de: 'pedidos', para: 'rabbit', rotulo: 'pedido.criado',
      missao: 'Pedido salvo. Agora estoque e e-mail precisam saber, mas o pedido não pode esperar nenhum dos dois responder.',
      com: { certa: 'RabbitTemplate.convertAndSend na exchange, com a routing key pedido.criado', erradas: ['@KafkaListener no Serviço de Pedidos', 'Gravar direto no banco do estoque e no banco do e-mail'] },
      porque: 'Quem publica entrega a mensagem à exchange e segue a vida. Ele não sabe (nem precisa saber) quem vai consumir.' },
    { id: 'rabbit-estoque', de: 'rabbit', para: 'estoque', rotulo: 'fila + ack',
      missao: 'O estoque precisa receber cada pedido uma vez e só tirar a mensagem da fila depois de dar baixa nos produtos com sucesso.',
      com: { certa: 'Uma fila ligada à exchange e um @RabbitListener que confirma (ack) ao terminar', erradas: ['O RabbitMQ chama um endpoint REST do estoque', 'O estoque lê o banco do Serviço de Pedidos a cada minuto'] },
      porque: 'A mensagem fica na fila até o ack. Se o consumidor cair no meio, ela volta para a fila e não se perde.' },
    { id: 'pedidos-kafka', de: 'pedidos', para: 'kafka', rotulo: 'tópico pedidos',
      missao: 'Os eventos do mesmo pedido (criado, pago, enviado) precisam ficar guardados e ser lidos sempre na ordem em que aconteceram.',
      com: { certa: 'KafkaTemplate.send no tópico pedidos, usando o id do pedido como chave', erradas: ['Enviar sem chave: o Kafka garante ordem no tópico inteiro', 'Um POST para o Kafka com o pedido no corpo'] },
      porque: 'A chave decide a partição, e a ordem só é garantida dentro da partição. Mesmo pedido, mesma chave, mesma fila em ordem.' },
    { id: 'rabbit-email', de: 'rabbit', para: 'email', rotulo: 'segunda fila',
      missao: 'O e-mail também quer TODOS os pedidos criados, sem roubar nenhum do estoque.',
      com: { certa: 'Uma segunda fila, só do e-mail, ligada à mesma exchange (outro binding)', erradas: ['O e-mail lê a mesma fila do estoque', 'O estoque repassa cada mensagem para o e-mail por REST'] },
      porque: 'Dois consumidores na MESMA fila dividem as mensagens. Cada interessado precisa da sua fila: a exchange entrega uma cópia em cada uma.' },
    { id: 'kafka-analytics', de: 'kafka', para: 'analytics', rotulo: 'groupId próprio',
      missao: 'O time de dados chegou hoje e quer analisar todos os pedidos da última semana, inclusive os que o estoque já processou.',
      com: { certa: 'Um @KafkaListener com groupId próprio, começando do offset mais antigo (earliest)', erradas: ['Pedir ao RabbitMQ para reenviar as mensagens que já receberam ack', 'Entrar no mesmo consumer group do estoque'] },
      porque: 'No Kafka ler não apaga. Um grupo novo tem o próprio marcador (offset) e pode começar do início, enquanto a retenção guardar.' }
  ]
};
