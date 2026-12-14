// Áudios locais gerados via ElevenLabs. Sem credenciais.
window.VOZES = {
  "10": [
    {
      "file": "llm-d864d62a045bf417ef36.mp3",
      "role": "LLM",
      "text": "O usuário pede os produtos, o ingress manda pro service, e o service escolhe um pod.",
      "duration": 5.990748
    }
  ],
  "11": [
    {
      "file": "beto-692a0e59071a75a3d107.mp3",
      "role": "BETO",
      "text": "E se um pod cair de madrugada? Eu tenho que acordar pra subir outro?",
      "duration": 3.436553
    }
  ],
  "12": [
    {
      "file": "llm-286f6730e58f6eaecc26.mp3",
      "role": "LLM",
      "text": "Olha o pod dois travando agora.",
      "duration": 2.136236
    }
  ],
  "13": [
    {
      "file": "llm-42474686c5df567cd784.mp3",
      "role": "LLM",
      "text": "O deployment percebe: eram três, sobraram dois. Então ele cria outro pod sozinho.",
      "duration": 6.315828
    }
  ],
  "14": [
    {
      "file": "llm-777855febecdc185f016.mp3",
      "role": "LLM",
      "text": "E o service só manda pedido pro pod novo quando ele avisa que está pronto. Isso é a readiness probe.",
      "duration": 7.058866
    }
  ],
  "15": [
    {
      "file": "lia-ffe444d104230ca3f647.mp3",
      "role": "LIA",
      "text": "Então ninguém precisa acordar?",
      "duration": 1.671837
    }
  ],
  "16": [
    {
      "file": "llm-bc04979297d4a18839bf.mp3",
      "role": "LLM",
      "text": "Pra esse caso, não. Mas alguém precisa saber que aconteceu. Isso é observabilidade, e vem já já.",
      "duration": 8.034104
    }
  ],
  "17": [
    {
      "file": "llm-cc0bb1027a462eb89ce6.mp3",
      "role": "LLM",
      "text": "A regra: você declara o estado desejado, e o Kubernetes trabalha sem parar pra realidade ficar igual.",
      "duration": 7.151746
    }
  ],
  "01": [
    {
      "file": "llm-07a775bc781da7b4ec57.mp3",
      "role": "LLM",
      "text": "Kubernetes parece um monstro, mas são poucas peças. Vamos montar um, peça por peça.",
      "duration": 6.037188
    }
  ],
  "02": [
    {
      "file": "llm-b2a95c050f048d1b3b61.mp3",
      "role": "LLM",
      "text": "Tudo começa na imagem: a API Spring empacotada junto com o Java, pronta pra rodar em qualquer lugar.",
      "duration": 8.034104
    }
  ],
  "03": [
    {
      "file": "lia-99b83de5227979d49bab.mp3",
      "role": "LIA",
      "text": "E onde essa imagem roda? Direto no servidor?",
      "duration": 2.461315
    }
  ],
  "04": [
    {
      "file": "llm-090c8bb018964328f3bb.mp3",
      "role": "LLM",
      "text": "Ela roda dentro de um pod, a menor peça do Kubernetes. O pod embrulha o container da API.",
      "duration": 7.012426
    }
  ],
  "05": [
    {
      "file": "beto-d39cf52750b9ca25dbb1.mp3",
      "role": "BETO",
      "text": "Então eu crio os pods na mão, um por um?",
      "duration": 2.229116
    }
  ],
  "06": [
    {
      "file": "llm-f1b1f271a101f9292a22.mp3",
      "role": "LLM",
      "text": "Não! Você escreve um deployment dizendo: quero três réplicas. E o Kubernetes cria.",
      "duration": 6.130068
    }
  ],
  "07": [
    {
      "file": "lia-45ca64895cab42fce5cf.mp3",
      "role": "LIA",
      "text": "Mas cada pod tem um endereço diferente. Como o resto do sistema acha eles?",
      "duration": 5.01551
    }
  ],
  "08": [
    {
      "file": "llm-a6d4af557edd8d6e7a1d.mp3",
      "role": "LLM",
      "text": "Com o service: um endereço fixo na frente dos pods, que divide os pedidos entre eles.",
      "duration": 5.758549
    }
  ],
  "09": [
    {
      "file": "llm-2ac5d7504a7a4c835e03.mp3",
      "role": "LLM",
      "text": "E pra quem está fora do cluster, a porta de entrada é o ingress.",
      "duration": 4.226032
    }
  ]
};
