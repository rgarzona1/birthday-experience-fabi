"use client";

import Image from "next/image";
import Link from "next/link";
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

export function WishForm() {
  const [name, setName] = useState("");
  const [relationship, setRelationship] = useState("");
  const [message, setMessage] = useState("");
  const [media, setMedia] = useState<SelectedMedia[]>([]);
  const [error, setError] = useState("");
  const [completed, setCompleted] = useState(false);
  const mediaRef = useRef<SelectedMedia[]>([]);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    return () => {
      mediaRef.current.forEach(({ url }) => URL.revokeObjectURL(url));
    };
  }, []);

  function handleMediaChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;

    if (files.length > 5) {
      setError("Puedes seleccionar hasta 5 archivos a la vez.");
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
    URL.revokeObjectURL(mediaRef.current[index].url);
    const remaining = mediaRef.current.filter((_, itemIndex) => itemIndex !== index);
    mediaRef.current = remaining;
    setMedia(remaining);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || message.trim().length < 10) {
      setError("Escribe tu nombre y un mensaje de al menos 10 caracteres, sin contar espacios al inicio o al final.");
      return;
    }
    setError("");
    dialogRef.current?.showModal();
  }

  function finishDemo() {
    dialogRef.current?.close();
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
          <h2>Demostración completada</h2>
          <p>Tu carta y tus archivos no se enviaron ni se guardaron. El envío real se habilitará en una fase posterior.</p>
          <Link className="button button-outline" href="/">Volver al inicio</Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <form className="wish-form letter-form" onSubmit={handleSubmit}>
        <p className="letter-note">Una carta para Faby · Vista previa de prueba</p>

        <div className="letter-fields">
          <label>
            <span>Tu nombre <span aria-hidden="true">*</span></span>
            <input name="name" type="text" required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} placeholder="¿Cómo te llamas?" />
          </label>
          <label>
            <span>¿Qué relación tienes con Faby? <span className="optional">(opcional)</span></span>
            <input name="relationship" type="text" maxLength={100} value={relationship} onChange={(event) => setRelationship(event.target.value)} placeholder="Amistad, familia, trabajo..." />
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
            onChange={(event) => setMessage(event.target.value)}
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
              <small>Hasta 5 archivos para esta vista previa. Elegir otros reemplaza la selección.</small>
            </span>
            <span className="upload-action" aria-hidden="true">Elegir archivos</span>
            <input
              name="media"
              type="file"
              accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
              multiple
              onChange={handleMediaChange}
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

        {error && <p className="letter-error" role="alert">{error}</p>}
        <p className="letter-disclaimer">Esta es una demostración: tu carta y tus archivos no se envían ni se guardan.</p>
        <div className="letter-actions">
          <Link className="button button-outline" href="/">Cancelar</Link>
          <button className="button button-primary" type="submit">Ver mi carta</button>
        </div>
      </form>

      <dialog
        className="letter-dialog"
        ref={dialogRef}
        aria-labelledby="preview-title"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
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
          <p className="letter-disclaimer">Vista previa local: nada se enviará ni se guardará.</p>
          <div className="letter-actions">
            <button type="button" className="button button-outline" onClick={() => dialogRef.current?.close()}>Seguir editando</button>
            <button type="button" className="button button-primary" onClick={finishDemo}>Terminar demostración</button>
          </div>
        </div>
      </dialog>
    </>
  );
}
