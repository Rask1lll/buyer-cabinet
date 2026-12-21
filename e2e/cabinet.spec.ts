import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const SCENARIOS = [
  {
    id: "received",
    title: "Заявка получена",
    headline: "Проверяем заявку",
    payment: "Счёт не выставлен",
  },
  {
    id: "matching",
    title: "Подбор товаров",
    headline: "Подобрано 9 из 10 позиций",
    payment: "Счёт не выставлен",
  },
  { id: "invoiced", title: "Счёт выставлен", headline: "Ожидаем оплату", payment: "Не оплачен" },
  { id: "assembly", title: "Комплектация", headline: "Комплектуем заказ", payment: "Оплачен" },
  { id: "shipped", title: "Отгружено", headline: "Товары из счёта отгружены", payment: "Оплачен" },
] as const;

const TOTAL = /131\s786\s₽/;
const PENDING_NAME = "Тройник DN160/110 45°";

const header = (page: Page) => page.getByRole("region", { name: /Заявка № 853933/ });
const positions = (page: Page) => page.getByRole("region", { name: /^Позиции/ });
const switcher = (page: Page) => page.getByLabel("Сценарий проверки");

test("корень открывает сценарий из учебных данных", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/scenarios\/invoiced$/);
  await expect(switcher(page)).toHaveValue("invoiced");
});

test("неизвестный сценарий отдаёт 404 с первого же запроса", async ({ page }, testInfo) => {
  // Уникальный адрес на каждый прогон: проверяем именно первый запрос, а не закэшированный ответ.
  const response = await page.goto(`/scenarios/missing-${testInfo.project.name}-${Date.now()}`);
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Страница не найдена" })).toBeVisible();
  await page.getByRole("link", { name: "Открыть заявку" }).click();
  await expect(page).toHaveURL(/\/scenarios\/invoiced$/);
});

for (const [index, scenario] of SCENARIOS.entries()) {
  test(`сценарий ${index + 1}: ${scenario.title}`, async ({ page }) => {
    await page.goto(`/scenarios/${scenario.id}`);
    await expect(page).toHaveTitle(`Заявка № 853933 — ${scenario.title}`);
    await expect(switcher(page)).toHaveValue(scenario.id);
    await expect(header(page).getByText(scenario.headline)).toBeVisible();
    await expect(header(page).getByText(scenario.payment, { exact: true })).toBeVisible();
    await expect(page.locator('[aria-current="step"]')).toHaveCount(1);
  });
}

test("переключатель меняет маршрут, «Назад» возвращает прежний сценарий", async ({ page }) => {
  await page.goto("/scenarios/invoiced");
  for (const scenario of SCENARIOS) {
    await switcher(page).selectOption(scenario.id);
    await expect(page).toHaveURL(new RegExp(`/scenarios/${scenario.id}$`));
    await expect(header(page).getByText(scenario.headline)).toBeVisible();
  }
  await page.goBack();
  await expect(page).toHaveURL(/\/scenarios\/assembly$/);
  await expect(switcher(page)).toHaveValue("assembly");
});

test("PDF счёта скачивается и совпадает с исходным файлом", async ({ page }) => {
  await page.goto("/scenarios/invoiced");
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("link", { name: /Скачать счёт PDF/ }).click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toBe("Счёт DEMO-853933.pdf");
  const downloaded = readFileSync(await download.path());
  const original = readFileSync("public/materials/invoice-demo.pdf");
  expect(downloaded.subarray(0, 5).toString()).toBe("%PDF-");
  expect(downloaded.equals(original)).toBe(true);
  await expect(page.getByText("Скачивание началось")).toBeVisible();
});

test("до выставления счёта кнопки скачивания нет", async ({ page }) => {
  for (const id of ["received", "matching"]) {
    await page.goto(`/scenarios/${id}`);
    await expect(page.getByRole("link", { name: /Скачать счёт/ })).toHaveCount(0);
  }
});

test("итог 131 786 ₽ за 9 из 10 позиций с пометкой о возможном изменении", async ({ page }) => {
  await page.goto("/scenarios/invoiced");
  await expect(header(page).getByText(TOTAL)).toBeVisible();
  await expect(header(page).getByText("итог может измениться")).toBeVisible();

  const footer = positions(page).getByText(/Итого за 9 из 10 позиций/);
  await expect(footer).toBeVisible();
  await expect(footer).toBeInViewport();
  await expect(positions(page).getByText(TOTAL).last()).toBeInViewport();
});

test("до подбора цены и итог не показываются", async ({ page }) => {
  await page.goto("/scenarios/received");
  await expect(page.getByText(TOTAL)).toHaveCount(0);
  await expect(
    positions(page).getByText("Цены и сумма появятся после подбора товаров"),
  ).toBeVisible();
});

test("необработанная позиция показана без нулевой цены", async ({ page, isMobile }) => {
  await page.goto("/scenarios/invoiced");
  const row = isMobile
    ? positions(page).getByRole("listitem").filter({ hasText: PENDING_NAME })
    : positions(page).getByRole("row").filter({ hasText: PENDING_NAME });

  await row.scrollIntoViewIfNeeded();
  await expect(row).toBeVisible();
  await expect(row.getByText("Подбираем у поставщиков")).toBeVisible();
  await expect(row).not.toContainText(/\b0\s?₽/);
  await expect(row).not.toContainText("₽");
});

test.describe("мобильная адаптация", () => {
  test.skip(({ isMobile }) => !isMobile, "только для мобильного проекта");

  for (const scenario of SCENARIOS) {
    test(`без горизонтальной прокрутки: ${scenario.title}`, async ({ page }) => {
      await page.goto(`/scenarios/${scenario.id}`);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test("позиции идут списком, таблица скрыта, переключатель и итог видны", async ({ page }) => {
    await page.goto("/scenarios/invoiced");
    await expect(positions(page).getByRole("table")).toBeHidden();
    await expect(positions(page).getByRole("listitem")).toHaveCount(10);
    await expect(switcher(page)).toBeInViewport();
    await expect(page.getByText(`Этап 3 из 5:`)).toBeVisible();
    // Итог прилипает к низу экрана, пока список позиций прокручивается.
    await expect(positions(page).getByText(/Итого за 9 из 10/)).toBeInViewport();
  });

  test("кнопка счёта на всю ширину и не меньше 40 px по высоте", async ({ page }) => {
    await page.goto("/scenarios/invoiced");
    const box = await page.getByRole("link", { name: /Скачать счёт PDF/ }).boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(40);
    expect(box?.width).toBeGreaterThan(page.viewportSize()!.width * 0.75);
  });
});

test.describe("десктоп", () => {
  test.skip(({ isMobile }) => isMobile, "только для десктопа");

  test("таблица разделяет запрошенное и предложенное, заголовки закреплены", async ({ page }) => {
    await page.goto("/scenarios/invoiced");
    const table = positions(page).getByRole("table");
    await expect(table.getByRole("columnheader", { name: "Запрошено" })).toBeVisible();
    await expect(table.getByRole("columnheader", { name: "Предложено поставщиком" })).toBeVisible();
    await expect(table.getByRole("row")).toHaveCount(11);

    const scroller = positions(page).getByRole("region", { name: "Список позиций" });
    await scroller.evaluate((el) => el.scrollTo(0, el.scrollHeight));
    await expect(table.getByRole("columnheader", { name: "Сумма" })).toBeInViewport();
  });
});
