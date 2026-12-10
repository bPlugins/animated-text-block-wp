<?php
/**
 * Runs when the plugin is deleted from Plugins > Installed Plugins (WordPress loads this file instead of the plugin).
 *
 * Deletes the plugin's data only when "Delete plugin data on uninstall" is turned on in Dashboard > Settings.
 * Nothing is deleted when the setting is off (the default), so existing users keep their data as before.
 *
 * @package AnimatedTextBlock
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

/**
 * Delete this plugin's data on the current site.
 */
function animated_text_block_uninstall_delete_site_data() {
	// The setting was stored as 'atbDeleteDataOnUninstall' up to 1.2.9; that value counts until it is saved again.
	if ( ! get_option( 'animated_text_block_delete_data_on_uninstall', get_option( 'atbDeleteDataOnUninstall', false ) ) ) {
		return;
	}

	// Saved shortcodes (custom post type "animated-text-block"), with their meta and revisions.
	// Every status, including trash and auto-draft (which 'any' would skip).
	$animated_text_block_post_ids = get_posts(
		array(
			'post_type'   => 'animated-text-block',
			'post_status' => array_keys( get_post_stati() ),
			'numberposts' => -1,
			'fields'      => 'ids',
		)
	);
	foreach ( $animated_text_block_post_ids as $animated_text_block_post_id ) {
		wp_delete_post( $animated_text_block_post_id, true );
	}

	// Plugin options.
	$animated_text_block_options = array(
		'animated_text_block_delete_data_on_uninstall',
		'atbDeleteDataOnUninstall',
		'animated_text_block_google_fonts',
	);
	foreach ( $animated_text_block_options as $animated_text_block_option ) {
		delete_option( $animated_text_block_option );
	}
}

// The Pro version uses the same post type and options: keep the data while it is installed.
// get_plugins() lists the installed plugins by basename, wherever the plugins directory is (symlinks included).
if ( ! function_exists( 'get_plugins' ) ) {
	require_once ABSPATH . 'wp-admin/includes/plugin.php';
}
if ( ! array_key_exists( 'animated-text-block-pro/plugin.php', get_plugins() ) ) {
	if ( is_multisite() ) {
		$animated_text_block_site_ids = get_sites(
			array(
				'fields' => 'ids',
				'number' => 0,
			)
		);
		foreach ( $animated_text_block_site_ids as $animated_text_block_site_id ) {
			switch_to_blog( $animated_text_block_site_id );
			animated_text_block_uninstall_delete_site_data();
			restore_current_blog();
		}
	} else {
		animated_text_block_uninstall_delete_site_data();
	}
}
