# Apapachia · landing

Apapachia llama todos los días a los adultos mayores de tu familia por WhatsApp, platica con ellos y les recuerda sus medicinas; la familia ve en una app cómo están. Esta es la página de lista de espera del piloto (México), bilingüe ES/EN. Producto y marca: [PRODUCT.md](PRODUCT.md).

## Correrla

Estática, sin build:

```bash
python3 -m http.server 8080
```

Abre http://localhost:8080 (`?lang=en` para inglés).

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | Toda la página. Cada texto va dos veces: `<span data-l="es">` y `<span data-l="en">`. |
| `site.css` | Estilos de la página. |
| `app.css` | Estilo "Línea limpia" de la app dentro de los iPhone del demo. |
| `demo.js` | Animaciones del demo y audio de la llamada (`media/llamada/`). |
| `i18n.js` | Cambio de idioma y envío del formulario. |
| `share.jpg` | Imagen para compartir (1200×630). Se genera desde [docs/share-card.html](docs/share-card.html). |
| `prototipos/` | Opciones de diseño A–M que se compararon; no se publican como parte de la página. |
| `assets/` | Fuentes e íconos del kit. No se editan. |

Si cambias `site.css`, `app.css` o un `.js`, sube su `?v=` en `index.html` para que el navegador no use la versión vieja.

## Desplegar en Vercel

```bash
npx vercel --prod
```

O importa el repo en vercel.com/new (Framework: Other, sin build command).

## Pendiente

- Formulario: hoy no guarda nada. Poner la URL en `data-endpoint` del `<form id="form">`.
- Cuando `apapachia.com` apunte a Vercel: activar el `canonical` comentado en `index.html` y cambiar `og:image` a `https://apapachia.com/share.jpg`.
- Crear el correo `hola@apapachia.com`.
- Fotos de los fundadores, historia de Daniel aprobada y su LinkedIn (sección `#equipo`).
- Regenerar `media/llamada/01.mp3` para que la IA diga que es una IA.
- Aviso de privacidad (LFPDPPP) antes del piloto.

## Diseño con Claude Code

Skills en `.claude/skills/` (`emil-design-eng`, `impeccable`, `design-taste-frontend`) y conectores en `.mcp.json` (`figma`, `playwright`).
