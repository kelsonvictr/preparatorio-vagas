// Áudios locais gerados via ElevenLabs. Sem credenciais.
window.VOZES = {
  "10": [
    {
      "file": "beto-60095bf35e0bc885e798.mp3",
      "role": "BETO",
      "text": "Espera. Então o domínio não importa nada do jota pê á?",
      "duration": 3.204354
    }
  ],
  "11": [
    {
      "file": "llm-27e7bf462f40952fe882.mp3",
      "role": "LLM",
      "text": "Nada! Quem conhece o domínio é o adaptador. A dependência aponta pra dentro, nunca pra fora.",
      "duration": 6.873107
    }
  ],
  "12": [
    {
      "file": "lia-811718f3e4db22cfd757.mp3",
      "role": "LIA",
      "text": "E qual é a vantagem disso no dia a dia?",
      "duration": 2.229116
    }
  ],
  "13": [
    {
      "file": "llm-af72b769ccd407c8f8ae.mp3",
      "role": "LLM",
      "text": "O teste! No teste, eu troco o banco por um repositório em memória. Mesma porta, outro plugue.",
      "duration": 7.987664
    }
  ],
  "14": [
    {
      "file": "llm-a928b20456b291d57c65.mp3",
      "role": "LLM",
      "text": "O teste roda em milissegundos, sem subir banco, e prova a regra do pedido vazio.",
      "duration": 6.362268
    }
  ],
  "15": [
    {
      "file": "beto-a9bce1416081ad8903bc.mp3",
      "role": "BETO",
      "text": "E se o banco cair no teste? Ah, não tem banco no teste!",
      "duration": 2.972154
    }
  ],
  "16": [
    {
      "file": "llm-8b607d0a52c9b0f79b51.mp3",
      "role": "LLM",
      "text": "Exato. Resumo: domínio no centro, portas são interfaces, adaptadores são os plugues que mudam.",
      "duration": 8.126984
    }
  ],
  "17": [
    {
      "file": "llm-71f43aa421764176fbf3.mp3",
      "role": "LLM",
      "text": "Na entrevista, fala assim: separei a regra do detalhe técnico, e por isso consegui testar sem banco.",
      "duration": 7.662585
    }
  ],
  "01": [
    {
      "file": "llm-ef14076d9bb5fde17aa9.mp3",
      "role": "LLM",
      "text": "Arquitetura hexagonal parece nome difícil. Mas é só uma ideia: proteger a regra de negócio. Vamos montar, peça por peça.",
      "duration": 10.17034
    }
  ],
  "02": [
    {
      "file": "llm-ca7b9a5c35326059fe7d.mp3",
      "role": "LLM",
      "text": "No centro fica o domínio: as regras do sistema, em Java puro. Por exemplo: pedido vazio não pode ser fechado.",
      "duration": 8.312744
    }
  ],
  "03": [
    {
      "file": "beto-6a3d64ceb3abd0472b4c.mp3",
      "role": "BETO",
      "text": "Só isso? Sem Spring, sem banco, sem nada?",
      "duration": 2.461315
    }
  ],
  "04": [
    {
      "file": "llm-825a250f2d221a992177.mp3",
      "role": "LLM",
      "text": "Sem nada. O domínio não sabe se existe tela, banco ou fila. Ele só conhece as próprias regras.",
      "duration": 7.244626
    }
  ],
  "05": [
    {
      "file": "lia-15eec80c129f33f91495.mp3",
      "role": "LIA",
      "text": "Mas alguém precisa pedir pra ele fechar o pedido, né?",
      "duration": 2.786395
    }
  ],
  "06": [
    {
      "file": "llm-5e45bc6050f77b984f1b.mp3",
      "role": "LLM",
      "text": "Pra isso ele abre uma porta de entrada: uma interface que diz o que o sistema sabe fazer. Fechar pedido.",
      "duration": 8.637823
    }
  ],
  "07": [
    {
      "file": "llm-5ffa1f208f98a46ec903.mp3",
      "role": "LLM",
      "text": "Quem pluga nessa porta é um adaptador. O adaptador REST é o Controller, que recebe o pedido da tela Angular.",
      "duration": 8.544943
    }
  ],
  "08": [
    {
      "file": "llm-22605a2cdf0cdcd4dee7.mp3",
      "role": "LLM",
      "text": "Agora o outro lado. O domínio precisa salvar o pedido, mas não quer saber como. Então ele abre uma porta de saída.",
      "duration": 8.591383
    }
  ],
  "09": [
    {
      "file": "llm-110bdc00a63b1769733e.mp3",
      "role": "LLM",
      "text": "Na porta de saída pluga o adaptador jota pê á, que traduz o pedido pra tabela do banco.",
      "duration": 6.594467
    }
  ]
};
