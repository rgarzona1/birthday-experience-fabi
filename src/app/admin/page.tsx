import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { PrivateLogin } from "@/components/private-login";

export default function AdminPage() {
  return (
    <>
      <SiteHeader />
      <main className="private-page">
        <Link className="back-link" href="/">Volver al inicio</Link>
        <section className="private-card">
          <div className="private-icon"><LockKeyhole size={24} aria-hidden="true" /></div>
          <h1>Administración</h1>
          <p>Accede con la cuenta autorizada para administrar los recuerdos.</p>
          <PrivateLogin admin />
        </section>
      </main>
    </>
  );
}
