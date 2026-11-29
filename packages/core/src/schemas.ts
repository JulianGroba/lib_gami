import { z } from "zod";

export const availabilitySchema = z.enum(["consultar", "disponible", "agotado"]);
export const inquiryStatusSchema = z.enum(["new", "read", "answered", "archived"]);
export const profileRoleSchema = z.enum(["editor", "admin"]);

export const loginSchema = z.object({
  email: z.string().email("Correo no válido"),
  password: z.string().min(8, "Mínimo 8 caracteres"),
});

export const inquirySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Dinos tu nombre")
    .max(120, "Máximo 120 caracteres"),
  contact: z
    .string()
    .trim()
    .min(3, "Necesitamos un teléfono o email")
    .max(160, "Máximo 160 caracteres"),
  query: z
    .string()
    .trim()
    .min(2, "Cuéntanos qué buscas")
    .max(200, "Máximo 200 caracteres"),
  message: z.string().trim().max(2000, "Máximo 2000 caracteres").optional().default(""),
  consent: z.literal(true, { message: "Necesitamos tu consentimiento" }),
  website: z.string().max(0, "No rellenar").optional().default(""),
});

export const serviceInputSchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(2).max(600),
  icon: z.string().trim().max(40).optional().default("book"),
  sortOrder: z.coerce.number().int().min(0).max(999).optional().default(0),
  active: z.coerce.boolean().optional().default(true),
});

export const bookInputSchema = z.object({
  title: z.string().trim().min(1).max(160),
  author: z.string().trim().max(160).optional().default(""),
  isbn: z
    .string()
    .trim()
    .regex(/^[0-9Xx]{10,13}$/, "ISBN no válido")
    .nullable()
    .optional(),
  publisher: z.string().trim().max(160).optional().default(""),
  price: z.coerce.number().min(0).max(9999).nullable().optional(),
  stock: z.coerce.number().int().min(0).max(999999).nullable().optional(),
  listId: z.string().uuid().nullable().optional(),
  coverUrl: z.string().url("URL no válida").max(500).nullable().optional(),
  note: z.string().trim().max(400).optional().default(""),
  availability: availabilitySchema.optional().default("consultar"),
  featured: z.coerce.boolean().optional().default(false),
  sortOrder: z.coerce.number().int().min(0).max(999).optional().default(0),
  active: z.coerce.boolean().optional().default(true),
});

export const newsInputSchema = z.object({
  title: z.string().trim().min(2).max(160),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Solo minúsculas, números y guiones"),
  excerpt: z.string().trim().max(300).optional().default(""),
  body: z.string().trim().max(12000).optional().default(""),
  imageUrl: z.string().url("URL no válida").max(500).nullable().optional(),
  isPublished: z.coerce.boolean().optional().default(true),
  publishedAt: z.string().datetime().optional(),
});

export const reviewInputSchema = z.object({
  author: z.string().trim().min(2).max(120),
  rating: z.coerce.number().int().min(1).max(5),
  quote: z.string().trim().min(2).max(800),
  source: z.string().trim().max(80).optional().default("Google"),
  published: z.coerce.boolean().optional().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).optional().default(0),
});

export const legalPageInputSchema = z.object({
  slug: z.string().trim().min(2).max(80),
  title: z.string().trim().min(2).max(160),
  body: z.string().trim().min(2).max(30000),
});

export const openingHoursSchema = z.object({
  weekdays: z.string().trim().max(120).default(""),
  saturday: z.string().trim().max(120).default(""),
  sunday: z.string().trim().max(120).default(""),
  note: z.string().trim().max(300).default(""),
});

export const settingsInputSchema = z.object({
  businessName: z.string().trim().min(2).max(160),
  tagline: z.string().trim().max(160).optional().default(""),
  description: z.string().trim().max(600).optional().default(""),
  phone: z.string().trim().min(6).max(40),
  whatsapp: z.string().trim().max(40).optional().default(""),
  email: z.string().trim().email("Correo no válido").max(160).or(z.literal("")).default(""),
  addressLine: z.string().trim().min(2).max(200),
  city: z.string().trim().min(2).max(120),
  postalCode: z.string().trim().min(3).max(20),
  province: z.string().trim().min(2).max(120),
  mapsUrl: z.string().url("URL no válida").max(500),
  latitude: z.coerce.number().min(-90).max(90).nullable().optional(),
  longitude: z.coerce.number().min(-180).max(180).nullable().optional(),
  instagramUrl: z.string().url("URL no válida").max(500).or(z.literal("")).nullable().optional(),
  googleRating: z.coerce.number().min(0).max(5).optional().default(4.6),
  googleReviewCount: z.coerce.number().int().min(0).optional().default(26),
  openingHours: openingHoursSchema,
  heroEyebrow: z.string().trim().max(120).optional().default(""),
  heroTitle: z.string().trim().max(200).optional().default(""),
  heroEmphasis: z.string().trim().max(200).optional().default(""),
  heroLead: z.string().trim().max(600).optional().default(""),
});

export type InquiryInput = z.infer<typeof inquirySchema>;
export type ServiceInput = z.infer<typeof serviceInputSchema>;
export type BookInput = z.infer<typeof bookInputSchema>;
export type NewsInput = z.infer<typeof newsInputSchema>;
export type ReviewInput = z.infer<typeof reviewInputSchema>;
export type LegalPageInput = z.infer<typeof legalPageInputSchema>;
export type SettingsInput = z.infer<typeof settingsInputSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
