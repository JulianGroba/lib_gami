import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { siteUrl } from "@/lib/env";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Librería Gami · Libros, papelería y plumas en Vigo",
    template: "%s · Librería Gami",
  },
  description:
    "Papelería y librería en el centro de Vigo. Libros, material escolar, plumas estilográficas y encargos. Rúa do Canceleiro, 9.",
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "Papelería Librería Gami",
    title: "Librería Gami · Vigo",
    description:
      "Libros, papelería y plumas estilográficas en el centro de Vigo. Si no lo tenemos, lo buscamos.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Librería Gami · Vigo",
    description:
      "Libros, papelería y plumas estilográficas en el centro de Vigo. Si no lo tenemos, lo buscamos.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#f7f2e8",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
