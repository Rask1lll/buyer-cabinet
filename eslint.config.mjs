import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/*
 * Архитектурные границы Feature-Sliced Design — встроенным правилом no-restricted-imports,
 * без дополнительных плагинов.
 * Слои сверху вниз: app → widgets → features → entities → shared.
 * Импортировать можно только нижележащие слои и только через Public API слайса.
 */
const LAYERS = ["app", "widgets", "features", "entities", "shared"];

const layerRule = (layer) => {
  const forbidden = LAYERS.slice(0, LAYERS.indexOf(layer));
  // Слайсы одного слоя не знают друг о друге (у app и shared слайсов нет).
  if (layer !== "app" && layer !== "shared") forbidden.push(layer);
  return forbidden.length === 0
    ? []
    : [
        {
          regex: `^@/(${forbidden.join("|")})(/|$)`,
          message: `Слой «${layer}» не может импортировать ${forbidden.join(", ")}: зависимости направлены только вниз (app → widgets → features → entities → shared), слайсы одного слоя изолированы.`,
        },
      ];
};

/** Public API: только индекс слайса и отдельная серверная точка входа сущности. */
const PUBLIC_API = [
  {
    regex: "^@/(widgets|features|entities)/[^/]+/(?!server$).+",
    message:
      "Импортируйте слайс через его Public API (@/layer/slice), а не внутренние файлы. Данные сущности — через @/entities/<slice>/server.",
  },
  {
    regex: "^@/shared/[^/]+/[^/]+/.+",
    message: "Импортируйте shared через Public API сегмента (например, @/shared/lib/format).",
  },
  {
    regex: "^(\\.\\./){2,}",
    message:
      "Относительный импорт не должен выходить за пределы слайса. Для других слайсов используйте алиас @/ и Public API.",
  },
];

/** Доступ к данным — только из слоя app: виджеты и фичи получают данные через props. */
const SERVER_ENTRY = {
  regex: "^@/entities/[^/]+/server$",
  message:
    "Источник данных подключается только в слое app (маршруты Next.js), остальные слои получают данные через props.",
};

/** Доменная логика, доступ к данным и утилиты не зависят от React и Next.js. */
const FRAMEWORK = {
  regex: "^(react|react-dom|next)(/|$)",
  message:
    "Сегменты model, api и lib — чистый TypeScript без React и Next.js: так их легко тестировать и переносить.",
};

const restrict = (patterns) => ({
  "no-restricted-imports": ["error", { patterns }],
});

const boundaries = LAYERS.flatMap((layer) => {
  const base = [...layerRule(layer), ...PUBLIC_API];
  const withServer = layer === "app" ? base : [...base, SERVER_ENTRY];
  return [
    {
      name: `fsd/${layer}`,
      files: layer === "app" ? ["src/app/**", "src/proxy.ts"] : [`src/${layer}/**`],
      rules: restrict(withServer),
    },
    {
      name: `fsd/${layer}/pure-segments`,
      files: [`src/${layer}/**/{model,api,lib}/**`],
      ignores: ["**/*.test.ts"],
      rules: restrict([...withServer, FRAMEWORK]),
    },
    {
      // Тестам можно собрать данные через серверную точку входа; остальные границы действуют.
      name: `fsd/${layer}/tests`,
      files: [`src/${layer}/**/*.test.ts`],
      rules: restrict(base),
    },
  ];
});

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  ...boundaries,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "playwright-report/**",
    "test-results/**",
  ]),
]);

export default eslintConfig;
