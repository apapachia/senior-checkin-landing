# Landing: check-in diario con IA para adultos mayores

Página estática (`index.html` + `assets/`, sin build) para el piloto y la aplicación a Vercel X: información, demo del dashboard y lista de espera, sin precios.

- El nombre "Contigo" es provisional: búscalo y reemplázalo cuando esté definido.
- El formulario de la lista de espera necesita su endpoint: pon la URL en `data-endpoint` del `<form>` en `#lista` (hoy es un `mailto:` de relleno).
- Todo lo que se hizo en el rediseño, las decisiones y lo pendiente: [docs/rediseno-landing.md](docs/rediseno-landing.md).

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
