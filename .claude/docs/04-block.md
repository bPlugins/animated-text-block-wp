# 04 — The Block (`atb/animated-text`)

## `src/block.json`
- `apiVersion: 3` (was 2 until 2026-12-05; tested in the WP 7.1 iframed editor, see `10-known-issues.md` → Resolved), `category: widgets`, keywords: animated text / text animation / text animated, `textdomain: animated-text-block`.
- `supports`: `align: ['wide','full']`, `html: false`.
- `example.attributes.preview: true` (no `preview` attribute exists; just triggers inserter preview).
- Assets:
  - `editorScript`: `file:./index.js`, `wp-api`, `wp-api-request` (`animated-text-block-textillate` removed 2026-12-10)
  - `editorStyle`: `file:./index.css`
  - `style` (editor + front): `file:./view.css`, `animated-text-block-animate`
  - `viewScript` (front): `file:./view.js` (it also listed `animated-text-block-textillate` until 2026-12-10; handles renamed from `textillate`/`animate` on 2026-12-06: WordPress.org prefix rule)
  - `render`: `file:./render.php`

### Attributes reference
| Attribute | Type | Default | Used by |
|---|---|---|---|
| `align` | string | `""` | Core wide/full alignment |
| `options` | object | `{theme:"default"}` | `options.theme` selects animation style |
| `prefixText` | string | `""` | Static text before animation |
| `suffixText` | string | `""` | Static text after animation |
| `extraOptions` | object | *(typo `defalut` → no default)* | Unused |
| `loop` | boolean | `true` | Default theme: plays the in/out effects again and again |
| `animateIn` | string | `char` | Default theme: `char` / `word` (animate letter or word spans) |
| `inEffect` | string | `fadeInLeftBig` | Default theme in-effect (Animate.css name) |
| `inSequence` | string | `default` | `default`/`sync`/`shuffle`/`reverse` |
| `outEffect` | string | `rollOut` | Default theme out-effect |
| `outSequence` | string | `shuffle` | as inSequence |
| `alignment` | string | `center` | Toolbar block alignment → `#id {justify-content}` |
| `textAlign` | string | `center` | `.atbAnimatedText {text-align}` (no control; set by transforms) |
| `background` | object | `{color:"#0000"}` | bpl-tools Background |
| `content` | string | `Animated text for animation` (selector `.atbAnimatedText .content`, irrelevant for dynamic block) | Animated text |
| `typography` | object | fontSize 22/20/18 | Animated text typography |
| `textAlignment` | string | `center` | Inner text alignment (General select) |
| `color` | string | `#333` | Animated text color |
| `prefixTypo` | object | fontSize 22/20/18 | Prefix typography |
| `prefixColor` | string | `#000` | Prefix color |
| `suffixTypo` | object | fontSize 22/20/18 | Suffix typography |
| `suffixColor` | string | *(typo `defalut` → no default)* | Suffix color |
| `padding` | object | `{vertical:"15px",horizontal:"15px"}` | Deprecated SpaceControl |
| `border` | object | `{radius:"5px"}` | Deprecated BorderControl |
| `animatedSize` | object | width `{desktop:"100%",tablet:"",mobile:""}`, height `{desktop:"500px",…}` | Width all themes; height only `type1` (Pro) |
| `repeat` | boolean | `true` | Pro themes (type6/type9 presets) |
| `gsapAnimation` | object | see below | type2/3/4 theme parameters (mostly Pro controls; name kept from the GSAP era) |

`gsapAnimation` defaults: `animationSpeed 30`, `perspectiveDepth 500`, `enableOscillation true`, `repeatBehavior -1`, `repeatDelay 2`, `animationEffect "default"`, `autoRepeat true`, `transformOrigin 400`, `randomColor false`, `isTextShadow false`, `textShadow [{blur 19px, color rgba(39,195,130,1), hOffset 4px, vOffset 1px, spreed 0px, isInset false}]`, `fontStretch "200%"`, `animationDuration 1`, `waveEffect 25`, `easeType "elastic(0.3, 0.2)"`, `scaleX 1.5`, `scaleY 0.2`, `typingSpeed 100`, `reStartTime 1000`, `animateType "glitch"`.
Extra keys written by `themeSwitch()` but not in schema defaults: `customColor`.

Which `gsapAnimation` keys the free themes actually read:
- TypeTwo: `animationSpeed`, `repeatDelay`, `animationEffect` (`default|fade|zoom|rotate|slide`), `autoRepeat`.
- TypeThree: `animationSpeed`, `repeatDelay`, `repeatBehavior`, `randomColor`, `textShadow`, `isTextShadow` (+ `color` from gsapAnimation, normally undefined).
- TypeFour: `fontStretch`, `animationDuration`, `waveEffect`.
- Style.js: `textShadow`, `isTextShadow`.

## `src/index.js` — registration
`registerBlockType(metadata, { icon: animationIcon, transforms, edit: Edit, save: () => null })`.
Transforms:
- from `core/paragraph` (`content`, `align` → `textAlign`), from `core/heading` (`content`, `textAlign`), `prefix` transform `animated-text`.
- to `core/paragraph` / `core/heading` (only when `content` non-empty).

## `Components/Backend/Edit.js`
- `id = atbAnimatedText-{clientId}`.
- Renders `<Settings>` (inspector + toolbar), a toolbar group with **Replay** button (`controls-repeat` icon).
- Preview remount: `key = {replayCount}-{previewSignature}`. `animationSignature` = JSON of `{theme, loop, animateIn, inEffect, inSequence, outEffect, outSequence, content, textAlignment, gsapAnimation}`; debounced 300 ms into `previewSignature`. Changing any of these restarts the animation cleanly (each theme cleans up its DOM in its effect cleanup).
- Markup: `<div {...useBlockProps()} id={id}><Style/><div class="atbAnimatedText {theme}"><SwitchTheme/></div></div>`.
- `SwitchTheme`: `default`→Default, `type2`→TypeTwo, `type3`→TypeThree, `type4`→TypeFour, else `null` (Pro theme ids render nothing in free).

## `src/render.php`
```php
if ( ! defined( 'ABSPATH' ) ) { exit; }   // added 2026-12-05 (direct-access guard)
$id = wp_unique_id('atbAnimatedText-');
<noscript>{esc_html content}</noscript>   <!-- since 2026-12-08; before: <div aria-hidden="true" style="display:none;"> -->
<div {get_block_wrapper_attributes()} id='{id}' data-attributes='{esc_attr(wp_json_encode($attributes))}'></div>
```
The wrapper gets class `wp-block-atb-animated-text` (+ `alignwide/alignfull`).

## `src/view.js` — frontend hydration
On `DOMContentLoaded`: for each `.wp-block-atb-animated-text` → `JSON.parse(dataset.attributes)` → `createRoot(el).render(<><Style attributes id/><div className="atbAnimatedText {theme}"><ThemeSwitch/></div></>)` → removes `data-attributes`. Imports `style.scss` (→ `build/view.css`).
Note: there is no IntersectionObserver in the free code; animations start on load (readme 1.0.6 "starts when visible" refers to older/Pro behavior).
