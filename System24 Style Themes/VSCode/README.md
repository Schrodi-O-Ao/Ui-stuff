# system24 VS Code Theme
## Design

- **Surfaces:** pure black editor and chrome, with near-black graphite panels and deep navy inset surfaces.
- **Text:** near-white primary text; readable blue-grey secondary text; restrained grey comments.
- **Syntax:** sky blue for functions, ice blue for strings, clear blue for numbers and built-ins, bright violet for keywords and control flow, soft violet for types and declarations, and pale blue for properties.
- **Focus and selection:** visible cobalt selection, sky-blue focus borders and cursor, and white-on-black / black-on-white active states.
- **No unrelated warm hues:** error, warning, and information states use distinct white, ice-blue, and sky-blue treatments to stay within the requested palette.

The theme intentionally keeps the editor itself pure black. Panels use subtle graphite differences, while boundaries and focus states use stronger borders so the interface remains legible without relying on gradients or shadows.

## Install

### Recommended: install the VSIX

1. Open VS Code.
2. Open the Command Palette (`Ctrl+Shift+P`).
3. Run **Extensions: Install from VSIX...**.
4. Select the `.vsix` file that pops up.
5. Open **Preferences: Color Theme** and select the theme.

### From source

Open this folder as a VS Code extension project and press `F5` to launch an Extension Development Host. The theme will appear in the colour theme picker in that window.

## Side note about the Typography

A VS Code colour theme cannot install or bundle a font, so install DM Mono separately if you want to reproduce that part of the original look. Then add this to your VS Code `settings.json`:

```json
{
  "editor.fontFamily": "'DM Mono', 'Cascadia Mono', Consolas, monospace"
}
```

The source CSS also specifies square corners and custom panel geometry. Those are layout/styling rules, not colour-theme properties, so this adaptation focuses on the colours and syntax system rather than injecting unsupported UI CSS.

## Files

- `themes/system24-vscode-color-theme.json` -- the actual VS Code colour theme.
- `package.json` -- the extension manifest that registers the theme.

No JavaScript, runtime code, or external dependencies are required.
