import { describe, expect, it } from "vitest";
import { formatPhone, mapsHref, slugify, telHref, truncate, whatsappHref } from "../format";

describe("formatPhone", () => {
  it("formatea un fijo español de 9 dígitos", () => {
    expect(formatPhone("986225292")).toBe("986 22 52 92");
  });

  it("deja intacto un valor no reconocido", () => {
    expect(formatPhone("+34 986 22 52 92")).toBe("+34 986 22 52 92");
  });
});

describe("telHref", () => {
  it("añade el prefijo de España", () => {
    expect(telHref("986 22 52 92")).toBe("tel:+34986225292");
  });
});

describe("whatsappHref", () => {
  it("codifica el mensaje", () => {
    expect(whatsappHref("986225292", "Hola, busco un libro")).toBe(
      "https://wa.me/34986225292?text=Hola%2C%20busco%20un%20libro"
    );
  });
});

describe("mapsHref", () => {
  it("codifica la dirección", () => {
    expect(mapsHref("Rúa do Canceleiro, 9, Vigo")).toContain(
      "query=R%C3%BAa%20do%20Canceleiro%2C%209%2C%20Vigo"
    );
  });
});

describe("slugify", () => {
  it("quita acentos y espacios", () => {
    expect(slugify("Firma de libros: Otoño 2026")).toBe("firma-de-libros-otono-2026");
  });
});

describe("truncate", () => {
  it("corta y añade elipsis", () => {
    expect(truncate("Una librería de barrio", 10)).toBe("Una libre…");
  });
});
