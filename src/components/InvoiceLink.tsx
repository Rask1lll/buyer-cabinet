import { Download } from "lucide-react";
import type { Invoice } from "@/lib/order";

interface InvoiceLinkProps {
  invoice: Invoice;
  variant?: "primary" | "secondary";
  className?: string;
}

const VARIANT_CLASSES = {
  primary: "bg-zinc-900 text-white hover:bg-zinc-700",
  secondary: "bg-white text-zinc-900 ring-1 ring-inset ring-zinc-300 hover:bg-zinc-50",
} as const;

/** Прямая ссылка на учебный PDF из public/: работает без JavaScript. */
export function InvoiceLink({ invoice, variant = "primary", className = "" }: InvoiceLinkProps) {
  return (
    <a
      href={invoice.url}
      download={`Счёт ${invoice.number}.pdf`}
      type="application/pdf"
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${VARIANT_CLASSES[variant]} ${className}`}
    >
      <Download aria-hidden="true" className="size-4" />
      Скачать счёт <span className="font-normal opacity-70">PDF</span>
    </a>
  );
}
