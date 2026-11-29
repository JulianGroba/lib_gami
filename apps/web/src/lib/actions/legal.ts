"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { legalPageInputSchema } from "@gami/core";
import { requireAdminAction } from "@/lib/auth";
import { text } from "./utils";

export async function saveLegalPage(formData: FormData) {
  const session = await requireAdminAction();
  if (!session) redirect("/admin/login?error=sin-permisos");

  const parsed = legalPageInputSchema.safeParse({
    slug: text(formData, "slug"),
    title: text(formData, "title"),
    body: text(formData, "body"),
  });

  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Datos no válidos";
    redirect(`/admin/legales?error=${encodeURIComponent(message)}`);
  }

  const { error } = await session.supabase
    .from("legal_pages")
    .update({ title: parsed.data.title, body: parsed.data.body })
    .eq("slug", parsed.data.slug);

  if (error) {
    redirect(`/admin/legales?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(`/legal/${parsed.data.slug}`);
  revalidatePath("/admin/legales");
  redirect("/admin/legales?ok=1");
}
