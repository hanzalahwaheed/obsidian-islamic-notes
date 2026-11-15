import { HadithBook, MUSLIM_SECTIONS } from "./books";
import { getJson, HttpError } from "./http";
import type { Context } from "./settings";

export interface Grade {
  name: string;
  grade: string;
}

export interface HadithEntry {
  book: HadithBook;
  /** The number as cited, with a part suffix when one number has several narrations. */
  label: string;
  arabic?: string;
  english?: string;
  grades: Grade[];
}

interface RawHadith {
  hadithnumber: number;
  arabicnumber?: number | string;
  text: string;
  grades?: Grade[];
}

const CDN = "https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions";

type Lang = "ara" | "eng";

function langs(ctx: Context): Lang[] {
  const list: Lang[] = [];
  if (ctx.settings.hadithArabic) list.push("ara");
  if (ctx.settings.hadithEnglish) list.push("eng");
  return list.length ? list : ["eng"];
}

async function fetchOrNull<T>(url: string): Promise<T | null> {
  try {
    return await getJson<T>(url);
  } catch (error) {
    if (error instanceof HttpError && error.status === 404) return null;
    throw error;
  }
}

const sectionCache = new Map<string, Promise<RawHadith[] | null>>();

function loadSection(lang: Lang, section: number): Promise<RawHadith[] | null> {
  const key = `${lang}:${section}`;
  let hit = sectionCache.get(key);
  if (!hit) {
    hit = fetchOrNull<{ hadiths: RawHadith[] }>(
      `${CDN}/${lang}-muslim/sections/${section}.json`,
    ).then((body) => body?.hadiths ?? null);
    hit.catch(() => sectionCache.delete(key));
    sectionCache.set(key, hit);
  }
  return hit;
}

const clean = (text: string | undefined) => text?.replace(/\s+/g, " ").trim() || undefined;

interface Stored {
  label: string;
  arabic?: string;
  english?: string;
  grades: Grade[];
}

async function loadMuslim(
  ctx: Context,
  book: HadithBook,
  number: number,
): Promise<HadithEntry[]> {
  const section = MUSLIM_SECTIONS.find(([, first, last]) => number >= first && number <= last);
  if (!section) return [];

  const wanted = langs(ctx);
  const files = await Promise.all(wanted.map((lang) => loadSection(lang, section[0])));
  const byLang = new Map<Lang, RawHadith[]>();
  wanted.forEach((lang, i) => {
    const rows = (files[i] ?? []).filter(
      (h) => Math.floor(parseFloat(String(h.arabicnumber))) === number,
    );
    byLang.set(lang, rows);
  });

  const base = byLang.get(wanted[0]) ?? [];
  return base.map((row, i) => {
    const pick = (lang: Lang) =>
      byLang.get(lang)?.find((h) => h.hadithnumber === row.hadithnumber);
    return {
      book,
      label: base.length > 1 ? `${number} (${i + 1} of ${base.length})` : String(number),
      arabic: clean(pick("ara")?.text),
      english: clean(pick("eng")?.text),
      grades: (pick("eng")?.grades ?? pick("ara")?.grades ?? []).filter((g) => g.grade),
    };
  });
}

async function loadSingle(
  ctx: Context,
  book: HadithBook,
  number: number,
): Promise<HadithEntry[]> {
  const wanted = langs(ctx);
  const rows = await Promise.all(
    wanted.map((lang) =>
      fetchOrNull<{ hadiths: RawHadith[] }>(`${CDN}/${lang}-${book.id}/${number}.json`),
    ),
  );
  const found = (lang: Lang) => rows[wanted.indexOf(lang)]?.hadiths?.[0];
  const ara = found("ara");
  const eng = found("eng");
  if (!ara && !eng) return [];

  return [
    {
      book,
      label: String(number),
      arabic: clean(ara?.text),
      english: clean(eng?.text),
      grades: (eng?.grades ?? ara?.grades ?? []).filter((g) => g.grade),
    },
  ];
}

function cacheKey(ctx: Context, book: HadithBook, number: number): string {
  return `h:${book.id}:${number}:${langs(ctx).join("+")}`;
}

export function isHadithCached(ctx: Context, book: HadithBook, number: number): boolean {
  return ctx.cache.get(cacheKey(ctx, book, number)) !== undefined;
}

/** Returns the hadith for a cited number, or an empty list when none exists. */
export async function loadHadith(
  ctx: Context,
  book: HadithBook,
  number: number,
): Promise<HadithEntry[]> {
  const key = cacheKey(ctx, book, number);
  const hit = ctx.cache.get<Stored[]>(key);
  if (hit) return hit.map((s) => ({ ...s, book }));

  const entries =
    book.id === "muslim"
      ? await loadMuslim(ctx, book, number)
      : await loadSingle(ctx, book, number);

  const usable = entries.filter((e) => e.arabic || e.english);
  if (usable.length) {
    ctx.cache.set(
      key,
      usable.map(({ label, arabic, english, grades }): Stored => ({ label, arabic, english, grades })),
    );
  }
  return usable;
}
