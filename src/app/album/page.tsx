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
      <main className="private-content recipient-content">
        <header className="private-content-heading recipient-heading">
          <div><h1>For the love of nostalgia</h1><p>Las palabras no son suficientes, pero aqui estan algunas de las personas que te aman...</p></div>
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
