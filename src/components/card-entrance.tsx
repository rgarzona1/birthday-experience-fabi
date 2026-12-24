import Image from "next/image";
import { birthdayConfig } from "@/config/birthday";

export function CardEntrance() {
  return (
    <div className="card-stage">
      <Image
        className="birthday-card"
        src={birthdayConfig.cardImage}
        alt="Tarjeta de cumpleaños especial de Fabiola"
        width={1414}
        height={2100}
        priority
        sizes="(max-width: 760px) 88vw, 440px"
      />
    </div>
  );
}
