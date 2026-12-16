import { getJson } from "./http";
import type { Context } from "./settings";
import type { Surah } from "./surahs";

export interface QuranRef {
  surah: Surah;
  from: number;
  to: number;
}

export interface Verse {
  n: number;
  arabic: string;
  translation?: string;
}

const API = "https://api.alquran.cloud/v1/surah";
const ARABIC_EDITION = "quran-uthmani";

const MARKS = /[ؐ-ًؚ-ٰٟۖ-ۭـ]/g;
const skeleton = (word: string) => word.replace(MARKS, "").replace(/ٱ/g, "ا");
const BISMILLAH = ["بسم", "الله", "الرحمن", "الرحيم"];

/**
 * The source adds the Bismillah to the front of ayah 1 in most surahs.
 * It is not part of the ayah, so this removes it.
 */
function stripBismillah(text: string): string {
  const words = text.split(/\s+/);
  if (words.length <= BISMILLAH.length) return text;
  const head = words.slice(0, BISMILLAH.length).map(skeleton);
  return head.every((w, i) => w === BISMILLAH[i])
    ? words.slice(BISMILLAH.length).join(" ")
    : text;
}

function editionKey(surah: number, edition: string): string {
  return `q:${surah}:${edition}`;
}

async function loadEdition(
  ctx: Context,
  surah: number,
  edition: string,
): Promise<string[]> {
  const key = editionKey(surah, edition);
  const hit = ctx.cache.get<string[]>(key);
  if (hit) return hit;

  const body = await getJson<{
    data: { ayahs: Array<{ numberInSurah: number; text: string }> };
  }>(`${API}/${surah}/${edition}`);

  const texts: string[] = [];
  for (const ayah of body.data.ayahs) {
    texts[ayah.numberInSurah - 1] = ayah.text.replace(/\uFEFF/g, "").trim();
  }
  if (edition === ARABIC_EDITION && surah !== 1 && surah !== 9 && texts[0]) {
    texts[0] = stripBismillah(texts[0]);
  }

  ctx.cache.set(key, texts);
  return texts;
}

/** True when every edition the current settings need is already stored. */
export function isCached(ctx: Context, surah: number): boolean {
  return wantedEditions(ctx).every(
    (edition) => ctx.cache.get(editionKey(surah, edition)) !== undefined,
  );
}

function wantedEditions(ctx: Context): string[] {
  const { quranArabic, quranTranslation } = ctx.settings;
  const editions: string[] = [];
  if (quranArabic || !quranTranslation) editions.push(ARABIC_EDITION);
  if (quranTranslation) editions.push(quranTranslation);
  return editions;
}

export interface LoadedVerses {
  verses: Verse[];
  warnings: string[];
}

export async function loadVerses(
  ctx: Context,
  ref: QuranRef,
): Promise<LoadedVerses> {
  const { quranArabic, quranTranslation } = ctx.settings;
  const useArabic = quranArabic || !quranTranslation;

  const [arabic, translation] = await Promise.allSettled([
    useArabic ? loadEdition(ctx, ref.surah.n, ARABIC_EDITION) : Promise.resolve([]),
    quranTranslation
      ? loadEdition(ctx, ref.surah.n, quranTranslation)
      : Promise.resolve([]),
  ]);

  const warnings: string[] = [];
  if (arabic.status === "rejected") throw arabic.reason;
  if (translation.status === "rejected") {
    warnings.push("The translation could not be loaded.");
  }

  const arabicTexts = arabic.value;
  const translationTexts = translation.status === "fulfilled" ? translation.value : [];

  const verses: Verse[] = [];
  for (let n = ref.from; n <= ref.to; n++) {
    verses.push({
      n,
      arabic: useArabic ? (arabicTexts[n - 1] ?? "") : "",
      translation: translationTexts[n - 1] || undefined,
    });
  }
  return { verses, warnings };
}
