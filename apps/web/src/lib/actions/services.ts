"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { serviceInputSchema } from "@gami/core";
import { requireAdminAction } from "@/lib/auth";
import { bool, num, text } from "./utils";

export async function saveService(formData: FormData) {
  const session = await requireAdminAction();
  if (!session) redirect("/admin/login?error=sin-permisos");

  const id = text(formData, "id");
  const parsed = serviceInputSchema.safeParse({
    title: text(formData, "title"),
    description: text(formData, "description"),
    icon: text(formData, "icon", "book"),
    sortOrder: num(formData, "sortOrder"),
    active: bool(formData, "active", true),
  });

  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Datos no válidos";
    redirect(`/admin/servicios?error=${encodeURIComponent(message)}`);
  }

  const payload = {
    title: parsed.data.title,
    description: parsed.data.description,
    icon: parsed.data.icon ?? "book",
    sort_order: parsed.data.sortOrder ?? 0,
    active: parsed.data.active ?? true,
  };

  const query = id
    ? session.supabase.from("services").update(payload).eq("id", id)
    : session.supabase.from("services").insert(payload);

  const { error } = await query;
  if (error) {
    redirect(`/admin/servicios?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/");
  revalidatePath("/servicios");
  revalidatePath("/admin/servicios");
  redirect("/admin/servicios?ok=1");
}
