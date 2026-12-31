# system24 themes (WIP)

Edits of existing themes (originally inspired by [refact0r's system24](https://github.com/refact0r/system24)), kept here so I don't lose them locally. Current versions live in [`System24 Style Themes/`](System24%20Style%20Themes/README.md), organised into one folder per app; older versions are in [`Deprecated/`](Deprecated/).

## Files & setup

| App | Folder / File(s) | How to load |
| --- | --- | --- |
| Discord | `System24 Style Themes/Discord/system24-discord.theme.css` | Built-in themes folder (Vencord / BetterDiscord / Equicord). CSS only, no JS. Older versions in `Deprecated/discord/` (v2.4.0, v3.0) |
| Obsidian | `System24 Style Themes/Obsidian/system24-obsidian.css` | Vault `.obsidian/snippets/` folder; enable under Settings → Appearance → CSS snippets |
| GitHub | `System24 Style Themes/GitHub/system24-github.user.css`, `system24-github.user.js` | Stylus (`.user.css`) and Tampermonkey (`.user.js`) |
| Reddit | `System24 Style Themes/Reddit/system24-reddit.user.css`, `system24-reddit.user.js` | Stylus (`.user.css`) and Tampermonkey (`.user.js`) |
| X / Twitter | `System24 Style Themes/X/system24-x.user.css`, `system24-x.user.js` | Stylus (`.user.css`) and Tampermonkey (`.user.js`) |
| VSCode | `System24 Style Themes/VSCode/system24-obsidian-color-theme.json`, `system24-obsidian-vscode-source/` + `.zip` | Colour theme adapted from the Obsidian palette. Install the extension from the VSIX / source folder (Extensions: Install from VSIX, or F5 the unpacked source), or copy the JSON into your extensions. Select **system24 Obsidian** in the Colour Theme picker. Install DM Mono separately and set `editor.fontFamily` to match |
| Vivaldi | `System24 Style Themes/Vivaldi/system24-vivaldi.zip`, `system24-vivaldi-unified.zip` | Settings → Themes → Open Theme for the `.zip` (the `.json` is the readable `settings.json` source). For the full UI mod, enable Allow for using CSS modifications in `vivaldi://experiments`, then select the folder containing `system24-vivaldi.css` under Settings → Appearance → Custom UI Modifications. Details in `Vivaldi/README.md` |
| Pixel set | `System24 Style Themes/Pixel Set/` | A handful of pixel-art cats and other designs |

The general idea is to keep a consistent look across the different apps, with a mostly black and dark-blue palette, blue highlights, violet accents, and DM Mono.

Each theme has been adjusted to fit its respective application rather than simply applying the same colours everywhere.

Some things may break as the respective apps update, particularly where their internal styling changes.

## Palette

- Canvas & panels: `#000000`, `#07070a`, `#0e0e14`, `#14141c`
- Text & borders: `#ffffff`, `#e6e8f0`, `#d2d5e0`, `#9499ad`, `#7a8096`, `#5e6275`, `#26262e`
- Blues: `#060b1d`, `#0c1a47`, `#132a6e`, `#2348cc`, `#2f56e8`, `#82b1ff`, `#64c8ff`, `#c2d6ff`
- Violet accents: `#1c1442`, `#5b46c4`, `#a799ff`, `#c8bfff`

Font: `DM Mono` (loaded from Google Fonts with monospace fallbacks).
