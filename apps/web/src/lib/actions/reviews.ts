"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { reviewInputSchema } from "@gami/core";
import { requireAdminAction } from "@/lib/auth";
import { bool, num, text } from "./utils";

export async function saveReview(formData: FormData) {
  const session = await requireAdminAction();
  if (!session) redirect("/admin/login?error=sin-permisos");

  const id = text(formData, "id");
  const parsed = reviewInputSchema.safeParse({
    author: text(formData, "author"),
    rating: num(formData, "rating", 5),
    quote: text(formData, "quote"),
    source: text(formData, "source", "Google"),
    published: bool(formData, "published", true),
    sortOrder: num(formData, "sortOrder"),
  });

  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Datos no válidos";
    redirect(`/admin/resenas?error=${encodeURIComponent(message)}`);
  }

  const payload = {
    author: parsed.data.author,
    rating: parsed.data.rating,
    quote: parsed.data.quote,
    source: parsed.data.source ?? "Google",
    published: parsed.data.published ?? true,
    sort_order: parsed.data.sortOrder ?? 0,
  };

  const query = id
    ? session.supabase.from("reviews").update(payload).eq("id", id)
    : session.supabase.from("reviews").insert(payload);

  const { error } = await query;
  if (error) {
    redirect(`/admin/resenas?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/");
  revalidatePath("/admin/resenas");
  redirect("/admin/resenas?ok=1");
}
