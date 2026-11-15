export interface Honorific {
  /** Stable identifier, also used as the primary slash alias. */
  id: string;
  /** Slash aliases, without the leading slash. */
  aliases: string[];
  /** The Arabic text that gets inserted. */
  arabic: string;
  /** English meaning, shown as the primary label in the menu. */
  meaning: string;
  /** Short context, shown after the alias. */
  note: string;
}

export const HONORIFICS: Honorific[] = [
  {
    id: "saw",
    aliases: ["saw", "pbuh", "saww"],
    arabic: "ﷺ",
    meaning: "Peace and blessings be upon him",
    note: "The Prophet",
  },
  {
    id: "swt",
    aliases: ["swt"],
    arabic: "سبحانه وتعالى",
    meaning: "Glorified and exalted is He",
    note: "Allah",
  },
  {
    id: "ra",
    aliases: ["ra"],
    arabic: "رضي الله عنه",
    meaning: "May Allah be pleased with him",
    note: "A male Companion",
  },
  {
    id: "raa",
    aliases: ["raa"],
    arabic: "رضي الله عنها",
    meaning: "May Allah be pleased with her",
    note: "A female Companion",
  },
  {
    id: "rahum",
    aliases: ["rahum"],
    arabic: "رضي الله عنهم",
    meaning: "May Allah be pleased with them",
    note: "Companions",
  },
  {
    id: "rah",
    aliases: ["rah"],
    arabic: "رحمه الله",
    meaning: "May Allah have mercy on him",
    note: "A scholar who has passed away",
  },
  {
    id: "as",
    aliases: ["as"],
    arabic: "عليه السلام",
    meaning: "Peace be upon him",
    note: "A prophet or angel",
  },
];

/**
 * Filters and ranks honorifics for a query. Alias prefix matches come first,
 * then alias substring matches, then matches on the English meaning / note.
 */
export function findHonorifics(query: string): Honorific[] {
  const q = query.trim().toLowerCase();
  if (!q) return HONORIFICS;

  const ranked: Array<{ honorific: Honorific; score: number }> = [];
  for (const honorific of HONORIFICS) {
    let score = -1;

    for (const alias of honorific.aliases) {
      if (alias.startsWith(q)) {
        score = 0;
        break;
      }
    }
    if (score === -1 && honorific.aliases.some((alias) => alias.includes(q))) {
      score = 1;
    }
    if (
      score === -1 &&
      (honorific.meaning.toLowerCase().includes(q) ||
        honorific.note.toLowerCase().includes(q))
    ) {
      score = 2;
    }

    if (score !== -1) ranked.push({ honorific, score });
  }

  return ranked
    .sort((a, b) => a.score - b.score)
    .map((entry) => entry.honorific);
}
