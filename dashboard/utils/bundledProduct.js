/**
 * Plan prices and features for the dashboard Pricing and Feature Comparison pages, bundled with the
 * plugin so that these pages make no request to an external server (WordPress.org guidelines 7 and 9).
 *
 * The bpl-tools components fetch this data from api.bplugins.com. At build time
 * build-tools/bundled-product-loader.js replaces that fetch() call with this function, which returns the
 * bundled data in the same shape as a fetch() Response, so the pages show the same content.
 * product-17879.json is the id, slug, title and plans of the API response (the only fields those pages read).
 * The prices are unchanged. The feature titles were rewritten on 2026-12-10 (WP.org review RDM-1) so that the
 * free and Pro lists match readme.txt "Features" / "Pro Features" item for item; the Welcome page's Pro card
 * reads the Pro-only titles from here too. Keep the readme and this file the same when either changes.
 * To update the prices, copy only the pricing fields of a new API response.
 */
import product from './product-17879.json';

const bundledProduct = (productId) => {
	const found = parseInt(productId, 10) === parseInt(product.id, 10);

	return Promise.resolve({
		ok: found,
		status: found ? 200 : 404,
		statusText: found ? 'OK' : 'Not Found',
		// A fresh copy each time, like a new response.
		json: () => Promise.resolve(JSON.parse(JSON.stringify(product)))
	});
};

export default bundledProduct;
