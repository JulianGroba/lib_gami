"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { settingsInputSchema } from "@gami/core";
import { requireAdminAction } from "@/lib/auth";
import { nullableNum, nullableText, num, text } from "./utils";

export async function saveSettings(formData: FormData) {
  const session = await requireAdminAction();
  if (!session) redirect("/admin/login?error=sin-permisos");

  const parsed = settingsInputSchema.safeParse({
    businessName: text(formData, "businessName"),
    tagline: text(formData, "tagline"),
    description: text(formData, "description"),
    phone: text(formData, "phone"),
    whatsapp: text(formData, "whatsapp"),
    email: text(formData, "email"),
    addressLine: text(formData, "addressLine"),
    city: text(formData, "city"),
    postalCode: text(formData, "postalCode"),
    province: text(formData, "province"),
    mapsUrl: text(formData, "mapsUrl"),
    latitude: nullableNum(formData, "latitude"),
    longitude: nullableNum(formData, "longitude"),
    instagramUrl: nullableText(formData, "instagramUrl"),
    googleRating: num(formData, "googleRating", 4.6),
    googleReviewCount: num(formData, "googleReviewCount", 26),
    openingHours: {
      weekdays: text(formData, "weekdays"),
      saturday: text(formData, "saturday"),
      sunday: text(formData, "sunday"),
      note: text(formData, "hoursNote"),
    },
    heroEyebrow: text(formData, "heroEyebrow"),
    heroTitle: text(formData, "heroTitle"),
    heroEmphasis: text(formData, "heroEmphasis"),
    heroLead: text(formData, "heroLead"),
  });

  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Datos no válidos";
    redirect(`/admin/ajustes?error=${encodeURIComponent(message)}`);
  }

  const payload = {
    business_name: parsed.data.businessName,
    tagline: parsed.data.tagline ?? "",
    description: parsed.data.description ?? "",
    phone: parsed.data.phone,
    whatsapp: parsed.data.whatsapp ?? "",
    email: parsed.data.email ?? "",
    address_line: parsed.data.addressLine,
    city: parsed.data.city,
    postal_code: parsed.data.postalCode,
    province: parsed.data.province,
    maps_url: parsed.data.mapsUrl,
    latitude: parsed.data.latitude ?? null,
    longitude: parsed.data.longitude ?? null,
    instagram_url: parsed.data.instagramUrl ?? null,
    google_rating: parsed.data.googleRating ?? 4.6,
    google_review_count: parsed.data.googleReviewCount ?? 26,
    opening_hours: parsed.data.openingHours,
    hero_eyebrow: parsed.data.heroEyebrow ?? "",
    hero_title: parsed.data.heroTitle ?? "",
    hero_emphasis: parsed.data.heroEmphasis ?? "",
    hero_lead: parsed.data.heroLead ?? "",
  };

  const { error } = await session.supabase
    .from("site_settings")
    .update(payload)
    .eq("id", 1);

  if (error) {
    redirect(`/admin/ajustes?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/");
  revalidatePath("/visitanos");
  revalidatePath("/admin/ajustes");
  redirect("/admin/ajustes?ok=1");
}
