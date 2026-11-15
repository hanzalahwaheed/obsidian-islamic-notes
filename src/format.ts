import type { HadithEntry } from "./hadith";
import type { QuranRef, Verse } from "./quran";
import { Settings, translationName } from "./settings";

export function quranTitle(ref: QuranRef): string {
  const range = ref.to !== ref.from ? `-${ref.to}` : "";
  return `${ref.surah.name} ${ref.surah.n}:${ref.from}${range}`;
}

const arabicDigits = (n: number) =>
  String(n).replace(/\d/g, (d) => String.fromCharCode(0x0660 + Number(d)));

/** The ayah number in Quranic ornate brackets, for example ﴿٢٥٦﴾. */
const ayahMarker = (n: number) => `﴿${arabicDigits(n)}﴾`;

function wrap(
  settings: Settings,
  type: string,
  title: string,
  paragraphs: string[],
): string {
  const head = settings.format === "callout" ? `[!${type}] ${title}` : `**${title}**`;
  const lines = [head];
  if (settings.format === "quote") lines.push("");
  paragraphs.forEach((paragraph, i) => {
    if (i > 0) lines.push("");
    lines.push(...paragraph.split("\n"));
  });
  return lines.map((line) => (line ? `> ${line}` : ">")).join("\n");
}

export function formatAyah(settings: Settings, ref: QuranRef, verses: Verse[]): string {
  const many = verses.length > 1;
  let title = quranTitle(ref);
  if (settings.quranLink) {
    const range = many ? `-${ref.to}` : "";
    title = `[${title}](https://quran.com/${ref.surah.n}/${ref.from}${range})`;
  }

  const paragraphs: string[] = [];
  const arabic = verses.filter((v) => v.arabic);
  if (arabic.length) {
    paragraphs.push(
      arabic.map((v) => (many ? `${v.arabic} ${ayahMarker(v.n)}` : v.arabic)).join(" "),
    );
  }
  const translated = verses.filter((v) => v.translation);
  if (translated.length && settings.quranTranslation) {
    paragraphs.push(
      translated.map((v) => (many ? `(${v.n}) ${v.translation}` : v.translation)).join(" "),
    );
    paragraphs.push(`*${translationName(settings.quranTranslation)}*`);
  }
  return wrap(settings, "quran", title, paragraphs);
}

export function hadithTitle(entry: HadithEntry): string {
  return `${entry.book.name} ${entry.label}`;
}

export function formatHadith(settings: Settings, entry: HadithEntry): string {
  const paragraphs: string[] = [];
  if (entry.arabic && settings.hadithArabic) paragraphs.push(entry.arabic);
  if (entry.english && settings.hadithEnglish) paragraphs.push(entry.english);
  if (!paragraphs.length) paragraphs.push(entry.english ?? entry.arabic ?? "");

  if (settings.hadithGrades && entry.grades.length) {
    const grades = entry.grades.map((g) => `${g.grade} (${g.name})`).join("; ");
    paragraphs.push(`*Grade: ${grades}*`);
  }
  return wrap(settings, "hadith", hadithTitle(entry), paragraphs);
}
