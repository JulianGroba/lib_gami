# Gami · Papelería Librería

Web pública + panel de gestión para **Papelería Librería Gami** (Vigo). Solo web: no hay app móvil, Expo ni Android.

[![Demo](https://img.shields.io/badge/demo-GitHub%20Pages-2b473a)](https://juliangroba.github.io/lib_gami/)
[![Next.js](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20RLS-3ECF8E)](https://supabase.com)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

![Portada de la web de Gami](docs/screenshots/home.png)

## Qué es

- **Web pública** con la librería, servicios, recomendados, novedades, horario, contacto y formulario de encargo.
- **Panel `/admin`** para que Kike gestione libros, servicios, novedades, reseñas, consultas y ajustes sin tocar código.
- **Supabase** como base de datos: contenido público, consultas privadas, perfiles y RLS.
- **Prototipo y propuesta** conservados como material comercial y demo.

**Demo pública:** <https://juliangroba.github.io/lib_gami/>  
**Propuesta visual:** <https://juliangroba.github.io/lib_gami/propuesta/> · **PDF:** [`propuesta/Propuesta-Web-Gami.pdf`](propuesta/Propuesta-Web-Gami.pdf)

## Estado (29 nov 2026)

- Monorepo con Next.js 16 + React 19 + TypeScript.
- Esquema Supabase validado contra PostgreSQL 16 en Docker: migración, seed, RLS y smoke test.
- Web pública funcionando con datos de respaldo si Supabase no está configurado.
- Panel `/admin` implementado: login, resumen, libros, servicios, novedades, consultas, reseñas, ajustes, legales e importación.
- Build, lint, typecheck y tests pasan.
- **Pendiente:** conectar un proyecto Supabase real, crear el usuario de Kike y estudiar la alimentación de datos existentes (TPV, Excel, distribuidores). Ver [`docs/IMPORTACION.md`](docs/IMPORTACION.md).

## Stack

| Pieza | Elección |
|---|---|
| Web + panel | Next.js 16, React 19, TypeScript |
| Estilos | CSS propio con tokens (`packages/ui`) |
| Datos | Supabase (Postgres + Auth + RLS + Storage) |
| Validación | Zod (`packages/core`) |
| Tests | Vitest + smoke SQL en Docker |
| Demo | GitHub Pages (`prototipo/`) |
| Hosting web | Vercel o Cloudflare Pages |

## Estructura

```text
lib_gami/
├─ apps/web/                 Next.js: web pública y /admin
├─ packages/core/            tipos, Zod, formateo y tests
├─ packages/ui/              tokens de diseño
├─ supabase/
│  ├─ migrations/            esquema, RLS y triggers
│  ├─ seed.sql               datos públicos/ficticios
│  ├─ test/                  stub + smoke test
│  └─ imports/               plantilla CSV de libros
├─ scripts/                  importador y test SQL
├─ docs/                     arquitectura, Supabase, importación, changelog
├─ propuesta/                propuesta visual, PDF y assets
├─ prototipo/                demo autocontenida
└─ .github/workflows/        CI y GitHub Pages
```

## Puesta en marcha

```bash
npm install
cp .env.example .env.local   # Windows: copy .env.example .env.local
npm run dev
```

Abrir <http://localhost:3000>.

Sin variables de entorno, la web usa `apps/web/src/lib/fallback.ts` y el panel muestra un aviso de configuración. Para el panel real:

1. Crear un proyecto Supabase en la UE.
2. Aplicar `supabase/migrations/20261129000100_init.sql` y `supabase/seed.sql`.
3. Rellenar `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Crear un usuario en Supabase Auth y darle rol `admin`:

```sql
update public.profiles
set role = 'admin', display_name = 'Kike'
where email = 'kike@ejemplo.com';
```

Guía completa: [`docs/SUPABASE.md`](docs/SUPABASE.md).

## Scripts

```bash
npm run dev              # web local
npm run build            # build de producción
npm run lint             # ESLint
npm run typecheck        # TypeScript
npm test                 # tests de packages/core
npm run test:supabase    # Postgres 16 en Docker + migración + seed + RLS
npm run import:books -- --file supabase/imports/mis-libros.csv --dry-run
```

## Supabase y seguridad

- RLS activado en todas las tablas expuestas.
- `anon`: solo contenido público e inserción de consultas válidas.
- `admin`: gestión completa; `editor` queda preparado para una fase posterior.
- Las consultas (`inquiries`) contienen datos personales y **solo** las ve el administrador.
- La `service_role` solo se usa en el script de importación/CI; nunca en la web.
- Seed sin datos de clientes; las reseñas son públicas de Google.

## Alimentación de datos

Pendiente de estudiar con Kike. El marco y la vía recomendada están en [`docs/IMPORTACION.md`](docs/IMPORTACION.md):

- CSV de libros validado y auditado (`npm run import:books`).
- Edición manual para servicios, novedades, reseñas y ajustes.
- Fase 2: TPV/ERP o catálogo del distribuidor si hay exportación estable.

Plantilla: [`supabase/imports/books.example.csv`](supabase/imports/books.example.csv).

## Capturas

| Libros | Panel |
|---|---|
| ![Libros](docs/screenshots/libros.png) | ![Acceso al panel](docs/screenshots/admin-login.png) |

## Agentes y estándar

Este repo sigue la misma lógica que CERVIA:

- [`AGENTS.md`](AGENTS.md) — fuente de verdad funcional.
- [`ENGINEERING_STANDARD.md`](ENGINEERING_STANDARD.md) — reglas de seguridad, datos, arquitectura y verificación.
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — arquitectura objetivo.
- [`docs/SUPABASE.md`](docs/SUPABASE.md) — persistencia, RLS y puesta en marcha.
- [`docs/CHANGELOG.md`](docs/CHANGELOG.md) — historial.

## Despliegue

- **Web real:** Vercel o Cloudflare Pages con las variables de Supabase.
- **Demo:** GitHub Actions publica `prototipo/` en GitHub Pages.
- **Base de datos:** Supabase DEV y PROD (región UE), migraciones versionadas y backup.

## CI y Pages

La demo pública se publica desde la rama **`gh-pages`**, generada a partir de `prototipo/`.

Los workflows de CI y Pages están en [`docs/github-workflows/`](docs/github-workflows/) porque el token OAuth con el que se creó el repositorio no tenía el scope `workflow`. Para activarlos:

```bash
gh auth refresh -h github.com -s workflow
mkdir -p .github/workflows
cp docs/github-workflows/*.yml .github/workflows/
git add .github/workflows
git commit -m "ci: activar workflows"
git push
```

Si se activa el workflow de Pages, cambia la fuente de Pages a **GitHub Actions** en la configuración del repositorio.

## Licencia

MIT © 2026 Julian Groba.
