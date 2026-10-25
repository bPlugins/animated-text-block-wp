import { useBlockProps, BlockControls } from '@wordpress/block-editor';
import { ToolbarGroup, ToolbarButton } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { useState, useEffect } from 'react';

import Settings from './Settings/Settings';
import Style from '../Common/Style';
import { prefix } from '../../utils/data';
import Default from './Themes/Default';
import TypeTwo from '../Common/Themes/TypeTwo';
import TypeThree from '../Common/Themes/TypeThree';
import TypeFour from '../Common/Themes/TypeFour';


const Edit = props => {
	const { attributes, setAttributes, clientId } = props;
	const { options, loop, animateIn, inEffect, inSequence, outEffect, outSequence, content, textAlignment, gsapAnimation } = attributes;
	const { theme } = options;
	const id = `${prefix}-${clientId}`;

	// Remount the preview on Replay or (debounced) when an animation setting changes
	const [replayCount, setReplayCount] = useState(0);
	const animationSignature = JSON.stringify({ theme, loop, animateIn, inEffect, inSequence, outEffect, outSequence, content, textAlignment, gsapAnimation });
	const [previewSignature, setPreviewSignature] = useState(animationSignature);

	useEffect(() => {
		const timeout = setTimeout(() => setPreviewSignature(animationSignature), 300);
		return () => clearTimeout(timeout);
	}, [animationSignature]);

	return <>
		<Settings attributes={attributes} setAttributes={setAttributes} />

		<BlockControls>
			<ToolbarGroup>
				<ToolbarButton icon='controls-repeat' label={__('Replay animation', 'animated-text-block')} onClick={() => setReplayCount(count => count + 1)}>
					{__('Replay', 'animated-text-block')}
				</ToolbarButton>
			</ToolbarGroup>
		</BlockControls>

		<div {...useBlockProps()} id={id}>
			<Style attributes={attributes} id={id} />

			<div className={`${prefix} ${theme}`}>

				<SwitchTheme key={`${replayCount}-${previewSignature}`} {...{ attributes, id }} />
			</div>
		</div>
	</>;
};
export default Edit;




const SwitchTheme = ({ attributes, id }) => {
	const { options } = attributes;
	const { theme } = options;

	switch (theme) {
		case 'default':
			return <Default attributes={attributes} id={id} />;
		case 'type2':
			return <TypeTwo attributes={attributes} />;
		case 'type3':
			return <TypeThree attributes={attributes} />;
		case 'type4':
			return <TypeFour attributes={attributes} />;
		default:
			return null;
	}
};
