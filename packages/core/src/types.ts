export const APP_NAME = "Gami";
export const BUSINESS_NAME = "Papelería Librería Gami";

export type Availability = "consultar" | "disponible" | "agotado";
export type InquiryStatus = "new" | "read" | "answered" | "archived";
export type ProfileRole = "editor" | "admin";

export interface OpeningHours {
  weekdays: string;
  saturday: string;
  sunday: string;
  note: string;
}

export interface SiteSettings {
  id: number;
  businessName: string;
  tagline: string;
  description: string;
  phone: string;
  whatsapp: string;
  email: string;
  addressLine: string;
  city: string;
  postalCode: string;
  province: string;
  mapsUrl: string;
  latitude: number | null;
  longitude: number | null;
  instagramUrl: string | null;
  googleRating: number;
  googleReviewCount: number;
  openingHours: OpeningHours;
  heroEyebrow: string;
  heroTitle: string;
  heroEmphasis: string;
  heroLead: string;
  updatedAt: string;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  icon: string;
  sortOrder: number;
  active: boolean;
}

export interface BookList {
  id: string;
  name: string;
  slug: string;
  description: string;
  color: string;
  sortOrder: number;
  active: boolean;
}

export interface Book {
  id: string;
  listId: string | null;
  listName?: string | null;
  title: string;
  author: string | null;
  isbn: string | null;
  publisher: string;
  price: number | null;
  stock: number | null;
  coverUrl: string | null;
  note: string;
  availability: Availability;
  featured: boolean;
  sortOrder: number;
  active: boolean;
  source: string;
  externalId: string | null;
  createdAt: string;
}

export interface NewsPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  imageUrl: string | null;
  publishedAt: string;
  isPublished: boolean;
  createdAt: string;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  quote: string;
  source: string;
  published: boolean;
  sortOrder: number;
}

export interface Inquiry {
  id: string;
  name: string;
  contact: string;
  query: string;
  message: string;
  status: InquiryStatus;
  consent: boolean;
  source: string;
  createdAt: string;
  updatedAt: string;
}

export interface LegalPage {
  slug: string;
  title: string;
  body: string;
  updatedAt: string;
}

export interface Profile {
  id: string;
  email: string;
  displayName: string;
  role: ProfileRole;
  createdAt: string;
}
