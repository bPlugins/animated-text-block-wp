	import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

	import Welcome from '../../bpl-tools/Admin/Welcome';
	import Demos from '../../bpl-tools/Admin/Demos';
	import Pricing from '../../bpl-tools/Admin/Pricing';
	import FeatureCompare from '../../bpl-tools/Admin/FeatureCompare';
	import OurPlugins from '../../bpl-tools/Admin/OurPlugins';
	import Settings from '../../bpl-tools/Admin/Settings';

	import Layout from './Layout/Layout';
	import { demoInfo, pricingInfo, welcomeInfo } from './utils/data';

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

					<Route path='settings' element={<Settings {...props} ajaxAction='animated_text_block_save_uninstall_option' />} />

					<Route path='*' element={<Navigate to='/welcome' replace />} />
				</Route>
			</Routes>
		</Router>
	}
	export default App;
