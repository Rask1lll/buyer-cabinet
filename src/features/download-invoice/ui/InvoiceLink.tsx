"use client";

import { Check, Download } from "lucide-react";
import { useEffect, useState } from "react";
import type { Invoice } from "@/entities/order";

interface InvoiceLinkProps {
  invoice: Invoice;
  variant?: "primary" | "secondary";
  className?: string;
}

const VARIANT_CLASSES = {
  primary: "bg-zinc-900 text-white hover:bg-zinc-700",
  secondary:
    "bg-white text-zinc-900 ring-1 ring-inset ring-zinc-300 hover:bg-zinc-50 hover:ring-zinc-400",
} as const;

/**
 * Прямая ссылка на учебный PDF из public/: скачивание работает и без JavaScript.
 * JS добавляет только короткое подтверждение после нажатия.
 */
export function InvoiceLink({ invoice, variant = "primary", className = "" }: InvoiceLinkProps) {
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!started) return;
    const timer = setTimeout(() => setStarted(false), 2000);
    return () => clearTimeout(timer);
  }, [started]);

  const Icon = started ? Check : Download;

  return (
    <a
      href={invoice.url}
      download={`Счёт ${invoice.number}.pdf`}
      type="application/pdf"
      onClick={() => setStarted(true)}
      className={`inline-flex h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 ${VARIANT_CLASSES[variant]} ${className}`}
    >
      <Icon
        key={String(started)}
        aria-hidden="true"
        className="size-4 motion-safe:animate-fade-in"
      />
      <span aria-live="polite">{started ? "Скачивание началось" : "Скачать счёт PDF"}</span>
    </a>
  );
}
