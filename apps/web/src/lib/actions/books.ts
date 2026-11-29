"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { bookInputSchema } from "@gami/core";
import { requireAdminAction } from "@/lib/auth";
import { bool, nullableNum, nullableText, num, text } from "./utils";

export async function saveBook(formData: FormData) {
  const session = await requireAdminAction();
  if (!session) redirect("/admin/login?error=sin-permisos");

  const id = text(formData, "id");
  const parsed = bookInputSchema.safeParse({
    title: text(formData, "title"),
    author: text(formData, "author"),
    isbn: nullableText(formData, "isbn"),
    publisher: text(formData, "publisher"),
    price: nullableNum(formData, "price"),
    stock: nullableNum(formData, "stock"),
    listId: nullableText(formData, "listId"),
    coverUrl: nullableText(formData, "coverUrl"),
    note: text(formData, "note"),
    availability: text(formData, "availability", "consultar"),
    featured: bool(formData, "featured"),
    sortOrder: num(formData, "sortOrder"),
    active: bool(formData, "active", true),
  });

  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Datos no válidos";
    redirect(`/admin/libros/${id || "nuevo"}?error=${encodeURIComponent(message)}`);
  }

  const payload = {
    title: parsed.data.title,
    author: parsed.data.author ?? "",
    isbn: parsed.data.isbn ?? null,
    publisher: parsed.data.publisher ?? "",
    price: parsed.data.price ?? null,
    stock: parsed.data.stock ?? null,
    list_id: parsed.data.listId ?? null,
    cover_url: parsed.data.coverUrl ?? null,
    note: parsed.data.note ?? "",
    availability: parsed.data.availability ?? "consultar",
    featured: parsed.data.featured ?? false,
    sort_order: parsed.data.sortOrder ?? 0,
    active: parsed.data.active ?? true,
  };

  const query = id
    ? session.supabase.from("books").update(payload).eq("id", id)
    : session.supabase.from("books").insert({ ...payload, source: "manual" });

  const { error } = await query;
  if (error) {
    redirect(`/admin/libros/${id || "nuevo"}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/");
  revalidatePath("/libros");
  revalidatePath("/admin/libros");
  redirect("/admin/libros?ok=1");
}
