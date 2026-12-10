import { __, sprintf } from '@wordpress/i18n';

import { shieldIcon } from '../../../bpl-tools/Admin/utils/icons';
import GoogleFontsSetting from './GoogleFontsSetting';

// The look of the bpl-tools Settings page (same classes), without its "Delete plugin data on uninstall" Danger Zone:
// the plugin has no uninstall routine, so deleting it keeps its shortcodes and settings.
import '../../../bpl-tools/Admin/Settings/style.scss';

const SettingsPage = (props) => {
	const { name, version } = props;

	return <div className='bPlDashboardSettings'>
		<header className='settingsHero'>
			<span className='settingsEyebrow'>{__('Settings', 'animated-text-block')}</span>
			<h1>{__('Manage plugin preferences', 'animated-text-block')}</h1>
			<p>{sprintf(
				/* translators: %s: Plugin name. */
				__('Control how %s behaves on your site.', 'animated-text-block'),
				name
			)}</p>
		</header>

		<section className='settingsStatus'>
			<div className='settingsStatusIcon'>
				{shieldIcon}
			</div>

			<div className='settingsStatusBody'>
				<h2>{__('Your data is protected', 'animated-text-block')}</h2>
				<p>{__('Even if you deactivate or uninstall the plugin, your settings and data stay intact.', 'animated-text-block')}</p>
			</div>

			{version && <span className='settingsVer'>v{version}</span>}
		</section>

		<GoogleFontsSetting {...props} />
	</div>;
};

export default SettingsPage;
