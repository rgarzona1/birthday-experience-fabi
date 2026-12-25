import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { PrivateLettersList } from "@/components/private-letters-list";
import { PrivateSignout } from "@/components/private-signout";
import { RecipientPasswordForm } from "@/components/recipient-password-form";
import { isAdmin } from "@/lib/private-access";

async function AdminContent() {
  if (!(await cookies()).has("birthday_admin") || !await isAdmin()) redirect("/admin");
  return (
    <>
      <SiteHeader />
      <main className="private-content">
        <header className="private-content-heading">
          <div><h1>Administrar recuerdos</h1><p>Las cartas nuevas aparecen automáticamente en el álbum.</p></div>
          <PrivateSignout admin />
        </header>
        <RecipientPasswordForm />
        <PrivateLettersList admin />
      </main>
    </>
  );
}

export default function AdminPanelPage() {
  return <Suspense fallback={<main className="private-page"><p>Cargando panel...</p></main>}><AdminContent /></Suspense>;
}
