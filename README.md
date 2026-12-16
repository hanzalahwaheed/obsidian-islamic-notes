# Islamic Notes

An Obsidian plugin that inserts Qur'an ayat, hadith and Arabic honorifics into your notes with a slash command.

![Type / in a note to insert an honorific, Sahih al-Bukhari 1 and Ayat al-Kursi](docs/demo.gif)

Type `/` in the editor. A menu opens. Keep typing, then press Enter.

| You type | You get |
| --- | --- |
| `/` | The menu: Qur'an, Hadith, and all honorifics |
| `/saw` | ﷺ (also `/pbuh`, `/saww`) |
| `/quran 2:255` or just `/2:255` | Ayat al-Kursi, in Arabic with a translation |
| `/baqarah 255`, `/kahf 1-10`, `/fatiha 1-7` | A surah by name, with an ayah or a range |
| `/bukhari 1`, `/muslim 8`, `/nawawi 1` | A hadith, in Arabic and English, with its grade when the source has one |

## Qur'an

- Type a reference as `2:255`, `2:255-257`, `baqarah 255` or `al-kahf 1-10`.
- Type only a surah name (`/kahf`) to see the surah, then press Enter to continue with `18:`.
- A range shows ayah numbers: Arabic gets `﴿١﴾` markers and the translation gets `(1)` markers.
- The Arabic is the Uthmani text. The Bismillah that the source adds before ayah 1 is removed, because it is not part of that ayah.
- Choose the translation in settings (Saheeh International by default). The translator name is written under the text.

## Hadith

Books: Sahih al-Bukhari, Sahih Muslim, Sunan Abi Dawud, Jami at-Tirmidhi, Sunan an-Nasa'i, Sunan Ibn Majah, Muwatta Malik, Forty Hadith of an-Nawawi, Forty Hadith Qudsi, Forty Hadith of Shah Waliullah.

- Type a book name, a space and a number, for example `/abudawud 1`.
- Sahih Muslim uses the commonly cited (Abdul-Baqi) number. When one number has several narrations, the menu shows each as `8 (1 of 5)`.
- Grades are shown only when the source data has them (for example Sunan Abi Dawud). Sahih al-Bukhari and Sahih Muslim have none in the source.

## What the note looks like

```
> [!quran] Al-Ikhlas 112:1-4
> قُلْ هُوَ ٱللَّهُ أَحَدٌ ﴿١﴾ ٱللَّهُ ٱلصَّمَدُ ﴿٢﴾ …
>
> (1) Say, "He is Allah, [who is] One, (2) Allah, the Eternal Refuge. …
>
> *Saheeh International*
```

The plugin styles the `quran` and `hadith` callout types. In settings you can choose a plain quote instead.

## Commands

Open the command palette and run **Islamic Notes: Insert Qur'an ayah**, **Insert hadith** or **Insert honorific**. They show the same list as the slash menu.

## Network use

The first time you look up a text, the plugin needs the internet. It contacts two services:

| Service | Used for | What the plugin sends |
| --- | --- | --- |
| [AlQuran Cloud](https://alquran.cloud) (`api.alquran.cloud`) | Qur'an text and translations | The surah number and the translation id, for example `/v1/surah/2/en.sahih` |
| [jsDelivr](https://www.jsdelivr.com) (`cdn.jsdelivr.net`), which serves the [hadith-api](https://github.com/fawazahmed0/hadith-api) data | Hadith text | The book and the number, for example `eng-bukhari/1.json` |

- No account, key or payment is needed.
- The plugin sends no note content and no personal data. It has no telemetry and no ads.
- Like any web request, the two services can see your IP address.
- The plugin saves each downloaded text in `cache.json` in its own folder. After that, the same text works offline. You can clear the saved texts in settings.

## Credits and copyright

- **Qur'an text:** from AlQuran Cloud. Its [Credits page](https://alquran.cloud/credits) lists the sources of the texts. The plugin shows the text as received, with one exception: the source adds the Bismillah to the front of ayah 1 in most surahs, and the plugin removes it because it is not part of that ayah.
- **Qur'an translations:** the AlQuran Cloud terms say that translations remain the copyright of their translators. The plugin writes the translator's name under each inserted translation. Use translations for personal study. If you republish one, follow the terms of its translator.
- **Hadith:** from [hadith-api](https://github.com/fawazahmed0/hadith-api) by fawazahmed0, which uses the Unlicense. The collections and translations come from their original authors. See that repository for the sources.
- **Accuracy:** the source data comes from volunteers, and some entries are incomplete (for example, English Bukhari 1 ends early). Check any text that matters for study or teaching against a printed mushaf or a trusted hadith source.
- This plugin is not affiliated with or endorsed by Obsidian.

## Honorifics

| Alias | Arabic | Meaning | Used for |
| --- | --- | --- | --- |
| `/saw` (also `/pbuh`) | ﷺ | Peace and blessings be upon him | The Prophet |
| `/swt` | سبحانه وتعالى | Glorified and exalted is He | Allah |
| `/ra` | رضي الله عنه | May Allah be pleased with him | A male Companion |
| `/raa` | رضي الله عنها | May Allah be pleased with her | A female Companion |
| `/rahum` | رضي الله عنهم | May Allah be pleased with them | Companions |
| `/rah` | رحمه الله | May Allah have mercy on him | A scholar who has passed away |
| `/as` | عليه السلام | Peace be upon him | A prophet or angel |

## Install

1. Build the plugin (or use the prebuilt `main.js`):

   ```sh
   npm install
   npm run build
   ```

2. Create a folder named `islamic-notes` in your vault's plugins folder:

   ```
   <vault>/.obsidian/plugins/islamic-notes/
   ```

3. Copy `main.js`, `manifest.json` and `styles.css` into it.

4. In Obsidian, open **Settings → Community plugins**, reload, and enable **Islamic Notes**.

## Settings

- **Block format** — callout or plain quote.
- **Qur'an** — translation, Arabic on or off, link to quran.com, and a limit on ayat per insertion (default 30).
- **Hadith** — Arabic, English and grade on or off.
- **Add a space after an honorific** — adds a space when the next character is not a space or punctuation.
- **Arabic font** — a font list such as `"Amiri Quran", "Scheherazade New"`.
- **Clear saved texts** — deletes the downloaded texts.

## Known limits

- Quoted Arabic gets right-to-left direction in reading view. In editing view, direction depends on how Obsidian lays out the line.
- The `/` menu opens at the start of a line or after a space. Insertion inside a list item moves the block to the start of the next line.

## License

[MIT](LICENSE).

## Development

```sh
npm install
npm run dev    # watch mode
npm run build  # type-check and production build
```
