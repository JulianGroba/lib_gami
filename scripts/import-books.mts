/**
 * Importador CSV de libros para Gami.
 *
 * Uso:
 *   npm run import:books -- --file supabase/imports/mis-libros.csv --dry-run
 *   npm run import:books -- --file supabase/imports/mis-libros.csv
 *
 * Requiere NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY.
 * La service_role solo se usa en este script de servidor; nunca en la web.
 */
import { readFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { loadEnvFile } from "node:process";
import { parse } from "csv-parse/sync";
import { createClient } from "@supabase/supabase-js";
import { bookInputSchema } from "../packages/core/src/index";

try {
  loadEnvFile(".env.local");
} catch {
  // En CI o producción las variables llegan por el entorno.
}

type RawRow = Record<string, string | undefined>;

interface BookRow {
  title: string;
  author: string;
  isbn: string | null;
  publisher: string;
  price: number | null;
  stock: number | null;
  list_id: string | null;
  note: string;
  availability: "consultar" | "disponible" | "agotado";
  featured: boolean;
  sort_order: number;
  active: boolean;
  cover_url: string | null;
  source: string;
  external_id: string;
}

interface ImportError {
  row: number;
  title: string;
  message: string;
}

const args = process.argv.slice(2);
const fileArg = getArg("--file");
const dryRun = args.includes("--dry-run");
const limitArg = getArg("--limit");

if (!fileArg || args.includes("--help") || args.includes("-h")) {
  console.log(`
Importador de libros de Gami

  npm run import:books -- --file <ruta.csv> [--dry-run] [--limit N]

Opciones:
  --file    CSV de entrada (obligatorio)
  --dry-run Valida y muestra el informe sin escribir en Supabase
  --limit   Procesa solo las primeras N filas (para probar)

Columnas admitidas:
  titulo, autor, isbn, editorial, precio, stock, estanteria,
  nota, disponibilidad, portada_url, destacado, orden, activo
`);
  process.exit(0);
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
  console.error(
    "Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY. Copia .env.example a .env.local."
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const filePath = resolve(fileArg);
const filename = basename(filePath);

let raw: string;
try {
  raw = readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
} catch (error) {
  console.error(`No se pudo leer ${filePath}: ${error instanceof Error ? error.message : error}`);
  process.exit(1);
}

const delimiter = detectDelimiter(raw);
const records = parse(raw, {
  columns: true,
  skip_empty_lines: true,
  trim: true,
  delimiter,
  relax_column_count: true,
}) as RawRow[];

const rows = limitArg ? records.slice(0, Number(limitArg)) : records;

console.log(`Archivo: ${filename}`);
console.log(`Filas leídas: ${rows.length}${limitArg ? ` (límite ${limitArg})` : ""}`);
console.log(`Modo: ${dryRun ? "DRY-RUN (no escribe)" : "IMPORTACIÓN REAL"}`);

const { data: lists, error: listsError } = await supabase
  .from("book_lists")
  .select("id, name, slug");

if (listsError) {
  console.error(`No se pudieron leer las estanterías: ${listsError.message}`);
  process.exit(1);
}

const listMap = new Map<string, string>();
for (const list of lists ?? []) {
  listMap.set(normalizeKey(list.slug), list.id);
  listMap.set(normalizeKey(list.name), list.id);
}

const errors: ImportError[] = [];
const valid: BookRow[] = [];

rows.forEach((row, index) => {
  const rowNumber = index + 2; // +1 cabecera, +1 índice
  try {
    const title = clean(get(row, ["titulo", "título", "title"]));
    if (!title) throw new Error("Falta el título");

    const author = clean(get(row, ["autor", "author"]));
    const isbn = normalizeIsbn(get(row, ["isbn"]));
    const listName = clean(get(row, ["estanteria", "estantería", "categoria", "categoría", "list"]));
    const listId = listName ? listMap.get(normalizeKey(listName)) : null;

    if (listName && !listId) {
      throw new Error(`Estantería desconocida: "${listName}"`);
    }

    const data = {
      title,
      author,
      isbn,
      publisher: clean(get(row, ["editorial", "publisher"])),
      price: parseNumber(get(row, ["precio", "price"])),
      stock: parseInteger(get(row, ["stock", "uds", "unidades"])),
      listId,
      note: clean(get(row, ["nota", "note", "comentario"])),
      availability: parseAvailability(get(row, ["disponibilidad", "availability"])),
      featured: parseBoolean(get(row, ["destacado", "featured"])),
      sortOrder: parseInteger(get(row, ["orden", "sort_order"])) ?? 0,
      active: parseBoolean(get(row, ["activo", "active"]), true),
      coverUrl: clean(get(row, ["portada_url", "cover_url", "imagen", "image"])) || null,
    };

    const parsed = bookInputSchema.safeParse(data);
    if (!parsed.success) {
      throw new Error(parsed.error.issues.map((issue) => issue.message).join("; "));
    }

    valid.push({
      title: parsed.data.title,
      author: parsed.data.author ?? "",
      isbn: parsed.data.isbn ?? null,
      publisher: data.publisher,
      price: data.price,
      stock: data.stock,
      list_id: parsed.data.listId ?? null,
      note: parsed.data.note ?? "",
      availability: parsed.data.availability ?? "consultar",
      featured: parsed.data.featured ?? false,
      sort_order: parsed.data.sortOrder ?? 0,
      active: parsed.data.active ?? true,
      cover_url: parsed.data.coverUrl ?? null,
      source: "csv",
      external_id: `${filename}:${rowNumber}`,
    });
  } catch (error) {
    errors.push({
      row: rowNumber,
      title: clean(get(row, ["titulo", "título", "title"])) || "(sin título)",
      message: error instanceof Error ? error.message : String(error),
    });
  }
});

if (dryRun) {
  printSummary(valid.length, errors);
  if (errors.length) printErrors(errors);
  console.log("\nDry-run completado. No se ha escrito nada.");
  process.exitCode = errors.length ? 1 : 0;
} else {
  await runImport();
}

async function runImport() {

let rowsOk = 0;
const writeErrors: ImportError[] = [];

for (const batch of chunk(valid, 100)) {
  const withIsbn = batch.filter((row) => row.isbn);
  const withoutIsbn = batch.filter((row) => !row.isbn);

  if (withIsbn.length) {
    const { error } = await supabase.from("books").upsert(withIsbn, { onConflict: "isbn" });
    if (error) {
      writeErrors.push({
        row: 0,
        title: `${withIsbn.length} filas con ISBN`,
        message: error.message,
      });
    } else {
      rowsOk += withIsbn.length;
    }
  }

  if (withoutIsbn.length) {
    const { error } = await supabase
      .from("books")
      .upsert(withoutIsbn, { onConflict: "title,author" });
    if (error) {
      writeErrors.push({
        row: 0,
        title: `${withoutIsbn.length} filas sin ISBN`,
        message: error.message,
      });
    } else {
      rowsOk += withoutIsbn.length;
    }
  }
}

const allErrors = [...errors, ...writeErrors];
const status = allErrors.length === 0 ? "completed" : rowsOk > 0 ? "partial" : "failed";

const { error: logError } = await supabase.from("data_imports").insert({
  entity: "books",
  filename,
  rows_total: rows.length,
  rows_ok: rowsOk,
  rows_error: allErrors.length,
  status,
  details: {
    delimiter,
    dry_run: false,
    errors: allErrors.slice(0, 50),
  },
});

printSummary(rowsOk, allErrors);
if (allErrors.length) printErrors(allErrors);
if (logError) console.warn(`No se pudo registrar la importación: ${logError.message}`);

console.log(`\nEstado: ${status}. Filas escritas: ${rowsOk}.`);
process.exitCode = allErrors.length ? 1 : 0;
}

// ------------------------------------------------------------

function getArg(name: string): string | undefined {
  const index = args.indexOf(name);
  if (index === -1) return undefined;
  return args[index + 1];
}

function detectDelimiter(content: string): string {
  const firstLine = content.split(/\r?\n/, 1)[0] ?? "";
  const commas = (firstLine.match(/,/g) ?? []).length;
  const semicolons = (firstLine.match(/;/g) ?? []).length;
  return semicolons > commas ? ";" : ",";
}

function normalizeKey(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function get(row: RawRow, aliases: string[]): string | undefined {
  for (const alias of aliases) {
    const key = Object.keys(row).find((candidate) => normalizeKey(candidate) === normalizeKey(alias));
    if (key && row[key] != null && String(row[key]).trim() !== "") return String(row[key]);
  }
  return undefined;
}

function clean(value: string | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

function normalizeIsbn(value: string | undefined): string | null {
  const digits = (value ?? "").replace(/[^0-9Xx]/g, "").toUpperCase();
  if (!digits) return null;
  if (digits.length !== 10 && digits.length !== 13) {
    throw new Error(`ISBN no válido: "${value}" (debe tener 10 o 13 dígitos)`);
  }
  return digits;
}

function parseNumber(value: string | undefined): number | null {
  if (!value) return null;
  const normalized = value.replace(/[€\s]/g, "").replace(/\.(?=\d{3}(?:\D|$))/g, "").replace(",", ".");
  const number = Number(normalized);
  if (!Number.isFinite(number) || number < 0) {
    throw new Error(`Número no válido: "${value}"`);
  }
  return number;
}

function parseInteger(value: string | undefined): number | null {
  const number = parseNumber(value);
  if (number == null) return null;
  if (!Number.isInteger(number) || number < 0) throw new Error(`Entero no válido: "${value}"`);
  return number;
}

function parseBoolean(value: string | undefined, fallback = false): boolean {
  if (!value) return fallback;
  const normalized = normalizeKey(value);
  if (["si", "s", "true", "1", "yes", "y"].includes(normalized)) return true;
  if (["no", "n", "false", "0"].includes(normalized)) return false;
  throw new Error(`Booleano no válido: "${value}"`);
}

function parseAvailability(value: string | undefined): "consultar" | "disponible" | "agotado" {
  const normalized = normalizeKey(value ?? "consultar");
  if (normalized === "disponible") return "disponible";
  if (normalized === "agotado") return "agotado";
  return "consultar";
}

function chunk<T>(items: T[], size: number): T[][] {
  const result: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    result.push(items.slice(index, index + size));
  }
  return result;
}

function printSummary(ok: number, errors: ImportError[]): void {
  console.log(`\nVálidas: ${ok}`);
  console.log(`Errores: ${errors.length}`);
}

function printErrors(errors: ImportError[]): void {
  console.log("\nPrimeros errores:");
  for (const error of errors.slice(0, 15)) {
    console.log(`  fila ${error.row || "?"} · ${error.title} → ${error.message}`);
  }
  if (errors.length > 15) console.log(`  … y ${errors.length - 15} más`);
}
