=== Animated Text Block ===
Contributors: bplugins, abuhayat, shihabshamim, farazi1
Donate link: https://www.buymeacoffee.com/abuhayat
Tags: text block, animated text, text animation, animation text block
Requires at least: 6.5
Tested up to: 7.2
Stable tag: 1.3.1
Requires PHP: 7.1
License: GPLv3 or later
License URI: https://www.gnu.org/licenses/gpl-3.0.html

Animated Text Block – Add dynamic, customizable text animations to your WordPress site with ease.

== Description ==

Add animated headlines and text to any page, no code needed.

[**Animated Text Block**](https://bplugins.com/products/animated-text-block/) | [**Documentation**](https://bplugins.com/docs/animated-text-block/) | [**Pricing**](https://bplugins.com/products/animated-text-block/pricing/) | [**Support**](https://bplugins.com/support/) | [**Demo**](https://bplugins.com/products/animated-text-block/#demos)

[**Animated Text Block**](https://bplugins.com/products/animated-text-block/) is a dynamic and customizable plugin that brings to your website content to life with stunning text animations. Easily create eye-catching headlines, catchy slogans, or dynamic messages with powerful animation controls, multiple themes, and unique effects. Perfect for grabbing attention and enhancing user engagement on your WordPress site.


**[Buy The Pro](https://bplugins.com/products/animated-text-block/pricing "Buy Pro version")**


= Features =
- **Loop**: Enable/Disable loop for the animation.
- **Animate in**: Apply animate effect in character or word.
- **In Effect**: Apply effect when content enters the view.
- **Out Effect**: Apply effect when content is out from the view.
- **Style**: Apply the style for text. Such as Background, Typography, Color, Padding, and Border.
- **Quick Style Options**: Instantly switch between predefined styles to update the animated text appearance.
- **Shortcode Support**: Easily embed animated text anywhere using the `[animated-text id=…]` shortcode.
- **Prefix and Suffix Content**: Add text before and after the animated content.
- **Multiple Animated Sentences**: Animate several sentences one after another (separate them with `|`).


= Pro Features =

The following features are part of the separate Animated Text Block Pro plugin. They are not included in this free plugin.

- **Multiple Themes**: Choose from a variety of pre-designed themes for unique text animations.
- **Advanced Animations**: Apply smooth and dynamic animations to your text for a more engaging presentation.
- **Custom Fonts & Styles**:  Choose from a wide range of fonts, colors, and text styles to match your brand.
- **Max-Width Layout**: Control the maximum width for optimal text display.
- **Text Shadow**: Add depth and contrast with customizable text shadows.
- **Animation Speed**: Fine-tune the speed of text animations for better effects.
- **Perspective Depth**: Enhance 3D effects with adjustable perspective depth.
- **Enable Oscillation**: Add dynamic motion with oscillating text effects.
- **Auto Repeat**: Turn repeating on or off for the Pro animation themes (the free Loop option is included in this plugin).
- **Repeat Delay Timing**: Control the delay before repeating animations.
- **Animation Effects**: Access premium animation styles for stunning visuals.
- **Random Color**: Apply randomized colors for a vibrant animated text look.
- **More Layouts & Effects**:  Get exclusive text layouts and stunning effects for creative designs.
- **Highlight Style**: 20 hand-drawn SVG shapes that draw themselves around your text, with solid or gradient colours, loop and position options.
- **Text Scroll Style**: Text lights up or unmasks line by line as you scroll, with 4 effects (vertical/horizontal highlight and mask).
- **Modern Effects Style**: 7 effects – Blur In, Scramble, Shiny Sweep, Line Mask, Glitch, Rotating Words and Number Count-Up.
- **Trigger & Playback**: Start on page load, scroll into view, hover, click or scroll scrub, with viewport offset, start delay, play once or every time, letter/word stagger, and pause when off-screen or when the tab is hidden.
- **Priority Support**: Get fast and dedicated support for any issues or questions.
- **Updates**:  Stay ahead with new features and improvements in every update.


= How to use =
- First, install the Animated Text Block plugin
- Add the Animated Text block from the block category called "Widgets" in the Gutenberg editor.
- You can change block settings from the right-side settings sidebar.
- Enjoy!

* For Installation help click on Installation Tab


= Feedback =
- Did you like this plugin? Dislike it? Do you have a feature request? [Please share your feedback with us](mailto:support@bplugins.com 'Send feedback')


### ⭐ Check out the Parent Plugin of this plugin-

🔥 **[B Blocks](https://bblockswp.com)** – A collection of Gutenberg blocks for WordPress.



== Installation ==

= From Gutenberg Editor: =
1. Go to the WordPress Block/Gutenberg Editor
2. Search For **Animated Text Block**
3. Click on the **Animated Text** block to add the block

= Download & Upload: =
1. Download the **Animated Text Block** plugin (*.zip file*)
2. In your admin area, go to the Plugins menu and click on **Add New**
3. Click on **Upload Plugin** and choose the **`animated-text-block.zip`** file and click on **Install Now**
4. Activate the plugin and Enjoy!

= Manually: =
1. Download and upload the **Animated Text Block** plugin to the **`/wp-content/plugins/`** directory
2. Activate the plugin through the Plugins menu in WordPress


== Frequently Asked Questions ==

= Is Animated Text Block free? =

Yes, Animated Text Block is a free Gutenberg block plugin.

= Does it work with any WordPress theme? =

Yes, it will work with any standard WordPress theme.

= Can I change block settings? =

Yes, you can change block settings from the Gutenberg block editor's right sidebar.

= How many times can I reuse a block? =

You can use unlimited times as you want.

= Where can I get support? =

You can post your questions on the [support forum here](https://wordpress.org/support/plugin/animated-text-block/)


== Screenshots ==

1. Theme 9 (Pro plugin only)
2. Theme 1 (Pro plugin only)
3. Wave Reveal style (Theme 2)
4. Zoom style (Theme 3)
5. Swaying style (Theme 4)
6. Theme 5 (Pro plugin only)
7. Theme 6 (Pro plugin only)
8. Theme 7 (Pro plugin only)
9. Theme 8 (Pro plugin only)
10. Theme 10 (Pro plugin only)
11. Default style
12. Block settings


== Source Code ==

This plugin ships compiled (minified) JavaScript and CSS. The full, human-readable source code of every compiled file is publicly available:

* Plugin source (`build/`): https://github.com/bPlugins/animated-text-block-wp - the source of this release is the tag v1.3.1 (https://github.com/bPlugins/animated-text-block-wp/tree/v1.3.1).
* Shared library bpl-tools (imported into `build/`): https://github.com/bPlugins/bpl-tools - every file in `build/` of this release is built with bpl-tools version 2.0.1 (https://github.com/bPlugins/bpl-tools/tree/v2.0.1).

Source files in the plugin repository: block editor and frontend code in `src/`, admin dashboard code in `dashboard/`, build helpers in `build-tools/`.

= How to build =
1. Clone both repositories into the same parent folder, so that `bpl-tools` sits next to `animated-text-block-wp` (the source imports it as `../bpl-tools`).
2. Inside `animated-text-block-wp`, run `npm install`.
3. Run `npm run build` to generate the `build/` folder (or `npm start` for development).

The build uses `@wordpress/scripts` (webpack), configured in `package.json` and `webpack.config.js`.


== Third-Party Libraries ==

This plugin uses the following third-party libraries:

* [Textillate.js](https://github.com/jschr/textillate) 0.4.1 with [Lettering.js](https://github.com/davatron5000/Lettering.js) 0.6.1 - MIT License (bundled at `public/js/jquery.textillate.min.js`; Lettering.js is patched locally to insert the text as plain text, not HTML).
* [Animate.css](https://github.com/animate-css/animate.css) by Dan Eden, the 2012 edition distributed with Textillate.js - MIT-style license, text in the file header (bundled at `public/css/animate.min.css`).
* [Font Awesome Free](https://fontawesome.com/) 7.3.1 - Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License (bundled at `assets/css/font-awesome.min.css` and `assets/webfonts/fa-*.woff2`).
* [Anybody](https://github.com/Etcetera-Type-Co/Anybody) variable font by Etcetera Type Co. - SIL OFL 1.1 (bundled at `build/fonts/Anybody-VF.*.woff2`, license in `assets/webfonts/Anybody-OFL.txt`; loaded locally, no external font request).
* [Lato](https://github.com/latofonts/lato-source) by Łukasz Dziedzic and [Roboto](https://github.com/googlefonts/roboto-classic) by The Roboto Project Authors - SIL OFL 1.1 (bundled at `build/fonts/lato-*.woff2` and `build/fonts/roboto-*.woff2`, licenses in `assets/webfonts/Lato-OFL.txt` and `Roboto-OFL.txt`; used by the admin dashboard and loaded locally, no external font request).
* JavaScript libraries compiled into `build/`: immer 10.1.1 (https://github.com/immerjs/immer), React Router 7.1.5 with react-router-dom (https://github.com/remix-run/react-router) and its helpers cookie 0.4.2 (https://github.com/jshttp/cookie), set-cookie-parser 2.7.1 (https://github.com/nfriedly/set-cookie-parser) and turbo-stream 2.4.0 (https://github.com/jacob-ebey/turbo-stream, ISC License), dnd kit (@dnd-kit/core 6.3.1, sortable 10.0.0, modifiers 9.0.0, utilities 3.2.2, accessibility 3.1.1 – https://github.com/clauderic/dnd-kit), select-pure 0.6.3 by Maksym Dudynskyi (published source: https://cdn.jsdelivr.net/npm/select-pure@0.6.3/), the `react-dom/client` entry of React DOM 18.3.1 (https://github.com/facebook/react; React itself comes from WordPress) and the css-loader 6.11.0 runtime helper (https://github.com/webpack-contrib/css-loader). All MIT License unless noted.

= bpl-tools =
* Source / GitHub: https://github.com/bPlugins/bpl-tools
* License: GPL-2.0-or-later – https://www.gnu.org/licenses/gpl-2.0.html
* Purpose: Shared utility library providing admin dashboard components and common Gutenberg editor controls.
* External Services: The library may connect to bPlugins, WordPress.org, and Freemius services for product data and checkout functionality. See full details: https://github.com/bPlugins/bpl-tools#external-requests--why-they-are-made

== External services ==

This plugin connects to the services below. Nothing is sent to any of them before the action described under "When" or "Purpose". The first two are used through the bpl-tools library.

The prices and plan details on the Pricing and Feature Comparison tabs of the plugin's admin dashboard (Animated Text > Help & Demos) are bundled with the plugin: these tabs make no request to bplugins.com or any other server.

= WordPress.org Plugins API =
* Service URL: https://api.wordpress.org/plugins/info/1.2/
* Purpose: The admin dashboard queries the official WordPress.org Plugins API to retrieve and display a curated list of other plugins by the same author ("Our Plugins" section).
* Data Sent: Plugin slugs and author name; no personal or site data is collected.
* Privacy Policy: https://wordpress.org/about/privacy/

= Freemius Checkout =
* Service URL: https://checkout.freemius.com
* Purpose: The buy buttons on the Pricing and Feature Comparison pages of the plugin's admin dashboard are links that open the Freemius hosted checkout page in a new browser tab, to complete a purchase of the Pro plugin. No Freemius script is included in the plugin, and nothing is sent before an administrator clicks a buy button.
* Data Sent: The data the administrator enters in the checkout.
* Terms of Service: https://freemius.com/terms/
* Privacy Policy: https://freemius.com/privacy/

The plugin itself (not bpl-tools) uses these services:

= Google Fonts (off by default; only after an administrator turns it on) =
* Service URL: https://fonts.google.com (font CSS from fonts.googleapis.com, font files from fonts.gstatic.com)
* Purpose: The block's Typography controls let you pick a Google font. Fonts are loaded from Google only after an administrator turns on "Load Google Fonts" in Animated Text > Help & Demos > Settings. Then, when an editor has chosen a font family in a block (with the block's "Load Google Font" on), the page that shows the block loads that font's CSS and font files from Google, in the editor and on the frontend. While the setting is off (the default on a new site), nothing is loaded from Google: the chosen font-family is still applied and shows if the theme or the visitor's device has it. The admin dashboard's fonts are bundled with the plugin.
* Sites updated from an earlier version that already showed a Google font in an Animated Text block start with the setting on, so their pages look the same after the update; it can be turned off at any time in the same place.
* Data Sent: While the setting is on, the visitor's browser sends its IP address, user agent and the page address (referrer) to Google, plus the requested font family.
* How to avoid it: leave "Load Google Fonts" off (the default), or leave the block's font family empty.
* Terms of Service: https://policies.google.com/terms
* Privacy Policy: https://policies.google.com/privacy

= bBlocks demo site (bblockswp.com) =
* Service URL: https://bblockswp.com (demo pages under /demo/)
* Purpose: Each card on the Demos tab of the plugin's admin dashboard (Animated Text > Help & Demos) is a link that opens the live demo of that style on bblockswp.com in a new browser tab. The dashboard itself never loads the demo site (no frame), so nothing is sent to bblockswp.com unless an administrator clicks a demo card.
* Data Sent: After that click, the administrator's browser opens the demo page like any other website and sends its IP address and user agent. The link is opened with `rel="noopener noreferrer"`, so the site address is not sent as the referrer.
* bblockswp.com is the demo site of bPlugins (the plugin author), so the bPlugins terms and privacy policy apply:
* Terms of Service: https://bplugins.com/terms-of-service/
* Privacy Policy: https://bplugins.com/privacy-policy/


== Changelog ==
= 1.3.1 - 10 Dec 26 =
- **Changed**: Google Fonts load only after an administrator turns on "Load Google Fonts" in Animated Text > Help & Demos > Settings (off by default). Sites updated from an earlier version that already showed a Google font in an Animated Text block start with it on, so their pages look the same.
- **Improved**: The Pricing and Feature Comparison pages of the admin dashboard use plan data bundled with the plugin and no longer contact the bPlugins server.
- **Updated**: Font Awesome Free 6.4.2 to 7.3.1 (the latest version). It loads only on the plugin's Help & Demos page.
- **Fixed**: Demos tab: the Pro styles are marked "(Pro)" and each demo describes its own animation. The Welcome page lists only Pro features as Pro.
- **Fixed**: The Settings Danger Zone lists only what the plugin deletes on uninstall. Uninstall keeps the data while the Pro plugin is installed, wherever the plugins folder is.
- **Improved**: WordPress.org code cleanup: prefixed class name and shortcode-copy script, no Pro-edition code in the free dashboard, empty translation files removed.

= 1.3.0 - 07 Dec 26 =
- **Removed**: The Black Friday deal page and promotional banner added in 1.2.8 and 1.2.9, and the bundled Freemius SDK. The plugin action link opens the Pro pricing page.
- **Improved**: Demos in the admin dashboard open on the demo site in a new tab instead of inside the dashboard.
- **Improved**: Buy buttons in the admin dashboard open the Freemius hosted checkout in a new tab; no checkout script is bundled anymore.
- **Improved**: WordPress.org guideline fixes: prefixed asset handles, direct access protection for generated PHP files, locally bundled dashboard images and fonts, and an External services section in this readme.
- **Improved**: Plugin code uses the `animated_text_block` prefix. The "delete data on uninstall" setting is read from its old name until it is saved again.
- **Improved**: Admin and editor strings, including those from the shared bpl-tools library, carry the `animated-text-block` text domain, and the editor and dashboard scripts load their translations.
- **Changed**: No upgrade cards in the block settings, and the Plugins screen link uses the normal WordPress colour.
- **Improved**: The block's plain-text fallback is in a `<noscript>` element (shown only when JavaScript is off), the shortcode copy field in the admin list uses no inline script, and unused images and font copies are no longer shipped.

= 1.2.9 - 02 Dec 26 =
- **New**: Added a Black Friday deal page with live sale prices; the promotional banner and plugin action link now open it.

= 1.2.8 - 27 Oct 26 =
- **Update**: Added Black Friday & Cyber Monday (BFCM) promotional banner.

= 1.2.7 - 27 Oct 26 =
- **Security**: Fixed missing authorization in [animated-text] shortcode that could expose content of other post types.

= 1.2.6 - 25 Oct 26 =
- **New**: Highlight style (Pro): 20 hand-drawn SVG shapes that draw themselves around your text, with solid or gradient colours, loop and position options.
- **New**: Text Scroll style (Pro): text lights up or unmasks line by line as you scroll, with 4 effects (vertical/horizontal highlight and mask).
- **New**: Modern Effects style (Pro): 7 effects (Blur In, Scramble, Shiny Sweep, Line Mask, Glitch, Rotating Words, Number Count-Up).
- **New**: Trigger & Playback panel (Pro): start on page load, scroll into view, hover, click or scroll scrub. Adds viewport offset, start delay, play once or every time, letter/word stagger, and pause when off-screen or when the tab is hidden.
- **New**: Replay animation button in the block toolbar and sidebar, plus live preview that replays the animation when a setting changes (editor only, Free and Pro).
- **Improved**: GSAP updated to 3.15. Effect scripts load only on pages that use them.
- **Improved**: Replay now works in the editor for all 14 animation styles. Swaying, Axis Wave and Stretch Wave now animate only their own block.
- **Improved**: Equal 10px spacing between fields in the Animated Text Settings panel.

= 1.2.5 - 30 March 26 =
- **Fixed**: Dashboard license activation issue fixed.

= 1.2.4 - 12 March 26 =
- **Update**: ProModal alert import from bpl-tools.
- **Fixed**: Admin dashboard data set error issue fixed.

= 1.2.3 - 25 Feb 26 =
- **Update**: Added new dashboard implement.
- **Update**: Dashboard menu item name set the rename.

= 1.2.2 - 14 Feb 26 =
- **New**: Instantly switch between predefined styles to change the animated text appearance.

= 1.2.1 - 8 Feb 26 =
- **Fixed**: Some style customization.
- **Update**: Pro modal, Pro selector, Pro selector layout rename and upgrade the premium quality designed.
- **New**: Added prefix, suffix content and add multiple sentence to animate them one by one.

= 1.2.0 - 15 Jan 26 =
* Added new information on this modern dashboard

= 1.1.9 - 15 Nov 25 =
* Demo created for this plugin

= 1.1.8 - 10 Nov 25 =
* Support translator issue fixed

= 1.1.7 - 5 Nov 25 =
* Update lite sdk version

= 1.1.6 - 30 Oct 25 =
* ShortCode Copy issue fixed

= 1.1.5 - 25 Oct 25 =
* CSS issue fixed

= 1.1.4 - 15 Oct 25 =
* Added a modern dashboard

= 1.1.3 - 25 July 25 =
* Updated the bundled SDK

= 1.1.2 - 18 Jun 25 =
* Updated the bundled SDK

= 1.1.1 - 3 March 25 =
* Updated the bundled SDK

= 1.1.0 - 1 March 25 =
* Upgrade to pro version

= 1.0.8 - 20 Feb 25 =
* Security issue fixed.

= 1.0.7 - 12 Dec 24 =
* Fix Color CSS issue.

= 1.0.6 =
* Animation starts when visible

= 1.0.5 =
* Performance Improvements

= 1.0.4 =
* Add translate feature

= 1.0.3 =
* Reduce PHP Code
* Performance Improvement

= 1.0.2 =
* Reduce PHP Code

= 1.0.1 =
* performance improvement

= 1.0.0 =
* Initial Release


