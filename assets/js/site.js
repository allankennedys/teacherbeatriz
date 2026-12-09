/* Beatriz Gomes Idiomas: topo, menu, depoimentos e formulário de interesse (envio por e-mail). */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ano no rodapé */
  var ano = $('[data-ano]');
  if (ano) ano.textContent = new Date().getFullYear();

  /* topo: sombra ao rolar (só muda a classe quando o estado muda) */
  var topo = $('#topo'), rolou = null;
  function marcaRolagem() {
    var r = window.scrollY > 8;
    if (r !== rolou) { rolou = r; topo.classList.toggle('rolou', r); }
  }
  marcaRolagem();
  window.addEventListener('scroll', marcaRolagem, { passive: true });

  /* depoimentos: setas */
  var trilho = $('.feedback__trilho');
  if (trilho) $$('[data-depo]').forEach(function (b) {
    b.addEventListener('click', function () {
      var card = $('.depo', trilho);
      trilho.scrollBy({ left: (card ? card.offsetWidth + 20 : trilho.clientWidth) * b.getAttribute('data-depo'), behavior: 'smooth' });
    });
  });

  /* vantagens: aparecem ao rolar, só no celular */
  if ('IntersectionObserver' in window && matchMedia('(max-width:760px)').matches && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    var revela = new IntersectionObserver(function (itens) {
      itens.forEach(function (it) {
        if (!it.isIntersecting) return;
        var el = it.target;
        el.classList.add('visivel');
        revela.unobserve(el);
        el.addEventListener('transitionend', function () { el.classList.remove('revela', 'visivel'); }, { once: true });
      });
    }, { threshold: .2, rootMargin: '0px 0px -40px 0px' });
    $$('.vant').forEach(function (el) { el.classList.add('revela'); revela.observe(el); });
  }

  /* menu do celular */
  var botaoMenu = $('.menu-botao'), menu = $('#menu');
  function abreMenu(abrir) {
    menu.classList.toggle('aberto', abrir);
    botaoMenu.setAttribute('aria-expanded', abrir);
    $('.sr', botaoMenu).textContent = abrir ? 'Fechar menu' : 'Abrir menu';
  }
  botaoMenu.addEventListener('click', function () { abreMenu(!menu.classList.contains('aberto')); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) abreMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('aberto')) { abreMenu(false); botaoMenu.focus(); }
  });

  /* ---------- formulário: uma pergunta por vez ---------- */
  var form = $('#interesse');
  if (!form) return;
  var pagina = $('#formulario'), enviado = $('#enviado');
  var etapas = $$('.etapa', form);
  var barra = $('.progresso__barra', form), info = $('.etapa-info', form);
  var bVoltar = $('[data-anterior]', form), bAvancar = $('[data-avancar]', form), bEnviar = $('[data-enviar]', form);
  var campoOutro = $('.campo--outro', form), whats = $('#f-whats', form);
  var atual = 1, total = etapas.length;
  var FORMATOS = {
    individual: 'Aulas individuais (R$ 549 por mês)',
    grupo: 'Aulas em grupo, no máximo 4 alunos (R$ 319 por mês)'
  };

  function valor(nome) {
    var el = $('[name="' + nome + '"]:checked', form) || $('[name="' + nome + '"]:not([type=radio]):not([type=checkbox])', form);
    return el ? el.value.trim() : '';
  }
  function marcados(nome) {
    return $$('[name="' + nome + '"]:checked', form).map(function (el) { return el.value; });
  }

  function mostraErro(nome, msg) {
    var p = $('[data-erro-de="' + nome + '"]', form);
    if (p) { p.textContent = msg; p.id = 'erro-' + nome; }
    $$('[name="' + nome + '"]', form).forEach(function (c) {
      if (msg) { c.setAttribute('aria-invalid', 'true'); if (p) c.setAttribute('aria-describedby', p.id); }
      else { c.removeAttribute('aria-invalid'); c.removeAttribute('aria-describedby'); }
    });
  }

  function confereCampo(el) {
    if (el.type === 'radio') return valor(el.name) ? '' : 'Escolha uma opção.';
    if (el.type === 'checkbox') return marcados(el.name).length ? '' : 'Marque pelo menos uma opção.';
    var v = el.value.trim();
    if (!v) return 'Preencha este campo.';
    if (el.name === 'whats' && !/^\d{10,13}$/.test(v.replace(/\D/g, ''))) return 'Confira o número, com DDD.';
    if (el.name === 'idade' && !(v >= 12 && v <= 110)) return 'Confira a idade.';
    if (el.name === 'nome' && v.split(/\s+/).length < 2) return 'Escreva nome e sobrenome.';
    return '';
  }

  /* confere a pergunta atual; devolve o primeiro campo com erro */
  function confereEtapa() {
    var bloco = etapas[atual - 1], primeiro = null, vistos = {};
    $$('input, textarea', bloco).forEach(function (el) {
      var nome = el.name;
      if (!nome || vistos[nome]) return;
      if (!(el.required || $('[name="' + nome + '"][required]', bloco) || el.closest('[data-grupo]'))) return;
      vistos[nome] = true;
      var msg = confereCampo(el);
      mostraErro(nome, msg);
      if (msg && !primeiro) primeiro = el;
    });
    if (valor('origem') === 'Outro' && bloco.contains(campoOutro) && !valor('origem_outro')) {
      mostraErro('origem', 'Conte como você conheceu a escola.');
      primeiro = primeiro || $('#f-origem-outro', form);
    }
    return primeiro;
  }

  function vaiPara(n, focar) {
    atual = n;
    etapas.forEach(function (et, i) { et.hidden = i !== n - 1; });
    bVoltar.hidden = n === 1;
    bAvancar.hidden = n >= total;
    bEnviar.hidden = n < total;
    barra.style.width = (n / total * 100) + '%';
    info.textContent = 'Pergunta ' + n + ' de ' + total;
    if (focar) {
      var alvo = $('input:checked, input, textarea', etapas[n - 1]);
      if (alvo) alvo.focus({ preventScroll: true });
    }
  }
  function avanca() {
    var ruim = confereEtapa();
    if (ruim) ruim.focus(); else vaiPara(atual + 1, true);
  }

  var auto;
  form.addEventListener('change', function (e) {
    var el = e.target;
    if (el.name === 'origem') {
      campoOutro.hidden = el.value !== 'Outro';
      if (!campoOutro.hidden) $('#f-origem-outro', form).focus();
    }
    if (el.getAttribute('aria-invalid') && !confereCampo(el)) mostraErro(el.name, '');
    /* escolha única avança sozinha */
    if (el.type === 'radio' && el.value !== 'Outro' && atual < total) {
      clearTimeout(auto);
      auto = setTimeout(avanca, 350);
    }
  });
  form.addEventListener('input', function (e) {
    var el = e.target;
    if (el === whats) {
      var d = whats.value.replace(/\D/g, '').slice(0, 11);
      whats.value = d.length > 7 ? '(' + d.slice(0, 2) + ') ' + d.slice(2, -4) + '-' + d.slice(-4)
        : d.length > 2 ? '(' + d.slice(0, 2) + ') ' + d.slice(2) : d;
    }
    if (el.getAttribute('aria-invalid') && !confereCampo(el)) mostraErro(el.name, '');
    if (el.name === 'origem_outro' && el.value.trim()) mostraErro('origem', '');
  });
  bAvancar.addEventListener('click', avanca);
  bVoltar.addEventListener('click', function () { vaiPara(atual - 1, true); });

  /* envio automático por e-mail (FormSubmit) */
  var EMAIL = 'beatrizelisgomes@gmail.com', enviando = false, erroEnvio;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (enviando) return;
    if (atual < total) { avanca(); return; }
    var ruim = confereEtapa();
    if (ruim) { ruim.focus(); return; }
    if (!erroEnvio) {
      erroEnvio = document.createElement('p');
      erroEnvio.className = 'erro';
      erroEnvio.setAttribute('role', 'alert');
      $('.ficha__acoes', form).after(erroEnvio);
    }
    erroEnvio.textContent = '';
    enviando = bEnviar.disabled = true;
    bEnviar.textContent = 'Enviando...';
    fetch('https://formsubmit.co/ajax/' + EMAIL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        _subject: 'Novo formulário de interesse: ' + valor('nome'),
        _template: 'table',
        _captcha: 'false',
        'Nome': valor('nome'),
        'WhatsApp': valor('whats'),
        'Idade': valor('idade'),
        'Já estudou inglês': valor('antes'),
        'Horários possíveis': marcados('horarios').join(', '),
        'Dias possíveis': marcados('dias').join(', '),
        'Nível': valor('nivel'),
        'Formato': FORMATOS[valor('formato')] || '',
        'Objetivo': valor('objetivo'),
        'Algo importante': valor('extra') || '-',
        'Investimento': valor('investimento'),
        'Como conheceu': valor('origem') === 'Outro' ? 'Outro: ' + valor('origem_outro') : valor('origem')
      })
    }).then(function (r) {
      return r.json().then(function (j) { if (!r.ok || String(j.success) !== 'true') throw new Error(); });
    }).then(function () {
      form.hidden = true;
      enviado.hidden = false;
      enviado.focus();
    }, function () {
      erroEnvio.textContent = 'Não foi possível enviar agora. Confira sua internet e tente de novo.';
    }).then(function () {
      enviando = bEnviar.disabled = false;
      bEnviar.textContent = 'Enviar';
    });
  });

  $('[data-recomecar]', enviado).addEventListener('click', function () {
    form.reset();
    campoOutro.hidden = true;
    $$('[aria-invalid]', form).forEach(function (c) { mostraErro(c.name, ''); });
    enviado.hidden = true;
    form.hidden = false;
    vaiPara(1, true);
  });

  /* ---------- formulário como página própria, sem recarregar ---------- */
  var voltaPara = 0;
  function mostraForm(sim) {
    if (sim === !pagina.hidden) return;
    if (sim) voltaPara = window.scrollY;
    pagina.hidden = !sim;
    document.body.classList.toggle('ver-form', sim);
    window.scrollTo({ top: sim ? 0 : voltaPara, behavior: 'instant' });
    if (sim) { var t = $('#titulo-form'); t.tabIndex = -1; t.focus({ preventScroll: true }); }
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href="#formulario"]');
    if (!a) return;
    e.preventDefault();
    /* botões dos planos já marcam o formato */
    var f = a.getAttribute('data-formato') && $('[name="formato"][value="' + a.getAttribute('data-formato') + '"]', form);
    if (f) { f.checked = true; mostraErro('formato', ''); }
    abreMenu(false);
    if (location.hash !== '#formulario') history.pushState({ form: true }, '', '#formulario');
    mostraForm(true);
  });
  $('[data-voltar]', pagina).addEventListener('click', function () {
    if (history.state && history.state.form) history.back();
    else { history.replaceState(null, '', location.pathname + location.search); mostraForm(false); }
  });
  window.addEventListener('popstate', function () { mostraForm(location.hash === '#formulario'); });

  vaiPara(1, false);
  if (location.hash === '#formulario') mostraForm(true);
})();
