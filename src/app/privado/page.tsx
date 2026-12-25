import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { PrivateLogin } from "@/components/private-login";

export default function PrivatePage() {
  return (
    <>
      <SiteHeader />
      <main className="private-page">
        <Link className="back-link" href="/">Volver al inicio</Link>
        <section className="private-card">
          <div className="private-icon"><LockKeyhole size={24} aria-hidden="true" /></div>
          <h1>Para Fabiola.</h1>
          <p>Este álbum guarda las palabras y recuerdos de quienes celebran contigo. Ingresa la contraseña que te compartieron.</p>
          <PrivateLogin />
        </section>
      </main>
    </>
  );
}
