# 01 — Overview

## What it is
A Gutenberg block (`atb/animated-text`) that displays animated text. It can also be used outside Gutenberg through a **shortcode generator** custom post type: you build one block inside an "Animated Text" post, then paste `[animated-text id="X"]` anywhere (classic editor, widgets, Elementor shortcode widget, `do_shortcode()` in PHP templates).

Author: bPlugins (package.json author: Wasek Bellah). License GPLv3. Requires WP 6.5+, PHP 7.1+, tested up to 7.1.

## User-facing features (free build in this repo)
| Feature | Where | Notes |
|---|---|---|
| 4 animation styles ("themes") | Inspector → General → *Animation Styles*, and toolbar quick switcher | Default (own code + Animate.css; Textillate until 2026-12-10), Wave Reveal (`type2`), Zoom (`type3`), Swaying (`type4`) |
| Animated text content | General → *Animate text* textarea | Wave Reveal & Zoom accept multiple sentences separated by `|` |
| Prefix / Suffix text | General | Static text before/after the animated part (all 4 free themes) |
| Text alignment (inside box) | General → *Text Alignment* select (`textAlignment`) | left / center / right |
| Block alignment (box position) | Toolbar dropdown (`alignment`) | justify-content of the wrapper |
| Wide/Full align | Block `supports.align` | `align` attribute |
| Default theme: Loop, Animate in (char/word), In effect, In sequence, Out effect, Out sequence | General (Default theme only) | Animate.css effect names (played by `src/utils/defaultAnimation.js`) |
| Style: background, typography (animated/prefix/suffix), colors, padding, border | Style tab | via bpl-tools controls |
| Replay button | Block toolbar | Remounts preview; preview also auto-remounts 300 ms after any animation setting change |
| Transforms | Block transforms | from/to `core/paragraph`, `core/heading`; prefix shortcut `animated-text` |
| Shortcode generator | Admin menu "Animated Text" | CPT `animated-text-block` locked to one `atb/animated-text` block |
| Help & Demos dashboard | Animated Text → Help & Demos | Welcome, Demos, Pricing, Feature Comparison, Settings (Load Google Fonts, off by default; the "Delete plugin data on uninstall" toggle was removed on 2026-12-10) |

## Free vs Pro
The free code contains **upsell placeholders** (`AdvertiseCard` from bpl-tools) where Pro controls live: animation speed, repeat delay, effects, random color, text shadow, width, etc. Pro-only themes/ids referenced in CSS (their presets left `themeSwitch` on 2026-12-08) but **not rendered** in free: `type1` (3D Orbit), `type5` (Axis Wave), `type6` (Elastic Drop), `type7` (Stretch Wave), `type8` (Typewriter), `type9` (Flourish), `type10` (Shaky TV), plus Pro styles Highlight, Text Scroll, Modern Effects and the Trigger & Playback panel (Pro changelog 1.2.6). Pro build is a separate plugin `animated-text-block-pro`; `atb_fs()->set_basename()` deactivates the other copy if both are active.

### Theme id ↔ display name map
| id | Name | In free? | Evidence |
|---|---|---|---|
| `default` | Default | ✅ | Settings `itemOption` |
| `type1` | 3D Orbit | ❌ Pro | demo `theme-1`, height control, perspective/transformOrigin attrs |
| `type2` | Wave Reveal | ✅ | Settings `itemOption` |
| `type3` | Zoom | ✅ | Settings `itemOption` |
| `type4` | Swaying | ✅ | Settings `itemOption` |
| `type5` | Axis Wave | ❌ Pro | demo `theme-5` |
| `type6` | Elastic Drop | ❌ Pro | demo `theme-6` ("Jello" preset, grab cursor) |
| `type7` | Stretch Wave | ❌ Pro | CSS: `font-stretch`, "Anybody" variable font (demo list labels URL theme-8 as Stretch Wave — labels/URLs look swapped) |
| `type8` | Typewriter | ❌ Pro | CSS: `.cursor` blink, `typingSpeed` |
| `type9` | Flourish | ❌ Pro | CSS: `.helloSvg`, `.textAnimate` |
| `type10` | Shaky TV | ❌ Pro | CSS: wave / bounce-text / glitch keyframes, `animateType` |

## External links
- Docs: https://bplugins.com/docs/animated-text-block/ (block HelpPanel uses `https://bblockswp.com/docs/animated-text-block/`)
- Pricing: https://bplugins.com/products/animated-text-block/pricing/
- Demos: https://bblockswp.com/demo/animated-text/
