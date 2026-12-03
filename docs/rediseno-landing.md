# Rediseño de la landing (3 dic 2026)

Se rehízo la landing para la aplicación a Vercel X. Ahora tiene información, una demo del producto y una lista de espera, **sin precios**. Se usaron las tres skills del proyecto (`.claude/skills/`).

## Qué tiene la página

| Sección | Id | Qué muestra |
|---|---|---|
| Hero | `#top` | La frase "Llamadas con IA para adultos mayores", el dato duro (México, 7 días a la semana) y una ventana con una llamada en curso sobre un paisaje pintado (efecto `painterly-landscape`). |
| Demo | `#demo` | El dashboard de la familia como app animada, con tres vistas: Conversaciones, Tareas y Llamar ahora (ver "Demos animadas"). |
| Cómo funciona | `#como` | Tres pasos seleccionables. Cada uno abre su escena: programar la llamada, la llamada con voces reales y el resumen que llega al dashboard. |
| Temas | `#temas` | De qué platica Contigo. Diez temas abajo (medicinas, presión, citas, cómo durmió, comida, nietos, clima, mercado, telenovela, futbol); cada uno muestra la plática y lo que queda anotado. |
| Alertas | `#alertas` | Qué pasa si no contesta, contado como el historial de una mañana: dos llamadas sin respuesta, el WhatsApp a Mamá, el aviso en el dashboard para ti y tu hermano y, al final, Mamá contesta que andaba en el mercado. Aclara que no sustituye al 911. |
| Preguntas | `#preguntas` | Seis preguntas: smartphone, qué pasa si no contesta, dónde ver lo que platicaron (reemplaza a la de emergencias, que ya cubre "Alertas"), aviso de que es IA, precio (se define en el piloto) y contratación desde EE. UU. |
| Lista de espera | `#lista` | Formulario con Tu nombre, Correo, WhatsApp, Ciudad de tu familiar y ¿Para quién es? |
| Cierre y footer | `#contact` | "Únete al piloto en México" y el nombre en grande. |

Se quitaron los planes, los precios en MXN/USD y los links `wa.me` de la versión anterior. Las tres partes del producto siguen visibles: la llamada con IA (hero y paso 2), los mensajes por WhatsApp **solo al adulto mayor** (tareas y alertas) y el dashboard de la familia (demo, paso 3 y alertas). A la familia no se le manda nada por WhatsApp: resúmenes y avisos viven en el dashboard.

## Demos animadas (segunda ronda, 3 dic 2026)

Cambios pedidos después de ver la primera versión:

- Las demos son animaciones que se repiten como videos grabados. Cada demo recorre sus escenas sola y muestra el avance bajo la pestaña. Al tocar una pestaña se queda en esa escena y la repite.
- Cada demo tiene un botón de pausa, y se detiene sola cuando sale de la pantalla o la pestaña se oculta.
- Un cursor falso hace los clics en el dashboard y en "Programa la llamada".

| Demo | Qué se ve |
|---|---|
| Dashboard · Conversaciones | Se abre la llamada de hoy, entra la plática, luego los chips del resumen y el mensaje de Mamá para la familia. |
| Dashboard · Tareas | "Nueva tarea": se escribe "Regar sus plantas", "Todos los días · 18:30", se elige WhatsApp y se guarda; aparece la tarea y el aviso "Tarea programada". |
| Dashboard · Llamar ahora | Se escribe "Recuérdale que pida la receta…", se pulsa Llamar ahora: Marcando → En llamada (onda y contador) → resultado de la llamada. |
| Paso 1 · Programa la llamada | Se encienden los días, se activan los temas y se guarda. |
| Paso 2 · Contigo llama y platica | Subtítulos palabra por palabra, sincronizados con el audio. "Escuchar la llamada" la reproduce con voz. |
| Paso 3 · Revisa el resumen | Llega el aviso "Nuevo resumen de Mamá" y se llena la tarjeta. |
| Temas | Burbujas con "escribiendo…" y, al final, lo que queda en el dashboard. |

**Voces (ElevenLabs).** Se escribió un guion corto de 10 líneas, con trato de "usted" y "mija", para que suene familiar.

- Contigo usa la voz compartida "Lucia" y doña Rosa la voz "Abuelita", con el modelo `eleven_multilingual_v2`.
- Los audios están en `media/llamada/01.mp3`–`10.mp3`; los tiempos de cada palabra, en `media/llamada/llamada.json`.
- En automático la demo pasa las primeras 4 líneas sin sonido. Elegida o con sonido, pasa las 10. Después de escucharla una vez vuelve a quedar en silencio.
- La variable `ELEVENLABS_VOICE_ID` del entorno apunta a una voz que ya no existe; por eso se usaron voces compartidas.
- Para regenerar los audios hace falta una llave con permiso de texto a voz.

**Archivos nuevos:** `demo.css`, que saca sus colores de la paleta `--p-*`, así que el rediseño de color los cambia solo; `demo.js`, sin dependencias; y `media/llamada/`.

**Accesibilidad:**

- Las pestañas son `role="tab"` y se mueven con las flechas.
- La pausa usa `aria-pressed`.
- Con movimiento reducido no hay bucle: cada vista queda en su estado final y el audio se puede escuchar igual.
- Sin JS, y hasta que la demo entra en pantalla, se ve el estado final.

**Checker del kit en esta ronda.** El gate quedó cerrado tras el PASS de la primera ronda. Estos hallazgos van en contra de lo que se pidió y quedan así a propósito:

- `scroll-reveal`: la demo "graba" desde cero cuando entra en pantalla.
- `no-visual`: el checker no reconoce una app hecha a mano como visual.
- Las reglas del kit de "sin pestañas con tiempo".

Antes de volver a armar el gate hay que decidir esas excepciones.

**Pendiente:** el rediseño de colores con las fotos que van a mandar.

## Pendiente para ustedes

1. **El formulario todavía no guarda nada.** Hoy abre un correo a `hola@contigo.example`, que es una dirección de relleno; la pide la skill mientras no exista un backend. Para recibir los registros:
   - pongan la URL de su servicio de formularios en `data-endpoint=""` del `<form>` dentro de `#lista` (por ejemplo Formspree, Tally o una función de Vercel con almacenamiento);
   - `system.js` le hace POST, muestra el mensaje de enviado y marca los errores campo por campo.
2. **El nombre "Contigo" es provisional.** Aparece en el título, en la nav, en el hero, en la demo, en el footer y en `favicon.svg`. Hay que buscarlo y reemplazarlo en todos esos lugares.
3. **El correo `hola@contigo.example`** aparece en las preguntas y en el footer. Cámbienlo por el real.
4. **El dominio:** el `<link rel="canonical">` está comentado en el `<head>`. Actívenlo cuando tengan dominio.
5. **`share.jpg`** es la captura del hero (la imagen al compartir el link). Vuelvan a generarla si cambian el hero.

Lo que **no** se inventó: no hay cifras de clientes, testimonios, precios ni logos. Los nombres de la demo son roles (Mamá, Papá, Vecina) y sus horas y datos son de ejemplo dentro de la interfaz.

## Cómo se usó cada skill

### design-taste-frontend (construcción y verificación)

- **Tipo de página:** software (servicio de IA), con el gate armado para la categoría "Servicio de llamadas con IA para adultos mayores" y la acción principal "Unirme a la lista".
- **Lo que repartieron los scripts** (no se eligió a gusto):
  - Hero `centred` con ventana sobre `painterly-landscape`.
  - Nav `nav-centre` y footer `footer-dark`.
  - Cierre `close-word`.
  - Ritmo `space` y botones `pill`.
  - Marca `arc`.
  - Paleta verde-negro-hueso, tipografía Familjen Grotesk con IBM Plex Mono, esquinas `round` y fondo `painting`.
  - Momento `marquee-row` (quitado en la segunda ronda: los temas ahora son seleccionables en `#temas`).
- **Kit:** se copió a `assets/` (CSS, JS, fragmentos de UI, diagramas, íconos). Se borraron las carpetas que la página no usa (fotos, escenas, objetos 3D y demos), lo que bajó el peso de 37 MB a 3.6 MB. Ningún archivo del kit se editó: todo el ajuste está en el CSS de la propia página.
- **Copy:** pasó `copy-lint` con 0 FAIL y 0 WARN.
- **Layout:** `check.mjs` a 1440, 1024, 820, 768 y 390 no tiene hallazgos, salvo la fila en movimiento (ver excepciones).
- **Gate:** tres rondas, con resultado **`GATE: PASS`** en la tercera. Lo que se corrigió en el camino:
  - contraste del texto de cuerpo (7:1);
  - encabezados que no nombraban el producto;
  - un dato duro en el primer pantallazo;
  - el diagrama, que se animaba al hacer scroll y ahora queda quieto y se anima al pasar el mouse;
  - la retícula del footer;
  - la altura de "Cómo funciona" en tablet y móvil;
  - el orden: las preguntas van antes de la lista de espera, así el formulario queda justo antes del cierre.
- **Rendimiento (`perf.mjs`):**
  - FCP de 152 ms, sin saltos de layout y sin tareas largas.
  - Marca una petición rota (`/%23g`) que viene de la textura de grano dentro del efecto del kit (`assets/effects/painterly-landscape/effect.js`). No se tocó porque la skill prohíbe editar el kit, y no afecta lo que se ve.

#### Excepciones justificadas (`.taste-skill/waivers.json`, archivo local fuera de git; 1 de 5 permitidas)

En la segunda ronda se quitó la fila en movimiento ("momento" `marquee-row`), así que sus tres excepciones se borraron.

| Hallazgo | Por qué no es un error real |
|---|---|
| `button-styles` | Los "botones" distintos están dentro de las demos (pestañas del dashboard y de los pasos, temas, botones de la app de ejemplo); no son botones de la página. |

### impeccable (crítica y pulido)

La crítica se hizo en un solo contexto, sin sub-agentes, porque esta sesión solo los usa cuando el usuario los pide. Por la misma razón no se hicieron las preguntas finales de la crítica.

- **Detector:** casi todos sus avisos vienen del kit o de las maquetas: el contraste interno de los fragmentos, el punto que late en "escribiendo", el fondo del diagrama y las tarjetas anidadas de la demo.
- **Corregido en la página:**
  - el texto gris del buzón en la ventana del hero, que no llegaba a 4.5:1;
  - la "g" de "Contigo" en el cierre, cuyo descendente quedaba recortado;
  - el color del cursor en los campos;
  - el glifo de ejemplo del kit junto al h1, que era de otra marca y se quitó.
- **Pendiente para después:** no hay PRODUCT.md ni DESIGN.md. Si van a seguir diseñando con impeccable, corran `/impeccable init`.

### emil-design-eng (interacciones)

El kit ya trae la base correcta: curva de salida fuerte (`cubic-bezier(.2,.8,.2,1)`) a 180 ms, presión con `scale(.985)` en los botones, hover solo con puntero fino y movimiento reducido respetado. No se sobrescribió nada de eso. Solo se agregó:

| Antes | Después | Por qué |
|---|---|---|
| Campos del formulario sin hover | Borde un poco más claro al pasar el mouse (solo con puntero fino) | El campo responde antes del clic |
| El foco solo con el anillo global | El borde pasa al color de acento y el fondo a la superficie, con una transición de 160 ms solo en `border-color` y `background-color` | Se ve en qué campo estás, sin `transition: all` |
| — | El borde de error (`aria-invalid`) siempre gana al hover y al foco | El error nunca se esconde |

## Archivos

- `index.html`: la página.
- `assets/`: el kit de la skill, reducido.
- `favicon.svg`: la marca `arc` en verde sobre negro.
- `share.jpg`: la imagen al compartir el link.
- `.gitignore`: ignora capturas y salidas locales de las skills (`.taste-skill/`, `.impeccable/`, `shots/`).

## Tercera ronda (3 dic 2026): pantallas blancas y arreglos

| Qué se pidió | Qué se hizo |
|---|---|
| "Unirme a la lista" estaba por todos lados | Quedan dos: el de la barra de arriba, que sigue al usuario, y el botón del formulario. Se quitaron el del hero, el link de la demo, el de alertas y el del cierre. |
| La mini demo del hero no se veía completa | La ventana ahora cabe entera dentro del paisaje (antes medía 420 px y el marco la cortaba). |
| El dashboard, la llamada y los temas debían verse como una página web en una computadora | Las tres demos están en blanco, dentro de una ventana de navegador con sus tres puntos y una barra de dirección. La paleta clara vive en `.cx-screen` (`demo.css`); afuera sigue mandando la de la página. Las burbujas ya no usan verde: Contigo en gris cálido, Mamá en gris azulado. |
| Alertas se sentía "muy n8n" | Se quitó el diagrama de nodos (y con él `assets/diagrams` de la página). Ahora es el historial de una mañana, en la misma ventana blanca, que termina bien: "Ay, mija, andaba en el mercado. Todo bien." |
| Lista de espera con texto encimado | Se quitó el ícono de WhatsApp que tapaba el texto. En tablet el formulario ocupa todo el ancho. |
| Textos encimados (temas, cierre) | **La causa:** arriba de 1280 px el kit fija cada sección a la altura exacta de la pantalla. En una ventana baja, como una laptop con el panel chico, el contenido se salía sobre la siguiente sección. **El arreglo:** en `index.html` las secciones crecen con su contenido y miden como mínimo una pantalla, igual que el kit ya hacía entre 640 y 1279 px. En temas, el panel "Queda en el dashboard" pasa abajo de la plática en tablet y móvil. |

Se revisó con capturas a 1440×900, 1440×640, 768 y 390.

## Cuarta ronda (3 dic 2026): audio guardado, scroll en pláticas y desplazamiento suave

- **La voz de la llamada no gasta ElevenLabs al visitarse.**
  - Los 10 audios se generaron una sola vez y viven en `media/llamada/01.mp3`–`10.mp3` (340 KB en total), con los tiempos de cada palabra en `llamada.json`.
  - La página solo reproduce esos archivos; no hay llamadas a la API ni llave en el navegador.
  - `media/` no está en `.vercelignore`, así que se publica con el sitio.
- **Pláticas con scroll interno** (clase `.cx-scroll`):
  - Aplica a la plática de "De qué platica", a la conversación del dashboard y a las vistas de Tareas y Llamar ahora.
  - Mientras la animación avanza, la caja baja sola hasta el último mensaje sin mover la página. También se puede recorrer a mano con una barra delgada.
  - En "De qué platica" el escenario tiene alto fijo: 380 px como mínimo en escritorio, 360 en tablet y 420 en móvil.
- **Desplazamiento suave.** Los links del menú y de la página se deslizan hasta su sección en vez de saltar (`scroll-behavior: smooth`), salvo con movimiento reducido.
