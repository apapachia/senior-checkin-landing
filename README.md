# Landing: check-in diario con IA para adultos mayores

Página estática (un solo `index.html`, sin build) para el piloto y la aplicación a Vercel X.

- El nombre "Contigo" es provisional: búscalo y reemplázalo cuando esté definido.
- Cambia `52XXXXXXXXXX` por el número de WhatsApp de la lista de espera (en todos los links `wa.me`).

## Desplegar en Vercel

```bash
npx vercel --prod
```

O importa este repo desde vercel.com/new (Framework: Other, sin build command).

## Diseño con Claude Code

Skills del proyecto en `.claude/skills/` (se cargan solas al abrir el repo en Claude Code):

- `emil-design-eng` — detalles de interacción y animación ([emilkowalski/skills](https://github.com/emilkowalski/skills)).
- `impeccable` — `/impeccable critique|audit|polish…` ([pbakaus/impeccable](https://github.com/pbakaus/impeccable)).
- `design-taste-frontend` — dirección de arte anti-slop; sus scripts piden Node 22+ y Chrome ([Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill)).

Conectores MCP en `.mcp.json`: `figma` (inicia sesión con `/mcp` la primera vez) y `playwright` (navegador para probar la página).
