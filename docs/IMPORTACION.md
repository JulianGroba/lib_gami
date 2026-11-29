# Alimentación de la base de datos

> **Estado:** pendiente de estudiar con Kike qué datos existen, en qué formato y con qué calidad. Este documento fija el marco y deja preparado el camino técnico.

## 1. La pregunta correcta

No es “¿cómo metemos todo en Supabase?”, sino:

1. **Qué datos merece la pena publicar.** La web de la fase 1 es un escaparate curado, no un catálogo de almacén.
2. **Cuál es la fuente de verdad.** TPV, Excel, catálogo del distribuidor o la cabeza de Kike.
3. **Con qué frecuencia cambian.** Una novedad mensual no necesita sincronización; el stock diario, sí.
4. **Quién los mantiene.** Si Kike no va a actualizar 3.000 referencias, no tiene sentido importarlas.

## 2. Inventario de fuentes posibles

| Fuente | Qué suele tener | Formato | Uso recomendado |
|---|---|---|---|
| TPV / programa de facturación | Ventas, stock, precios, proveedores | Exportación CSV/Excel o base de datos | Fase 2; solo si hay exportación estable |
| Excel / Google Sheets | Listas de novedades, libros de texto, pedidos | XLSX/CSV | Importación puntual o mensual |
| Catálogo del distribuidor | ISBN, título, autor, editorial, PV P, disponibilidad | CSV, FTP, API | Alta masiva de libros; requiere mapeo |
| Papel / cuadernos | Recomendaciones, encargos, contactos | Papel/foto | Transcripción manual a plantilla |
| Ficha de Google | Reseñas, fotos, horario, categorías | Público | Copia manual/API puntual |
| Web actual / redes | Textos, fotos, historia | Varios | Migración manual |
| Fotos de la tienda | Estanterías, mostrador, plumas | JPG/PNG | Subida a Storage |
| Datos legales | NIF, razón social, email | Documentos | Edición manual en el panel |

## 3. Decisión de alcance

### Recomendación para la fase 1

- **Catálogo curado:** 30–60 libros recomendados, no todo el inventario.
- **Servicios y novedades:** edición manual desde el panel.
- **Reseñas:** 3–6 seleccionadas de Google.
- **Fotos:** 10–15 reales.
- **Sin stock en tiempo real** ni precios si no se van a mantener.

### Cuándo ampliar

- Si Kike quiere que el cliente busque “cualquier libro” → catálogo completo + búsqueda + paginación.
- Si quiere “consultar disponibilidad” real → sincronización con TPV/ERP y una persona responsable.
- Si quiere reservar/click & collect → stock, pedidos y estados; es otra fase.

> El error más caro es importar 5.000 referencias y dejar que se queden viejas. Una web con 40 recomendaciones vivas vende más confianza que un catálogo muerto.

## 4. Claves y deduplicación

| Entidad | Clave natural | Regla |
|---|---|---|
| Libro | `isbn` | Si existe, es la clave. Normalizar a 13 dígitos sin guiones. |
| Libro sin ISBN | `(title, author)` | Upsert por título + autor; revisar duplicados. |
| Estantería | `slug` | `narrativa`, `infantil`, `galicia`, `escritura`. |
| Servicio | `title` | Título único. |
| Novedad | `slug` | Generado desde el título; editable. |
| Consulta | `id` | UUID; nunca se importa. |

Reglas:

- ISBN vacío ≠ ISBN duplicado. Los nulos no colisionan.
- Si dos filas tienen el mismo ISBN, gana la última del fichero y se avisa.
- Si dos filas tienen el mismo título+autor pero distinto ISBN, se avisa y se revisa a mano.
- No borrar automáticamente libros que dejan de venir en un CSV: se desactivan (`active = false`) o se revisan.

## 5. Mapeo al esquema

La tabla `public.books` ya admite:

| Columna CSV | Columna Supabase | Notas |
|---|---|---|
| `titulo` | `title` | Obligatorio |
| `autor` | `author` | Puede ir vacío |
| `isbn` | `isbn` | 10/13 dígitos; único si no es nulo |
| `editorial` | `publisher` | Texto |
| `precio` | `price` | Numérico; opcional; no se muestra si no se quiere |
| `stock` | `stock` | Entero; opcional; no se muestra en la web pública |
| `estanteria` | `list_id` | Se resuelve por slug o nombre |
| `nota` | `note` | Dos líneas máximo |
| `disponibilidad` | `availability` | `consultar`, `disponible`, `agotado` |
| `portada_url` | `cover_url` | URL pública de Storage o externa |
| `destacado` | `featured` | `sí/no`, `true/false`, `1/0` |
| `orden` | `sort_order` | Entero |
| `activo` | `active` | `sí/no` |
| — | `source` | `csv` en importaciones |
| — | `external_id` | Referencia del fichero/proveedor |

## 6. Vías de alimentación

### A. CSV/Excel → script (recomendada para libros)

Flujo:

1. Kike exporta o rellena la plantilla `supabase/imports/books.example.csv`.
2. Se revisa el CSV (columnas, ISBN, acentos, precios).
3. Se ejecuta en seco:

```bash
npm run import:books -- --file supabase/imports/mis-libros.csv --dry-run
```

4. Se revisa el informe: filas válidas, errores, estanterías desconocidas.
5. Se importa de verdad:

```bash
npm run import:books -- --file supabase/imports/mis-libros.csv
```

6. El script registra el resultado en `public.data_imports` (solo admin).
7. Kike revisa en `/admin/libros` y desactiva lo que no quiera publicar.

Ventajas: repetible, auditable, sin tocar SQL. Límite: requiere una persona que prepare el CSV.

### B. Edición manual en el panel

Para servicios, novedades, reseñas, páginas legales y ajustes. Es la vía principal para el día a día. No requiere CSV.

### C. Catálogo del distribuidor (fase 2)

Si el proveedor ofrece CSV/FTP/API:

- descargar periódicamente;
- mapear ISBN, título, autor, editorial, precio y disponibilidad;
- importar solo novedades o cambios;
- no publicar automáticamente todo: mantener una lista de “destacados”.

Requiere conocer el proveedor y su formato. **Pendiente de estudiar.**

### D. TPV / ERP (fase 2)

Si el TPV permite exportar stock/precios:

- exportación programada (CSV o base de datos);
- mapeo por ISBN;
- actualización de `stock`, `price` y `availability`;
- auditoría en `data_imports`.

Riesgos: formatos cerrados, licencias, stock negativo, referencias duplicadas. **Pendiente de estudiar.**

### E. Google Business Profile

- Reseñas: copiar manualmente las que se quieran destacar (la API tiene límites y coste).
- Fotos: descargar las propias y subirlas a Storage.
- Horario y datos: edición manual en el panel y en Google.

No se hace scraping ni se automatiza la publicación de reseñas.

## 7. Fotos y Storage

- Bucket público `public-assets`.
- Rutas: `books/<isbn>.jpg`, `news/<slug>.jpg`, `site/hero.jpg`.
- Tamaño máximo recomendado: 5 MB; convertir a WebP/JPG optimizado.
- Validar MIME y extensión.
- No subir fotos con personas identificables sin permiso.

## 8. Validación, errores y rollback

El importador:

- valida cabeceras y tipos;
- normaliza ISBN, precios y booleanos;
- avisa de estanterías desconocidas;
- no escribe nada en `--dry-run`;
- procesa por lotes de 100;
- registra `rows_total`, `rows_ok`, `rows_error` y detalles en `data_imports`;
- devuelve código de salida 1 si hay errores.

Rollback:

- Los upserts no borran filas.
- Para deshacer una importación masiva, restaurar backup o desactivar por `source = 'csv'` y fecha.
- Antes de una importación grande, hacer backup.

## 9. Privacidad y legal

- Los CSV de clientes (consultas, pedidos) **no se suben al repo**.
- Los libros y precios son datos del negocio; se pueden versionar sin PII.
- Las consultas se quedan en Supabase; solo admin.
- Los backups van cifrados a un repo privado.
- La web pública no muestra stock, precio ni datos internos salvo decisión expresa.

## 10. Plan de trabajo propuesto

| Fase | Qué hacer | Responsable |
|---|---|---|
| 0 | Inventario: fuentes, formatos, volumen, frecuencia | Nosotros + Kike |
| 1 | Elegir 30–60 libros y 10–15 fotos | Kike |
| 2 | Rellenar plantilla CSV y revisar | Kike + nosotros |
| 3 | Importación en seco y corrección | Nosotros |
| 4 | Importación real y revisión en `/admin` | Nosotros + Kike |
| 5 | Formación para altas manuales | Nosotros |
| 6 | Estudiar TPV/distribuidor si hace falta | Nosotros |

## 11. Preguntas para Kike

- ¿Qué programa usa para vender/facturar? ¿Permite exportar?
- ¿Tiene un Excel de libros, novedades o libros de texto?
- ¿Trabaja con algún distribuidor que le pase catálogo?
- ¿Quiere publicar todo el catálogo o solo una selección?
- ¿Quiere mostrar precios? ¿Y disponibilidad?
- ¿Quién actualizaría el stock y cada cuánto?
- ¿Tiene fotos propias de la tienda y de las plumas?
- ¿Quiere que las consultas lleguen también por email?

## 12. Criterio de éxito

La alimentación de datos funciona si:

- Kike puede añadir un libro en menos de 2 minutos.
- Una importación de 100 libros tarda menos de 5 minutos y deja informe.
- No hay duplicados por ISBN.
- La web no muestra datos viejos como si fueran actuales.
- Se puede deshacer o desactivar una importación sin tocar SQL.
