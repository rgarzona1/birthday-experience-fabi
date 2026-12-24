"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { LockKeyhole } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { birthdayConfig } from "@/config/birthday";

export default function PrivatePage() {
  const [unlocked, setUnlocked] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setUnlocked(true);
  }

  return (
    <>
      <SiteHeader />
      <main className="private-page">
        <Link className="back-link" href="/">
          Volver al inicio
        </Link>
        <section className="private-card">
          <div className="private-icon"><LockKeyhole size={24} aria-hidden="true" /></div>
          <p className="eyebrow"><span /> Experiencia privada</p>
          <h1>Para Fabiola.</h1>
          <p>
            La fecha de prueba es el 23 de diciembre de 2026, en la zona horaria
            de El Salvador. Esta pantalla todavía no verifica la fecha ni la contraseña.
          </p>
          {unlocked ? (
            <Link className="button button-primary" href="/album">
              Abrir el álbum
            </Link>
          ) : (
            <form className="private-form" onSubmit={handleSubmit}>
              <label>
                <span>Contraseña de prueba</span>
                <input type="password" required placeholder="Ingresa cualquier valor" />
              </label>
              <button className="button button-primary" type="submit">
                Ingresar
              </button>
            </form>
          )}
          <small className="testing-note">
            Prototipo sin protección: {birthdayConfig.revealTimezone} · {birthdayConfig.revealAt}
          </small>
        </section>
      </main>
    </>
  );
}
