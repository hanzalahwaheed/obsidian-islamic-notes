import {
  Editor,
  EditorPosition,
  EditorSuggest,
  EditorSuggestContext,
  EditorSuggestTriggerInfo,
  TFile,
} from "obsidian";
import { insertSuggestion } from "./insert";
import { renderSuggestion } from "./render";
import { Searcher, Suggestion } from "./search";
import type IslamicNotesPlugin from "./main";

/**
 * Slash menu. Type `/` for the list, `/saw` for an honorific, `/quran 2:255`
 * for an ayah or `/bukhari 1` for a hadith. It only opens at the start of a
 * line or after a space, so URLs and paths are left alone.
 */
export class SlashSuggest extends EditorSuggest<Suggestion> {
  private searcher: Searcher;

  constructor(private plugin: IslamicNotesPlugin) {
    super(plugin.app);
    this.searcher = new Searcher(plugin);
    this.limit = 12;
    this.setInstructions([
      { command: "↑↓", purpose: "navigate" },
      { command: "↵", purpose: "select" },
    ]);
  }

  onTrigger(
    cursor: EditorPosition,
    editor: Editor,
    _file: TFile | null,
  ): EditorSuggestTriggerInfo | null {
    const before = editor.getLine(cursor.line).slice(0, cursor.ch);
    const match = /(?:^|\s)\/([^\s/][^/\n]{0,59}|)$/.exec(before);
    if (!match) return null;

    const query = match[1];
    return {
      start: { line: cursor.line, ch: cursor.ch - query.length - 1 },
      end: cursor,
      query,
    };
  }

  getSuggestions(context: EditorSuggestContext): Promise<Suggestion[]> {
    return this.searcher.run(context.query);
  }

  renderSuggestion(suggestion: Suggestion, el: HTMLElement): void {
    renderSuggestion(suggestion, el);
  }

  selectSuggestion(suggestion: Suggestion): void {
    const context = this.context;
    if (!context) return;
    const { editor, start } = context;

    if (suggestion.kind === "complete") {
      const end = editor.getCursor();
      const text = `/${suggestion.text}`;
      editor.replaceRange(text, start, end);
      editor.setCursor({ line: start.line, ch: start.ch + text.length });
      return;
    }

    const inserted = insertSuggestion(this.plugin.settings, editor, suggestion, {
      from: start,
      to: context.end,
    });
    if (inserted) this.close();
  }
}
