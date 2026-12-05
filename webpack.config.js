const defaultConfig = require('@wordpress/scripts/config/webpack.config');
const ESLintPlugin = require('eslint-webpack-plugin');
const TerserPlugin = require('terser-webpack-plugin');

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
		'shortcode-js': './dashboard/post.js',
		'shortcode-style': './dashboard/post.scss'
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
			}
		]
	},
	plugins: [
		...plugins,
		new ESLintPlugin()
	],
	optimization: {
		minimizer: [
			// Keep third-party license comments inside the bundles instead of writing separate *.LICENSE.txt files
			new TerserPlugin({
				extractComments: false,
				terserOptions: {
					format: {
						comments: /@license|@preserve|^!/i
					}
				}
			})
		]
	}
};