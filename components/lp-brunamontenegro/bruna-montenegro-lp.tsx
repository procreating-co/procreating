import Image from "next/image";
import type { ReactNode } from "react";
import {
  Check,
  ClipboardList,
  Clock,
  FileCheck2,
  Handshake,
  HeartPulse,
  Instagram,
  MapPin,
  MessagesSquare,
  ReceiptText,
  Scale,
  ShieldAlert,
} from "lucide-react";
import { ContactForm } from "./contact-form";
import { Faq } from "./faq";
import { MobileCta } from "./mobile-cta";
import { LpAnalytics } from "./lp-analytics";
import { LpHeader } from "./lp-header";
import { SobreVideo } from "./sobre-video";
import { ReelsCarousel, type Reel } from "./reels-carousel";
import { WhatsappFab, WhatsappGlyph, WHATSAPP_URL } from "./whatsapp-fab";

/**
 * `/lp/brunamontenegro` — Landing page da advogada Bruna Montenegro (Direito do Trabalho).
 * Reestruturação completa: tipografia Inter (escopada via `--bruna-sans`), paleta aprovada
 * (#10100F / #C6A781 / #F2EFE6 / #2B2925), 8 seções e formulário funcional (→ Supabase + Resend).
 * Servidor por padrão; só o formulário, o FAQ, o CTA mobile e a ponte de analytics são client.
 * Fotografias e logotipo originais preservados.
 */

const INK = "#10100F";
const GOLD = "#C6A781";

const ADDRESS = "R. Vig. José Inácio, 566 — Centro Histórico, Porto Alegre - RS, 90020-100";
const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("R. Vig. José Inácio, 566 - Centro Histórico, Porto Alegre - RS, 90020-100")}`;
const INSTAGRAM_URL = "https://www.instagram.com/brunamontenegro.adv";

const AREAS: { title: string; desc: string; icon: ReactNode }[] = [
  { title: "Assédio moral no trabalho", desc: "Humilhações, perseguições e situações de constrangimento no ambiente profissional.", icon: <ShieldAlert className="size-5" aria-hidden="true" /> },
  { title: "Doenças ocupacionais", desc: "Orientação sobre direitos relacionados a acidentes, burnout e adoecimento decorrente do trabalho.", icon: <HeartPulse className="size-5" aria-hidden="true" /> },
  { title: "Demissão e verbas rescisórias", desc: "Análise de verbas rescisórias e possíveis irregularidades no desligamento.", icon: <ReceiptText className="size-5" aria-hidden="true" /> },
  { title: "Jornada e adicionais", desc: "Horas extras, intervalos, adicional noturno, insalubridade e outros direitos relacionados à jornada de trabalho.", icon: <Clock className="size-5" aria-hidden="true" /> },
  { title: "Reconhecimento de vínculo", desc: "Orientação sobre relações de emprego sem registro formal em carteira.", icon: <FileCheck2 className="size-5" aria-hidden="true" /> },
  { title: "Acordos trabalhistas", desc: "Orientação jurídica em negociações e conflitos relacionados à relação de trabalho.", icon: <Handshake className="size-5" aria-hidden="true" /> },
];

const STEPS: { n: string; title: string; desc: string; icon: ReactNode }[] = [
  { n: "01", title: "Primeiro contato", desc: "Preencha o formulário com suas informações de contato.", icon: <ClipboardList className="size-6" aria-hidden="true" /> },
  { n: "02", title: "Compreensão do caso", desc: "Conversamos para entender sua situação profissional.", icon: <MessagesSquare className="size-6" aria-hidden="true" /> },
  { n: "03", title: "Orientação jurídica", desc: "Conheça seus direitos e os possíveis encaminhamentos.", icon: <Scale className="size-6" aria-hidden="true" /> },
];

const REELS: Reel[] = [
  { src: "/videos/bruna/04-4-bater-ponto.mp4", poster: "/lp/reels/04-4-bater-ponto.jpg", title: "Bater ponto" },
  { src: "/videos/bruna/05-5-diarista.mp4", poster: "/lp/reels/05-5-diarista.jpg", title: "Diarista" },
  { src: "/videos/bruna/05-7-anuncio.mp4", poster: "/lp/reels/05-7-anuncio.jpg", title: "Anúncio" },
];

const FAQ: { q: string; a: string }[] = [
  { q: "Como funciona o primeiro atendimento?", a: "O primeiro contato é realizado por meio do formulário. Após o recebimento das informações, entraremos em contato para compreender sua situação e informar os próximos passos." },
  { q: "Preciso estar trabalhando para buscar orientação jurídica?", a: "Não necessariamente. É possível buscar orientação durante ou após uma relação de trabalho, observados os prazos legais aplicáveis." },
  { q: "Trabalhei sem carteira assinada. Posso ter direitos?", a: "Sim. Dependendo das características da relação de trabalho, pode ser possível reconhecer o vínculo empregatício." },
  { q: "O atendimento pode ser realizado online?", a: "O atendimento pode ser realizado de forma online, conforme as condições e necessidades de cada caso." },
  { q: "Como são definidos os honorários?", a: "As condições são apresentadas individualmente, considerando as particularidades do serviço jurídico." },
  { q: "Minhas informações serão mantidas em sigilo?", a: "As informações recebidas são tratadas de acordo com os deveres profissionais de sigilo e a legislação aplicável à proteção de dados." },
];

function CtaGold({ href, location, children, size = "md" }: { href: string; location: string; children: ReactNode; size?: "md" | "lg" }) {
  const sizing =
    size === "lg"
      ? "min-h-[60px] w-full px-12 text-[17px] sm:w-auto sm:text-[18px]"
      : "min-h-[52px] px-7 text-[15px]";
  return (
    <a
      href={href}
      data-cta={location}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-[filter] hover:brightness-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6A781] ${sizing}`}
      style={{ backgroundColor: GOLD, color: INK }}
    >
      {children}
    </a>
  );
}

function Eyebrow({ children, tone = "gold" }: { children: ReactNode; tone?: "gold" }) {
  void tone;
  return <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-[#C6A781]">{children}</p>;
}

export function BrunaMontenegroLp() {
  const year = new Date().getFullYear();

  return (
    <div
      className="min-h-screen overflow-x-clip antialiased"
      style={{
        fontFamily: "var(--bruna-sans), ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif",
        backgroundColor: "#F2EFE6",
        color: INK,
      }}
    >
      <style>{`@media (prefers-reduced-motion:no-preference){html{scroll-behavior:smooth}}#contato,#areas,#sobre,#atendimento,#faq{scroll-margin-top:84px}`}</style>
      <LpAnalytics />

      {/* ───────────── 01 · HEADER ───────────── */}
      <LpHeader />

      <main>
        {/* ───────────── 02 · HERO ───────────── */}
        <section id="inicio" className="relative overflow-hidden bg-[#10100F] text-[#F2EFE6]">
          <div className="absolute inset-0">
            <Image
              src="/lp/bruna-hero.jpg"
              alt="Bruna Montenegro, advogada com atuação em Direito do Trabalho"
              fill
              priority
              sizes="100vw"
              className="object-cover object-[75%_34%] [filter:saturate(1.14)_brightness(1.08)_contrast(1.03)]"
            />
            {/* Overlays mais leves — a foto aparece mais viva e menos escurecida; o lado esquerdo
                mantém contraste só o necessário para o texto. */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#10100F]/95 via-[#10100F]/70 to-[#10100F]/25 lg:via-[#10100F]/55 lg:to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#10100F]/75 to-transparent lg:hidden" />
            {/* Fadeout do hero para o bloco preto de Áreas de atuação (transição suave). */}
            <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-[#10100F]" />
          </div>
          <div className="relative mx-auto max-w-[1200px] px-5 py-20 lg:px-8 lg:py-28">
            <div className="max-w-[600px]">
              <Eyebrow>Advogada Trabalhista · OAB/RS 100.993</Eyebrow>
              <h1 className="mt-5 text-[clamp(2rem,5vw,4rem)] font-semibold leading-[1.08] tracking-[-0.02em]">
                Seus direitos no trabalho merecem ser respeitados.
              </h1>
              <p className="mt-5 max-w-[520px] text-[clamp(1rem,1.3vw,1.125rem)] leading-relaxed text-[#F2EFE6]/80">
                Orientação jurídica para compreender seus direitos e esclarecer dúvidas sobre sua relação de trabalho.
              </p>
              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-[#F2EFE6]/75">
                <li className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full" style={{ backgroundColor: GOLD }} aria-hidden="true" />
                  Atendimento em todo o Brasil
                </li>
                <li className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full" style={{ backgroundColor: GOLD }} aria-hidden="true" />
                  Sigilo profissional
                </li>
              </ul>
              <div className="mt-8">
                <CtaGold href="#contato" location="hero" size="lg">
                  Entrar em contato
                </CtaGold>
              </div>
            </div>
          </div>
        </section>

        {/* ───────────── 03 · ÁREAS DE ATUAÇÃO ───────────── */}
        {/* Bloco preto: continua o preto do hero (o fadeout do hero funde os dois) e segue
            para o fundo claro do "Sobre". Cards no mesmo padrão escuro de "Como funciona". */}
        <section id="areas" className="bg-[#10100F] px-5 py-16 text-[#F2EFE6] lg:px-8 lg:py-24">
          <div className="mx-auto max-w-[1200px]">
            <Eyebrow>Direito do Trabalho</Eyebrow>
            <h2 className="mt-3 text-[clamp(1.75rem,3.5vw,2.75rem)] font-semibold tracking-[-0.01em] text-[#F2EFE6]">Áreas de atuação.</h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {AREAS.map((a) => (
                <div key={a.title} className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
                  <span className="flex size-10 items-center justify-center rounded-lg bg-white/[0.05] text-[#C6A781]">{a.icon}</span>
                  <h3 className="mt-4 text-[19px] font-semibold text-[#F2EFE6]">{a.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-[#F2EFE6]/65">{a.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ───────────── 04 · SOBRE ───────────── */}
        <section id="sobre" className="bg-[#FBFAF6] px-5 py-16 lg:px-8 lg:py-24">
          <div className="mx-auto grid max-w-[1200px] items-center gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
            <div className="relative mx-auto aspect-[9/16] w-full max-w-[340px] overflow-hidden rounded-2xl border border-[#10100F]/10 bg-[#10100F] lg:mx-0">
              <SobreVideo src="/videos/bruna/04-quem-sou-eu.mp4" poster="/lp/bruna.jpg" />
            </div>
            <div>
              <Eyebrow>Sobre</Eyebrow>
              <h2 className="mt-3 text-[clamp(1.75rem,3.5vw,2.75rem)] font-semibold tracking-[-0.01em] text-[#10100F]">Bruna Montenegro</h2>
              <p className="mt-2 text-[14px] uppercase tracking-[0.14em] text-[#2B2925]/55">
                Advogada com atuação em Direito do Trabalho · OAB/RS 100.993
              </p>
              <p className="mt-6 max-w-[560px] text-[16px] leading-[1.65] text-[#2B2925]/85">
                Meu trabalho é orientar trabalhadores na compreensão de seus direitos, oferecendo uma análise
                individualizada de cada situação e uma comunicação clara durante todas as etapas do atendimento.
              </p>
              <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                {["Atendimento individualizado", "Comunicação clara e acessível", "Acompanhamento jurídico", "Ética e sigilo profissional"].map((c) => (
                  <li key={c} className="flex items-start gap-2.5 text-[15px] text-[#2B2925]">
                    <Check className="mt-0.5 size-4 shrink-0 text-[#B08E62]" aria-hidden="true" />
                    {c}
                  </li>
                ))}
              </ul>
              <div className="mt-8">
                <CtaGold href="#contato" location="sobre">
                  Entrar em contato
                </CtaGold>
              </div>
            </div>
          </div>
        </section>

        {/* ───────────── 05 · COMO FUNCIONA O ATENDIMENTO ───────────── */}
        <section id="atendimento" className="bg-[#10100F] px-5 py-16 text-[#F2EFE6] lg:px-8 lg:py-20">
          <div className="mx-auto max-w-[1200px]">
            <Eyebrow>Atendimento Jurídico</Eyebrow>
            <h2 className="mt-3 text-[clamp(1.75rem,3.5vw,2.75rem)] font-semibold tracking-[-0.01em]">Como funciona o atendimento.</h2>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {STEPS.map((s) => (
                <div key={s.n} className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
                  <div className="flex items-center justify-between">
                    <span className="text-[14px] font-mono tracking-widest text-[#C6A781]">{s.n}</span>
                    <span className="text-[#C6A781]">{s.icon}</span>
                  </div>
                  <h3 className="mt-4 text-[18px] font-semibold">{s.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-[#F2EFE6]/65">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ───────────── 06 · FORMULÁRIO DE CONTATO ───────────── */}
        <section id="contato" className="bg-[#F2EFE6] px-5 py-16 lg:px-8 lg:py-24">
          <div className="mx-auto grid max-w-[1200px] gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <div>
              <Eyebrow>Contato</Eyebrow>
              <h2 className="mt-3 text-[clamp(1.75rem,3.5vw,2.75rem)] font-semibold tracking-[-0.01em] text-[#10100F]">
                Vamos conversar sobre sua situação?
              </h2>
              <p className="mt-4 max-w-[460px] text-[16px] leading-[1.6] text-[#2B2925]/80">
                Preencha as informações abaixo para que possamos entrar em contato com você.
              </p>
              <div className="mt-8 max-w-[440px] space-y-3 text-[14px] leading-relaxed text-[#2B2925]/70">
                <p>
                  Seus dados são utilizados apenas para o retorno deste contato, conforme o{" "}
                  <a href="/lp/brunamontenegro/privacidade" target="_blank" rel="noreferrer" className="font-medium underline decoration-[#C6A781] underline-offset-2">
                    aviso de privacidade
                  </a>
                  . O retorno é feito pelo WhatsApp informado.
                </p>
              </div>
            </div>
            <div className="rounded-2xl border border-[#10100F]/10 bg-white p-6 shadow-[0_1px_0_rgba(16,16,15,0.04)] sm:p-8">
              <ContactForm />
            </div>
          </div>
        </section>

        {/* ───────────── 07 · PERGUNTAS FREQUENTES ───────────── */}
        <section id="faq" className="bg-[#10100F] px-5 py-16 text-[#F2EFE6] lg:px-8 lg:py-24">
          <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[340px_1fr] lg:items-start lg:gap-16">
            <div className="lg:pt-2">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noreferrer"
                className="mb-5 inline-flex items-center gap-2.5 text-[15px] font-semibold text-[#F2EFE6] transition-colors hover:text-[#C6A781] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6A781]"
              >
                <Instagram className="size-5 text-[#C6A781]" aria-hidden="true" />
                Siga no Instagram
              </a>
              <ReelsCarousel items={REELS} />
            </div>
            <div>
              <Eyebrow>Dúvidas Frequentes</Eyebrow>
              <h2 className="mt-3 text-[clamp(1.75rem,3.5vw,2.75rem)] font-semibold tracking-[-0.01em] text-[#F2EFE6]">Perguntas comuns.</h2>
              <div className="mt-8 max-w-[760px]">
                <Faq items={FAQ} tone="dark" />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ───────────── 08 · RODAPÉ ───────────── */}
      <footer className="bg-[#0A0908] px-5 py-12 text-[#F2EFE6]/70 lg:px-8">
        <div className="mx-auto grid max-w-[1200px] gap-8 sm:grid-cols-3 sm:gap-12">
          {/* Coluna 1 */}
          <div>
            <Image src="/lp/bruna-logo.png" alt="Bruna Montenegro" width={1667} height={258} className="h-8 w-auto" />
            <p className="mt-4 text-[14px]">Advogada com atuação em Direito do Trabalho</p>
            <p className="mt-2 text-[13px] uppercase tracking-[0.14em] text-[#C6A781]">OAB/RS 100.993</p>
          </div>
          {/* Coluna 2 */}
          <nav className="flex flex-col gap-3 text-[14px]" aria-label="Contato">
            <a href={MAPS_URL} target="_blank" rel="noreferrer" className="flex items-start gap-2.5 hover:text-[#F2EFE6]">
              <MapPin className="mt-0.5 size-4 shrink-0 text-[#C6A781]" aria-hidden="true" />
              <span className="max-w-[260px]">{ADDRESS}</span>
            </a>
            <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2.5 hover:text-[#F2EFE6]">
              <Instagram className="size-4 shrink-0 text-[#C6A781]" aria-hidden="true" /> Instagram
            </a>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 hover:text-[#F2EFE6]">
              <WhatsappGlyph /> +55 51 9742-6063
            </a>
          </nav>
          {/* Coluna 3 */}
          <nav className="flex flex-col gap-3 text-[14px]" aria-label="Links">
            <a href="/lp/brunamontenegro/privacidade" className="hover:text-[#F2EFE6]">Política de privacidade</a>
            <a href="#contato" data-cta="footer" className="hover:text-[#F2EFE6]">Entrar em contato</a>
          </nav>
        </div>
        <div className="mx-auto mt-10 max-w-[1200px] border-t border-white/10 pt-6 text-[13px] text-[#F2EFE6]/40">
          © {year} Bruna Montenegro · Advogada Trabalhista. Todos os direitos reservados.
        </div>
      </footer>

      <MobileCta />
      <WhatsappFab />
    </div>
  );
}
