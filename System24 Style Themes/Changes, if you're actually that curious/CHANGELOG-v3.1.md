# system24 theme pack -- what changed (v3.1)

Eight files, same names as the originals. Install them exactly as before:

| Site | File | Where |
|---|---|---|
| Discord | `system24-discord.theme.css` | BetterDiscord / Vencord themes (CSS only -- no JS needed) |
| Obsidian | `system24-obsidian.css` | `.obsidian/snippets/` (CSS only -- no JS needed) |
| GitHub | `system24-github.user.css` + `system24-github.user.js` | Stylus + Tampermonkey |
| Reddit | `system24-reddit.user.css` + `system24-reddit.user.js` | Stylus + Tampermonkey |
| X / Twitter | `system24-x.user.css` + `system24-x.user.js` | Stylus + Tampermonkey |

## One state language everywhere

* **Hover** = subtle white wash (8–10%) + white text + 2px clear-blue marker on the left edge. Nothing moves, nothing inverts.
* **Selected** = cobalt tint (36%) + 3px white marker. Tabs use a 2px white marker on the bottom line instead.
* **Pressed** = cobalt-3. **Focus** = 2px sky outline. **Primary** = cobalt fill, white text. **Danger** = black fill, white frame, white text (hover white/black). **Disabled** = panel fill, dashed grey frame, dim text.
* Frames (panels, cards, popups) are grey and **never change on hover**; only the focused composer / input gets the white or sky border.
* The palette is unchanged: black, white, grey, cobalt/sky/ice blues, violet for likes/tags/Grok.

## Per site

**Discord** -- List rows no longer slide sideways on hover; unread / mention / DM count badges are black-on-white (the inner count span was white-on-white); menus, autocomplete and the quick switcher use wash + marker instead of a full white inversion (which also made nested submenus see-through); link-style buttons use the link colour (they were cobalt-on-black, ~2.9:1); the send-button icon is white on cobalt; the typing indicator is anchored to the composer, raised above the message strip and no longer collides with the "input" label; the "channel" label is no longer clipped by the subtitle bar; panel borders no longer flash white when you hover them.

**Discord v3.1 (the three follow-ups)**

* **Scrollbars are now text-mode style.** One framed groove (12px, 10px for Discord's "thin" lists), a flat square thumb with a 1px clear-blue edge, and square arrow caps at both ends (◀ ▲ ▼ ▶, grey arrow, lighter on hover, cobalt while pressed). The caps and the bar are always there, also in the chat / channel / member lists where Discord normally fades the scrollbar in on hover. Discord's hairline scrollbars become 6px squares without caps, the message box and plain textareas keep a square thumb without caps (two caps do not fit a two-row box), and lists that Discord marks as scrollbar-less are left alone (the old rule forced a bar on them and stole a strip of content). Set `--scrollbar-arrows: off` in the `body` block for square bars with Discord's own fade behaviour and no caps.
* **Usernames follow the palette.** Discord writes role colours as inline styles, so green / pink / red names could not be recoloured by a selector. The theme now repaints the glyphs with `-webkit-text-fill-color: oklch(from currentcolor …)`: each role's hue is folded into 230–302° (warm roles → blue, green → azure, cool roles → violet), chroma is capped and lightness is kept between 0.68 and 0.93, so names stay distinguishable and every one of them keeps ≥ 6.9:1 on black -- including the black / navy "invisible" roles, which become grey. It applies to message headers, replies, the member list, the typing line and Nitro name-effect gradients. `--role-colours: uniform` makes every coloured name white, `native` leaves Discord's colours alone. The small role *dots* (used when Discord's role display is set to "dot") keep their role colour -- the colour is an SVG attribute, not a CSS colour.
* **The stray bars beside the message box are gone.** They were the theme's sky-blue focus ring around the text editor; the composer's clipping container cut off its top and bottom edges and left two bars at the sides whenever you clicked in to type. The editor no longer gets a ring -- the composer's white frame shows focus. Same for search boxes.
* **The padlock at the right of the composer is not from the theme or from Discord's stock composer** (the current client has no lock element there). It is almost certainly a client-mod button -- a Vencord / BetterDiscord plugin that adds a lock next to the message box (for example an end-to-end-encryption userplugin that only appears in DMs). It is not inside the theme's reach because plugin buttons use Discord's own button classes. If it is a Vencord chat-bar button, the cleanest fix is to toggle that button off in Vencord (current Vencord adds a toggle for each chat-bar button to the menu you get by right-clicking the message box) or to disable the plugin. Otherwise paste this in DevTools while the lock is visible and send me the output, and I will add a rule for it: `document.querySelectorAll('[class*="channelTextArea_"] button, [class*="channelTextArea_"] [role="button"]').forEach(b => console.log(b.outerHTML.slice(0, 300), '|', b.getAttribute('aria-label')))`.

**Obsidian** -- Rewritten against the real 1.16 `app.css`: dead selectors fixed (the ribbon, backlink counts, search hover names); the active tab, the focused editor tab, command-palette items and menu items no longer invert to white -- they use the shared marker system; file rows no longer shift 3px on hover; settings rows are separated by hairlines instead of raised cards; the scrollbar is grey instead of saturated cobalt; every panel border no longer turns white on hover; the close-button and copy-code hovers are not inverted; checkboxes use 1px frames.

**GitHub** -- 1,890 Primer tokens mapped (incl. the new `--display-*`/`--base-*` ladders and the brand system) so no native green/orange/purple leaks; the "Sign up" button is white-on-cobalt (was black-on-cobalt); rows, menu items, tree items, select-menu items use wash + marker; counters keep their muted look on hover (previously white-on-white); inputs have one frame instead of two; 1px frames + hairlines everywhere; overlays have 1px grey borders and a 60% black backdrop.

**Reddit** -- Shreddit tokens mapped as fg/bg pairs (157 tokens, also injected into Shadow-DOM components by the userscript): the "Join" button is white-on-ink (was dark-on-dark), the disabled "Post" button is dim-on-ink-2 (was dim-on-cobalt), upvote/downvote are sky/violet, danger buttons are white-framed; panels and cards have hairlines; nav/menu items use wash + marker; the presence/online dot is sky and never gets black text; Old Reddit titles, links, tabs, vote arrows and the submit box were redone.

**X / Twitter** -- The "huge black rectangle" around the Grok / DM popups: the old theme painted every `[role="dialog"]`, `[data-testid="Dropdown"]` and hover-card black with a 2px border -- on real X those are often full-viewport transparent anchor wrappers. The theme now paints **only boxes X paints itself** (inline `background-color`) and leaves anchors and backdrops alone. Menu items no longer turn invisible on hover, tabs no longer invert to white, the notification / DM badges are white pills with black digits, the Grok and DM floating buttons are black squares with a grey frame (no glow), and the userscript remaps X's inline colours while preserving alpha and priority (previously it wrote `!important` cobalt over the stylesheet and turned transparent borders opaque).

## How it was verified

* Mock pages built for each site (Discord with the current hashed class names, Obsidian on the real `app.css`, Reddit with Shreddit + Old Reddit CSS, X's legacy React DOM), plus live GitHub (12 page types).
* A Playwright audit compares base vs themed renders: invisible / low-contrast text, vanishing indicators, new large boxes, layout shift, and real mouse-hover sampling (contrast, shift, treatment histogram).
* Result: 0 invisible and 0 low-contrast text in all views (Discord 10, Obsidian 11, Reddit 7, X 11, GitHub 12 live pages); 0 hover-induced invisible text or shift.
* Discord v3.1: the scrollbars were rendered in Chromium with real (non-overlay) scrollbars painted, on every scroller variant Discord currently ships (thin, auto, the new ghost and hairline bars, horizontal ones, and scrollers too short for two caps); the composer fix was rendered with the message box focused (before/after sheet `system24-discord-composer-focus.png`); every mapped role colour was measured (24 common role colours → 6.9–14.6:1 on black). The role-colour remap needs Chromium 119+ (relative colour syntax) -- Discord’s desktop client is well past that; on anything older it falls back to one flat ice-blue.

## Font note

GitHub and x.com both block Google Fonts with their Content Security Policy, so the original `@import` for DM Mono silently never loaded there (you were seeing the fallback monospace). The GitHub and X userscripts now register DM Mono (latin subset, 5 faces, OFL) as `FontFace` objects built from an embedded binary, which needs no network request and is therefore not affected by the page CSP. Discord, Obsidian and Reddit still load the font the normal way.

## Limits worth knowing

* Discord, Reddit, X and Obsidian were verified on the mocks, not on the live logged-in apps (Reddit and X block headless access). Discord's theme relies on the class hashes of the current client; when Discord rebuilds its CSS, the base theme and the overrides need the same update as before.
* The Reddit "online indicator disappears" report could not be reproduced in the mock. The new theme avoids the likely causes (no black text on presence elements, the dot is drawn from a token, Shadow-DOM pills get the same tokens) -- if it still happens on the live site, tell me which view.
* Logged-out x.com now serves a new Tailwind client with `--x-*` tokens; the CSS sets those tokens too, but the structural rules target the classic React client the mock reproduces.
* Discord and Obsidian: CSS alone is sufficient -- none of the fixes needed JavaScript.
* The scrollbar caps depend on how Chromium lays out CSS-styled scrollbars (it puts both buttons at both ends; the theme hides the two duplicates). This was pixel-checked in Chromium 143; a future Chromium could change that layout, in which case the caps would look odd and `--scrollbar-arrows: off` reverts to plain square bars.
