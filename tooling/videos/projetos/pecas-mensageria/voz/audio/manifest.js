// Áudios locais gerados via ElevenLabs. Sem credenciais.
window.VOZES = {
  "10": [
    {
      "file": "llm-b4be300edd44e557d899.mp3",
      "role": "LLM",
      "text": "Outra fila é do e-mail, que avisa o cliente. Cada consumidor confirma com um ack quando termina.",
      "duration": 8.405624
    }
  ],
  "11": [
    {
      "file": "lia-03a9864d4988b6e052a4.mp3",
      "role": "LIA",
      "text": "E se o time de dados quiser ler os pedidos da semana passada?",
      "duration": 3.065034
    }
  ],
  "12": [
    {
      "file": "llm-e34fb5baee0217f09954.mp3",
      "role": "LLM",
      "text": "No Rébit, a mensagem confirmada sai da fila. Para guardar o histórico existe o Kafka: os eventos ficam num tópico.",
      "duration": 9.520181
    }
  ],
  "13": [
    {
      "file": "llm-67675bc9463dbf77ae65.mp3",
      "role": "LLM",
      "text": "O analytics lê o tópico no seu ritmo. E pode voltar o offset para reprocessar tudo desde o começo.",
      "duration": 9.009342
    }
  ],
  "14": [
    {
      "file": "beto-d7659c8fd2c49ac43f1e.mp3",
      "role": "BETO",
      "text": "E se o serviço de e-mail cair agora, no meio do dia?",
      "duration": 2.832834
    }
  ],
  "15": [
    {
      "file": "llm-9e7e365f9e53618bebd7.mp3",
      "role": "LLM",
      "text": "A mensagem espera na fila. Quando ele volta, processa. O pedido do cliente nunca ficou travado.",
      "duration": 6.965986
    }
  ],
  "16": [
    {
      "file": "llm-a65637aeb34ef9b0bc31.mp3",
      "role": "LLM",
      "text": "Só tem um porém: a mesma mensagem pode chegar duas vezes. Por isso o consumidor confere o id antes de agir.",
      "duration": 9.148662
    }
  ],
  "17": [
    {
      "file": "llm-554d2e178863ea440b83.mp3",
      "role": "LLM",
      "text": "Esse é o desenho: um evento, vários consumidores, cada um no seu tempo. Parabéns, você montou a mensageria!",
      "duration": 8.544943
    }
  ],
  "01": [
    {
      "file": "llm-e45556441fa69fe2f4b8.mp3",
      "role": "LLM",
      "text": "Um pedido numa loja online dispara muita coisa por trás. Vamos montar esse caminho, peça por peça.",
      "duration": 7.801905
    }
  ],
  "02": [
    {
      "file": "llm-7ef8ec840042d6ef29de.mp3",
      "role": "LLM",
      "text": "Tudo começa na tela da loja, feita em Angular. O cliente clica em finalizar compra.",
      "duration": 5.665669
    }
  ],
  "03": [
    {
      "file": "llm-1444f7f6a46d3fd0711a.mp3",
      "role": "LLM",
      "text": "Quem recebe é o serviço de pedidos, um microsserviço Spring Boot.",
      "duration": 5.01551
    }
  ],
  "04": [
    {
      "file": "llm-6f969dedf1a692b03b6c.mp3",
      "role": "LLM",
      "text": "Ele salva o pedido no banco dele. Só esse serviço mexe nesse banco.",
      "duration": 4.179592
    }
  ],
  "05": [
    {
      "file": "lia-15a7a424400b60269ed1.mp3",
      "role": "LIA",
      "text": "E o estoque, o e-mail e os relatórios? Ele chama um por um e espera cada resposta?",
      "duration": 4.829751
    }
  ],
  "06": [
    {
      "file": "beto-48f8348cc1d8570ffde6.mp3",
      "role": "BETO",
      "text": "Eu chamaria todos por REST, um depois do outro. Simples!",
      "duration": 3.018594
    }
  ],
  "07": [
    {
      "file": "llm-dd6220269ad55c6de6cf.mp3",
      "role": "LLM",
      "text": "Aí, se o e-mail cair, o pedido falha junto. Em vez disso, ele publica um evento: pedido criado.",
      "duration": 7.430385
    }
  ],
  "08": [
    {
      "file": "llm-9b4c8015708c804076ce.mp3",
      "role": "LLM",
      "text": "O evento vai para o Rébit ême quê. A exchange lê a routing key e entrega uma cópia em cada fila ligada a ela.",
      "duration": 8.591383
    }
  ],
  "09": [
    {
      "file": "llm-2d195c712ee30ad858cf.mp3",
      "role": "LLM",
      "text": "Uma fila é do estoque, que dá baixa nos produtos.",
      "duration": 3.250794
    }
  ]
};
