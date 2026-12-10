	import { __ } from '@wordpress/i18n';
	import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

	import Welcome from '../../bpl-tools/Admin/Welcome';
	import Demos from '../../bpl-tools/Admin/Demos';
	import Pricing from '../../bpl-tools/Admin/Pricing';
	import FeatureCompare from '../../bpl-tools/Admin/FeatureCompare';
	import OurPlugins from '../../bpl-tools/Admin/OurPlugins';
	import Settings from '../../bpl-tools/Admin/Settings';

	import Layout from './Layout/Layout';
	import GoogleFontsSetting from './Components/GoogleFontsSetting';
	import { demoInfo, pricingInfo, welcomeInfo } from './utils/data';

	// What uninstall.php deletes when "Delete plugin data on uninstall" is on (the bpl-tools default list names data this plugin does not have)
	const cleanupItems = [
		__('All saved Animated Text shortcodes, with their meta data and revisions', 'animated-text-block'),
		__('Plugin settings and options', 'animated-text-block'),
	];

	const App = (props) => {
		const { adminUrl, pluginUrl } = props;

		return <Router>
			<Routes>
				<Route path='/' element={<Layout {...props} />}>
					<Route index element={<Welcome {...props} {...welcomeInfo(adminUrl)} />} />

					<Route path='welcome' element={<Welcome {...props} {...welcomeInfo(adminUrl)} />} />

					<Route path='demos' element={<Demos demoInfo={demoInfo} {...props} />} />

					<Route path='pricing' element={<Pricing pricingInfo={pricingInfo(pluginUrl)} options={{}} {...props} />} />

					<Route path='feature-comparison' element={<FeatureCompare plans={['free', 'pro']} {...props} />} />


					<Route path='our-plugins' element={<OurPlugins {...props} />} />

					<Route path='settings' element={<Settings {...props} ajaxAction='animated_text_block_save_uninstall_option' cleanupItems={cleanupItems}>
						<GoogleFontsSetting {...props} />
					</Settings>} />

					<Route path='*' element={<Navigate to='/welcome' replace />} />
				</Route>
			</Routes>
		</Router>
	}
	export default App;
