"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { EMPLOYMENT_OPTIONS, SUBJECT_OPTIONS } from "@/lib/brunamontenegro/schema";
import { normalizeBrPhone } from "@/lib/brunamontenegro/phone";
import { track } from "./track";

const GOLD = "#C6A781";
const INK = "#10100F";

type Fields = {
  full_name: string;
  whatsapp: string;
  location: string;
  employment_status: string;
  subject: string;
  privacy: boolean;
};

const EMPTY: Fields = { full_name: "", whatsapp: "", location: "", employment_status: "", subject: "", privacy: false };

/** Máscara BR progressiva: (00) 00000-0000 (ou 10 dígitos). */
function maskPhone(raw: string): string {
  const d = raw.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

const ALLOWED_UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
function readUtms(): Record<string, string> {
  const out: Record<string, string> = {};
  try {
    const sp = new URLSearchParams(window.location.search);
    for (const key of ALLOWED_UTM) {
      const v = sp.get(key);
      if (v) out[key.replace("utm_", "")] = v.replace(/[^\w.\- ]/g, "").slice(0, 200);
    }
  } catch {
    /* ignore */
  }
  return out;
}

export function ContactForm() {
  const router = useRouter();
  const uid = useId();
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "submitting">("idle");
  const [formError, setFormError] = useState<string | null>(null);
  const [live, setLive] = useState("");
  const startedRef = useRef(false);
  const honeypotRef = useRef<HTMLInputElement>(null);
  const [submissionId] = useState(() => (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`));
  const utmRef = useRef<Record<string, string>>({});
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    utmRef.current = readUtms();
  }, []);

  const onFirstInteraction = () => {
    if (!startedRef.current) {
      startedRef.current = true;
      track("form_start");
    }
  };

  const set = (k: keyof Fields, v: string | boolean) => {
    setFields((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: "" }));
  };

  function validate(f: Fields): Record<string, string> {
    const e: Record<string, string> = {};
    if (f.full_name.trim().length < 2) e.full_name = "Informe seu nome completo.";
    const phone = normalizeBrPhone(f.whatsapp);
    if (!phone.ok) e.whatsapp = phone.error;
    if (f.location.trim().length < 2) e.location = "Informe cidade e estado.";
    if (!f.privacy) e.privacy = "É necessário confirmar a ciência do aviso de privacidade.";
    return e;
  }

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (status === "submitting") return;
    setFormError(null);
    track("form_submit");

    const localErrors = validate(fields);
    if (Object.keys(localErrors).length > 0) {
      setErrors(localErrors);
      setLive("Há campos a corrigir no formulário.");
      const first = Object.keys(localErrors)[0];
      const el = formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`);
      el?.focus();
      return;
    }

    setStatus("submitting");
    setLive("Enviando suas informações.");
    try {
      const res = await fetch("/api/brunamontenegro/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fields.full_name.trim(),
          whatsapp: fields.whatsapp.trim(),
          location: fields.location.trim(),
          employment_status: fields.employment_status || undefined,
          subject: fields.subject || undefined,
          privacy_acknowledged: fields.privacy,
          submission_id: submissionId,
          company: honeypotRef.current?.value ?? "",
          utm: utmRef.current,
        }),
      });

      if (res.ok) {
        try {
          sessionStorage.setItem("bruna_lead_submitted", "1");
        } catch {
          /* sessionStorage indisponível — a confirmação ainda é exibida */
        }
        router.push("/lp/brunamontenegro/obrigado");
        return;
      }

      let payload: { message?: string; errors?: Record<string, string> } = {};
      try {
        payload = await res.json();
      } catch {
        /* resposta sem corpo */
      }
      if (res.status === 400 && payload.errors) {
        setErrors(payload.errors);
        setFormError(payload.message || "Confira os campos destacados.");
        setLive("Há campos a corrigir no formulário.");
        const first = Object.keys(payload.errors)[0];
        formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      } else {
        setFormError(payload.message || "Não foi possível enviar agora. Tente novamente em instantes.");
        setLive("Não foi possível enviar. Tente novamente.");
      }
      setStatus("idle");
    } catch {
      setFormError("Não conseguimos enviar suas informações. Verifique sua conexão e tente novamente.");
      setLive("Falha de conexão. Tente novamente.");
      setStatus("idle");
    }
  }

  const submitting = status === "submitting";
  const fieldErr = (k: string) => errors[k];

  const inputBase =
    "w-full rounded-lg border bg-white px-4 py-3 text-[16px] text-[#10100F] outline-none transition-colors placeholder:text-[#10100F]/35 focus:border-[#C6A781] focus:ring-2 focus:ring-[#C6A781]/30";
  const borderOk = "border-[#10100F]/15";
  const borderErr = "border-red-500/70";
  const labelCls = "mb-1.5 block text-[14px] font-medium text-[#10100F]";

  const errText = (k: string) =>
    fieldErr(k) ? (
      <p id={`${uid}-${k}-err`} className="mt-1.5 flex items-center gap-1.5 text-[13px] text-red-600">
        <span aria-hidden="true">⚠</span>
        {fieldErr(k)}
      </p>
    ) : null;

  const describedBy = (k: string) => (fieldErr(k) ? `${uid}-${k}-err` : undefined);

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="flex flex-col gap-5" aria-describedby={`${uid}-status`}>
      {/* Honeypot (oculto a humanos) */}
      <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden" style={{ position: "absolute" }}>
        <label htmlFor={`${uid}-company`}>Empresa</label>
        <input ref={honeypotRef} id={`${uid}-company`} name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {/* Nome */}
      <div>
        <label className={labelCls} htmlFor={`${uid}-full_name`}>
          Nome completo <span className="text-[#C6A781]">*</span>
        </label>
        <input
          id={`${uid}-full_name`}
          name="full_name"
          type="text"
          autoComplete="name"
          required
          value={fields.full_name}
          onFocus={onFirstInteraction}
          onChange={(e) => set("full_name", e.target.value)}
          aria-invalid={Boolean(fieldErr("full_name"))}
          aria-describedby={describedBy("full_name")}
          className={`${inputBase} ${fieldErr("full_name") ? borderErr : borderOk}`}
        />
        {errText("full_name")}
      </div>

      {/* WhatsApp + Cidade/estado */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelCls} htmlFor={`${uid}-whatsapp`}>
            WhatsApp <span className="text-[#C6A781]">*</span>
          </label>
          <input
            id={`${uid}-whatsapp`}
            name="whatsapp"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            required
            placeholder="(00) 00000-0000"
            value={fields.whatsapp}
            onFocus={onFirstInteraction}
            onChange={(e) => set("whatsapp", maskPhone(e.target.value))}
            aria-invalid={Boolean(fieldErr("whatsapp"))}
            aria-describedby={describedBy("whatsapp")}
            className={`${inputBase} ${fieldErr("whatsapp") ? borderErr : borderOk}`}
          />
          {errText("whatsapp")}
        </div>
        <div>
          <label className={labelCls} htmlFor={`${uid}-location`}>
            Cidade e estado <span className="text-[#C6A781]">*</span>
          </label>
          <input
            id={`${uid}-location`}
            name="location"
            type="text"
            autoComplete="address-level2"
            required
            placeholder="Ex.: Porto Alegre, RS"
            value={fields.location}
            onFocus={onFirstInteraction}
            onChange={(e) => set("location", e.target.value)}
            aria-invalid={Boolean(fieldErr("location"))}
            aria-describedby={describedBy("location")}
            className={`${inputBase} ${fieldErr("location") ? borderErr : borderOk}`}
          />
          {errText("location")}
        </div>
      </div>

      {/* Situação profissional (opcional) */}
      <div>
        <label className={labelCls} htmlFor={`${uid}-employment_status`}>
          Qual é sua situação profissional atual?
        </label>
        <select
          id={`${uid}-employment_status`}
          name="employment_status"
          value={fields.employment_status}
          onFocus={onFirstInteraction}
          onChange={(e) => set("employment_status", e.target.value)}
          className={`${inputBase} ${borderOk} appearance-none`}
        >
          <option value="">Selecione (opcional)</option>
          {EMPLOYMENT_OPTIONS.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </div>

      {/* Assunto (opcional) */}
      <div>
        <label className={labelCls} htmlFor={`${uid}-subject`}>
          Sobre qual assunto você deseja conversar?
        </label>
        <select
          id={`${uid}-subject`}
          name="subject"
          value={fields.subject}
          onFocus={onFirstInteraction}
          onChange={(e) => set("subject", e.target.value)}
          className={`${inputBase} ${borderOk} appearance-none`}
        >
          <option value="">Selecione (opcional)</option>
          {SUBJECT_OPTIONS.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </div>

      {/* Ciência do aviso de privacidade */}
      <div>
        <label className="flex cursor-pointer items-start gap-3 text-[14px] leading-relaxed text-[#2B2925]" htmlFor={`${uid}-privacy`}>
          <input
            id={`${uid}-privacy`}
            name="privacy"
            type="checkbox"
            checked={fields.privacy}
            onChange={(e) => set("privacy", e.target.checked)}
            aria-invalid={Boolean(fieldErr("privacy"))}
            aria-describedby={describedBy("privacy")}
            className="mt-0.5 size-5 shrink-0 accent-[#C6A781]"
          />
          <span>
            Li o{" "}
            <a href="/lp/brunamontenegro/privacidade" target="_blank" rel="noreferrer" className="font-medium underline decoration-[#C6A781] underline-offset-2">
              aviso de privacidade
            </a>{" "}
            e estou ciente de que meus dados serão utilizados para o retorno deste contato.
          </span>
        </label>
        {errText("privacy")}
      </div>

      {formError && (
        <p className="rounded-lg border border-red-500/40 bg-red-500/5 px-4 py-3 text-[14px] text-red-700" role="alert">
          {formError}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="mt-1 inline-flex min-h-[52px] items-center justify-center gap-2 rounded-lg px-6 text-[15px] font-semibold transition-[filter,transform] hover:brightness-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6A781] disabled:cursor-not-allowed disabled:opacity-80"
        style={{ backgroundColor: GOLD, color: INK }}
      >
        {submitting ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Enviando informações...
          </>
        ) : (
          "Enviar informações"
        )}
      </button>

      <p className="sr-only" role="status" aria-live="polite" id={`${uid}-status`}>
        {live}
      </p>
    </form>
  );
}
