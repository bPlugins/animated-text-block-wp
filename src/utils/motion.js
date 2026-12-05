/**
 * motion.js — small dependency-free animation engine used by the Wave Reveal (type2),
 * Zoom (type3) and Swaying (type4) themes. Original code, GPL-2.0-or-later.
 *
 * Timing model
 *  - One shared requestAnimationFrame clock based on Date.now(): max 240 updates per second,
 *    frames longer than 500 ms count as 33 ms (so hidden tabs / jank don't skip the animation),
 *    the clock sleeps after a quiet period and wakes when a new animation is created.
 *  - Animations live on a root group; children start at the root time of the last update.
 *  - Groups (timelines) support repeat (-1 = forever), repeatDelay and yoyo; tweens support
 *    repeat/yoyo, staggering and "from" animations. Times are rounded to 7 decimals.
 *
 * Styles are written as inline styles, numbers rounded to 4 decimals; transforms are rebuilt as
 * one transform string (translate / translate3d, rotateX, scale ...) from a per-element cache.
 */

const TINY = 1e-8;
const FOREVER = 1e10;
const rp = (v) => Math.round(v * 10000000) / 10000000 || 0; // timing precision
const r5 = (v) => Math.round(v * 100000) / 100000 || 0; // transform precision
const r4 = (v) => Math.round(v * 10000) / 10000; // style precision
const hasWindow = () => typeof window !== 'undefined';
const isString = (v) => typeof v === 'string';
const kebab = (p) => p.replace(/([A-Z])/g, '-$1').toLowerCase();
const NUM = /[-+]?(?:\d*\.)?\d+(?:e[-+]?\d+)?/gi; // plain numbers (computed matrices)
const NUM_UNIT = /[-+=.]*\d+[.e-]*\d*[a-z%]*/g; // numbers with units inside a CSS string
const UNIT = /^[+\-=e\s\d]*\d+[.\d]*([a-z]*|%)\s*$/i;
const COMPLEX = /[\s,(]\S/;
const unitOf = (v) => {
	if (!isString(v)) return '';
	const m = UNIT.exec(v);
	return m ? m[1] : '';
};

/* -------------------------------------------------------------------------------------------
 * Easing
 * ----------------------------------------------------------------------------------------- */
const powIn = (n) => (p) => Math.pow(p, n);
const powOut = (n) => (p) => 1 - Math.pow(1 - p, n);
const powInOut = (n) => (p) => (p < 0.5 ? Math.pow(p * 2, n) / 2 : 1 - Math.pow((1 - p) * 2, n) / 2);
const HALF_PI = (Math.PI * 2) / 4;
const sineIn = (p) => (p === 1 ? 1 : -Math.cos(p * HALF_PI) + 1);
const backOut = (s = 1.70158) => (p) => {
	if (!p) return 0;
	const q = p - 1;
	return q * q * ((s + 1) * q + s) + 1;
};
const backIn = (s) => { const o = backOut(s); return (p) => 1 - o(1 - p); };
const backInOut = (s) => { const o = backOut(s); return (p) => (p < 0.5 ? (1 - o(1 - p * 2)) / 2 : 0.5 + o((p - 0.5) * 2) / 2); };
const linear = (p) => p;
const EASES = {
	none: linear, linear,
	'power1.in': powIn(2), 'power1.out': powOut(2), 'power1.inOut': powInOut(2), power1: powOut(2),
	'power2.in': powIn(3), 'power2.out': powOut(3), 'power2.inOut': powInOut(3), power2: powOut(3),
	'power3.in': powIn(4), 'power3.out': powOut(4), 'power3.inOut': powInOut(4), power3: powOut(4),
	'sine.in': sineIn, 'sine.out': (p) => 1 - sineIn(1 - p), 'sine.inOut': (p) => (p < 0.5 ? sineIn(p * 2) / 2 : 1 - sineIn((1 - p) * 2) / 2),
	back: backOut(), 'back.out': backOut(), 'back.in': backIn(), 'back.inOut': backInOut(),
};
const DEFAULT_EASE = EASES['power1.out'];
/** Accepts a function, a name ("power2.out") or a configured back ease ("back.out(1.7)"). Unknown names use power1.out. */
export const parseEase = (ease) => {
	if (!ease) return DEFAULT_EASE;
	if (typeof ease === 'function') return ease;
	if (EASES[ease]) return EASES[ease];
	const m = /^(back(?:\.in|\.out|\.inOut)?)\(\s*([-\d.e]+)\s*\)$/.exec(String(ease).trim());
	if (m) {
		const s = +m[2];
		return m[1] === 'back.in' ? backIn(s) : m[1] === 'back.inOut' ? backInOut(s) : backOut(s);
	}
	return DEFAULT_EASE;
};

/* -------------------------------------------------------------------------------------------
 * Clock
 * ----------------------------------------------------------------------------------------- */
const getTime = Date.now;
const LAG_THRESHOLD = 500;
const LAG_ADJUST = 33;
const GAP = 1000 / 240;
let clockStart = getTime();
let lastUpdate = clockStart;
let nextUpdate = GAP;
let frameId = 0;
let awake = false;
let request = () => 0;
let nextIdleCheck = 30;
const clock = { time: 0, frame: 0 };

function update() {
	const elapsed = getTime() - lastUpdate;
	if (elapsed > LAG_THRESHOLD || elapsed < 0) clockStart += elapsed - LAG_ADJUST;
	lastUpdate += elapsed;
	const ms = lastUpdate - clockStart;
	const overlap = ms - nextUpdate;
	let dispatch = false;
	if (overlap > 0) {
		clock.frame++;
		clock.time = ms / 1000;
		nextUpdate += overlap + (overlap >= GAP ? 4 : GAP - overlap);
		dispatch = true;
	}
	frameId = request(update);
	if (dispatch) onFrame(clock.time);
}
function sleep() {
	cancelAnimationFrame(frameId);
	awake = false;
	request = () => undefined;
}
function wake() {
	if (frameId) sleep();
	request = (cb) => requestAnimationFrame(cb);
	awake = true;
	update();
}
const ensureAwake = () => { awake || (hasWindow() && wake()); };

/* -------------------------------------------------------------------------------------------
 * Animation base
 * ----------------------------------------------------------------------------------------- */
class Anim {
	constructor(vars = {}) {
		this.vars = vars;
		this.delay = +vars.delay || 0;
		this.repeat = vars.repeat === Infinity ? -2 : vars.repeat || 0;
		this.rDelay = this.repeat ? vars.repeatDelay || 0 : 0;
		this.yoyo = this.repeat ? !!vars.yoyo : false;
		this.ts = 1;
		this.start = 0;
		this.end = 0;
		this.time = 0;
		this.tTime = 0;
		this.zTime = -TINY;
		this.ratio = 0;
		this.initted = false;
		this.act = 0;
		this.parent = null;
		this.setDuration(+vars.duration);
		ensureAwake();
	}
	setDuration(d) {
		const r = this.repeat;
		this.dur = rp(d) || 0;
		this.tDur = !r ? this.dur : r < 0 ? FOREVER : rp(this.dur * (r + 1) + this.rDelay * r);
		if (this.parent) this.end = rp(this.start + this.tDur);
		return this;
	}
	rawTime() {
		return this.parent ? (this.parent.rawTime() - this.start) * this.ts : this.tTime;
	}
	kill() {
		this.parent && this.parent.remove(this);
		this.act = 0;
		this.killed = true;
		return this;
	}
}
// iteration index for a total time (the exact end of a cycle still belongs to that cycle)
const cycleOf = (tTime, cycle) => {
	const t = rp(tTime / cycle);
	const whole = Math.floor(t);
	return t && whole === t ? whole - 1 : whole;
};

/* -------------------------------------------------------------------------------------------
 * Group (timeline)
 * ----------------------------------------------------------------------------------------- */
class Group extends Anim {
	constructor(vars = {}, isRoot = false) {
		super(vars);
		this.children = [];
		this.isRoot = isRoot;
		this.sorted = !isRoot;
		this.autoRemove = isRoot;
		this.lock = 0;
		this.offset = 0;
		if (!isRoot && root && vars.parent !== false) root.insert(this, root.time);
	}
	insert(child, position) {
		child.parent && child.parent.remove(child);
		child.start = rp(position + child.delay);
		child.end = rp(child.start + child.tDur);
		const list = this.children;
		let i = list.length;
		if (this.sorted) while (i > 0 && list[i - 1].start > child.start) i--;
		list.splice(i, 0, child);
		child.parent = this;
		if (!this.isRoot) this.updateDuration();
		return child;
	}
	remove(child) {
		const i = this.children.indexOf(child);
		i > -1 && this.children.splice(i, 1);
		child.parent = null;
		child.act = 0;
	}
	updateDuration() {
		let max = 0;
		for (const c of this.children) c.end > max && (max = c.end);
		this.setDuration(max);
	}
	// "at the end" position, like appending to a sequence
	get endPosition() { return this.dur; }
	/** Append a callback (fires each time the playhead passes it, in both directions). */
	call(fn) { return this.add(new Call(fn)); }
	/** Append an empty gap of the given length. */
	wait(duration) { return this.add(new Gap(duration)); }
	/** Add a tween of one element at an absolute position (default: the end). */
	to(target, vars, position) {
		const t = tween(target, { ...vars, _noRoot: true });
		return this.add(t, position);
	}
	add(child, position) {
		this.insert(child, position === undefined ? this.endPosition : position);
		return this;
	}
	/** Jump to a time and render immediately (no callbacks). */
	seek(totalTime) {
		ensureAwake();
		const parent = this.parent;
		if (parent && parent.isRoot) {
			this.start = rp(parent.time - totalTime / this.ts);
			this.end = rp(this.start + this.tDur);
		}
		if (this.tTime !== totalTime || !totalTime && !this.initted) this.render(totalTime, true);
		return this;
	}
	// Root only: a child that was sought before the root's zero (negative start) moves the whole
	// root clock forward so every start time is >= 0 again.
	shiftNegativeStarts() {
		let shifted = false;
		const list = this.children;
		for (let i = list.length - 1; i >= 0; i--) {
			const start = list[i].start;
			if (start < 0 && list[i].ts) {
				this.offset += start / this.ts;
				this.time -= start;
				this.tTime -= start;
				for (const c of list) {
					c.start += -start;
					c.end += -start;
				}
				shifted = true;
			}
		}
		return shifted;
	}
	render(totalTime, suppress, force) {
		let prevTime = this.time;
		const shifted = this.isRoot && this.shiftNegativeStarts();
		let tDur = this.tDur;
		let dur = this.dur;
		let tTime = totalTime <= 0 ? 0 : rp(totalTime);
		const crossingStart = (this.zTime < 0) !== (totalTime < 0) && (this.initted || !dur);
		if (!this.isRoot && tTime > tDur && totalTime >= 0) tTime = tDur;
		if (!(tTime !== this.tTime || force || crossingStart)) return this;
		if (shifted) {
			tTime += this.time - prevTime;
			totalTime += this.time - prevTime;
		}
		let time = tTime;
		let iteration;
		const prevStart = this.start;
		if (crossingStart) {
			dur || (prevTime = this.zTime);
			(totalTime || !suppress) && (this.zTime = totalTime);
		}
		if (this.repeat) {
			const yoyo = this.yoyo;
			const cycle = dur + this.rDelay;
			let isYoyo = 0;
			time = rp(tTime % cycle);
			if (tTime === tDur) {
				iteration = this.repeat;
				time = dur;
			} else {
				const full = rp(tTime / cycle);
				iteration = ~~full;
				if (iteration && iteration === full) {
					time = dur;
					iteration--;
				}
				time > dur && (time = dur);
			}
			let prevIteration = cycleOf(this.tTime, cycle);
			!prevTime && this.tTime && prevIteration !== iteration && this.tTime - prevIteration * cycle - this.dur <= 0 && (prevIteration = iteration);
			if (yoyo && iteration & 1) {
				time = dur - time;
				isYoyo = 1;
			}
			if (iteration !== prevIteration && !this.lock) {
				let rewinding = yoyo && prevIteration & 1;
				const doesWrap = rewinding === (yoyo && iteration & 1);
				iteration < prevIteration && (rewinding = !rewinding);
				prevTime = rewinding ? 0 : tTime % dur ? dur : tTime;
				this.lock = 1;
				this.render(prevTime || (isYoyo ? 0 : rp(iteration * cycle)), suppress, !dur).lock = 0;
				this.tTime = tTime;
				if (prevTime && prevTime !== this.time) return this;
				dur = this.dur;
				tDur = this.tDur;
				if (doesWrap) {
					this.lock = 2;
					prevTime = rewinding ? dur : -0.0001;
					this.render(prevTime, true);
				}
				this.lock = 0;
			}
		}
		this.tTime = tTime;
		this.time = time;
		this.act = 0;
		if (!this.initted) {
			this.initted = true;
			this.zTime = totalTime;
			prevTime = 0;
		}
		// Children are walked like a linked list: the next child is taken before the current one renders.
		// Children added meanwhile are reached when they come after it; if the next child was removed
		// meanwhile, the walk ends there (re-rendering at the same time only continues if forced).
		const list = this.children;
		if (time >= prevTime && totalTime >= 0) {
			let child = list[0];
			while (child) {
				const next = child.parent === this ? list[list.indexOf(child) + 1] : undefined;
				if (child.act || time >= child.start) {
					if (child.parent !== this) return this.render(totalTime, suppress, force);
					child.render((time - child.start) * child.ts, suppress, force);
				}
				child = next;
			}
		} else {
			const adjusted = totalTime < 0 ? totalTime : time;
			let child = list[list.length - 1];
			while (child) {
				const prev = child.parent === this ? list[list.indexOf(child) - 1] : undefined;
				if (child.act || adjusted <= child.end) {
					if (child.parent !== this) return this.render(totalTime, suppress, force);
					child.render((adjusted - child.start) * child.ts, suppress, force || (reverting && (child.initted || child.startAt)));
				}
				child = prev;
			}
		}
		if ((tTime === tDur && this.tTime >= this.tDur) || (!tTime && prevTime)) {
			if (prevStart === this.start && !this.lock) {
				(totalTime || !dur) && tTime === tDur && this.ts > 0 && this.parent && this.parent.autoRemove && this.parent.remove(this);
			}
		}
		return this;
	}
	revert() {
		if (this.initted) {
			const prev = reverting;
			reverting = true;
			this.render(-0.01, true);
			reverting = prev;
		}
		return this;
	}
}

/* -------------------------------------------------------------------------------------------
 * Zero-length children: callbacks and gaps
 * ----------------------------------------------------------------------------------------- */
class Call extends Anim {
	constructor(fn) {
		super({ duration: 0 });
		this.fn = fn;
	}
	render(totalTime, suppress, force) {
		const prevRatio = this.ratio;
		const ratio = totalTime < 0 || (!totalTime && !this.start && parentBeforeStart(this)) ? 0 : 1;
		if (ratio !== prevRatio || force || this.zTime === TINY || (!totalTime && this.zTime)) {
			this.initted = true;
			const prevZ = this.zTime;
			this.zTime = totalTime || (suppress ? TINY : 0);
			suppress || (suppress = totalTime && !prevZ);
			this.ratio = ratio;
			this.time = 0;
			this.tTime = 0;
			if ((totalTime >= this.tDur || totalTime < 0) && this.ratio === ratio) {
				ratio && this.parent && this.parent.autoRemove && this.parent.remove(this);
				suppress || reverting || this.fn();
			}
		} else if (!this.zTime) {
			this.zTime = totalTime;
		}
		return this;
	}
}
const parentBeforeStart = (anim) => {
	const p = anim.parent;
	return !!p && !!p.ts && p.initted && !p.lock && (p.rawTime() < 0 || parentBeforeStart(p));
};
class Gap extends Anim {
	constructor(duration) { super({ duration }); }
	render(totalTime) {
		const tDur = this.tDur;
		const tTime = totalTime > tDur - TINY && totalTime >= 0 ? tDur : totalTime < TINY ? 0 : totalTime;
		if (tTime !== this.tTime || !totalTime) {
			this.initted = true;
			this.tTime = this.time = tTime;
			if (!this.act && this.ts) this.act = 1;
		}
		return this;
	}
}

/* -------------------------------------------------------------------------------------------
 * CSS reading / transform cache
 * ----------------------------------------------------------------------------------------- */
let reverting = false;
let supports3D;
const caches = new WeakMap();
const TRANSFORM_PROPS = { x: 1, y: 1, z: 1, scale: 1, scaleX: 1, scaleY: 1, xPercent: 1, yPercent: 1, rotation: 1, rotationX: 1, rotationY: 1, skewX: 1, skewY: 1, transformOrigin: 1, transformPerspective: 1 };
const ROTATIONAL = { rotation: 1, rotationX: 1, rotationY: 1, skewX: 1, skewY: 1 };
const UNITS = { x: 'px', y: 'px', z: 'px', top: 'px', right: 'px', bottom: 'px', left: 'px', width: 'px', height: 'px', fontSize: 'px', padding: 'px', margin: 'px', perspective: 'px', rotation: 'deg', rotationX: 'deg', rotationY: 'deg', skewX: 'deg', skewY: 'deg' };
const KEYWORD_PERCENT = { top: '0%', bottom: '100%', left: '0%', right: '100%', center: '50%' };

const computedValue = (el, prop) => {
	const cs = getComputedStyle(el);
	return cs[prop] || cs.getPropertyValue(kebab(prop)) || cs.getPropertyValue(prop) || '';
};
const cacheOf = (el) => {
	let c = caches.get(el);
	if (!c) {
		c = { target: el };
		caches.set(el, c);
	}
	return c;
};
const firstTwo = (v) => { const s = v.split(' '); return s[0] + ' ' + s[1]; };
const keywordsToPercent = (value) => {
	const split = value.split(' ');
	let x = split[0];
	let y = split[1] || '50%';
	if (x === 'top' || x === 'bottom' || y === 'left' || y === 'right') { const t = x; x = y; y = t; }
	split[0] = KEYWORD_PERCENT[x] || x;
	split[1] = KEYWORD_PERCENT[y] || y;
	return split.join(' ');
};
const isNullMatrix = (v) => v === 'matrix(1, 0, 0, 1, 0, 0)' || v === 'none' || !v;
const IDENTITY = [1, 0, 0, 1, 0, 0];
const matrixOf = (el) => {
	const read = () => {
		const s = computedValue(el, 'transform');
		return isNullMatrix(s) ? IDENTITY : s.substr(7).match(NUM).map(r5);
	};
	let m = read();
	const docEl = el.ownerDocument.documentElement;
	if (m === IDENTITY && !el.offsetParent && el !== docEl) {
		// not rendered (display:none somewhere above): measure it while attached and displayed
		const style = el.style;
		const prevDisplay = style.display;
		style.display = 'block';
		const parent = el.parentNode;
		let moved = false;
		let next;
		if (!parent || (!el.offsetParent && !el.getBoundingClientRect().width)) {
			moved = true;
			next = el.nextElementSibling;
			docEl.appendChild(el);
		}
		m = read();
		prevDisplay ? (style.display = prevDisplay) : style.removeProperty('display');
		if (moved) next ? parent.insertBefore(el, next) : parent ? parent.appendChild(el) : docEl.removeChild(el);
	}
	return m;
};
const RAD2DEG = 180 / Math.PI;
const DEG2RAD = Math.PI / 180;
/** Reads the element's current transform into the cache (decomposed like a CSS matrix). */
function parseTransform(el, uncache) {
	const cache = cacheOf(el);
	if ('x' in cache && !uncache && !cache.uncache) return cache;
	if (supports3D === undefined) supports3D = 'perspective' in el.ownerDocument.createElement('div').style;
	const style = el.style;
	const invertedScaleX = cache.scaleX < 0;
	const cs = getComputedStyle(el);
	const origin = computedValue(el, 'transformOrigin') || '0';
	let x = 0, y = 0, z = 0, rotation = 0, rotationX = 0, rotationY = 0, skewX = 0, skewY = 0, perspective = 0, scaleX = 1, scaleY = 1;
	if (cs.translate) {
		if (cs.translate !== 'none' || cs.scale !== 'none' || cs.rotate !== 'none') {
			style.transform = (cs.translate !== 'none' ? 'translate3d(' + (cs.translate + ' 0 0').split(' ').slice(0, 3).join(', ') + ') ' : '') + (cs.rotate !== 'none' ? 'rotate(' + cs.rotate + ') ' : '') + (cs.scale !== 'none' ? 'scale(' + cs.scale.split(' ').join(',') + ') ' : '') + (cs.transform !== 'none' ? cs.transform : '');
		}
		style.scale = style.rotate = style.translate = 'none';
	}
	const m = matrixOf(el);
	if (m !== IDENTITY) {
		let a = m[0], b = m[1], c = m[2], d = m[3];
		let a12 = m[4], a22 = m[5];
		x = a12; y = a22;
		if (m.length === 6) {
			scaleX = Math.sqrt(a * a + b * b);
			scaleY = Math.sqrt(d * d + c * c);
			rotation = a || b ? Math.atan2(b, a) * RAD2DEG : 0;
			skewX = c || d ? Math.atan2(c, d) * RAD2DEG + rotation : 0;
			skewX && (scaleY *= Math.abs(Math.cos(skewX * DEG2RAD)));
		} else {
			let a32 = m[6], a42 = m[7], a13 = m[8], a23 = m[9], a33 = m[10], a43 = m[11];
			x = m[12]; y = m[13]; z = m[14];
			let angle = Math.atan2(a32, a33), cos, sin, t1, t2, t3;
			rotationX = angle * RAD2DEG;
			if (angle) {
				cos = Math.cos(-angle); sin = Math.sin(-angle);
				t1 = a12 * cos + a13 * sin; t2 = a22 * cos + a23 * sin; t3 = a32 * cos + a33 * sin;
				a13 = a12 * -sin + a13 * cos; a23 = a22 * -sin + a23 * cos; a33 = a32 * -sin + a33 * cos; a43 = a42 * -sin + a43 * cos;
				a12 = t1; a22 = t2; a32 = t3;
			}
			angle = Math.atan2(-c, a33);
			rotationY = angle * RAD2DEG;
			if (angle) {
				cos = Math.cos(-angle); sin = Math.sin(-angle);
				t1 = a * cos - a13 * sin; t2 = b * cos - a23 * sin; t3 = c * cos - a33 * sin;
				a43 = d * sin + a43 * cos;
				a = t1; b = t2; c = t3;
			}
			angle = Math.atan2(b, a);
			rotation = angle * RAD2DEG;
			if (angle) {
				cos = Math.cos(angle); sin = Math.sin(angle);
				t1 = a * cos + b * sin; t2 = a12 * cos + a22 * sin;
				b = b * cos - a * sin; a22 = a22 * cos - a12 * sin;
				a = t1; a12 = t2;
			}
			if (rotationX && Math.abs(rotationX) + Math.abs(rotation) > 359.9) {
				rotationX = rotation = 0;
				rotationY = 180 - rotationY;
			}
			scaleX = r5(Math.sqrt(a * a + b * b + c * c));
			scaleY = r5(Math.sqrt(a22 * a22 + a32 * a32));
			angle = Math.atan2(a12, a22);
			skewX = Math.abs(angle) > 0.0002 ? angle * RAD2DEG : 0;
			perspective = a43 ? 1 / (a43 < 0 ? -a43 : a43) : 0;
		}
	}
	if (Math.abs(skewX) > 90 && Math.abs(skewX) < 270) {
		if (invertedScaleX) {
			scaleX *= -1;
			skewX += rotation <= 0 ? 180 : -180;
			rotation += rotation <= 0 ? 180 : -180;
		} else {
			scaleY *= -1;
			skewX += skewX <= 0 ? 180 : -180;
		}
	}
	uncache = uncache || cache.uncache;
	cache.xPercent = x && ((!uncache && cache.xPercent) || (Math.round(el.offsetWidth / 2) === Math.round(-x) ? -50 : 0));
	cache.x = x - (cache.xPercent ? (el.offsetWidth * cache.xPercent) / 100 : 0) + 'px';
	cache.yPercent = y && ((!uncache && cache.yPercent) || (Math.round(el.offsetHeight / 2) === Math.round(-y) ? -50 : 0));
	cache.y = y - (cache.yPercent ? (el.offsetHeight * cache.yPercent) / 100 : 0) + 'px';
	cache.z = z + 'px';
	cache.scaleX = r5(scaleX);
	cache.scaleY = r5(scaleY);
	cache.rotation = r5(rotation) + 'deg';
	cache.rotationX = r5(rotationX) + 'deg';
	cache.rotationY = r5(rotationY) + 'deg';
	cache.skewX = skewX + 'deg';
	cache.skewY = skewY + 'deg';
	cache.transformPerspective = perspective + 'px';
	if ((cache.zOrigin = parseFloat(origin.split(' ')[2]) || (!uncache && cache.zOrigin) || 0)) style.transformOrigin = firstTwo(origin);
	cache.force3D = 'auto';
	cache.uncache = 0;
	return cache;
}
const addPx = (start, value) => {
	const unit = unitOf(start);
	const v = parseFloat(value + 'px') || 0;
	return r5(parseFloat(start) + v) + unit;
};
/** Writes the cached transform values as one transform string. */
function renderTransform(ratio, cache) {
	let { x, y, z, rotationX, rotationY, force3D } = cache;
	const { xPercent, yPercent, rotation, skewX, skewY, scaleX, scaleY, transformPerspective, target, zOrigin } = cache;
	if (!supports3D) {
		z = cache.z = '0px';
		rotationY = cache.rotationY = rotationX = cache.rotationX = '0deg';
		force3D = cache.force3D = 0;
	}
	const use3D = (force3D === 'auto' && ratio && ratio !== 1) || force3D === true;
	let out = '';
	if (zOrigin && (rotationX !== '0deg' || rotationY !== '0deg')) {
		const ay = parseFloat(rotationY) * DEG2RAD;
		const a13 = Math.sin(ay);
		const a33 = Math.cos(ay);
		const ax = parseFloat(rotationX) * DEG2RAD;
		const cos = Math.cos(ax);
		x = addPx(x, a13 * cos * -zOrigin);
		y = addPx(y, -Math.sin(ax) * -zOrigin);
		z = addPx(z, a33 * cos * -zOrigin + zOrigin);
	}
	if (transformPerspective !== '0px') out += 'perspective(' + transformPerspective + ') ';
	if (xPercent || yPercent) out += 'translate(' + xPercent + '%, ' + yPercent + '%) ';
	if (use3D || x !== '0px' || y !== '0px' || z !== '0px') out += z !== '0px' || use3D ? 'translate3d(' + x + ', ' + y + ', ' + z + ') ' : 'translate(' + x + ', ' + y + ') ';
	if (rotation !== '0deg') out += 'rotate(' + rotation + ') ';
	if (rotationY !== '0deg') out += 'rotateY(' + rotationY + ') ';
	if (rotationX !== '0deg') out += 'rotateX(' + rotationX + ') ';
	if (skewX !== '0deg' || skewY !== '0deg') out += 'skew(' + skewX + ', ' + skewY + ') ';
	if (scaleX !== 1 || scaleY !== 1) out += 'scale(' + scaleX + ', ' + scaleY + ') ';
	target.style.transform = out || 'translate(0, 0)';
}
/** Current value of a CSS (or transform) property, as a string or number. */
function getValue(el, prop) {
	if (prop === 'autoAlpha') prop = 'opacity';
	else if (prop === 'scale') prop = 'scaleX';
	if (TRANSFORM_PROPS[prop]) {
		const cache = parseTransform(el);
		return prop !== 'transformOrigin' ? cache[prop] : firstTwo(computedValue(el, 'transformOrigin')) + ' ' + cache.zOrigin + 'px';
	}
	let value = el.style[prop];
	if (!value || value === 'auto' || ~(value + '').indexOf('calc(')) value = computedValue(el, prop) || el[prop] || (prop === 'opacity' ? 1 : 0);
	return value;
}

/* -------------------------------------------------------------------------------------------
 * Colors and complex strings
 * ----------------------------------------------------------------------------------------- */
const COLOR_NAMES = { aqua: [0, 255, 255], lime: [0, 255, 0], silver: [192, 192, 192], black: [0, 0, 0], maroon: [128, 0, 0], teal: [0, 128, 128], blue: [0, 0, 255], navy: [0, 0, 128], white: [255, 255, 255], olive: [128, 128, 0], yellow: [255, 255, 0], orange: [255, 165, 0], gray: [128, 128, 128], purple: [128, 0, 128], green: [0, 128, 0], red: [255, 0, 0], pink: [255, 192, 203], cyan: [0, 255, 255], transparent: [255, 255, 255, 0] };
const COLOR_EXP = new RegExp('(?:\\b(?:(?:rgb|rgba|hsl|hsla)\\(.+?\\))|\\B#(?:[0-9a-f]{3,4}){1,2}\\b' + Object.keys(COLOR_NAMES).map((n) => '|' + n + '\\b').join('') + ')', 'gi');
const STRICT_NUM = /-?(?:\d+\.?\d*|\.\d+)/g;
const hue = (h, m1, m2) => {
	h += h < 0 ? 1 : h > 1 ? -1 : 0;
	return ((h * 6 < 1 ? m1 + (m2 - m1) * h * 6 : h < 0.5 ? m2 : h * 3 < 2 ? m1 + (m2 - m1) * (2 / 3 - h) * 6 : m1) * 255 + 0.5) | 0;
};
function splitColor(v, toHSL) {
	let a;
	let wasHSL;
	if (!v) a = COLOR_NAMES.black;
	else {
		if (v.substr(-1) === ',') v = v.substr(0, v.length - 1);
		if (COLOR_NAMES[v]) a = COLOR_NAMES[v];
		else if (v.charAt(0) === '#') {
			if (v.length < 6) v = '#' + v.charAt(1) + v.charAt(1) + v.charAt(2) + v.charAt(2) + v.charAt(3) + v.charAt(3) + (v.length === 5 ? v.charAt(4) + v.charAt(4) : '');
			if (v.length === 9) {
				const n = parseInt(v.substr(1, 6), 16);
				return [n >> 16, (n >> 8) & 255, n & 255, parseInt(v.substr(7), 16) / 255];
			}
			const n = parseInt(v.substr(1), 16);
			a = [n >> 16, (n >> 8) & 255, n & 255];
		} else if (v.substr(0, 3) === 'hsl') {
			a = wasHSL = v.match(STRICT_NUM);
			if (!toHSL) {
				const h = (+a[0] % 360) / 360, s = +a[1] / 100, l = +a[2] / 100;
				const g = l <= 0.5 ? l * (s + 1) : l + s - l * s;
				const r = l * 2 - g;
				a.length > 3 && (a[3] *= 1);
				a[0] = hue(h + 1 / 3, r, g);
				a[1] = hue(h, r, g);
				a[2] = hue(h - 1 / 3, r, g);
			}
		} else a = v.match(STRICT_NUM) || COLOR_NAMES.transparent;
		a = a.map(Number);
	}
	if (toHSL && !wasHSL) {
		const r = a[0] / 255, g = a[1] / 255, b = a[2] / 255;
		const max = Math.max(r, g, b), min = Math.min(r, g, b);
		const l = (max + min) / 2;
		let h, s;
		if (max === min) h = s = 0;
		else {
			const d = max - min;
			s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
			h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
			h *= 60;
		}
		a[0] = ~~(h + 0.5); a[1] = ~~(s * 100 + 0.5); a[2] = ~~(l * 100 + 0.5);
	}
	a.length < 4 && (a[3] = 1);
	return a;
}
const colorSlots = (v) => {
	const values = [];
	const c = [];
	let i = -1;
	v.split(COLOR_EXP).forEach((part) => {
		const m = part.match(NUM_UNIT) || [];
		values.push(...m);
		c.push((i += m.length + 1));
	});
	values.c = c;
	return values;
};
function formatColors(s, toHSL, order) {
	const found = (s + '').match(COLOR_EXP);
	const type = toHSL ? 'hsla(' : 'rgba(';
	if (!found) return s;
	const colors = found.map((col) => { const c = splitColor(col, toHSL); return type + (toHSL ? c[0] + ',' + c[1] + '%,' + c[2] + '%,' + c[3] : c.join(',')) + ')'; });
	let result = '';
	let shell;
	let i = 0;
	let l;
	if (order) {
		const d = colorSlots(s);
		if (order.c.join('') !== d.c.join('')) {
			shell = s.replace(COLOR_EXP, '1').split(NUM_UNIT);
			l = shell.length - 1;
			for (; i < l; i++) result += shell[i] + (~order.c.indexOf(i) ? colors.shift() || type + '0,0,0,0)' : (d.length ? d : colors.length ? colors : order).shift());
		}
	}
	if (!shell) {
		shell = s.split(COLOR_EXP);
		l = shell.length - 1;
		for (; i < l; i++) result += shell[i] + colors[i];
	}
	return result + shell[l];
}
function normalizeColors(pair) {
	const joined = pair.join(' ');
	COLOR_EXP.lastIndex = 0;
	if (COLOR_EXP.test(joined)) {
		const toHSL = /hsl[a]?\(/.test(joined);
		pair[1] = formatColors(pair[1], toHSL);
		pair[0] = formatColors(pair[0], toHSL, colorSlots(pair[1]));
	}
}

/* -------------------------------------------------------------------------------------------
 * Property writers ("ratio" goes 0 → 1; for from-tweens it is inverted by the tween)
 * ----------------------------------------------------------------------------------------- */
const writeNumber = (w, ratio) => { w.obj[w.p] = r4(w.s + w.c * ratio) + w.u; };
const writeRounded = (w, ratio) => { const v = w.s + w.c * ratio; w.obj[w.p] = ~~(v + (v < 0 ? -0.5 : 0.5)) + w.u; };
const writeWithEnd = (w, ratio) => { w.obj[w.p] = ratio === 1 ? w.e : r4(w.s + w.c * ratio) + w.u; };
const writeWithBeginning = (w, ratio) => { w.obj[w.p] = ratio ? r4(w.s + w.c * ratio) + w.u : w.b; };
const writeSwitch = (w, ratio) => { w.obj[w.p] = ratio ? w.e : w.b; };
const writeSwitchAtEnd = (w, ratio) => { w.obj[w.p] = ratio !== 1 ? w.b : w.e; };
const writeComplex = (w, ratio) => {
	let s = '';
	if (!ratio && w.b) s = w.b;
	else if (ratio === 1 && w.e) s = w.e;
	else {
		for (let i = w.parts.length - 1; i >= 0; i--) {
			const part = w.parts[i];
			s = part.p + (part.round ? Math.round(part.s + part.c * ratio) : r4(part.s + part.c * ratio)) + s;
		}
		s += w.tail;
	}
	w.obj[w.p] = s;
};

/** Tween of the numbers inside a CSS string (colors become rgba()/hsla() while tweening). */
function complexWriter(el, prop, start, end) {
	const w = { obj: el.style, p: prop, r: writeComplex, b: start, e: end, parts: [], tail: '' };
	start += '';
	end += '';
	const pair = [start, end];
	normalizeColors(pair);
	start = pair[0];
	end = pair[1];
	const startValues = start.match(NUM_UNIT) || [];
	const endValues = end.match(NUM_UNIT) || [];
	if (endValues.length) {
		let index = 0;
		let matchIndex = 0;
		let color = 0;
		let result;
		NUM_UNIT.lastIndex = 0;
		while ((result = NUM_UNIT.exec(end))) {
			const endValue = result[0];
			const chunk = end.substring(index, result.index);
			if (color) color = (color + 1) % 5;
			else if (chunk.substr(-5) === 'rgba(' || chunk.substr(-5) === 'hsla(') color = 1;
			const startValue = startValues[matchIndex++] || '';
			if (endValue !== startValue) {
				let startNum = parseFloat(startValue) || 0;
				const startUnit = startValue.substr((startNum + '').length);
				const endNum = parseFloat(endValue);
				let endUnit = endValue.substr((endNum + '').length);
				index = NUM_UNIT.lastIndex - endUnit.length;
				if (!endUnit) {
					endUnit = UNITS[prop] || startUnit;
					if (index === end.length) { end += endUnit; w.e += endUnit; }
				}
				if (startUnit !== endUnit) startNum = toUnit(el, prop, startValue, endUnit) || 0;
				w.parts.push({ p: chunk || matchIndex === 1 ? chunk : ',', s: startNum, c: endNum - startNum, round: (color && color < 4) || prop === 'zIndex' });
			}
		}
		w.tail = index < end.length ? end.substring(index, end.length) : '';
	} else {
		w.r = prop === 'display' && end === 'none' ? writeSwitchAtEnd : writeSwitch;
	}
	if (/[+-]=-?[.\d]+/.test(end)) w.e = 0;
	return w;
}
// unit conversion is only needed for mismatching units, which these themes never produce (kept minimal)
const toUnit = (el, prop, value, unit) => {
	const n = parseFloat(value) || 0;
	const cur = (value + '').trim().substr((n + '').length) || 'px';
	if (unit === cur || !n || unit === 'deg' || cur === 'deg') return n;
	return n;
};

/* -------------------------------------------------------------------------------------------
 * Element tween
 * ----------------------------------------------------------------------------------------- */
class Tween extends Anim {
	constructor(target, vars, opts = {}) {
		super(vars);
		this.target = target;
		this.isFrom = !!opts.from;
		this.isSet = !!opts.set;
		this.index = opts.index || 0;
		this.targets = opts.targets || [target];
		this.props = {};
		for (const p in vars) if (!RESERVED[p]) this.props[p] = vars[p];
		this.writers = null;
		this.saved = null;
	}
	/** Builds the writers by reading current values (like the first frame of the tween). */
	init() {
		this.ease = parseEase(this.vars.ease);
		const el = this.target;
		const writers = [];
		const saved = { props: [], tfm: null };
		let transformWriter = null;
		const style = el.style;
		if (el && el.style && el.nodeType) {
			for (let p in this.props) {
				let endValue = this.props[p];
				if (typeof endValue === 'function') endValue = endValue.call(this, this.index, el, this.targets);
				if (typeof endValue === 'undefined') continue;
				const startValue = getValue(el, p);
				let startNum = parseFloat(startValue);
				let endNum = parseFloat(endValue);
				if (p === 'autoAlpha') {
					if (startNum === 1 && getValue(el, 'visibility') === 'hidden' && endNum) startNum = 0;
					saved.props.push(['visibility', style.visibility]);
					writers.push({ obj: style, p: 'visibility', r: endNum ? writeSwitch : writeSwitchAtEnd, b: startNum ? 'inherit' : 'hidden', e: endNum ? 'inherit' : 'hidden' });
					p = 'opacity';
				}
				const isTransform = !!TRANSFORM_PROPS[p];
				let cache;
				if (isTransform) {
					cache = cacheOf(el);
					this.saveTransform(saved, p, cache);
					if (!transformWriter) {
						cache.force3D === undefined && parseTransform(el);
						transformWriter = { cache };
					}
					if (p === 'scale') {
						writers.push({ obj: cache, p: 'scaleY', r: writeNumber, s: cache.scaleY, c: endNum - cache.scaleY || 0, u: 0 });
						p = 'scaleX';
					} else if (p === 'transformOrigin') {
						saved.props.push(['transformOrigin', style.transformOrigin]);
						endValue = keywordsToPercent(endValue);
						const endZ = parseFloat(endValue.split(' ')[2]) || 0;
						endZ !== cache.zOrigin && writers.push({ obj: cache, p: 'zOrigin', r: writeSwitch, b: cache.zOrigin, e: endZ });
						writers.push({ obj: style, p: 'transformOrigin', r: writeSwitch, b: firstTwo(startValue), e: firstTwo(endValue) });
						continue;
					} else if (ROTATIONAL[p]) {
						const isStr = isString(endValue);
						const end = parseFloat(endValue) * (isStr && ~endValue.indexOf('rad') ? RAD2DEG : 1);
						const change = end - startNum;
						writers.push({ obj: cache, p, r: writeWithEnd, s: startNum, c: change, e: startNum + change + 'deg', u: 'deg' });
						continue;
					}
				}
				if (isTransform || ((endNum || endNum === 0) && (startNum || startNum === 0) && !COMPLEX.test(endValue) && p in style)) {
					const startUnit = (startValue + '').substr((startNum + '').length);
					endNum || (endNum = 0);
					const endUnit = unitOf(endValue) || (p in UNITS ? UNITS[p] : startUnit);
					startUnit !== endUnit && (startNum = toUnit(el, p, startValue, endUnit));
					const w = { obj: isTransform ? cache : style, p, s: startNum, c: endNum - startNum, u: endUnit || 0, r: !isTransform && (endUnit === 'px' || p === 'zIndex') ? writeRounded : writeNumber };
					if (startUnit !== endUnit && endUnit !== '%') { w.b = startValue; w.r = writeWithBeginning; }
					writers.push(w);
				} else {
					writers.push(complexWriter(el, p, startValue, endValue));
				}
				isTransform || saved.props.push([p, style[p]]);
			}
		}
		// the transform string is written after all cached transform values are updated
		transformWriter && writers.push({ r: (w, ratio) => renderTransform(ratio, w.cache), cache: transformWriter.cache });
		this.writers = writers;
		this.saved = saved;
		this.initted = true;
	}
	saveTransform(saved, p, cache) {
		const el = this.target;
		saved.tfm || (saved.tfm = {});
		if (p === 'scale') {
			saved.tfm.scaleX = getValue(el, 'scaleX');
			saved.tfm.scaleY = getValue(el, 'scaleY');
		} else {
			saved.tfm[p] = cache.x ? cache[p] : getValue(el, p);
		}
		p === 'transformOrigin' && (saved.tfm.zOrigin = cache.zOrigin);
		if (!saved.hasTransform) {
			saved.hasTransform = true;
			saved.props.push(['transform', el.style.transform]);
		}
	}
	/** Puts back the inline styles that were there before this tween first rendered. */
	restoreStyles(isStart) {
		const saved = this.saved;
		if (!saved) return;
		const el = this.target;
		const style = el.style;
		for (const [p, v] of saved.props) v ? (style[p] = v) : style.removeProperty(kebab(p));
		if (saved.tfm) {
			const cache = cacheOf(el);
			for (const p in saved.tfm) cache[p] = saved.tfm[p];
			if (!isStart && !style.transform) {
				if (style.translate) {
					style.removeProperty('translate');
					style.removeProperty('scale');
					style.removeProperty('rotate');
				}
				if (cache.zOrigin && style.transformOrigin) {
					style.transformOrigin += ' ' + cache.zOrigin + 'px';
					cache.zOrigin = 0;
					renderTransform(undefined, cache);
				}
				cache.uncache = 1;
			}
		}
	}
	draw(ratio) {
		for (const w of this.writers) w.r(w, ratio);
	}
	render(totalTime, suppress, force) {
		const prevTime = this.time;
		const tDur = this.tDur;
		const dur = this.dur;
		const isNegative = totalTime < 0;
		const tTime = totalTime > tDur - TINY && !isNegative ? tDur : totalTime < TINY ? 0 : totalTime;
		if (!dur) return this.renderInstant(totalTime, suppress, force);
		if (!(tTime !== this.tTime || !totalTime || force || (!this.initted && this.tTime) || (this.startAt && (this.zTime < 0) !== isNegative))) return this;
		let time = tTime;
		let iteration;
		if (this.repeat) {
			const cycle = dur + this.rDelay;
			time = rp(tTime % cycle);
			if (tTime === tDur) {
				iteration = this.repeat;
				time = dur;
			} else {
				const full = rp(tTime / cycle);
				iteration = ~~full;
				if (iteration && iteration === full) {
					time = dur;
					iteration--;
				} else if (time > dur) time = dur;
			}
			const isYoyo = this.yoyo && iteration & 1;
			if (isYoyo) time = dur - time;
			const prevIteration = cycleOf(this.tTime, cycle);
			if (time === prevTime && !force && this.initted && iteration === prevIteration) {
				this.tTime = tTime;
				return this;
			}
		}
		if (!this.initted) {
			if (this.startAt) this.startAt.restoreStyles(true);
			this.init();
		}
		this.tTime = tTime;
		this.time = time;
		if (!this.act && this.ts) this.act = 1;
		let ratio = this.ease(time / dur);
		if (this.isFrom) ratio = 1 - ratio;
		this.ratio = ratio;
		if (reverting && !this.time) this.restoreStyles(false);
		else this.draw(ratio);
		this.startAt && (this.zTime = totalTime);
		if ((tTime === this.tDur || !tTime) && this.tTime === tTime) {
			(totalTime || !dur) && tTime === this.tDur && this.ts > 0 && this.parent && this.parent.autoRemove && this.parent.remove(this);
		}
		return this;
	}
	// zero-duration tweens (set) render their end state immediately
	renderInstant(totalTime, suppress, force) {
		const prevRatio = this.ratio;
		const ratio = totalTime < 0 ? 0 : 1;
		if (ratio !== prevRatio || force || reverting) {
			this.initted || this.init();
			this.ratio = ratio;
			this.time = this.tTime = 0;
			if (reverting) this.restoreStyles(false);
			else this.draw(this.isFrom ? 1 - ratio : ratio);
			if (totalTime >= this.tDur && ratio && this.parent && this.parent.autoRemove) this.parent.remove(this);
		}
		return this;
	}
	revert() {
		if (this.initted) {
			const prev = reverting;
			reverting = true;
			this.render(-0.01, true);
			reverting = prev;
		}
		return this;
	}
}
const RESERVED = { duration: 1, delay: 1, ease: 1, stagger: 1, repeat: 1, repeatDelay: 1, yoyo: 1, immediateRender: 1, _noRoot: 1, _from: 1 };

/* -------------------------------------------------------------------------------------------
 * Stagger: one tween per element on a nested group, played by a parent tween
 * ----------------------------------------------------------------------------------------- */
class StaggerTween extends Anim {
	constructor(targets, vars, isFrom) {
		super(vars);
		const stagger = vars.stagger;
		const each = typeof stagger === 'object' ? parseFloat(stagger.each) : stagger;
		const extra = {};
		if (typeof stagger === 'object') ['repeat', 'repeatDelay', 'yoyo'].forEach((k) => k in stagger && (extra[k] = stagger[k]));
		this.group = new Group({}, false);
		this.group.kill();
		this.group.parent = this;
		const l = targets.length;
		const amount = each * (l - 1) || 0;
		targets.forEach((target, i) => {
			const childVars = { ...vars, stagger: 0, ...extra, delay: 0 };
			delete childVars.stagger;
			const opts = { index: i, targets };
			const child = isFrom ? makeFromTweenDeferred(target, childVars, opts) : new Tween(target, childVars, opts);
			const offset = rp(0 + ((i - 0) / (l - 1) || 0) * amount) + 0;
			this.group.insert(child, offset);
			child.group = this.group;
			isFrom && child.startAt.renderInstant(0);
		});
		this.group.parent = this;
		this.setDuration(this.group.dur);
		this.isStagger = true;
	}
	render(totalTime, suppress, force) {
		const prevTime = this.time;
		const tDur = this.tDur;
		const dur = this.dur;
		const isNegative = totalTime < 0;
		const tTime = totalTime > tDur - TINY && !isNegative ? tDur : totalTime < TINY ? 0 : totalTime;
		if (!(tTime !== this.tTime || !totalTime || force || (!this.initted && this.tTime))) return this;
		this.initted = true;
		void prevTime;
		this.tTime = tTime;
		this.time = tTime;
		if (!this.act && this.ts) this.act = 1;
		this.group.render(totalTime < 0 ? totalTime : this.group.dur * (tTime / dur), suppress, force);
		if ((tTime === this.tDur || !tTime) && this.tTime === tTime) {
			(totalTime || !dur) && tTime === this.tDur && this.ts > 0 && this.parent && this.parent.autoRemove && this.parent.remove(this);
		}
		return this;
	}
	revert() {
		if (this.initted || this.group.children.some((c) => c.startAt)) this.group.revert();
		return this;
	}
}
function makeFromTweenDeferred(target, vars, opts) {
	const t = new Tween(target, vars, { ...opts, from: true });
	t.startAt = new Tween(target, { ...t.props, duration: 0 }, { ...opts, set: true });
	t.zTime = 0;
	return t;
}

/* -------------------------------------------------------------------------------------------
 * Root group and frame loop
 * ----------------------------------------------------------------------------------------- */
let root = null;
root = new Group({}, true);
function onFrame(time) {
	root.render((time - root.offset) * root.ts + 0);
	if (clock.frame >= nextIdleCheck) {
		nextIdleCheck += 120;
		if (!root.children.some((c) => c.ts)) sleep();
	}
}
hasWindow() && wake();

/* -------------------------------------------------------------------------------------------
 * Public helpers
 * ----------------------------------------------------------------------------------------- */
const toList = (targets) => (targets && typeof targets.length === 'number' && !targets.nodeType ? Array.from(targets) : [targets]);

/** A timeline: { repeat, repeatDelay, yoyo }. Starts playing at once. */
export const timeline = (vars = {}) => new Group(vars);

/** Animate element(s) from their current values to `vars`. */
export function tween(targets, vars) {
	const list = toList(targets);
	const noRoot = vars._noRoot;
	const t = vars.stagger !== undefined && list.length ? new StaggerTween(list, vars, false) : new Tween(list[0], vars, { targets: list });
	noRoot || root.insert(t, root.time);
	return t;
}

/** Animate element(s) from `vars` to their current values (the from-values show immediately). */
export function from(targets, vars) {
	const list = toList(targets);
	const t = new StaggerTween(list, { stagger: 0, ...vars }, true);
	root.insert(t, root.time);
	t.render(0);
	return t;
}

/** Apply values immediately. */
export function set(target, vars) {
	const t = new Tween(target, { ...vars, duration: 0 }, { set: true });
	root.insert(t, root.time);
	t.renderInstant(0);
	return t;
}

/** Undo the inline styles written by these animations, then stop them. */
export function revert(...animations) {
	animations.forEach((a) => a && (a.revert(), a.kill()));
}

export const _internals = { clock, root, parseEase };
