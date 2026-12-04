# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

La landing es web. El producto que la landing presenta es una **app móvil para la familia** (por debajo, una web app instalable / PWA), más la llamada de voz y el WhatsApp que recibe el adulto mayor en su propio teléfono.

## Stack

HTML/CSS/JS estático, publicado en Vercel. Elegido por el usuario el 3 dic 2026 para llegar al cierre de Vercel X (vie 4 dic 2026, 7 p.m. CDMX). El kit de la skill taste vive en `assets/` y no se edita.

## Users

- **Quien paga y usa la app:** hijas e hijos de 35 a 55 años que viven lejos de su mamá o su papá o trabajan todo el día. Una parte vive en Estados Unidos y tiene a sus papás en México. Muchas veces llegan después de un susto.
- **Quien recibe el cuidado:** adultos mayores en México. Contestan una llamada diaria y reciben recordatorios y notas de voz por WhatsApp. No instalan nada.
- **Quien evalúa hoy:** jueces de Vercel X (y después YC, Platanus, 500 Global).

## Product Purpose

Apapachia llama todos los días al adulto mayor, platica con él, le recuerda medicinas y citas, y deja a la familia un resumen y avisos en su app. Si no contesta, vuelve a llamar, le escribe por WhatsApp y avisa en la app a las personas que la familia eligió. Éxito: que la mamá conteste y platique, y que el hijo sepa cómo está sin tener que llamar cada hora.

## Positioning

Solo software, sin pulsera ni aparato: usa el teléfono y el WhatsApp que el adulto mayor ya tiene. Hecho para México, en español mexicano, con trato de "usted" y temas de su día (la novela, el mercado, los tamales del domingo). La familia puede vivir en otro país y leer en inglés lo que su mamá platicó en español.

## Operating Context

- Llamada de voz diaria a la hora que elige la familia.
- WhatsApp **solo al adulto mayor**. A la familia nunca le llega el resumen por WhatsApp: resúmenes, tareas y alertas viven en la app de la familia.
- En la app la familia: lee cada conversación, programa tareas (recordatorios por llamada o WhatsApp) y pide "llámale ahora y háblale de esto".
- El adulto mayor también puede llamarle a Apapachia por WhatsApp cuando quiera.
- Los recordatorios por WhatsApp traen un botón para confirmar ("Ya me la tomé"); si no confirma, se avisa en la app.
- Resumen de cada llamada y uno semanal (llamadas contestadas, ánimo, medicinas que se pasaron).
- Varios cuidadores en la app; cada quien elige qué avisos recibe.
- Siguiente fase (en diseño): sensores en su casa que notan cambios en la rutina. En la landing se describe en general; el detalle va solo en la aplicación a Vercel X.
- No es un servicio de emergencias: en una emergencia, el 911.

## Capabilities and Constraints

- La voz **se presenta como inteligencia artificial**. No usa un nombre de persona: decir un nombre humano sería mentir (decisión del usuario, 3 dic 2026).
- Datos de salud bajo la LFPDPPP 2025: consentimiento por escrito del adulto mayor.
- Producto en piloto. No hay precios publicados en la landing (se definen en el piloto).
- Idiomas de la landing: español e inglés, con selector arriba; abre según el idioma del navegador.

## Brand Commitments

- **Nombre: Apapachia** (de "apapachar", abrazar con cariño; del náhuatl). El dominio apapachia.com ya es suyo y planean registrar la marca. Reemplaza al provisional "Contigo".
- Debe inspirar **confianza y seriedad** ("vamos a cuidarte") y a la vez ser **cálida y un poco tierna**.
- Logo elegido: "Abrazo" (dos cabezas y un brazo que forma una sonrisa) sobre rosa `#d81f6a`, letra Rubik.
- La landing se queda "de lista de espera": explica, muestra la demo y pide el registro.

## Evidence on Hand

- Audios reales de una llamada de ejemplo (voces de ElevenLabs) en `media/llamada/01–10.mp3` (español) y `media/llamada/en/` (inglés), con tiempos por palabra en `llamada.json` y `llamada.en.json`. En la línea 01 la IA ya dice que es una inteligencia artificial.
- Cifras INEGI verificadas: 17.7 millones de personas de 60 años o más en México; la fecundidad bajó de 1.9 a 1.2 entre 2019 y 2024.
- **No existen:** clientes, testimonios, precios, logos de prensa ni métricas de uso. No se inventan.

## Product Principles

1. Honestidad ante todo: la IA dice que es IA, y nada se promete que el producto no haga.
2. El adulto mayor no aprende nada nuevo: basta un celular con WhatsApp, por donde le llaman y le llegan los recordatorios.
3. La familia ve lo importante de un vistazo en su teléfono; el detalle está a un toque.
4. Cuidar sin vigilar: platica, recuerda y avisa, con respeto por la autonomía de la mamá o el papá.

## Accessibility & Inclusion

Audiencia de adultos y adultos mayores: texto grande y con buen contraste, movimiento reducido respetado, audio con subtítulos.
