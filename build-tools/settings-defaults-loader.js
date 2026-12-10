/**
 * Webpack pre-loader for ../bpl-tools/Admin/Settings/index.js.
 *
 * Settings lists what "Delete data on uninstall" removes. Its built-in default list names data this plugin
 * does not have (layout data, taxonomy terms, "tracking and analytics data"). This plugin always passes its
 * own list (`cleanupItems` in dashboard/App.js, matching uninstall.php), so the default list is never shown.
 * Here it is emptied, so its texts are not in the build either. bpl-tools itself is not changed here.
 *
 * The build fails if the default list is not found exactly once, so a bpl-tools change is noticed.
 */
'use strict';

const DEFAULT_LIST = /const defaultCleanupItems = \[[^\]]*\];/g;

module.exports = function settingsDefaultsLoader(source) {
	const found = source.match(DEFAULT_LIST) || [];

	if (1 !== found.length) {
		throw new Error(`settings-defaults-loader: expected one defaultCleanupItems list in ${this.resourcePath}, found ${found.length}`);
	}

	return source.replace(DEFAULT_LIST, 'const defaultCleanupItems = [];');
};
