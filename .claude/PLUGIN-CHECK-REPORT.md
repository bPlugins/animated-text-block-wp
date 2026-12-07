# Plugin Check report: Animated Text Block

Date: 2026-12-06. Tool: [Plugin Check](https://wordpress.org/plugins/plugin-check/) 2.2.0 (WP-CLI `wp plugin check`), default checks; static checks plus runtime checks (`--require=plugin-check/cli.php`) plus `--include-experimental` on the release package.

## 1. First run (dev folder, before fixes): 11 findings

| Type | Code | File | Kind |
|---|---|---|---|
| ERROR | compressed_files | `animated-text-block(old).zip`, `animated-text-block.zip`, `src/utils/proModal.zip` | dev-only files |
| ERROR | badly_named_files | `animated-text-block(old).zip` | dev-only file |
| ERROR | hidden_files | `.eslintrc.js` | dev-only file |
| WARNING | hidden_files | `.gitignore` | dev-only file |
| WARNING | ai_instruction_directory | `.claude` | dev-only folder |
| WARNING | PrefixAllGlobals.NonPrefixedFunctionFound | `plugin.php:285` `atbpluginActionLinks` | code |
| WARNING | PrefixAllGlobals.NonPrefixedFunctionFound | `uninstall.php:18` `atb_uninstall_delete_site_data` | code |
| WARNING | PrefixAllGlobals.NonPrefixedVariableFound | `uninstall.php:50,56` `$atb_site_ids`, `$atb_site_id` | code |

Plugin Check detects the prefix `animated_text` for this plugin (`atb` is shorter than it accepts).

## 2. Fixes

- `plugin.php`: `atbpluginActionLinks()` renamed to `animated_text_block_plugin_action_links()` (definition and its `add_filter` call; nothing else references it). The action link output is unchanged.
- `uninstall.php`: `atb_uninstall_delete_site_data()` → `animated_text_block_uninstall_delete_site_data()`, `$atb_site_ids` → `$animated_text_block_site_ids`, `$atb_site_id` → `$animated_text_block_site_id`. The logic is unchanged.
- New `.distignore`: keeps `.git`, `.github`, `.claude`, `node_modules`, `.distignore`, `.gitignore`, `.eslintrc.js`, `readme.md`, `*.zip`, `*.map`, `*.stackdump` out of the release package. The dev files themselves were not deleted (they are the developer's files). `src/`, `dashboard/`, `build-tools/`, `package.json` and `webpack.config.js` stay in the package (source of the compiled `build/`).
- No `build/` file changed (no JS/CSS change).

## 3. Result after the fixes

| Run | Result |
|---|---|
| Release package (folder staged from `.distignore`, 106 files), all checks | **No errors found** |
| Release package, `--include-experimental` | **No errors found** |
| Installed plugin, runtime checks (performance, security, general, accessibility) | **No errors found** |
| Dev folder | Only the dev-only files listed above (zips, `.eslintrc.js`, `.gitignore`, `.distignore`, `.claude`); none of them is in the release package |

## 4. No style, functionality or old-user change: evidence

- PHP lint (PHP 8.2) clean on both files.
- UI baseline (`.claude/baseline/capture.cjs` + `compare.cjs`): 1 JSON difference, the plugins-page row now has Plugin Check's own "Check this plugin" link (added by the Plugin Check plugin, not by ATB). ATB's own links (Deactivate, Upgrade to Pro: text, URL, style, target) are identical. Everything else matched; the remaining notes are animation timing. Screenshots: differences only inside the animated text and the dashboard's animated logo (known noise); inspector screenshots checked side by side, identical.
- Frontend HTML (logged out) of pages 5 and 241: byte-identical before/after.
- debug.log: no new lines from the plugin.
- bpl-tools untouched. No version bump, commit or zip.
