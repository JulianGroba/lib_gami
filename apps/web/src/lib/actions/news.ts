"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { newsInputSchema, slugify } from "@gami/core";
import { requireAdminAction } from "@/lib/auth";
import { bool, nullableText, text } from "./utils";

export async function saveNews(formData: FormData) {
  const session = await requireAdminAction();
  if (!session) redirect("/admin/login?error=sin-permisos");

  const id = text(formData, "id");
  const title = text(formData, "title");
  const slug = text(formData, "slug") || slugify(title);
  const publishedRaw = text(formData, "publishedAt");
  const publishedDate = publishedRaw ? new Date(publishedRaw) : new Date();

  if (Number.isNaN(publishedDate.getTime())) {
    redirect(`/admin/novedades/${id || "nuevo"}?error=${encodeURIComponent("Fecha no válida")}`);
  }

  const parsed = newsInputSchema.safeParse({
    title,
    slug,
    excerpt: text(formData, "excerpt"),
    body: text(formData, "body"),
    imageUrl: nullableText(formData, "imageUrl"),
    isPublished: bool(formData, "isPublished", true),
    publishedAt: publishedDate.toISOString(),
  });

  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Datos no válidos";
    redirect(`/admin/novedades/${id || "nuevo"}?error=${encodeURIComponent(message)}`);
  }

  const payload = {
    title: parsed.data.title,
    slug: parsed.data.slug,
    excerpt: parsed.data.excerpt ?? "",
    body: parsed.data.body ?? "",
    image_url: parsed.data.imageUrl ?? null,
    is_published: parsed.data.isPublished ?? true,
    published_at: parsed.data.publishedAt ?? new Date().toISOString(),
  };

  const query = id
    ? session.supabase.from("news").update(payload).eq("id", id)
    : session.supabase.from("news").insert(payload);

  const { error } = await query;
  if (error) {
    redirect(`/admin/novedades/${id || "nuevo"}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/");
  revalidatePath("/novedades");
  revalidatePath(`/novedades/${payload.slug}`);
  revalidatePath("/admin/novedades");
  redirect("/admin/novedades?ok=1");
}
