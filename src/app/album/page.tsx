import Image from "next/image";
import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { birthdayConfig } from "@/config/birthday";

const previewMessages = [
  { title: "Por los recuerdos", text: "Gracias por volver cada momento ordinario en una historia que vale la pena guardar." },
  { title: "Por la próxima etapa", text: "Que lleguen nuevos viajes, mejores cuentos y muchas razones para celebrar." },
  { title: "Con todo cariño", text: "Hoy celebramos tu historia y a todas las personas que la hacen posible." },
];

export default function AlbumPage() {
  return (
    <>
      <SiteHeader />
      <main className="album-page">
        <Link className="back-link" href="/privado">
          Cerrar álbum
        </Link>
        <header className="album-heading">
          <p className="eyebrow light"><span /> Vista de prueba sin protección</p>
          <h1>Los recuerdos de Fabiola</h1>
          <p>Estos mensajes son ejemplos; el álbum todavía no contiene recuerdos reales.</p>
        </header>
        <section className="album-grid" aria-label="Vista previa del álbum">
          <article className="album-hero-photo">
            <Image
              src={birthdayConfig.cardImage}
              alt="Tarjeta principal de los recuerdos"
              fill
              sizes="(max-width: 760px) 92vw, 44vw"
            />
          </article>
          {previewMessages.map((message, index) => (
            <article className={`album-message message-${index + 1}`} key={message.title}>
              <LockKeyhole size={16} aria-hidden="true" />
              <h2>{message.title}</h2>
              <p>{message.text}</p>
            </article>
          ))}
        </section>
      </main>
    </>
  );
}
