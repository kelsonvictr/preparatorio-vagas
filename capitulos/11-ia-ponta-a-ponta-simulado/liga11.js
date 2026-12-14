/* 🔗 Liga Pontos · Cap 11: IA no dia a dia e uma entrega de ponta a ponta
 * Pontos: quem pede, quem faz, a IA que ajuda, onde o código mora, a esteira, o ar, os olhos e quem usa.
 * Paradas: (1) depois da parte de IA: dev-ia, prod-docs · (2) depois do ciclo: po-dev, dev-repo, repo-ci
 * Final: ci-prod, prod-mon, user-po.
 */
window.LIGA_CAP11 = {
  widget: 'liga-cap11',
  pontos: [
    { id: 'po', emoji: '📋', nome: 'Backlog / PO', x: 10, y: 24, desc: 'a lista priorizada do que o produto precisa; o PO (dono do produto) decide a ordem.' },
    { id: 'dev', emoji: '🧑‍💻', nome: 'Dev', x: 36, y: 24, desc: 'quem desenha, implementa, testa e responde pelo código.' },
    { id: 'ia', emoji: '🤖', nome: 'Assistente de IA', x: 36, y: 76, desc: 'sugere código, testes e explicações; não decide nada sozinho.' },
    { id: 'repo', emoji: '🌿', nome: 'Repositório Git', x: 62, y: 24, desc: 'onde o código mora, com histórico, branches e pull requests.' },
    { id: 'ci', emoji: '⚙️', nome: 'Pipeline CI/CD', x: 89, y: 24, desc: 'a esteira automática: build, testes, análise de qualidade e deploy.' },
    { id: 'prod', emoji: '☁️', nome: 'Produção', x: 76, y: 64, desc: 'o sistema no ar, que os usuários de verdade usam.' },
    { id: 'mon', emoji: '📈', nome: 'Monitoramento', x: 92, y: 90, desc: 'logs, métricas, traces e alertas: mostra se a feature funciona de verdade.' },
    { id: 'docs', emoji: '📚', nome: 'Base de documentos', x: 57, y: 88, desc: 'manuais e políticas da empresa que o chatbot do produto pode consultar.' },
    { id: 'user', emoji: '🙋', nome: 'Usuário', x: 12, y: 80, desc: 'quem usa o sistema, reclama, elogia e pede melhorias.' }
  ],
  ligacoes: [
    { id: 'dev-ia', de: 'dev', para: 'ia', rotulo: 'prompt + revisão',
      missao: 'Você quer ajuda para escrever casos de teste de um método que acabou de criar. Como pedir do jeito responsável?',
      com: { certa: 'um prompt com contexto, regras e formato, sem segredo; e você revisa e roda tudo', erradas: ['colar o arquivo de configuração com as senhas para ela "entender melhor"', '"faz o sistema todo" numa frase e subir o que vier se compilar'] },
      porque: 'O prompt funciona como uma especificação: quanto mais claro, melhor a sugestão. E nada sensível sai da sua máquina; o que volta é rascunho até você ler e testar.' },
    { id: 'prod-docs', de: 'prod', para: 'docs', rotulo: 'RAG',
      missao: 'O chatbot do sistema precisa responder sobre a política de trocas atual, que muda todo mês e não estava no treino do modelo.',
      com: { certa: 'buscar os trechos relevantes dos documentos e colocar no prompt (RAG)', erradas: ['treinar um modelo novo do zero toda vez que a política muda', 'confiar que o modelo "já sabe" a política e responder de memória'] },
      porque: 'RAG (geração aumentada por recuperação) busca o texto certo na hora da pergunta e entrega ao modelo junto com ela. Atualizou o documento, a resposta muda, sem treinar nada.' },
    { id: 'po-dev', de: 'po', para: 'dev', rotulo: 'história + critérios',
      missao: 'Pediram "melhorar a tela de pedidos". Antes de codar, o que precisa chegar até quem vai fazer?',
      com: { certa: 'uma história de usuário com critérios de aceite combinados no refinamento', erradas: ['um print de outro sistema e "faz igual"', 'só o prazo: "tem que estar pronto sexta"'] },
      porque: 'Critério de aceite é o combinado testável de "pronto". Sem ele, o dev adivinha, e a entrega volta.' },
    { id: 'dev-repo', de: 'dev', para: 'repo', rotulo: 'pull request',
      missao: 'O código da feature está pronto na sua máquina. Como ele entra no projeto do time?',
      com: { certa: 'commit numa branch e um pull request para um colega revisar (code review)', erradas: ['push direto na main, sem ninguém ver', 'mandar o projeto zipado por e-mail para o líder'] },
      porque: 'O pull request é o pedido de "posso juntar isso à main?". É onde acontece a revisão e onde a pipeline confere tudo antes do merge.' },
    { id: 'repo-ci', de: 'repo', para: 'ci', rotulo: 'a cada push',
      missao: 'O time quer saber, em minutos, se uma mudança quebrou algo, sem depender de alguém lembrar de testar.',
      com: { certa: 'uma pipeline que, a cada push, faz o build, roda os testes e a análise de qualidade', erradas: ['testar manualmente só na véspera da entrega', 'rodar os testes só quando dá tempo'] },
      porque: 'Integração contínua (CI) é isso: cada mudança é verificada automaticamente. O erro aparece cedo, quando é barato corrigir.' },
    { id: 'ci-prod', de: 'ci', para: 'prod', rotulo: 'deploy',
      missao: 'A versão passou em tudo e foi aprovada. Como ela chega ao ar sem alguém copiar arquivos à mão?',
      com: { certa: 'um deploy automatizado do mesmo artefato que foi testado', erradas: ['compilar de novo na máquina do dev e copiar para o servidor', 'editar o código direto no servidor de produção'] },
      porque: 'Entrega contínua (CD) leva ao ar exatamente o que passou nos testes, do mesmo jeito toda vez. Menos passo manual, menos surpresa.' },
    { id: 'prod-mon', de: 'prod', para: 'mon', rotulo: 'logs + métricas',
      missao: 'A feature foi para o ar. Como o time descobre se ela está lenta ou dando erro antes de o usuário reclamar?',
      com: { certa: 'logs, métricas e traces chegando ao monitoramento, com alertas', erradas: ['esperar o chamado do usuário chegar', 'olhar o código de novo e torcer'] },
      porque: 'Deploy não é o fim. O monitoramento mostra o comportamento real e avisa quando algo sai do normal.' },
    { id: 'user-po', de: 'user', para: 'po', rotulo: 'feedback',
      missao: 'Os usuários pedem um filtro por data que ninguém tinha previsto. Para onde vai esse pedido?',
      com: { certa: 'vira um item novo no backlog, priorizado e refinado depois', erradas: ['o dev implementa na hora, direto em produção', 'fica numa conversa de corredor e ninguém registra'] },
      porque: 'O feedback fecha o ciclo: volta para o backlog e começa uma nova volta, do refinamento ao deploy.' }
  ]
};
