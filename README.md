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
| `demo.js` | Animaciones del demo y audio de la llamada (`media/llamada/`, inglés en `media/llamada/en/`). |
| `i18n.js` | Cambio de idioma y envío del formulario. |
| `share.jpg` | Imagen para compartir (1200×630). Se genera desde [docs/share-card.html](docs/share-card.html). |
| `prototipos/` | Opciones de diseño A–M que se compararon; no se publican como parte de la página. |
| `assets/` | Fuentes e íconos del kit. No se editan. |

Si cambias `site.css`, `app.css` o un `.js`, sube su `?v=` en `index.html` para que el navegador no use la versión vieja. Si cambias un audio de la llamada o su `.json`, sube `MEDIA_V` en `demo.js`; si no, la transcripción puede no coincidir con el audio.

## Secciones de la página

Para quién (`#casos`) · La app (`#app`) · Cómo funciona (`#como`) · De qué platica (`#temas`) · Si no contestan (`#alertas`) · Más que una llamada (`#mas`) · Hecho para México (`#mexico`) · Privacidad (`#privacidad`) · Lo que viene (`#viene`) · Por qué hacemos Apapachia (`#equipo`) · Preguntas (`#preguntas`) · Únete al piloto (`#lista`).

En los demos, lo que pasa en el teléfono de la mamá se ve como WhatsApp (el chat de Temas y la llamada del paso 2). Lo de la familia se ve en su app. La transcripción de la llamada va fuera del teléfono, como subtítulos.

"Lo que viene" describe los sensores en general a propósito: el detalle del hardware va solo en la aplicación a Vercel X.

## Desplegar en Vercel

```bash
npx vercel --prod
```

O importa el repo en vercel.com/new (Framework: Other, sin build command).

## Pendiente

- Formulario: sin `data-endpoint`, abre el correo de la persona con los datos para `hola@apapachia.com` (correo en Cloudflare). Para guardar los registros sin depender de eso, poner la URL de un servicio (Formspree, Tally o una Vercel Function) en `data-endpoint` del `<form id="form">`.
- Aviso de privacidad (LFPDPPP) antes del piloto.

## Diseño con Claude Code

Skills en `.claude/skills/` (`emil-design-eng`, `impeccable`, `design-taste-frontend`) y conectores en `.mcp.json` (`figma`, `playwright`).
