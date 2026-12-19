# Project Rules

## Icon rule

Whenever you would use a generic icon (from an icon library, an icon font, an emoji, or a stock/default icon such as Lucide, Heroicons, Font Awesome, Material Icons), do not use it. Always design a unique, custom SVG icon as the substitute.

- Icons are inline SVG, drawn on a 24x24 viewBox.
- Consistent style across all icons: 1.75px stroke, round line caps and joins, no fill by default, matching the line style of the NEXTECH cube logo.
- Use currentColor for strokes so icons follow the theme. Use one small accent detail per icon (a dot, a corner, a highlighted edge) filled with var(--logo-accent, #2f7d12) to tie into the brand.
- Draw icons around the site's theme (repair, devices, teardowns, guides) rather than generic shapes, for example a screwdriver-and-chip for "Repair catalog", a phone with a wrench for "Troubleshoot", a bookmark with a corner fold for "Saved guides".
- Never copy path data from an existing icon set. Every icon must be drawn from scratch.
- Decorative icons get aria-hidden="true". Icons that carry meaning on their own get role="img" and an aria-label.
- No external icon libraries, icon fonts, or emoji used as icons.
- Keep all icons in one place (a single icons.js file or an inline <svg> sprite with <symbol> elements, whichever fits the project) so they can be reused with <use>.

### How this project implements the rule

- The single source of truth is `icons.js`. It defines every `<symbol>` from scratch and mounts one hidden inline sprite (`#nextech-icon-sprite`), so `index.html`, `script.js`, `icons-preview.html`, and the Bubble UI page all reuse the same icons with `<use href="#icon-name"></use>`.
- Use the `.icon` class (20px), `.icon-sm` (16px), or `.icon-xs` (14px) for sizing. The symbols carry the 1.75px stroke, round caps/joins, and `currentColor`; accent details use `style="fill:var(--logo-accent, #2f7d12);stroke:none"`.
- `--logo-accent` is `#2f7d12` in light theme and `#a7f36b` in dark theme (the same accent as the logo). On the bright primary button fill it stays dark for legibility.
- The logo cubes (brand marks) and the `device-svg` teardown illustrations are custom artwork, not UI icons, and are intentionally left out of the icon sprite.
- `icons-preview.html` renders every custom icon at 24px and 48px in both themes; update the preview whenever an icon is added or changed.
