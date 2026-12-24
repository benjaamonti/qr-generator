/*
 * Lógica del generador: arma el contenido de cada tipo de QR y lo dibuja
 * en PNG (canvas) o SVG. No toca el DOM de la página, así se puede probar
 * también desde Node.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('../vendor/qrcode.js'));
  } else {
    root.QRCore = factory(root.qrcode);
  }
})(typeof self !== 'undefined' ? self : this, function (qrcode) {
  'use strict';

  // Todo el texto se codifica en UTF-8 (acentos, ñ, emojis).
  qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];

  // ---------- Contenido de cada tipo ----------

  function urlPayload(datos) {
    var url = (datos.url || '').trim();
    if (!url) return '';
    // Si no tiene esquema (https:, mailto:, tel:, etc.) le agregamos https://
    if (!/^[a-z][a-z0-9+.\-]*:/i.test(url)) url = 'https://' + url;
    return url;
  }

  function textoPayload(datos) {
    return datos.texto || '';
  }

  // En el formato WIFI: hay que escapar \ ; , : y "
  function escaparWifi(s) {
    return String(s).replace(/([\\;,:"])/g, '\\$1');
  }

  function wifiPayload(datos) {
    var ssid = datos.ssid || '';
    if (!ssid) return '';
    var cifrado = datos.cifrado || 'WPA';
    var partes = ['WIFI:T:' + cifrado, 'S:' + escaparWifi(ssid)];
    if (cifrado !== 'nopass' && datos.clave) partes.push('P:' + escaparWifi(datos.clave));
    if (datos.oculta) partes.push('H:true');
    return partes.join(';') + ';;';
  }

  // En vCard hay que escapar \ , ; y los saltos de línea
  function escaparVcard(s) {
    return String(s || '')
      .replace(/\\/g, '\\\\')
      .replace(/\n/g, '\\n')
      .replace(/([,;])/g, '\\$1');
  }

  function vcardPayload(d) {
    var nombre = (d.nombre || '').trim();
    var apellido = (d.apellido || '').trim();
    if (!nombre && !apellido && !d.empresa) return '';
    var completo = [nombre, apellido].filter(Boolean).join(' ') || d.empresa;
    var lineas = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      'N:' + escaparVcard(apellido) + ';' + escaparVcard(nombre) + ';;;',
      'FN:' + escaparVcard(completo)
    ];
    if (d.empresa) lineas.push('ORG:' + escaparVcard(d.empresa));
    if (d.cargo) lineas.push('TITLE:' + escaparVcard(d.cargo));
    if (d.celular) lineas.push('TEL;TYPE=CELL:' + escaparVcard(d.celular));
    if (d.telefono) lineas.push('TEL;TYPE=WORK,VOICE:' + escaparVcard(d.telefono));
    if (d.email) lineas.push('EMAIL;TYPE=INTERNET:' + escaparVcard(d.email));
    if (d.web) lineas.push('URL:' + escaparVcard(urlPayload({ url: d.web })));
    if (d.direccion || d.ciudad || d.pais) {
      lineas.push('ADR;TYPE=WORK:;;' + escaparVcard(d.direccion) + ';' +
        escaparVcard(d.ciudad) + ';;;' + escaparVcard(d.pais));
    }
    if (d.nota) lineas.push('NOTE:' + escaparVcard(d.nota));
    lineas.push('END:VCARD');
    return lineas.join('\r\n');
  }

  var payloads = {
    url: urlPayload,
    texto: textoPayload,
    wifi: wifiPayload,
    vcard: vcardPayload
  };

  // ---------- Matriz del QR ----------

  // Devuelve { n, oscuro(fila, col) } o lanza un error si no entra.
  function crearMatriz(texto, nivel) {
    var qr = qrcode(0, nivel || 'M');
    qr.addData(texto, 'Byte');
    qr.make();
    var n = qr.getModuleCount();
    return {
      n: n,
      oscuro: function (f, c) { return qr.isDark(f, c); }
    };
  }

  // ---------- Dibujo ----------

  // Dibuja en un canvas 2D. tam = lado en píxeles. margen en módulos.
  function dibujarCanvas(ctx, matriz, opciones) {
    var tam = opciones.tam;
    var margen = opciones.margen;
    var total = matriz.n + margen * 2;
    var celda = tam / total;
    ctx.clearRect(0, 0, tam, tam);
    if (!opciones.transparente) {
      ctx.fillStyle = opciones.fondo;
      ctx.fillRect(0, 0, tam, tam);
    }
    ctx.fillStyle = opciones.frente;
    for (var f = 0; f < matriz.n; f++) {
      var y0 = Math.round((f + margen) * celda);
      var y1 = Math.round((f + margen + 1) * celda);
      for (var c = 0; c < matriz.n; c++) {
        if (!matriz.oscuro(f, c)) continue;
        var x0 = Math.round((c + margen) * celda);
        var x1 = Math.round((c + margen + 1) * celda);
        ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      }
    }
  }

  // Devuelve el texto de un archivo SVG.
  function crearSvg(matriz, opciones) {
    var margen = opciones.margen;
    var total = matriz.n + margen * 2;
    var camino = [];
    for (var f = 0; f < matriz.n; f++) {
      var c = 0;
      while (c < matriz.n) {
        if (!matriz.oscuro(f, c)) { c++; continue; }
        var inicio = c;
        while (c < matriz.n && matriz.oscuro(f, c)) c++;
        camino.push('M' + (inicio + margen) + ' ' + (f + margen) + 'h' + (c - inicio) + 'v1h-' + (c - inicio) + 'z');
      }
    }
    var fondo = opciones.transparente ? '' :
      '<rect width="' + total + '" height="' + total + '" fill="' + opciones.fondo + '"/>';
    return '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<svg xmlns="http://www.w3.org/2000/svg" width="' + opciones.tam + '" height="' + opciones.tam +
      '" viewBox="0 0 ' + total + ' ' + total + '" shape-rendering="crispEdges">' +
      fondo +
      '<path fill="' + opciones.frente + '" d="' + camino.join('') + '"/>' +
      '</svg>\n';
  }

  // ---------- Contraste ----------

  function luminancia(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex);
    if (!m) return 0;
    var v = parseInt(m[1], 16);
    var canales = [(v >> 16) & 255, (v >> 8) & 255, v & 255].map(function (x) {
      x /= 255;
      return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * canales[0] + 0.7152 * canales[1] + 0.0722 * canales[2];
  }

  function contraste(a, b) {
    var la = luminancia(a), lb = luminancia(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }

  return {
    payloads: payloads,
    crearMatriz: crearMatriz,
    dibujarCanvas: dibujarCanvas,
    crearSvg: crearSvg,
    contraste: contraste,
    luminancia: luminancia
  };
});
