# Estándar de ingeniería de GAMI

Revisión: 29 de noviembre de 2026. Documento normativo para implementación, revisión y entrega.

Estándar obligatorio para cualquier cambio, funcionalidad, fix, refactor, integración o evolución del proyecto. Aplica a desarrolladores humanos y a cualquier agente o asistente que modifique el repositorio.

Está adaptado del estándar de CERVIA manteniendo la misma lógica de seguridad, contratos, límites y verificación, pero con el dominio real de Gami: **web pública + panel de gestión + Supabase**.

---

## 1. Scope

Aplica a todo el repositorio:

- `apps/web` — web pública y panel de administración (Next.js).
- `packages/core` — tipos, esquemas Zod, formateo y reglas compartidas.
- `packages/ui` — tokens y primitivas de presentación.
- `supabase/migrations`, `supabase/seed.sql`, `supabase/test`.
- `scripts/`, `docs/`, `.github/`.
- La documentación técnica que condicione implementación.

**Excepción controlada — prototipo:** `prototipo/` y `propuesta/` son referencia funcional y material comercial, no la aplicación de producción. Están exentos de las reglas de TypeScript, arquitectura y tamaño, pero:

- no se añaden features nuevas solo al prototipo si la app real ya existe;
- el prototipo es autocontenido y no depende de la app;
- cualquier cambio de diseño debe trasladarse también a `apps/web` cuando afecte a la web real.

Fuente de verdad funcional: `AGENTS.md`. Arquitectura objetivo: `docs/ARCHITECTURE.md`. Persistencia: `docs/SUPABASE.md`. Historia: `docs/CHANGELOG.md`.

---

## 2. Priority Order

Cuando haya conflicto entre objetivos, el orden de decisión es:

1. seguridad
2. integridad de datos
3. control de acceso correcto
4. privacidad de datos personales
5. claridad arquitectónica
6. mantenibilidad
7. observabilidad
8. ergonomía de desarrollo
9. velocidad de entrega

---

## 3. Mandatory Rules

### 3.1 Security

#### MUST

- Toda autorización crítica se resuelve **en Supabase** (RLS o RPC `security definer`) o en el servidor de Next.js, nunca en el frontend.
- Toda tabla expuesta tiene **RLS activado** y políticas explícitas.
- Las operaciones de administración validan sesión y rol en servidor y en RLS. No se confía en flags de UI, `localStorage`, query params ni cabeceras del cliente.
- La `service_role` key solo vive en servidor/CI con secretos. **Nunca** en el cliente, en el repo ni en logs.
- La `anon key` es pública por diseño; la seguridad depende de RLS, no de esconderla.
- Todo secreto vive fuera del código fuente (`.env.local` ignorado, GitHub Actions Secrets).
- Las subidas validan tamaño, tipo MIME, extensión y nombre; nunca se confía en el nombre del cliente.
- Las fotos de libros/portadas pueden ser públicas; los datos de consultas son privados.
- Fallar cerrado: si no está claro que el acceso es válido, denegar.

#### MUST NOT

- No aceptar `role`, `status`, `owner` o `id` como verdad sin validarlos contra la sesión y el recurso.
- No usar `service_role` en el frontend ni en el panel.
- No loggear contraseñas, tokens, cookies, cabeceras de auth, correos completos ni teléfonos.
- No introducir endpoints o RPC temporales sin control de acceso.
- No confundir CORS/CSP con autorización.
- No exponer consultas, teléfonos o emails en vistas públicas.
- No commitear `.env`, claves, certificados ni dumps de base de datos.

#### SHOULD

- Centralizar helpers de rol (`is_admin`, `is_editor`) y reutilizarlos.
- Probar RLS con los roles reales: `anon`, `editor`, `admin`.
- Revisar permisos de Storage, no solo de tablas.

---

### 3.2 Data and Privacy

#### MUST

- Las consultas de encargo (`inquiries`) contienen datos personales y solo las ve el administrador.
- La web pública solo lee contenido publicado/activo; nunca consultas ni perfiles.
- Los datos reales de clientes no se commitean; el seed y la demo usan datos ficticios.
- Las copias de seguridad se guardan cifradas o en un repositorio privado; nunca en el repo público.
- Toda operación de administración deja rastro (`updated_at`, autor cuando aplique).
- Los textos legales son plantillas adaptadas; no sustituyen asesoría jurídica.

#### MUST NOT

- No usar datos reales en `prototipo/`, `propuesta/`, tests, issues o capturas.
- No publicar dumps, exportaciones CSV ni capturas con datos de clientes.
- No mostrar una consulta de un cliente a otro.
- No incluir la `service_role` en ejemplos copiables del README.

---

### 3.3 Validation and Contracts

#### MUST

- TypeScript en web y `Zod` para formularios, respuestas y variables de entorno.
- Importes con `numeric` en SQL y `number` validado en TypeScript, nunca `float` para dinero.
- Nombres de tablas/columnas en `snake_case`; tipos y props en `camelCase`.
- Contratos explícitos para payloads de formularios y respuestas de datos.
- Validar formato, longitud, rango y nulabilidad antes de tocar datos.
- Los formularios públicos incluyen honeypot y límites de longitud.

#### MUST NOT

- No usar `any` en TypeScript salvo encapsulación de librería externa justificada.
- No usar JSON libre en zonas de negocio estables.
- No hacer parsing ad hoc si ya existe un esquema Zod o un tipo.
- No aceptar cantidades negativas, importes fuera de rango o enums desconocidos.

---

### 3.4 Error Handling and Observability

#### MUST

- Todo error visible al usuario se muestra en UI o se registra con contexto.
- Distinguir **error de carga** de **colección vacía**.
- Los formularios muestran estado de carga, bloquean doble envío y limpian el estado en `finally`.
- Todo `catch` aporta contexto o se justifica con un comentario corto.
- Los errores de Supabase no se muestran crudos al usuario si contienen detalles internos.

#### MUST NOT

- No usar `catch {}` ni `try/catch` que trague errores en flujos críticos.
- No silenciar fallos de envío de consultas o de guardado.
- No loggear tokens, contraseñas, PII ni payloads completos.
- No mostrar “0 consultas” cuando en realidad falló la red.

---

### 3.5 Architecture

#### MUST

- Separar UI, estado, acceso a datos y reglas de negocio.
- Las reglas compartidas viven en `packages/core`; el acceso a Supabase, en `apps/web/src/lib`.
- Mantener clientes de Supabase por responsabilidad: servidor, navegador y admin.
- Los componentes tienen responsabilidad clara.
- Las operaciones multi-paso usan una transacción/RPC; nunca varias escrituras sueltas desde el cliente.
- La web pública usa datos de respaldo si Supabase no está configurado; el panel admin no finge datos.

#### MUST NOT

- No meter lógica larga de negocio dentro de componentes o páginas.
- No crear páginas monstruo con render, fetch, permisos, borradores y navegación a la vez.
- No duplicar validaciones o reglas entre web y SQL.
- No escribir directamente en tablas críticas desde componentes cliente.

---

### 3.6 Project Structure

#### MUST

- `apps/web`: Next.js/React; web pública + panel `/admin`.
- `packages/core`: tipos, Zod, formateo y reglas compartidas.
- `packages/ui`: tokens y primitivas de presentación.
- `supabase/migrations`: migraciones SQL versionadas.
- `supabase/functions`: solo lógica privilegiada que no quepa en RLS/RPC.
- `docs/`: arquitectura, Supabase, changelog y runbook.
- `prototipo/` y `propuesta/`: demo y material comercial, no producción.

#### MUST NOT

- No importar código de `apps/web` desde `packages/*` ni al revés.
- No poner reglas de negocio en `packages/ui` (solo presentación).
- No editar el prototipo para arreglar un problema de la app real.

---

### 3.7 Public Web and Admin Panel

#### MUST

- La web pública prioriza SEO, accesibilidad, rendimiento y móvil.
- El contenido público se lee de Supabase cuando está configurado; si no, se usa el fallback y se indica en desarrollo.
- El panel `/admin` exige sesión y rol `admin`.
- El panel tiene estados de carga, error, vacío y sin permiso explícitos.
- El formulario de consulta valida en cliente y servidor; la inserción pasa por RLS.
- Las páginas públicas no cachean datos privados.

#### MUST NOT

- No cachear consultas de clientes en el service worker ni en CDN pública.
- No guardar tokens en `localStorage` si se puede usar cookie segura del SDK.
- No mostrar datos privados en HTML estático generado.
- No permitir registro público de administradores desde la web.

---

### 3.8 Supabase (SQL, RLS, RPC)

#### MUST

- RLS activado en todas las tablas expuestas.
- Políticas por rol y por recurso; `anon` solo lectura pública e inserción de consultas.
- RPC `security definer` con `set search_path = public, pg_temp`, `revoke all` y `grant execute` al rol correcto.
- Validar rol dentro de la función aunque la UI ya lo oculte.
- Vistas públicas sin PII.
- Migraciones versionadas y testeadas.
- Triggers de `updated_at` y de creación de perfil desde `auth.users`.

#### MUST NOT

- No usar `security definer` sin validar `auth.uid()` y rol.
- No exponer `inquiries`, `profiles` o datos personales a `anon`.
- No confiar en que el panel “solo llama a lo que debe”.

---

### 3.9 Migrations

#### MUST

- Migración nueva numerada en `supabase/migrations/` (`YYYYMMDDHHMM_descripcion.sql`).
- Idempotente cuando sea posible (`if not exists`, `on conflict`).
- RLS y permisos en la misma migración que la tabla.
- Seed separado (`supabase/seed.sql`), con datos ficticios o públicos.
- Documentar en `docs/CHANGELOG.md` y `docs/SUPABASE.md`.
- Copia de seguridad antes de aplicar en producción.

#### MUST NOT

- No editar una migración ya aplicada en producción: crear otra.
- No aplicar cambios de esquema a mano sin migración.
- No commitear dumps ni datos reales en el seed.

---

## 4. Complexity Limits

Límites operativos. Superarlos obliga a justificar o refactorizar.

### Files

- preferible: `< 500` líneas
- revisión seria: `> 800`
- refactor obligatorio: `> 1200`

### Functions / Methods

- preferible: `< 40` líneas
- revisión seria: `> 60`
- refactor obligatorio: `> 90`

### React Components

- preferible: `< 300` líneas
- revisión seria: `> 500`
- refactor obligatorio: `> 800`

### SQL Functions

- preferible: `< 80` líneas
- revisión seria: `> 120`
- refactor obligatorio: `> 180`

### Control Flow

- máximo recomendado: 3 niveles de anidación
- si una función necesita varios `if/else` profundos, dividir

**Excepción:** el prototipo y la propuesta están congelados como material de demo/comercial; no se refactorizan para cumplir estos límites.

---

## 5. Duplication Policy

### MUST

- Si una lógica aparece 3 veces, la extracción es obligatoria salvo justificación fuerte.
- Validación, formateo y permisos se centralizan en `packages/core` o SQL.
- Si una regla de permisos aparece en más de un punto, evaluar centralización inmediata.

### MUST NOT

- No duplicar reglas críticas entre web y SQL.
- No copiar y pegar validaciones de payload o autorización.

---

## 6. Refactor Triggers

Antes de seguir añadiendo lógica, debe refactorizarse si ocurre cualquiera de estas señales:

- archivo `> 1200` líneas
- componente con demasiados `useState`/`useEffect`
- RPC con demasiada lógica o varios dominios
- reglas de permisos duplicadas
- tabla o vista sin RLS clara
- errores silenciosos en formularios o guardado
- UI/permiso/validación repetida entre páginas
- uso creciente de `any` o JSON libre en zonas estables

Regla: no apilar una feature nueva sobre deuda estructural obvia si la deuda bloquea la legibilidad del cambio.

---

## 7. Review Blockers

Un PR o cambio debe bloquearse si contiene cualquiera de estos:

- tabla/vista nueva sin RLS o con RLS incompleta
- `service_role` en frontend, panel, repo o logs
- permisos basados en flags del cliente
- datos reales de clientes en repo, seed, test o captura
- PII en una vista pública
- `catch {}` o errores tragados en flujos críticos
- uso nuevo de `any` por comodidad
- feature nueva en archivo monstruo sin extracción
- lógica crítica duplicada entre web y SQL
- validación insuficiente de payloads
- migración sin probar o editada tras aplicarse
- secretos o `.env` en el commit
- edición manual del prototipo para “arreglar” la app real

---

## 8. Definition of Done

Un cambio solo está terminado si:

- funciona
- respeta permisos y RLS
- valida entradas
- maneja errores de forma útil
- no empeora la arquitectura
- deja la lógica localizable
- compila o pasa la verificación equivalente
- incluye pruebas o validación manual proporcional al riesgo
- actualiza documentación/changelog si aplica

Si falta una de estas condiciones, el cambio no está terminado.

---

## 9. Minimum Verification

### RLS / Supabase

Probar, según riesgo:

- `anon`: solo contenido público; no perfiles, consultas ni datos privados.
- `editor`: puede leer el panel, pero no gestionar usuarios ni ajustes críticos.
- `admin`: gestiona contenido y consultas; no puede saltarse la auditoría.
- Inserción de consulta: funciona con consentimiento y datos válidos; falla con datos inválidos.
- Ninguna consulta de cliente es visible para `anon` ni para otro usuario.
- Migración aplicada desde cero en Postgres 16 + seed + smoke test.

### Frontend / Web

- rol sin permisos
- estado vacío
- error de red
- carga correcta
- flujo principal completo
- feedback de carga y doble submit
- vista móvil ≤ 640 px
- accesibilidad básica (teclado, foco, contraste, `aria`)
- formulario de consulta con validación y consentimiento

### Panel

- login/logout
- sesión persistente
- CRUD de libros, servicios, novedades y consultas
- estados de error/vacío
- cierre de sesión seguro
- sin acceso a datos de otra persona

### Comandos mínimos

| Módulo | Comando |
|---|---|
| Web | `npm run lint && npm run typecheck && npm test && npm run build` |
| Core | `npm test` |
| SQL | `npm run test:supabase` |
| Prototipo | abrir `prototipo/index.html` y comprobar que no depende de red |

---

## 10. Decision Rules for Agents

### MUST

- Leer el código y `AGENTS.md` antes de decidir estructura.
- Preferir patrones ya existentes del repo.
- Mantener cambios acotados al dominio tocado.
- Refactorizar antes de añadir complejidad si el archivo ya está pasado.
- Tratar el prototipo y la propuesta como referencia, no como producción.
- Pedir confirmación antes de operaciones destructivas o de tocar producción.

### MUST NOT

- No optimizar por velocidad sacrificando permisos o claridad.
- No “arreglar” con parches front-only problemas de RLS o backend.
- No esconder deuda con helpers sueltos dentro de archivos gigantes.
- No consultar producción ni volcar datos reales sin autorización explícita.
- No commitear secretos, `.env`, dumps ni datos de clientes.
- No forzar el historial de ramas compartidas.

---

## 11. Documentation, Git and Deploy

### MUST

- Cambio relevante → actualizar `AGENTS.md`, `docs/ARCHITECTURE.md` o `docs/SUPABASE.md` y añadir una línea a `docs/CHANGELOG.md`.
- Variables nuevas → `.env.example` con valor vacío o de ejemplo.
- Trabajar en rama `feat/...` o `fix/...` desde `dev`; PR a `dev`.
- `dev` → `main` solo tras verificar.
- Desplegar primero a preview/DEV, verificar y después a producción.
- Migraciones: backup antes, aplicar antes del código que las necesita, verificar.

### MUST NOT

- No commitear `.env`, claves, certificados ni dumps.
- No commitear artefactos locales (`node_modules`, `dist`, capturas con datos).
- No imprimir ni copiar a logs los `.env` reales.
- No forzar el historial de `main` ni `dev`.
- No publicar datos reales en GitHub Pages.

### Ramas

| Rama | Uso |
|---|---|
| `main` | Estable, release |
| `dev` | Integración y trabajo |
| `feat/...` / `fix/...` | Cambios concretos |

### Hosting

- **Producción:** Vercel o Cloudflare Pages con repo público + Supabase.
- **GitHub Pages:** solo demo/prototipo, sin datos privados.
- **Supabase:** un proyecto DEV y otro PROD (free permite 2); región UE.

---

## 12. Checklist Before Merge

- [ ] RLS y permisos correctos (anon/editor/admin)
- [ ] Sin `service_role` en cliente
- [ ] Sin datos reales ni secretos
- [ ] Validación de entrada suficiente
- [ ] Sin `catch {}` ni errores tragados
- [ ] Sin `any` innecesario
- [ ] Sin duplicación crítica nueva
- [ ] Tamaño y complejidad dentro de límites o refactor
- [ ] Migración probada y no editada tras aplicar
- [ ] Build/verificación completada
- [ ] Flujo afectado probado
- [ ] Feedback de carga y errores visible
- [ ] Vista móvil revisada
- [ ] `AGENTS.md`/docs/changelog actualizados
- [ ] Sin artefactos locales ni secretos en el commit

---

## 13. Short Version

Si hay duda:

- permisos en RLS/SQL, no en el cliente
- consultas y datos personales fuera de vistas públicas
- contratos explícitos y `numeric` para dinero
- nada de errores silenciosos
- nada de archivos monstruo creciendo
- nada de lógica crítica duplicada
- nada de `service_role` fuera del servidor
- el usuario siempre sabe si algo está cargando
- docs y changelog al día
- el prototipo es demo, no producción
