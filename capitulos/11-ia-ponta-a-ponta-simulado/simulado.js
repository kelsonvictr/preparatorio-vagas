/* =========================================================
   🎯 Simulado final · Cap 11 do Preparatório Vagas (componente LOCAL do capítulo)

   <div class="simulado" data-simulado></div>
   Dados: window.SIMULADO_TEMAS e window.SIMULADO_PERGUNTAS (simulado-perguntas.js).

   - sorteia perguntas de todos os capítulos, com filtro por tema e nível
   - cronômetro de 2 min por resposta (o aluno responde EM VOZ ALTA)
   - botão para revelar a resposta-modelo
   - autoavaliação ✅ / 🤔 / ❌ com placar salvo no localStorage ("pv:simulado:v1")
   - lista "revise estes temas" apontando para os capítulos

   Também cuida das listas ".dia-lista[data-lista]" (véspera e dia da entrevista), salvas em
   "pv:dia:<nome>", para não misturar com o progresso dos capítulos (pv:ck:capNN).
   ========================================================= */
(function () {
  'use strict';
  var CHAVE = 'pv:simulado:v1';
  var SEGUNDOS = 120;
  var NIVEIS = { b: { rot: '🟢 básica', cls: 'nb' }, i: { rot: '🟡 intermediária', cls: 'ni' }, a: { rot: '🔴 avançada', cls: 'na' } };
  var NOTAS = {
    ok: { rot: '✅ Mandei bem', curto: '✅', dica: 'conceito + exemplo + resultado, em menos de 2 min' },
    meh: { rot: '🤔 Mais ou menos', curto: '🤔', dica: 'sabia, mas enrolei ou faltou o exemplo' },
    ko: { rot: '❌ Travei', curto: '❌', dica: 'travei, errei o conceito ou fiquei em branco' }
  };

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function bt(cls, txt, rot) { var b = el('button', cls, txt); b.type = 'button'; if (rot) b.setAttribute('aria-label', rot); return b; }
  function le(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function grava(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* navegação privada: segue sem salvar */ } }
  function festa(alvo) { if (typeof window.confettiAt === 'function') { try { window.confettiAt(alvo); } catch (e) {} } }

  function iniciaSimulado(raiz) {
    var TEMAS = window.SIMULADO_TEMAS || {}, PERG = window.SIMULADO_PERGUNTAS || [];
    if (!PERG.length) { raiz.textContent = 'Não encontrei as perguntas do simulado (simulado-perguntas.js).'; return; }
    var porId = {}; PERG.forEach(function (q) { porId[q.id] = q; });
    var estado = le(CHAVE) || {};
    var notas = estado.notas || {};          // id → 'ok' | 'meh' | 'ko' (a última autoavaliação)
    var tentativas = estado.tentativas || 0;  // quantas autoavaliações no total
    var filtroTema = {}, filtroNivel = { b: true, i: true, a: true };
    Object.keys(TEMAS).forEach(function (t) { filtroTema[t] = true; });
    var vistas = {}, atual = null, resta = SEGUNDOS, relogio = null, revelada = false;

    function salva() { grava(CHAVE, { notas: notas, tentativas: tentativas }); }

    /* ── cabeçalho: filtros ── */
    var filtros = el('div', 'sim-filtros');
    var linhaTema = el('div', 'sim-linha');
    linhaTema.appendChild(el('span', 'sim-rot', 'Temas:'));
    var chipsTema = el('div', 'sim-chips');
    var bTodos = bt('sim-chip mini', 'todos'), bNenhum = bt('sim-chip mini', 'nenhum');
    chipsTema.appendChild(bTodos); chipsTema.appendChild(bNenhum);
    var chipTema = {};
    Object.keys(TEMAS).forEach(function (t) {
      var c = bt('sim-chip', TEMAS[t].icone + ' ' + t);
      c.title = 'Cap ' + t + ' · ' + TEMAS[t].nome;
      c.setAttribute('aria-label', 'Cap ' + t + ': ' + TEMAS[t].nome);
      c.addEventListener('click', function () { filtroTema[t] = !filtroTema[t]; pintaFiltros(); });
      chipTema[t] = c; chipsTema.appendChild(c);
    });
    linhaTema.appendChild(chipsTema);
    var linhaNivel = el('div', 'sim-linha');
    linhaNivel.appendChild(el('span', 'sim-rot', 'Níveis:'));
    var chipsNivel = el('div', 'sim-chips'), chipNivel = {};
    Object.keys(NIVEIS).forEach(function (n) {
      var c = bt('sim-chip', NIVEIS[n].rot);
      c.addEventListener('click', function () { filtroNivel[n] = !filtroNivel[n]; pintaFiltros(); });
      chipNivel[n] = c; chipsNivel.appendChild(c);
    });
    linhaNivel.appendChild(chipsNivel);
    var linhaModo = el('label', 'sim-modo');
    var cxPrioriza = el('input'); cxPrioriza.type = 'checkbox'; cxPrioriza.checked = true;
    linhaModo.appendChild(cxPrioriza);
    linhaModo.appendChild(document.createTextNode(' Priorizar as que eu ainda não marquei como ✅'));
    filtros.appendChild(linhaTema); filtros.appendChild(linhaNivel); filtros.appendChild(linhaModo);
    var infoFiltro = el('div', 'sim-info'); filtros.appendChild(infoFiltro);
    bTodos.addEventListener('click', function () { Object.keys(filtroTema).forEach(function (t) { filtroTema[t] = true; }); pintaFiltros(); });
    bNenhum.addEventListener('click', function () { Object.keys(filtroTema).forEach(function (t) { filtroTema[t] = false; }); pintaFiltros(); });

    /* ── placar ── */
    var placar = el('div', 'sim-placar');
    var pOk = el('div', 'sim-num ok'), pMeh = el('div', 'sim-num meh'), pKo = el('div', 'sim-num ko'), pTot = el('div', 'sim-num tot');
    [pOk, pMeh, pKo, pTot].forEach(function (p) { placar.appendChild(p); });
    var barra = el('div', 'sim-barra'); var bOk = el('i', 'ok'), bMeh = el('i', 'meh'), bKo = el('i', 'ko');
    barra.appendChild(bOk); barra.appendChild(bMeh); barra.appendChild(bKo);

    /* ── cartão da pergunta ── */
    var cartao = el('div', 'sim-cartao');
    var meta = el('div', 'sim-meta');
    var pergunta = el('div', 'sim-pergunta'); pergunta.setAttribute('aria-live', 'polite');
    var instr = el('div', 'sim-instr', 'Aperte ▶ Valendo e responda EM VOZ ALTA, como se o entrevistador estivesse na sua frente. Dois minutos no máximo.');
    var relBox = el('div', 'sim-rel');
    var relTxt = el('span', 'sim-relogio mono');
    var relFill = el('div', 'sim-relbarra'); var relFillI = el('i'); relFill.appendChild(relFillI);
    var bPlay = bt('sim-btn amarelo', '▶ Valendo!', 'Iniciar o cronômetro de 2 minutos');
    var bRevela = bt('sim-btn', '👀 Revelar a resposta-modelo');
    relBox.appendChild(relTxt); relBox.appendChild(bPlay); relBox.appendChild(bRevela);
    var aviso = el('div', 'sim-aviso');
    var resposta = el('div', 'sim-resposta');
    var respTit = el('div', 'sim-resp-tit', '🎤 Resposta-modelo (compare com a sua, não decore)');
    var respTxt = el('p', 'sim-resp-txt');
    var respDica = el('div', 'sim-resp-dica', 'Confira: a sua teve conceito em 1 frase? um exemplo do que você fez (ou como faria, com honestidade)? um resultado? Trechos entre [colchetes] são para trocar pela sua história real.');
    var respLink = el('a', 'sim-resp-link');
    resposta.appendChild(respTit); resposta.appendChild(respTxt); resposta.appendChild(respDica); resposta.appendChild(respLink);
    var autoav = el('div', 'sim-autoav');
    autoav.appendChild(el('div', 'sim-rot', 'Seja honesto(a) com você:'));
    var notasBox = el('div', 'sim-notas'), bNota = {};
    Object.keys(NOTAS).forEach(function (k) {
      var b = bt('sim-nota ' + k, NOTAS[k].rot);
      b.title = NOTAS[k].dica;
      b.appendChild(el('small', null, NOTAS[k].dica));
      b.addEventListener('click', function () { avalia(k, b); });
      bNota[k] = b; notasBox.appendChild(b);
    });
    autoav.appendChild(notasBox);
    var rodCartao = el('div', 'sim-rodcartao');
    var bProx = bt('sim-btn roxo', '🎲 Sortear pergunta');
    var bPula = bt('sim-btn fino', '⏭ Pular esta');
    rodCartao.appendChild(bProx); rodCartao.appendChild(bPula);
    [meta, pergunta, instr, relBox, relFill, aviso, resposta, autoav, rodCartao].forEach(function (x) { cartao.appendChild(x); });

    /* ── revise estes temas ── */
    var revisa = el('div', 'sim-revisa');
    var revTit = el('div', 'sim-revisa-tit', '📌 Revise estes temas');
    var revLista = el('ol', 'sim-revisa-lista');
    var revVazio = el('p', 'sim-revisa-vazio');
    var bZera = bt('sim-btn fino', '↺ Zerar meu placar');
    revisa.appendChild(revTit); revisa.appendChild(revVazio); revisa.appendChild(revLista); revisa.appendChild(bZera);

    raiz.innerHTML = '';
    [filtros, placar, barra, cartao, revisa].forEach(function (x) { raiz.appendChild(x); });

    /* ── lógica ── */
    function filtradas() {
      return PERG.filter(function (q) { return filtroTema[q.cap] && filtroNivel[q.n]; });
    }
    function pintaFiltros() {
      Object.keys(chipTema).forEach(function (t) { chipTema[t].classList.toggle('on', !!filtroTema[t]); chipTema[t].setAttribute('aria-pressed', filtroTema[t] ? 'true' : 'false'); });
      Object.keys(chipNivel).forEach(function (n) { chipNivel[n].classList.toggle('on', !!filtroNivel[n]); chipNivel[n].setAttribute('aria-pressed', filtroNivel[n] ? 'true' : 'false'); });
      var f = filtradas();
      var dominadas = f.filter(function (q) { return notas[q.id] === 'ok'; }).length;
      infoFiltro.textContent = f.length
        ? f.length + ' perguntas no filtro · ' + dominadas + ' já marcadas como ✅'
        : 'Nenhuma pergunta com esse filtro. Ligue pelo menos um tema e um nível.';
      bProx.disabled = bPula.disabled = !f.length;
    }
    function pintaPlacar() {
      var c = { ok: 0, meh: 0, ko: 0 };
      Object.keys(notas).forEach(function (id) { if (porId[id] && c[notas[id]] != null) c[notas[id]]++; });
      var feitas = c.ok + c.meh + c.ko, N = PERG.length;
      pOk.innerHTML = ''; pOk.appendChild(el('b', null, String(c.ok))); pOk.appendChild(el('span', null, '✅ mandei bem'));
      pMeh.innerHTML = ''; pMeh.appendChild(el('b', null, String(c.meh))); pMeh.appendChild(el('span', null, '🤔 mais ou menos'));
      pKo.innerHTML = ''; pKo.appendChild(el('b', null, String(c.ko))); pKo.appendChild(el('span', null, '❌ travei'));
      pTot.innerHTML = ''; pTot.appendChild(el('b', null, feitas + '/' + N)); pTot.appendChild(el('span', null, 'perguntas treinadas · ' + tentativas + ' respostas'));
      bOk.style.width = (100 * c.ok / N) + '%'; bMeh.style.width = (100 * c.meh / N) + '%'; bKo.style.width = (100 * c.ko / N) + '%';
      pintaRevisa();
      pintaFiltros();
    }
    function pintaRevisa() {
      var porTema = {};
      Object.keys(notas).forEach(function (id) {
        var q = porId[id]; if (!q || notas[id] === 'ok') return;
        var t = porTema[q.cap] || (porTema[q.cap] = { peso: 0, ko: 0, meh: 0, perguntas: [] });
        if (notas[id] === 'ko') { t.ko++; t.peso += 2; } else { t.meh++; t.peso += 1; }
        t.perguntas.push(q.p);
      });
      var ordem = Object.keys(porTema).sort(function (a, b) { return porTema[b].peso - porTema[a].peso || a.localeCompare(b); });
      revLista.innerHTML = '';
      if (!ordem.length) {
        revVazio.textContent = Object.keys(notas).length
          ? '🏆 Nada pendente: tudo o que você treinou está como ✅. Sorteie mais perguntas ou suba o nível.'
          : 'Ainda vazio. Responda algumas perguntas e se autoavalie: os temas em que você marcar 🤔 ou ❌ aparecem aqui, do mais urgente para o menos.';
        return;
      }
      revVazio.textContent = 'Do mais urgente para o menos (❌ pesa o dobro de 🤔). Abra o capítulo, releia a seção e volte para tentar de novo.';
      ordem.forEach(function (cap) {
        var t = porTema[cap], tema = TEMAS[cap] || { nome: 'Cap ' + cap, icone: '📘', pasta: '' };
        var li = el('li');
        var a = el('a', null, tema.icone + ' Cap ' + cap + ' · ' + tema.nome);
        a.href = '../' + tema.pasta + '/index.html';
        li.appendChild(a);
        li.appendChild(el('span', 'sim-revisa-cont', (t.ko ? ' ' + t.ko + ' ❌' : '') + (t.meh ? ' ' + t.meh + ' 🤔' : '')));
        var sub = el('ul');
        t.perguntas.slice(0, 3).forEach(function (p) { sub.appendChild(el('li', null, p)); });
        if (t.perguntas.length > 3) sub.appendChild(el('li', null, '… e mais ' + (t.perguntas.length - 3)));
        li.appendChild(sub);
        revLista.appendChild(li);
      });
    }
    function paraRelogio() { if (relogio) { clearInterval(relogio); relogio = null; } }
    function mostraRelogio() {
      relTxt.textContent = Math.floor(resta / 60) + ':' + String(resta % 60).padStart(2, '0');
      relFillI.style.width = (100 * resta / SEGUNDOS) + '%';
      relTxt.classList.toggle('acabou', resta <= 0);
      relFill.classList.toggle('pouco', resta > 0 && resta <= 20);
    }
    function sorteia(pular) {
      var f = filtradas(); if (!f.length) return;
      var pool = f;
      if (cxPrioriza.checked) {
        var pend = f.filter(function (q) { return notas[q.id] !== 'ok'; });
        if (pend.length) pool = pend;
      }
      var novas = pool.filter(function (q) { return !vistas[q.id] && (!atual || q.id !== atual.id); });
      if (!novas.length) { vistas = {}; novas = pool.filter(function (q) { return !atual || q.id !== atual.id || pool.length === 1; }); }
      var q = novas[Math.floor(Math.random() * novas.length)];
      vistas[q.id] = true;
      mostra(q, pular);
    }
    function mostra(q) {
      atual = q; revelada = false; paraRelogio(); resta = SEGUNDOS;
      var tema = TEMAS[q.cap] || { nome: '', icone: '📘' };
      meta.innerHTML = '';
      meta.appendChild(el('span', 'sim-tag', tema.icone + ' Cap ' + q.cap + ' · ' + tema.nome));
      meta.appendChild(el('span', 'sim-tag ' + NIVEIS[q.n].cls, NIVEIS[q.n].rot));
      if (notas[q.id]) meta.appendChild(el('span', 'sim-tag', 'da última vez: ' + NOTAS[notas[q.id]].curto));
      pergunta.textContent = '🧑‍💼 "' + q.p + '"';
      respTxt.textContent = q.r;
      respLink.textContent = 'Reler o assunto no Cap ' + q.cap + ' →';
      respLink.href = '../' + (tema.pasta || '') + '/index.html';
      cartao.classList.add('ativo'); cartao.classList.remove('revelada', 'avaliada');
      aviso.textContent = '';
      bPlay.textContent = '▶ Valendo!'; bPlay.disabled = false;
      bRevela.disabled = false;
      Object.keys(bNota).forEach(function (k) { bNota[k].classList.remove('marcada'); });
      bProx.textContent = '🎲 Outra pergunta';
      mostraRelogio();
    }
    function revela() {
      if (!atual || revelada) return;
      revelada = true; paraRelogio();
      bPlay.textContent = '▶ Valendo!'; bPlay.disabled = true;
      cartao.classList.add('revelada');
      if (resta === SEGUNDOS) aviso.textContent = 'Dica: da próxima vez, responda em voz alta ANTES de revelar. Ler a resposta não treina a fala.';
      bRevela.disabled = true;
    }
    function avalia(k, botao) {
      if (!atual || !revelada) return;
      notas[atual.id] = k; tentativas++; salva();
      Object.keys(bNota).forEach(function (x) { bNota[x].classList.toggle('marcada', x === k); });
      cartao.classList.add('avaliada');
      aviso.textContent = k === 'ok' ? '✅ Anotado! Sorteie a próxima.' : (k === 'meh' ? '🤔 Anotado. Esse tema entrou na lista de revisão.' : '❌ Anotado, e tudo bem: é para isso que o simulado existe. O tema foi para o topo da revisão.');
      if (k === 'ok') festa(botao);
      pintaPlacar();
    }
    bPlay.addEventListener('click', function () {
      if (!atual || revelada) return;
      if (relogio) { paraRelogio(); bPlay.textContent = '▶ Continuar'; return; }
      if (resta <= 0) resta = SEGUNDOS;
      bPlay.textContent = '⏸ Pausar';
      relogio = setInterval(function () {
        resta--; mostraRelogio();
        if (resta <= 0) {
          paraRelogio(); bPlay.textContent = '↺ De novo';
          relTxt.textContent = '⏰ 0:00';
          aviso.textContent = '⏰ Tempo! Feche numa frase ("ou seja, ...") e revele a resposta-modelo.';
        }
      }, 1000);
    });
    bRevela.addEventListener('click', revela);
    bProx.addEventListener('click', function () { sorteia(false); });
    bPula.addEventListener('click', function () { sorteia(true); });
    cxPrioriza.addEventListener('change', pintaFiltros);
    bZera.addEventListener('click', function () {
      if (!window.confirm('Zerar todo o placar do simulado neste navegador? Isso não pode ser desfeito.')) return;
      notas = {}; tentativas = 0; salva(); pintaPlacar();
      if (atual) mostra(atual);
    });

    // estado inicial: nenhuma pergunta ainda
    meta.appendChild(el('span', 'sim-tag', PERG.length + ' perguntas · 11 capítulos'));
    pergunta.textContent = 'Escolha os temas e os níveis acima e aperte 🎲 Sortear pergunta.';
    bPlay.disabled = bRevela.disabled = true;
    mostraRelogio();
    pintaPlacar();
  }

  /* ── listas da véspera e do dia (salvas à parte) ── */
  function iniciaLista(ul) {
    var nome = ul.dataset.lista || 'dia';
    var caixas = Array.prototype.slice.call(ul.querySelectorAll('input[type=checkbox]'));
    var salvo = le('pv:dia:' + nome) || [];
    var txt = el('div', 'dia-txt'); ul.insertAdjacentElement('afterend', txt);
    var zera = bt('sim-btn fino', '↺ Desmarcar tudo (para a próxima entrevista)'); txt.insertAdjacentElement('afterend', zera);
    function pinta() {
      var n = caixas.filter(function (c) { return c.checked; }).length;
      txt.textContent = n === caixas.length ? '🍀 Tudo pronto. Respira: você se preparou.' : n + ' de ' + caixas.length + ' marcados';
      grava('pv:dia:' + nome, caixas.map(function (c, i) { return c.checked ? i : -1; }).filter(function (i) { return i >= 0; }));
    }
    caixas.forEach(function (c, i) { c.checked = salvo.indexOf(i) >= 0; c.addEventListener('change', pinta); });
    zera.addEventListener('click', function () { caixas.forEach(function (c) { c.checked = false; }); pinta(); });
    pinta();
  }

  function inicia() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-simulado]'), iniciaSimulado);
    Array.prototype.forEach.call(document.querySelectorAll('.dia-lista[data-lista]'), iniciaLista);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inicia); else inicia();
})();
