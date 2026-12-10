/**
 * Webpack pre-loader for ../bpl-tools/Admin/Header/index.js.
 *
 * The bpl-tools Header shows an "Our Plugins" link (to the #our-plugins page, which listed other bPlugins plugins
 * from api.wordpress.org and could install/activate them) when the `displayOurPlugins` prop is true. This plugin
 * removed that page on 2026-12-10 and no longer passes the prop. Here the prop is taken out of the destructuring
 * and every other use becomes `false`, so the minifier drops the link from the build. bpl-tools itself is not changed.
 *
 * The build fails if `displayOurPlugins` is not destructured exactly once, so a bpl-tools change is noticed.
 */
'use strict';

const DESTRUCTURED = /([{,]\s*)displayOurPlugins\s*,\s*/g;

module.exports = function noOurPluginsLoader(source) {
	const found = source.match(DESTRUCTURED) || [];

	if (1 !== found.length) {
		throw new Error(`no-our-plugins-loader: expected displayOurPlugins to be destructured once in ${this.resourcePath}, found ${found.length}`);
	}

	return source.replace(DESTRUCTURED, '$1').replace(/\bdisplayOurPlugins\b/g, 'false');
};
