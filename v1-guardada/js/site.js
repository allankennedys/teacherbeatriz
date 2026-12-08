/* Beatriz Gomes Idiomas: menu, topo e formulário de interesse (envio pelo WhatsApp). */
(function () {
  'use strict';

  var WHATSAPP = '5511967698918';

  /* ---------- ano no rodapé ---------- */
  var ano = document.querySelector('[data-ano]');
  if (ano) ano.textContent = String(new Date().getFullYear());

  /* ---------- topo ---------- */
  var topo = document.getElementById('topo');
  function marcaRolagem() { topo.classList.toggle('rolou', window.scrollY > 8); }
  marcaRolagem();
  window.addEventListener('scroll', marcaRolagem, { passive: true });

  /* ---------- menu do celular ---------- */
  var botaoMenu = document.querySelector('.menu-botao');
  var menu = document.getElementById('menu');
  function fechaMenu() {
    menu.classList.remove('aberto');
    botaoMenu.setAttribute('aria-expanded', 'false');
    botaoMenu.querySelector('.sr').textContent = 'Abrir menu';
  }
  botaoMenu.addEventListener('click', function () {
    var abrir = !menu.classList.contains('aberto');
    menu.classList.toggle('aberto', abrir);
    botaoMenu.setAttribute('aria-expanded', abrir ? 'true' : 'false');
    botaoMenu.querySelector('.sr').textContent = abrir ? 'Fechar menu' : 'Abrir menu';
  });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) fechaMenu(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('aberto')) { fechaMenu(); botaoMenu.focus(); }
  });

  /* ---------- formulário ---------- */
  var form = document.getElementById('interesse');
  if (!form) return;
  var enviado = document.getElementById('enviado');
  var etapas = Array.prototype.slice.call(form.querySelectorAll('.etapa'));
  var barra = form.querySelector('.progresso__barra');
  var info = form.querySelector('.etapa-info');
  var bVoltar = form.querySelector('[data-voltar]');
  var bAvancar = form.querySelector('[data-avancar]');
  var bEnviar = form.querySelector('[data-enviar]');
  var campoOutro = form.querySelector('.campo--outro');
  var whats = form.querySelector('#f-whats');
  var atual = 1;

  var TIPOS = {
    experimental: 'Agendar uma aula experimental',
    nivel: 'Fazer o teste de nível',
    espera: 'Entrar na lista de espera',
    duvida: 'Tirar uma dúvida'
  };
  var FORMATOS = {
    individual: 'Aulas individuais (R$ 549 por mês)',
    grupo: 'Aulas em grupo, no máximo 4 alunos (R$ 319 por mês)'
  };

  function valor(nome) {
    var el = form.querySelector('[name="' + nome + '"]:checked') || form.querySelector('[name="' + nome + '"]:not([type="radio"]):not([type="checkbox"])');
    return el ? String(el.value).trim() : '';
  }
  function marcados(nome) {
    return Array.prototype.map.call(form.querySelectorAll('[name="' + nome + '"]:checked'), function (el) { return el.value; });
  }
  function modoDuvida() { return valor('tipo') === 'duvida'; }
  function total() { return modoDuvida() ? 1 : etapas.length; }

  function visivel(el) { return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length); }

  function mostraErro(nome, msg) {
    var p = form.querySelector('[data-erro-de="' + nome + '"]');
    if (p) { p.textContent = msg; if (!p.id) p.id = 'erro-' + nome; }
    var campos = form.querySelectorAll('[name="' + nome + '"]');
    Array.prototype.forEach.call(campos, function (c) {
      if (msg) {
        c.setAttribute('aria-invalid', 'true');
        if (p) c.setAttribute('aria-describedby', p.id);
      } else {
        c.removeAttribute('aria-invalid');
        c.removeAttribute('aria-describedby');
      }
    });
  }

  function confereCampo(el) {
    var nome = el.name;
    if (el.type === 'radio') {
      return valor(nome) ? '' : 'Escolha uma opção.';
    }
    if (el.type === 'checkbox') {
      return marcados(nome).length ? '' : 'Marque pelo menos uma opção.';
    }
    var v = el.value.trim();
    if (!v) return 'Preencha este campo.';
    if (nome === 'whats') {
      var d = v.replace(/\D/g, '');
      if (d.length < 10 || d.length > 13) return 'Confira o número, com DDD.';
    }
    if (nome === 'idade') {
      var n = Number(v);
      if (!(n >= 12 && n <= 110)) return 'Confira a idade.';
    }
    if (nome === 'nome' && v.split(/\s+/).length < 2) return 'Escreva nome e sobrenome.';
    return '';
  }

  /* confere os campos visíveis de um bloco; devolve o primeiro com erro */
  function confereBloco(bloco) {
    var primeiro = null;
    var vistos = {};
    var campos = bloco.querySelectorAll('input, textarea');
    Array.prototype.forEach.call(campos, function (el) {
      var nome = el.name;
      if (!nome || vistos[nome]) return;
      var obrigatorio = el.required || bloco.querySelector('[name="' + nome + '"][required]') ||
        (el.type === 'checkbox' && el.closest('[data-grupo]'));
      var caixa = el.closest('.campo, .campo-grupo') || el;
      if (!obrigatorio || !visivel(caixa)) return;
      vistos[nome] = true;
      var msg = confereCampo(el);
      mostraErro(nome, msg);
      if (msg && !primeiro) primeiro = el;
    });
    if (bloco.contains(form.querySelector('[name="origem"]')) && valor('origem') === 'Outro' && !valor('origem_outro')) {
      mostraErro('origem', 'Conte como você conheceu a escola.');
      if (!primeiro) primeiro = form.querySelector('#f-origem-outro');
    }
    return primeiro;
  }

  function vaiPara(n, focar) {
    atual = n;
    etapas.forEach(function (et) { et.hidden = Number(et.getAttribute('data-etapa')) !== n; });
    var t = total();
    var ultima = n >= t;
    bVoltar.hidden = n === 1;
    bAvancar.hidden = ultima;
    bEnviar.hidden = !ultima;
    barra.style.width = (n / t * 100) + '%';
    info.textContent = 'Etapa ' + n + ' de ' + t;
    if (focar) {
      var titulo = etapas[n - 1].querySelector('.etapa__titulo');
      titulo.setAttribute('tabindex', '-1');
      titulo.focus({ preventScroll: true });
      var y = form.getBoundingClientRect().top + window.scrollY - 96;
      if (window.scrollY > y) window.scrollTo({ top: y, behavior: 'smooth' });
    }
  }

  function aplicaModo() {
    form.classList.toggle('modo-duvida', modoDuvida());
    if (modoDuvida() && atual > 1) vaiPara(1, false); else vaiPara(atual, false);
  }

  form.addEventListener('change', function (e) {
    var el = e.target;
    if (el.name === 'tipo') { mostraErro('tipo', ''); aplicaModo(); }
    if (el.name === 'origem') {
      campoOutro.hidden = el.value !== 'Outro';
      if (el.value === 'Outro') form.querySelector('#f-origem-outro').focus();
    }
    if (el.getAttribute('aria-invalid') === 'true' && !confereCampo(el)) mostraErro(el.name, '');
  });
  form.addEventListener('input', function (e) {
    var el = e.target;
    if (el.getAttribute('aria-invalid') === 'true' && !confereCampo(el)) mostraErro(el.name, '');
    if (el.name === 'origem_outro' && el.value.trim()) mostraErro('origem', '');
  });

  /* máscara simples do WhatsApp: (11) 91234-5678 */
  whats.addEventListener('input', function () {
    var d = whats.value.replace(/\D/g, '').slice(0, 11);
    var f = d;
    if (d.length > 2) f = '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length > 7) f = '(' + d.slice(0, 2) + ') ' + d.slice(2, d.length - 4) + '-' + d.slice(d.length - 4);
    whats.value = f;
  });

  function confereTipo() {
    if (valor('tipo')) return null;
    mostraErro('tipo', 'Escolha o que você quer fazer.');
    return form.querySelector('[name="tipo"]');
  }

  function confereEtapa() {
    var t = confereTipo();
    var b = confereBloco(etapas[atual - 1]);
    return t || b;
  }

  bAvancar.addEventListener('click', function () {
    var ruim = confereEtapa();
    if (ruim) { ruim.focus(); return; }
    vaiPara(atual + 1, true);
  });
  bVoltar.addEventListener('click', function () { vaiPara(atual - 1, true); });

  function mensagem() {
    var tipo = valor('tipo');
    var l = [];
    if (tipo === 'duvida') {
      l.push('Olá, Beatriz! Vim pelo site e tenho uma dúvida.', '');
      l.push('*Nome:* ' + valor('nome'));
      l.push('*WhatsApp:* ' + valor('whats'), '');
      l.push('*Dúvida:* ' + valor('duvida'));
      return l.join('\n');
    }
    var origem = valor('origem') === 'Outro' ? 'Outro: ' + valor('origem_outro') : valor('origem');
    l.push('Olá, Beatriz! Preenchi o formulário de interesse no site.', '');
    l.push('*Quero:* ' + TIPOS[tipo], '');
    l.push('*Nome:* ' + valor('nome'));
    l.push('*WhatsApp:* ' + valor('whats'));
    l.push('*Idade:* ' + valor('idade'));
    l.push('*Já estudou inglês:* ' + valor('antes'), '');
    l.push('*Horários possíveis:* ' + marcados('horarios').join(', '));
    l.push('*Dias possíveis:* ' + marcados('dias').join(', '));
    l.push('*Nível:* ' + valor('nivel'));
    l.push('*Formato:* ' + (FORMATOS[valor('formato')] || ''), '');
    l.push('*Objetivo:* ' + valor('objetivo'));
    if (valor('extra')) l.push('*Algo importante:* ' + valor('extra'));
    l.push('*Investimento:* ' + valor('investimento'));
    l.push('*Como conheceu:* ' + origem);
    return l.join('\n');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ruim = confereEtapa();
    if (ruim) { ruim.focus(); return; }
    if (atual < total()) { vaiPara(atual + 1, true); return; }
    var url = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(mensagem());
    document.getElementById('enviado-link').href = url;
    form.hidden = true;
    enviado.hidden = false;
    enviado.focus();
    var janela = window.open(url, '_blank');
    if (janela) { try { janela.opener = null; } catch (erro) { /* nada */ } }
    else { window.location.href = url; }
  });

  enviado.querySelector('[data-recomecar]').addEventListener('click', function () {
    form.reset();
    campoOutro.hidden = true;
    Array.prototype.forEach.call(form.querySelectorAll('[aria-invalid]'), function (c) { mostraErro(c.name, ''); });
    enviado.hidden = true;
    form.hidden = false;
    form.classList.remove('modo-duvida');
    vaiPara(1, false);
    form.querySelector('[name="tipo"]').focus();
  });

  /* botões do site que já escolhem uma opção do formulário */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href="#formulario"]');
    if (!a) return;
    var tipo = a.getAttribute('data-tipo');
    var formato = a.getAttribute('data-formato');
    if (tipo) {
      var r = form.querySelector('[name="tipo"][value="' + tipo + '"]');
      if (r) { r.checked = true; mostraErro('tipo', ''); aplicaModo(); }
    }
    if (formato) {
      var f = form.querySelector('[name="formato"][value="' + formato + '"]');
      if (f) { f.checked = true; mostraErro('formato', ''); }
    }
  });

  vaiPara(1, false);
})();
