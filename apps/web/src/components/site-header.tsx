import Link from "next/link";
import type { SiteSettings } from "@gami/core";
import { SiteNav } from "@/components/site-nav";

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  return (
    <header className="site-head">
      <div className="wrap head-inner">
        <Link className="brand" href="/" aria-label="Librería Gami, inicio">
          <span className="brand-mark" aria-hidden="true">
            G
          </span>
          <span>
            <span className="brand-name">Gami</span>
            <span className="brand-sub">Papelería · Librería</span>
          </span>
        </Link>
        <SiteNav phone={settings.phone} />
      </div>
    </header>
  );
}
