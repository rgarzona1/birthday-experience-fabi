"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function PrivateLogin({ admin = false }: { admin?: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch(admin ? "/api/admin/login" : "/api/private/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(admin ? { email, password } : { password }),
      });
      const result: { error?: string } = await response.json();
      if (!response.ok) throw new Error(result.error ?? "No se pudo iniciar sesión.");
      setPassword("");
      router.push(admin ? "/admin/panel" : "/album");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "No se pudo iniciar sesión.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="private-form" onSubmit={submit}>
      {admin && (
        <label>
          <span>Correo de administrador</span>
          <input type="email" autoComplete="username" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
      )}
      <label>
        <span>Contraseña</span>
        <input type="password" autoComplete={admin ? "current-password" : "off"} required maxLength={256} value={password} onChange={(event) => setPassword(event.target.value)} />
      </label>
      {error && <p className="letter-error" role="alert">{error}</p>}
      <button className="button button-primary" type="submit" disabled={submitting}>
        {submitting ? "Verificando..." : "Ingresar"}
      </button>
    </form>
  );
}
