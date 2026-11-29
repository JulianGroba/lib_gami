# AGENTS.md — GAMI

Fuente de verdad funcional del proyecto. El estándar normativo es `ENGINEERING_STANDARD.md`; la arquitectura objetivo, `docs/ARCHITECTURE.md`; la persistencia, `docs/SUPABASE.md`.

## Proyecto

**Papelería Librería Gami** (Vigo). Librería y papelería de barrio con especialidad en plumas estilográficas.

Objetivo: **solo web** (sin app móvil) + panel de gestión para Kike + base de datos Supabase. La web debe resolver la visita (horario, dirección, teléfono), mostrar el catálogo de recomendados y servicios, y convertir búsquedas locales en llamadas, visitas y consultas de encargo.

No hay app móvil, Expo ni Android. La carpeta `apps/web` es únicamente la web Next.js.

## Estado actual (29 nov 2026)

- Propuesta visual y PDF en `propuesta/`.
- Prototipo navegable autocontenido en `prototipo/index.html`.
- Monorepo implementado: `apps/web` (Next.js), `packages/core`, `packages/ui`, `supabase/`.
- Web pública con datos de respaldo y panel `/admin` completo (libros, servicios, novedades, consultas, reseñas, ajustes, legales e importación).
- Esquema Supabase con RLS, seed y smoke test local en Docker; **pendiente** de probar contra un proyecto Supabase real.
- Build, lint, typecheck y tests pasan.
- Repositorio público `JulianGroba/lib_gami`; GitHub Pages publica `prototipo/` y `propuesta/`.
- **Pendiente de estudiar:** cómo alimentar la base de datos con los datos que ya tiene la librería (TPV, Excel, catálogos de distribuidores, ISBN, fotos). Ver `docs/IMPORTACION.md`.

## Stack objetivo

| Pieza | Elección |
|---|---|
| Web pública + panel | Next.js 16 + React 19 + TypeScript |
| Estilos | CSS propio con tokens (`packages/ui`) |
| Backend | Supabase (Postgres + Auth + RLS + Storage) |
| Validación | Zod en `packages/core` |
| Hosting web | Vercel o Cloudflare Pages |
| Demo pública | GitHub Pages (`prototipo/`) |
| Dominio | `libreriagami.es` (o el que se compre) |

## Ramas

| Rama | Uso |
|---|---|
| `main` | Estable, publicación |
| `dev` | Integración y trabajo |
| `feat/...` / `fix/...` | Cambios concretos desde `dev` |

Flujo: `feat/...` o `fix/...` → PR a `dev` → verificar → `dev` a `main`.

`prototipo/` es una demo de referencia, no producción. No se le añaden features que no existan antes en `apps/web`.

## Comandos

```bash
npm install
npm run dev
npm run build
npm run lint
npm run typecheck
npm test
npm run test:supabase
```

Abrir la demo:

```bash
python -m http.server 8765 --directory prototipo
# http://localhost:8765
```

## Reglas de datos

- Datos personales de clientes (consultas, teléfonos, emails) **nunca** en el repo, issues, capturas ni seeds.
- El seed usa datos ficticios o datos públicos del negocio; las consultas de ejemplo son ficticias.
- `service_role` solo en servidor/CI; nunca en web, panel, repo ni logs.
- La `anon key` es pública por diseño; la seguridad es RLS.
- Las consultas de encargo solo las ve el administrador; no se exponen en la web pública.
- Backup de Supabase cifrado/privado; nunca en el repo público.

## Antes de tocar código

1. Leer `ENGINEERING_STANDARD.md`.
2. Leer `docs/ARCHITECTURE.md` y `docs/SUPABASE.md` si afecta a datos.
3. Revisar el patrón existente antes de inventar otro.
4. Si el cambio toca permisos, RLS o datos personales: resolver seguridad primero.
5. Actualizar `docs/CHANGELOG.md` si el cambio es relevante.

## Decisiones abiertas

- Dominio definitivo y cuenta de correo.
- WhatsApp Business real (el prototipo usa el fijo como demo).
- Si Kike quiere precios visibles o solo “consultar disponibilidad”.
- Fotos reales y logo.
- Hosting definitivo: Vercel vs Cloudflare Pages.
- Supabase Free vs Pro.

## Enlaces

- Propuesta: `propuesta/index.html` y `propuesta/propuesta.md`
- Prototipo: `prototipo/index.html`
- Estándar: `ENGINEERING_STANDARD.md`
- Arquitectura: `docs/ARCHITECTURE.md`
- Supabase: `docs/SUPABASE.md`
- Changelog: `docs/CHANGELOG.md`
