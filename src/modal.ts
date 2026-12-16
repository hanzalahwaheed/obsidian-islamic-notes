import { App, Editor, SuggestModal } from "obsidian";
import { insertSuggestion } from "./insert";
import { renderSuggestion } from "./render";
import { Searcher, Suggestion } from "./search";
import type IslamicNotesPlugin from "./main";

export type ModalMode = "all" | "quran" | "hadith";

const PLACEHOLDER: Record<ModalMode, string> = {
  all: "Search honorifics, or type quran or hadith…",
  quran: "Type a reference, for example 2:255 or kahf 1-10…",
  hadith: "Type a book and number, for example bukhari 1…",
};

/** Command-palette entry point. It shows the same rows as the slash menu. */
export class InsertModal extends SuggestModal<Suggestion> {
  private searcher: Searcher;

  constructor(
    app: App,
    private plugin: IslamicNotesPlugin,
    private editor: Editor,
    private mode: ModalMode,
    initialQuery = "",
  ) {
    super(app);
    this.searcher = new Searcher(plugin);
    this.limit = 12;
    this.setPlaceholder(PLACEHOLDER[mode]);
    this.setInstructions([
      { command: "↑↓", purpose: "navigate" },
      { command: "↵", purpose: "select" },
    ]);
    if (initialQuery) {
      this.inputEl.value = initialQuery;
    }
  }

  onOpen(): void {
    void super.onOpen();
    if (this.inputEl.value) this.inputEl.dispatchEvent(new Event("input"));
  }

  getSuggestions(query: string): Promise<Suggestion[]> {
    const prefixed = this.mode === "all" ? query : `${this.mode} ${query}`;
    return this.searcher.run(prefixed);
  }

  renderSuggestion(suggestion: Suggestion, el: HTMLElement): void {
    renderSuggestion(suggestion, el);
  }

  onChooseSuggestion(suggestion: Suggestion): void {
    if (suggestion.kind === "complete") {
      const next = suggestion.text.replace(/^(?:quran|hadith)\s+/, "");
      const mode: ModalMode = suggestion.text.startsWith("hadith")
        ? "hadith"
        : suggestion.text.startsWith("quran")
          ? "quran"
          : this.mode;
      new InsertModal(this.app, this.plugin, this.editor, mode, next).open();
      return;
    }
    insertSuggestion(this.plugin.settings, this.editor, suggestion);
  }
}
