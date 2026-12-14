/* 🔗 Liga Pontos v2 · jogo de arquitetura do Curso Fullstack
 * Cópia do motor do material da turma 07 (ClassContent). Neste site o estado fica no localStorage:
 * o objeto `cc` vem de shared/liga-pontos-local.js (LigaPontosLocal.cc('cap15')).
 *
 * O aluno anda com um boneco 3D por um tabuleiro e puxa um CABO entre as duas peças que conversam.
 * Passos sempre visíveis: ① pegue o cabo num ponto ② leve até o ponto que conversa com ele
 * ③ escolha a peça que faz a ligação. Joystick na tela, setas/WASD ou toque no ponto.
 * Sem CDN, sem iframe, sem rede: CSS 3D puro.
 *
 *   var jogo = LigaPontos.cria(cc, { widget: 'liga-pontos', pontos: [...], ligacoes: [...] });
 *   jogo.tabuleiro(el, { so: ['id-da-ligacao', ...] });   // parada no meio do capítulo
 *   jogo.tabuleiro(el, { final: true });                  // tabuleiro completo, no fim
 *
 * Estado: widget `liga-pontos` (escopo capítulo) e `liga-pontos.avatar` (escopo material).
 * Gabarito no material (Spec 0034 D7); a nota vai para a plataforma com cc.report.
 */
(function () {
  'use strict';

  /* O chão tem um tamanho virtual (W x H) e tudo é medido nele: deitado 700x467; em tela estreita, em pé 440x640. */
  var RAIO = 42, PERTO = 86, FRENTE = 62; // pedestal, distância de "cheguei", onde o boneco para
  var VEL = 240;                          // px virtuais por segundo
  var CALMO = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var BONECOS = [
    { id: 'b1', pele: '#f2c6a0', roupa: '#7c5cff', calca: '#2b3152', cabelo: '#3b2416', tipo: 'longo' },
    { id: 'b2', pele: '#8d5a3b', roupa: '#ff7a52', calca: '#1f2a44', cabelo: '#17110d', tipo: 'curto' },
    { id: 'b3', pele: '#f6d7b8', roupa: '#3ddc84', calca: '#3a3f5c', cabelo: '#d9a441', tipo: 'bone', bone: '#e74c3c' },
    { id: 'b4', pele: '#c98b5e', roupa: '#61dafb', calca: '#22263d', cabelo: '#5a2d0c', tipo: 'longo' },
    { id: 'b5', pele: '#5c3a25', roupa: '#ffcb6b', calca: '#2d2f45', cabelo: '#0d0d0d', tipo: 'bone', bone: '#2965f1' },
    { id: 'b6', pele: '#f0b98d', roupa: '#ff5c8a', calca: '#1c2238', cabelo: '#8a3ffc', tipo: 'curto' },
    { id: 'b7', pele: '#e0ac69', roupa: '#eef0f8', calca: '#4b5578', cabelo: '#c0392b', tipo: 'longo' },
    { id: 'b8', pele: '#a56b46', roupa: '#16a085', calca: '#34314c', cabelo: '#ecf0f1', tipo: 'curto' }
  ];
  function bonecoDe(id) {
    for (var i = 0; i < BONECOS.length; i++) if (BONECOS[i].id === id) return BONECOS[i];
    return BONECOS[0];
  }
  var perfil = { id: null, viu: false, carregado: null, ouvintes: [] };

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function bt(cls, txt) { var b = el('button', cls, txt); b.type = 'button'; return b; }
  function embaralha(lista) {
    var a = lista.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function par(a, b) { return a < b ? a + '|' + b : b + '|' + a; }

  /* ═════════ boneco 3D (cuboides com faces) ═════════ */
  function cubo(cls, w, h, d, x, base, z, cor) {
    var c = el('div', 'cb ' + cls);
    c.style.cssText = '--w:' + w + 'px;--h:' + h + 'px;--d:' + d + 'px;--z:' + (z || 0) + 'px;--c:' + cor + ';left:' + (x - w / 2) + 'px;top:' + (-(base + h)) + 'px';
    ['f', 'b', 'r', 'l', 't'].forEach(function (f) { c.appendChild(el('i', f)); });
    return c;
  }
  function fazBoneco(b) {
    var r = el('div', 'bn');
    r.appendChild(cubo('perna e', 8, 16, 8, -5, 0, 0, b.calca));
    r.appendChild(cubo('perna d', 8, 16, 8, 5, 0, 0, b.calca));
    r.appendChild(cubo('tronco', 20, 18, 10, 0, 16, 0, b.roupa));
    r.appendChild(cubo('braco e', 6, 17, 7, -13, 17, 0, b.roupa));
    r.appendChild(cubo('braco d', 6, 17, 7, 13, 17, 0, b.roupa));
    var cab = cubo('cabeca', 18, 16, 16, 0, 34, 0, b.pele);
    var rosto = cab.querySelector('.f');
    rosto.appendChild(el('u', 'olho e')); rosto.appendChild(el('u', 'olho d')); rosto.appendChild(el('u', 'boca'));
    r.appendChild(cab);
    if (b.tipo === 'bone') {
      r.appendChild(cubo('cabelo', 20, 5, 18, 0, 47, 0, b.bone));
      r.appendChild(cubo('aba', 18, 2, 5, 0, 47, 11, b.bone));
    } else {
      r.appendChild(cubo('cabelo', 20, 6, 18, 0, 46, 0, b.cabelo));
      if (b.tipo === 'longo') r.appendChild(cubo('nuca', 20, 16, 4, 0, 34, -9, b.cabelo));
    }
    return r;
  }

  /* ═════════ perfil (avatar vale para o curso todo) ═════════ */
  function carregaPerfil(cc) {
    if (!perfil.carregado) {
      perfil.carregado = cc.load('liga-pontos.avatar', { scope: 'material' }).then(function (v) {
        if (!v) return;
        if (v.avatar) perfil.id = bonecoDe(v.avatar).id;   // avatar antigo (emoji) cai no boneco padrão
        perfil.viu = !!v.viu;
      }, function () {});
    }
    return perfil.carregado;
  }
  function salvaPerfil(cc) {
    if (!cc.readOnly) cc.save('liga-pontos.avatar', { schemaVersion: 2, avatar: perfil.id, viu: perfil.viu }, { scope: 'material' }).catch(function () {});
    perfil.ouvintes.forEach(function (fn) { fn(); });
  }

  /* ═════════ o jogo (um por capítulo; vários tabuleiros dividem o estado) ═════════ */
  function Jogo(cc, cfg) {
    var eu = this;
    this.cc = cc; this.cfg = cfg; this.widget = cfg.widget || 'liga-pontos';
    this.est = { feitas: {}, pontos: 0, erros: 0, combo: 0, avisou: false };
    this.vistas = []; this.porId = {};
    cfg.pontos.forEach(function (p) { eu.porId[p.id] = p; });
    this.pronto = Promise.all([
      carregaPerfil(cc),
      cc.load(this.widget).then(function (v) {
        if (!v) return;
        (v.feitas || []).forEach(function (id) { eu.est.feitas[id] = true; });
        eu.est.pontos = v.pontos || 0; eu.est.erros = v.erros || 0; eu.est.avisou = !!v.avisou;
      }, function () {})
    ]);
    perfil.ouvintes.push(function () { eu.vistas.forEach(function (v) { v.trocaBoneco(); v.pinta(); }); });
  }
  Jogo.prototype.salva = function () {
    if (this.cc.readOnly) return;
    var e = this.est;
    this.cc.save(this.widget, { schemaVersion: 2, feitas: Object.keys(e.feitas), pontos: e.pontos, erros: e.erros, avisou: e.avisou }).catch(function () {});
  };
  Jogo.prototype.completo = function () {
    var e = this.est;
    return this.cfg.ligacoes.every(function (l) { return e.feitas[l.id]; });
  };
  Jogo.prototype.avisaFim = function () {
    if (!this.completo() || this.est.avisou || this.cc.readOnly) return;
    this.est.avisou = true;
    var nota = Math.max(40, 100 - this.est.erros * 4);
    try {
      this.cc.report(this.widget, { event: 'attempt', score: nota, maxScore: 100 });
      this.cc.report(this.widget, { event: 'completed', score: nota, maxScore: 100 });
    } catch (e) { /* fora do ClassContent */ }
  };
  Jogo.prototype.tabuleiro = function (root, opts) {
    var v = new Vista(this, root, opts || {});
    this.vistas.push(v);
    this.pronto.then(function () { v.trocaBoneco(); v.inicio(); v.pinta(); });
    return v;
  };
  /* recomeçar: apaga pontes, pontos e erros do capítulo (todas as paradas e o tabuleiro final) */
  Jogo.prototype.zera = function () {
    if (this.cc.readOnly) return;
    this.est = { feitas: {}, pontos: 0, erros: 0, combo: 0, avisou: false };
    this.salva();
    this.vistas.forEach(function (v) {
      v.fase = 'andar'; v.cabo = null; v.caboFim = null; v.alvo = null; v.dica = false; v.ultima = null; v.sorteio = {}; v.pedeZera = false;
      v.msg = ''; v.tom = '';
      v.inicio(); v.sujo = true; v.pinta();
    });
    liga();
  };
  Jogo.prototype.mudou = function (quem) {
    this.salva();
    this.vistas.forEach(function (v) { if (v !== quem) v.pinta(); });
  };

  /* ═════════ teclado e laço de animação (um só para a página) ═════════ */
  var ativo = null, todas = [], rodando = false, antes = 0;
  var TECLAS = { ArrowUp: 'c', ArrowDown: 'b', ArrowLeft: 'e', ArrowRight: 'd', w: 'c', s: 'b', a: 'e', d: 'd', W: 'c', S: 'b', A: 'e', D: 'd' };
  function digitando(e) {
    var t = e.target && e.target.tagName;
    return t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT' || (e.target && e.target.isContentEditable);
  }
  window.addEventListener('keydown', function (e) {
    if (!ativo || !ativo.visivel || ativo.capa || digitando(e) || e.ctrlKey || e.metaKey || e.altKey) return;
    var k = TECLAS[e.key];
    if (k) { ativo.teclas[k] = true; e.preventDefault(); liga(); return; }
    var t = e.target && e.target.tagName;
    if ((e.key === ' ' || e.key === 'Enter') && t !== 'BUTTON' && t !== 'A') { ativo.acao(); e.preventDefault(); }
  });
  window.addEventListener('keyup', function (e) { var k = TECLAS[e.key]; if (k) todas.forEach(function (v) { v.teclas[k] = false; }); });
  window.addEventListener('blur', function () { todas.forEach(function (v) { v.teclas = {}; }); });
  document.addEventListener('pointerdown', function (e) {
    var achou = null;
    todas.forEach(function (v) { if (v.root.contains(e.target)) achou = v; });
    ativo = achou;
  }, true);
  function liga() { if (!rodando) { rodando = true; antes = 0; requestAnimationFrame(quadro); } }
  function quadro(t) {
    var dt = antes ? Math.min(0.05, (t - antes) / 1000) : 0.016;
    antes = t;
    var vivo = false;
    todas.forEach(function (v) { if (v.visivel && v.passo(dt)) vivo = true; });
    if (vivo) requestAnimationFrame(quadro); else rodando = false;
  }

  /* ═════════ um tabuleiro ═════════ */
  function Vista(jogo, root, opts) {
    var eu = this;
    this.jogo = jogo; this.root = root; this.opts = opts;
    this.ligs = jogo.cfg.ligacoes.filter(function (l) { return !opts.so || opts.so.indexOf(l.id) >= 0; });
    var usados = {};
    this.ligs.forEach(function (l) { usados[l.de] = usados[l.para] = true; });
    this.pontos = jogo.cfg.pontos.filter(function (p) { return !opts.so || usados[p.id]; });
    this.lugar = {};
    this.fase = 'andar'; this.cabo = null; this.perto = null; this.alvo = null; this.dica = false;
    this.msg = ''; this.tom = ''; this.sorteio = {}; this.teclas = {}; this.joy = null;
    this.pos = { x: 350, y: 233 }; this.rumo = 0; this.andando = false; this.visivel = false;
    this.capa = null; this.trocando = false; this.ultima = null; this.sujo = true; this.parado = 0;

    root.classList.add('lp');
    root.innerHTML = '';
    /* placar */
    var hud = el('div', 'lp-hud');
    this.chip = bt('lp-chip'); this.chip.title = 'Trocar de boneco';
    this.placar = el('div', 'lp-placar');
    hud.appendChild(this.chip); hud.appendChild(this.placar);
    /* missão + 3 passos */
    this.cartao = el('div', 'lp-cartao');
    this.etapa = el('div', 'lp-etapa');
    this.missaoTx = el('p', 'lp-missao');
    this.passos = el('ol', 'lp-passos');
    this.passoEls = ['Vá até um ponto e pegue o cabo', 'Leve o cabo até o ponto que conversa com ele', 'Escolha a peça que faz a ligação'].map(function (t, i) {
      var li = el('li'); li.appendChild(el('b', null, String(i + 1))); li.appendChild(el('span', null, t)); eu.passos.appendChild(li); return li;
    });
    this.cartao.appendChild(this.etapa); this.cartao.appendChild(this.missaoTx); this.cartao.appendChild(this.passos);
    /* palco */
    this.palco = el('div', 'lp-palco');
    this.chao = el('div', 'lp-chao');
    this.mundo = el('div', 'lp-mundo');
    this.camPontes = el('div', 'lp-camada');
    this.caboEl = el('div', 'lp-cabo');
    this.mundo.appendChild(this.camPontes); this.mundo.appendChild(this.caboEl);
    this.nos = {};
    this.pontos.forEach(function (p) {
      var no = el('div', 'lp-est');
      var toque = bt('lp-toque'); toque.setAttribute('aria-label', 'Ir até ' + p.nome);
      var pe = el('div', 'lp-pe');
      pe.appendChild(cubo('ped', 76, 16, 76, 0, 0, 0, '#2a3466'));
      var placa = bt('lp-placa'); placa.tabIndex = -1; placa.setAttribute('aria-hidden', 'true');
      placa.appendChild(el('span', 'lp-emoji', p.emoji)); placa.appendChild(el('span', 'lp-nome', p.nome));
      no.appendChild(toque); no.appendChild(pe); no.appendChild(placa);
      [toque, placa].forEach(function (b) { b.addEventListener('click', function () { eu.irPara(p.id); }); });
      eu.mundo.appendChild(no); eu.nos[p.id] = no;
    });
    this.boneco = el('div', 'lp-boneco');
    this.sombra = el('div', 'lp-sombra');
    var pe = el('div', 'lp-pe');
    this.gira = el('div', 'bn-gira');
    pe.appendChild(this.gira);
    this.boneco.appendChild(this.sombra); this.boneco.appendChild(pe);
    this.mundo.appendChild(this.boneco);
    this.chao.appendChild(this.mundo);
    this.palco.appendChild(this.chao);
    this.capaEl = el('div', 'lp-capa');
    this.palco.appendChild(this.capaEl);
    /* barra: joystick + onde estou + ações */
    this.barra = el('div', 'lp-barra');
    this.joyEl = el('div', 'lp-joy'); this.joyEl.setAttribute('aria-label', 'Joystick: arraste para andar');
    this.pino = el('div', 'lp-pino'); this.joyEl.appendChild(this.pino);
    var meio = el('div', 'lp-meio');
    this.balao = el('p', 'lp-balao'); this.balao.setAttribute('aria-live', 'polite');
    this.acoes = el('div', 'lp-acoes');
    meio.appendChild(this.balao); meio.appendChild(this.acoes);
    this.barra.appendChild(this.joyEl); this.barra.appendChild(meio);
    /* painel de baixo */
    this.painel = el('div', 'lp-painel'); this.painel.setAttribute('aria-live', 'polite');
    [hud, this.cartao, this.palco, this.barra, this.painel].forEach(function (n) { root.appendChild(n); });

    this.chip.addEventListener('click', function () { eu.trocando = true; eu.pinta(); });

    /* joystick */
    var segura = false;
    function le(e) {
      var r = eu.joyEl.getBoundingClientRect(), m = r.width / 2;
      var x = (e.clientX - r.left - m) / (m * 0.62), y = (e.clientY - r.top - m) / (m * 0.62), d = Math.sqrt(x * x + y * y);
      if (d > 1) { x /= d; y /= d; }
      eu.joy = { x: x, y: y };
      eu.pino.style.transform = 'translate(' + (x * m * 0.5) + 'px,' + (y * m * 0.5) + 'px)';
      liga();
    }
    function solta() { segura = false; eu.joy = null; eu.pino.style.transform = ''; }
    this.joyEl.addEventListener('pointerdown', function (e) { if (jogo.cc.readOnly) return; segura = true; try { eu.joyEl.setPointerCapture(e.pointerId); } catch (x) {} le(e); e.preventDefault(); });
    this.joyEl.addEventListener('pointermove', function (e) { if (segura) le(e); });
    this.joyEl.addEventListener('pointerup', solta);
    this.joyEl.addEventListener('pointercancel', solta);

    if (window.ResizeObserver) new ResizeObserver(function () { eu.mede(); }).observe(this.palco);
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (es) { eu.visivel = es[0].isIntersecting; if (eu.visivel) { eu.mede(); eu.sujo = true; liga(); } }, { threshold: 0.05 }).observe(this.palco);
    } else { this.visivel = true; }
    todas.push(this);
    this.forma(false);
    this.mede();
  }

  /* troca o formato do chão (deitado no desktop, em pé no celular) e reposiciona tudo */
  Vista.prototype.forma = function (retrato) {
    var eu = this, W = retrato ? 440 : 700, H = retrato ? 640 : 467;
    if (this.W) { this.pos = { x: this.pos.x / this.W * W, y: this.pos.y / this.H * H }; this.alvo = null; }
    this.W = W; this.H = H; this.retrato = retrato;
    /* numa parada (poucos pontos), espalha os pontos pelo chão em vez de deixá-los num canto */
    var xs = this.pontos.map(function (p) { return p.x; }), ys = this.pontos.map(function (p) { return p.y; });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    var abre = !!this.opts.so;
    this.pontos.forEach(function (p) {
      var px = abre ? (x1 > x0 ? 14 + (p.x - x0) / (x1 - x0) * 72 : 50) : p.x;
      var py = abre ? (y1 > y0 ? 24 + (p.y - y0) / (y1 - y0) * 58 : 50) : p.y;
      var L = eu.lugar[p.id] = { x: W * (6 + px * 0.88) / 100, y: H * (10 + py * 0.74) / 100 };
      eu.nos[p.id].style.transform = 'translate3d(' + L.x + 'px,' + L.y + 'px,0)';
    });
    this.mundo.style.width = W + 'px'; this.mundo.style.height = H + 'px';
    this.chao.style.aspectRatio = W + ' / ' + H;
    this.root.classList.toggle('retrato', retrato);
    this.pintaPontes(); this.sujo = true;
  };

  Vista.prototype.mede = function () {
    var pw = this.palco.offsetWidth;
    if (!pw) return;
    if ((pw < 480) !== this.retrato) this.forma(pw < 480);
    var w = this.chao.offsetWidth, k = w / this.W;
    this.palco.style.height = this.retrato ? Math.round(this.H * k * 0.66 + 130) + 'px' : '';
    this.mundo.style.transform = 'scale3d(' + k + ',' + k + ',' + k + ')';
    this.chao.style.setProperty('--kb', String(Math.max(k, 0.7) / k));
    this.sujo = true;
  };
  Vista.prototype.trocaBoneco = function () {
    this.gira.innerHTML = '';
    var esc = el('div', 'bn-esc');
    this.bn = fazBoneco(bonecoDe(perfil.id));
    esc.appendChild(this.bn); this.gira.appendChild(esc);
  };
  Vista.prototype.missao = function () {
    var f = this.jogo.est.feitas;
    for (var i = 0; i < this.ligs.length; i++) if (!f[this.ligs[i].id]) return this.ligs[i];
    return null;
  };
  Vista.prototype.inicio = function () {
    var est = this.jogo.est, onde = null;
    this.ligs.forEach(function (l) { if (est.feitas[l.id]) onde = l.para; });
    if (!onde && this.pontos[0]) onde = this.pontos[0].id;
    if (onde) { var L = this.lugar[onde]; this.pos = { x: L.x, y: Math.min(this.H - 14, L.y + FRENTE) }; }
    this.vePerto();
  };
  Vista.prototype.opcoes = function (chave, q) {
    if (!this.sorteio[chave]) this.sorteio[chave] = embaralha([q.certa].concat(q.erradas));
    return this.sorteio[chave];
  };
  Vista.prototype.erro = function () {
    var e = this.jogo.est;
    e.erros++; e.combo = 0; e.pontos = Math.max(0, e.pontos - 5);
  };
  Vista.prototype.treme = function (ids) {
    var eu = this;
    ids.forEach(function (id) { var n = eu.nos[id]; if (!n) return; n.classList.add('treme'); setTimeout(function () { n.classList.remove('treme'); }, 600); });
  };
  Vista.prototype.vePerto = function () {
    var eu = this, melhor = null, dm = PERTO;
    this.pontos.forEach(function (p) {
      var L = eu.lugar[p.id], d = Math.sqrt(Math.pow(eu.pos.x - L.x, 2) + Math.pow(eu.pos.y - L.y, 2));
      if (d < dm) { dm = d; melhor = p.id; }
    });
    if (melhor !== this.perto) { this.perto = melhor; return true; }
    return false;
  };

  /* andar até um ponto (toque): ao chegar, pega ou liga o cabo sozinho */
  Vista.prototype.irPara = function (id) {
    if (this.jogo.cc.readOnly || this.capa || this.fase !== 'andar' || !this.missao()) return;
    var L = this.lugar[id];
    this.alvo = { x: L.x, y: Math.min(this.H - 14, L.y + FRENTE), id: id, t: 0 };
    this.msg = '';
    if (CALMO) { this.pos = { x: this.alvo.x, y: this.alvo.y }; this.alvo = null; this.vePerto(); this.usa(id); this.sujo = true; }
    this.pinta(); liga();
  };
  /* botão de ação / espaço: usa o ponto onde o boneco está */
  Vista.prototype.acao = function () {
    if (this.jogo.cc.readOnly || this.capa || this.fase !== 'andar' || !this.missao()) return;
    if (!this.perto) { this.msg = 'Chegue perto de um ponto para usar o cabo.'; this.tom = ''; this.pinta(); return; }
    this.usa(this.perto);
  };
  Vista.prototype.usa = function (id) {
    var jogo = this.jogo, m = this.missao(), p = jogo.porId[id];
    if (!m || this.fase !== 'andar') return;
    if (this.cabo === null) {
      this.cabo = id; this.tom = '';
      this.msg = '🔌 Você pegou o cabo em ' + p.nome + '. Agora leve até o ponto que conversa com ele.';
    } else if (this.cabo === id) {
      return;
    } else if (par(this.cabo, id) === par(m.de, m.para)) {
      this.caboFim = id; this.fase = 'peca'; this.alvo = null; this.msg = ''; this.tom = '';
    } else {
      var a = this.cabo;
      this.erro(); this.treme([a, id]); this.cabo = null; this.tom = 'ruim';
      this.msg = '↩️ ' + jogo.porId[a].nome + ' e ' + p.nome + ' não resolvem esta situação, e o cabo voltou. Releia a missão: quem precisa conversar com quem? (−5 pontos)';
      jogo.mudou(this);
    }
    this.sujo = true; this.pinta(); liga();
  };
  Vista.prototype.soltar = function () {
    this.cabo = null; this.msg = 'Cabo solto. Pegue de novo em qualquer ponto.'; this.tom = ''; this.sujo = true; this.pinta(); liga();
  };
  Vista.prototype.pedeDica = function () {
    if (this.dica) return;
    var e = this.jogo.est;
    this.dica = true; e.pontos = Math.max(0, e.pontos - 5);
    this.msg = '💡 Os dois pontos certos estão piscando. (−5 pontos)'; this.tom = '';
    this.jogo.mudou(this); this.pinta();
  };
  Vista.prototype.responde = function (texto) {
    var eu = this, jogo = this.jogo, est = jogo.est, m = this.missao();
    if (this.fase !== 'peca' || !m) return;
    if (texto === m.com.certa) {
      var ganho = 20 + est.combo * 5;
      est.feitas[m.id] = true; est.pontos += ganho; est.combo++;
      this.fase = 'feito'; this.ultima = m; this.cabo = null; this.caboFim = null; this.dica = false; this.tom = 'bom';
      this.msg = '🔗 Ponte construída! +' + ganho + ' pontos' + (est.combo > 1 ? ' (sequência de ' + est.combo + ')' : '') + '. ' + m.porque;
      if (this.bn) { this.bn.classList.add('festa'); setTimeout(function () { if (eu.bn) eu.bn.classList.remove('festa'); }, 1700); }
      jogo.avisaFim();
    } else {
      this.erro(); this.tom = 'ruim';
      this.msg = 'Quase. Essa peça não faz esta ligação. Lembre o que você digitou (ou pediu) para os dois se falarem. (−5 pontos)';
    }
    this.sujo = true;
    jogo.mudou(this); this.pinta(); liga();
  };

  /* um quadro: anda, bate nos pedestais, estica o cabo. Devolve true se ainda há o que animar. */
  Vista.prototype.passo = function (dt) {
    var eu = this, dx = 0, dy = 0, t = this.teclas, livre = !this.capa && this.fase === 'andar' && !this.jogo.cc.readOnly;
    if (livre) {
      if (this.joy) { dx = this.joy.x; dy = this.joy.y; }
      else { dx = (t.d ? 1 : 0) - (t.e ? 1 : 0); dy = (t.b ? 1 : 0) - (t.c ? 1 : 0); }
      if (dx || dy) { this.alvo = null; }
      else if (this.alvo) {
        var ax = this.alvo.x - this.pos.x, ay = this.alvo.y - this.pos.y, ad = Math.sqrt(ax * ax + ay * ay);
        this.alvo.t += dt;
        if (ad < 6 || this.alvo.t > 5) {
          var id = this.alvo.id; this.pos = { x: this.alvo.x, y: this.alvo.y }; this.alvo = null; this.rumo = 0;
          this.vePerto(); this.sujo = true; this.usa(id);
        } else { dx = ax / ad; dy = ay / ad; }
      }
    } else { this.alvo = null; }
    var m = Math.sqrt(dx * dx + dy * dy), mexeu = false;
    if (m > 1) { dx /= m; dy /= m; m = 1; }
    if (m > 0.1) {
      var x = this.pos.x + dx * VEL * dt, y = this.pos.y + dy * VEL * dt;
      this.pontos.forEach(function (p) {
        var L = eu.lugar[p.id], ox = x - L.x, oy = y - L.y, d = Math.sqrt(ox * ox + oy * oy);
        if (d < RAIO) {
          if (d < 0.01) { ox = 0; oy = 1; d = 1; }
          x = L.x + ox / d * RAIO; y = L.y + oy / d * RAIO;
          if (eu.alvo) { var lado = (ox * dy - oy * dx) >= 0 ? 1 : -1; x += -oy / d * lado * VEL * dt * 0.9; y += ox / d * lado * VEL * dt * 0.9; }
        }
      });
      this.pos.x = Math.max(16, Math.min(this.W - 16, x)); this.pos.y = Math.max(34, Math.min(this.H - 10, y));
      this.rumo = Math.atan2(dx, dy) * 180 / Math.PI;
      mexeu = true;
      if (this.vePerto()) this.pinta();
    }
    if (mexeu !== this.andando) { this.andando = mexeu; if (this.bn) this.bn.classList.toggle('anda', mexeu); }
    if (mexeu || this.sujo) { this.sujo = false; this.desenha(); }
    return mexeu || !!this.joy || !!this.alvo;
  };
  Vista.prototype.desenha = function () {
    this.boneco.style.transform = 'translate3d(' + this.pos.x + 'px,' + this.pos.y + 'px,0)';
    this.gira.style.transform = 'rotateY(' + this.rumo + 'deg)';
    var c = this.caboEl;
    if (this.cabo === null) { c.style.display = 'none'; return; }
    var a = this.lugar[this.cabo], b = this.caboFim ? this.lugar[this.caboFim] : this.pos;
    var dx = b.x - a.x, dy = b.y - a.y;
    c.style.display = 'block';
    c.style.width = Math.sqrt(dx * dx + dy * dy) + 'px';
    c.style.transform = 'translate3d(' + a.x + 'px,' + a.y + 'px,22px) rotateZ(' + (Math.atan2(dy, dx) * 180 / Math.PI) + 'deg)';
  };
  Vista.prototype.pintaPontes = function () {
    var eu = this, est = this.jogo.est;
    this.camPontes.innerHTML = '';
    this.ligs.forEach(function (l) {
      if (!est.feitas[l.id]) return;
      var a = eu.lugar[l.de], b = eu.lugar[l.para];
      var dx = b.x - a.x, dy = b.y - a.y, dist = Math.sqrt(dx * dx + dy * dy), ang = Math.atan2(dy, dx) * 180 / Math.PI;
      var ponte = el('div', 'lp-ponte' + (eu.ultima === l && eu.fase === 'feito' ? ' nova' : ''));
      ponte.style.width = dist + 'px';
      ponte.style.transform = 'translate3d(' + a.x + 'px,' + a.y + 'px,3px) rotateZ(' + ang + 'deg)';
      eu.camPontes.appendChild(ponte);
      var tag = el('div', 'lp-tag');
      tag.style.transform = 'translate3d(' + (a.x + dx / 2) + 'px,' + (a.y + dy / 2) + 'px,0)';
      tag.appendChild(el('span', 'lp-rotulo', l.rotulo || l.com.certa));
      eu.camPontes.appendChild(tag);
    });
  };

  /* capa: escolher boneco → como jogar */
  Vista.prototype.pintaCapa = function () {
    var eu = this, cc = this.jogo.cc, c = this.capaEl;
    var qual = cc.readOnly ? null : ((!perfil.id || this.trocando) ? 'boneco' : (!perfil.viu ? 'como' : null));
    if (qual === this.capa && qual !== 'boneco') return;
    this.capa = qual;
    c.innerHTML = '';
    c.classList.toggle('aberta', !!qual);
    this.palco.classList.toggle('com-capa', !!qual);
    if (qual === 'boneco') {
      c.appendChild(el('h4', null, 'Escolha o seu boneco'));
      c.appendChild(el('p', null, 'Ele vale para o curso todo. Dá para trocar depois, tocando no seu nome.'));
      var grade = el('div', 'lp-bonecos');
      BONECOS.forEach(function (b) {
        var o = bt('lp-bo' + (perfil.id === b.id ? ' sel' : ''));
        o.setAttribute('aria-label', 'Boneco ' + b.id.slice(1));
        var cena = el('div', 'lp-vitrine'); cena.appendChild(fazBoneco(b)); o.appendChild(cena);
        o.addEventListener('click', function () { eu.trocando = false; perfil.id = b.id; salvaPerfil(cc); });
        grade.appendChild(o);
      });
      c.appendChild(grade);
    } else if (qual === 'como') {
      c.appendChild(el('h4', null, 'Como jogar'));
      var quadros = el('div', 'lp-como');
      [['🔌', 'Pegue o cabo', 'Leia a missão. Ande até um ponto e pegue o cabo.'],
       ['🚶', 'Leve até o outro ponto', 'Leve o cabo até o ponto que conversa com o primeiro.'],
       ['🧩', 'Escolha a peça', 'Diga com que peça os dois se ligam. A ponte nasce e você pontua.']].forEach(function (q, i) {
        var d = el('div', 'lp-quadro');
        d.appendChild(el('b', null, q[0])); d.appendChild(el('strong', null, (i + 1) + ' · ' + q[1])); d.appendChild(el('span', null, q[2]));
        quadros.appendChild(d);
      });
      c.appendChild(quadros);
      c.appendChild(el('p', null, 'Para andar: joystick, setas do teclado ou toque no ponto.'));
      var vai = bt('lp-seguir', '▶ Entendi, jogar');
      vai.addEventListener('click', function () { perfil.viu = true; ativo = eu; salvaPerfil(cc); });
      c.appendChild(vai);
    }
  };

  Vista.prototype.pinta = function () {
    var eu = this, jogo = this.jogo, est = jogo.est, cc = jogo.cc, m = this.missao();
    var nome = (cc.learner && cc.learner.firstName) || 'Você';
    var feitasAqui = this.ligs.filter(function (l) { return est.feitas[l.id]; }).length;
    if (this.fase === 'peca' && !m) this.fase = 'andar';
    if (!m && this.fase !== 'feito') { this.cabo = null; this.caboFim = null; }

    this.pintaCapa();
    /* chip + placar */
    this.chip.innerHTML = '';
    var mini = el('span', 'lp-mini'); mini.appendChild(fazBoneco(bonecoDe(perfil.id)));
    this.chip.appendChild(mini); this.chip.appendChild(el('span', null, nome));
    this.placar.innerHTML = '';
    [['⭐', est.pontos + ' pontos'], ['🔥', 'sequência ' + est.combo], ['🔗', feitasAqui + ' de ' + this.ligs.length + ' pontes']].forEach(function (x) {
      var d = el('span', 'lp-num'); d.appendChild(el('b', null, x[0])); d.appendChild(document.createTextNode(' ' + x[1])); eu.placar.appendChild(d);
    });
    if (!cc.readOnly && (est.pontos || est.erros || Object.keys(est.feitas).length)) {
      if (this.pedeZera) {
        var caixa = el('span', 'lp-zera-conf');
        caixa.appendChild(el('span', null, 'Apagar as pontes e os pontos deste capítulo?'));
        var sim = bt('lp-zera sim', 'Sim, recomeçar'), nao = bt('lp-zera', 'Não');
        sim.addEventListener('click', function () { jogo.zera(); });
        nao.addEventListener('click', function () { eu.pedeZera = false; eu.pinta(); });
        caixa.appendChild(sim); caixa.appendChild(nao); this.placar.appendChild(caixa);
      } else {
        var zera = bt('lp-zera', '↺ Recomeçar'); zera.title = 'Apagar as pontes deste capítulo e jogar de novo';
        zera.addEventListener('click', function () { eu.pedeZera = true; eu.pinta(); });
        this.placar.appendChild(zera);
      }
    }

    /* missão e passos */
    var recem = this.fase === 'feito' && this.ultima;
    var passoAtual = recem ? 4 : (!m ? 0 : (this.fase === 'peca' ? 3 : (this.cabo !== null ? 2 : 1)));
    this.cartao.classList.toggle('fim', !m && !recem);
    this.etapa.textContent = recem ? '✅ Missão ' + feitasAqui + ' de ' + this.ligs.length + ' concluída'
      : (m ? 'Missão ' + (feitasAqui + 1) + ' de ' + this.ligs.length : (this.opts.final ? 'Tabuleiro completo' : 'Parada concluída'));
    this.missaoTx.textContent = recem ? this.ultima.missao
      : (m ? m.missao : (this.opts.final ? 'Todas as peças do capítulo estão ligadas.' : 'As pontes desta parte estão prontas e ficam guardadas para o tabuleiro do fim do capítulo.'));
    this.passos.style.display = (m || recem) ? '' : 'none';
    this.passoEls.forEach(function (li, i) { li.className = (i + 1 === passoAtual ? 'agora' : (i + 1 < passoAtual ? 'ok' : '')); });

    /* estações */
    var ligadas = {};
    this.ligs.forEach(function (l) { if (est.feitas[l.id]) ligadas[l.de] = ligadas[l.para] = true; });
    this.pontos.forEach(function (p) {
      var n = eu.nos[p.id];
      n.classList.toggle('ligada', !!ligadas[p.id]);
      n.classList.toggle('perto', eu.perto === p.id);
      n.classList.toggle('cabo', eu.cabo === p.id || eu.caboFim === p.id);
      n.classList.toggle('dica', !!m && eu.dica && eu.fase === 'andar' && (p.id === m.de || p.id === m.para));
    });
    this.pintaPontes();
    this.sujo = true;

    /* barra: onde estou + ações */
    this.barra.style.display = (cc.readOnly || !m || this.fase !== 'andar') ? 'none' : '';
    var pp = this.perto ? jogo.porId[this.perto] : null;
    this.balao.innerHTML = '';
    if (pp) {
      this.balao.appendChild(el('strong', null, '📍 ' + pp.emoji + ' ' + pp.nome + ': '));
      this.balao.appendChild(document.createTextNode(pp.desc || (pp.oque && pp.oque.certa) || 'um ponto do tabuleiro.'));
    } else {
      this.balao.textContent = 'Ande com o joystick, com as setas do teclado ou tocando num ponto.';
    }
    this.acoes.innerHTML = '';
    if (pp && this.cabo === null) {
      var pega = bt('lp-acao', '🔌 Pegar o cabo aqui'); pega.addEventListener('click', function () { eu.acao(); }); this.acoes.appendChild(pega);
    } else if (pp && this.cabo !== this.perto) {
      var ligaB = bt('lp-acao', '🔗 Ligar o cabo aqui'); ligaB.addEventListener('click', function () { eu.acao(); }); this.acoes.appendChild(ligaB);
    }
    if (this.cabo !== null) { var so = bt('lp-acao leve', '✖ Soltar o cabo'); so.addEventListener('click', function () { eu.soltar(); }); this.acoes.appendChild(so); }
    if (!this.dica) { var di = bt('lp-acao leve', '💡 Dica (−5)'); di.addEventListener('click', function () { eu.pedeDica(); }); this.acoes.appendChild(di); }

    /* painel */
    var pn = this.painel; pn.innerHTML = '';
    if (cc.readOnly) { pn.appendChild(el('p', 'lp-msg', 'Modo leitura: o tabuleiro mostra as pontes já construídas.')); liga(); return; }
    if (this.fase === 'peca' && m) {
      pn.appendChild(el('p', 'lp-pergunta', '🧩 ' + jogo.porId[m.de].nome + ' e ' + jogo.porId[m.para].nome + ' são os pontos certos! ' + (m.com.pergunta || 'Com que peça essa ligação é feita?')));
      var ops = el('div', 'lp-ops');
      this.opcoes('com:' + m.id, m.com).forEach(function (t) {
        var b = bt('lp-op', t); b.addEventListener('click', function () { eu.responde(t); }); ops.appendChild(b);
      });
      pn.appendChild(ops);
      if (this.msg) pn.appendChild(el('p', 'lp-msg ' + this.tom, this.msg));
    } else if (this.fase === 'feito') {
      if (this.msg) pn.appendChild(el('p', 'lp-msg ' + this.tom, this.msg));
      var segue = bt('lp-seguir', m ? '▶ Próxima missão' : (this.opts.final ? '🏁 Ver o resultado' : '✅ Fechar esta parada'));
      segue.addEventListener('click', function () { eu.fase = 'andar'; eu.msg = ''; eu.ultima = null; ativo = eu; eu.vePerto(); eu.pinta(); });
      pn.appendChild(segue);
    } else if (!m) {
      this.fim(pn);
    } else if (this.msg) {
      pn.appendChild(el('p', 'lp-msg ' + this.tom, this.msg));
    }
    pn.style.display = pn.childNodes.length ? '' : 'none';
    liga();
  };

  Vista.prototype.fim = function (pn) {
    var jogo = this.jogo, est = jogo.est;
    if (!this.opts.final) {
      pn.appendChild(el('p', 'lp-msg bom', '✅ Pontos desta parte ligados. O tabuleiro completo está no fim do capítulo.'));
      return;
    }
    var estrelas = est.erros <= 2 ? 3 : (est.erros <= 6 ? 2 : 1);
    var topo = el('div', 'lp-fim');
    topo.appendChild(el('div', 'lp-estrelas', '⭐'.repeat(estrelas) + '☆'.repeat(3 - estrelas)));
    topo.appendChild(el('h4', null, 'Tabuleiro completo: ' + est.pontos + ' pontos'));
    topo.appendChild(el('p', null, est.erros === 0 ? 'Nenhum erro. Você enxerga a arquitetura.' : est.erros + ' tentativa(s) errada(s) no caminho. Dá para recomeçar e buscar as três estrelas.'));
    pn.appendChild(topo);
    pn.appendChild(el('p', 'lp-pergunta', '🧭 Sua leitura de engenharia deste capítulo:'));
    var lista = el('ol', 'lp-leitura');
    jogo.cfg.ligacoes.forEach(function (l) {
      var li = el('li');
      li.appendChild(el('strong', null, jogo.porId[l.de].nome + ' ⟷ ' + jogo.porId[l.para].nome));
      li.appendChild(el('span', 'lp-via', l.rotulo || l.com.certa));
      li.appendChild(el('span', null, l.porque));
      lista.appendChild(li);
    });
    pn.appendChild(lista);
  };

  window.LigaPontos = { cria: function (cc, cfg) { return new Jogo(cc, cfg); } };
})();
