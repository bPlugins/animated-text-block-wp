/**
 * Webpack pre-loader for ../bpl-tools/Admin/style.scss (shared bPlugins library, imported by dashboard/admin.js).
 *
 * Older bpl-tools versions of that file have two parts this plugin leaves out of its own build (WordPress.org review):
 *   1. @import url('https://fonts.googleapis.com/css2?family=Lato…Roboto…') - a remote font request on every dashboard view.
 *      dashboard/fonts.scss serves the same Lato/Roboto files locally instead, so the dashboard looks the same.
 *   2. .notice, .fs-notice, … { display: none !important; … } - hid every other plugin's (and WordPress's) admin notices
 *      on this plugin's dashboard. The plugin's own UI does not use these classes.
 * bpl-tools v2.0.1 removed both itself, so with it this loader changes nothing. It stays as a safety net for an older bpl-tools.
 * bpl-tools itself is not changed here (other products use it).
 * Warning: only when the part is still in the file (its `present` test matches) but the exact rule was not found,
 * so a reworded rule cannot slip into the build unnoticed. A part that bpl-tools already dropped gives no warning.
 */
'use strict';

const RULES = [
	{
		name: 'remote Google Fonts import (Lato/Roboto)',
		re: /@import\s+url\(\s*(['"]?)https:\/\/fonts\.googleapis\.com\/css2\?family=Lato[^)'"]*\1\s*\)\s*;/,
		present: /fonts\.googleapis\.com/
	},
	{
		name: '.notice, .fs-notice, ... (display: none)',
		re: /\.notice\s*,\s*\.fs-notice\s*,\s*\.fs-has-title\s*,\s*\.fs_notice_board\s*,\s*div\.fs-notice\.promotion\s*,\s*div\.fs-notice\.success\s*,\s*div\.fs-notice\.updated\s*\{[^{}]*display:\s*none\s*!important;[^{}]*\}/,
		present: /\.fs-notice\s*,/
	},
];

module.exports = function stripAdminRemoteCss(source) {
	let out = source;
	RULES.forEach(({ name, re, present }) => {
		if (re.test(out)) {
			out = out.replace(re, `/* removed for Animated Text Block: ${name} */`);
		} else if (present.test(out)) {
			this.emitWarning(new Error(`strip-admin-remote-css: rule not found in ${this.resourcePath}: ${name}`));
		}
	});
	return out;
};
