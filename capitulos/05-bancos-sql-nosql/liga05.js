/* 🔗 Liga Pontos · Cap 05: o caminho do dado, da tela até os bancos (relacional, documento e chave-valor) */
window.LIGA_CAP05 = {
  widget: 'liga-cap05',
  pontos: [
    { id: 'front', emoji: '🅰️', nome: 'Angular', x: 10, y: 22, desc: 'a tela onde o usuário vê os pedidos.' },
    { id: 'api', emoji: '🍃', nome: 'API Spring', x: 42, y: 22, desc: 'recebe os pedidos da tela e aplica as regras de negócio (o Service mora aqui).' },
    { id: 'repo', emoji: '🧩', nome: 'Repository (JPA)', x: 42, y: 74, desc: 'transforma objetos Java em SQL, com o Hibernate por baixo.' },
    { id: 'sql', emoji: '🗄️', nome: 'Banco relacional', x: 74, y: 74, desc: 'tabelas ligadas por chaves: Oracle, SQL Server, DB2 ou PostgreSQL.' },
    { id: 'mongo', emoji: '🌿', nome: 'MongoDB', x: 74, y: 22, desc: 'guarda documentos parecidos com JSON, agrupados em coleções.' },
    { id: 'cache', emoji: '⚡', nome: 'Redis', x: 10, y: 74, desc: 'banco chave-valor em memória, muito usado como cache.' },
    { id: 'dev', emoji: '🧑‍💻', nome: 'Você no DBeaver', x: 93, y: 48, desc: 'um cliente SQL para consultar o banco direto, fora da aplicação.' }
  ],
  ligacoes: [
    { id: 'front-api', de: 'front', para: 'api', rotulo: 'HTTP + JSON',
      missao: 'A tela precisa listar os pedidos do cliente logado. Por segurança, o navegador nunca pode ter a senha do banco.',
      com: { certa: 'Uma requisição HTTP que devolve JSON', erradas: ['Uma conexão JDBC aberta direto do navegador', 'Um SELECT escrito dentro do componente Angular'] },
      porque: 'A tela só conversa com a API por HTTP. Quem tem a senha e fala SQL com o banco é o back-end, do lado do servidor.' },
    { id: 'api-repo', de: 'api', para: 'repo', rotulo: '@Transactional',
      missao: 'Ao finalizar uma compra, o sistema grava o pedido e baixa o estoque. Se a segunda parte falhar, a primeira não pode ficar gravada sozinha.',
      com: { certa: 'Um método do Service com @Transactional chamando os dois saves', erradas: ['Dois saves soltos, cada um com o seu próprio commit', 'Um try/catch que só imprime o erro no console'] },
      porque: 'A transação faz as duas gravações virarem uma coisa só: ou as duas são confirmadas (commit), ou as duas são desfeitas (rollback).' },
    { id: 'dev-sql', de: 'dev', para: 'sql', rotulo: 'cliente SQL',
      missao: 'Um pedido sumiu da tela em homologação. Você quer olhar as tabelas e conferir o dado, sem mexer no código nem subir a API de novo.',
      com: { certa: 'Um cliente SQL (DBeaver, SSMS) com usuário de leitura', erradas: ['Editar a entidade Java e fazer deploy só para ver', 'Pedir para o Angular imprimir a tabela inteira'] },
      porque: 'Ferramentas como DBeaver, SSMS ou SQL Developer conectam direto no banco. Com usuário só de leitura, você investiga sem risco de apagar nada.' },
    { id: 'repo-sql', de: 'repo', para: 'sql', rotulo: 'JDBC + driver',
      missao: 'O Hibernate já montou o texto do SELECT. Agora alguém precisa abrir a conexão e entregar esse texto ao banco certo, no protocolo dele.',
      com: { certa: 'O JDBC, usando o driver do banco (ex.: ojdbc, mssql-jdbc)', erradas: ['Uma requisição HTTP com JSON', 'O próprio Angular, pelo navegador'] },
      porque: 'Todo acesso Java a banco relacional passa pelo JDBC. O JPA/Hibernate gera o SQL, e o driver de cada fornecedor fala o protocolo daquele banco.' },
    { id: 'api-mongo', de: 'api', para: 'mongo', rotulo: 'documento JSON',
      missao: 'O catálogo tem produtos muito diferentes: camiseta tem tamanho e cor, notebook tem memória e processador. A tela lê o produto inteiro de uma vez.',
      com: { certa: 'Um documento por produto numa coleção (Spring Data MongoDB)', erradas: ['Uma tabela com 200 colunas, quase todas vazias', 'Um JOIN de oito tabelas a cada abertura de página'] },
      porque: 'Formato que varia e leitura do objeto inteiro de uma vez é o cenário clássico do banco de documentos: cada produto guarda só os campos que tem.' },
    { id: 'api-cache', de: 'api', para: 'cache', rotulo: 'chave-valor',
      missao: 'A página inicial pede o mesmo "top 10 produtos" milhares de vezes por minuto. O resultado muda pouco, e o banco relacional está sofrendo.',
      com: { certa: 'Guardar o resultado numa chave com tempo de expiração', erradas: ['Criar mais um índice na tabela de pedidos', 'Trocar o SELECT por um SELECT * sem WHERE'] },
      porque: 'Um banco chave-valor em memória responde em microssegundos pela chave. Com expiração (TTL), o dado se renova sozinho e o banco principal respira.' }
  ]
};
