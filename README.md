# jingkunqiu.github.io

Source of my personal homepage, <https://jingkunqiu.github.io>.

GitHub Pages rebuilds the site about a minute after every commit to `main`.

## Updating the content

The text of the site lives in a few small files. Edit them on GitHub, commit, and the site updates itself.

| To change | Edit |
| --- | --- |
| Name, tagline under the name, primary email | `_config.yml` |
| About page: introduction, education, research interests, email addresses | `_data/about.yml` |
| Awards | `_data/awards.yml` |
| Presentations | `_data/presentations.yml` |
| Links in the top bar | `_data/nav.yml` |
| Links under "Elsewhere" in the footer | `_data/links.yml` |

Each file starts with a comment that explains its fields. To add an award or a talk, copy an existing block, paste it where it should appear, and change the values.

Two rules keep the build working:

- keep the double quotes around every value;
- keep the indentation as it is (two spaces, no tabs).

If a commit breaks one of these, GitHub sends an email that the page build failed and the site stays on the previous version until the file is fixed.

### Photos

Each page shows one photo, set in the `photo:` block at the top of `index.html`, `awards.html` and `presentations.html`. To replace one, upload the new image and update `src`, `width` and `height` (in pixels) and `alt` (a short description for readers who cannot see the image). Add a `caption: "..."` line to show a caption under the photo.

### Icons

The `icon` fields take one of these names:

`hi` `cap` `book` `infinity` `tesseract` `thermo` `mail` `trophy` `plane` `star` `medal` `board` `screen` `mic` `question` `dot`

The icons are drawn as ASCII art in `_dev/icons.txt`. To change one or add a new one, edit that file and run `python3 _dev/build_icons.py`, which rewrites `_data/icons.yml`.

## How it is put together

The site is plain Jekyll, built by GitHub Pages with no plugins and no theme.

| Path | What it is |
| --- | --- |
| `index.html`, `awards.html`, `presentations.html`, `404.html` | The pages. Each one lays out the content of a data file. |
| `_layouts/default.html` | The frame shared by every page. |
| `_includes/` | Top bar, footer, site mark and the icon helper. |
| `assets/css/site.css` | All of the styles. |
| `assets/js/site.js` | Optional extras: the menu on small screens, the number-key shortcuts and the filter on the Presentations page. The site works without it. |
| `assets/fonts/` | The two typefaces, with their licences. |

To preview changes on your own computer, install Ruby, then run `gem install jekyll webrick` once and `jekyll serve` in this folder.

## Credits

The design is inspired by [claude.dev](https://claude.dev). The typefaces are [Figtree](https://github.com/erikdkennedy/figtree) and [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono), both under the SIL Open Font License 1.1. The pixel icons were drawn for this site.
