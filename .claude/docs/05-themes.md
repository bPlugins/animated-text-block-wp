# 05 — Animation Themes

Theme id is `attributes.options.theme`. Root element: `<div class="atbAnimatedText {theme}">`. All themes support prefix/suffix spans (`.prefix-text` / `.suffix-text`).
Every theme component follows the same React pattern: `useRef` to the container → in `useEffect` save original child nodes → mutate DOM / start animation → cleanup kills the animation and restores original nodes (so React reconciliation and editor remounts stay safe). They always use `container.ownerDocument` so they work in the iframed editor.

## `default` — Default (own code + Animate.css)
File: `src/Components/Backend/Themes/Default.js` (used by editor and frontend).
Markup:
```html
<div class="defaultTheme">
  <span class="prefix-text">…</span>
  <p class="content">{content}</p>
  <span class="suffix-text">…</span>
</div>
```
- Animation: `playDefaultAnimation(contentEl, defaultAnimationOptions(attributes))` from `src/utils/defaultAnimation.js` (since 2026-12-10; Textillate 0.4.1 + Lettering.js through jQuery before, removed because both are unmaintained, WP.org review LIB-2). No jQuery; nodes are made with `contentEl.ownerDocument`, so it works in the iframed editor.
- Options from `defaultAnimationOptions(attributes)` (`src/utils/config.js`): `{ loop, type: animateIn, hold: 2000, in: { effect, order: inSequence }, out: { effect, order: outSequence } }` (effects go through `effectClass()`, `shake` → `shakeX`).
- What it does (same behaviour as Textillate had; checked side by side):
  - Mount: `p.content` gets one `<span>` holding the text; it is `visibility:hidden` when the in effect name contains `In`, else `visible` when the out effect contains `Out` or is `hinge`.
  - Two timer turns later the "in" phase builds `span.word1 … wordN` (split on `' '`, a text space after each, empty words kept) and, in `char` mode, `span.charN` per UTF-16 unit inside each word (word spans get `display:inline-block; transform:translate3d(0px,0px,0px)`). The animated pieces (`[class^="char"]` or `[class^="word"]`) get `display:inline-block` and `visibility:hidden` for an In effect / `visible` for an Out effect.
  - Each piece with text gets `animated <effect>` + `visibility:visible` at `i × 75 ms` (`sync`: all at 50 ms; `shuffle`: random order; `reverse`: last first); on its own `animationend` the classes are removed and it becomes visible (In effect) / hidden (Out effect or `hinge`). Pieces without text finish at once. A phase ends when every piece has finished; if `animationend` never comes (block hidden with `display:none`), it waits, as before.
  - After the in phase: if `loop`, wait `hold` (2000 ms), play the out effect on the same pieces, then rebuild and play in again. Without loop the text stays.
  - The stop function (effect cleanup) clears timers and `animationend` listeners; `Default.js` then puts React's original children back.
  - Not kept from Textillate: the hidden `<ul class="texts"><li class="current">` copy of the text and the jQuery events `*.tlt` (nothing used them). Screen readers read the same letters as before (Chromium AX tree checked).
- Effect deps: loop, animateIn, inEffect, inSequence, outEffect, outSequence, content.
- Effect lists (`src/utils/options.js`): `effects` (flash, bounce, shake, tada, swing, wobble, pulse, flip) shared by in/out; `inEffects` (fadeIn…, flipInX/Y, bounceIn…, rotateIn…, rollIn — 22 items); `outEffects` (fadeOut…, flipOutX/Y, bounceOut…, rotateOut…, hinge, rollOut — 23 items); `sequences` (default, sync, shuffle, reverse); `animateInOpt` (char, word).
- Since 2026-12-10 the effects come from Animate.css 4.1.1 compat (was the 2012 file): 33 of the 53 effects move differently, and bounceIn/bounceOut/flipOutX/flipOutY run 0.75 s. `shake` became `shakeX` in 4.x: `config.js` maps it (`RENAMED_EFFECTS`/`effectClass()`) when it builds `in.effect`/`out.effect`, and the saved attribute stays `shake`. Visitors with reduced motion get a 1 ms animation. Details: docs/09.

## Animation code for type2/3/4 — `src/utils/themeAnimations.js` + `src/utils/animationKit.js` (since 2026-12-10)
History: GSAP 3.12.7 until 2026-12-05 (non-GPL licence), then `src/utils/motion.js` until 2026-12-10. `motion.js` claimed to be original but reproduced GSAP's core internals (ticker constants 500/33/240, `zTime`/`tTime`/`crossingStart`, Timeline.render), so the 2026-12-10 WP.org review (LIC-1) flagged it as a GSAP port. It was deleted and replaced by a new design that has no general timeline/tween engine at all.

The components keep their markup, props and effect dependencies; each effect does `return waveReveal(...) / zoomWords(...) / swaying(...)` (the function returns the cleanup). Each function works out the look of every element **from the time since it started** on every frame:
- `animationKit.js`: `onFrame(job)` — one shared `requestAnimationFrame` loop (`performance.now`), starts on demand, stops when no job is left; each job gets its own elapsed seconds, rounded to whole microseconds (so 270 × 16.67 ms = exactly 4.5 s). A gap > 250 ms (hidden tab) counts as one 16.7 ms frame, so the animation continues where it was. `easing` (linear, quadOut, quadInOut, cubicOut, quartOut, sineInOut, backOut(overshoot)), `progress()` (snaps to 0/1 within 0.1 µs of either end), `cyclePosition()` (a time exactly at a round's end still shows that round's last frame), `parseColor`/`mixColor`, `writeTransform()` (`base` + `translate3d` while moving / `translate` at rest + `rotateX` + `scale`, values rounded to 4 decimals, empty → `transform` removed), `writeOpacity(el, v, visible?)`, `computedNumber()`.
- Wave Reveal: round = sentences × (`animationSpeed` + 0.5 s) (+ `repeatDelay` when `autoRepeat`); the current sentence is re-rendered when its slot starts (key = round × n + index) and its chars animate from the effect's start values to their normal look, char i starting `i × gap` s after the sentence. 3D turns use a native 3-value `transform-origin` (`0% 50% -50px` / `50% 50% -50px`). A finished char has no inline opacity/transform/origin. Without repeat the job stops when the last sentence is in.
- Zoom: word start times and zoom-out starts are kept in whole microseconds. Per word: zoom in (scale 0→1.2, opacity 0→1, colour → random/chosen, quadOut), zoom out from the values it has on its first frame (cached for later rounds) to 0; hidden (`visibility`) before its turn and after its zoom out. `repeatBehavior` −1 = forever, n = n more rounds (`true` = 1), `repeatDelay` only when repeating. The job stops after the last round.
- Swaying: chars are built with `createElement` + `textContent` (was `innerHTML`); char i at `6 s + t − 0.2·i` goes there and back (sineInOut) every `animationDuration` s: opacity CSS→1, font-stretch CSS→`fontStretch` (%), x 0→`sin(i·0.5)·waveEffect`. Block fades CSS opacity→1 over 4 s (visibility inherit). Cleanup restores the block's inline opacity/visibility.

**Verification (2026-12-10):** old `motion.js` (git HEAD) and the new code were run side by side with a fake clock and seeded `Math.random` on 40 scenarios (each theme/effect, multi-sentence, repeat on/off/n/true/undefined, random/chosen colour, remount, 120 Hz, jitter, several blocks, hidden parent, long gaps): in jsdom and in Chromium (computed matrices, rects, colours with the plugin's `view.css`). Every frame matched within 0.0001 opacity / 0.002 px, except on purpose: (1) after a > 250 ms gap the new code counts 16.7 ms where `motion.js` counted 33 ms (≈16 ms shift); (2) `animationSpeed` 0 in Wave Reveal: `motion.js` left the chars invisible forever, the new code shows them at once (not reachable in free: no control, preset 2). Harness: session scratchpad `lic1/` (not part of the plugin).

## `type2` — Wave Reveal
File: `src/Components/Common/Themes/TypeTwo.js` (top of file contains an older commented-out version). Logic: `waveReveal()` in `src/utils/themeAnimations.js`.
Markup: `<div class="content"><span class="prefix-text">… </span><div id="quote"></div><span class="suffix-text"> …</span></div>`
- Content split into sentences by `" | "` (spaces required).
- Timeline (`repeat: autoRepeat ? -1 : 0`, `repeatDelay`); per sentence: `tl.call(callback)` renders words (`inline-block`, `margin-right 8px`) of char spans, then `from(chars, vars)` by `animationEffect`:
  - `default`: opacity 0, scale 0, y 80, rotationX 180, transformOrigin `0% 50% -50`, ease `back` (= back.out 1.70158), stagger 0.03
  - `fade`: opacity 0, stagger 0.05, `power1.inOut`
  - `zoom`: scale 0 + opacity 0, `back.out(1.7)`
  - `rotate`: rotationX 180, transformOrigin `50% 50% -50`, `power2.out`
  - `slide`: y 50, opacity 0, `power3.out`
  - duration = `animationSpeed`; then `tl.wait(animationSpeed + 0.5)`. The next sentence starts after that even if the char stagger hasn't finished (the previous char animation is killed).
- Defaults inside component: animationSpeed 2, repeatDelay 2, animationEffect default, autoRepeat true.

## `type3` — Zoom
File: `src/Components/Common/Themes/TypeThree.js`. Logic: `zoomWords()`.
Markup: `<div class="content align-{textAlignment}"> prefix <span class="animated-wrapper"><span class="animated-text"></span></span> suffix </div>`
- Sentences split by `"|"` (trimmed). Each word becomes an absolutely-positioned span (top 50%, translateY(-50%) → kept as `translate(0%, -50%)`), so words appear one at a time in the same slot.
- Per word: `set(word, {autoAlpha 0, scale 0})`; duration = `max(0.5, len*0.08*animationSpeed) + (0.6 if ends with . ! ?)`; zoom in to scale 1.2/autoAlpha 1 (ease `power1.out`, color random if `randomColor`), zoom out to 0 starting 0.05 s before the zoom-in ends (it wins and starts from the current values); 0.6 s pause after each sentence (not counted at the very end).
- Timeline `repeat: repeatBehavior`, `repeatDelay`. Text shadow inline when `isTextShadow` (`getTextShadow()` callback from the component).

## `type4` — Swaying
File: `src/Components/Common/Themes/TypeFour.js`. Logic: `swaying()`.
Markup: `<div class="content"> prefix <div class="wrapper"><h1 class="txt">{content}</h1></div> suffix </div>`
- Splits `.txt` innerText into `<span class="char">` (spaces collapse — UI warns "Not working here white space").
- Outer timeline yoyo/repeat -1 containing a timeline with one stagger tween on the block's `.char` spans: `fontStretch` → value, `sine.inOut`, duration `animationDuration`, each char yoyo-repeats forever, 0.2 s after the previous one, opacity 0→1, `x = sin(i*0.5)*waveEffect`. Starts at `seek(6)`. Container fades in (`autoAlpha 1`, 4 s, linear). Cleanup reverts the container's inline opacity/visibility.
- CSS: `.content` starts `opacity:0`, `.char` starts `opacity:0`.

## Behaviours inherited from the GSAP version (kept on purpose, also in the 2026-12-10 code)
- Zoom (`type3`): the old `ease: "slow(...)"` never existed without EasePack, so GSAP ran `power1.out`; the new code says `power1.out` explicitly.
- Wave Reveal (`type2`): `back` = `back.out(1.70158)`; the "zoom" effect uses `back.out(1.7)`.
- Swaying (`type4`): the old second tween (`fontStretch: 100%` after an infinite stagger) could never start, so it was dropped. Chars yo-yo opacity 0↔1 together with fontStretch/x.

## Pro-only ids (no component in free)
`type1`, `type5`–`type10`: CSS (`style.scss`), selectors (`Style.js`), Settings branches exist (their `themeSwitch` presets were removed on 2026-12-08; the free picker never offered them), but `SwitchTheme`/`ThemeSwitch` return `null`. See name map in [01-overview.md](01-overview.md).

## Theme presets — `themeSwitch(theme, attributes)` (`src/utils/config.js`)
Called when the user picks a style (inspector select or toolbar switcher). Uses `immer.produce` to set `options.theme` and reset content + styling to a preset:

| theme | content | bg | color | font size d/t/m | transform / weight | notable gsapAnimation |
|---|---|---|---|---|---|---|
| default | "Animated text for animation" | `#0000` | `#333` | 22/20/18 | none / 400 | speed 0, repeatDelay 0, shadow off |
| type1 | same | `#000` | `#fff` | 120/100/80 | uppercase / 500 | height 500px, speed 30 |
| type2 | same | `#000` | `#fff` | 26/20/16 | none / 400 | speed 2, repeatDelay 2 |
| type3 | same | `#000` | `#fff` | 30/26/20 | none / 600 | padding 30/15, speed 1, delay 1, randomColor false, shadow ON |
| type4 | "Animation" | `#000` | `#fff` | 50/42/32 | uppercase / 700 | duration 1, shadow ON |
| type5 | "Animated text" | `#000` | `#fff` | 45/35/25 | uppercase / 700 | duration 1.2 |
| type6 | "Jello" | `#FF7F99` | `#fff` | 140/100/80 | none / 700 | 3-layer pink shadow, duration 2, repeat true |
| type7 | "ETC ETC ETC" | `#000` | `#fff` | 65/45/35 | uppercase / 900 | duration 0.8 |
| type8 | "Animated text for animation" | `#22292C` | `#fff` | 30/25/18 | none / 400 | typingSpeed 100 |
| type9 | "bPlugins" | `#22292C` | `#FFFFFF` | 80/60/40 | none / 700, letterSpace 2px | randomColor true, typingSpeed 300, repeat false |
| type10 | "Animated text for animation" | `#22292C` | `#FFFFFF` | 30/25/18 | none / 400 | randomColor true, typingSpeed 300 |

All presets also set lineHeight 135%, padding 15/15 (except type3), width 100%, prefix/suffix typo + color matching the main text. ⚠ Switching theme **overwrites the user's content** with the preset text.
