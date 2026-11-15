import { Editor, EditorPosition } from "obsidian";
import { formatAyah, formatHadith } from "./format";
import type { Suggestion } from "./search";
import type { Settings } from "./settings";

interface Range {
  from: EditorPosition;
  to: EditorPosition;
}

/**
 * Characters that should not be preceded by an inserted space.
 * Includes Arabic punctuation (، ؛ ؟).
 */
const NO_SPACE_BEFORE = /[.,;:!?،؛؟)\]}»”’]/;

function rangeOf(editor: Editor, range?: Range): Range {
  return range ?? { from: editor.getCursor("from"), to: editor.getCursor("to") };
}

/** Replaces the range with Arabic text and adds a space when the next character needs one. */
export function insertInline(
  settings: Settings,
  editor: Editor,
  text: string,
  range?: Range,
): void {
  const { from, to } = rangeOf(editor, range);
  editor.replaceRange(text, from, to);

  let cursor: EditorPosition = { line: from.line, ch: from.ch + text.length };
  if (settings.autoSpace) {
    const next = editor.getLine(cursor.line).charAt(cursor.ch);
    if (next && !/\s/.test(next) && !NO_SPACE_BEFORE.test(next)) {
      editor.replaceRange(" ", cursor, cursor);
      cursor = { line: cursor.line, ch: cursor.ch + 1 };
    }
  }
  editor.setCursor(cursor);
}

/**
 * Inserts a multi-line block. The block starts on its own line, and a blank
 * line follows it so that the next text is not part of the quote.
 */
export function insertBlock(editor: Editor, block: string, range?: Range): void {
  const { from, to } = rangeOf(editor, range);
  const line = editor.getLine(from.line);
  const before = line.slice(0, from.ch);

  const lead = before.trim() ? "\n" : "";
  const text = `${lead}${block}\n\n`;
  editor.replaceRange(text, from, to);

  const lines = text.split("\n");
  const last = lines[lines.length - 1];
  editor.setCursor({
    line: from.line + lines.length - 1,
    ch: lines.length === 1 ? from.ch + last.length : last.length,
  });
}

/** Inserts the content of one menu row. Returns false for rows that insert nothing. */
export function insertSuggestion(
  settings: Settings,
  editor: Editor,
  suggestion: Suggestion,
  range?: Range,
): boolean {
  switch (suggestion.kind) {
    case "honorific":
      insertInline(settings, editor, suggestion.honorific.arabic, range);
      return true;
    case "ayah":
      insertBlock(
        editor,
        formatAyah(settings, suggestion.payload.ref, suggestion.payload.verses),
        range,
      );
      return true;
    case "hadith":
      insertBlock(editor, formatHadith(settings, suggestion.payload), range);
      return true;
    default:
      return false;
  }
}
