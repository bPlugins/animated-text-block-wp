import { produce } from 'immer';

export const textillateConfig = (attributes) => {
	const { loop, animateIn, inEffect, inSequence, outEffect, outSequence } = attributes;

	return {
		loop,
		minDisplayTime: 2000, // each text before it is replaced
		initialDelay: 0,
		autoStart: true,
		inEffects: [], // Custom set of 'in' effects
		outEffects: ['hinge'], // Custom set of 'out' effects

		in: {
			effect: inEffect,
			delayScale: 1.5,
			delay: 50,
			sync: 'sync' === inSequence, // sequence of char/word
			shuffle: 'shuffle' === inSequence, // (doesn't make sense with sync = true)
			reverse: 'reverse' === inSequence // (doesn't make sense with sync = true)
		},

		out: {
			effect: outEffect,
			delayScale: 1.5,
			delay: 50,
			sync: 'sync' === outSequence,
			shuffle: 'shuffle' === outSequence,
			reverse: 'reverse' === outSequence
		},

		type: animateIn // Animate in type (available types: 'char' and 'word')
	}
};


export const themeSwitch = (theme = "default", attributes) => produce(attributes, (draft) => {
	draft['options']['theme'] = theme;

	switch (theme) {
		case 'default':
			draft['content'] = "Animated text for animation";
			draft['background']['color'] = '#0000';
			draft['padding'] = { "vertical": "15px", "horizontal": "15px" };
			draft['color'] = '#333';
			draft['typography']['lineHeight'] = "135%";
			draft['typography']['fontSize'] = { 'desktop': 22, 'tablet': 20, 'mobile': 18 }
			draft['typography']['textTransform'] = 'none';
			draft['typography']['fontWeight'] = 400;
			draft['animatedSize']['width'] = { 'desktop': '100%', 'tablet': '', 'mobile': '' };
			draft['animatedSize']['height'] = { 'desktop': '', 'tablet': '', 'mobile': '' };
			draft['gsapAnimation']['animationSpeed'] = 0;
			draft['gsapAnimation']['repeatDelay'] = 0;
			draft['gsapAnimation']['repeatBehavior'] = -1;
			draft['gsapAnimation']['isTextShadow'] = false;
			draft['gsapAnimation']['textShadow'] = [{ "blur": "5px", "color": "#A4A4A4", "hOffset": "2px", "isInset": false, "spreed": "0px", "vOffset": "-1px" }];
			draft['prefixTypo']['fontSize'] = { 'desktop': 22, 'tablet': 20, 'mobile': 18 };
			draft['prefixColor'] = "#000";
			draft['prefixTypo']['textTransform'] = 'none';
			draft['suffixTypo']['fontSize'] = { 'desktop': 22, 'tablet': 20, 'mobile': 18 };
			draft['suffixColor'] = "#000";
			draft['suffixTypo']['textTransform'] = 'none';
			break;
		case 'type2':
			draft['content'] = "Animated text for animation";
			draft['background']['color'] = '#000';
			draft['padding'] = { "vertical": "15px", "horizontal": "15px" };
			draft['color'] = '#fff';
			draft['typography']['lineHeight'] = "135%";
			draft['typography']['fontSize'] = { 'desktop': 26, 'tablet': 20, 'mobile': 16 };
			draft['typography']['textTransform'] = 'none';
			draft['typography']['fontWeight'] = 400;
			draft['animatedSize']['width'] = { 'desktop': '100%', 'tablet': '', 'mobile': '' };
			draft['gsapAnimation']['animationSpeed'] = 2;
			draft['gsapAnimation']['repeatBehavior'] = -1;
			draft['gsapAnimation']['repeatDelay'] = 2;
			draft['gsapAnimation']['isTextShadow'] = false;
			draft['gsapAnimation']['textShadow'] = [{ "blur": "7px", "color": "rgba(39, 195, 130, 1)", "hOffset": "4px", "isInset": false, "spreed": "0px", "vOffset": "1px" }];
			draft['prefixTypo']['fontSize'] = { 'desktop': 26, 'tablet': 20, 'mobile': 16 };
			draft['prefixTypo']['textTransform'] = 'none';
			draft['prefixColor'] = "#fff";
			draft['suffixTypo']['fontSize'] = { 'desktop': 26, 'tablet': 20, 'mobile': 16 };
			draft['suffixTypo']['textTransform'] = 'none';
			draft['suffixColor'] = "#fff";
			break;

		case 'type3':
			draft['content'] = "Animated text for animation";
			draft['background']['color'] = '#000';
			draft['padding'] = { "vertical": "30px", "horizontal": "15px" };
			draft['color'] = '#fff';
			draft['typography']['lineHeight'] = "135%";
			draft['typography']['fontSize'] = { 'desktop': 30, 'tablet': 26, 'mobile': 20 };
			draft['typography']['textTransform'] = 'none';
			draft['gsapAnimation']['repeatBehavior'] = -1;
			draft['typography']['fontWeight'] = 600;
			draft['animatedSize']['width'] = { 'desktop': '100%', 'tablet': '', 'mobile': '' };
			draft['gsapAnimation']['animationSpeed'] = 1;
			draft['gsapAnimation']['repeatDelay'] = 1;
			draft['gsapAnimation']['randomColor'] = false,
				draft['gsapAnimation']['customColor'] = false;
			draft['gsapAnimation']['isTextShadow'] = true;
			draft['gsapAnimation']['textShadow'] = [{ "blur": "5px", "color": "rgba(39, 195, 130, 1)", "hOffset": "4px", "isInset": false, "spreed": "0px", "vOffset": "1px" }];
			draft['prefixTypo']['fontSize'] = { 'desktop': 30, 'tablet': 26, 'mobile': 20 };
			draft['prefixTypo']['textTransform'] = 'none';
			draft['prefixColor'] = "#fff";
			draft['suffixTypo']['fontSize'] = { 'desktop': 30, 'tablet': 26, 'mobile': 20 };
			draft['suffixTypo']['textTransform'] = 'none';
			draft['suffixColor'] = "#fff";
			break;
		case 'type4':
			draft['content'] = "Animation";
			draft['background']['color'] = '#000';
			draft['padding'] = { "vertical": "15px", "horizontal": "15px" };
			draft['color'] = '#fff';
			draft['typography']['fontSize'] = { 'desktop': 50, 'tablet': 42, 'mobile': 32 };
			draft['typography']['textTransform'] = 'uppercase';
			draft['typography']['lineHeight'] = "135%";
			draft['typography']['fontWeight'] = 700;
			draft['gsapAnimation']['repeatBehavior'] = -1;
			draft['animatedSize']['width'] = { 'desktop': '100%', 'tablet': '', 'mobile': '' };
			draft['gsapAnimation']['animationSpeed'] = 1;
			draft['gsapAnimation']['repeatDelay'] = 1;
			draft['gsapAnimation']['customColor'] = false;
			draft['gsapAnimation']['isTextShadow'] = true;
			draft['gsapAnimation']['textShadow'] = [{ "blur": "5px", "color": "rgba(39, 195, 130, 1)", "hOffset": "4px", "isInset": false, "spreed": "0px", "vOffset": "1px" }];
			draft['gsapAnimation']['animationDuration'] = 1;
			draft['prefixTypo']['fontSize'] = { 'desktop': 50, 'tablet': 42, 'mobile': 32 };
			draft['prefixTypo']['textTransform'] = 'uppercase';
			draft['prefixColor'] = "#fff";
			draft['suffixTypo']['fontSize'] = { 'desktop': 50, 'tablet': 42, 'mobile': 32 };
			draft['suffixTypo']['textTransform'] = 'uppercase';
			draft['suffixColor'] = "#fff";
			break;
	}
})