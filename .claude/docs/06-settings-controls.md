# 06 — Editor Settings & Controls

File: `src/Components/Backend/Settings/Settings.js`. Exported wrapped in `withSelect` (adds `device` from `core/editor.getDeviceType()` and `siteURL` from `core.getSite()` — both currently unused).

`itemOption` (theme list shown in UI): Default (`default`), Wave Reveal (`type2`), Zoom (`type3`), Swaying (`type4`).
Unused local state: `alertAnimationSpeed`, `alertRandomColor`, `alertShadow` (never set; only render if non-null).
**Since 2026-12-07 there are no `AdvertiseCard` upsell cards in the block settings:** all 19 cards, the empty type1/type2/type3 "Animation Control" panels and the empty theme fragments were removed; every real control is unchanged. The lines below describe where the cards used to be.

Upsell link used until 2026-12-07: `AdvertiseCard planLink="/wp-admin/edit.php?post_type=animated-text-block&page=atb_demo_page#/pricing"`.

## Inspector — `TabPanel` (`bPlTabPanel`, tabs from `generalStyleTabs`: General / Style, `onSelect={tabController}` from bpl-tools — makes panel bodies accordion-like)

### General tab
1. `HelpPanel` (bpl-tools) — slug `animated-text-block`, docs `https://bblockswp.com/docs/animated-text-block/`.
2. **PanelBody "Animation Options:"** (open)
   - *Animation Styles:* `SelectControl` → `setAttributes(themeSwitch(val, attributes))`.
   - *Text Alignment* select → `textAlignment` (left/center/right).
   - `AdvertiseCard` (always), plus another for `type1`.
3. **PanelBody "Animated Text Settings"**
   - *Prefix Text:* `TextControl` → `prefixText` (default, type2–type10).
   - *Animate text:* `TextareaControl` → `content`. For type2/3/5/6/8/9 shows help "Separate texts using ( | ) to animate them one by one."
   - Warnings: type7 "Use a single-line text"; type4 (and type10 with `animateType==='wave'`) "Not working here white space".
   - **Default theme only:** *Loop* toggle (+ note it needs refresh — now mitigated by remount), *Animate in* `BtnGroup` (char/word), *In Effect* select (`effects + inEffects`), *In Sequence* select; when `loop`: *Out Effect* (`effects + outEffects`) and *Out Sequence*.
   - type1/type2/type3: nested PanelBody "Animation Control" containing an `AdvertiseCard` (Pro speed/effect controls). type3 has an extra card. type4–type8, type10: `AdvertiseCard`.
   - *Suffix Text:* `TextControl` → `suffixText`.
   - type9: `AdvertiseCard` + alert placeholder.

### Style tab — PanelBody "Animated Text"
- *Background:* bpl-tools `Background` → `background` (defaults `{color:'#0000'}`).
- If `prefixText` set: *Prefix Color* (`ColorControl`) + *Prefix Typography* (`Typography`, maxFontSize 300).
- *Animated Typography:* `Typography` → `typography` (type7: `isFamily={false}` since it forces the "Anybody" font).
- *Animate Text Color:* → `color` (all except type3, type9).
- If `suffixText` set: *Sufix Typography* + *Suffix Text Color*.
- type3 / type9: `AdvertiseCard` (random color, Pro) + *Color* (hidden when `randomColor`).
- Text-shadow area: `AdvertiseCard` (Pro), a second card when `isTextShadow`.
- *Padding:* deprecated `SpaceControl` → `padding` (defaults 15px/15px).
- *Border:* deprecated `BorderControl` → `border` (default radius 5px).

## Block toolbar (`BlockControls`)
- From Settings.js: `DropdownMenu` "Text Alignment" (icon editor-alignleft) → `alignment` left/center/right ("Align to Start/Middle/End"). This positions the whole box (`#id {display:flex; justify-content}`).
- `ThemeSwitcher` (`src/utils/panel/ThemeSwitcher.js`): buttons for the first `visibleCount=5` themes (active = purple `#4527a4`); themes beyond that go into a "More Styles" popover grid of cards. With 4 free themes, the popover is never shown. Calls `themeSwitch()` too.
- From Edit.js: **Replay** button.

## Theme visibility matrix (free UI)
| Control | default | type2 | type3 | type4 |
|---|---|---|---|---|
| Prefix/Suffix text | ✅ | ✅ | ✅ | ✅ |
| Multi-sentence help (`|`) | – | ✅ | ✅ | – |
| Loop / Animate in / In-Out effect & sequence | ✅ | – | – | – |
| Animated text color | ✅ | ✅ | via type3 "Color" | ✅ |
| Pro upsell cards | 1 | 2 | 4 | 2 |
| Background / Typography / Padding / Border | ✅ | ✅ | ✅ | ✅ |

Note: in the free build the GSAP parameters (`gsapAnimation.*`) have **no editable controls**; values come from block.json defaults or `themeSwitch()` presets.
