/**
 * Animation logic of the Wave Reveal (type2), Zoom (type3) and Swaying (type4) themes.
 * Written for this plugin (GPL-2.0-or-later); no third-party animation library.
 *
 * Each function builds the theme's markup, then on every frame works out how each element looks from the
 * time since the animation started (see animationKit.js). It returns a cleanup function that stops the
 * animation and puts the original children back.
 */
import { onFrame, easing, progress, cyclePosition, mix, round, parseColor, mixColor, writeTransform, writeOpacity, computedNumber } from './animationKit';

/* ---------- Wave Reveal ---------- */

// How the chars of a sentence come in: the values they start from, the easing, the gap between two chars (s)
// and, for 3D turns, the point they turn around.
const WAVE_EFFECTS = {
	default: { from: { opacity: 0, scale: 0, y: 80, rotateX: 180 }, origin: '0% 50% -50px', ease: easing.backOut( 1.70158 ), gap: 0.03 },
	fade: { from: { opacity: 0 }, ease: easing.quadInOut, gap: 0.05 },
	zoom: { from: { opacity: 0, scale: 0 }, ease: easing.backOut( 1.7 ), gap: 0.05 },
	rotate: { from: { opacity: 0, rotateX: 180 }, origin: '50% 50% -50px', ease: easing.cubicOut, gap: 0.05 },
	slide: { from: { opacity: 0, y: 50 }, ease: easing.quartOut, gap: 0.05 },
};

/**
 * Wave Reveal: sentences separated by " | " appear one after another, char by char.
 * Every sentence gets `animationSpeed + 0.5` s; with `autoRepeat` the whole list starts again after `repeatDelay` s.
 */
export function waveReveal( container, { content, animationSpeed, repeatDelay, animationEffect, autoRepeat } ) {
	const sentences = content
		.split( ' | ' )
		.map( ( s ) => s.trim() )
		.filter( Boolean );

	const doc = container.ownerDocument;

	// Keep the original children to put back on cleanup
	const originalNodes = Array.from( container.childNodes );
	const restore = () => container.replaceChildren( ...originalNodes );

	if ( ! sentences.length ) {
		return restore;
	}

	const effect = WAVE_EFFECTS[ animationEffect ] || WAVE_EFFECTS.fade;
	const { from } = effect;
	const moves = 'y' in from || 'scale' in from || 'rotateX' in from;

	const charDuration = Number( animationSpeed ) || 0;
	const slot = charDuration + 0.5; // time of one sentence
	const listDuration = sentences.length * slot;
	const cycle = listDuration + ( Number( repeatDelay ) || 0 );

	// Render a sentence as word spans that contain one span per char
	const renderSentence = ( sentence ) => {
		const words = sentence.split( ' ' ).map( ( word ) => {
			const wordSpan = doc.createElement( 'span' );
			wordSpan.style.display = 'inline-block';
			wordSpan.style.marginRight = '8px';

			wordSpan.append( ...word.split( '' ).map( ( char ) => {
				const charSpan = doc.createElement( 'span' );
				charSpan.textContent = char;
				charSpan.style.display = 'inline-block';
				return charSpan;
			} ) );
			return wordSpan;
		} );

		container.replaceChildren( ...words );
		return Array.from( container.querySelectorAll( 'span span' ) );
	};

	// Draws one char at progress p (0 = start values, 1 = its normal look)
	const drawChar = ( char, p ) => {
		const { el } = char;
		if ( p >= 1 ) {
			el.style.removeProperty( 'opacity' );
			el.style.removeProperty( 'transform' );
			el.style.removeProperty( 'transform-origin' );
			char.done = true;
			return;
		}

		const e = effect.ease( p );
		if ( 'opacity' in from ) {
			writeOpacity( el, mix( from.opacity, char.opacity, e ) );
		}
		if ( moves ) {
			if ( effect.origin ) {
				el.style.transformOrigin = effect.origin;
			}
			writeTransform( el, {
				y: mix( from.y || 0, 0, e ),
				rotateX: mix( from.rotateX || 0, 0, e ),
				scale: 'scale' in from ? mix( from.scale, 1, e ) : 1,
				moving: p > 0,
			} );
		}
	};

	let time = 0;
	let shownKey = -1; // which sentence (of which round) is on screen
	let chars = [];
	let sentenceStart = 0;

	const update = () => {
		const { index: pass, local } = autoRepeat ? cyclePosition( time, cycle ) : { index: 0, local: Math.min( time, listDuration ) };
		const index = Math.min( sentences.length - 1, Math.floor( local / slot ) );
		const key = pass * sentences.length + index;

		if ( key !== shownKey ) {
			shownKey = key;
			sentenceStart = time;
			chars = renderSentence( sentences[ index ] ).map( ( el ) => ( { el, opacity: computedNumber( el, 'opacity', 1 ), done: false } ) );
			chars.forEach( ( char ) => drawChar( char, 0 ) );
		}

		const sinceStart = time - sentenceStart;
		chars.forEach( ( char, i ) => {
			if ( ! char.done ) {
				const p = progress( sinceStart, i * effect.gap, charDuration );
				if ( p > 0 ) {
					drawChar( char, p );
				}
			}
		} );
	};

	const stop = onFrame( ( elapsed ) => {
		time = elapsed;
		update();
		// Without repeat, nothing changes once the last sentence is in
		if ( ! autoRepeat && time >= listDuration && chars.every( ( char ) => char.done ) ) {
			stop();
		}
	} );

	return () => {
		stop();
		restore();
	};
}

/* ---------- Zoom ---------- */

/**
 * Zoom: every word zooms in (to 1.2×) and out again in the same spot, one after another; a sentence ("|")
 * ends with a 0.6 s pause. The zoom out starts 0.05 s before the zoom in ends. Both use the quadOut curve.
 * `repeatBehavior`: -1 = forever, n = n more rounds; `repeatDelay` s between rounds.
 */
export function zoomWords( container, { content, animationSpeed, repeatDelay, repeatBehavior, randomColor, color, getTextShadow, getRandomColor } ) {
	const doc = container.ownerDocument;

	// Keep the original children to put back on cleanup
	const originalNodes = Array.from( container.childNodes );

	// Clear existing content
	container.innerHTML = '';

	const sentences = content
		.split( '|' )
		.map( ( s ) => s.trim() )
		.filter( Boolean );

	const OVERLAP = 0.05;
	const SENTENCE_PAUSE = 0.6;
	const BASE = 'translateY(-50%)'; // keeps the word centred on the line (as in the CSS)

	const words = [];
	let cursor = 0; // start time of the next word (kept in whole microseconds, like the frame times)
	const toMicroseconds = ( seconds ) => Math.round( seconds * 1e6 ) / 1e6;

	sentences.forEach( ( sentence ) => {
		sentence.split( ' ' ).forEach( ( word ) => {
			const isSentenceEnd = /[.!?]$/.test( word );
			const duration = Math.max( 0.5, word.length * 0.08 * animationSpeed ) + ( isSentenceEnd ? 0.6 : 0 );

			const el = doc.createElement( 'span' );
			el.textContent = word;
			el.style.position = 'absolute';
			el.style.top = '50%';
			el.style.left = '0';
			el.style.transform = BASE;
			el.style.visibility = 'hidden';
			el.style.color = color;
			el.style.textShadow = getTextShadow();
			container.appendChild( el );

			// Hidden and shrunk until its turn
			writeOpacity( el, 0, false );
			writeTransform( el, { base: BASE, scale: 0 } );

			// The word's colour goes to a random colour (or the chosen one) while it zooms in
			const toColor = parseColor( randomColor ? getRandomColor() : color );
			const fromColor = parseColor( el.ownerDocument.defaultView.getComputedStyle( el ).color );

			words.push( {
				el,
				start: cursor,
				duration,
				outStart: toMicroseconds( cursor + duration - OVERLAP ), // the zoom out starts just before the zoom in ends
				inlineColor: el.style.color,
				fromColor: toColor && fromColor,
				toColor,
				outFrom: null,
			} );

			cursor = words[ words.length - 1 ].outStart;
		} );

		cursor = toMicroseconds( cursor + SENTENCE_PAUSE );
	} );

	if ( ! words.length ) {
		return () => container.replaceChildren( ...originalNodes );
	}

	// One round ends when the last word has zoomed out (the pause after the last sentence isn't part of it)
	const roundDuration = words.reduce( ( end, w ) => Math.max( end, toMicroseconds( w.outStart + w.duration ) ), 0 );
	const repeats = Number( repeatBehavior ) || 0;
	const forever = repeats < 0;
	const delay = repeats ? Number( repeatDelay ) || 0 : 0;
	const cycle = Math.max( roundDuration + delay, roundDuration, 0.001 );
	const totalDuration = forever ? Infinity : roundDuration * ( repeats + 1 ) + delay * repeats;

	const drawWord = ( w, t ) => {
		const { el } = w;
		const inP = progress( t, w.start, w.duration );
		const inE = easing.quadOut( inP );

		if ( w.fromColor ) {
			if ( inP > 0 ) {
				el.style.color = mixColor( w.fromColor, w.toColor, inE );
			} else {
				el.style.color = w.inlineColor;
			}
		}

		// The zoom out starts from wherever the zoom in is when it begins (kept for later rounds)
		const { outStart } = w;
		let scale = 1.2 * inE;
		let opacity = inE;
		let moving = inP > 0 && inP < 1;
		let visible = inP > 0; // hidden before its turn …
		if ( t >= outStart ) {
			if ( ! w.outFrom ) {
				w.outFrom = { scale, opacity };
			}
			const outP = progress( t, outStart, w.duration );
			const outE = easing.quadOut( outP );
			scale = mix( w.outFrom.scale, 0, outE );
			opacity = mix( w.outFrom.opacity, 0, outE );
			moving = outP > 0 && outP < 1;
			visible = outP < 1; // … and once it has zoomed out
		}

		writeOpacity( el, opacity, visible );
		writeTransform( el, { base: BASE, scale, moving } );
	};

	let time = 0;
	const stop = onFrame( ( elapsed ) => {
		time = elapsed;
		const local = time >= totalDuration ? roundDuration : Math.min( roundDuration, cyclePosition( time, cycle ).local );
		words.forEach( ( w ) => drawWord( w, local ) );
		if ( time >= totalDuration ) {
			stop();
		}
	} );

	return () => {
		stop();
		container.replaceChildren( ...originalNodes );
	};
}

/* ---------- Swaying ---------- */

/**
 * Swaying: the letters sway left/right while their font-stretch and opacity breathe in a wave.
 * Each letter goes there and back (sineInOut, `animationDuration` s each way) forever, 0.2 s after the
 * previous letter. The wave is shown 6 s in, so every letter is already moving when it appears.
 * The whole block fades in over 4 s.
 */
export function swaying( rootEl, { fontStretch, animationDuration, waveEffect } ) {
	const doc = rootEl.ownerDocument;

	// Keep the original children of each text element to put back on cleanup
	const textElements = Array.from( rootEl.querySelectorAll( '.txt' ) );
	const originalNodes = textElements.map( ( textElement ) => Array.from( textElement.childNodes ) );

	// Split the text into one span per character
	textElements.forEach( ( textElement ) => {
		const text = textElement.innerText;
		textElement.replaceChildren( ...text.split( '' ).map( ( char ) => {
			const span = doc.createElement( 'span' );
			span.className = 'char';
			span.textContent = char;
			return span;
		} ) );
	} );

	const LETTER_GAP = 0.2;
	const START_AT = 6;
	const FADE_IN = 4;

	const duration = Number( animationDuration ) || 0;
	const wave = Number( waveEffect ) || 0;
	const stretchMatch = String( fontStretch ).trim().match( /^(-?\d*\.?\d+)%$/ );
	const toStretch = stretchMatch ? parseFloat( stretchMatch[ 1 ] ) : null;

	const letters = Array.from( rootEl.querySelectorAll( '.char' ) ).map( ( el, i ) => ( {
		el,
		delay: i * LETTER_GAP,
		opacity: computedNumber( el, 'opacity', 1 ),
		stretch: computedNumber( el, 'fontStretch', 100 ),
		x: Math.sin( i * 0.5 ) * wave,
	} ) );

	const drawLetters = ( t ) => {
		letters.forEach( ( letter ) => {
			const own = t - letter.delay;
			if ( own < 0 ) {
				return; // not started yet: keeps its CSS look
			}

			// Even rounds go there, odd rounds come back
			let p = 1;
			if ( duration > 0 ) {
				const rounds = Math.floor( own / duration );
				p = own / duration - rounds;
				if ( rounds % 2 ) {
					p = 1 - p;
				}
			}
			const e = easing.sineInOut( p );
			const { el } = letter;

			writeOpacity( el, mix( letter.opacity, 1, e ) );
			if ( null !== toStretch ) {
				el.style.fontStretch = `${ round( mix( letter.stretch, toStretch, e ) ) }%`;
			} else if ( fontStretch ) {
				el.style.fontStretch = e > 0 ? fontStretch : '';
			}
			writeTransform( el, { x: mix( 0, letter.x, e ), moving: e > 0 && e < 1 } );
		} );
	};

	// Fade in the whole block (from its CSS opacity)
	const savedOpacity = rootEl.style.opacity;
	const savedVisibility = rootEl.style.visibility;
	const fadeFrom = computedNumber( rootEl, 'opacity', 1 );
	let faded = false;

	let time = 0;
	drawLetters( START_AT );

	const stop = onFrame( ( elapsed ) => {
		time = elapsed;
		drawLetters( START_AT + time );
		if ( ! faded ) {
			const p = progress( time, 0, FADE_IN );
			writeOpacity( rootEl, mix( fadeFrom, 1, p ), p > 0 );
			faded = p >= 1;
		}
	} );

	return () => {
		stop();
		rootEl.style.opacity = savedOpacity;
		rootEl.style.visibility = savedVisibility;
		textElements.forEach( ( textElement, i ) => textElement.replaceChildren( ...originalNodes[ i ] ) );
	};
}
