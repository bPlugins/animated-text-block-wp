/**
 * Webpack pre-loader for ../bpl-tools/Components/style.scss (shared bPlugins library, imported by the block editor bundle).
 *
 * That shared file has three unscoped rules that restyle the whole WordPress editor, not only this plugin's UI:
 *   .edit-post-visual-editor .editor-styles-wrapper { max-width: inherit !important; }
 *   .block-editor-block-list__block[data-align='full'], .wp-block[data-align='full'] { max-width: 100% !important; }
 *   .components-button.has-icon .dashicon { margin: 0; }
 * Animated Text Block does not need them (its toolbar, sidebar and full/wide blocks render the same without them),
 * so they are left out of this plugin's build only. bpl-tools itself is not changed (other products use it).
 * If bpl-tools changes and a rule is no longer found, the build prints a warning so this list can be checked.
 */
'use strict';

const RULES = [
	{ name: '.edit-post-visual-editor .editor-styles-wrapper', re: /\.edit-post-visual-editor\s+\.editor-styles-wrapper\s*\{\s*max-width:\s*inherit\s*!important;?\s*\}/ },
	{ name: ".wp-block[data-align='full'] max-width", re: /\.block-editor-block-list__block\[data-align=(['"])full\1\]\s*,\s*\.wp-block\[data-align=(['"])full\2\]\s*\{\s*max-width:\s*100%\s*!important;?\s*\}/ },
	{ name: '.components-button.has-icon .dashicon', re: /\.components-button\.has-icon\s+\.dashicon\s*\{\s*margin:\s*0;?\s*\}/ },
];

module.exports = function stripGlobalEditorCss(source) {
	let out = source;
	RULES.forEach(({ name, re }) => {
		if (re.test(out)) {
			out = out.replace(re, `/* removed for Animated Text Block: global rule "${name}" */`);
		} else {
			this.emitWarning(new Error(`strip-global-editor-css: rule not found in ${this.resourcePath}: ${name}`));
		}
	});
	return out;
};
