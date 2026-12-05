/**
 * Animation logic of the Wave Reveal (type2), Zoom (type3) and Swaying (type4) themes,
 * built on the local motion engine (no third-party animation library).
 * Each function animates the given element and returns a cleanup function.
 */
import { timeline, tween, from, set, revert } from './motion';

/** Wave Reveal: sentences separated by " | " appear one after another, char by char. */
export function waveReveal(container, { content, animationSpeed, repeatDelay, animationEffect, autoRepeat }) {
	// Split content into sentences by " | "
	const sentences = content
		.split(' | ')
		.map((s) => s.trim())
		.filter(Boolean);

	const doc = container.ownerDocument;

	// Keep the original children to put back on cleanup
	const originalNodes = Array.from(container.childNodes);

	// Char animations are created from timeline callbacks; only the latest one is kept
	let charTween = null;
	const animateChars = (chars, vars) => {
		charTween?.kill();
		charTween = from(chars, vars);
	};

	// Render a sentence as word spans that contain one span per char
	const renderSentence = (sentence) => {
		container.innerHTML = '';

		const words = sentence.split(' ').map((word) => {
			const wordSpan = doc.createElement('span');
			wordSpan.style.display = 'inline-block';
			wordSpan.style.marginRight = '8px';

			const chars = word.split('').map((char) => {
				const charSpan = doc.createElement('span');
				charSpan.textContent = char;
				charSpan.style.display = 'inline-block';
				return charSpan;
			});

			wordSpan.append(...chars);
			return wordSpan;
		});

		container.append(...words);

		return Array.from(container.querySelectorAll('span span'));
	};

	const tl = timeline({
		repeat: autoRepeat ? -1 : 0,
		repeatDelay
	});

	// Animate each sentence one by one
	sentences.forEach((sentence) => {
		tl.call(() => {
			const chars = renderSentence(sentence);

			switch (animationEffect) {
				case 'default':
					animateChars(chars, { duration: animationSpeed, opacity: 0, scale: 0, y: 80, rotationX: 180, transformOrigin: '0% 50% -50', ease: 'back', stagger: 0.03 });
					break;
				case 'fade':
					animateChars(chars, { duration: animationSpeed, opacity: 0, stagger: 0.05, ease: 'power1.inOut' });
					break;
				case 'zoom':
					animateChars(chars, { duration: animationSpeed, scale: 0, opacity: 0, stagger: 0.05, ease: 'back.out(1.7)' });
					break;
				case 'rotate':
					animateChars(chars, { duration: animationSpeed, rotationX: 180, opacity: 0, stagger: 0.05, transformOrigin: '50% 50% -50', ease: 'power2.out' });
					break;
				case 'slide':
					animateChars(chars, { duration: animationSpeed, y: 50, opacity: 0, stagger: 0.05, ease: 'power3.out' });
					break;
				default:
					animateChars(chars, { duration: animationSpeed, opacity: 0, stagger: 0.05, ease: 'power1.inOut' });
					break;
			}
		});

		// Pause before next sentence
		tl.wait(animationSpeed + 0.5);
	});

	return () => {
		charTween?.kill();
		tl.kill();
		container.replaceChildren(...originalNodes);
	};
}

/**
 * Zoom: every word zooms in and out in the same spot, sentences ("|") get a short pause.
 * The words' zoom uses power1.out easing (the previous "slow(...)" ease name was never available
 * and always fell back to power1.out).
 */
export function zoomWords(container, { content, animationSpeed, repeatDelay, repeatBehavior, randomColor, color, getTextShadow, getRandomColor }) {
	const doc = container.ownerDocument;

	// Keep the original children to put back on cleanup
	const originalNodes = Array.from(container.childNodes);

	// Clear existing content
	container.innerHTML = '';

	const sentences = content
		.split('|')
		.map((s) => s.trim())
		.filter(Boolean);

	const animations = [];
	const tl = timeline({
		repeat: repeatBehavior,
		repeatDelay
	});
	animations.push(tl);

	let time = 0;

	sentences.forEach((sentence) => {
		const words = sentence.split(' ');
		const sentencePause = 0.6;

		words.forEach((word) => {
			const isSentenceEnd = /[.!?]$/.test(word);
			const duration = Math.max(0.5, word.length * 0.08 * animationSpeed) + (isSentenceEnd ? 0.6 : 0);

			const wordElement = doc.createElement('span');

			wordElement.textContent = word;
			wordElement.style.position = 'absolute';
			wordElement.style.top = '50%';
			wordElement.style.left = '0';
			wordElement.style.transform = 'translateY(-50%)';
			wordElement.style.visibility = 'hidden';
			wordElement.style.color = color;
			wordElement.style.textShadow = getTextShadow();

			container.appendChild(wordElement);

			animations.push(set(wordElement, { autoAlpha: 0, scale: 0 }));

			tl
				.to(wordElement, { duration, scale: 1.2, autoAlpha: 1, ease: 'power1.out', color: randomColor ? getRandomColor() : color }, time)
				.to(wordElement, { duration, autoAlpha: 0, scale: 0, ease: 'power1.out' }, time + duration - 0.05);

			time += duration - 0.05;
		});

		// Short pause after each sentence
		time += sentencePause;
	});

	return () => {
		animations.forEach((a) => a.kill());
		container.replaceChildren(...originalNodes);
	};
}

/** Swaying: the letters sway left/right while their font-stretch and opacity breathe in a wave. */
export function swaying(rootEl, { fontStretch, animationDuration, waveEffect }) {
	// Keep the original children of each text element to put back on cleanup
	const textElements = Array.from(rootEl.querySelectorAll('.txt'));
	const originalNodes = textElements.map((textElement) => Array.from(textElement.childNodes));

	// Manually split text into characters
	textElements.forEach((textElement) => {
		const text = textElement.innerText;
		textElement.innerHTML = text
			.split('')
			.map((char) => `<span class="char">${char}</span>`)
			.join('');
	});

	// Wave: every char loops (yoyo) its font-stretch, opacity and x offset, 0.2s after the previous one
	const gtl = timeline({ yoyo: true, repeat: -1, delay: 0 });

	// Fade in the entire container
	const fadeIn = tween(rootEl, { autoAlpha: 1, duration: 4, ease: 'none' });

	const tl = timeline().to(rootEl.querySelectorAll('.char'), {
		fontStretch,
		ease: 'sine.inOut',
		duration: animationDuration,
		stagger: { each: 0.2, yoyo: true, repeat: -1 },
		opacity: 1,
		x: (i) => Math.sin(i * 0.5) * waveEffect,
	});
	gtl.add(tl).seek(6);

	return () => {
		revert(fadeIn, gtl);
		textElements.forEach((textElement, i) => textElement.replaceChildren(...originalNodes[i]));
	};
}
