# Generador de códigos QR

[![Publicar en GitHub Pages](https://github.com/benjaamonti/qr-generator/actions/workflows/pages.yml/badge.svg)](https://github.com/benjaamonti/qr-generator/actions/workflows/pages.yml)
![HTML, CSS y JavaScript](https://img.shields.io/badge/HTML%20%C2%B7%20CSS%20%C2%B7%20JS-sin%20dependencias-111111)
![Sin servidor](https://img.shields.io/badge/datos-quedan%20en%20tu%20navegador-111111)

Creá códigos QR gratis para links, texto, redes WiFi y tarjetas de contacto.
Elegí colores y tamaño, y descargalos en PNG o SVG. Sin registrarte y sin que
tus datos salgan del navegador.

**👉 [qr.bereit.com.ar](https://qr.bereit.com.ar)**

---

## Funciones

| Tipo | Qué hace |
|---|---|
| 🔗 **Link** | Cualquier dirección web. Si falta `https://`, se agrega solo. |
| 📝 **Texto** | Texto libre, con contador de caracteres. |
| 📶 **WiFi** | Nombre de la red, seguridad (WPA, WEP o abierta), contraseña y red oculta. Al escanearlo, el celular se conecta solo. |
| 👤 **Contacto** | Tarjeta vCard con nombre, teléfonos, email, empresa, sitio web y dirección. |

Además:

- 🎨 Color del código y del fondo, o fondo transparente.
- 📐 Tamaño de descarga, margen y nivel de corrección de errores.
- 👀 Vista previa en vivo mientras escribís.
- 💾 Descarga en **PNG** para la web y en **SVG** para imprimir en cualquier tamaño.
- 🌙 Modo oscuro automático.
- 🔒 Todo se genera en tu navegador: no hay servidor y no se envía ningún dato.

## Tecnologías

- HTML, CSS y JavaScript puro, sin frameworks ni paso de compilación.
- [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) 2.0.4
  de Kazuhiko Arase, incluida en `vendor/`.
- GitHub Pages y GitHub Actions para publicar.

## Estructura

```
.
├── index.html               Página
├── css/estilos.css          Estilos
├── js/qr-core.js            Arma el contenido de cada tipo y dibuja el QR (PNG y SVG)
├── js/app.js                Interfaz
├── vendor/qrcode.js         qrcode-generator 2.0.4
├── favicon.svg              Ícono
├── CNAME                    Dominio propio
└── .github/workflows/
    └── pages.yml            Publicación en GitHub Pages
```

## Correrlo en tu computadora

No hace falta instalar nada. Abrí `index.html` en el navegador, o levantá un
servidor local:

```bash
python3 -m http.server 8000
```

y entrá a [http://localhost:8000](http://localhost:8000).

## Publicación

Cada push a `main` publica el sitio en GitHub Pages con el workflow
[`pages.yml`](.github/workflows/pages.yml). También se puede correr a mano
desde la pestaña **Actions**.

Configuración en **Settings > Pages**:

- **Source:** GitHub Actions.
- **Custom domain:** `qr.bereit.com.ar`, con un registro CNAME de `qr` a
  `benjaamonti.github.io` en el DNS.
- **Enforce HTTPS:** activado.

## Licencias

La librería [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator)
es de Kazuhiko Arase y se distribuye con licencia MIT.

«QR Code» es una marca registrada de DENSO WAVE INCORPORATED.
