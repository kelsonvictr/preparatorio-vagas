/* 🔗 Liga Pontos fora do ClassContent: um `cc` mínimo que guarda tudo no localStorage do navegador.
 *
 *   var cc = LigaPontosLocal.cc('cap15');            // 'cap15' separa o progresso de cada capítulo
 *   var jogo = LigaPontos.cria(cc, DADOS);
 *
 * Chaves: `liga:<capitulo>:<widget>` (pontes, pontos e erros) e `liga:material:<widget>` (boneco, vale
 * para o site todo). Não há envio de nota: `report` existe só para o motor não quebrar.
 */
(function () {
  'use strict';
  function le(chave) {
    try { var v = localStorage.getItem(chave); return v ? JSON.parse(v) : null; } catch (e) { return null; }
  }
  function grava(chave, valor) {
    try { localStorage.setItem(chave, JSON.stringify(valor)); } catch (e) { /* navegação privada: joga sem salvar */ }
  }
  function nome() {
    try { var a = JSON.parse(localStorage.getItem('caderno:aluno') || 'null'); var n = a && (a.nome || a.name); return n ? String(n).trim().split(/\s+/)[0] : ''; } catch (e) { return ''; }
  }
  window.LigaPontosLocal = {
    cc: function (capitulo) {
      function chave(widget, opts) { return 'liga:' + ((opts && opts.scope === 'material') ? 'material' : capitulo) + ':' + widget; }
      return {
        readOnly: false,
        learner: { firstName: nome() },
        load: function (widget, opts) { return Promise.resolve(le(chave(widget, opts))); },
        save: function (widget, valor, opts) { grava(chave(widget, opts), valor); return Promise.resolve(); },
        report: function () {}
      };
    }
  };
})();
