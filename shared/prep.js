/* =========================================================
   Preparatório Vagas: comportamento dos componentes próprios
   shared/prep.js  (carregar depois de scripts.js, com defer)

   🎬 .filme[data-filme]          animação controlada passo a passo (sem autoplay)
   🔌 .liga2[data-liga2]          liga colunas: conceito ↔ definição, com fio desenhado
   🗂️ .classifica[data-classifica] mande cada carta para o balde certo
   🃏 .flip                       flashcard que vira
   ⚡ .relampago[data-min]        desafio com cronômetro
   ✅ .checklist[data-cap]        checklist salvo no navegador (o hub mostra o progresso)
   🔗 [data-liga3d]               Liga Pontos 3D (motor do curso Fullstack)
   ========================================================= */
(function () {
  'use strict';
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function embaralha(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function festa(alvo) { if (typeof window.confettiAt === 'function') { try { window.confettiAt(alvo); } catch (e) {} } }
  var guarda = {
    le: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    grava: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ───────────── 🎬 FILME ─────────────
     <div class="filme" data-filme data-titulo="🎬 Título">
       <div class="filme-palco" style="height:320px">
         <div class="ator caixa" data-x="12" data-y="50">🧑‍💻<b>Cliente</b></div>
         <div class="ator pacote" data-passos="2-3" data-pos="2:15,50;3:85,50">GET /produtos</div>
         <div class="ator" data-brilha="3" data-troca="4:✅<b>200 OK</b>">...</div>
       </div>
       <ol class="filme-legendas"><li>Passo 1...</li><li>Passo 2...</li></ol>
     </div>
     data-x/data-y = posição inicial (em %, centro do ator)
     data-pos      = "passo:x,y;passo:x,y" posição a partir de cada passo (o ator VIAJA até lá)
     data-passos   = em quais passos o ator aparece ("1-3,5"); sem o atributo, aparece sempre
     data-brilha / data-apaga / data-treme = passos com destaque, apagado ou tremendo
     data-troca    = "passo:html;passo:html" troca o conteúdo a partir daquele passo */
  function faixa(txt, n) {
    if (!txt) return null;
    var s = {};
    String(txt).split(',').forEach(function (p) {
      p = p.trim(); if (!p) return;
      var m = p.split('-');
      var a = parseInt(m[0], 10), b = m.length > 1 ? parseInt(m[1], 10) : a;
      if (isNaN(b)) b = n;
      for (var i = a; i <= b; i++) s[i] = true;
    });
    return s;
  }
  function mapaPassos(txt, conv) {
    var r = [];
    if (!txt) return r;
    String(txt).split(';').forEach(function (p) {
      var i = p.indexOf(':'); if (i < 0) return;
      r.push({ n: parseInt(p.slice(0, i), 10), v: conv(p.slice(i + 1)) });
    });
    return r.sort(function (a, b) { return a.n - b.n; });
  }
  function iniciaFilme(f) {
    var palco = f.querySelector('.filme-palco');
    var legs = $$('.filme-legendas > li', f).map(function (li) { return li.innerHTML; });
    var N = legs.length; if (!N || !palco) return;
    var atores = $$('.ator', palco).map(function (a) {
      var x0 = parseFloat(a.dataset.x || 50), y0 = parseFloat(a.dataset.y || 50);
      return {
        el: a, x0: x0, y0: y0, html0: a.innerHTML,
        pos: mapaPassos(a.dataset.pos, function (v) { var q = v.split(','); return [parseFloat(q[0]), parseFloat(q[1])]; }),
        troca: mapaPassos(a.dataset.troca, function (v) { return v; }),
        vis: faixa(a.dataset.passos, N), brilha: faixa(a.dataset.brilha, N), apaga: faixa(a.dataset.apaga, N), treme: faixa(a.dataset.treme, N)
      };
    });
    var topo = el('div', 'filme-topo');
    topo.appendChild(el('span', 'filme-tit', f.dataset.titulo || '🎬 Animação'));
    var cont = el('span', 'filme-cont'); topo.appendChild(cont);
    f.insertBefore(topo, f.firstChild);
    var leg = el('div', 'filme-legenda'); leg.setAttribute('aria-live', 'polite');
    palco.insertAdjacentElement('afterend', leg);
    var ctrl = el('div', 'filme-ctrl');
    function botao(txt, cls, rot) { var b = el('button', cls, txt); b.type = 'button'; b.setAttribute('aria-label', rot || txt); ctrl.appendChild(b); return b; }
    var bIni = botao('⏮ Início', '', 'Voltar ao início');
    var bAnt = botao('◀ Anterior', '', 'Passo anterior');
    var bRep = botao('🔁 Repetir', '', 'Repetir este passo');
    var bProx = botao('Próximo ▶', 'prox', 'Próximo passo');
    var pts = el('div', 'filme-pontos');
    for (var i = 1; i <= N; i++) { (function (k) { var d = el('i'); d.title = 'Passo ' + k; d.addEventListener('click', function () { vai(k, true); }); pts.appendChild(d); })(i); }
    ctrl.appendChild(pts);
    leg.insertAdjacentElement('afterend', ctrl);
    var atual = 1;

    function aplica(n) {
      atores.forEach(function (a) {
        var x = a.x0, y = a.y0;
        a.pos.forEach(function (p) { if (p.n <= n) { x = p.v[0]; y = p.v[1]; } });
        a.el.style.left = x + '%'; a.el.style.top = y + '%';
        var html = a.html0; a.troca.forEach(function (t) { if (t.n <= n) html = t.v; });
        if (a.el.innerHTML !== html) a.el.innerHTML = html;
        a.el.classList.toggle('fora', !!(a.vis && !a.vis[n]));
        a.el.classList.toggle('brilha', !!(a.brilha && a.brilha[n]));
        a.el.classList.toggle('apaga', !!(a.apaga && a.apaga[n]));
        a.el.classList.remove('treme');
        if (a.treme && a.treme[n]) { void a.el.offsetWidth; a.el.classList.add('treme'); }
      });
      leg.innerHTML = legs[n - 1];
      cont.textContent = 'passo ' + n + ' de ' + N;
      $$('i', pts).forEach(function (d, k) { d.className = (k + 1 === n) ? 'on' : (k + 1 < n ? 'feito' : ''); });
      bIni.disabled = bAnt.disabled = n === 1;
      bProx.disabled = n === N;
      bProx.textContent = n === N ? 'Fim ✔' : 'Próximo ▶';
    }
    function semTransicao(fn) { f.classList.add('sem-transicao'); fn(); void palco.offsetWidth; f.classList.remove('sem-transicao'); }
    function vai(n, salto) {
      n = Math.max(1, Math.min(N, n));
      if (salto) semTransicao(function () { aplica(n); }); else aplica(n);
      atual = n;
    }
    bIni.addEventListener('click', function () { vai(1, true); });
    bAnt.addEventListener('click', function () { vai(atual - 1, true); });
    bProx.addEventListener('click', function () { vai(atual + 1, false); });
    bRep.addEventListener('click', function () {
      if (atual === 1) { semTransicao(function () { aplica(1); }); return; }
      var alvo = atual; semTransicao(function () { aplica(alvo - 1); });
      setTimeout(function () { aplica(alvo); }, 60);
    });
    vai(1, true);
  }

  /* ───────────── 🔌 LIGA COLUNAS ─────────────
     <div class="liga2" data-liga2 data-titulo="🔌 Ligue os pontos" data-sub="...">
       <ul class="liga2-esq"><li data-par="a">record</li>...</ul>
       <ul class="liga2-dir"><li data-par="a">classe imutável de dados</li>...</ul>
     </div>  (a coluna da direita é embaralhada; data-porque no li da esquerda aparece ao acertar) */
  function iniciaLiga2(box) {
    var esqUl = box.querySelector('.liga2-esq'), dirUl = box.querySelector('.liga2-dir');
    if (!esqUl || !dirUl) return;
    var esq = $$('li', esqUl), dir = $$('li', dirUl);
    var cols = el('div', 'liga2-cols');
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    cols.appendChild(svg);
    if (box.dataset.titulo) box.insertBefore(el('div', 'liga2-tit', box.dataset.titulo), esqUl);
    if (box.dataset.sub) box.insertBefore(el('div', 'liga2-sub', box.dataset.sub), esqUl);
    box.insertBefore(cols, esqUl);
    cols.appendChild(esqUl); cols.appendChild(dirUl);
    function vira(li) { var b = el('button'); b.type = 'button'; b.innerHTML = li.innerHTML; b.dataset.par = li.dataset.par; if (li.dataset.porque) b.dataset.porque = li.dataset.porque; li.innerHTML = ''; li.appendChild(b); return b; }
    var bE = esq.map(vira), bD = dir.map(vira);
    dirUl.innerHTML = ''; embaralha(dir).forEach(function (li) { dirUl.appendChild(li); });
    var rod = el('div', 'liga2-rodape');
    var msg = el('div', 'liga2-msg', 'Clique num item da esquerda e depois no par dele à direita.');
    var placar = el('span', 'liga2-placar');
    var reset = el('button', 'liga2-reset', '↺ Recomeçar'); reset.type = 'button';
    rod.appendChild(msg); rod.appendChild(placar); rod.appendChild(reset); box.appendChild(rod);
    var sel = null, feitos = [], erros = 0, total = bE.length;
    function centro(b, lado) {
      var r = b.getBoundingClientRect(), c = cols.getBoundingClientRect();
      return [lado === 'e' ? r.right - c.left : r.left - c.left, r.top - c.top + r.height / 2];
    }
    function linha(a, b, cls) {
      var p = centro(a, 'e'), q = centro(b, 'd');
      var l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      l.setAttribute('x1', p[0]); l.setAttribute('y1', p[1]); l.setAttribute('x2', q[0]); l.setAttribute('y2', q[1]);
      l.setAttribute('class', cls); svg.appendChild(l); return l;
    }
    function redesenha() { svg.innerHTML = ''; feitos.forEach(function (f) { linha(f[0], f[1], 'ok'); }); }
    function atualiza() { placar.textContent = feitos.length + '/' + total + ' ligados · ' + erros + (erros === 1 ? ' erro' : ' erros'); }
    function tenta(a, b) {
      if (a.dataset.par === b.dataset.par) {
        a.classList.remove('sel'); b.classList.remove('sel'); a.classList.add('ok'); b.classList.add('ok'); a.disabled = b.disabled = true;
        feitos.push([a, b]); redesenha();
        if (feitos.length === total) {
          msg.className = 'liga2-msg bom';
          msg.textContent = erros === 0 ? '🏆 Perfeito! Todos ligados sem nenhum erro.' : '✅ Tudo ligado! (' + erros + (erros === 1 ? ' erro' : ' erros') + ' no caminho. Recomece para tentar zerar.)';
          festa(box);
        } else { msg.className = 'liga2-msg bom'; msg.innerHTML = '✅ Isso! ' + (a.dataset.porque || ''); }
      } else {
        erros++;
        var l = linha(a, b, 'erro');
        [a, b].forEach(function (x) { x.classList.remove('sel'); x.classList.add('erro'); setTimeout(function () { x.classList.remove('erro'); }, 500); });
        setTimeout(function () { if (l.parentNode) l.parentNode.removeChild(l); }, 700);
        msg.className = 'liga2-msg mau'; msg.textContent = '❌ Esses dois não conversam. Leia de novo e tente outro par.';
      }
      sel = null; atualiza();
    }
    function clica(b) {
      if (b.disabled) return;
      if (!sel) { sel = b; b.classList.add('sel'); return; }
      if (sel === b) { b.classList.remove('sel'); sel = null; return; }
      var ladoSel = bE.indexOf(sel) >= 0, ladoB = bE.indexOf(b) >= 0;
      if (ladoSel === ladoB) { sel.classList.remove('sel'); sel = b; b.classList.add('sel'); return; }
      tenta(ladoSel ? sel : b, ladoSel ? b : sel);
    }
    bE.concat(bD).forEach(function (b) { b.addEventListener('click', function () { clica(b); }); });
    reset.addEventListener('click', function () {
      feitos = []; erros = 0; sel = null; svg.innerHTML = '';
      bE.concat(bD).forEach(function (b) { b.disabled = false; b.className = ''; });
      dirUl.innerHTML = ''; embaralha(dir).forEach(function (li) { dirUl.appendChild(li); });
      msg.className = 'liga2-msg'; msg.textContent = 'Clique num item da esquerda e depois no par dele à direita.'; atualiza();
    });
    window.addEventListener('resize', redesenha);
    atualiza();
  }

  /* ───────────── 🗂️ CLASSIFICA ─────────────
     <div class="classifica" data-classifica data-titulo="..." data-sub="...">
       <div class="cl-baldes"><div class="cl-balde" data-b="sql"><span class="cl-balde-nome">🗄️ SQL</span></div>...</div>
       <div class="cl-cartas"><button class="cl-carta" data-b="sql" data-porque="...">Extrato do banco</button>...</div>
     </div> */
  function iniciaClassifica(box) {
    var baldes = $$('.cl-balde', box), cartasBox = box.querySelector('.cl-cartas');
    if (!baldes.length || !cartasBox) return;
    var cartas = $$('.cl-carta', cartasBox);
    if (box.dataset.sub) box.insertBefore(el('div', 'cl-sub', box.dataset.sub), box.firstChild);
    if (box.dataset.titulo) box.insertBefore(el('div', 'cl-tit', box.dataset.titulo), box.firstChild);
    cartasBox.innerHTML = ''; embaralha(cartas).forEach(function (c) { c.type = 'button'; cartasBox.appendChild(c); });
    // a lista de cartas fica ACIMA dos baldes
    box.insertBefore(cartasBox, box.querySelector('.cl-baldes'));
    var msg = el('div', 'cl-msg', 'Clique numa carta e depois no balde onde ela mora.'); box.appendChild(msg);
    var sel = null, erros = 0, certos = 0;
    cartas.forEach(function (c) {
      c.addEventListener('click', function () {
        if (c.parentNode !== cartasBox) return;
        if (sel) sel.classList.remove('sel');
        sel = (sel === c) ? null : c; if (sel) sel.classList.add('sel');
      });
    });
    baldes.forEach(function (b) {
      b.setAttribute('role', 'button'); b.tabIndex = 0;
      function solta() {
        if (!sel) { msg.className = 'cl-msg'; msg.textContent = 'Primeiro escolha uma carta lá em cima.'; return; }
        var c = sel;
        if (c.dataset.b === b.dataset.b) {
          c.classList.remove('sel'); b.appendChild(c); sel = null; certos++;
          msg.className = 'cl-msg bom'; msg.innerHTML = '✅ <b>' + c.textContent + '</b>: ' + (c.dataset.porque || 'isso mesmo!');
          if (certos === cartas.length) { msg.innerHTML = (erros === 0 ? '🏆 Gabaritou, zero erros!' : '✅ Todas no lugar! (' + erros + (erros === 1 ? ' erro' : ' erros') + ' no caminho)'); festa(box); }
        } else {
          erros++; c.classList.add('erro'); setTimeout(function () { c.classList.remove('erro'); }, 450);
          msg.className = 'cl-msg mau'; msg.innerHTML = '❌ <b>' + c.textContent + '</b> não mora aí. ' + (c.dataset.dica || 'Pense de novo.');
        }
      }
      b.addEventListener('click', solta);
      b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); solta(); } });
    });
  }

  /* ───────────── 🃏 FLASHCARDS ───────────── */
  function iniciaFlip(f) {
    if (f.tagName !== 'BUTTON') f.setAttribute('role', 'button');
    f.tabIndex = 0;
    function vira() { f.classList.toggle('virado'); }
    f.addEventListener('click', vira);
    f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); vira(); } });
  }

  /* ───────────── ⚡ RELÂMPAGO ───────────── */
  function iniciaRelampago(r) {
    var min = parseFloat(r.dataset.min || 2);
    var cab = el('div', 'rl-cab');
    cab.appendChild(el('span', 'rl-tit', r.dataset.titulo || ('⚡ Desafio relâmpago · ' + min + ' min')));
    var lado = el('span'); lado.style.cssText = 'display:flex;gap:8px;align-items:center';
    var rel = el('span', 'rl-relogio'); var btn = el('button', 'rl-btn', '▶ Valendo!'); btn.type = 'button';
    lado.appendChild(rel); lado.appendChild(btn); cab.appendChild(lado);
    r.insertBefore(cab, r.firstChild);
    var total = Math.round(min * 60), resta = total, t = null;
    function mostra() { rel.textContent = Math.floor(resta / 60) + ':' + String(resta % 60).padStart(2, '0'); }
    btn.addEventListener('click', function () {
      if (t) { clearInterval(t); t = null; btn.textContent = '▶ Continuar'; return; }
      if (resta <= 0) { resta = total; rel.classList.remove('acabou'); }
      btn.textContent = '⏸ Pausar';
      t = setInterval(function () {
        resta--; mostra();
        if (resta <= 0) { clearInterval(t); t = null; rel.classList.add('acabou'); rel.textContent = '⏰ 0:00'; btn.textContent = '↺ De novo'; }
      }, 1000);
    });
    mostra();
  }

  /* ───────────── ✅ CHECKLIST salvo ─────────────
     <ul class="checklist" data-cap="cap01"><li><label><input type="checkbox"> texto</label></li>...</ul> */
  function iniciaChecklist(ul) {
    var cap = ul.dataset.cap || 'geral';
    var caixas = $$('input[type=checkbox]', ul);
    var salvo = guarda.le('pv:ck:' + cap) || [];
    var barra = el('div', 'ck-barra'); var fill = el('i'); barra.appendChild(fill);
    var txt = el('div', 'ck-txt');
    ul.insertAdjacentElement('afterend', barra); barra.insertAdjacentElement('afterend', txt);
    function pinta() {
      var feitos = caixas.filter(function (c) { return c.checked; }).length;
      fill.style.width = Math.round(100 * feitos / caixas.length) + '%';
      txt.textContent = feitos === caixas.length ? (ul.dataset.msgFim || '🏁 Capítulo dominado! Seu progresso aparece no mapa inicial.') : feitos + ' de ' + caixas.length + ' marcados (fica salvo neste navegador).';
      guarda.grava('pv:ck:' + cap, caixas.map(function (c, i) { return c.checked ? i : -1; }).filter(function (i) { return i >= 0; }));
      guarda.grava('pv:total:' + cap, caixas.length);
    }
    caixas.forEach(function (c, i) { c.checked = salvo.indexOf(i) >= 0; c.addEventListener('change', function () { pinta(); if (c.checked && caixas.every(function (x) { return x.checked; })) festa(ul); }); });
    pinta();
  }

  /* ───────────── 🔗 LIGA PONTOS 3D ─────────────
     <div class="lp-area" data-liga3d="LIGA_CAP01" data-cap="cap01" data-so="id1,id2"></div>   (parada)
     <div class="lp-area" data-liga3d="LIGA_CAP01" data-cap="cap01" data-final></div>          (tabuleiro completo) */
  function iniciaLiga3d() {
    var areas = $$('[data-liga3d]');
    if (!areas.length || !window.LigaPontos || !window.LigaPontosLocal) return;
    var jogos = {};
    areas.forEach(function (a) {
      var nome = a.dataset.liga3d, dados = window[nome];
      if (!dados) return;
      var cap = a.dataset.cap || nome;
      if (!jogos[nome]) jogos[nome] = window.LigaPontos.cria(window.LigaPontosLocal.cc(cap), dados);
      var opts = a.hasAttribute('data-final') ? { final: true } : { so: (a.dataset.so || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean) };
      jogos[nome].tabuleiro(a, opts);
    });
  }

  function inicia() {
    $$('[data-filme]').forEach(iniciaFilme);
    $$('[data-liga2]').forEach(iniciaLiga2);
    $$('[data-classifica]').forEach(iniciaClassifica);
    $$('.flip').forEach(iniciaFlip);
    $$('.relampago').forEach(iniciaRelampago);
    $$('.checklist').forEach(iniciaChecklist);
    iniciaLiga3d();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inicia); else inicia();
})();
