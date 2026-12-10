import { useState, useEffect } from 'react';
import { __ } from '@wordpress/i18n';

import useWPAjax from '../../../bpl-tools/hooks/useWPAjax';

/**
 * "Load Google Fonts" card on the dashboard Settings page (shown above the Danger Zone, bpl-tools Admin/Settings children).
 * Off by default: fonts chosen in the block's Typography load from Google only after an administrator turns this on.
 * Saved by the AJAX action animated_text_block_save_google_fonts (plugin.php, saveGoogleFonts). Uses the Settings page's classes.
 */
const GoogleFontsSetting = ({ googleFonts = false, googleFontsNonce = '' }) => {
	const [enabled, setEnabled] = useState(true === googleFonts);
	const [notice, setNotice] = useState('');

	const { data, saveData, isLoading, error } = useWPAjax('animated_text_block_save_google_fonts', { nonce: googleFontsNonce }, false);

	useEffect(() => {
		if (data) {
			setEnabled(true === data.enabled);
			setNotice(data.message || '');
		}
	}, [data]);

	useEffect(() => {
		if (error) {
			setNotice(__('Failed to save setting.', 'animated-text-block'));
		}
	}, [error]);

	const toggle = () => {
		if (isLoading) {
			return;
		}
		setNotice('');
		saveData({ enabled: String(!enabled) });
	};

	return <section className='settingsCard'>
		<header className='settingsCardHead'>
			<div>
				<h2>{__('Load Google Fonts', 'animated-text-block')}</h2>
				<p>{__('When this is on, a Google font chosen in the Typography of an Animated Text block is loaded from Google Fonts (fonts.googleapis.com and fonts.gstatic.com) on the pages that show the block and in the editor. Each visitor\'s browser then sends its IP address and the requested font to Google. When it is off, nothing is loaded from Google and the text uses the font only if the theme or the visitor\'s device has it.', 'animated-text-block')}</p>
			</div>
		</header>

		<footer className='settingsCardFoot'>
			<div className='toggleRow'>
				<label className='settingsToggle'>
					<input type='checkbox' checked={enabled} onChange={toggle} disabled={isLoading} aria-label={__('Load Google Fonts', 'animated-text-block')} />
					<span className='toggleSlider' />
				</label>

				<div className='toggleLabel'>
					<strong>{enabled ? __('Google Fonts are ON', 'animated-text-block') : __('Google Fonts are OFF', 'animated-text-block')}</strong>
					<span>{notice || (enabled ? __('Chosen fonts load from Google', 'animated-text-block') : __('Nothing is loaded from Google', 'animated-text-block'))}</span>
				</div>
			</div>

			{isLoading && <span className='settingsSaving'>{__('Saving…', 'animated-text-block')}</span>}
		</footer>
	</section>;
};

export default GoogleFontsSetting;
