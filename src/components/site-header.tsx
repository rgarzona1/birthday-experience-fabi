"use client";

import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link className="wordmark" href="/" aria-label="Ir al inicio">
        <span className="wordmark-mark" aria-hidden="true">F</span>
        <span>
          <small>Celebramos a</small>
          <strong>Fabiola</strong>
        </span>
      </Link>

      <nav className="header-actions" aria-label="Navegación principal">
        <Link className="button button-primary header-write" href="/felicitaciones">
          Escribir una carta
        </Link>
      </nav>
    </header>
  );
}
