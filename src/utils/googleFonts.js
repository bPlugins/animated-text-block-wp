import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

/**
 * Google Fonts follow the "Load Google Fonts" setting (Animated Text > Help & Demos > Settings),
 * which is off unless an administrator turned it on (WordPress.org guideline 7). A site that already
 * showed a Google font in this block before the setting existed starts with it on (see plugin.php,
 * maybeAddGoogleFontsOption), so its pages look the same after the update.
 *
 * plugin.php prints window.animatedTextBlockGoogleFonts before the editor script ({ enabled, settingsUrl })
 * and before the view script ({ enabled }). Where it is missing (e.g. the dashboard preview) Google Fonts stay off.
 * While off, bpl-tools prints no fonts.googleapis.com @import and its Typography shows a note instead of
 * the "Load Google Font" toggle; the chosen font-family is still applied.
 *
 * Both the editor script (index.js) and the frontend script (view.js) import this file first.
 */
const { enabled = false, settingsUrl = '' } = ('undefined' !== typeof window && window.animatedTextBlockGoogleFonts) || {};

setGoogleFonts({
	enabled: true === enabled,
	settingsUrl: 'string' === typeof settingsUrl ? settingsUrl : ''
});
