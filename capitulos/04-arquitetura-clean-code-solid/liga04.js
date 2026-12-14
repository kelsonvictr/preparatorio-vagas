/* 🔗 Liga Pontos · Cap 04: o hexágono do sistema de pedidos, da tela ao teste sem banco */
window.LIGA_CAP04 = {
  widget: 'liga-cap04',
  pontos: [
    { id: 'tela', emoji: '🅰️', nome: 'Tela Angular', x: 8, y: 20, desc: 'onde o usuário clica em "Fechar pedido".' },
    { id: 'rest', emoji: '🌐', nome: 'Adaptador REST', x: 32, y: 18, desc: 'o Controller: traduz HTTP para uma chamada ao sistema.' },
    { id: 'dominio', emoji: '💎', nome: 'Domínio', x: 50, y: 50, desc: 'Pedido e o caso de uso "fechar pedido": a regra, em Java puro.' },
    { id: 'porta', emoji: '🔌', nome: 'Porta de saída', x: 74, y: 22, desc: 'a interface PedidoRepository: o que o domínio precisa, sem dizer como.' },
    { id: 'jpa', emoji: '🧩', nome: 'Adaptador JPA', x: 92, y: 46, desc: 'implementa a porta de saída usando Spring Data JPA.' },
    { id: 'banco', emoji: '🗄️', nome: 'PostgreSQL', x: 90, y: 86, desc: 'onde os pedidos ficam guardados de verdade.' },
    { id: 'fake', emoji: '📝', nome: 'Repo em memória', x: 66, y: 84, desc: 'um fake com HashMap, usado só nos testes.' },
    { id: 'teste', emoji: '🧪', nome: 'Teste unitário', x: 18, y: 76, desc: 'prova a regra "pedido vazio não fecha" em milissegundos.' }
  ],
  ligacoes: [
    { id: 'tela-rest', de: 'tela', para: 'rest', rotulo: 'HTTP + JSON',
      missao: 'O usuário clicou em "Fechar pedido" no navegador. Como esse pedido sai da tela e chega ao back-end?',
      com: { certa: 'uma requisição HTTP (POST) com JSON', erradas: ['a tela chama a classe Pedido direto no servidor', 'a tela manda um comando SQL para o servidor'] },
      porque: 'Front e back conversam pela rede, em HTTP. Quem recebe é o adaptador de entrada (o Controller), que transforma a requisição numa chamada Java.' },
    { id: 'rest-dominio', de: 'rest', para: 'dominio', rotulo: 'porta de entrada',
      missao: 'O Controller recebeu "fechar o pedido 7". Por onde ele pede isso à regra de negócio, sem conhecer como ela funciona por dentro?',
      com: { certa: 'chama a interface do caso de uso (FecharPedidoUseCase)', erradas: ['acessa o banco pelo EntityManager e muda o status', 'copia a regra "pedido vazio" para dentro do Controller'] },
      porque: 'A porta de entrada é uma interface: o Controller só sabe O QUE o sistema faz. A regra continua no domínio, reaproveitável por outras entradas (uma fila, um job).' },
    { id: 'dominio-porta', de: 'dominio', para: 'porta', rotulo: 'depende da interface',
      missao: 'Depois de fechar, o pedido precisa ser guardado. Como o domínio pede isso sem saber se existe Postgres, Mongo ou nada?',
      com: { certa: 'depende só da interface PedidoRepository, que ele mesmo define', erradas: ['importa a classe do adaptador JPA e chama save', 'estende a PedidoEntity com @Entity'] },
      porque: 'É a inversão de dependência (o D do SOLID): a regra depende de uma abstração que é dela. Quem implementa é que se adapta.' },
    { id: 'jpa-porta', de: 'jpa', para: 'porta', rotulo: 'implements',
      missao: 'Em produção, alguém precisa cumprir a promessa "salvar e buscar pedido" usando o banco de verdade. Como essa peça se encaixa?',
      com: { certa: 'o adaptador implementa a interface PedidoRepository', erradas: ['a interface PedidoRepository estende o adaptador JPA', 'o adaptador copia a regra de negócio para validar antes de salvar'] },
      porque: 'O plugue encaixa na tomada: o adaptador implementa a porta. A seta de dependência vai do adaptador para o domínio, nunca o contrário.' },
    { id: 'jpa-banco', de: 'jpa', para: 'banco', rotulo: 'SQL via Hibernate',
      missao: 'O adaptador recebeu um Pedido para guardar. Como esse objeto vira uma linha numa tabela?',
      com: { certa: 'mapeia para PedidoEntity e o JPA/Hibernate gera o SQL', erradas: ['manda o objeto Pedido em JSON por HTTP para o banco', 'publica um evento no Kafka e o banco escuta'] },
      porque: 'Esse é o trabalho do adaptador de saída: traduzir o domínio para a tecnologia. Mapeamento e SQL ficam aqui, longe da regra.' },
    { id: 'fake-porta', de: 'fake', para: 'porta', rotulo: 'implements',
      missao: 'No teste, você não quer subir banco nenhum, mas o caso de uso precisa de alguém para salvar e buscar pedidos. Quem entra no lugar?',
      com: { certa: 'um repositório em memória que implementa a mesma interface', erradas: ['apontar o teste para o banco de produção', 'comentar a linha que salva enquanto roda o teste'] },
      porque: 'Mesma porta, outro plugue. Como o domínio só conhece a interface, trocar o JPA por um HashMap não muda uma linha da regra.' },
    { id: 'teste-dominio', de: 'teste', para: 'dominio', rotulo: 'chama direto',
      missao: 'Você quer provar que "pedido vazio não fecha" em milissegundos. Como o teste chega até essa regra?',
      com: { certa: 'cria o caso de uso com o fake e chama o método direto, sem Spring', erradas: ['sobe a aplicação inteira e clica na tela', 'faz um POST no servidor de homologação'] },
      porque: 'Domínio em Java puro se testa com new e uma chamada de método. Teste rápido roda a cada mudança, e isso é o que deixa a mudança barata.' }
  ]
};
