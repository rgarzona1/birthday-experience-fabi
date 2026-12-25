import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { PrivateLettersList } from "@/components/private-letters-list";
import { PrivateSignout } from "@/components/private-signout";
import { isRecipient } from "@/lib/private-access";

async function AlbumContent() {
  if (!(await cookies()).has("birthday_recipient") || !await isRecipient()) redirect("/privado");
  return (
    <>
      <SiteHeader />
      <main className="private-content">
        <header className="private-content-heading">
          <div><h1>Los recuerdos de Fabiola</h1><p>Un álbum lleno de palabras para ti.</p></div>
          <PrivateSignout />
        </header>
        <PrivateLettersList />
      </main>
    </>
  );
}

export default function AlbumPage() {
  return <Suspense fallback={<main className="private-page"><p>Cargando álbum...</p></main>}><AlbumContent /></Suspense>;
}
