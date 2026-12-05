<?php
/**
 * Runs when the plugin is deleted from Plugins > Installed Plugins (WordPress loads this file instead of the plugin).
 *
 * 1. Sends the bundled SDK's uninstall event, only for sites that opted in to tracking (what its uninstall hook did).
 * 2. Deletes the plugin's data only when "Delete plugin data on uninstall" is turned on in Dashboard > Settings.
 *    Nothing is deleted when the setting is off (the default), so existing users keep their data as before.
 *
 * @package AnimatedTextBlock
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

/**
 * Send the SDK uninstall event (opted-in sites only; the SDK checks the opt-in itself). Never breaks the uninstall.
 */
function atb_uninstall_send_event() {
	if ( version_compare( PHP_VERSION, '7.1', '<' ) ) {
		return; // The SDK needs PHP 7.1 (the plugin itself does not load below 7.1 either).
	}
	try {
		if ( ! class_exists( 'FSActivate' ) ) {
			$atb_sdk = __DIR__ . '/vendor/freemius-lite/require.php';
			if ( ! file_exists( $atb_sdk ) || class_exists( 'FS_Lite' ) ) {
				return;
			}
			require_once $atb_sdk;
		}
		if ( ! method_exists( 'FSActivate', 'uninstall_event' ) ) {
			return; // Another plugin loaded an older SDK copy without this method.
		}
		$atb_sdk_config   = (object) array(
			'id'   => '17879',
			'slug' => 'animated-text-block',
			'type' => 'plugin',
		);
		$atb_sdk_instance = new FSActivate( $atb_sdk_config, __DIR__ . '/plugin.php' );
		$atb_sdk_instance->uninstall_event();
	} catch ( \Throwable $e ) {
		return; // Telemetry must never stop the plugin from being deleted.
	}
}

/**
 * Delete this plugin's data on the current site.
 */
function atb_uninstall_delete_site_data() {
	if ( ! get_option( 'atbDeleteDataOnUninstall', false ) ) {
		return;
	}

	// Saved shortcodes (custom post type "animated-text-block"), with their meta and revisions.
	// Every status, including trash and auto-draft (which 'any' would skip).
	$atb_post_ids = get_posts(
		array(
			'post_type'   => 'animated-text-block',
			'post_status' => array_keys( get_post_stati() ),
			'numberposts' => -1,
			'fields'      => 'ids',
		)
	);
	foreach ( $atb_post_ids as $atb_post_id ) {
		wp_delete_post( $atb_post_id, true );
	}

	// Plugin options, and the SDK options that belong to this plugin only.
	$atb_options = array(
		'atbDeleteDataOnUninstall',
		'animated-text-block-opt_in',
		'animated-text-block-info-check',
		'animated-text-block-marketing-allowed',
		'animated-text-block-redirect',
	);
	foreach ( $atb_options as $atb_option ) {
		delete_option( $atb_option );
	}

	// The SDK stores all bPlugins products in one option: remove only this plugin's entries from it.
	$atb_accounts = get_option( 'fs_lite_accounts' );
	if ( is_array( $atb_accounts ) ) {
		foreach ( array( 'plugin_data', 'sites', 'admin_notices' ) as $atb_key ) {
			if ( isset( $atb_accounts[ $atb_key ] ) && is_array( $atb_accounts[ $atb_key ] ) ) {
				unset( $atb_accounts[ $atb_key ]['animated-text-block'] );
			}
		}
		update_option( 'fs_lite_accounts', $atb_accounts );
	}
}

atb_uninstall_send_event();

// The Pro version uses the same post type and options: keep the data while it is installed.
if ( ! file_exists( WP_PLUGIN_DIR . '/animated-text-block-pro/plugin.php' ) ) {
	if ( is_multisite() ) {
		$atb_site_ids = get_sites(
			array(
				'fields' => 'ids',
				'number' => 0,
			)
		);
		foreach ( $atb_site_ids as $atb_site_id ) {
			switch_to_blog( $atb_site_id );
			atb_uninstall_delete_site_data();
			restore_current_blog();
		}
	} else {
		atb_uninstall_delete_site_data();
	}
}
