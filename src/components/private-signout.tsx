"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function PrivateSignout({ admin = false }: { admin?: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function signOut() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(admin ? "/api/admin/logout" : "/api/private/logout", { method: "POST" });
      const data: { error?: string } = await response.json();
      if (!response.ok) throw new Error(data.error ?? "No se pudo cerrar la sesión.");
      router.replace(admin ? "/admin" : "/privado");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "No se pudo cerrar la sesión.");
      setBusy(false);
    }
  }

  return (
    <div>
      <button className="button button-outline" type="button" onClick={signOut} disabled={busy}>Cerrar sesión</button>
      {error && <p className="letter-error" role="alert">{error}</p>}
    </div>
  );
}
