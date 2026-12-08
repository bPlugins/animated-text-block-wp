# 05 — Animation Themes

Theme id is `attributes.options.theme`. Root element: `<div class="atbAnimatedText {theme}">`. All themes support prefix/suffix spans (`.prefix-text` / `.suffix-text`).
Every theme component follows the same React pattern: `useRef` to the container → in `useEffect` save original child nodes → mutate DOM / start animation → cleanup kills the animation and restores original nodes (so React reconciliation and editor remounts stay safe). They always use `container.ownerDocument` so they work in the iframed editor.

## `default` — Default (Textillate + Animate.css)
File: `src/Components/Backend/Themes/Default.js` (used by editor and frontend).
Markup:
```html
<div class="defaultTheme">
  <span class="prefix-text">…</span>
  <p class="content">{content}</p>
  <span class="suffix-text">…</span>
</div>
```
- Uses `jQuery.fn.textillate` from the block's own document (`contentEl.ownerDocument.defaultView.jQuery`) if available, else global `jQuery`.
- Options from `textillateConfig(attributes)` (`src/utils/config.js`):
  - `loop`, `minDisplayTime 2000`, `initialDelay 0`, `autoStart true`, `inEffects []`, `outEffects ['hinge']`
  - `in: {effect: inEffect, delayScale 1.5, delay 50, sync/shuffle/reverse from inSequence}`
  - `out: {effect: outEffect, …from outSequence}`
  - `type: animateIn` (`char` | `word`)
- Cleanup: `instance.stop()`, disable `autoStart/loop`, `removeData('textillate')`, restore children.
- Effect deps: loop, animateIn, inEffect, inSequence, outEffect, outSequence, content.
- Effect lists (`src/utils/options.js`): `effects` (flash, bounce, shake, tada, swing, wobble, pulse, flip) shared by in/out; `inEffects` (fadeIn…, flipInX/Y, bounceIn…, rotateIn…, rollIn — 22 items); `outEffects` (fadeOut…, flipOutX/Y, bounceOut…, rotateOut…, hinge, rollOut — 23 items); `sequences` (default, sync, shuffle, reverse); `animateInOpt` (char, word).

## Animation engine for type2/3/4 — `src/utils/motion.js` (GSAP removed 2026-12-05)
The three themes used GSAP 3.12.7 (non-GPL licence, WordPress.org blocker). They now call functions in `src/utils/themeAnimations.js`, which run on the plugin's own engine `src/utils/motion.js` (original code, no dependency). The components keep their markup, props and effect dependencies; each effect just does `return waveReveal(...) / zoomWords(...) / swaying(...)` (the function returns the cleanup).

`motion.js` reproduces the GSAP timing model exactly, so the output is identical (not just similar):
- **Clock:** `requestAnimationFrame` + `Date.now` (captured at module load), max 240 updates/s, lag smoothing (frame > 500 ms counts as 33 ms), starts at module load, idle check at frame 30 then every 120 frames (sleeps when the root has no children), wakes on every new animation object.
- **Root group:** children in insertion order, start at the root time of the last update. A child given a negative start (Swaying's `seek(6)` in the first 6 s) shifts the whole root clock forward, like GSAP's root. Children are walked like a linked list; if the next child was removed during the walk, the rest is skipped for that frame (a GSAP quirk, reproduced).
- **Groups (timelines):** sorted by start, `repeat` (-1 forever), `repeatDelay`, `yoyo`, iteration-wrap render (end of previous iteration, then reset at -0.0001 with events suppressed). Times rounded to 7 decimals.
- **Tweens:** opacity, autoAlpha (opacity + visibility inherit/hidden), scale, x, y, rotationX, transformOrigin (incl. z origin), color (rgba/hsla interpolation), fontStretch; numbers written rounded to 4 decimals; transforms rebuilt from a per-element cache into GSAP's exact string (`translate(xPercent%, yPercent%) translate3d(...) rotateX(...) scale(...)`, 3D only mid-tween, z-origin compensation, writes `translate/rotate/scale: none`).
- **from():** shows the from-values at once, then on the first frame restores the original inline styles, reads the natural values and animates back (ratio inverted).
- **Stagger:** one tween per element on a nested group, offsets `i/(n-1) * each*(n-1)` (rounded), parent plays the group with `dur * (t / dur)`.
- **Eases:** none, power1-3 (in/out/inOut), sine, back (default 1.70158, `back.out(1.7)` parsed). Unknown names fall back to power1.out (like GSAP).

**Verification:** a jsdom harness with a fake clock ran the old GSAP code and the new code side by side and compared every inline style of every element on every frame. 43 scenarios were all bit-identical: each theme and effect, repeat on/off, remounts, a 2 s lag, a 9 s hidden tab, 120/240 Hz, random frame jitter, sleep/wake, several blocks on one page, hidden parents, odd sizes, and a 130 s long run. The harness lives in the session scratchpad only (`atb-parity/`, not part of the plugin).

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

## Behaviours inherited from the GSAP version (kept on purpose)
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
