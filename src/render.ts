import type { Suggestion } from "./search";

/**
 * Renders one menu row: title and subtitle on the left, Arabic on the right.
 * The first row of a section also carries the section label.
 */
export function renderSuggestion(suggestion: Suggestion, el: HTMLElement): void {
  if (suggestion.section) {
    el.createDiv({ cls: "islamic-section", text: suggestion.section });
  }

  const row = el.createDiv({ cls: "islamic-row" });
  const body = row.createDiv({ cls: "islamic-body" });

  switch (suggestion.kind) {
    case "honorific": {
      const { honorific } = suggestion;
      body.createDiv({ cls: "islamic-title", text: honorific.meaning });
      body.createDiv({
        cls: "islamic-meta",
        text: `/${honorific.aliases[0]} · ${honorific.note}`,
      });
      row.createDiv({ cls: "islamic-arabic", text: honorific.arabic });
      break;
    }
    case "ayah":
    case "hadith":
      body.createDiv({ cls: "islamic-title", text: suggestion.title });
      body.createDiv({ cls: "islamic-meta", text: suggestion.meta });
      if (suggestion.arabic) {
        row.createDiv({ cls: "islamic-arabic is-snippet", text: suggestion.arabic });
      }
      break;
    case "complete":
      body.createDiv({ cls: "islamic-title", text: suggestion.title });
      body.createDiv({ cls: "islamic-meta", text: suggestion.meta });
      break;
    case "info":
      el.addClass("is-info");
      body.createDiv({ cls: "islamic-title", text: suggestion.title });
      body.createDiv({ cls: "islamic-meta", text: suggestion.meta });
      break;
  }
}
