(function () {
  'use strict';

  var Q = window.QRCore;
  var tipoActual = 'url';
  var ultimo = null; // { texto, matriz, opciones }

  var $ = function (sel) { return document.querySelector(sel); };
  var lienzo = $('#lienzo');
  var vacio = $('#vacio');
  var aviso = $('#aviso');
  var contenido = $('#contenido');
  var diseno = $('#form-diseno');

  // ---------- Pestañas ----------

  var pestanas = Array.prototype.slice.call(document.querySelectorAll('.pestana'));

  function elegirTipo(tipo, enfocar) {
    tipoActual = tipo;
    pestanas.forEach(function (p) {
      var activa = p.dataset.tipo === tipo;
      p.setAttribute('aria-selected', activa ? 'true' : 'false');
      p.tabIndex = activa ? 0 : -1;
      if (activa && enfocar) p.focus();
    });
    document.querySelectorAll('.formulario[data-tipo]').forEach(function (f) {
      f.hidden = f.dataset.tipo !== tipo;
    });
    actualizar();
  }

  pestanas.forEach(function (p, i) {
    p.addEventListener('click', function () { elegirTipo(p.dataset.tipo); });
    p.addEventListener('keydown', function (e) {
      var j = null;
      if (e.key === 'ArrowRight') j = (i + 1) % pestanas.length;
      if (e.key === 'ArrowLeft') j = (i - 1 + pestanas.length) % pestanas.length;
      if (e.key === 'Home') j = 0;
      if (e.key === 'End') j = pestanas.length - 1;
      if (j !== null) { e.preventDefault(); elegirTipo(pestanas[j].dataset.tipo, true); }
    });
  });

  // ---------- Lectura de formularios ----------

  function leerFormulario(form) {
    var datos = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name) return;
      datos[el.name] = el.type === 'checkbox' ? el.checked : el.value;
    });
    return datos;
  }

  function normalizarHex(v, porDefecto) {
    v = String(v || '').trim();
    if (/^#?[0-9a-f]{3}$/i.test(v)) {
      v = v.replace('#', '');
      v = '#' + v[0] + v[0] + v[1] + v[1] + v[2] + v[2];
    }
    if (/^[0-9a-f]{6}$/i.test(v)) v = '#' + v;
    return /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : porDefecto;
  }

  function leerOpciones() {
    var d = leerFormulario(diseno);
    return {
      frente: normalizarHex(d.frente, '#000000'),
      fondo: normalizarHex(d.fondo, '#ffffff'),
      transparente: d.transparente,
      tam: parseInt(d.tam, 10) || 1024,
      margen: parseInt(d.margen, 10),
      nivel: d.nivel || 'M'
    };
  }

  // ---------- Avisos ----------

  function mostrarAviso(texto, tipo) {
    if (!texto) { aviso.hidden = true; aviso.textContent = ''; return; }
    aviso.hidden = false;
    aviso.textContent = texto;
    aviso.className = 'aviso ' + (tipo || '');
  }

  function revisarColores(op) {
    if (op.transparente) {
      return Q.luminancia(op.frente) > 0.5 ?
        'Con fondo transparente conviene un color de código oscuro.' : '';
    }
    var c = Q.contraste(op.frente, op.fondo);
    if (c < 3) return 'Hay poco contraste entre los colores: puede que algunos celulares no lo lean.';
    if (Q.luminancia(op.frente) > Q.luminancia(op.fondo)) {
      return 'El código es más claro que el fondo. Algunos lectores no leen códigos invertidos.';
    }
    return '';
  }

  // ---------- Generación ----------

  function actualizar() {
    var form = document.querySelector('.formulario[data-tipo="' + tipoActual + '"]');
    var datos = leerFormulario(form);
    var texto = Q.payloads[tipoActual](datos);
    var op = leerOpciones();

    $('#valor-tam').textContent = op.tam;
    $('#valor-margen').textContent = op.margen;
    $('#contador-texto').textContent = (datos.texto || '').length;
    $('#campo-clave').hidden = tipoActual === 'wifi' && datos.cifrado === 'nopass';
    contenido.textContent = texto;

    if (!texto) {
      ultimo = null;
      lienzo.hidden = true;
      vacio.hidden = false;
      habilitarDescargas(false);
      mostrarAviso('');
      return;
    }

    var matriz;
    try {
      matriz = Q.crearMatriz(texto, op.nivel);
    } catch (e) {
      ultimo = null;
      lienzo.hidden = true;
      vacio.hidden = false;
      habilitarDescargas(false);
      mostrarAviso('Hay demasiado contenido para un código QR. Acortá el texto o bajá la corrección de errores.', 'error');
      return;
    }

    lienzo.width = op.tam;
    lienzo.height = op.tam;
    Q.dibujarCanvas(lienzo.getContext('2d'), matriz, op);
    lienzo.hidden = false;
    vacio.hidden = true;
    lienzo.classList.toggle('transparente', !!op.transparente);
    ultimo = { texto: texto, matriz: matriz, opciones: op };
    habilitarDescargas(true);

    var problema = revisarColores(op);
    if (!problema && op.margen < 2) problema = 'Con poco margen, algunos lectores tienen problemas. Se recomiendan 4 módulos.';
    mostrarAviso(problema, problema ? 'atencion' : '');
  }

  var espera = null;
  function actualizarPronto() {
    clearTimeout(espera);
    espera = setTimeout(actualizar, 80);
  }

  function habilitarDescargas(si) {
    $('#bajar-png').disabled = !si;
    $('#bajar-svg').disabled = !si;
  }

  // ---------- Descargas ----------

  function nombreArchivo(ext) {
    return 'codigo-qr-' + tipoActual + '.' + ext;
  }

  function descargar(blob, nombre) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = nombre;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  $('#bajar-png').addEventListener('click', function () {
    if (!ultimo) return;
    lienzo.toBlob(function (blob) {
      if (blob) descargar(blob, nombreArchivo('png'));
    }, 'image/png');
  });

  $('#bajar-svg').addEventListener('click', function () {
    if (!ultimo) return;
    var svg = Q.crearSvg(ultimo.matriz, ultimo.opciones);
    descargar(new Blob([svg], { type: 'image/svg+xml' }), nombreArchivo('svg'));
  });

  // ---------- Colores: selector y texto sincronizados ----------

  [['frente', '#000000'], ['fondo', '#ffffff']].forEach(function (par) {
    var selector = diseno.elements[par[0]];
    var texto = diseno.elements[par[0] + 'Texto'];
    selector.addEventListener('input', function () { texto.value = selector.value; });
    texto.addEventListener('input', function () {
      var hex = normalizarHex(texto.value, null);
      if (hex) selector.value = hex;
    });
    texto.addEventListener('blur', function () { texto.value = selector.value; });
  });

  // ---------- Contraseña visible ----------

  $('#ver-clave').addEventListener('click', function () {
    var campo = document.querySelector('#form-wifi [name="clave"]');
    var ver = campo.type === 'password';
    campo.type = ver ? 'text' : 'password';
    this.textContent = ver ? 'Ocultar' : 'Mostrar';
    this.setAttribute('aria-pressed', ver ? 'true' : 'false');
  });

  // ---------- Eventos ----------

  document.querySelectorAll('form').forEach(function (f) {
    f.addEventListener('input', actualizarPronto);
    f.addEventListener('change', actualizarPronto);
    f.addEventListener('submit', function (e) { e.preventDefault(); });
  });

  elegirTipo('url');
})();
