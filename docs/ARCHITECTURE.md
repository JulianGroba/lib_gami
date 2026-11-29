# Arquitectura de GAMI

Documento de arquitectura objetivo. El estándar normativo es `ENGINEERING_STANDARD.md`; el estado funcional, `AGENTS.md`.

## Principios

1. Una sola fuente de datos: **Supabase Postgres**.
2. La web pública y el panel son clientes de la misma base; no duplican reglas.
3. Las operaciones críticas son RPC transaccionales.
4. RLS es la frontera de seguridad, no el frontend.
5. La web pública debe funcionar con datos de respaldo si Supabase no está configurado.
6. El prototipo y la propuesta son referencia/demo, no producción.
7. Coste bajo: Vercel/Cloudflare Pages + Supabase Free.

## Vista general

```text
Web pública (Next.js) ─────┐
                           ├── Supabase (Postgres + Auth + RLS + Storage)
Panel /admin (Next.js) ────┘
        │
        ├── Vercel / Cloudflare Pages (producción)
        └── GitHub Pages (solo prototipo/demo)
```

- **Supabase:** contenido, consultas, auth del panel, fotos y RLS.
- **Solo web:** no hay app móvil ni Expo. `apps/web` es la web Next.js.
- **Next.js:** web pública, panel de administración y server actions.
- **GitHub Pages:** publica `prototipo/`; sin datos reales.
- **Vercel/Cloudflare:** hosting de la app real; pendiente de decidir.

## Estructura

```text
lib_gami/
├─ apps/
│  └─ web/                 Next.js 16 + React 19 + TypeScript
│     ├─ app/              rutas públicas y /admin
│     └─ src/              componentes, datos, acciones, Supabase
├─ packages/
│  ├─ core/                tipos, Zod, formateo y tests
│  └─ ui/                  tokens de diseño
├─ supabase/
│  ├─ migrations/          SQL versionado + RLS + triggers
│  ├─ seed.sql             datos ficticios/públicos
│  └─ test/                stub + smoke test local
├─ scripts/                test-supabase.ps1
├─ docs/                   arquitectura, Supabase, changelog
├─ propuesta/              propuesta visual, PDF y assets
├─ prototipo/              demo autocontenida
└─ .github/workflows/      CI + GitHub Pages
```

## Roles

| Rol | Acceso |
|---|---|
| `anon` | Contenido público activo; insertar una consulta con consentimiento |
| `editor` | Leer el panel; editar contenido (si se habilita) |
| `admin` | Gestionar contenido, consultas, ajustes y perfiles |
| `service_role` | Solo servidor/CI; nunca cliente |

En la primera versión, el panel exige rol `admin`. `editor` queda preparado para una fase posterior.

## Modelo de datos (Supabase)

- **Configuración:** `site_settings` (singleton con datos del negocio, horario, hero y contacto).
- **Contenido:** `services`, `book_lists`, `books`, `news`, `reviews`, `legal_pages`.
- **Consultas:** `inquiries` (PII; solo admin).
- **Personas:** `profiles` (rol del panel, enlazado a `auth.users`).

Los nombres SQL van en `snake_case`; la capa de datos los transforma a `camelCase`.

### `site_settings`

Una sola fila (`id = 1`) con:

- nombre, tagline, descripción;
- teléfono, WhatsApp, email;
- dirección, ciudad, CP, provincia;
- URL de Google Maps, latitud/longitud;
- Instagram;
- horario en `jsonb` (`weekdays`, `saturday`, `sunday`, `note`);
- textos del hero;
- `updated_at`.

### Contenido público

- `services`: título, descripción, icono, orden, activo.
- `book_lists`: estanterías (Narrativa, Infantil, Galicia, Escritura).
- `books`: recomendados con portada, nota, disponibilidad (`consultar`, `disponible`, `agotado`).
- `news`: novedades/eventos con slug, extracto, cuerpo e imagen.
- `reviews`: reseñas seleccionadas de Google, con autor, rating y fuente.
- `legal_pages`: aviso legal, privacidad y cookies.

### Consultas

- `inquiries`: nombre, contacto, qué busca, mensaje, consentimiento, estado (`new`, `read`, `answered`, `archived`), origen y fechas.
- Política: `anon` puede insertar; nadie puede leer desde la web pública; solo admin lee/actualiza.

## Flujos críticos

### 1. Lectura pública

1. La página (server component) llama a `getSiteSettings`, `getServices`, etc.
2. Si Supabase está configurado, consulta con la `anon key`; RLS solo devuelve filas activas/publicadas.
3. Si no hay variables de entorno, usa `src/lib/fallback.ts` para que la web siga siendo navegable.
4. Si hay un error de red, se registra y se muestra un estado de error; no se finge una colección vacía.

### 2. Consulta de encargo

1. El usuario rellena el formulario en `/visitanos` (o en la home).
2. Server action valida con `inquirySchema` (Zod), comprueba honeypot y consentimiento.
3. Inserta en `inquiries` con la sesión anónima; RLS exige datos válidos y `status = 'new'`.
4. Si el insert falla, se muestra un error claro y se conserva el texto.
5. El admin la ve en `/admin/consultas` y cambia el estado.

### 3. Panel de administración

1. `/admin/login` autentica con Supabase Auth (email/contraseña).
2. El layout de `/admin` obtiene `getUser()` y el perfil; si no es admin, redirige o muestra 403.
3. Las server actions comprueban de nuevo el rol y escriben con la sesión del usuario.
4. RLS vuelve a validar el rol en cada operación.
5. `revalidatePath` refresca las páginas públicas afectadas.

### 4. Contenido

- Kike edita libros, servicios, novedades, reseñas y ajustes desde `/admin`.
- Los cambios se publican al guardar; `updated_at` queda registrado.
- No hay borradores complejos en la primera fase: `active`/`is_published` hacen de interruptor.

## Autenticación y sesión

- Supabase Auth con email/contraseña.
- Registro público **desactivado**; los usuarios se crean desde el dashboard.
- El trigger `handle_new_user` crea el perfil con rol `editor` (sin acceso al panel hasta que un admin lo cambie a `admin`).
- Sesión en cookies gestionadas por `@supabase/ssr`.
- `middleware.ts` refresca la sesión.
- Logout desde el panel.

## Entornos

| Entorno | Web | Backend | Datos |
|---|---|---|---|
| Local | `localhost:3000` | Supabase DEV | Seed ficticio |
| Preview | Vercel/Cloudflare preview | Supabase DEV | Seed ficticio |
| Producción | Dominio real | Supabase PROD | Datos reales |
| Demo | GitHub Pages (`prototipo/`) | Sin backend | Sin datos |

- Supabase Free permite 2 proyectos: DEV y PROD.
- Región UE.
- Secretos en Vercel/Cloudflare/GitHub Actions/Supabase, nunca en el repo.

## Despliegue

- Web: Vercel o Cloudflare Pages → preview → producción.
- Demo: GitHub Actions publica `prototipo/` en Pages.
- SQL: migración → backup → aplicar en DEV → verificar → PROD.
- El repo es público; las variables de entorno no se versionan.

## Costes orientativos

- Dominio: 10–20 €/año.
- Vercel/Cloudflare Pages: 0 € en el plan básico.
- Supabase Free: 0 € (Pro 25 $/mes opcional).
- Sin servidor propio.

## Decisiones pendientes

- Vercel vs Cloudflare Pages para producción.
- Supabase Free vs Pro.
- Dominio definitivo.
- WhatsApp Business real.
- Si se habilita el rol `editor` o solo `admin`.
- Fotos reales y política de almacenamiento.
