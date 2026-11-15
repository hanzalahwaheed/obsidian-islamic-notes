import { BOOKS, HadithBook } from "./books";
import { Surah, SURAHS } from "./surahs";

/** Lowercase ASCII skeleton used to compare typed names loosely. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/['’`ʿʾ]/g, "")
    .replace(/[^a-z0-9]/g, "")
    .replace(/aa/g, "a")
    .replace(/ee/g, "i")
    .replace(/ii/g, "i")
    .replace(/oo|uu/g, "u");
}

const ARTICLE = /^(?:ash|adh|ath|a[lnrstzd])-/i;

const surahKeys = SURAHS.map((s) => ({
  surah: s,
  keys: [
    ...new Set([normalize(s.name), normalize(s.name.replace(ARTICLE, ""))]),
  ],
  meaning: normalize(s.meaning),
}));

/**
 * Ranks surahs for a typed name or number: prefix, then substring, then
 * meaning. With `loose` off, only name prefixes and numbers match.
 */
export function findSurahs(query: string, loose = true): Surah[] {
  const q = normalize(query);
  if (!q) return [];
  if (/^\d+$/.test(q)) {
    const n = Number(q);
    return n >= 1 && n <= 114 ? [SURAHS[n - 1]] : [];
  }

  const ranked: Array<{ surah: Surah; rank: number }> = [];
  for (const entry of surahKeys) {
    let rank = -1;
    if (entry.keys.some((k) => k.startsWith(q))) rank = 0;
    else if (loose && q.length >= 3 && entry.keys.some((k) => k.includes(q))) rank = 1;
    else if (loose && q.length >= 3 && entry.meaning.includes(q)) rank = 2;
    if (rank >= 0) ranked.push({ surah: entry.surah, rank });
  }
  return ranked
    .sort((a, b) => a.rank - b.rank || a.surah.n - b.surah.n)
    .map((r) => r.surah);
}

export interface QuranQuery {
  surahs: Surah[];
  from?: number;
  to?: number;
  /** True when the name or number was written on its own, with no ayah. */
  nameOnly: boolean;
  /** Length of the typed surah name, used to avoid broad searches. */
  nameLength: number;
}

const RANGE = String.raw`(?:\s*(?:-|–|—|to)\s*(\d{1,3}))?`;
const NUM_AYAH = new RegExp(String.raw`^(\d{1,3})\s*(?:[:.]|\s)\s*(\d{1,3})${RANGE}$`);
const NAME_NUM_AYAH = new RegExp(
  String.raw`^([a-z'’\-\s]*[a-z'’\-])\s+(\d{1,3})\s*[:.]\s*(\d{1,3})${RANGE}$`,
  "i",
);
const NAME_AYAH = new RegExp(
  String.raw`^([a-z'’\-\s]*[a-z'’\-])\s*[:.]?\s*(\d{1,3})${RANGE}$`,
  "i",
);

/** Reads text such as `2:255`, `baqarah 255`, `al-kahf 1-10` or `fatiha`. */
export function parseQuranQuery(rest: string): QuranQuery {
  const text = rest.trim();
  const none: QuranQuery = { surahs: [], nameOnly: true, nameLength: 0 };
  if (!text) return none;

  const ref = (surahs: Surah[], from: string, to: string | undefined, len: number) => ({
    surahs,
    from: Number(from),
    to: to === undefined ? Number(from) : Number(to),
    nameOnly: false,
    nameLength: len,
  });

  let m = NUM_AYAH.exec(text);
  if (m) return ref(findSurahs(m[1]), m[2], m[3], m[1].length);

  m = NAME_NUM_AYAH.exec(text);
  if (m) return ref(findSurahs(m[2]), m[3], m[4], m[1].length);

  m = NAME_AYAH.exec(text);
  if (m) return ref(findSurahs(m[1]), m[2], m[3], normalize(m[1]).length);

  const name = text.replace(/\s*[:.]\s*$/, "");
  return { surahs: findSurahs(name), nameOnly: true, nameLength: normalize(name).length };
}

const bookKeys = BOOKS.map((book) => ({
  book,
  keys: book.aliases.map(normalize),
}));

export function findBooks(query: string): HadithBook[] {
  const q = normalize(query);
  if (!q) return [];
  return bookKeys
    .filter((entry) => entry.keys.some((k) => k.startsWith(q)))
    .map((entry) => entry.book);
}

export interface HadithQuery {
  books: HadithBook[];
  number?: number;
}

/** Reads text such as `bukhari 1`, `muslim:8`, `nawawi40` or `bukh`. */
export function parseHadithQuery(rest: string): HadithQuery {
  const text = rest.trim();
  if (!text) return { books: BOOKS };

  const m = /^([a-z'’\-\s]*[a-z'’\-])\s*[:#.]?\s*(\d{1,5})$/i.exec(text);
  if (m) return { books: findBooks(m[1]), number: Number(m[2]) };
  return { books: findBooks(text) };
}
