import Image from "next/image";
import Link from "next/link";
import { CardEntrance } from "@/components/card-entrance";
import { CelebrationConfetti } from "@/components/celebration-confetti";
import { SiteHeader } from "@/components/site-header";

export default function Home() {
  return (
    <>
      <CelebrationConfetti />
      <SiteHeader />
      <main>
        <section className="hero section-shell" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">Faby turns twenty two!</p>
            <h1 id="hero-title">
              <span className="script-line hero-first-line">Older, Wiser &amp;</span>
              <span className="script-line hero-hotter">Hotter</span>
              <span className="script-line hero-first-line">than ever</span>
            </h1>
            <p className="hero-lead">
              Este pequeño rincón se llena con las palabras de quienes quieren celebrar a{" "}
              <strong>Faby</strong>. Deja aquí una carta para abrir cuando llegue el momento.
            </p>
            <div className="hero-actions">
              <Link className="button button-primary" href="/felicitaciones">
                Dejar un recuerdo
              </Link>
            </div>
            <div className="decoration-row hero-decoration" aria-hidden="true">
              <Image src="/images/hat.png" alt="" width={600} height={713} sizes="(max-width: 760px) 70px, 92px" />
            </div>
          </div>

          <div className="hero-card-column">
            <CardEntrance />
          </div>
        </section>

        <section className="nostalgia-section" id="nostalgia" aria-labelledby="nostalgia-title">
          <div className="nostalgia-postcard">
            <div className="nostalgia-card">
              <p className="nostalgia-kicker">For the love of</p>
              <h2 id="nostalgia-title">nostalgia</h2>
            </div>
            <div className="balloon-pair" role="img" aria-label="22">
              <Image src="/images/balloon-22-transparent.png" alt="" width={1024} height={1536} sizes="100px" />
              <Image src="/images/balloon-22-transparent.png" alt="" width={1024} height={1536} sizes="100px" />
            </div>
            <p>
              Cada foto guarda una etapa. Cada palabra vuelve al lugar exacto
              donde sucedió el recuerdo.
            </p>
          </div>
          <div className="decoration-row" aria-hidden="true">
            <Image className="decoration-larger" src="/images/confetti.png" alt="" width={637} height={643} sizes="(max-width: 760px) 82px, 108px" />
          </div>
        </section>

        <section className="brindis-section section-shell" aria-labelledby="brindis-title">
          <div className="brindis-card">
            <div className="brindis-copy">
              <h2 id="brindis-title">Cheers</h2>
              <p className="brindis-subtitle">por una nueva etapa</p>
              <p className="brindis-description">
                Brindemos por los recuerdos compartidos y por todos los momentos
                bonitos que están por venir.
              </p>
              <Link className="button button-primary" href="/felicitaciones">
                Deja tu brindis
              </Link>
            </div>
            <div className="toast-glasses">
              <Image
                src="/images/wine.png"
                alt="Dos copas de vino brindando"
                width={1414}
                height={2000}
                sizes="(max-width: 760px) 50vw, 420px"
              />
            </div>
          </div>
          <div className="decoration-row toast-decoration" aria-hidden="true">
            <Image className="decoration-larger" src="/images/champagne.png" alt="" width={686} height={812} sizes="(max-width: 760px) 82px, 108px" />
          </div>
        </section>

        <section className="wish-preview section-shell">
          <div className="wish-preview-copy">
            <p className="eyebrow">Para Fabiola</p>
            <h2>Una palabra que permanezca.</h2>
            <p>
              Comparte un recuerdo, una anécdota o unas palabras desde el corazón.
            </p>
            <Link className="button button-primary" href="/felicitaciones">
              Envía tu mensaje
            </Link>
          </div>
          <blockquote className="quote-card">
            <p>“Que esta nueva etapa conserve lo mejor de todo lo vivido.”</p>
            <cite>Una palabra para Fabiola</cite>
          </blockquote>
          <div className="decoration-row wish-decorations" aria-hidden="true">
            <Image src="/images/cake.png" alt="" width={635} height={667} sizes="(max-width: 760px) 70px, 92px" />
          </div>
        </section>
      </main>
    </>
  );
}
