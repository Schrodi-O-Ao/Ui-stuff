# system24 for Vivaldi -- two themes + a code-made wallpaper

| File | What it is |
|---|---|
| `system24-vivaldi.zip` | **system24** -- solid chrome. Ink tab strip, ink-blue toolbar and active tab, cobalt accents, square corners. Wallpaper on the start page. |
| `system24-vivaldi-unified.zip` | **system24 Unified** -- same colours, but "Colour position: Unified": the wallpaper shows behind the whole UI (blurred), pages sit in a framed card. |
| `system24-vivaldi-wallpaper.png` | The wallpaper on its own (2560×1440, 6 KB, 16 colours). |
| `system24-vivaldi-preview-*.png` | Previews of the mock used for testing (start page, panel, menu, unified). |

## Install

1. Vivaldi → Settings (Ctrl+F12) → **Themes**.
2. **Open Theme…** → pick `system24-vivaldi.zip` (or the unified one). It is added to "Installed Themes" with the wallpaper inside; nothing else to do.
3. Optional: edit any value in Vivaldi's theme editor -- the themes are ordinary themes, no CSS mods needed.

Re-importing an updated build may list it a second time (next to the old one) -- delete the older entry in the Themes list.

Vivaldi themes are a JSON file with ~25 values. The browser derives every colour of the UI from them; **you cannot write CSS rules in a theme** (that would need CSS mods). So the design work was choosing values whose *derived* ladder is consistent everywhere. The two that matter:

* **`contrast: 0.5`** -- below 0.5 the derived border colour collapses to pure black, so on a dark background **every 1px frame disappears** (toolbar buttons, address bar, dialog edges). At 0.5 the border becomes `#333338`: a real hairline. This was the biggest single defect of a naïve dark theme here.
* **`colorHighlightBg: #82B1FF`** -- Vivaldi uses the highlight colour both as *fill* (selected menu items, badges, primary buttons on hover, focus rings) and as *text on dark* (primary button label at rest, selected segment of segmented controls). With a dark cobalt the text-on-dark uses fall to ~2.5:1 (barely readable). Clear-blue gives 8.4–9.7:1 as text and black-on-clear (9.7:1) as a fill. The visible consequence: selected items are clear-blue with **black** text, which is the one place system24 looks lighter than black.

Palette used: background `#0C0C12` (near-black, lifted just enough that hover/pressed layers exist), text `#D2D5E0`, accent `#13296E` (ink-blue -- Vivaldi paints the whole main bar in the accent, so a bright blue would be a huge blue bar), highlight `#82B1FF`, radius 0, transparency 0.8, no blur, accent saturation limit 1 (Vivaldi desaturates the accent by this factor on *every* window, so anything under 1 greys the accent).

