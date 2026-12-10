const defaultConfig = require('@wordpress/scripts/config/webpack.config');
const ESLintPlugin = require('eslint-webpack-plugin');
const TerserPlugin = require('terser-webpack-plugin');
const path = require('path');
const webpack = require('webpack');
const StripUnusedCssRulesPlugin = require('./build-tools/strip-unused-css-rules-plugin');

const plugins = defaultConfig.plugins.filter(p => {
	if (Object.values(p).length === 2 && Object.values(p)?.[1]['filename'] && Object.values(p)?.[1]['filename'] === '[name]-rtl.css') {
		return false;
	}
	return true;
});

module.exports = {
	...defaultConfig,
	entry: {
		...defaultConfig.entry(),
		'dashboard': './dashboard/admin.js',
		// post.js imports post.scss, so the CSS comes out as shortcode-js.css (a CSS-only entry left an empty .js file)
		'shortcode-js': './dashboard/post.js'
	},
	module: {
		...defaultConfig.module,
		rules: [
			...defaultConfig.module.rules,
			// Leave the 3 unscoped editor-wide rules of the shared bpl-tools stylesheet out of this plugin's build
			{
				test: /bpl-tools[\\/]Components[\\/]style\.scss$/,
				enforce: 'pre',
				use: [require.resolve('./build-tools/strip-global-editor-css.js')]
			},
			// Leave the remote Google Fonts @import and the rule that hides all admin notices out of the dashboard build
			{
				test: /bpl-tools[\\/]Admin[\\/]style\.scss$/,
				enforce: 'pre',
				use: [require.resolve('./build-tools/strip-admin-remote-css.js')]
			},
			// No "Our Plugins" link in the bpl-tools Header (the Our Plugins page was removed)
			{
				test: /bpl-tools[\\/]Admin[\\/]Header[\\/]index\.js$/,
				enforce: 'pre',
				use: [require.resolve('./build-tools/no-our-plugins-loader.js')]
			},
			// Pricing and Feature Comparison use the bundled product data instead of fetching it from api.bplugins.com
			{
				test: /bpl-tools[\\/]Admin[\\/](Pricing|FeatureCompare)[\\/]index\.js$/,
				enforce: 'pre',
				use: [require.resolve('./build-tools/bundled-product-loader.js')]
			},
			// Free edition of the bpl-tools dashboard components: the never-passed `isPremium` prop becomes `false`
			{
				test: /bpl-tools[\\/]Admin[\\/](Header|Demos|Overview|Welcome|Welcome[\\/]Overview)[\\/]index\.js$/,
				enforce: 'pre',
				use: [require.resolve('./build-tools/free-edition-loader.js')]
			},
			// Give the bpl-tools gettext calls this plugin's text domain (and reword a few bpl-tools strings)
			{
				test: /\.js$/,
				include: [path.resolve(__dirname, 'src'), path.resolve(__dirname, 'dashboard'), path.resolve(__dirname, '../bpl-tools')],
				exclude: /node_modules/,
				enforce: 'pre',
				use: [{
					loader: path.resolve(__dirname, 'build-tools/bpl-tools-i18n-loader.js'),
					options: {
						domain: 'animated-text-block',
						replace: {
							'Go %s Pro & Unlock More!': 'Get more with %s Pro',
							'Ready to unlock everything?': 'Want every feature?',
							'See exactly what unlocks when you upgrade.': 'See exactly what Pro adds.'
						}
					}
				}]
			}
		]
	},
	plugins: [
		...plugins,
		new ESLintPlugin(),
		// Drop CSS rules for classes this plugin never renders (`.labelPro`, `.planBadge.isPro`, `.bPlVideoModal`)
		new StripUnusedCssRulesPlugin(),
		// The block never renders the bpl-tools Ace code editor: build it as an empty component (keeps Ace and its remote URL strings out of build/)
		new webpack.NormalModuleReplacementPlugin(
			/bpl-tools[\\/]Components[\\/]CustomCodeEditor[\\/]CustomCodeEditor\.js$/,
			path.resolve(__dirname, 'build-tools/stub-custom-code-editor.js')
		),
		// The dashboard sets no video, so the bpl-tools video player (with its YouTube iframe) is never shown: ship an empty component
		new webpack.NormalModuleReplacementPlugin(
			/bpl-tools[\\/]Admin[\\/]Overview[\\/]VideoPlayer\.js$/,
			path.resolve(__dirname, 'build-tools/stub-video-player.js')
		),
		// Add a direct-access guard to the generated build/*.asset.php files (WordPress includes them with ABSPATH defined)
		{
			apply(compiler) {
				const { Compilation, sources } = compiler.webpack;
				compiler.hooks.thisCompilation.tap('AtbAssetPhpGuard', compilation => {
					compilation.hooks.processAssets.tap({ name: 'AtbAssetPhpGuard', stage: Compilation.PROCESS_ASSETS_STAGE_REPORT }, assets => {
						Object.keys(assets).filter(file => /\.asset\.php$/.test(file)).forEach(file => {
							const src = assets[file].source().toString();
							if (src.startsWith('<?php return ')) {
								compilation.updateAsset(file, new sources.RawSource(src.replace('<?php return ', "<?php if ( ! defined( 'ABSPATH' ) ) { exit; } return ")));
							}
						});
					});
				});
			}
		}
	],
	optimization: {
		minimizer: [
			// Keep third-party license comments inside the bundles instead of writing separate *.LICENSE.txt files
			new TerserPlugin({
				exclude: /^dashboard\.js$/,
				extractComments: false,
				terserOptions: {
					format: {
						comments: /@license|@preserve|^!/i
					}
				}
			}),
			// dashboard.js: same, but functions that take arguments are not inlined. Inlined, react-router's
			// `dedupe(h)` becomes `(f=h,[...new Set(f)])`, which the gettext parser of `wp i18n make-pot` (and so
			// translate.wordpress.org) cannot read, and none of the dashboard strings reach the .pot file.
			// The code does the same; only its minified form changes.
			new TerserPlugin({
				include: /^dashboard\.js$/,
				extractComments: false,
				terserOptions: {
					compress: {
						inline: 1
					},
					format: {
						comments: /@license|@preserve|^!/i
					}
				}
			})
		]
	}
};