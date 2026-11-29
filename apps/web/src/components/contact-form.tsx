"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { submitInquiry, type InquiryState } from "@/lib/actions/inquiries";

const initialState: InquiryState = { status: "idle", message: "" };

export function ContactForm({
  defaultQuery = "",
  configured,
  phone,
}: {
  defaultQuery?: string;
  configured: boolean;
  phone: string;
}) {
  const [state, action, pending] = useActionState(submitInquiry, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "ok") formRef.current?.reset();
  }, [state.status]);

  return (
    <form ref={formRef} action={action} aria-busy={pending}>
      {!configured ? (
        <p className="notice" style={{ marginBottom: 14 }}>
          Formulario en modo demo: configura Supabase para recibir consultas reales. Mientras
          tanto, puedes llamar al {phone}.
        </p>
      ) : null}

      {state.status !== "idle" ? (
        <p
          className={state.status === "ok" ? "form-status form-status--ok" : "form-status form-status--error"}
          role="status"
        >
          {state.message}
        </p>
      ) : null}

      <div className="field-row">
        <div className="field">
          <label htmlFor="name">Tu nombre *</label>
          <input id="name" name="name" type="text" autoComplete="name" required placeholder="Nombre y apellidos" />
        </div>
        <div className="field">
          <label htmlFor="contact">Teléfono o email *</label>
          <input id="contact" name="contact" type="text" autoComplete="tel" required placeholder="Para contestarte" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="query">¿Qué buscas? *</label>
        <input
          id="query"
          name="query"
          type="text"
          required
          defaultValue={defaultQuery}
          placeholder="Título, autor, materia o regalo"
        />
      </div>
      <div className="field">
        <label htmlFor="message">Cuéntanos un poco más</label>
        <textarea
          id="message"
          name="message"
          placeholder="Edición, curso, plazo, si es para regalar…"
        />
      </div>

      <div className="sr-only" aria-hidden="true">
        <label htmlFor="website">No rellenar</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <label className="check">
        <input type="checkbox" name="consent" required />
        <span>
          He leído y acepto la{" "}
          <Link href="/legal/privacidad">política de privacidad</Link>. Usaremos tus datos solo para
          responderte.
        </span>
      </label>

      <button className="btn btn-wa" type="submit" style={{ width: "100%" }} disabled={pending || !configured}>
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4 0-.5.2-.7l.5-.6c.1-.2.1-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.4-.3.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.7 4.3 3.8.6.3 1.1.4 1.5.5.6.2 1.2.2 1.6.1.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2 0-.1-.2-.2-.4-.3Z" />
        </svg>
        {pending ? "Enviando…" : "Enviar consulta"}
      </button>
      <p className="form-note">
        También puedes llamarnos al {phone}. Si prefieres pasarte, te esperamos en la librería.
      </p>
    </form>
  );
}
