export const TABS = [{ key: "tazhiribe", title: "Тәжірибе" }, { key: "qatysushylar", title: "Қатысушылар" }, { key: "diagnostika", title: "Диагностика" }, { key: "bagalau", title: "Бағалау" }, { key: "analitika", title: "Аналитика" }, { key: "eksport", title: "Экспорт" }, { key: "kontent", title: "Контент" }] as const;
export type Tab = (typeof TABS)[number]["key"];
