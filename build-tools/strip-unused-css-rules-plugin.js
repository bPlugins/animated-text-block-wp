/**
 * Removes CSS rules for class names this plugin never renders from the emitted CSS files.
 *
 * The shared bpl-tools component styles contain rules for the `.labelPro` badge (a Pro label
 * next to control labels). No control in this plugin renders that badge, so the rules are dead
 * code. A rule is removed only when EVERY selector in its selector list contains one of the
 * class names, so no rule that can match anything rendered here is touched.
 *
 * Runs after minification (same stage as the other CSS post-processing steps).
 */
// `.planBadge.isPro` is the "Pro Plan" badge of the Pro-edition dashboard (see build-tools/free-edition-loader.js);
// the free dashboard always renders `.planBadge.isFree`.
// `.bPlVideoModal` belongs to the bpl-tools video player, which this plugin builds as an empty component (stub-video-player.js).
// `.dangerZone`, `.dangerBadge`, `.cleanupList`, `.cleanupLabel`, `.settingsWarn`, `.settingsConfirmModal` belong to the
// "Delete plugin data on uninstall" Danger Zone of bpl-tools Admin/Settings, which this plugin no longer shows (removed 2026-12-10).
// `.linkButton` is the header's "Our Plugins" link (build-tools/no-our-plugins-loader.js; the Our Plugins page was removed 2026-12-10).
const UNUSED_CLASSES = ['.labelPro', '.planBadge.isPro', '.bPlVideoModal', '.dangerZone', '.dangerBadge', '.cleanupList', '.cleanupLabel', '.settingsWarn', '.settingsConfirmModal', '.linkButton'];

// A rule without nested blocks: "selectors{declarations}", preceded by the start, "{" or "}".
const RULE = /(?<=^|[{}])([^{}@][^{}]*)\{[^{}]*\}/g;

// ".labelPro" matches the class name only, not ".labelProX" or ".labelPro-x".
const CLASS_PATTERNS = UNUSED_CLASSES.map((cls) => new RegExp(cls.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\w-])'));

const isUnused = (selectors) => selectors.split(',').every((selector) => CLASS_PATTERNS.some((pattern) => pattern.test(selector)));

class StripUnusedCssRulesPlugin {
	apply(compiler) {
		const { Compilation, sources } = compiler.webpack;

		compiler.hooks.thisCompilation.tap('StripUnusedCssRulesPlugin', (compilation) => {
			compilation.hooks.processAssets.tap(
				{ name: 'StripUnusedCssRulesPlugin', stage: Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE_INLINE },
				(assets) => {
					Object.keys(assets)
						.filter((name) => name.endsWith('.css'))
						.forEach((name) => {
							const css = assets[name].source().toString();
							if (!UNUSED_CLASSES.some((cls) => css.includes(cls))) {
								return;
							}
							const stripped = css.replace(RULE, (rule, selectors) => (isUnused(selectors) ? '' : rule));
							if (stripped !== css) {
								compilation.updateAsset(name, new sources.RawSource(stripped));
							}
						});
				}
			);
		});
	}
}

module.exports = StripUnusedCssRulesPlugin;
