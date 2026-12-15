"use client";

import dynamic from "next/dynamic";

/**
 * Camadas usadas só depois de um clique (visualização do portfólio e agendamento):
 * carregam em um chunk próprio, depois da hidratação, fora do caminho crítico.
 * Até lá, os CTAs continuam sendo âncoras para #agendamento.
 */
export const LazyLightbox = dynamic(() => import("./gallery").then((m) => m.Lightbox), { ssr: false });
export const LazyBooking = dynamic(() => import("./booking").then((m) => m.Booking), { ssr: false });
