import { Suspense } from "react";
import { PX, WRAP } from "@/components/site-getesp/estilo";
import { Cancelar } from "@/components/site-getesp/cancelar";

export const metadata = { title: "Cancelar aviso de turma | GETESP", robots: { index: false, follow: false } };

export default function CancelarPage() {
  return (
    <div className={`${WRAP} ${PX} py-16 lg:py-24`}>
      <h1 className="ge-t ge-h2">Cancelar aviso de turma</h1>
      <Suspense>
        <Cancelar />
      </Suspense>
    </div>
  );
}
