# jingkunqiu.github.io

Source of my personal homepage, <https://jingkunqiu.github.io>, in English, Chinese and Dutch.

GitHub Pages rebuilds the site about a minute after every commit to `main`.

## Updating the content

The text of the site lives in a few small files. Edit them on GitHub, commit, and the site updates itself.

| To change | Edit |
| --- | --- |
| Name, tagline under the name, primary email, the description search engines show | `_config.yml` (the descriptions of the other pages are at the top of each page file) |
| Home page: introduction, experience, research interests, email addresses | `_data/about.yml` |
| Publications | `_data/publications.yml` |
| Awards | `_data/awards.yml` |
| Talks | `_data/presentations.yml` |
| Links in the top bar, their order and their shortcut letters | `_data/nav.yml` |
| Links under "Elsewhere" in the footer | `_data/links.yml` |
| Words around the content (buttons, headings, labels) | `_data/i18n.yml` |

Each file starts with a comment that explains its fields. To add a paper, an award or a talk, copy an existing block, paste it where it should appear, and change the values.

E-mail addresses are written as usual in `_config.yml` and `_data/about.yml`, but the pages never contain them: as on KU Leuven's pages, visitors see them after clicking **Show e-mail**, which keeps them away from programs that collect addresses from web pages.

The PDFs of posters and of long versions of papers are kept away from such programs in the same way. They may show e-mail addresses, so the pages never link to these files in their source: each **Poster PDF** link on the Talks page and each **Long version PDF** link on the Publications page gets its file's address only when a visitor reaches for it, and then downloads the file (`_includes/file-data.html`). Without JavaScript the links are not shown. Like the addresses in `_config.yml`, the files themselves can still be found in this repository on GitHub.

The footer's "Last updated" date fills itself in: it is the day of the latest commit to `main`, in UTC (set by `timezone` in `_config.yml`).

### Languages

All languages come from the same files. A field whose name ends in `_zh` is the Chinese version of the field before it, and one whose name ends in `_nl` the Dutch version:

```yaml
- year: "2025"
  title: "National Scholarship"
  title_zh: "国家奖学金"
  title_nl: "Nationale excellentiebeurs"
```

Every page has one address and holds all languages. In English it shows `title`, in Chinese `title_zh` and in Dutch `title_nl`. When an entry has no such field, that version shows the English text, which is what you want for the titles of papers and talks.

Visitors see the first language of their browser that the site has, or English if it has none of them. The 文A button in the top bar stands for this; its menu offers Chinese (中文), English (Eng) and Dutch (Ned), and a choice is kept in the visitor's browser and applies to every page. An address therefore never decides the language. The first script in `_layouts/default.html` picks the language, and the button switches it in place, without loading another page. Without JavaScript, a page shows its content in every language, one below the other.

The Dutch, in the usage of Belgium, is a machine translation that no person has checked. The small print at the bottom left of the Dutch pages says so and invites corrections by e-mail (`translation_note` in `_data/i18n.yml`; take the line out once somebody has checked the translation). When you change an English text, change its `_nl` field too, or delete it, so that the Dutch version shows the new English text rather than an old translation. In `_data/i18n.yml`, where each language has a block of its own, keep every line in every block: a line that is missing there leaves an empty place on the page, not the English word.

Search engines and link previews see one page: its title in English, and its description in English followed by the Chinese.

Three rules keep the build working:

- keep the double quotes around every value;
- keep the indentation as it is (two spaces, no tabs);
- inside a value, write a backslash before a double quote (`\"`) and two backslashes for one backslash (`\\`), for example `"On \"optimal\" tests"` or `"$\\ell_2$-norm"`. Better still, type symbols directly (ℓ₂, α). A single backslash before a letter turns into an invisible character or stops the build.

If a commit breaks one of these, GitHub sends an email that the page build failed, naming the file and line, and the site stays on the previous version until the file is fixed.

Mark one entry per list with `featured: true` to show it large at the top. When you copy that entry to make a new one, remove the line from one of the two (if two are marked, the first is shown large and the other stays in the list). On the Publications and Talks pages, each filter tab also shows one entry large: the featured entry when it belongs to that tab, otherwise the first entry of the tab in the file. Without a featured entry, no entry is shown large.

### Photos

The Home, Awards and Talks pages each show one photo, set in the `photo:` block at the top of the page file: `index.html`, `awards.html` and `presentations.html`. To replace one, upload the new image and update `src`, `width` and `height` (in pixels), `alt` (a short description for readers who cannot see the image), `alt_zh` and `alt_nl` (the same in Chinese and in Dutch). To show a caption under the photo, add the lines `  caption: "..."`, `  caption_zh: "..."` and `  caption_nl: "..."` inside the `photo:` block, indented by two spaces like `alt:`.

### Icons

The `icon` fields take one of these names:

`hi` `chat` `cap` `book` `building` `journal` `paper` `infinity` `tesseract` `thermo` `mail` `trophy` `plane` `star` `medal` `board` `poster` `screen` `mic` `question` `dot` `translate` `sun` `moon` `monitor` `lang-zh` `lang-en` `lang-nl`

The icons are drawn as ASCII art in `_dev/icons.txt`. To change one or add a new one, edit that file and run `python3 _dev/build_icons.py`, which rewrites `_data/icons.yml`.

### Accessibility

The five pages, in every language, are meant to meet level AA of [WCAG 2.2](https://www.w3.org/TR/WCAG22/), the W3C's standard for accessible websites. The PDFs are not covered. When you edit the site:

- say in `alt`, `alt_zh` and `alt_nl` what a photo shows and, where it matters, who is in it;
- let the words of a link tell where it leads, rather than "here";
- say in words, too, what an icon tells, because screen readers do not read the icons out;
- write out an abbreviation the first time it appears on a page, as in "American Geophysical Union (AGU) Annual Meeting";
- start a new page with its title as the main heading (`# Title` in Markdown, or the line with `<h1>` as in `_includes/pages/publications.html`), and make the headings under it second-level ones (`##` or `<h2>`);
- if you change a color in `assets/css/site.css`, keep a contrast of at least 4.5:1 for text (it is 7:1 now) and 3:1 for the underline of a link or a button, in light and in dark mode;
- keep the buttons that turn the letter keys off, which the standard asks for (2.1.4).

## How it is put together

The site is plain Jekyll, built by GitHub Pages with its default plugins and no theme. Any Markdown file you add to the repository becomes a page of the site, with the same text in every language. (If that text is in Chinese or Dutch, write `lang: zh` or `lang: nl` between two `---` lines at its top.) To add a page in all languages with its own place in the top bar, copy `publications.html`, give it a new `ref:` and its own titles and descriptions, and add that `ref` to `_data/nav.yml`, with a shortcut letter that no other link uses. The last line of the file names the file in `_includes/pages/` that holds the page body: make a new one there, in HTML, and put its name in that line. Where the languages differ, write `{% if lang == "zh" %}中文{% elsif lang == "nl" %}Nederlands{% else %}English{% endif %}` in it.

To add a language, such as French (`fr`), go in this order, because the site has the language as soon as its block is in `_data/i18n.yml`:

1. In `assets/css/site.css`, copy the line that begins with `:root[data-lang="nl"]` and the one that begins with `:root[data-lang-chosen="nl"]`. In the copies, change every `"nl"`, with its quotes, to `"fr"`; the letters nl in the word `data-only` stay. (Without these lines, visitors in that language see the page in all languages at once.)
2. Draw its icon, `lang-fr`, in `_dev/icons.txt` and run `python3 _dev/build_icons.py`, as under Icons. (Without it, the button shows a dot.)
3. Give the other files fields that end in `_fr`. Where there is none, the English text shows.
4. In `_data/i18n.yml`, copy the whole block `nl:`, write `fr:` in place of its first line and translate the rest, `html_lang` and `og_locale` included.
5. In `_includes/nav.html`, add `fr` to the list `zh,en,nl`.

| Path | What it is |
| --- | --- |
| `index.html`, `publications.html`, `awards.html`, `presentations.html`, `404.html` | The pages: settings at the top, then one line that brings in the page body. |
| `_includes/pages/` | The page bodies, shared by all languages. |
| `_layouts/default.html` | The frame shared by every page, and the script that picks the language. |
| `_includes/` | Top bar, footer, site mark, icon helper and the language helpers: `languages.html` prints a page body in every language, `tr.html` one field in the language at hand. |
| `assets/css/site.css` | All of the styles. |
| `assets/js/site.js` | Extras: the menu on small screens, the letter-key shortcuts, the language and theme menus in the top bar, the filter tabs on the Publications and Talks pages, showing the e-mail addresses, and the links to the PDFs of posters and long versions of papers. The site works without it, except that the e-mail addresses, those links and the theme button stay hidden, and that the language button has no menu but switches to the next language. The theme button shows a monitor while the site is dark or light as the visitor's device is set; its menu offers the sun and the moon, and a choice is kept in their browser. Printing is always light. |
| `assets/fonts/` | The two typefaces, with their licenses. |
| `assets/files/` | Files the pages offer: the PDFs of posters (the `poster` field in `_data/presentations.yml`) and of long versions of papers (the `long_version` field in `_data/publications.yml`). |

To preview changes on your own computer, install Ruby, then run `gem install jekyll webrick` once and `jekyll serve` in this folder.

## Credits

The design is inspired in part by [claude.dev](https://claude.dev). The typefaces are [Figtree](https://github.com/erikdkennedy/figtree) and [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono), both under the SIL Open Font License 1.1. The pixel icons were drawn for this site.
