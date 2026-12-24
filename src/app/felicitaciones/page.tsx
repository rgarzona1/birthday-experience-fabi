import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { WishForm } from "@/components/wish-form";

export default function WishesPage() {
  return (
    <>
      <SiteHeader />
      <main className="inner-page letter-page">
        <Link className="back-link" href="/">
          Volver al inicio
        </Link>
        <div className="inner-heading">
          <p className="eyebrow">Una palabra para Faby</p>
          <h1>Una carta <span>para recordar.</span></h1>
          <p>Comparte una anécdota, un deseo o un momento especial. También puedes acompañarlo con fotografías o videos.</p>
        </div>
        <WishForm />
      </main>
    </>
  );
}
