import { Cinzel } from "next/font/google";

// Cinzel — krój wzorowany na rzymskich kapitałach z inskrypcji (np. kolumna Trajana).
const roman = Cinzel({ subsets: ["latin"], weight: ["500"], display: "swap" });

export function Motto() {
  return (
    <figure className="my-2 flex items-center gap-3 text-center" lang="la">
      <span className="h-px flex-1 bg-line" aria-hidden />
      <blockquote className={`${roman.className} text-base tracking-[0.18em] text-muted sm:text-lg`}>
        EXTREMIS MALIS EXTREMA REMEDIA
      </blockquote>
      <span className="h-px flex-1 bg-line" aria-hidden />
    </figure>
  );
}
