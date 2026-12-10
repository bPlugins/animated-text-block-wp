/**
 * animationKit.js — small helpers for the Wave Reveal (type2), Zoom (type3) and Swaying (type4) themes.
 * Written for this plugin (GPL-2.0-or-later); no third-party code.
 *
 * The themes in themeAnimations.js work out how every element looks from the time since they started.
 * This file gives them:
 *  - onFrame(): one shared requestAnimationFrame loop that passes each job the seconds since it started,
 *  - easing curves (the standard polynomial, sine and "back" formulas),
 *  - colour parsing / mixing and a transform-string writer.
 */

/* ---------- Frame loop ---------- */

// A gap longer than this (hidden tab, debugger pause) counts as one normal frame, so the animation
// continues where it was instead of jumping ahead.
const LONG_GAP_MS = 250;
const NORMAL_FRAME_MS = 1000 / 60;

const nowMs = () => ( typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now() );

const jobs = new Map(); // job → its elapsed time in ms
let running = false;
let lastFrame = 0;

function frame() {
	const time = nowMs();
	let gap = time - lastFrame;
	lastFrame = time;
	if ( gap < 0 || gap > LONG_GAP_MS ) {
		gap = NORMAL_FRAME_MS;
	}

	jobs.forEach( ( elapsed, job ) => {
		const next = elapsed + gap;
		jobs.set( job, next );
		// Passed in whole microseconds, so the sum of many frames lands on round times (270 × 16.67 ms = 4.5 s)
		job( Math.round( next * 1000 ) / 1e6 );
	} );

	running = jobs.size > 0;
	if ( running ) {
		requestAnimationFrame( frame );
	}
}

/** Calls job(seconds since onFrame was called) on every animation frame. Returns a function that stops it. */
export function onFrame( job ) {
	jobs.set( job, 0 );
	if ( ! running ) {
		running = true;
		lastFrame = nowMs();
		requestAnimationFrame( frame );
	}
	return () => {
		jobs.delete( job );
	};
}

/* ---------- Easing (p goes from 0 to 1) ---------- */

export const easing = {
	linear: ( p ) => p,
	quadOut: ( p ) => 1 - ( 1 - p ) * ( 1 - p ),
	quadInOut: ( p ) => ( p < 0.5 ? 2 * p * p : 1 - 2 * ( 1 - p ) * ( 1 - p ) ),
	cubicOut: ( p ) => 1 - Math.pow( 1 - p, 3 ),
	quartOut: ( p ) => 1 - Math.pow( 1 - p, 4 ),
	sineInOut: ( p ) => ( 1 - Math.cos( Math.PI * p ) ) / 2,
	// Overshoots the end a little before settling; "overshoot" sets how far (1.70158 = about 10 %).
	backOut: ( overshoot ) => ( p ) => {
		const q = p - 1;
		return q * q * ( ( overshoot + 1 ) * q + overshoot ) + 1;
	},
};

/** Progress (0–1) of something that starts at `start` and lasts `duration` seconds, at time `time`. */
export const progress = ( time, start, duration ) => {
	const since = time - start;
	// Within 0.1 µs of either end counts as the end, so sums of float times (0.59 + 0.45 …) still finish exactly
	if ( since <= 1e-7 ) {
		return 0 >= duration && since >= -1e-7 ? 1 : 0;
	}
	if ( since >= duration - 1e-7 ) {
		return 1;
	}
	return since / duration;
};

/**
 * Which repeat `time` falls in and the time inside it, for something that repeats every `cycle` seconds.
 * A time exactly at the end of a repeat still belongs to it (its last frame is shown before the next one starts).
 */
export const cyclePosition = ( time, cycle ) => {
	if ( time <= 0 || cycle <= 0 ) {
		return { index: 0, local: Math.max( 0, time ) };
	}
	const index = Math.ceil( time / cycle ) - 1;
	// Rounded to microseconds like the frame times, so e.g. 2.4 - 1.6 is 0.8 and not 0.7999…
	return { index, local: Math.round( ( time - index * cycle ) * 1e6 ) / 1e6 };
};

export const mix = ( from, to, amount ) => from + ( to - from ) * amount;

// Values are written with 4 decimals, enough for sub-pixel accuracy without long style strings
export const round = ( value ) => Math.round( value * 10000 ) / 10000;

/* ---------- Colours ---------- */

/** [r, g, b, a] from "#rgb", "#rrggbb", "rgb(…)" or "rgba(…)"; null for anything else. */
export function parseColor( value ) {
	if ( typeof value !== 'string' ) {
		return null;
	}
	const color = value.trim();

	const hex = color.match( /^#([0-9a-f]{3}|[0-9a-f]{6})$/i );
	if ( hex ) {
		const digits = 3 === hex[ 1 ].length ? hex[ 1 ].replace( /./g, '$&$&' ) : hex[ 1 ];
		return [ 0, 2, 4 ].map( ( i ) => parseInt( digits.substr( i, 2 ), 16 ) ).concat( 1 );
	}

	const rgb = color.match( /^rgba?\(([^)]+)\)$/i );
	if ( rgb ) {
		const parts = rgb[ 1 ].split( /[\s,/]+/ ).filter( Boolean ).map( parseFloat );
		if ( parts.length >= 3 && parts.slice( 0, 3 ).every( ( n ) => ! isNaN( n ) ) ) {
			return [ parts[ 0 ], parts[ 1 ], parts[ 2 ], isNaN( parts[ 3 ] ) ? 1 : parts[ 3 ] ];
		}
	}
	return null;
}

/** CSS colour between two parsed colours. */
export function mixColor( from, to, amount ) {
	const [ r, g, b ] = [ 0, 1, 2 ].map( ( i ) => Math.round( mix( from[ i ], to[ i ], amount ) ) );
	const a = round( mix( from[ 3 ], to[ 3 ], amount ) );
	return 1 === a ? `rgb(${ r }, ${ g }, ${ b })` : `rgba(${ r }, ${ g }, ${ b }, ${ a })`;
}

/* ---------- Styles ---------- */

/**
 * Writes el.style.transform. `base` is kept in front (e.g. "translateY(-50%)").
 * While an element moves (`moving`) the offset is written as translate3d so the browser keeps it on its own layer.
 */
export function writeTransform( el, { base = '', x = 0, y = 0, rotateX = 0, scale = 1, moving = false } ) {
	const parts = base ? [ base ] : [];
	if ( moving ) {
		parts.push( `translate3d(${ round( x ) }px, ${ round( y ) }px, 0px)` );
	} else if ( x || y ) {
		parts.push( `translate(${ round( x ) }px, ${ round( y ) }px)` );
	}
	if ( rotateX ) {
		parts.push( `rotateX(${ round( rotateX ) }deg)` );
	}
	if ( 1 !== scale ) {
		parts.push( `scale(${ round( scale ) })` );
	}

	if ( parts.length ) {
		el.style.transform = parts.join( ' ' );
	} else {
		el.style.removeProperty( 'transform' );
	}
}

/**
 * Writes el.style.opacity. When `visible` is given, also sets visibility: `hidden` while the element is fully
 * faded out (so it can't be clicked or selected), `inherit` otherwise.
 */
export function writeOpacity( el, opacity, visible ) {
	el.style.opacity = String( round( opacity ) );
	if ( undefined !== visible ) {
		el.style.visibility = visible ? 'inherit' : 'hidden';
	}
}

/** Number value of a computed style (e.g. opacity "0.5" → 0.5), or `fallback`. */
export function computedNumber( el, prop, fallback ) {
	const view = el.ownerDocument.defaultView;
	const value = parseFloat( view.getComputedStyle( el )[ prop ] );
	return isNaN( value ) ? fallback : value;
}
