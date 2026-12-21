import { CircleCheck, CircleDashed, Clock, type LucideIcon } from "lucide-react";
import type { PaymentStatus } from "../model/state";

const PAYMENT: Record<PaymentStatus, { label: string; icon: LucideIcon; color: string }> = {
  not_invoiced: { label: "Счёт не выставлен", icon: CircleDashed, color: "text-zinc-500" },
  unpaid: { label: "Не оплачен", icon: Clock, color: "text-amber-700" },
  paid: { label: "Оплачен", icon: CircleCheck, color: "text-emerald-700" },
};

/** Статус оплаты: иконка и подпись в цвете статуса. */
export function PaymentStatusLabel({ status }: { status: PaymentStatus }) {
  const { label, icon: Icon, color } = PAYMENT[status];
  return (
    <span
      className={`flex items-center gap-1.5 leading-7 font-medium transition-colors duration-300 ${color}`}
    >
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      {label}
    </span>
  );
}
