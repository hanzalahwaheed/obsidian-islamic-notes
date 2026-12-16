import { App, Notice, Plugin, PluginSettingTab, Setting } from "obsidian";
import { PersistentCache } from "./cache";
import { InsertModal } from "./modal";
import { DEFAULT_SETTINGS, Settings, TRANSLATIONS } from "./settings";
import { SlashSuggest } from "./suggest";

const ARABIC = /[؀-ۿ]/g;
const LETTERS = /\p{L}/gu;

export default class IslamicNotesPlugin extends Plugin {
  settings: Settings = { ...DEFAULT_SETTINGS };
  cache!: PersistentCache;
  private fontDocs = new Set<Document>();

  async onload(): Promise<void> {
    await this.loadSettings();

    this.cache = new PersistentCache(
      this.app.vault.adapter,
      `${this.manifest.dir ?? `${this.app.vault.configDir}/plugins/${this.manifest.id}`}/cache.json`,
    );
    await this.cache.load();

    this.registerEditorSuggest(new SlashSuggest(this));
    this.addSettingTab(new IslamicNotesSettingTab(this.app, this));

    this.addCommand({
      id: "insert-quran",
      name: "Insert Qur'an ayah",
      editorCallback: (editor) => new InsertModal(this.app, this, editor, "quran").open(),
    });
    this.addCommand({
      id: "insert-hadith",
      name: "Insert hadith",
      editorCallback: (editor) => new InsertModal(this.app, this, editor, "hadith").open(),
    });
    this.addCommand({
      id: "insert-honorific",
      name: "Insert honorific",
      editorCallback: (editor) => new InsertModal(this.app, this, editor, "all").open(),
    });

    this.registerMarkdownPostProcessor((el) => this.alignArabic(el));
    this.fontDocs.add(activeDocument);
    this.registerEvent(
      this.app.workspace.on("window-open", (_workspaceWindow, win) => {
        this.fontDocs.add(win.document);
        this.applyFont();
      }),
    );
    this.registerEvent(
      this.app.workspace.on("window-close", (_workspaceWindow, win) => {
        this.fontDocs.delete(win.document);
      }),
    );
    this.applyFont();
  }

  onunload(): void {
    this.fontDocs.forEach((doc) => doc.body.setCssProps({ "--islamic-font-family": "" }));
    this.fontDocs.clear();
    void this.cache.flush();
  }

  /** In reading view, sets right-to-left direction on quoted paragraphs that are mostly Arabic. */
  private alignArabic(el: HTMLElement): void {
    el.querySelectorAll<HTMLElement>(".callout p, blockquote p").forEach((p) => {
      const text = p.textContent ?? "";
      const arabic = text.match(ARABIC)?.length ?? 0;
      const letters = text.match(LETTERS)?.length ?? 0;
      if (letters > 0 && arabic / letters > 0.5) {
        p.setAttribute("dir", "rtl");
        p.addClass("islamic-arabic-text");
      }
    });
  }

  applyFont(): void {
    const font = this.settings.arabicFont.trim();
    this.fontDocs.forEach((doc) => doc.body.setCssProps({ "--islamic-font-family": font }));
  }

  async loadSettings(): Promise<void> {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, (await this.loadData()) as Partial<Settings> | null);
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
  }
}

class IslamicNotesSettingTab extends PluginSettingTab {
  constructor(
    app: App,
    private plugin: IslamicNotesPlugin,
  ) {
    super(app, plugin);
  }

  display(): void {
    const { containerEl } = this;
    const { settings } = this.plugin;
    containerEl.empty();

    const save = () => this.plugin.saveSettings();

    new Setting(containerEl)
      .setName("Block format")
      .setDesc("How an inserted ayah or hadith looks in your note.")
      .addDropdown((dd) =>
        dd
          .addOption("callout", "Callout (quran and hadith types)")
          .addOption("quote", "Plain quote")
          .setValue(settings.format)
          .onChange(async (value) => {
            settings.format = value as Settings["format"];
            await save();
          }),
      );

    new Setting(containerEl).setName("Qur'an").setHeading();

    new Setting(containerEl)
      .setName("Translation")
      .setDesc("Added under the Arabic text.")
      .addDropdown((dd) => {
        dd.addOption("", "None (Arabic only)");
        for (const t of TRANSLATIONS) dd.addOption(t.id, t.name);
        dd.setValue(settings.quranTranslation).onChange(async (value) => {
          settings.quranTranslation = value;
          await save();
        });
      });

    new Setting(containerEl)
      .setName("Include Arabic text")
      .addToggle((toggle) =>
        toggle.setValue(settings.quranArabic).onChange(async (value) => {
          settings.quranArabic = value;
          await save();
        }),
      );

    new Setting(containerEl)
      .setName("Link the reference to quran.com")
      .addToggle((toggle) =>
        toggle.setValue(settings.quranLink).onChange(async (value) => {
          settings.quranLink = value;
          await save();
        }),
      );

    new Setting(containerEl)
      .setName("Maximum ayat in one insertion")
      .setDesc("Stops a very long range from filling your note.")
      .addText((text) =>
        text.setValue(String(settings.quranMaxAyat)).onChange(async (value) => {
          const n = Math.floor(Number(value));
          if (n >= 1 && n <= 286) {
            settings.quranMaxAyat = n;
            await save();
          }
        }),
      );

    new Setting(containerEl).setName("Hadith").setHeading();

    const toggles: Array<[keyof Settings, string]> = [
      ["hadithArabic", "Include Arabic text"],
      ["hadithEnglish", "Include English text"],
      ["hadithGrades", "Include the grade when the source has one"],
    ];
    for (const [key, name] of toggles) {
      new Setting(containerEl).setName(name).addToggle((toggle) =>
        toggle.setValue(settings[key] as boolean).onChange(async (value) => {
          (settings[key] as boolean) = value;
          await save();
        }),
      );
    }

    new Setting(containerEl).setName("Text").setHeading();

    new Setting(containerEl)
      .setName("Add a space after an honorific")
      .setDesc("Adds a space when the next character is not a space or punctuation.")
      .addToggle((toggle) =>
        toggle.setValue(settings.autoSpace).onChange(async (value) => {
          settings.autoSpace = value;
          await save();
        }),
      );

    new Setting(containerEl)
      .setName("Arabic font")
      .setDesc(
        'Font list for the menu and for quoted Arabic, for example "Amiri Quran", "Scheherazade New". Leave empty for the default.',
      )
      .addText((text) =>
        text
          .setPlaceholder("Default (Amiri Quran, Scheherazade New, …)")
          .setValue(settings.arabicFont)
          .onChange(async (value) => {
            settings.arabicFont = value;
            await save();
            this.plugin.applyFont();
          }),
      );

    new Setting(containerEl).setName("Downloaded texts").setHeading();

    new Setting(containerEl)
      .setName("Clear saved texts")
      .setDesc(
        `Qur'an surahs and hadith are saved after the first download so they work offline. ${this.plugin.cache.size()} items are saved now.`,
      )
      .addButton((button) =>
        button.setButtonText("Clear").onClick(async () => {
          await this.plugin.cache.clear();
          new Notice("Saved texts cleared.");
          this.display();
        }),
      );
  }
}
