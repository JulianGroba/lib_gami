# Importaciones CSV

Plantilla y ejemplos para alimentar Supabase sin tocar SQL.

## Libros

1. Copia `books.example.csv` a un archivo de trabajo (por ejemplo `mis-libros.csv`).
2. Rellena una fila por libro. No cambies los nombres de las columnas.
3. Guarda en UTF-8. Puedes usar coma o punto y coma como separador.
4. Prueba en seco:

```bash
npm run import:books -- --file supabase/imports/mis-libros.csv --dry-run
```

5. Importa:

```bash
npm run import:books -- --file supabase/imports/mis-libros.csv
```

### Columnas

| Columna | Obligatoria | Ejemplo | Notas |
|---|---|---|---|
| `titulo` | Sí | `La sombra del viento` | — |
| `autor` | No | `Carlos Ruiz Zafón` | — |
| `isbn` | No | `9788408163381` | 10 o 13 dígitos; sin guiones |
| `editorial` | No | `Planeta` | — |
| `precio` | No | `18,50` o `18.50` | No se muestra si no se quiere |
| `stock` | No | `3` | Interno; no se muestra en la web pública |
| `estanteria` | No | `narrativa` | `narrativa`, `infantil`, `galicia`, `escritura` |
| `nota` | No | `Una novela para…` | Dos líneas máximo |
| `disponibilidad` | No | `consultar` | `consultar`, `disponible`, `agotado` |
| `portada_url` | No | `https://…/portada.jpg` | URL pública |
| `destacado` | No | `si` | `si/no`, `true/false`, `1/0` |
| `orden` | No | `1` | Entero |
| `activo` | No | `si` | `si/no` |

### Reglas

- Si hay ISBN, se usa como clave y se actualiza la fila existente.
- Si no hay ISBN, se usa `titulo + autor`.
- Las estanterías desconocidas se marcan como error; no se inventan.
- En `--dry-run` no se escribe nada.
- Cada importación queda registrada en `public.data_imports` (solo admin).
- No subas CSV con datos personales de clientes al repositorio.

## Otros contenidos

Servicios, novedades, reseñas y ajustes se editan desde `/admin`. No necesitan CSV en la fase 1.

## Requisitos

En `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=...
```

La `service_role` solo se usa en el script local/CI. Nunca en la web ni en el panel.
