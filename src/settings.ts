export interface Settings {
  autoSpace: boolean;
  arabicFont: string;
  format: "callout" | "quote";
  quranArabic: boolean;
  /** AlQuran Cloud edition id, or an empty string for no translation. */
  quranTranslation: string;
  quranLink: boolean;
  quranMaxAyat: number;
  hadithArabic: boolean;
  hadithEnglish: boolean;
  hadithGrades: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  autoSpace: true,
  arabicFont: "",
  format: "callout",
  quranArabic: true,
  quranTranslation: "en.sahih",
  quranLink: false,
  quranMaxAyat: 30,
  hadithArabic: true,
  hadithEnglish: true,
  hadithGrades: true,
};

export const TRANSLATIONS: Array<{ id: string; name: string }> = [
  { id: "en.sahih", name: "Saheeh International" },
  { id: "en.itani", name: "Clear Qur'an by Talal Itani" },
  { id: "en.yusufali", name: "Abdullah Yusuf Ali" },
  { id: "en.pickthall", name: "Marmaduke Pickthall" },
  { id: "en.asad", name: "Muhammad Asad" },
  { id: "en.hilali", name: "Al-Hilali and Muhsin Khan" },
  { id: "en.arberry", name: "A. J. Arberry" },
  { id: "en.shakir", name: "M. H. Shakir" },
  { id: "en.maududi", name: "Abul Ala Maududi" },
];

export function translationName(id: string): string {
  return TRANSLATIONS.find((t) => t.id === id)?.name ?? id;
}

export interface Cache {
  get<T>(key: string): T | undefined;
  set(key: string, value: unknown): void;
}

/** What the search code needs from the plugin. */
export interface Context {
  settings: Settings;
  cache: Cache;
}
