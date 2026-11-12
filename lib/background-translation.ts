import { after } from "next/server";
import { translateCategoryName, translateDesign, translateSettings } from "./auto-translate";
import { updateStore } from "./store";
import { mergeTranslations } from "./translation-merge";
import type { Category, Design, SiteSettings, Store } from "./types";

function queueTranslation<T extends object>(
  saved: T,
  translate: (target: T) => Promise<void>,
  select: (store: Store) => T | undefined,
) {
  const before = structuredClone(saved);
  after(async () => {
    try {
      const translated = structuredClone(before);
      await translate(translated);
      await updateStore((store) => {
        const current = select(store);
        if (current) mergeTranslations(before, translated, current);
      });
    } catch (error) {
      console.error("background translation failed", error);
    }
  });
}

export function queueSettingsTranslation(saved: SiteSettings, previous: SiteSettings) {
  const before = structuredClone(previous);
  queueTranslation(saved, (target) => translateSettings(target, before), (store) => store.settings);
}

export function queueDesignTranslation(saved: Design, previous?: Design) {
  const before = previous ? structuredClone(previous) : undefined;
  queueTranslation(saved, (target) => translateDesign(target, before),
    (store) => store.designs.find((design) => design.id === saved.id));
}

export function queueCategoryTranslation(saved: Category, previousName?: string) {
  queueTranslation(saved, (target) => translateCategoryName(target, undefined, previousName),
    (store) => store.categories.find((category) => category.id === saved.id));
}
