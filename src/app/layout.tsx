import type { Metadata, Viewport } from "next";
import { Golos_Text } from "next/font/google";
import "./globals.css";
import { getOrder } from "@/entities/order/server";

const golos = Golos_Text({
  variable: "--font-golos",
  subsets: ["latin", "cyrillic"],
});

export async function generateMetadata(): Promise<Metadata> {
  const order = await getOrder();
  return {
    title: `Заявка № ${order.number} — Кабинет покупателя`,
    description: "Прототип кабинета покупателя: статус заявки, подобранные позиции, итог и счёт.",
    robots: { index: false, follow: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#f4f4f5",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className={`${golos.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-zinc-100 font-sans text-zinc-900">
        {children}
      </body>
    </html>
  );
}
