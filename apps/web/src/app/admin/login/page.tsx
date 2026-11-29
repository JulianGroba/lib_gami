import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { loginAction } from "@/lib/actions/auth";
import { getAdminSession } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Acceso al panel",
  robots: { index: false, follow: false },
};

const errors: Record<string, string> = {
  "sin-configurar": "Supabase no está configurado. Rellena .env.local con las claves públicas.",
  "sin-permisos": "Tu cuenta existe, pero no tiene rol de administración.",
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const [{ error }, session] = await Promise.all([searchParams, getAdminSession()]);

  if (session.state === "ok") redirect("/admin");

  const message = error ? errors[error] ?? decodeURIComponent(error) : null;

  return (
    <main className="admin-login">
      <div className="admin-login__card">
        <p className="kicker">Gami · Panel</p>
        <h1>Entra en la trastienda.</h1>
        <p>Gestiona libros, servicios, novedades y consultas de la librería.</p>

        {!isSupabaseConfigured ? (
          <div className="notice" style={{ marginTop: 18 }}>
            <strong>Falta configurar Supabase.</strong>
            <br />
            Copia <code>.env.example</code> a <code>.env.local</code> y rellena
            <code> NEXT_PUBLIC_SUPABASE_URL</code> y <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>.
          </div>
        ) : null}

        {message ? (
          <p className="form-status form-status--error" role="alert" style={{ marginTop: 16 }}>
            {message}
          </p>
        ) : null}

        <form action={loginAction}>
          <div className="field">
            <label htmlFor="email">Correo</label>
            <input id="email" name="email" type="email" autoComplete="email" required />
          </div>
          <div className="field" style={{ marginTop: 12 }}>
            <label htmlFor="password">Contraseña</label>
            <input id="password" name="password" type="password" autoComplete="current-password" required minLength={8} />
          </div>
          <button className="btn btn-primary" type="submit" disabled={!isSupabaseConfigured} style={{ marginTop: 18 }}>
            Entrar
          </button>
        </form>

        <p className="small muted" style={{ marginTop: 18 }}>
          Acceso solo para administración. Si no tienes cuenta, pídesela a quien gestione la web.
        </p>
        <p className="small" style={{ marginTop: 10 }}>
          <Link href="/" style={{ textDecoration: "underline" }}>← Volver a la web</Link>
        </p>
      </div>
    </main>
  );
}
