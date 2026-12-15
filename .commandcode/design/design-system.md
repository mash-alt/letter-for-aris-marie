# Design system: A Letter for Aris Marie

**Register:** brand. An eight-scene, full-viewport digital letter slideshow. Light only; the warm paper surface is the identity.

Source of truth for every token below is `:root` in `../../styles.css`. Components consume the custom properties, not the raw values. No raw color literals remain outside `:root`; overlays and glows derive with `color-mix(in srgb, var(--token) N%, transparent)`.

---

## Color system

| Token | Value | Role |
|---|---|---|
| `--paper` | `#fbf5ec` | Page background, disabled button surface |
| `--surface` | `#fffdf8` | Letter sheet, photo frames, music toggle rest fill, primary button text |
| `--highlight` | `#ffffff` | Seal inset highlight, particle tint |
| `--blush` | `#f4dedb` | Background glow, toggle hover, particle tint |
| `--blush-deep` | `#e9c5c1` | Text selection |
| `--rose` | `#c88f8b` | Brand heart, divider heart, portrait earrings, particle tint |
| `--gold` | `#c2a167` | Music toggle border, progress hover, hairlines, photo arcs |
| `--gold-deep` | `#82602f` | Accent text (`em` in titles, kicker, closing line, dates), active progress bar |
| `--gold-soft` | `#e6d3ae` | Completed progress segments, background wash |
| `--ink` | `#3d2c24` | Primary text, primary button fill, seal heart |
| `--ink-hover` | `#4c392f` | Primary button hover, pressed toggle hover |
| `--ink-soft` | `#6e564a` | Body copy, nav/brand, ghost button text |
| `--ink-muted` | `#7a6153` | Captions, hints, scene counter |
| `--line` | `rgba(61, 44, 36, 0.14)` | Frame borders, letter border, header hairline |
| `--line-strong` | `rgba(61, 44, 36, 0.26)` | Inactive progress bars, ghost button border |
| `--focus` | `#7c5a2e` | Focus ring (`2px`, offset `3px`) |

### Measured contrast (WCAG 2.1)

| Pair | Ratio |
|---|---|
| `--ink` on `--paper` | 12.23:1 |
| `--ink` on `--surface` | 13.04:1 |
| `--ink-soft` on `--paper` | 6.26:1 |
| `--ink-soft` on `--surface` | 6.68:1 |
| `--ink-muted` on `--paper` | 5.29:1 |
| `--ink-muted` on `--surface` | 5.64:1 |
| `--gold-deep` on `--paper` | 5.29:1 |
| `--gold-deep` on `--surface` | 5.64:1 |
| `--surface` on `--ink` (primary button) | 13.04:1 |
| `--surface` on `--ink-hover` | 10.68:1 |
| `--focus` on `--paper` | 5.77:1 |

All text and accent pairs clear 4.5:1. `--rose` and `--gold` are used for decorative fills and rules, never for text.

---

## Typography

| Token | Stack | Role |
|---|---|---|
| `--font-display` | "Cormorant Garamond", "Iowan Old Style", Georgia, serif | Scene titles, hero, closing line, photo names |
| `--font-hand` | "Caveat", "Segoe Script", "Bradley Hand", cursive | Kickers, handwritten asides, the letter, sign-offs |
| `--font-body` | "Jost", "Avenir Next", "Segoe UI", system-ui, sans-serif | Body copy, hints, controls, captions |

| Token | Value | Use |
|---|---|---|
| `--text-sm` | `0.9375rem` | Counter, hints, button labels, captions, letter date |
| `--text-base` | `1.0625rem` | Base body size, letter meta |
| `--text-letter` | `clamp(1.2rem, 1.7vw, 1.32rem)` | Handwritten letter lines and sign-off |
| `--text-title` | `clamp(2.15rem, 5.2vw, 3.9rem)` | Scene titles |
| `--text-hero` | `clamp(3rem, 9vw, 6.5rem)` | Opening headline |
| `--text-hand` | `clamp(1.5rem, 3.2vw, 2.15rem)` | Handwritten asides and pull lines |

Weights: display 500 regular / 600 for photo names; hand 400–600; body 400. Title emphasis uses italic + `--gold-deep`. Body copy runs 1.65–1.8 line-height with a 30–43rem measure.

**Not yet tokenized:** component-local `clamp()` sizes for body/lead/caption text, individual line-height and letter-spacing values, and the embedded palette of the replaceable illustration `assets/memory-2.svg` (the real photos live in `assets/img/` and keep their own colors).

---

## Spacing scale

Base unit 4px: `--space-1` 0.25rem · `--space-2` 0.5rem · `--space-3` 0.75rem · `--space-4` 1rem · `--space-5` 1.25rem · `--space-6` 1.5rem · `--space-8` 2rem.

Fluid macro rhythm (scene padding, gutters, cover-safe footer padding) is component-local `clamp()`.

---

## Component tokens

**Radius by role**

| Token | Value | Role |
|---|---|---|
| `--radius-photo` | `3px` | Portrait, polaroid, and final photo frames (inner image corners use 2px) |
| `--radius-sm` | `4px` | Buttons, skip link, progress bars, focus radius |
| `--radius-paper` | `10px` | Letter sheet |
| `--radius-pill` | `999px` | Music toggle only |

**Depth**

| Token | Value | Role |
|---|---|---|
| `--shadow-soft` | `0 16px 34px -24px rgba(61, 44, 36, 0.45)` | Letter sheet |
| `--shadow-photo` | `0 12px 24px -18px rgba(61, 44, 36, 0.4)` | Photo frames at rest |
| `--shadow-photo-hover` | `0 20px 34px -22px rgba(61, 44, 36, 0.45)` | Photo frames on hover |

**Stacking:** particles canvas `0`, app `1`, header/progress in flow, skip link and noscript note `100`.

**Breakpoints:** `860px` (split scenes stack, photos shrink), `560px` (brand text hidden, footer hint hidden, full-width buttons, smaller frame tilt), `max-height: 620px` (scenes top-align so tall content scrolls naturally).

**Focus ring:** `2px solid var(--focus)` offset `3px`; programmatic heading focus targets (`tabindex="-1"`) deliberately carry no ring. Inactive scenes use `inert` + `aria-hidden`.

---

## Controls

| Control | Rest | Hover | Active / pressed | Disabled |
|---|---|---|---|---|
| Next / Read again (`.btn--primary`) | Ink fill, surface text, arrow icon | `--ink-hover` fill, lifts 1px | Settles back | — |
| Back (`.btn--ghost`) | Transparent, `--line-strong` border, ink-soft text | Surface fill, gold border, ink text | — | 40% opacity, not focusable, `disabled` |
| Music toggle | Surface pill, gold border, note icon + "Play music" | Blush fill, gold-deep border, lifts 1px | `aria-pressed="true"`: ink fill, pause icon, "Pause music" | "Music unavailable" if Web Audio missing |
| Progress segment | 32px-tall target, 4px `--line-strong` bar | Gold bar | Active gold-deep bar scaled 1.5×; complete gold-soft; `aria-current="step"` | — |
| Brand home (heart + "for Aris Marie") | Ink-soft italic serif | Ink | — | — |
| Scene stage | Entire stage is clickable (`cursor: pointer`) | — | Advances to next scene; ignores links/buttons/text selection | — |

All controls keep a 44px minimum hit height except progress segments (32px height, ≥31px width at 320px, separated by 4px gaps). Navigation is synchronous, no loading states exist.

---

## Scenes and navigation

1. **Opening** — "a very serious letter for you" with seal mark, kicker, lead, handwritten hint, and one scattered photo.
2. **From Tim** — three-photo cluster of Tim with caption, handwritten kicker and message.
3. **What you do to me** — centered feelings statement with two scattered side photos.
4. **The moments I keep** — text column + three-polaroid memory gallery (coffee-cup illustration, Aris in blue, Aris on a favorite day).
5. **Thank you** — appreciation statement with two scattered photos.
6. **The letter** — left-aligned handwritten letter sheet with a taped photo on the corner.
7. **Always** — final emotional message with one scattered photo and the closing line.
8. **Tim and Aris** — two side-by-side photo cards (Tim's portrait + Aris's paint portrait) with "From Tim, to Aris." and "With pride and mild concern, Tim".

Navigation: click/tap anywhere in the stage, Next/Back buttons (Next becomes "Read again" on scene 8 and wraps to scene 1), clickable progress segments, `ArrowRight/Down/PageDown/Space/Enter` next, `ArrowLeft/Up/PageUp` previous, `Home` first, `End` last. After each change, focus moves to the scene heading, `aria-hidden`/`inert` swap, and a polite live region announces "Scene N of 8: <title>". Interactive controls are exempt from the Enter/Space global shortcut.

---

## Motion

- **Easing token:** `--ease-out: cubic-bezier(0.22, 0.72, 0.18, 1)`.
- **Scene transition:** incoming scene animates over 900ms from ±42px + scale 0.985; direction is set on `#slideshow[data-direction]` (`next` from right, `prev` from left).
- **Content choreography:** children use 860ms `anim-rise`, `anim-fade`, `anim-zoom` (0.94→1), `anim-left`/`anim-right` (±26px), or `anim-ink` (fade + blur); stagger `--d × 95ms + 90ms`.
- **Hover:** frame straighten + 5px lift in 420ms, image zoom 900ms (only under `hover: hover`).
- **Scattered photos:** `.scene-scatter` positions tilted `.scatter-photo` frames around the text with per-photo `--w`/`--r` custom properties on wide screens; below 1100px they reflow into a centered static row so they never sit under copy.
- **Reduced motion:** all animation/transition durations collapse, content is forced visible with no transforms, scene entry is disabled, particles are off, and music remains an explicit toggle.
- **Music:** the toggle controls a looping HTML audio element playing the official 30-second preview of "Earned It" by The Weeknd, resolved at runtime through the iTunes Search API (with a cached preview URL fallback). Audio is only fetched/played after the user presses Play.
- **Not yet tokenized:** durations (200/220/260/420/860/900ms) and rotation angles for framed photos are component-local values.

---

## Anti-references

Not a multi-column landing page, not a generic hero with badge and dual CTAs, not a card grid. No purple/blue gradients, no glassmorphism, no neon, no emoji, no stock-photo hero, no pill-everything beyond the single music toggle, no bounce/elastic easing, no mechanical uniform stagger.
