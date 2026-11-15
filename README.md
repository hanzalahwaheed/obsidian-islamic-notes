# Islamic Notes

An Obsidian plugin that inserts Qur'an ayat, hadith and Arabic honorifics into your notes with a slash command.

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

## Where the text comes from

- Qur'an text: [AlQuran Cloud](https://alquran.cloud/api).
- Hadith text: [fawazahmed0/hadith-api](https://github.com/fawazahmed0/hadith-api), served by jsDelivr.

The plugin downloads a text the first time you use it, then saves it in `cache.json` in the plugin folder. After that the text works offline. This means the first lookup of each surah or hadith needs an internet connection. You can clear the saved texts in settings.

Check any text that matters for study or teaching against a printed mushaf or a trusted hadith source. The source data comes from volunteers, and some entries are incomplete (for example, a few Bukhari entries end early).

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

## Development

```sh
npm install
npm run dev    # watch mode
npm run build  # type-check and production build
```
