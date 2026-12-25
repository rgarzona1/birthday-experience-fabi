"use client";

import { FormEvent, useState } from "react";

export function RecipientPasswordForm() {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (password !== confirmation) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/admin/recipient-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result: { error?: string } = await response.json();
      if (!response.ok) throw new Error(result.error ?? "No se pudo actualizar la contraseña.");
      setPassword("");
      setConfirmation("");
      setMessage("Contraseña actualizada. Las sesiones anteriores dejan de ser válidas.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "No se pudo actualizar la contraseña.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="private-form password-settings" onSubmit={submit}>
      <h2>Contraseña del álbum</h2>
      <p>Configura una contraseña de al menos 12 caracteres y compártela con Faby por un medio seguro.</p>
      <label><span>Nueva contraseña</span><input type="password" autoComplete="new-password" minLength={12} maxLength={256} required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
      <label><span>Confirmar contraseña</span><input type="password" autoComplete="new-password" minLength={12} maxLength={256} required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} /></label>
      {error && <p className="letter-error" role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      <button className="button button-primary" type="submit" disabled={busy}>{busy ? "Guardando..." : "Guardar contraseña"}</button>
    </form>
  );
}
