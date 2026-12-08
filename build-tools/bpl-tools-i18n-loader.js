/**
 * Build-time loader for the shared bpl-tools library and this plugin's own source.
 *
 * bpl-tools is shared by several plugins, so its `__()`, `_x()`, `_n()` and `_nx()` calls
 * carry no text domain. This loader adds this plugin's text domain to every such call that
 * has none, so the strings can be translated with this plugin's language files. Calls that
 * already name a domain are left alone. The English text does not change.
 *
 * `replace` rewords a few bpl-tools strings for this plugin (exact source strings only).
 *
 * Options: { domain: 'animated-text-block', replace: { 'old text': 'new text' } }
 */
const babel = require( '@babel/core' );

// Number of arguments before the text domain, per gettext function.
const DOMAIN_POSITION = { __: 1, _x: 2, _n: 3, _nx: 4 };

module.exports = function bplToolsI18nLoader( source ) {
	const { domain, replace = {} } = this.getOptions();

	if ( ! /\b(?:__|_x|_n|_nx)\s*\(/.test( source ) ) {
		return source;
	}

	const addDomain = ( { types: t } ) => ( {
		visitor: {
			CallExpression( path ) {
				const { callee, arguments: args } = path.node;
				const name = t.isIdentifier( callee ) ? callee.name : null;

				if ( ! name || ! Object.prototype.hasOwnProperty.call( DOMAIN_POSITION, name ) ) {
					return;
				}

				if ( args[ 0 ] && t.isStringLiteral( args[ 0 ] ) && Object.prototype.hasOwnProperty.call( replace, args[ 0 ].value ) ) {
					args[ 0 ] = t.stringLiteral( replace[ args[ 0 ].value ] );
				}

				if ( args.length === DOMAIN_POSITION[ name ] ) {
					args.push( t.stringLiteral( domain ) );
				}
			},
		},
	} );

	const result = babel.transformSync( source, {
		filename: this.resourcePath,
		babelrc: false,
		configFile: false,
		sourceType: 'module',
		retainLines: true,
		parserOpts: { plugins: [ 'jsx' ] },
		plugins: [ addDomain ],
	} );

	return result.code;
};
