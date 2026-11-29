"use server";

import { revalidatePath } from "next/cache";
import { inquirySchema, inquiryStatusSchema } from "@gami/core";
import { requireAdminAction } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { bool, text } from "./utils";

export interface InquiryState {
  status: "idle" | "ok" | "error";
  message: string;
}

export async function submitInquiry(
  _previous: InquiryState,
  formData: FormData
): Promise<InquiryState> {
  const parsed = inquirySchema.safeParse({
    name: text(formData, "name"),
    contact: text(formData, "contact"),
    query: text(formData, "query"),
    message: text(formData, "message"),
    consent: bool(formData, "consent"),
    website: text(formData, "website"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Revisa los datos del formulario.",
    };
  }

  // Honeypot: los bots rellenan el campo oculto. No insertamos.
  if (parsed.data.website) {
    return { status: "ok", message: "Consulta recibida. Te contestaremos pronto." };
  }

  if (!isSupabaseConfigured) {
    return {
      status: "error",
      message:
        "El formulario aún no está conectado a la base de datos. Configura Supabase para recibir consultas.",
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { status: "error", message: "No se pudo conectar con la base de datos." };
  }

  const { error } = await supabase.from("inquiries").insert({
    name: parsed.data.name,
    contact: parsed.data.contact,
    query: parsed.data.query,
    message: parsed.data.message ?? "",
    consent: true,
    status: "new",
    source: "web",
  });

  if (error) {
    console.error("submitInquiry:", error.message);
    return {
      status: "error",
      message: "No hemos podido enviar la consulta. Inténtalo de nuevo o llámanos.",
    };
  }

  revalidatePath("/admin/consultas");
  return {
    status: "ok",
    message: "Consulta recibida. Te contestaremos lo antes posible.",
  };
}

export async function updateInquiryStatus(formData: FormData) {
  const session = await requireAdminAction();
  if (!session) return;

  const id = text(formData, "id");
  const status = inquiryStatusSchema.safeParse(text(formData, "status"));
  if (!id || !status.success) return;

  const { error } = await session.supabase
    .from("inquiries")
    .update({ status: status.data })
    .eq("id", id);

  if (error) console.error("updateInquiryStatus:", error.message);

  revalidatePath("/admin/consultas");
  revalidatePath("/admin");
}
