import "server-only";

import type {
  Book,
  BookList,
  Inquiry,
  LegalPage,
  NewsPost,
  OpeningHours,
  Profile,
  Review,
  Service,
  SiteSettings,
} from "@gami/core";
import {
  fallbackBookLists,
  fallbackBooks,
  fallbackLegalPages,
  fallbackNews,
  fallbackReviews,
  fallbackServices,
  fallbackSiteSettings,
} from "@/lib/fallback";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type Relation<T> = T | T[] | null;

interface SiteSettingsRow {
  id: number;
  business_name: string;
  tagline: string;
  description: string;
  phone: string;
  whatsapp: string;
  email: string;
  address_line: string;
  city: string;
  postal_code: string;
  province: string;
  maps_url: string;
  latitude: number | null;
  longitude: number | null;
  instagram_url: string | null;
  google_rating: number;
  google_review_count: number;
  opening_hours: unknown;
  hero_eyebrow: string;
  hero_title: string;
  hero_emphasis: string;
  hero_lead: string;
  updated_at: string;
}

interface ServiceRow {
  id: string;
  title: string;
  description: string;
  icon: string;
  sort_order: number;
  active: boolean;
}

interface BookListRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  color: string;
  sort_order: number;
  active: boolean;
}

interface BookRow {
  id: string;
  list_id: string | null;
  title: string;
  author: string;
  isbn: string | null;
  publisher: string;
  price: number | null;
  stock: number | null;
  cover_url: string | null;
  note: string;
  availability: Book["availability"];
  featured: boolean;
  sort_order: number;
  active: boolean;
  source: string;
  external_id: string | null;
  created_at: string;
  book_lists: Relation<{ name: string }>;
}

interface NewsRow {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  image_url: string | null;
  published_at: string;
  is_published: boolean;
  created_at: string;
}

interface ReviewRow {
  id: string;
  author: string;
  rating: number;
  quote: string;
  source: string;
  published: boolean;
  sort_order: number;
}

interface InquiryRow {
  id: string;
  name: string;
  contact: string;
  query: string;
  message: string;
  status: Inquiry["status"];
  consent: boolean;
  source: string;
  created_at: string;
  updated_at: string;
}

interface LegalPageRow {
  slug: string;
  title: string;
  body: string;
  updated_at: string;
}

interface ProfileRow {
  id: string;
  email: string | null;
  display_name: string;
  role: Profile["role"];
  created_at: string;
}

interface ImportRow {
  id: string;
  entity: string;
  filename: string | null;
  rows_total: number;
  rows_ok: number;
  rows_error: number;
  status: "completed" | "partial" | "failed";
  created_at: string;
}

export interface DataImport {
  id: string;
  entity: string;
  filename: string | null;
  rowsTotal: number;
  rowsOk: number;
  rowsError: number;
  status: "completed" | "partial" | "failed";
  createdAt: string;
}

function mapSiteSettings(row: SiteSettingsRow): SiteSettings {
  const fallbackHours = fallbackSiteSettings.openingHours;
  const rawHours = (row.opening_hours ?? {}) as Partial<OpeningHours>;
  const openingHours: OpeningHours = {
    weekdays: rawHours.weekdays ?? fallbackHours.weekdays,
    saturday: rawHours.saturday ?? fallbackHours.saturday,
    sunday: rawHours.sunday ?? fallbackHours.sunday,
    note: rawHours.note ?? fallbackHours.note,
  };

  return {
    id: row.id,
    businessName: row.business_name,
    tagline: row.tagline,
    description: row.description,
    phone: row.phone,
    whatsapp: row.whatsapp,
    email: row.email,
    addressLine: row.address_line,
    city: row.city,
    postalCode: row.postal_code,
    province: row.province,
    mapsUrl: row.maps_url,
    latitude: row.latitude,
    longitude: row.longitude,
    instagramUrl: row.instagram_url,
    googleRating: row.google_rating,
    googleReviewCount: row.google_review_count,
    openingHours,
    heroEyebrow: row.hero_eyebrow,
    heroTitle: row.hero_title,
    heroEmphasis: row.hero_emphasis,
    heroLead: row.hero_lead,
    updatedAt: row.updated_at,
  };
}

function mapList(row: BookListRow): BookList {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    color: row.color,
    sortOrder: row.sort_order,
    active: row.active,
  };
}

function mapBook(row: BookRow): Book {
  const list = Array.isArray(row.book_lists) ? row.book_lists[0] : row.book_lists;
  return {
    id: row.id,
    listId: row.list_id,
    listName: list?.name ?? null,
    title: row.title,
    author: row.author || null,
    isbn: row.isbn,
    publisher: row.publisher,
    price: row.price,
    stock: row.stock,
    coverUrl: row.cover_url,
    note: row.note,
    availability: row.availability,
    featured: row.featured,
    sortOrder: row.sort_order,
    active: row.active,
    source: row.source,
    externalId: row.external_id,
    createdAt: row.created_at,
  };
}

function mapNews(row: NewsRow): NewsPost {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    body: row.body,
    imageUrl: row.image_url,
    publishedAt: row.published_at,
    isPublished: row.is_published,
    createdAt: row.created_at,
  };
}

function mapReview(row: ReviewRow): Review {
  return {
    id: row.id,
    author: row.author,
    rating: row.rating,
    quote: row.quote,
    source: row.source,
    published: row.published,
    sortOrder: row.sort_order,
  };
}

function mapInquiry(row: InquiryRow): Inquiry {
  return {
    id: row.id,
    name: row.name,
    contact: row.contact,
    query: row.query,
    message: row.message,
    status: row.status,
    consent: row.consent,
    source: row.source,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapLegal(row: LegalPageRow): LegalPage {
  return {
    slug: row.slug,
    title: row.title,
    body: row.body,
    updatedAt: row.updated_at,
  };
}

function mapProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    email: row.email ?? "",
    displayName: row.display_name,
    role: row.role,
    createdAt: row.created_at,
  };
}

// ------------------------------------------------------------
// Web pública
// ------------------------------------------------------------

export async function getSiteSettings(): Promise<SiteSettings> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return fallbackSiteSettings;

  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle<SiteSettingsRow>();

  if (error || !data) {
    if (error) console.error("getSiteSettings:", error.message);
    return fallbackSiteSettings;
  }
  return mapSiteSettings(data);
}

export async function getServices(): Promise<Service[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return fallbackServices;

  const { data, error } = await supabase
    .from("services")
    .select("id, title, description, icon, sort_order, active")
    .eq("active", true)
    .order("sort_order")
    .returns<ServiceRow[]>();

  if (error || !data) {
    if (error) console.error("getServices:", error.message);
    return fallbackServices;
  }
  return data.map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description,
    icon: row.icon,
    sortOrder: row.sort_order,
    active: row.active,
  }));
}

export async function getBookLists(): Promise<BookList[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return fallbackBookLists;

  const { data, error } = await supabase
    .from("book_lists")
    .select("id, name, slug, description, color, sort_order, active")
    .eq("active", true)
    .order("sort_order")
    .returns<BookListRow[]>();

  if (error || !data) {
    if (error) console.error("getBookLists:", error.message);
    return fallbackBookLists;
  }
  return data.map(mapList);
}

export async function getBooks(): Promise<Book[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return fallbackBooks;

  const { data, error } = await supabase
    .from("books")
    .select(
      "id, list_id, title, author, isbn, publisher, price, stock, cover_url, note, availability, featured, sort_order, active, source, external_id, created_at, book_lists(name)"
    )
    .eq("active", true)
    .order("featured", { ascending: false })
    .order("sort_order")
    .returns<BookRow[]>();

  if (error || !data) {
    if (error) console.error("getBooks:", error.message);
    return fallbackBooks;
  }
  return data.map(mapBook);
}

export async function getNews(): Promise<NewsPost[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return fallbackNews;

  const { data, error } = await supabase
    .from("news")
    .select("id, title, slug, excerpt, body, image_url, published_at, is_published, created_at")
    .eq("is_published", true)
    .lte("published_at", new Date().toISOString())
    .order("published_at", { ascending: false })
    .returns<NewsRow[]>();

  if (error || !data) {
    if (error) console.error("getNews:", error.message);
    return fallbackNews;
  }
  return data.map(mapNews);
}

export async function getNewsBySlug(slug: string): Promise<NewsPost | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return fallbackNews.find((post) => post.slug === slug) ?? null;

  const { data, error } = await supabase
    .from("news")
    .select("id, title, slug, excerpt, body, image_url, published_at, is_published, created_at")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle<NewsRow>();

  if (error) {
    console.error("getNewsBySlug:", error.message);
    return null;
  }
  return data ? mapNews(data) : null;
}

export async function getReviews(): Promise<Review[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return fallbackReviews;

  const { data, error } = await supabase
    .from("reviews")
    .select("id, author, rating, quote, source, published, sort_order")
    .eq("published", true)
    .order("sort_order")
    .returns<ReviewRow[]>();

  if (error || !data) {
    if (error) console.error("getReviews:", error.message);
    return fallbackReviews;
  }
  return data.map(mapReview);
}

export async function getLegalPage(slug: string): Promise<LegalPage | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return fallbackLegalPages[slug] ?? null;

  const { data, error } = await supabase
    .from("legal_pages")
    .select("slug, title, body, updated_at")
    .eq("slug", slug)
    .maybeSingle<LegalPageRow>();

  if (error) {
    console.error("getLegalPage:", error.message);
    return fallbackLegalPages[slug] ?? null;
  }
  return data ? mapLegal(data) : null;
}

// ------------------------------------------------------------
// Panel de administración
// ------------------------------------------------------------

export async function getAdminBooks(): Promise<Book[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("books")
    .select(
      "id, list_id, title, author, isbn, publisher, price, stock, cover_url, note, availability, featured, sort_order, active, source, external_id, created_at, book_lists(name)"
    )
    .order("active", { ascending: false })
    .order("sort_order")
    .returns<BookRow[]>();

  if (error) {
    console.error("getAdminBooks:", error.message);
    return [];
  }
  return data.map(mapBook);
}

export async function getAdminBook(id: string): Promise<Book | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("books")
    .select(
      "id, list_id, title, author, isbn, publisher, price, stock, cover_url, note, availability, featured, sort_order, active, source, external_id, created_at, book_lists(name)"
    )
    .eq("id", id)
    .maybeSingle<BookRow>();

  if (error) {
    console.error("getAdminBook:", error.message);
    return null;
  }
  return data ? mapBook(data) : null;
}

export async function getAdminServices(): Promise<Service[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("services")
    .select("id, title, description, icon, sort_order, active")
    .order("sort_order")
    .returns<ServiceRow[]>();

  if (error) {
    console.error("getAdminServices:", error.message);
    return [];
  }
  return data.map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description,
    icon: row.icon,
    sortOrder: row.sort_order,
    active: row.active,
  }));
}

export async function getAdminNews(): Promise<NewsPost[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("news")
    .select("id, title, slug, excerpt, body, image_url, published_at, is_published, created_at")
    .order("published_at", { ascending: false })
    .returns<NewsRow[]>();

  if (error) {
    console.error("getAdminNews:", error.message);
    return [];
  }
  return data.map(mapNews);
}

export async function getAdminNewsBySlug(slug: string): Promise<NewsPost | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("news")
    .select("id, title, slug, excerpt, body, image_url, published_at, is_published, created_at")
    .eq("slug", slug)
    .maybeSingle<NewsRow>();

  if (error) {
    console.error("getAdminNewsBySlug:", error.message);
    return null;
  }
  return data ? mapNews(data) : null;
}

export async function getAdminReviews(): Promise<Review[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("reviews")
    .select("id, author, rating, quote, source, published, sort_order")
    .order("sort_order")
    .returns<ReviewRow[]>();

  if (error) {
    console.error("getAdminReviews:", error.message);
    return [];
  }
  return data.map(mapReview);
}

export async function getAdminInquiries(): Promise<Inquiry[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("inquiries")
    .select("id, name, contact, query, message, status, consent, source, created_at, updated_at")
    .order("created_at", { ascending: false })
    .returns<InquiryRow[]>();

  if (error) {
    console.error("getAdminInquiries:", error.message);
    return [];
  }
  return data.map(mapInquiry);
}

export async function getAdminLegalPages(): Promise<LegalPage[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("legal_pages")
    .select("slug, title, body, updated_at")
    .order("slug")
    .returns<LegalPageRow[]>();

  if (error) {
    console.error("getAdminLegalPages:", error.message);
    return [];
  }
  return data.map(mapLegal);
}

export async function getAdminProfiles(): Promise<Profile[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("profiles")
    .select("id, email, display_name, role, created_at")
    .order("created_at")
    .returns<ProfileRow[]>();

  if (error) {
    console.error("getAdminProfiles:", error.message);
    return [];
  }
  return data.map(mapProfile);
}

export async function getAdminImports(): Promise<DataImport[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("data_imports")
    .select("id, entity, filename, rows_total, rows_ok, rows_error, status, created_at")
    .order("created_at", { ascending: false })
    .limit(20)
    .returns<ImportRow[]>();

  if (error) {
    console.error("getAdminImports:", error.message);
    return [];
  }
  return data.map((row) => ({
    id: row.id,
    entity: row.entity,
    filename: row.filename,
    rowsTotal: row.rows_total,
    rowsOk: row.rows_ok,
    rowsError: row.rows_error,
    status: row.status,
    createdAt: row.created_at,
  }));
}

export async function getAdminStats(): Promise<{
  books: number;
  services: number;
  news: number;
  inquiries: number;
  newInquiries: number;
}> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { books: 0, services: 0, news: 0, inquiries: 0, newInquiries: 0 };
  }

  const [books, services, news, inquiries, newInquiries] = await Promise.all([
    supabase.from("books").select("*", { count: "exact", head: true }),
    supabase.from("services").select("*", { count: "exact", head: true }),
    supabase.from("news").select("*", { count: "exact", head: true }),
    supabase.from("inquiries").select("*", { count: "exact", head: true }),
    supabase.from("inquiries").select("*", { count: "exact", head: true }).eq("status", "new"),
  ]);

  return {
    books: books.count ?? 0,
    services: services.count ?? 0,
    news: news.count ?? 0,
    inquiries: inquiries.count ?? 0,
    newInquiries: newInquiries.count ?? 0,
  };
}
