import type { HadithBook } from "./books";
import { HadithEntry, isHadithCached, loadHadith } from "./hadith";
import { findHonorifics, Honorific } from "./honorifics";
import { hadithTitle, quranTitle } from "./format";
import { findBooks, findSurahs, parseHadithQuery, parseQuranQuery } from "./parse";
import { isCached, loadVerses, QuranRef, Verse } from "./quran";
import type { Context } from "./settings";
import type { Surah } from "./surahs";

export interface AyahPayload {
  ref: QuranRef;
  verses: Verse[];
}

export type Suggestion = { section?: string } & (
  | { kind: "honorific"; honorific: Honorific }
  /** Rewrites the typed text to `text` so the user can keep typing. */
  | { kind: "complete"; title: string; meta: string; text: string }
  | { kind: "ayah"; title: string; meta: string; arabic: string; payload: AyahPayload }
  | { kind: "hadith"; title: string; meta: string; arabic: string; payload: HadithEntry }
  /** A message row. Choosing it does nothing. */
  | { kind: "info"; title: string; meta: string }
);

const NETWORK_DELAY_MS = 180;
const MAX_ROWS = 5;

const sleep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

const snippet = (text: string | undefined, max: number) =>
  !text ? "" : text.length > max ? `${text.slice(0, max).trimEnd()}…` : text;

function group(section: string, items: Suggestion[]): Suggestion[] {
  return items.map((item, i) => (i === 0 ? { ...item, section } : item));
}

const QURAN_KEYWORD = /^(?:quran|qur'?an|q|ayah|ayat|ayahs|surah|sura)(?:\s+(.*))?$/i;
const HADITH_KEYWORD = /^(?:hadith|hadeeth|hadiths|h)(?:\s+(.*))?$/i;

/**
 * Turns the text typed after a slash into menu rows. Returns null when a
 * newer query has replaced this one before the network call started.
 */
export async function search(
  ctx: Context,
  query: string,
  isCurrent: () => boolean,
): Promise<Suggestion[] | null> {
  const text = query.replace(/\s+/g, " ").trim();
  if (!text) return topLevel();

  let m = QURAN_KEYWORD.exec(text);
  if (m) return quranRows(ctx, m[1] ?? "", isCurrent);

  m = HADITH_KEYWORD.exec(text);
  if (m) return hadithRows(ctx, m[1] ?? "", isCurrent);

  const hadith = parseHadithQuery(text);
  if (hadith.books.length && hadith.number !== undefined) {
    return hadithRows(ctx, text, isCurrent);
  }

  const quran = parseQuranQuery(text);
  if (quran.surahs.length && !quran.nameOnly) return quranRows(ctx, text, isCurrent);
  if (/^\d/.test(text)) return quranRows(ctx, text, isCurrent);

  return generic(text);
}

function commands(): Suggestion[] {
  return [
    {
      kind: "complete",
      title: "Qur'an",
      meta: "Add ayat with their reference",
      text: "quran ",
    },
    {
      kind: "complete",
      title: "Hadith",
      meta: "Add a hadith by its book and number",
      text: "hadith ",
    },
  ];
}

function honorificRows(query: string): Suggestion[] {
  return findHonorifics(query).map((honorific) => ({ kind: "honorific", honorific }));
}

function topLevel(): Suggestion[] {
  return [...group("Insert", commands()), ...group("Honorifics", honorificRows(""))];
}

function surahRow(surah: Surah): Suggestion {
  return {
    kind: "complete",
    title: surah.name,
    meta: `Surah ${surah.n} · ${surah.meaning} · ${surah.ayahs} ayat`,
    text: `quran ${surah.n}:`,
  };
}

function bookRow(book: HadithBook): Suggestion {
  return {
    kind: "complete",
    title: book.name,
    meta: `Type a number, for example /${book.aliases[0]} 1`,
    text: `hadith ${book.aliases[0]} `,
  };
}

function generic(text: string): Suggestion[] {
  const rows: Suggestion[] = [];
  const word = !text.includes(" ");
  const q = text.toLowerCase();

  const plain = (s: string) => s.toLowerCase().replace(/'/g, "");
  const matched = commands().filter(
    (c) => c.kind === "complete" && plain(c.title).startsWith(plain(q)),
  );
  rows.push(...group("Insert", matched));
  if (word) rows.push(...group("Honorifics", honorificRows(text)));

  if (text.replace(/\W/g, "").length >= 3) {
    const surahs = findSurahs(text, false).slice(0, 3).map(surahRow);
    rows.push(...group("Qur'an", surahs));
    const books = findBooks(text).slice(0, 3).map(bookRow);
    rows.push(...group("Hadith", books));
  }
  return rows;
}

const QUICK_PICKS: Array<{ title: string; meta: string; text: string }> = [
  { title: "Al-Fatihah 1:1-7", meta: "The Opening", text: "quran 1:1-7" },
  { title: "Ayat al-Kursi 2:255", meta: "The Throne Verse", text: "quran 2:255" },
  { title: "Al-Baqarah 2:285-286", meta: "The last two ayat of Al-Baqarah", text: "quran 2:285-286" },
  { title: "Al-Ikhlas 112:1-4", meta: "The Sincerity", text: "quran 112:1-4" },
];

async function quranRows(
  ctx: Context,
  rest: string,
  isCurrent: () => boolean,
): Promise<Suggestion[] | null> {
  if (!rest.trim()) {
    return group(
      "Qur'an",
      QUICK_PICKS.map((p) => ({ kind: "complete", ...p })),
    );
  }

  const parsed = parseQuranQuery(rest);
  if (!parsed.surahs.length) {
    return [{ kind: "info", title: "No surah found", meta: "Try 2:255, baqarah 255 or kahf 1-10" }];
  }

  if (parsed.from === undefined || parsed.to === undefined) {
    return group("Qur'an", parsed.surahs.slice(0, 8).map(surahRow));
  }

  // A short name can match many surahs. Offer the list instead of many downloads.
  if (parsed.surahs.length > 1 && parsed.nameLength < 3) {
    return group("Qur'an", parsed.surahs.slice(0, 8).map(surahRow));
  }

  const { from, to } = parsed;
  const max = ctx.settings.quranMaxAyat;
  const candidates: Array<{ ref: QuranRef } | { error: string }> = [];
  for (const surah of parsed.surahs.slice(0, MAX_ROWS)) {
    if (from < 1 || to < from) {
      candidates.push({ error: "The last ayah must not come before the first ayah" });
    } else if (to > surah.ayahs) {
      candidates.push({ error: `${surah.name} has ${surah.ayahs} ayat` });
    } else if (to - from + 1 > max) {
      candidates.push({ error: `Limit is ${max} ayat for one insertion (see settings)` });
    } else {
      candidates.push({ ref: { surah, from, to } });
    }
  }

  const valid = candidates.filter((c): c is { ref: QuranRef } => "ref" in c);
  if (!valid.length) {
    const first = candidates[0] as { error: string };
    return [{ kind: "info", title: "Cannot insert this reference", meta: first.error }];
  }

  if (!valid.every((c) => isCached(ctx, c.ref.surah.n))) {
    await sleep(NETWORK_DELAY_MS);
    if (!isCurrent()) return null;
  }

  const rows = await Promise.all(
    valid.map(async ({ ref }): Promise<Suggestion> => {
      const title = quranTitle(ref);
      try {
        const { verses } = await loadVerses(ctx, ref);
        const first = verses[0];
        return {
          kind: "ayah",
          title,
          meta: snippet(first?.translation, 90) || `${ref.surah.meaning}`,
          arabic: snippet(first?.arabic, 40),
          payload: { ref, verses },
        };
      } catch {
        return {
          kind: "info",
          title: `Could not load ${title}`,
          meta: "Check your internet connection and try again",
        };
      }
    }),
  );
  return group("Qur'an", rows);
}

async function hadithRows(
  ctx: Context,
  rest: string,
  isCurrent: () => boolean,
): Promise<Suggestion[] | null> {
  const parsed = parseHadithQuery(rest);
  if (!parsed.books.length) {
    return [{ kind: "info", title: "No hadith book found", meta: "Try bukhari 1, muslim 8 or nawawi 1" }];
  }
  if (parsed.number === undefined) {
    return group("Hadith", parsed.books.slice(0, 10).map(bookRow));
  }

  const { number } = parsed;
  const books = parsed.books.slice(0, 3);
  if (!books.every((book) => isHadithCached(ctx, book, number))) {
    await sleep(NETWORK_DELAY_MS);
    if (!isCurrent()) return null;
  }

  const slots = await Promise.all(
    books.map(async (book) => {
      const slot: Suggestion[] = [];
      try {
        const entries = await loadHadith(ctx, book, number);
        if (!entries.length) {
          slot.push({
            kind: "info",
            title: `No hadith ${number} in ${book.name}`,
            meta: "Check the number and try again",
          });
        }
        for (const entry of entries.slice(0, 6)) {
          slot.push({
            kind: "hadith",
            title: hadithTitle(entry),
            meta: snippet(entry.english ?? entry.arabic, 90),
            arabic: snippet(entry.arabic, 40),
            payload: entry,
          });
        }
      } catch {
        slot.push({
          kind: "info",
          title: `Could not load ${book.name} ${number}`,
          meta: "Check your internet connection and try again",
        });
      }
      return slot;
    }),
  );
  return group("Hadith", slots.flat());
}

export class Searcher {
  private seq = 0;
  private latest: Promise<Suggestion[] | null> = Promise.resolve([]);

  constructor(private ctx: Context) {}

  /** Runs a search. An older search waits for the newest one and returns its rows. */
  async run(query: string): Promise<Suggestion[]> {
    const id = ++this.seq;
    const promise = search(this.ctx, query, () => id === this.seq);
    this.latest = promise;
    let result = await promise;
    while (result === null) result = await this.latest;
    return result;
  }
}

