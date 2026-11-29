import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ContactFloat } from "@/components/whatsapp-float";
import { getSiteSettings } from "@/lib/data";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const settings = await getSiteSettings();

  return (
    <>
      <SiteHeader settings={settings} />
      {children}
      <SiteFooter settings={settings} />
      <ContactFloat phone={settings.phone} whatsapp={settings.whatsapp} />
    </>
  );
}
