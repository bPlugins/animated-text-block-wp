/**
 * Animation of the Default style, written for Animated Text Block.
 * It replaced Textillate.js + Lettering.js (both unmaintained) on 2026-12-10 and keeps what the Default style always did:
 * - the text is cut into word spans (`word1`, `word2`, … each followed by a space) and, in letter mode, letter spans (`char1`, …);
 * - every piece gets the Animate.css classes `animated <effect>`, the next step waits for its `animationend`;
 * - pieces start 75 ms apart (all at 50 ms with the "sync" sequence; "shuffle" and "reverse" change the order);
 * - the text stays on screen for `hold` ms, plays the out effect and comes back while `loop` is on.
 * No jQuery. The pieces are built with createElement/textContent, so the text is never read as HTML.
 */

const STEP_DELAY = 75; // between two pieces
const SYNC_DELAY = 50; // every piece, "sync" sequence

// An effect that brings the text in leaves its pieces visible, one that takes it away leaves them hidden
const bringsIn = (effect) => /In/.test(effect);
const takesOut = (effect) => /Out/.test(effect) || 'hinge' === effect;

const visibilityFor = (effect, fallback) => (bringsIn(effect) ? 'hidden' : fallback(effect) ? 'visible' : '');

const span = (doc, className, text) => {
	const el = doc.createElement('span');
	if (className) el.className = className;
	el.textContent = text;
	return el;
};

// Word spans with a space after each one; in letter mode every word holds one span per character
const buildPieces = (holder, text, type) => {
	const doc = holder.ownerDocument;
	const nodes = [];

	text.split(' ').forEach((word, w) => {
		const wordEl = span(doc, `word${w + 1}`, 'char' === type ? '' : word);
		if ('char' === type) {
			wordEl.style.display = 'inline-block';
			wordEl.style.transform = 'translate3d(0px, 0px, 0px)';
			word.split('').forEach((letter, l) => wordEl.append(span(doc, `char${l + 1}`, letter)));
		}
		nodes.push(wordEl, ' ');
	});
	holder.replaceChildren(...nodes);
};

const piecesOf = (holder, type) => ('char' === type || 'word' === type ? Array.from(holder.querySelectorAll(`[class^="${type}"]`)) : []);

const inOrder = (pieces, order) => {
	const list = [...pieces];
	if ('shuffle' === order) {
		for (let i = list.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[list[i], list[j]] = [list[j], list[i]];
		}
	}
	if ('reverse' === order) list.reverse();
	return list;
};

/**
 * Starts the animation inside `contentEl` (its text is the text to animate) and returns the stop function.
 * options: { loop, type: 'char'|'word', hold, in: { effect, order }, out: { effect, order } }
 * order: 'default' | 'sync' | 'shuffle' | 'reverse'
 */
export const playDefaultAnimation = (contentEl, options) => {
	const { loop, type, hold, in: enter, out: leave } = options;
	const doc = contentEl.ownerDocument;
	const timers = new Set();
	const waits = new Set();
	let stopped = false;

	const later = (fn, ms) => {
		const id = setTimeout(() => {
			timers.delete(id);
			if (!stopped) fn();
		}, ms);
		timers.add(id);
	};

	const whenAnimationEnds = (el, fn) => {
		const onEnd = (event) => {
			if (event.target !== el) return;
			el.removeEventListener('animationend', onEnd);
			waits.delete(onEnd);
			if (!stopped) fn();
		};
		onEnd.el = el;
		waits.add(onEnd);
		el.addEventListener('animationend', onEnd);
	};

	// Plays one effect on every piece, then calls done
	const play = (pieces, { effect, order }, done) => {
		let left = pieces.length;
		if (!left) {
			done();
			return;
		}
		const classes = ['animated', ...String(effect || '').split(/\s+/).filter(Boolean)];
		const finish = (piece) => {
			if (bringsIn(effect)) piece.style.visibility = 'visible';
			else if (takesOut(effect)) piece.style.visibility = 'hidden';
			left -= 1;
			if (!left) done();
		};

		inOrder(pieces, order).forEach((piece, i) => {
			if (!piece.textContent) {
				finish(piece);
				return;
			}
			later(() => {
				piece.classList.add(...classes);
				piece.style.visibility = 'visible';
				whenAnimationEnds(piece, () => {
					piece.classList.remove(...classes);
					finish(piece);
				});
			}, 'sync' === order ? SYNC_DELAY : i * STEP_DELAY);
		});
	};

	const holder = span(doc, '', contentEl.textContent);
	const text = holder.textContent;
	const startVisibility = visibilityFor(enter.effect, () => takesOut(leave.effect));
	if (startVisibility) holder.style.visibility = startVisibility;
	contentEl.replaceChildren(holder);

	const showText = () => {
		buildPieces(holder, text, type);
		const pieces = piecesOf(holder, type);
		const visibility = visibilityFor(enter.effect, takesOut);
		pieces.forEach((piece) => {
			piece.style.display = 'inline-block';
			if (visibility) piece.style.visibility = visibility;
		});
		play(pieces, enter, () => {
			if (loop) later(hideText, hold);
		});
	};

	const hideText = () => play(piecesOf(holder, type), leave, showText);

	// First letters start two timer turns after mount, as before
	later(() => later(showText, 0), 0);

	return () => {
		stopped = true;
		timers.forEach((id) => clearTimeout(id));
		timers.clear();
		waits.forEach((onEnd) => onEnd.el.removeEventListener('animationend', onEnd));
		waits.clear();
	};
};
