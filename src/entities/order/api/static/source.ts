import type { OrderDto } from "../order.dto";
import orderJson from "./order.json";

/**
 * Статический источник: учебный order.json без правок.
 * Поставщика в JSON нет — он указан только в учебном счёте invoice-demo.pdf,
 * поэтому дополняется здесь, на границе с данными, а не в UI.
 */
export const staticOrderDto: OrderDto = {
  ...orderJson,
  supplier: {
    name: "ООО Учебный поставщик",
    shortName: "Учебный поставщик",
    note: "Вымышленная организация",
  },
};
