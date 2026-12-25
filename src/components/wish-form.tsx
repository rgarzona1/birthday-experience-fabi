"use client";

import Image from "next/image";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import { Check, ImagePlus } from "lucide-react";

type SelectedMedia = {
  file: File;
  url: string;
};

const allowedTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);

const maxPhotoBytes = 15_000_000;
const maxVideoBytes = 50_000_000;
const maxTotalBytes = 100_000_000;

function getVideoDuration(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    const timeout = window.setTimeout(() => finish(), 15_000);

    function finish(duration?: number) {
      window.clearTimeout(timeout);
      video.removeAttribute("src");
      video.load();
      URL.revokeObjectURL(url);
      if (duration !== undefined && Number.isFinite(duration) && duration > 0) {
        resolve(duration);
      } else {
        reject(new Error("No se pudo verificar la duración del video."));
      }
    }

    video.preload = "metadata";
    video.onloadedmetadata = () => finish(video.duration);
    video.onerror = () => finish();
    video.src = url;
  });
}

export function WishForm() {
  const [name, setName] = useState("");
  const [relationship, setRelationship] = useState("");
  const [message, setMessage] = useState("");
  const [media, setMedia] = useState<SelectedMedia[]>([]);
  const [error, setError] = useState("");
  const [completed, setCompleted] = useState(false);
  const [checkingMedia, setCheckingMedia] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submissionStep, setSubmissionStep] = useState("");
  const mediaRef = useRef<SelectedMedia[]>([]);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const selectionRef = useRef(0);
  const idempotencyKeyRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      selectionRef.current += 1;
      mediaRef.current.forEach(({ url }) => URL.revokeObjectURL(url));
    };
  }, []);

  async function handleMediaChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;
    const selection = ++selectionRef.current;
    idempotencyKeyRef.current = null;
    setCheckingMedia(false);

    if (files.length > 5) {
      setError("Puedes seleccionar hasta 5 archivos a la vez.");
      return;
    }

    if (files.some((file) => file.size === 0 || file.size > (file.type.startsWith("image/") ? maxPhotoBytes : maxVideoBytes))) {
      setError("Las fotos deben pesar hasta 15 MB y los videos hasta 50 MB; no se aceptan archivos vacíos.");
      return;
    }

    if (files.reduce((total, file) => total + file.size, 0) > maxTotalBytes) {
      setError("Los archivos seleccionados no pueden superar 100 MB en total.");
      return;
    }

    setCheckingMedia(true);
    let durations: number[];
    try {
      durations = await Promise.all(files.filter((file) => file.type.startsWith("video/")).map(getVideoDuration));
    } catch {
      if (selection === selectionRef.current) {
        setCheckingMedia(false);
        setError("No se pudo verificar la duración de un video. Selecciona un archivo compatible.");
      }
      return;
    }
    if (selection !== selectionRef.current) return;
    setCheckingMedia(false);
    if (durations.some((duration) => duration > 60)) {
      setError("Cada video debe durar como máximo 60 segundos.");
      return;
    }

    if (files.some((file) => !allowedTypes.has(file.type))) {
      setError("Selecciona imágenes JPG, PNG o WebP, o videos MP4, WebM o MOV.");
      return;
    }

    mediaRef.current.forEach(({ url }) => URL.revokeObjectURL(url));
    const selected = files.map((file) => ({ file, url: URL.createObjectURL(file) }));
    mediaRef.current = selected;
    setMedia(selected);
    setError("");
  }

  function removeMedia(index: number) {
    idempotencyKeyRef.current = null;
    URL.revokeObjectURL(mediaRef.current[index].url);
    const remaining = mediaRef.current.filter((_, itemIndex) => itemIndex !== index);
    mediaRef.current = remaining;
    setMedia(remaining);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (checkingMedia) return;
    if (!name.trim() || message.trim().length < 10) {
      setError("Escribe tu nombre y un mensaje de al menos 10 caracteres, sin contar espacios al inicio o al final.");
      return;
    }
    setError("");
    dialogRef.current?.showModal();
  }

  function clearAttempt() {
    idempotencyKeyRef.current = null;
    setError("");
  }

  async function sendLetter() {
    if (submitting) return;
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) {
      setError("El envío todavía no está configurado. Intenta nuevamente más tarde.");
      return;
    }

    setSubmitting(true);
    setError("");
    idempotencyKeyRef.current ??= crypto.randomUUID();

    try {
      setSubmissionStep("Preparando el envío...");
      const intentResponse = await fetch("/api/letters/intents", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKeyRef.current,
        },
        body: JSON.stringify({
          name,
          relationship,
          message,
          files: media.map(({ file }) => ({ type: file.type, size: file.size })),
        }),
      });
      const intentData = await intentResponse.json() as {
        error?: string;
        completed?: boolean;
        intentId?: string;
        completionToken?: string;
        uploads?: Array<{ position: number; path: string; token: string }>;
      };
      if (!intentResponse.ok) throw new Error(intentData.error ?? "No se pudo preparar el envío.");
      if (intentData.completed) {
        finishSuccess();
        dialogRef.current?.close();
        return;
      }
      if (!intentData.intentId || !intentData.completionToken || !Array.isArray(intentData.uploads)) {
        throw new Error("La respuesta del servidor no es válida.");
      }

      const supabase = createClient(url, key, {
        auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
      });
      for (const upload of intentData.uploads) {
        const selected = media[upload.position];
        if (!selected) throw new Error("No se encontró uno de los archivos seleccionados.");
        setSubmissionStep(`Subiendo archivo ${upload.position + 1} de ${media.length}...`);
        const { error: uploadError } = await supabase.storage
          .from("letter-media")
          .uploadToSignedUrl(upload.path, upload.token, selected.file, {
            contentType: selected.file.type,
            upsert: false,
          });
        if (uploadError) throw new Error("No se pudo subir un archivo. Revisa tu conexión e inténtalo nuevamente.");
      }

      setSubmissionStep("Verificando archivos y guardando la carta...");
      const completeResponse = await fetch(`/api/letters/intents/${intentData.intentId}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completionToken: intentData.completionToken }),
      });
      const completeData = await completeResponse.json() as { error?: string; completed?: boolean };
      if (!completeResponse.ok || !completeData.completed) {
        throw new Error(completeData.error ?? "No se pudo completar el envío.");
      }

      finishSuccess();
      dialogRef.current?.close();
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "No se pudo completar el envío.");
    } finally {
      setSubmitting(false);
      setSubmissionStep("");
    }
  }

  function finishSuccess() {
    mediaRef.current.forEach(({ url }) => URL.revokeObjectURL(url));
    mediaRef.current = [];
    setMedia([]);
    setCompleted(true);
  }

  if (completed) {
    return (
      <div className="form-success" role="status">
        <span className="success-icon"><Check size={22} aria-hidden="true" /></span>
        <div>
          <h2>Tu carta fue enviada</h2>
          <p>Quedó guardada de forma privada para aparecer en el álbum cuando esté disponible.</p>
          <Link className="button button-outline" href="/">Volver al inicio</Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <form className="wish-form letter-form" onSubmit={handleSubmit}>
        <p className="letter-note">Una carta para Faby · Vista previa antes de enviar</p>

        <div className="letter-fields">
          <label>
            <span>Tu nombre <span aria-hidden="true">*</span></span>
            <input name="name" type="text" required maxLength={100} value={name} onChange={(event) => { setName(event.target.value); clearAttempt(); }} placeholder="¿Cómo te llamas?" />
          </label>
          <label>
            <span>¿Qué relación tienes con Faby? <span className="optional">(opcional)</span></span>
            <input name="relationship" type="text" maxLength={100} value={relationship} onChange={(event) => { setRelationship(event.target.value); clearAttempt(); }} placeholder="Amistad, familia, trabajo..." />
          </label>
        </div>

        <label>
          <span>Tu felicitación <span aria-hidden="true">*</span></span>
          <textarea
            name="message"
            required
            minLength={10}
            maxLength={2000}
            value={message}
            onChange={(event) => { setMessage(event.target.value); clearAttempt(); }}
            placeholder="Comparte un recuerdo, una anécdota o unas palabras desde el corazón..."
            aria-describedby="message-help"
          />
          <small id="message-help" className="letter-help">{message.length} / 2.000 caracteres</small>
        </label>

        <fieldset className="letter-media">
          <legend>Un recuerdo visual <span className="optional">(opcional)</span></legend>
          <label className="upload-control">
            <ImagePlus size={24} aria-hidden="true" />
            <span>
              <strong>Elegir fotografías o videos</strong>
              <small>Hasta 5 archivos: fotos de 15 MB, videos de 50 MB y 60 segundos; 100 MB en total. Elegir otros reemplaza la selección.</small>
            </span>
            <span className="upload-action" aria-hidden="true">Elegir archivos</span>
            <input
              name="media"
              type="file"
              accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
              multiple
              onChange={(event) => { clearAttempt(); void handleMediaChange(event); }}
            />
          </label>
          {media.length > 0 && (
            <ul className="selected-media" aria-label="Archivos seleccionados">
              {media.map(({ file }, index) => (
                <li key={`${file.name}-${index}`}>
                  <span>{file.name}</span>
                  <button type="button" onClick={() => removeMedia(index)} aria-label={`Quitar ${file.name}`}>Quitar</button>
                </li>
              ))}
            </ul>
          )}
        </fieldset>

        {checkingMedia && <p className="letter-disclaimer" role="status">Comprobando archivos...</p>}
        {error && <p className="letter-error" role="alert">{error}</p>}
        <p className="letter-disclaimer">Al enviar, tu carta quedará privada y aparecerá automáticamente en el álbum cuando esté disponible.</p>
        <div className="letter-actions">
          <Link className="button button-outline" href="/">Cancelar</Link>
          <button className="button button-primary" type="submit" disabled={checkingMedia}>Ver mi carta</button>
        </div>
      </form>

      <dialog
        className="letter-dialog"
        ref={dialogRef}
        aria-labelledby="preview-title"
        onKeyDown={(event) => {
          if (event.key === "Escape" && submitting) {
            event.preventDefault();
          } else if (event.key === "Escape") {
            event.preventDefault();
            dialogRef.current?.close();
          }
        }}
      >
        <div className="letter-dialog-inner">
          <p className="letter-preview-kicker">Una carta para Faby</p>
          <h2 id="preview-title">Así se verá tu recuerdo</h2>
          <article className="letter-preview">
            <p className="letter-preview-from">De <strong>{name.trim()}</strong>{relationship.trim() && ` · ${relationship.trim()}`}</p>
            <p className="letter-preview-message">{message.trim()}</p>
            {media.length > 0 && (
              <div className="letter-preview-media">
                {media.map(({ file, url }, index) => (
                  file.type.startsWith("image/") ? (
                    <Image key={`${file.name}-${index}`} src={url} alt={`Archivo seleccionado: ${file.name}`} width={480} height={360} unoptimized />
                  ) : (
                    <video key={`${file.name}-${index}`} src={url} controls preload="metadata" aria-label={`Video seleccionado: ${file.name}`} />
                  )
                ))}
              </div>
            )}
          </article>
          <p className="letter-disclaimer">Tu carta se guardará de forma privada y aparecerá en el álbum cuando esté disponible.</p>
          {submissionStep && <p className="letter-disclaimer" role="status">{submissionStep}</p>}
          {error && <p className="letter-error" role="alert">{error}</p>}
          <div className="letter-actions">
            <button type="button" className="button button-outline" disabled={submitting} onClick={() => { clearAttempt(); dialogRef.current?.close(); }}>Seguir editando</button>
            <button type="button" className="button button-primary" disabled={submitting || checkingMedia} onClick={sendLetter}>{submitting ? "Enviando..." : "Enviar carta"}</button>
          </div>
        </div>
      </dialog>
    </>
  );
}
