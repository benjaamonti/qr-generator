# Generador de códigos QR

Sitio estático para crear códigos QR desde el navegador, publicado en
[qr.bereit.com.ar](https://qr.bereit.com.ar).

## Qué hace

- Tipos de código: link, texto, red WiFi y contacto (vCard).
- Color del código y del fondo, fondo transparente, tamaño, margen y nivel de
  corrección de errores.
- Vista previa en vivo.
- Descarga en PNG y en SVG.
- Todo se genera en el navegador: no hay servidor y no se envía ningún dato.

## Estructura

```
index.html          Página
css/estilos.css     Estilos
js/qr-core.js       Arma el contenido de cada tipo y dibuja el QR (PNG y SVG)
js/app.js           Interfaz
vendor/qrcode.js    qrcode-generator 2.0.4 de Kazuhiko Arase (licencia MIT)
favicon.svg         Ícono
CNAME               Dominio propio para GitHub Pages
```

## Probarlo en tu computadora

Abrí `index.html` en el navegador, o levantá un servidor local:

```
python3 -m http.server 8000
```

y entrá a http://localhost:8000.

## Publicación

El sitio se publica en GitHub Pages con GitHub Actions: el workflow
`.github/workflows/pages.yml` lo publica en cada push a `main`. El dominio
`qr.bereit.com.ar` se configura en Settings > Pages, en Custom domain.
