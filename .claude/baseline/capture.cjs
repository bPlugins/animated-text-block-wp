/*
 * Animated Text Block (ATB) — read-only UI / style / behaviour capture.
 *
 * usage:  node capture.cjs <outDir> <cookies.json> [--only=editor,frontend,admin] [--no-shots]
 *
 *   outDir        folder for baseline.json + PNG screenshots (created if missing)
 *   cookies.json  [{name,value},…] WordPress auth cookies for an admin (see docs/13-ui-baseline.md)
 *
 * What it does (never saves anything):
 *   editor   – opens post-new.php (auto-draft only, autosave disabled), inserts atb/animated-text,
 *              records toolbar, every inspector tab/panel/control, then applies a list of
 *              states (theme switches via the toolbar/inspector UI, options via
 *              updateBlockAttributes) and records attributes, DOM, computed styles,
 *              animation samples and a block screenshot per state.
 *   frontend – real published pages (page 5, page 241) at 1440/768/375, raw server markup,
 *              hydrated DOM, computed styles, enqueued ATB assets, animation samples.
 *              Then "synthetic" states: page 5's HTML is intercepted in the browser and its
 *              data-attributes JSON is replaced by each editor state's attributes, so every
 *              theme/option is rendered by the real frontend bundle without saving content.
 *   admin    – plugins.php action links, CPT list, Help & Demos routes, Add New ShortCode screen.
 *
 * Leaves behind: auto-draft posts created by post-new.php (delete them afterwards with wp-cli).
 */
const { chromium } = require('D:/Local/close-plugins/app/public/wp-content/plugins/animated-text-block/node_modules/playwright');
const fs = require('fs');
const path = require('path');

const B = 'http://close-plugins.local';
const OUT = path.resolve(process.argv[2] || 'capture-out');
const COOKIES = process.argv[3];
const ONLY = ((process.argv.find((a) => a.startsWith('--only=')) || '--only=editor,frontend,admin').slice(7)).split(',');
const SHOTS = !process.argv.includes('--no-shots');
if (!COOKIES) { console.error('usage: node capture.cjs <outDir> <cookies.json> [--only=...] [--no-shots]'); process.exit(2); }
fs.mkdirSync(OUT, { recursive: true });

const VIEWPORTS = { desktop: { width: 1440, height: 1000 }, tablet: { width: 768, height: 1000 }, mobile: { width: 375, height: 800 } };
const SAMPLE_TIMES = [250, 1000, 2000, 3500, 5500]; // ms after start
const PAGES = [{ key: 'page5', url: '/?page_id=5' }, { key: 'page241', url: '/?page_id=241' }];

let result = { meta: { capturedAt: new Date().toISOString(), site: B, sampleTimes: SAMPLE_TIMES }, editor: {}, frontend: {}, admin: {} };
// partial run (--only=…): keep the other phases from an existing baseline.json in outDir
if (ONLY.length < 3 && fs.existsSync(path.join(OUT, 'baseline.json'))) { const prev = JSON.parse(fs.readFileSync(path.join(OUT, 'baseline.json'), 'utf8')); result = { ...prev, meta: { ...result.meta, partial: ONLY } }; }
const shot = async (target, name, opts = {}) => { if (!SHOTS) return null; const f = name + '.png'; try { await target.screenshot({ path: path.join(OUT, f), ...opts }); return f; } catch (e) { return 'ERR ' + e.message.split('\n')[0]; } };

/* ---------- in-page helpers (stringified into page/frame) ---------- */
const PAGE_HELPERS = `
window.__atbProps = ['display','position','fontFamily','fontSize','fontWeight','fontStyle','lineHeight','letterSpacing','textTransform','textDecorationLine','color','backgroundColor','backgroundImage','textAlign','justifyContent','alignItems','paddingTop','paddingRight','paddingBottom','paddingLeft','marginTop','marginRight','marginBottom','marginLeft','borderTopWidth','borderTopStyle','borderTopColor','borderTopLeftRadius','width','maxWidth','height','minHeight','overflow','textShadow','opacity','visibility','transform','whiteSpace','fontStretch'];
window.__atbStyle = (el) => { if (!el) return null; const c = getComputedStyle(el); const r = el.getBoundingClientRect(); const o = { rect: [r.x, r.y, r.width, r.height].map((n) => Math.round(n)) }; window.__atbProps.forEach((p) => (o[p] = c[p])); return o; };
window.__atbTree = (el, depth = 0, max = 5) => { if (!el || depth > max) return null; const o = { tag: el.tagName.toLowerCase() }; const cls = el.getAttribute('class'); if (cls) o.cls = cls.replace(/atbAnimatedText-[0-9a-f-]{8,}/g, 'atbAnimatedText-{id}'); const id = el.id; if (id) o.id = id.replace(/atbAnimatedText-[0-9a-f-]+$/, 'atbAnimatedText-{id}'); const data = [...el.attributes].filter((a) => a.name.startsWith('data-') || a.name.startsWith('aria-')).map((a) => a.name); if (data.length) o.attrs = data; const kids = [...el.children].filter((k) => k.tagName !== 'STYLE'); if (el.tagName === 'STYLE') o.len = el.textContent.length; if (kids.length > 12) { o.children = kids.slice(0, 6).map((k) => window.__atbTree(k, depth + 1, max)); o.moreChildren = kids.length - 6; } else if (kids.length) o.children = kids.map((k) => window.__atbTree(k, depth + 1, max)); else { const t = el.textContent.trim(); if (t) o.text = t.slice(0, 80); } return o; };
window.__atbKeyEls = (root) => { const q = (s) => root.querySelector(s); return { wrapper: root, atbAnimatedText: q('.atbAnimatedText'), defaultTheme: q('.defaultTheme'), content: q('.content'), prefix: q('.prefix-text'), suffix: q('.suffix-text'), quote: q('#quote'), animatedWrapper: q('.animated-wrapper'), animatedText: q('.animated-text'), txt: q('.txt'), firstChar: q('.txt .char, #quote span span, .content span[class*=char], .animated-text span') }; };
window.__atbStyles = (root) => { const o = {}; for (const [k, el] of Object.entries(window.__atbKeyEls(root))) if (el) o[k] = window.__atbStyle(el); return o; };
window.__atbSnap = (root) => { const all = [...root.querySelectorAll('*')]; const classes = new Set(); all.forEach((e) => (e.getAttribute('class') || '').split(/\\s+/).forEach((c) => c && !/atbAnimatedText-/.test(c) && classes.add(c))); const styled = all.filter((e) => e.getAttribute('style')).slice(0, 4).map((e) => e.getAttribute('style').slice(0, 160)); const vis = (root.querySelector('.atbAnimatedText') || root).innerText.replace(/\\s+/g, ' ').trim().slice(0, 120); return { elCount: all.length, classes: [...classes].sort(), text: vis, inlineStyles: styled, styleTagLen: [...root.querySelectorAll('style')].reduce((n, s) => n + s.textContent.length, 0) }; };
`;

const SHOT_AT = 2000; // screenshots are taken right after the 2000 ms sample so reruns are comparable
async function sampleAnimation(ctx, rootSelector, startedAt, shotFn) {
	const samples = [];
	let shotResult = null;
	for (const t of SAMPLE_TIMES) {
		const wait = startedAt + t - Date.now();
		if (wait > 0) await new Promise((r) => setTimeout(r, wait));
		samples.push({ t, ...(await ctx.evaluate((s) => { const r = document.querySelector(s); return r ? window.__atbSnap(r) : null; }, rootSelector)) });
		if (t === SHOT_AT && shotFn) shotResult = await shotFn();
	}
	const sig = samples.map((s) => JSON.stringify([s.text, s.inlineStyles, s.classes]));
	return { animates: new Set(sig).size > 1, classVocabulary: [...new Set(samples.flatMap((s) => s.classes || []))].sort(), samples, screenshot: shotResult };
}

function attachConsole(page, bucket) {
	page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') bucket.push(`[${m.type()}] ${m.text().slice(0, 400)}`); });
	page.on('pageerror', (e) => bucket.push('[pageerror] ' + String(e).slice(0, 400)));
}

/* ---------------------------------- EDITOR ---------------------------------- */
// Each state: { name, theme?: 'toolbar label' | {inspector: value}, attrs?: object (merged), ui?: async fn }
const EDITOR_STATES = [
	{ name: 'default-inserted' },
	{ name: 'type2-wave-reveal', toolbar: 'Wave Reveal' },
	{ name: 'type2-multi-sentence', attrs: { content: 'First sentence here | Second sentence | Third one' } },
	{ name: 'type2-effect-fade', gsap: { animationEffect: 'fade' } },
	{ name: 'type2-effect-zoom', gsap: { animationEffect: 'zoom' } },
	{ name: 'type2-effect-rotate', gsap: { animationEffect: 'rotate' } },
	{ name: 'type2-effect-slide', gsap: { animationEffect: 'slide' } },
	{ name: 'type2-no-repeat', gsap: { animationEffect: 'default', autoRepeat: false } },
	{ name: 'type3-zoom', toolbar: 'Zoom' },
	{ name: 'type3-multi-sentence', attrs: { content: 'Hello world|Zoom words one by one!' } },
	{ name: 'type3-random-color-no-shadow', gsap: { randomColor: true, isTextShadow: false } },
	{ name: 'type4-swaying', toolbar: 'Swaying' },
	{ name: 'type4-custom', attrs: { content: 'Sway' }, gsap: { fontStretch: '150%', waveEffect: 40, animationDuration: 2 } },
	{ name: 'default-via-inspector', inspectorTheme: 'default' },
	{ name: 'default-prefix-suffix-ui', ui: 'prefixSuffix' },
	{ name: 'default-word-bounceIn-sync', attrs: { animateIn: 'word', inEffect: 'bounceIn', inSequence: 'sync' } },
	{ name: 'default-shuffle-reverse', attrs: { animateIn: 'char', inEffect: 'fadeInUp', inSequence: 'shuffle', outEffect: 'hinge', outSequence: 'reverse' } },
	{ name: 'default-loop-off', attrs: { loop: false, inEffect: 'flipInX', inSequence: 'default' } },
	{ name: 'default-text-align-left', attrs: { loop: true, textAlignment: 'left' } },
	{ name: 'default-text-align-right', attrs: { textAlignment: 'right' } },
	{ name: 'default-box-align-left-width50', attrs: { textAlignment: 'center', alignment: 'left', animatedSize: { width: { desktop: '50%', tablet: '70%', mobile: '100%' }, height: { desktop: '500px', tablet: '', mobile: '' } } } },
	{ name: 'default-box-align-right', attrs: { alignment: 'right' } },
	{ name: 'default-colors-bg', attrs: { alignment: 'center', animatedSize: { width: { desktop: '100%', tablet: '', mobile: '' }, height: { desktop: '500px', tablet: '', mobile: '' } }, color: '#e91e63', prefixColor: '#1565c0', suffixColor: '#2e7d32', background: { color: '#fff59d' } } },
	{ name: 'default-typography', attrs: { typography: { fontSize: { desktop: 40, tablet: 30, mobile: 20 }, fontWeight: 700, fontFamily: 'Roboto', textTransform: 'uppercase', letterSpace: '2px', lineHeight: '150%', fontStyle: 'italic' }, prefixTypo: { fontSize: { desktop: 18, tablet: 16, mobile: 14 }, fontWeight: 300 }, suffixTypo: { fontSize: { desktop: 30, tablet: 24, mobile: 18 }, textDecoration: 'underline' } } },
	{ name: 'default-padding-border', attrs: { padding: { vertical: '40px', horizontal: '60px' }, border: { width: '3px', style: 'dashed', color: '#673ab7', radius: '20px' } } },
	{ name: 'default-align-wide', attrs: { align: 'wide' } },
];

async function editorPhase(browser, ck) {
	const errs = []; const ed = result.editor = { consoleErrors: errs, states: [] };
	const ctx = await browser.newContext({ viewport: VIEWPORTS.desktop });
	await ctx.addCookies(ck);
	const p = await ctx.newPage(); attachConsole(p, errs);
	p.on('dialog', (d) => d.accept().catch(() => {}));
	await p.goto(B + '/wp-admin/post-new.php', { waitUntil: 'load' });
	await p.waitForFunction(() => window.wp && wp.data && wp.data.select('core/editor') && wp.data.select('core/editor').getCurrentPostId(), null, { timeout: 60000 });
	ed.postId = await p.evaluate(() => wp.data.select('core/editor').getCurrentPostId());
	// never autosave / never save
	await p.evaluate(() => { wp.data.dispatch('core/editor').updateEditorSettings({ autosaveInterval: 1e7, localAutosaveInterval: 1e7 }); });
	await p.waitForTimeout(2500);
	ed.welcomeGuideShown = await p.locator('.edit-post-welcome-guide, .editor-welcome-guide').count() > 0;
	if (ed.welcomeGuideShown) { await p.keyboard.press('Escape'); await p.waitForTimeout(500); }
	const frame = p.frameLocator('iframe[name="editor-canvas"]');
	const fr = () => p.frame({ name: 'editor-canvas' });
	await p.waitForSelector('iframe[name="editor-canvas"]');
	await fr().waitForLoadState('load');
	await fr().evaluate(PAGE_HELPERS);
	await p.evaluate(PAGE_HELPERS);

	ed.blockType = await p.evaluate(() => { const t = wp.blocks.getBlockType('atb/animated-text'); return t && { name: t.name, title: t.title, category: t.category, apiVersion: t.apiVersion, supports: t.supports, keywords: t.keywords, attributeDefaults: Object.fromEntries(Object.entries(t.attributes).map(([k, v]) => [k, v.default === undefined ? '(none)' : v.default])) }; });
	const clientId = await p.evaluate(() => { const b = wp.blocks.createBlock('atb/animated-text'); wp.data.dispatch('core/block-editor').insertBlocks(b); wp.data.dispatch('core/block-editor').selectBlock(b.clientId); return b.clientId; });
	ed.sidebarWasOpen = await p.evaluate(() => wp.data.select('core/edit-post').isEditorSidebarOpened());
	if (!ed.sidebarWasOpen) await p.evaluate(() => wp.data.dispatch('core/edit-post').openGeneralSidebar('edit-post/block'));
	const sel = `#atbAnimatedText-${clientId}`;
	await fr().waitForSelector(sel, { timeout: 20000 });
	await p.waitForTimeout(1500);
	const selectBlock = () => p.evaluate((id) => wp.data.dispatch('core/block-editor').selectBlock(id), clientId);

	const harvestToolbar = async () => { await selectBlock(); await p.waitForTimeout(300); return p.evaluate(() => { const tb = document.querySelector('.block-editor-block-contextual-toolbar, .block-editor-block-toolbar'); if (!tb) return null; return [...tb.querySelectorAll('button')].filter((b) => b.offsetParent).map((b) => ({ label: b.getAttribute('aria-label') || '', text: b.innerText.trim(), cls: (b.className || '').split(' ').filter((c) => /bpl|active|is-pressed/.test(c)).join(' '), pressed: b.getAttribute('aria-pressed') })); }); };
	const harvestInspector = async (tag) => {
		await selectBlock(); await p.waitForTimeout(300);
		const out = { tabs: [] };
		const tabNames = await p.$$eval('.bPlTabPanel [role=tab]', (els) => els.map((e) => e.innerText.trim()));
		for (let ti = 0; ti < tabNames.length; ti++) {
			await p.locator('.bPlTabPanel [role=tab]').nth(ti).click(); await p.waitForTimeout(300);
			const tab = { name: tabNames[ti], panels: [] };
			const nPanels = await p.locator('.bPlTabPanel [role=tabpanel] > .components-panel__body, .bPlTabPanel [role=tabpanel] .components-panel__body').count();
			const titles = await p.$$eval('.bPlTabPanel [role=tabpanel] .components-panel__body > h2 button', (els) => els.map((e) => e.innerText.trim()));
			tab.helpPanel = await p.locator('.bPlTabPanel [role=tabpanel] .bplHelpPanel, .bPlTabPanel [role=tabpanel] [class*=HelpPanel]').count();
			for (let pi = 0; pi < titles.length; pi++) {
				const btn = p.locator('.bPlTabPanel [role=tabpanel] .components-panel__body > h2 button').nth(pi);
				const opened = await btn.getAttribute('aria-expanded');
				if (opened !== 'true') { await btn.click(); await p.waitForTimeout(350); }
				const data = await p.evaluate((idx) => {
					const body = document.querySelectorAll('.bPlTabPanel [role=tabpanel] .components-panel__body')[idx];
					if (!body) return null;
					const ctrls = [...body.querySelectorAll('input, select, textarea, button[aria-pressed], .components-form-toggle')].filter((e) => e.offsetParent || e.type === 'checkbox').map((e) => {
						const lab = (() => { const id = e.id; const l = id && body.querySelector(`label[for="${CSS.escape(id)}"]`); if (l) return l.innerText.trim(); const bc = e.closest('.components-base-control, .bPlPanelRow, .components-panel__row'); const t = bc && bc.querySelector('label, .components-base-control__label'); return t ? t.innerText.trim() : ''; })();
						const o = { tag: e.tagName.toLowerCase(), type: e.type || null, label: lab.slice(0, 60) };
						if (e.tagName === 'SELECT') { o.value = e.value; o.options = [...e.options].map((x) => x.value); }
						else if (e.type === 'checkbox' || e.type === 'radio') o.checked = e.checked;
						else if (e.tagName === 'BUTTON') { o.text = e.innerText.trim() || e.getAttribute('aria-label'); o.pressed = e.getAttribute('aria-pressed'); }
						else if (e.classList && e.classList.contains('components-form-toggle')) { o.tag = 'toggle'; o.checked = e.classList.contains('is-checked'); }
						else { o.value = e.value; if (e.placeholder) o.placeholder = e.placeholder; }
						return o;
					});
					return { title: body.querySelector('h2') ? body.querySelector('h2').innerText.trim() : '', advertiseCards: body.querySelectorAll('.bPlAdvertiseCard').length, text: body.innerText.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 80), controls: ctrls };
				}, pi);
				tab.panels.push(data);
				if (SHOTS && tag) { const f = `editor-inspector-${tag}-${tab.name.toLowerCase()}-${pi}`; data.screenshot = await shot(p.locator('.bPlTabPanel [role=tabpanel] .components-panel__body').nth(pi), f); }
			}
			out.tabs.push(tab);
		}
		await p.locator('.bPlTabPanel [role=tab]').first().click().catch(() => {});
		return out;
	};

	const recordState = async (st) => {
		const t0 = Date.now();
		await p.waitForTimeout(450); // debounced remount (300 ms)
		const started = Date.now();
		await selectBlock();
		const attrs = await p.evaluate((id) => wp.data.select('core/block-editor').getBlockAttributes(id), clientId);
		await p.evaluate(() => wp.data.dispatch('core/block-editor').clearSelectedBlock());
		const anim = await sampleAnimation(fr(), sel, started, () => shot(frame.locator(sel), 'editor-' + st.name));
		const screenshot = anim.screenshot;
		const dom = await fr().evaluate((s) => window.__atbTree(document.querySelector(s)), sel);
		const styles = await fr().evaluate((s) => window.__atbStyles(document.querySelector(s)), sel);
		const styleCss = await fr().evaluate((s) => { const st = document.querySelector(s + ' style'); return st ? st.textContent.replace(/atbAnimatedText-[0-9a-f-]+/g, 'atbAnimatedText-{id}') : null; }, sel);
		const toolbar = await harvestToolbar();
		return { name: st.name, input: { toolbar: st.toolbar, inspectorTheme: st.inspectorTheme, attrs: st.attrs, gsap: st.gsap, ui: st.ui }, attributes: attrs, dom, styles, styleCss, animation: anim, toolbar, screenshot, ms: Date.now() - t0 };
	};

	// full editor screenshot + controls for the default block
	await shot(p, 'editor-full-default');
	ed.toolbarDefault = await harvestToolbar();
	ed.inspectorByTheme = { default: await harvestInspector('default') };

	for (const st of EDITOR_STATES) {
		try {
			if (st.toolbar) { await selectBlock(); await p.waitForTimeout(300); await p.locator('.bpl_theme_picker-btn', { hasText: st.toolbar }).first().click(); }
			if (st.inspectorTheme) { await selectBlock(); await p.waitForTimeout(300); await p.locator('.bPlTabPanel [role=tab]').first().click(); const s = p.locator('.components-panel__body', { hasText: 'Animation Options' }).locator('select').first(); await s.selectOption(st.inspectorTheme); }
			if (st.attrs || st.gsap) await p.evaluate(({ id, a, g }) => { const cur = wp.data.select('core/block-editor').getBlockAttributes(id); const next = { ...(a || {}) }; if (g) next.gsapAnimation = { ...cur.gsapAnimation, ...g }; wp.data.dispatch('core/block-editor').updateBlockAttributes(id, next); }, { id: clientId, a: st.attrs, g: st.gsap });
			if (st.ui === 'prefixSuffix') {
				await selectBlock(); await p.waitForTimeout(300); await p.locator('.bPlTabPanel [role=tab]').first().click();
				const panel = p.locator('.components-panel__body', { hasText: 'Animated Text Settings' });
				const h = panel.locator('h2 button'); if ((await h.getAttribute('aria-expanded')) !== 'true') await h.click();
				await panel.locator('input[placeholder="Type your prefix content"]').fill('Prefix:');
				await panel.locator('input[placeholder="Type your suffix content"]').fill('— suffix');
			}
			const rec = await recordState(st);
			ed.states.push(rec);
			if (st.toolbar || st.name === 'default-prefix-suffix-ui') ed.inspectorByTheme[st.name] = await harvestInspector(st.name);
			console.log('editor state', st.name, 'animates=' + rec.animation.animates);
		} catch (e) { ed.states.push({ name: st.name, error: String(e).slice(0, 500) }); console.log('editor state FAILED', st.name, e.message); }
	}
	// Replay button behaviour
	try {
		await selectBlock(); await p.waitForTimeout(300);
		const before = await fr().evaluate((s) => document.querySelector(s + ' .atbAnimatedText').innerHTML.length, sel);
		await p.locator('.block-editor-block-toolbar button', { hasText: 'Replay' }).click();
		const started = Date.now();
		ed.replay = { found: true, innerHtmlLenBefore: before, afterClick: await sampleAnimation(fr(), sel, started) };
	} catch (e) { ed.replay = { found: false, error: String(e).slice(0, 300) }; }
	// Inserter preview
	try {
		await p.evaluate(() => wp.data.dispatch('core/block-editor').clearSelectedBlock());
		await p.locator('button.editor-document-tools__inserter-toggle, button[aria-label="Block Inserter"], button[aria-label="Toggle block inserter"]').first().click();
		await p.waitForTimeout(800); await p.keyboard.type('Animated Text'); await p.waitForTimeout(1200);
		const item = p.locator('.block-editor-block-types-list__item', { hasText: 'Animated Text' }).first();
		ed.inserter = { itemText: await item.innerText() }; await item.hover(); await p.waitForTimeout(2500);
		ed.inserter.previewShown = await p.locator('.block-editor-inserter__preview-container').count() > 0;
		ed.inserter.screenshot = await shot(p, 'editor-inserter-preview');
		await p.keyboard.press('Escape');
	} catch (e) { ed.inserter = { error: String(e).slice(0, 300) }; }
	ed.postStatusAtEnd = await p.evaluate(() => ({ status: wp.data.select('core/editor').getEditedPostAttribute('status'), isDirty: wp.data.select('core/editor').isEditedPostDirty(), isSaving: wp.data.select('core/editor').isSavingPost() }));
	result.editorStateAttributes = Object.fromEntries(ed.states.filter((s) => s.attributes).map((s) => [s.name, s.attributes]));
	await ctx.close();
}

/* --------------------------------- FRONTEND -------------------------------- */
async function frontendPhase(browser, ck) {
	const fe = result.frontend = { pages: {}, synthetic: {} };
	// raw server output (before hydration) — anonymous request
	const ctxA = await browser.newContext();
	for (const pg of PAGES) {
		const r = await ctxA.request.get(B + pg.url); const html = await r.text();
		const wrappers = [...html.matchAll(/<div aria-hidden="true" style="display:none;">([\s\S]*?)<\/div>\s*<div([^>]*wp-block-atb-animated-text[^>]*)><\/div>/g)].map((m) => ({ hiddenText: m[1].trim().slice(0, 200), wrapperAttrs: m[2].replace(/data-attributes='[^']*'/, "data-attributes='…'").replace(/atbAnimatedText-\d+/, 'atbAnimatedText-{n}').trim(), dataAttributesLength: (m[2].match(/data-attributes='([^']*)'/) || ['', ''])[1].length }));
		const assets = [...html.matchAll(/<(link|script)[^>]+id=['"]([^'"]+)['"][^>]*>/g)].map((m) => m[2]).filter((id) => /atb|animate|textillate|jquery|react|wp-element|wp-i18n/i.test(id));
		fe.pages[pg.key] = { url: pg.url, status: r.status(), serverWrappers: wrappers, enqueuedAssetIds: [...new Set(assets)], viewports: {} };
	}
	await ctxA.close();
	for (const [vk, vp] of Object.entries(VIEWPORTS)) {
		const ctx = await browser.newContext({ viewport: vp });
		const p = await ctx.newPage();
		for (const pg of PAGES) {
			const errs = []; attachConsole(p, errs); const failed = []; p.on('requestfailed', (r) => failed.push(r.url()));
			const loaded = []; p.on('response', (r) => { const u = r.url(); if (/\/wp-content\/plugins\/animated-text-block\/|textillate|animate\.min/.test(u)) loaded.push(u.replace(B, '').replace(/\?.*$/, '') + (r.status() >= 400 ? ' HTTP ' + r.status() : '')); });
			await p.goto(B + pg.url, { waitUntil: 'load' }); const started = Date.now();
			await p.evaluate(PAGE_HELPERS);
			const n = await p.locator('.wp-block-atb-animated-text').count();
			const blocks = []; const blockShots = [];
			// sample every block at the same moments
			const raw = [];
			for (const t of SAMPLE_TIMES) { const w = started + t - Date.now(); if (w > 0) await p.waitForTimeout(w); raw.push({ t, snaps: await p.evaluate(() => [...document.querySelectorAll('.wp-block-atb-animated-text')].map((r) => window.__atbSnap(r))) }); if (t === SHOT_AT) { blockShots.length = 0; for (let i = 0; i < n; i++) blockShots.push(await shot(p.locator('.wp-block-atb-animated-text').nth(i), `front-${pg.key}-${vk}-block${i}`)); } }
			const animResults = [...Array(n)].map((_, i) => { const samples = raw.map((r) => ({ t: r.t, ...r.snaps[i] })); const sig = samples.map((s) => JSON.stringify([s.text, s.inlineStyles, s.classes])); return { animates: new Set(sig).size > 1, classVocabulary: [...new Set(samples.flatMap((s) => s.classes || []))].sort(), samples }; });
			for (let i = 0; i < n; i++) {
				blocks.push(await p.evaluate((i) => { const r = document.querySelectorAll('.wp-block-atb-animated-text')[i]; return { dom: window.__atbTree(r), styles: window.__atbStyles(r), hasDataAttributesAfterHydration: r.hasAttribute('data-attributes'), styleCss: (r.querySelector('style') || {}).textContent ? r.querySelector('style').textContent.replace(/atbAnimatedText-\d+/g, 'atbAnimatedText-{n}') : null }; }, i));
				blocks[i].animation = animResults[i];
				blocks[i].screenshot = blockShots[i];
			}
			const full = await shot(p, `front-${pg.key}-${vk}-full`, { fullPage: true });
			fe.pages[pg.key].viewports[vk] = { blockCount: n, blocks, consoleErrors: errs, failedRequests: failed, atbAssetResponses: [...new Set(loaded)], screenshot: full };
			p.removeAllListeners('console'); p.removeAllListeners('pageerror'); p.removeAllListeners('requestfailed'); p.removeAllListeners('response');
			console.log('frontend', pg.key, vk, n + ' blocks');
		}
		await ctx.close();
	}
	// synthetic states rendered by the real frontend bundle (page 5 HTML, data-attributes swapped in the browser only)
	const states = result.editorStateAttributes || (fs.existsSync(path.join(OUT, 'baseline.json')) ? JSON.parse(fs.readFileSync(path.join(OUT, 'baseline.json'), 'utf8')).editorStateAttributes : null);
	if (!states) { fe.synthetic = { skipped: 'no editor states (run with editor phase)' }; return; }
	const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
	const multiVp = ['default-inserted', 'type2-wave-reveal', 'type3-zoom', 'type4-swaying', 'default-typography', 'default-box-align-left-width50'];
	for (const [vk, vp] of Object.entries(VIEWPORTS)) {
		const ctx = await browser.newContext({ viewport: vp });
		const p = await ctx.newPage();
		let current = null;
		await p.route((u) => u.href.startsWith(B + '/?page_id=5'), async (route) => { const resp = await route.fetch(); let html = await resp.text(); html = html.replace(/data-attributes='[^']*'/, `data-attributes='${esc(JSON.stringify(current))}'`); await route.fulfill({ response: resp, body: html }); });
		for (const [name, attrs] of Object.entries(states)) {
			if (vk !== 'desktop' && !multiVp.includes(name)) continue;
			current = attrs; const errs = []; attachConsole(p, errs);
			const sel = '.wp-block-atb-animated-text';
			let started = 0;
			for (let attempt = 0; attempt < 3 && !started; attempt++) {
				try { await p.goto(B + '/?page_id=5&atbcap=' + encodeURIComponent(name) + '&try=' + attempt, { waitUntil: 'load' }); const t = Date.now(); await p.waitForSelector(sel + ' .atbAnimatedText', { timeout: 15000, state: 'attached' }); started = t; } catch (e) { console.log('synthetic retry', name, vk, e.message.split(/\r?\n/)[0]); }
			}
			if (!started) { (fe.synthetic[name] = fe.synthetic[name] || {})[vk] = { error: 'block did not render after 3 attempts' }; p.removeAllListeners('console'); p.removeAllListeners('pageerror'); continue; }
			await p.evaluate(PAGE_HELPERS);
			const animation = await sampleAnimation(p, sel, started, () => shot(p.locator(sel), `front-synth-${name}-${vk}`));
			const rec = await p.evaluate((s) => { const r = document.querySelector(s); return { dom: window.__atbTree(r), styles: window.__atbStyles(r) }; }, sel);
			rec.animation = animation; rec.consoleErrors = errs; rec.screenshot = animation.screenshot;
			(fe.synthetic[name] = fe.synthetic[name] || {})[vk] = rec;
			p.removeAllListeners('console'); p.removeAllListeners('pageerror');
			console.log('synthetic', name, vk, 'animates=' + animation.animates);
		}
		await ctx.close();
	}
}

/* ---------------------------------- ADMIN ---------------------------------- */
async function adminPhase(browser, ck) {
	const ad = result.admin = {};
	const ctx = await browser.newContext({ viewport: VIEWPORTS.desktop });
	await ctx.addCookies(ck);
	const p = await ctx.newPage(); const errs = []; attachConsole(p, errs); ad.consoleErrors = errs;
	p.on('dialog', (d) => d.accept().catch(() => {}));
	await p.goto(B + '/wp-admin/plugins.php', { waitUntil: 'load' });
	ad.pluginsRow = await p.evaluate(() => { const r = document.querySelector('tr[data-slug="animated-text-block"]'); if (!r) return null; return { name: r.querySelector('.plugin-title strong').innerText, actions: [...r.querySelectorAll('.row-actions a, .row-actions span')].filter((a) => a.tagName === 'A').map((a) => ({ text: a.innerText.trim(), href: a.getAttribute('href').replace(/_wpnonce=[^&]+/, '_wpnonce=…'), target: a.getAttribute('target'), style: a.getAttribute('style'), cls: a.className })), description: r.querySelector('.plugin-description').innerText.trim(), meta: r.querySelector('.plugin-version-author-uri').innerText.trim() }; });
	ad.pluginsRow && (ad.pluginsRow.screenshot = await shot(p.locator('tr[data-slug="animated-text-block"]'), 'admin-plugins-row'));
	await p.goto(B + '/wp-admin/edit.php?post_type=animated-text-block', { waitUntil: 'load' });
	ad.cptList = await p.evaluate(() => ({ heading: document.querySelector('.wp-heading-inline') && document.querySelector('.wp-heading-inline').innerText, columns: [...document.querySelectorAll('table.wp-list-table thead th')].map((t) => (t.id || '') + ':' + t.innerText.trim()), rows: document.querySelectorAll('table.wp-list-table tbody tr:not(.no-items)').length, noItems: (document.querySelector('tr.no-items') || {}).innerText || null, shortcodeInputs: [...document.querySelectorAll('.bPlAdminShortcode input')].map((i) => i.value), submenu: [...document.querySelectorAll('#menu-posts-animated-text-block .wp-submenu a')].map((a) => a.innerText.trim() + ' -> ' + a.getAttribute('href')), menuTitle: (document.querySelector('#menu-posts-animated-text-block .wp-menu-name') || {}).innerText, copyFn: typeof window.copyBPlAdminShortcode }));
	ad.cptList.screenshot = await shot(p, 'admin-cpt-list', { fullPage: true });
	ad.dashboard = {};
	for (const route of ['welcome', 'demos', 'pricing', 'feature-comparison', 'settings']) {
		await p.goto(B + '/wp-admin/edit.php?post_type=animated-text-block&page=atb_demo_page#/' + route, { waitUntil: 'load' });
		await p.waitForSelector('#atbDashboard *', { timeout: 20000 }).catch(() => {});
		await p.waitForTimeout(route === 'feature-comparison' || route === 'pricing' ? 5000 : 2500);
		ad.dashboard[route] = await p.evaluate(() => { const root = document.querySelector('#atbDashboard'); if (!root) return { missing: true }; const st = (e) => { if (!e) return null; const c = getComputedStyle(e); return { fontFamily: c.fontFamily, fontSize: c.fontSize, color: c.color, backgroundColor: c.backgroundColor }; }; return { navItems: [...root.querySelectorAll('nav a, .bPlDashboardNav a, header a')].map((a) => a.innerText.trim()).filter(Boolean).slice(0, 20), activeNav: [...root.querySelectorAll('a.active')].map((a) => a.innerText.trim()), headings: [...root.querySelectorAll('h1,h2,h3')].map((h) => h.innerText.trim()).filter(Boolean).slice(0, 40), buttons: [...root.querySelectorAll('button, a.button, a[class*=btn], a[class*=Btn]')].map((b) => b.innerText.trim()).filter(Boolean).slice(0, 40), toggles: [...root.querySelectorAll('input[type=checkbox], .components-form-toggle')].map((t) => t.checked !== undefined ? t.checked : t.className), iframes: root.querySelectorAll('iframe').length, textStart: root.innerText.replace(/\s+/g, ' ').slice(0, 600), mainStyle: st(root.querySelector('.bPlDashboardMain')), headerStyle: st(root.querySelector('header')) }; });
		ad.dashboard[route].screenshot = await shot(p, 'admin-dashboard-' + route, { fullPage: true });
		console.log('admin', route);
	}
	// Add New ShortCode screen (creates an auto-draft; never saved)
	try {
		await p.goto(B + '/wp-admin/post-new.php?post_type=animated-text-block', { waitUntil: 'load' });
		await p.waitForFunction(() => window.wp && wp.data && wp.data.select('core/editor') && wp.data.select('core/editor').getCurrentPostId(), null, { timeout: 60000 });
		await p.evaluate(() => wp.data.dispatch('core/editor').updateEditorSettings({ autosaveInterval: 1e7, localAutosaveInterval: 1e7 }));
		await p.waitForTimeout(3000);
		ad.cptNew = await p.evaluate(() => ({ postId: wp.data.select('core/editor').getCurrentPostId(), blocks: wp.data.select('core/block-editor').getBlocks().map((b) => b.name), templateLock: wp.data.select('core/block-editor').getTemplateLock && wp.data.select('core/block-editor').getTemplateLock(), titlePlaceholder: (document.querySelector('iframe[name=editor-canvas]') && document.querySelector('iframe[name=editor-canvas]').contentDocument.querySelector('.editor-post-title') || {}).getAttribute ? document.querySelector('iframe[name=editor-canvas]').contentDocument.querySelector('.editor-post-title').getAttribute('aria-label') : null }));
		ad.cptNew.screenshot = await shot(p, 'admin-cpt-add-new');
	} catch (e) { ad.cptNew = { error: String(e).slice(0, 300) }; }
	await ctx.close();
}

(async () => {
	const ck = JSON.parse(fs.readFileSync(COOKIES, 'utf8')).map((c) => ({ name: c.name, value: c.value, domain: 'close-plugins.local', path: '/' }));
	const browser = await chromium.launch();
	try {
		if (ONLY.includes('editor')) await editorPhase(browser, ck);
		if (ONLY.includes('frontend')) await frontendPhase(browser, ck);
		if (ONLY.includes('admin')) await adminPhase(browser, ck);
	} finally {
		fs.writeFileSync(path.join(OUT, 'baseline.json'), JSON.stringify(result, null, 1));
		await browser.close();
	}
	console.log('wrote', path.join(OUT, 'baseline.json'));
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
