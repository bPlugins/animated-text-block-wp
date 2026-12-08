import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

/**
 * Google Fonts stay on, as in every earlier version of this plugin: a block loads a Google font
 * only when its Typography uses a Google font family and its "Load Google Font" switch is on
 * (both chosen by the editor user in the block settings). Existing posts keep their fonts.
 * The service is described in readme.txt, "External services".
 *
 * bpl-tools v2.0.0 keeps Google Fonts off until the plugin calls setGoogleFonts(), so both the
 * editor script (index.js) and the frontend script (view.js) import this file first.
 */
setGoogleFonts( true );
