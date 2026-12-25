"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

type Letter = {
  id: string;
  senderName: string;
  relationship: string | null;
  message: string;
  status: string;
  createdAt: string;
  media: { id: string; type: string; url: string }[];
};
type LetterPage = { letters: Letter[]; total: number; offset: number; pageSize: number };

function LetterMedia({ letter }: { letter: Letter }) {
  if (letter.media.length === 0) return null;
  return (
    <div className="private-letter-media">
      {letter.media.map((media) => media.type.startsWith("image/") ? (
        <Image key={media.id} src={media.url} alt={`Recuerdo compartido por ${letter.senderName}`} width={480} height={360} unoptimized />
      ) : (
        <video key={media.id} src={media.url} controls playsInline preload="metadata" aria-label={`Video compartido por ${letter.senderName}`} />
      ))}
    </div>
  );
}

async function fetchLetters(admin: boolean, offset: number): Promise<LetterPage> {
  const response = await fetch(`${admin ? "/api/admin/letters" : "/api/private/letters"}?offset=${offset}`, { cache: "no-store" });
  if (!response.ok) {
    const result: { error?: string } = await response.json();
    throw new Error(result.error ?? "No se pudieron cargar los recuerdos.");
  }
  return response.json();
}

export function PrivateLettersList({ admin = false }: { admin?: boolean }) {
  const [offset, setOffset] = useState(0);
  const [page, setPage] = useState<LetterPage | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [selectedLetter, setSelectedLetter] = useState<Letter | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const envelopeRef = useRef<HTMLButtonElement | null>(null);
  const refreshRef = useRef<HTMLButtonElement>(null);

  function restoreEnvelopeFocus() {
    if (envelopeRef.current?.isConnected) envelopeRef.current.focus();
    else refreshRef.current?.focus();
  }

  const load = useCallback(async () => {
    try {
      const result = await fetchLetters(admin, offset);
      setPage(result);
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "No se pudieron cargar los recuerdos.");
    } finally {
      setLoading(false);
    }
  }, [admin, offset]);

  useEffect(() => {
    let active = true;
    void fetchLetters(admin, offset).then((result) => {
      if (active) { setPage(result); setError(""); }
    }).catch((reason: unknown) => {
      if (active) setError(reason instanceof Error ? reason.message : "No se pudieron cargar los recuerdos.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [admin, offset]);

  useEffect(() => {
    if (selectedLetter && dialogRef.current && !dialogRef.current.open) {
      dialogRef.current.showModal();
    }
  }, [selectedLetter]);

  async function openLetter(letter: Letter, envelope: HTMLButtonElement) {
    envelopeRef.current = envelope;
    setBusy(letter.id);
    setError("");
    try {
      const currentPage = await fetchLetters(false, offset);
      setPage(currentPage);
      const currentLetter = currentPage.letters.find((item) => item.id === letter.id);
      if (!currentLetter) {
        setError("Esta carta ya no está en esta página. Actualiza los recuerdos para volver a buscarla.");
        requestAnimationFrame(restoreEnvelopeFocus);
        return;
      }
      setSelectedLetter(currentLetter);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "No se pudo abrir la carta.");
      requestAnimationFrame(restoreEnvelopeFocus);
    } finally {
      setBusy("");
    }
  }

  async function changeLetter(letter: Letter, action: "archive" | "restore" | "delete") {
    if (action === "delete" && !window.confirm("¿Eliminar definitivamente esta carta y sus archivos? Esta acción no se puede deshacer.")) return;
    setBusy(letter.id);
    setError("");
    try {
      const response = await fetch(`/api/admin/letters/${letter.id}`, action === "delete" ? {
        method: "DELETE",
      } : {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: action === "archive" ? "archived" : "approved" }),
      });
      const result: { error?: string } = await response.json();
      if (!response.ok) throw new Error(result.error ?? "No se pudo actualizar el recuerdo.");
      if (action === "delete" && offset > 0 && page?.letters.length === 1) {
        setLoading(true);
        setOffset(Math.max(0, offset - page.pageSize));
      } else {
        setLoading(true);
        await load();
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "No se pudo actualizar el recuerdo.");
    } finally {
      setBusy("");
    }
  }

  return (
    <section className="private-letters" aria-label={admin ? "Administrar recuerdos" : "Recuerdos"}>
      <div className="private-list-heading">
        <h2>{admin ? "Cartas recibidas" : "Tus cartas"}</h2>
        <button ref={refreshRef} className="button button-outline" type="button" onClick={() => { setLoading(true); void load(); }} disabled={loading || Boolean(busy)}>Actualizar</button>
      </div>
      {error && <p className="letter-error" role="alert">{error}</p>}
      {loading && <p role="status">Cargando recuerdos...</p>}
      {!loading && page?.letters.length === 0 && <p>Todavía no hay recuerdos para mostrar.</p>}
      {!admin && page && page.letters.length > 0 && <p className="recipient-instruction">Elige un sobre para abrir su carta.</p>}
      {!admin && busy && <p role="status">Abriendo carta...</p>}
      <div className={admin ? "private-letter-grid" : "recipient-envelope-grid"}>
        {page?.letters.map((letter) => (
          admin ? (
          <article className="private-letter" key={letter.id}>
            <header>
              <h3>{letter.senderName}</h3>
              {letter.relationship && <p>{letter.relationship}</p>}
              <time dateTime={letter.createdAt}>{new Intl.DateTimeFormat("es-SV", { dateStyle: "long", timeZone: "America/El_Salvador" }).format(new Date(letter.createdAt))}</time>
              <p>Estado: {letter.status === "approved" ? "visible" : letter.status === "archived" ? "archivado" : letter.status === "deleting" ? "eliminación pendiente" : letter.status}</p>
            </header>
            <p className="private-letter-message">{letter.message}</p>
            <LetterMedia letter={letter} />
            <div className="private-letter-actions">
              {letter.status !== "deleting" && <button className="button button-outline" type="button" disabled={Boolean(busy)} onClick={() => void changeLetter(letter, letter.status === "archived" ? "restore" : "archive")}>{letter.status === "archived" ? "Restaurar" : "Archivar"}</button>}
              <button className="button button-outline" type="button" disabled={Boolean(busy)} onClick={() => void changeLetter(letter, "delete")}>{letter.status === "deleting" ? "Reintentar eliminación" : "Eliminar"}</button>
            </div>
          </article>
          ) : (
            <button className="recipient-envelope" type="button" key={letter.id} disabled={loading || Boolean(busy)} onClick={(event) => void openLetter(letter, event.currentTarget)} aria-label={`Abrir carta de ${letter.senderName}`}>
              <span className="recipient-envelope-shape" aria-hidden="true">
                <span className="recipient-envelope-flap" />
                <span className="recipient-envelope-seal">F</span>
              </span>
              <span className="recipient-envelope-to">Una carta para ti</span>
              <span className="recipient-envelope-from">De {letter.senderName}</span>
            </button>
          )
        ))}
      </div>
      {!admin && (
        <dialog
          ref={dialogRef}
          className="recipient-letter-dialog"
          aria-labelledby="recipient-letter-title"
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              event.currentTarget.close();
            }
          }}
          onClose={() => {
            setSelectedLetter(null);
            restoreEnvelopeFocus();
          }}
        >
          {selectedLetter && (
            <>
              <button className="recipient-letter-close" type="button" aria-label="Cerrar carta" autoFocus onClick={() => dialogRef.current?.close()}>×</button>
              <article className="recipient-letter-paper">
                <p className="recipient-letter-greeting">Para Faby</p>
                <h2 id="recipient-letter-title">Con cariño, {selectedLetter.senderName}</h2>
                {selectedLetter.relationship && <p className="recipient-letter-relationship">{selectedLetter.relationship}</p>}
                <time dateTime={selectedLetter.createdAt}>{new Intl.DateTimeFormat("es-SV", { dateStyle: "long", timeZone: "America/El_Salvador" }).format(new Date(selectedLetter.createdAt))}</time>
                <p className="private-letter-message recipient-letter-message">{selectedLetter.message}</p>
                <LetterMedia letter={selectedLetter} />
              </article>
            </>
          )}
        </dialog>
      )}
      {page && page.total > page.pageSize && <nav className="private-pagination" aria-label="Páginas de recuerdos">
        <button className="button button-outline" type="button" disabled={offset === 0 || loading || Boolean(busy)} onClick={() => { setLoading(true); setOffset(Math.max(0, offset - page.pageSize)); }}>Anteriores</button>
        <span>{Math.min(offset + 1, page.total)}–{Math.min(offset + page.letters.length, page.total)} de {page.total}</span>
        <button className="button button-outline" type="button" disabled={offset + page.pageSize >= page.total || loading || Boolean(busy)} onClick={() => { setLoading(true); setOffset(offset + page.pageSize); }}>Siguientes</button>
      </nav>}
    </section>
  );
}
