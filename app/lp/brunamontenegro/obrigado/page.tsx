import type { Metadata } from "next";
import Link from "next/link";
import { Inter } from "next/font/google";
import { Check } from "lucide-react";
import { ConfirmTracking } from "@/components/lp-brunamontenegro/confirm-tracking";

/**
 * `/lp/brunamontenegro/obrigado` — confirmação de envio. Não indexável. A conversão (generate_lead)
 * é disparada no cliente apenas quando a chegada veio de um envio bem-sucedido (ver ConfirmTracking).
 */
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--bruna-sans", display: "swap" });

export const metadata: Metadata = {
  title: "Recebemos suas informações | Bruna Montenegro",
  description: "Confirmação de contato — Bruna Montenegro, Advocacia Trabalhista.",
  robots: { index: false, follow: false },
};

export default function ObrigadoPage() {
  return (
    <div
      className={`${inter.variable} flex min-h-[100svh] flex-col items-center justify-center px-6 py-16 text-center antialiased`}
      style={{
        fontFamily: "var(--bruna-sans), ui-sans-serif, system-ui, -apple-system, sans-serif",
        backgroundColor: "#F2EFE6",
        color: "#10100F",
      }}
    >
      <ConfirmTracking />
      <div className="w-full max-w-[480px]">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full border border-[#C6A781]/50 bg-[#C6A781]/15 text-[#A07F57]">
          <Check className="size-7" strokeWidth={2.4} aria-hidden="true" />
        </span>
        <h1 className="mt-7 text-[clamp(1.75rem,5vw,2.5rem)] font-semibold tracking-[-0.01em]">Recebemos suas informações.</h1>
        <p className="mx-auto mt-4 max-w-[420px] text-[16px] leading-[1.6] text-[#2B2925]/80">
          Obrigada pelo contato. Retornaremos pelo WhatsApp informado no formulário para conversar sobre sua situação.
        </p>
        <p className="mt-8 text-[13px] uppercase tracking-[0.14em] text-[#2B2925]/55">
          Bruna Montenegro — Advocacia Trabalhista
          <br />
          OAB/RS 100.993
        </p>
        <Link
          href="/lp/brunamontenegro"
          className="mt-10 inline-flex min-h-[48px] items-center justify-center rounded-lg border border-[#10100F]/15 px-6 text-[14px] font-medium text-[#10100F] transition-colors hover:border-[#10100F]/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6A781]"
        >
          Voltar à página inicial
        </Link>
      </div>
    </div>
  );
}
