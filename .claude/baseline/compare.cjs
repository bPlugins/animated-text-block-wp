/*
 * Compare a new ATB capture against the recorded baseline.
 *
 * usage:  node compare.cjs <baseline.json> <new baseline.json> [--strict]
 *
 * Exit code 0 = no differences in the checked fields, 1 = differences found.
 *
 * Checked strictly (any change is reported as DIFF):
 *   - block type info and attribute defaults
 *   - editor toolbar buttons, inspector tabs / panel titles / panel text / controls / Pro cards
 *   - attributes produced by every editor state (theme presets etc.)
 *   - DOM tree (tags, classes, ids, data-/aria- attribute names) of each block, per state
 *   - computed styles of the key elements EXCEPT values that change while animating
 *     (opacity, visibility, transform, rect, height, width of animated children)
 *   - the generated <style> CSS text of each block
 *   - "animates" flag and class vocabulary of the animation samples
 *   - console errors / warnings (new ones are reported)
 *   - frontend server markup, enqueued ATB asset ids, admin action links / menus / dashboard nav
 * Reported as NOTE only (timing-dependent): animation sample texts, element rects.
 * --strict also turns rect differences > 2px into DIFF.
 */
const fs = require('fs');
const [a, b] = [process.argv[2], process.argv[3]].map((f) => JSON.parse(fs.readFileSync(f, 'utf8')));
const STRICT = process.argv.includes('--strict');
const diffs = []; const notes = [];
const ANIM_PROPS = new Set(['opacity', 'visibility', 'transform', 'rect']);
const ANIMATED_ELS = new Set(['firstChar', 'animatedText', 'quote', 'txt', 'content', 'defaultTheme']);
// elements whose size depends on the currently shown word/sentence
const SIZE_PROPS = new Set(['width', 'height']);

const j = (x) => JSON.stringify(x);
function cmp(path, x, y) { if (j(x) !== j(y)) diffs.push(`${path}\n    baseline: ${j(x)?.slice(0, 300)}\n    current:  ${j(y)?.slice(0, 300)}`); }
function cmpStyles(path, sa = {}, sb = {}) {
	for (const el of new Set([...Object.keys(sa), ...Object.keys(sb)])) {
		if (!sa[el] || !sb[el]) { diffs.push(`${path}.${el} element ${sa[el] ? 'missing now' : 'new'}`); continue; }
		for (const prop of new Set([...Object.keys(sa[el]), ...Object.keys(sb[el])])) {
			const x = sa[el][prop], y = sb[el][prop];
			if (j(x) === j(y)) continue;
			if (prop === 'rect') { const d = Math.max(...x.map((v, i) => Math.abs(v - y[i]))); if (d > 2) (STRICT && !ANIMATED_ELS.has(el) ? diffs : notes).push(`${path}.${el}.rect ${j(x)} -> ${j(y)}`); continue; }
			if (ANIM_PROPS.has(prop) || (ANIMATED_ELS.has(el) && SIZE_PROPS.has(prop)) || (el === 'firstChar')) { notes.push(`${path}.${el}.${prop} ${j(x)} -> ${j(y)} (animated, ignored)`); continue; }
			diffs.push(`${path}.${el}.${prop}: ${j(x)} -> ${j(y)}`);
		}
	}
}
// DOM trees: ignore the animated subtree's text and children counts (textillate/word splitting changes over time)
function normTree(t, depth = 0) { if (!t) return t; const o = { tag: t.tag, cls: t.cls, id: t.id, attrs: t.attrs }; if (t.children && depth < 3) o.children = t.children.map((c) => normTree(c, depth + 1)); return o; }
function cmpAnim(path, x, y) {
	if (!x || !y) return cmp(path, !!x, !!y);
	cmp(path + '.animates', x.animates, y.animates);
	const strip = (v) => (v || []).filter((c) => !/^(char|word)\d+$/.test(c)).join(' ');
	cmp(path + '.classVocabulary(no charN/wordN)', strip(x.classVocabulary), strip(y.classVocabulary));
	if (j(x.samples?.map((s) => s.text)) !== j(y.samples?.map((s) => s.text))) notes.push(`${path} sample texts differ (timing)`);
}
const errs = (list) => (list || []).map((e) => e.replace(/\d+/g, 'N'));
function cmpErrors(path, x, y) { const bx = new Set(errs(x)); const ny = errs(y).filter((e) => !bx.has(e)); const gone = errs(x).filter((e) => !new Set(errs(y)).has(e)); if (ny.length) diffs.push(`${path} NEW console messages: ${j(ny)}`); if (gone.length) notes.push(`${path} console messages gone: ${j(gone)}`); }

/* editor */
if (a.editor && b.editor && b.editor.states) {
	cmp('editor.blockType', a.editor.blockType, b.editor.blockType);
	cmp('editor.toolbarDefault', a.editor.toolbarDefault, b.editor.toolbarDefault);
	const insp = (v) => v && v.tabs.map((t) => ({ name: t.name, help: t.helpPanel, panels: t.panels.map((p) => p && { title: p.title, ads: p.advertiseCards, text: p.text, controls: p.controls }) }));
	for (const k of Object.keys(a.editor.inspectorByTheme || {})) cmp(`editor.inspector[${k}]`, insp(a.editor.inspectorByTheme[k]), insp((b.editor.inspectorByTheme || {})[k]));
	const bs = Object.fromEntries(b.editor.states.map((s) => [s.name, s]));
	for (const s of a.editor.states) {
		const n = bs[s.name]; const P = `editor[${s.name}]`;
		if (!n) { diffs.push(P + ' state missing'); continue; }
		if (n.error) { diffs.push(P + ' error: ' + n.error); continue; }
		cmp(P + '.attributes', s.attributes, n.attributes);
		cmp(P + '.dom', normTree(s.dom), normTree(n.dom));
		cmp(P + '.styleCss', s.styleCss, n.styleCss);
		cmpStyles(P + '.styles', s.styles, n.styles);
		cmpAnim(P + '.animation', s.animation, n.animation);
		cmp(P + '.toolbar', s.toolbar, n.toolbar);
	}
	cmp('editor.replay.animates', a.editor.replay?.afterClick?.animates, b.editor.replay?.afterClick?.animates);
	cmp('editor.inserter.previewShown', a.editor.inserter?.previewShown, b.editor.inserter?.previewShown);
	cmpErrors('editor.console', a.editor.consoleErrors, b.editor.consoleErrors);
}
/* frontend */
if (a.frontend?.pages && b.frontend?.pages) {
	for (const [pk, pa] of Object.entries(a.frontend.pages)) {
		const pb = b.frontend.pages[pk]; const P = `frontend[${pk}]`;
		if (!pb) { diffs.push(P + ' missing'); continue; }
		cmp(P + '.serverWrappers', pa.serverWrappers, pb.serverWrappers);
		cmp(P + '.enqueuedAssetIds', pa.enqueuedAssetIds, pb.enqueuedAssetIds);
		for (const [vk, va] of Object.entries(pa.viewports || {})) {
			const vb = pb.viewports?.[vk]; const V = `${P}.${vk}`;
			if (!vb) { diffs.push(V + ' missing'); continue; }
			cmp(V + '.blockCount', va.blockCount, vb.blockCount);
			cmp(V + '.atbAssetResponses', [...va.atbAssetResponses].sort(), [...vb.atbAssetResponses].sort());
			cmpErrors(V + '.console', va.consoleErrors, vb.consoleErrors);
			va.blocks.forEach((ba, i) => { const bb = vb.blocks[i]; if (!bb) return diffs.push(`${V}.block${i} missing`); cmp(`${V}.block${i}.dom`, normTree(ba.dom), normTree(bb.dom)); cmp(`${V}.block${i}.styleCss`, ba.styleCss, bb.styleCss); cmp(`${V}.block${i}.hasDataAttributesAfterHydration`, ba.hasDataAttributesAfterHydration, bb.hasDataAttributesAfterHydration); cmpStyles(`${V}.block${i}.styles`, ba.styles, bb.styles); cmpAnim(`${V}.block${i}.animation`, ba.animation, bb.animation); });
		}
	}
	for (const [name, va] of Object.entries(a.frontend.synthetic || {})) {
		if (typeof va !== 'object' || !b.frontend.synthetic) continue;
		for (const [vk, ra] of Object.entries(va)) {
			const rb = b.frontend.synthetic?.[name]?.[vk]; const P = `frontend.synthetic[${name}].${vk}`;
			if (!rb) { diffs.push(P + ' missing'); continue; }
			cmp(P + '.dom', normTree(ra.dom), normTree(rb.dom)); cmpStyles(P + '.styles', ra.styles, rb.styles); cmpAnim(P + '.animation', ra.animation, rb.animation); cmpErrors(P + '.console', ra.consoleErrors, rb.consoleErrors);
		}
	}
}
/* admin */
if (a.admin?.dashboard && b.admin?.dashboard) {
	cmp('admin.pluginsRow.actions', a.admin.pluginsRow?.actions, b.admin.pluginsRow?.actions);
	cmp('admin.cptList(columns,submenu,menuTitle,copyFn)', [a.admin.cptList?.columns, a.admin.cptList?.submenu, a.admin.cptList?.menuTitle, a.admin.cptList?.copyFn], [b.admin.cptList?.columns, b.admin.cptList?.submenu, b.admin.cptList?.menuTitle, b.admin.cptList?.copyFn]);
	for (const r of Object.keys(a.admin.dashboard)) { const x = a.admin.dashboard[r], y = b.admin.dashboard[r] || {}; cmp(`admin.dashboard[${r}].nav`, [x.navItems, x.activeNav], [y.navItems, y.activeNav]); cmp(`admin.dashboard[${r}].headings`, x.headings, y.headings); cmp(`admin.dashboard[${r}].styles`, [x.mainStyle, x.headerStyle], [y.mainStyle, y.headerStyle]); }
	cmp('admin.cptNew.blocks/templateLock', [a.admin.cptNew?.blocks, a.admin.cptNew?.templateLock], [b.admin.cptNew?.blocks, b.admin.cptNew?.templateLock]);
	cmpErrors('admin.console', a.admin.consoleErrors, b.admin.consoleErrors);
}

console.log(`NOTES (${notes.length}, timing-dependent, informational):`); notes.slice(0, 40).forEach((n) => console.log('  - ' + n)); if (notes.length > 40) console.log(`  … ${notes.length - 40} more`);
console.log(`\nDIFFS (${diffs.length}):`); diffs.forEach((d) => console.log('  * ' + d));
console.log(diffs.length ? '\nRESULT: DIFFERENCES FOUND — review screenshots side by side.' : '\nRESULT: no differences in checked fields.');
process.exit(diffs.length ? 1 : 0);
