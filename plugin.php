<?php

/**
 * Plugin Name: Animated Text Block
 * Description: Apply animation on any text.
 * Version: 1.3.1
 * Requires at least: 6.5
 * Requires PHP: 7.1
 * Author: bPlugins
 * Author URI: https://bplugins.com
 * License: GPLv3 or later
 * License URI: https://www.gnu.org/licenses/gpl-3.0.html
 * Text Domain: animated-text-block
 */

// ABS PATH
if (! defined('ABSPATH')) {
	exit;
}

// Requires PHP 7.1+: on an older PHP, show an admin notice and load nothing else (no fatal error).
if (version_compare(PHP_VERSION, '7.1', '<')) {
	add_action('admin_notices', function () {
		if (! current_user_can('activate_plugins')) {
			return;
		}
		echo '<div class="notice notice-error"><p>' . esc_html(sprintf(
			/* translators: 1: required PHP version, 2: current PHP version */
			__('Animated Text Block requires PHP %1$s or higher. Your server is running PHP %2$s, so the plugin is not loaded. Please update PHP.', 'animated-text-block'),
			'7.1',
			PHP_VERSION
		)) . '</p></div>';
	});
	return;
}

// When Animated Text Block Pro is active it replaces this free plugin, so the free code does not load.
if (! (in_array('animated-text-block-pro/plugin.php', (array) get_option('active_plugins', []), true) || (is_multisite() && array_key_exists('animated-text-block-pro/plugin.php', (array) get_site_option('active_sitewide_plugins', []))))) {
	define('ANIMATED_TEXT_BLOCK_VERSION', '1.3.1');
	define('ANIMATED_TEXT_BLOCK_DIR_URL', plugin_dir_url(__FILE__));
	define('ANIMATED_TEXT_BLOCK_DIR_PATH', plugin_dir_path(__FILE__));


	// ... Your plugin's main file logic ...


	// Declared directly (no class_exists() wrapper): the name carries this plugin's prefix, and the Pro plugin uses its own class (ATBPlugin).
	class Animated_Text_Block_Plugin
	{

		public function __construct()
		{
			add_action('enqueue_block_assets', [$this, 'enqueueBlockAssets']);
			add_action('init', [$this, 'onInit']);

			// sub menu function hooks
			add_action('admin_menu', [$this, 'addSubmenu']);
			add_action('admin_enqueue_scripts', [$this, 'adminEnqueueScripts']);

			// dashboard settings (delete data on uninstall)
			add_action('wp_ajax_animated_text_block_save_uninstall_option', [$this, 'saveUninstallOption']);

			// Google Fonts setting (off by default): first value, dashboard toggle, and the flag for the editor/view scripts
			add_action('init', [$this, 'maybeAddGoogleFontsOption'], 5);
			add_action('wp_ajax_animated_text_block_save_google_fonts', [$this, 'saveGoogleFonts']);
			add_action('enqueue_block_editor_assets', [$this, 'printEditorGoogleFonts']);

			// Post Type function hooks 
			add_action('init', array($this, 'registerPostType'));

			// shortcode type function hooks 
			add_shortcode('animated-text', [$this, 'renderShortcode']);

			//manage column 
			add_filter('manage_animated-text-block_posts_columns', [$this, 'animatedTextManageColumns'], 10);

			// Custom manage column 
			add_action('manage_animated-text-block_posts_custom_column', [$this, 'animatedTextManageCustomColumns'], 10, 2);
		}

		//manage column
		function animatedTextManageColumns($defaults)
		{
			unset($defaults['date']);
			$defaults['shortcode'] = __('ShortCode', 'animated-text-block');
			$defaults['date'] = __('Date', 'animated-text-block');
			return $defaults;
		}

		// custom manage column
		function animatedTextManageCustomColumns($column_name, $post_ID)
		{
			if ($column_name == 'shortcode') {
				echo '<div class="bPlAdminShortcode" id="animated-text-block-shortcode-' . esc_attr($post_ID) . '">
			 <input value="[animated-text id=' . esc_attr($post_ID) . ']" data-animated-text-block-id="' . esc_attr($post_ID) . '" readonly>
			 <span class="tooltip">' . esc_html__('Copy To Clipboard', 'animated-text-block') . '</span>
		 </div>';
			}
		}

		public function renderShortcode($atts)
		{
			$atts = shortcode_atts(['id' => 0], $atts, 'animated-text');
			$post_id = absint($atts['id']);
			$post = $post_id ? get_post($post_id) : null;

			// Only render this plugin's own shortcode posts, never content of other post types
			if (!$post || 'animated-text-block' !== $post->post_type) {
				return '';
			}
			if (post_password_required($post)) {
				return get_the_password_form($post);
			}
			switch ($post->post_status) {
				case 'publish':
					if (!$this->canReadPublishedPost($post)) {
						return '';
					}
					return $this->displayContent($post);
				case 'private':
					if (current_user_can('read_post', $post_id)) {
						return $this->displayContent($post);
					}
					return '';
				case 'draft':
				case 'pending':
				case 'future':
					if (current_user_can('edit_post', $post_id)) {
						return $this->displayContent($post);
					}
					return '';
				default:
					return '';
			}
		}

		// Honor per-post read restrictions from other plugins (map_meta_cap / user_has_cap) without
		// locking out logged-out visitors, who never hold the base 'read' capability
		private function canReadPublishedPost($post)
		{
			if (current_user_can('read_post', $post->ID)) {
				return true;
			}

			$readCap = get_post_type_object($post->post_type)->cap->read;
			if (current_user_can($readCap)) {
				// The user can read in general but was refused this post, so a restriction applies
				return false;
			}

			// No 'read' cap (e.g. logged out): allow only when read_post maps to nothing stricter than 'read'
			return [$readCap] === map_meta_cap('read_post', get_current_user_id(), $post->ID);
		}

		// Renders only the post's first Animated Text block (posts made from the CPT template start with it), never other blocks
		public function displayContent($post)
		{
			foreach (parse_blocks($post->post_content) as $block) {
				if (isset($block['blockName']) && 'atb/animated-text' === $block['blockName']) {
					return render_block($block);
				}
			}
			return '';
		}


		// Custom Post Type function calls
		function registerPostType()
		{

			$menuIcon = "<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 195 195' fill='#fff'><path fill='#fff' d='M40.4 53.2C25.6 64.3 17.9 79.5 17.9 97.5C17.9 104.9 18.4 108.5 20.5 114.5C24.2 125.7 30.6 134.4 40.5 141.9L43.5 144.2L39 143.5C12.7 139.2 -5.1 112.1 1.5 86.5C5.9 69.8 19.7 55.9 35.7 52.1C42.5 50.5 43.6 50.7 40.4 53.2Z' /><path fill='#fff' d='M65.4 53.2C50.6 64.3 42.9 79.5 42.9 97.5C42.9 104.9 43.4 108.5 45.5 114.5C49.2 125.7 55.6 134.4 65.5 141.9L68.5 144.2L64 143.5C37.7 139.2 19.9 112.1 26.5 86.5C30.9 69.8 44.7 55.9 60.7 52.1C67.5 50.5 68.6 50.7 65.4 53.2Z' /><path fill='#fff' d='M91.4 53.2C76.6 64.3 68.9 79.5 68.9 97.5C68.9 104.9 69.4 108.5 71.5 114.5C75.2 125.7 81.6 134.4 91.5 141.9L94.5 144.2L90 143.5C63.7 139.2 45.9 112.1 52.5 86.5C56.9 69.8 70.7 55.9 86.7 52.1C93.5 50.5 94.6 50.7 91.4 53.2Z' /><path fill='#fff' d='M116.4 53.2C101.6 64.3 93.9 79.5 93.9 97.5C93.9 104.9 94.4 108.5 96.5 114.5C100.2 125.7 106.6 134.4 116.5 141.9L119.5 144.2L115 143.5C88.7 139.2 70.9 112.1 77.5 86.5C81.9 69.8 95.7 55.9 111.7 52.1C118.5 50.5 119.6 50.7 116.4 53.2Z' /><path fill='#fff' d='M161.9 52.9C177.8 57.8 190.5 71.8 193.9 87.8C199.9 116.6 177.8 144.1 148.7 144C134.9 143.9 124.9 139.9 115.4 130.5C96.7 111.9 96.7 83 115.4 64.5C121.7 58.3 128.2 54.5 136 52.4C142.9 50.5 154.9 50.7 161.9 52.9Z' /></svg>";

			register_post_type(
				'animated-text-block',
				array(
					'label' => __('Animated Text', 'animated-text-block'),
					'labels' => [
						'name' => __('Animated Text', 'animated-text-block'),
						'singular_name' => __('Animated Text', 'animated-text-block'),
						'menu_name' => __('Animated Text', 'animated-text-block'),
						'all_items' => __('ShortCode Generator', 'animated-text-block'),
						'add_new' => __('Add New ShortCode', 'animated-text-block'),
						'add_new_item' => __('Add New ShortCode', 'animated-text-block'),
						'edit_item' => __('Edit Animated', 'animated-text-block'),
						'not_found' => __('There is no please add one', 'animated-text-block'),
						'item_published' => __('Published', 'animated-text-block'),
						'item_updated' => __('Updated', 'animated-text-block')
					],
					'public' => false,
					'show_ui' => true,
					'show_in_rest' => true,
					'menu_icon' =>  'data:image/svg+xml;base64,' . base64_encode($menuIcon),
					// New posts start with the Animated Text block; not locked, so other blocks can be added too
					'template' => [['atb/animated-text']],
				)
			);
		}



		function enqueueBlockAssets()
		{
			wp_register_style('animated-text-block-animate', ANIMATED_TEXT_BLOCK_DIR_URL . 'public/css/animate.min.css', [], ANIMATED_TEXT_BLOCK_VERSION);
			wp_register_script('animated-text-block-textillate', ANIMATED_TEXT_BLOCK_DIR_URL . 'public/js/jquery.textillate.min.js', ['jquery'], ANIMATED_TEXT_BLOCK_VERSION, true);
		}

		function onInit()
		{
			register_block_type(__DIR__ . '/build');

			// The handle WordPress gives the block's editor script (from the block name atb/animated-text)
			wp_set_script_translations('atb-animated-text-editor-script', 'animated-text-block', ANIMATED_TEXT_BLOCK_DIR_PATH . 'languages');

			// The frontend script builds the block CSS too, so it needs the Google Fonts flag (never the settings URL)
			wp_add_inline_script('atb-animated-text-view-script', 'window.animatedTextBlockGoogleFonts = ' . wp_json_encode(['enabled' => self::googleFonts()]) . ';', 'before');
		}

		// Whether fonts chosen in the block's Typography load from Google (fonts.googleapis.com). Off unless an administrator turned it on.
		public static function googleFonts()
		{
			return (bool) get_option('animated_text_block_google_fonts', false);
		}

		// Runs until the option exists, i.e. once per site. A new site starts with Google Fonts off.
		// A site that used this plugin before the setting existed and already shows a Google font in an
		// Animated Text block keeps it on, so its pages look the same after the update. The setting can be changed in Settings.
		function maybeAddGoogleFontsOption()
		{
			if (null !== get_option('animated_text_block_google_fonts', null)) {
				return;
			}

			add_option('animated_text_block_google_fonts', $this->siteShowsGoogleFont() ? 1 : 0);
		}

		// True when a saved Animated Text block (post, page, shortcode, pattern, template or block widget) loads a Google font
		private function siteShowsGoogleFont()
		{
			global $wpdb;

			// One-time scan for the first value of the setting; only IDs of posts that contain the block are read.
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
			$ids = $wpdb->get_col($wpdb->prepare("SELECT ID FROM {$wpdb->posts} WHERE post_type <> 'revision' AND post_status NOT IN ('trash', 'auto-draft') AND post_content LIKE %s", '%' . $wpdb->esc_like('<!-- wp:atb/animated-text') . '%'));

			foreach ($ids as $id) {
				$post = get_post($id);
				if ($post && $this->blocksShowGoogleFont(parse_blocks($post->post_content))) {
					return true;
				}
			}

			foreach ((array) get_option('widget_block', []) as $widget) {
				if (is_array($widget) && !empty($widget['content']) && is_string($widget['content']) && $this->blocksShowGoogleFont(parse_blocks($widget['content']))) {
					return true;
				}
			}

			return false;
		}

		// Same test as bpl-tools getTypoCSS(): only the block's main Typography prints a Google Fonts import,
		// when a family other than Default is chosen and "Load Google Font" was not turned off
		private function blocksShowGoogleFont($blocks)
		{
			foreach ((array) $blocks as $block) {
				if (isset($block['blockName']) && 'atb/animated-text' === $block['blockName']) {
					$typo = $block['attrs']['typography'] ?? [];
					$family = is_array($typo) ? ($typo['fontFamily'] ?? '') : '';

					if (is_string($family) && '' !== $family && 'Default' !== $family && false !== ($typo['isUploadFont'] ?? true)) {
						return true;
					}
				}

				if (!empty($block['innerBlocks']) && $this->blocksShowGoogleFont($block['innerBlocks'])) {
					return true;
				}
			}

			return false;
		}

		// Editor flag, printed before the block's editor script. The settings URL only for users who can change the setting.
		function printEditorGoogleFonts()
		{
			$enabled = self::googleFonts();

			wp_add_inline_script('atb-animated-text-editor-script', 'window.animatedTextBlockGoogleFonts = ' . wp_json_encode([
				'enabled' => $enabled,
				'settingsUrl' => !$enabled && current_user_can('manage_options') ? admin_url('edit.php?post_type=animated-text-block&page=atb_demo_page#/settings') : '',
			]) . ';', 'before');
		}

		// Saves the dashboard "Load Google Fonts" toggle. Contract like the uninstall toggle: $_POST['nonce'] and $_POST['enabled'].
		function saveGoogleFonts()
		{
			$nonce = sanitize_text_field(wp_unslash($_POST['nonce'] ?? ''));

			if (!wp_verify_nonce($nonce, 'animated_text_block_save_google_fonts')) {
				wp_send_json_error(['message' => __('Invalid security token.', 'animated-text-block')], 403);
			}

			if (!current_user_can('manage_options')) {
				wp_send_json_error(['message' => __('You do not have permission to perform this action.', 'animated-text-block')], 403);
			}

			$raw_enabled = isset($_POST['enabled']) ? sanitize_text_field(wp_unslash($_POST['enabled'])) : '';
			$enabled     = ('true' === $raw_enabled || '1' === $raw_enabled);

			update_option('animated_text_block_google_fonts', $enabled ? 1 : 0);

			wp_send_json_success([
				'enabled' => $enabled,
				'message' => $enabled
					? __('Google Fonts are on. Fonts chosen in the block now load from Google.', 'animated-text-block')
					: __('Google Fonts are off. Nothing is loaded from Google.', 'animated-text-block'),
			]);
		}

		function addSubmenu()
		{
			add_submenu_page(
				'edit.php?post_type=animated-text-block',
				__('Demo Page', 'animated-text-block'),
				__('Help & Demos', 'animated-text-block'),
				'manage_options',
				'atb_demo_page',
				[$this, 'renderDemoPage']
			);
		}

		function renderDemoPage() {
			?>
			<div 
				id="atbDashboard"
				data-info="<?php echo esc_attr(wp_json_encode([
					'version'=>ANIMATED_TEXT_BLOCK_VERSION,
					'adminUrl' => admin_url(),
					'pluginUrl' => ANIMATED_TEXT_BLOCK_DIR_URL,
					// Saved as 'atbDeleteDataOnUninstall' up to 1.2.9: that value is used until the setting is saved again.
					'deleteDataOnUninstall' => (bool) get_option( 'animated_text_block_delete_data_on_uninstall', get_option( 'atbDeleteDataOnUninstall', false ) ),
					'uninstallNonce' => wp_create_nonce( 'animated_text_block_save_uninstall_option' ),
					'googleFonts' => self::googleFonts(),
					'googleFontsNonce' => wp_create_nonce( 'animated_text_block_save_google_fonts' )
					]))?>"
					>
			</div>
			<?php
		}

		// Persist the dashboard "delete data on uninstall" toggle.
		// Contract matches bpl-tools/Admin/Settings: reads $_POST['nonce'] and $_POST['enabled'].
		function saveUninstallOption() {
			$nonce = sanitize_text_field( wp_unslash( $_POST['nonce'] ?? '' ) );

			if ( ! wp_verify_nonce( $nonce, 'animated_text_block_save_uninstall_option' ) ) {
				wp_send_json_error( [ 'message' => __( 'Invalid security token.', 'animated-text-block' ) ], 403 );
			}

			if ( ! current_user_can( 'manage_options' ) ) {
				wp_send_json_error( [ 'message' => __( 'You do not have permission to perform this action.', 'animated-text-block' ) ], 403 );
			}

			$raw_enabled = isset( $_POST['enabled'] ) ? sanitize_text_field( wp_unslash( $_POST['enabled'] ) ) : '';
			$enabled     = ( 'true' === $raw_enabled || '1' === $raw_enabled );

			update_option( 'animated_text_block_delete_data_on_uninstall', $enabled );
			// Up to 1.2.9 the setting was stored as 'atbDeleteDataOnUninstall'; it now lives in the option above.
			delete_option( 'atbDeleteDataOnUninstall' );

			wp_send_json_success( [
				'enabled' => $enabled,
				'message' => $enabled
					? __( 'Data deletion enabled.', 'animated-text-block' )
					: __( 'Data will be preserved on uninstall.', 'animated-text-block' ),
			] );
		}

		function adminEnqueueScripts()
		{
			$screen = get_current_screen();

			if (isset($screen->post_type) && $screen->post_type === 'animated-text-block') {
				// dashboard shortcode copy function
				wp_enqueue_style('animated-text-block-shortcode', ANIMATED_TEXT_BLOCK_DIR_URL . 'build/shortcode-style.css', [], ANIMATED_TEXT_BLOCK_VERSION);
				wp_enqueue_script('animated-text-block-shortcode', ANIMATED_TEXT_BLOCK_DIR_URL . 'build/shortcode-js.js', [], ANIMATED_TEXT_BLOCK_VERSION, true);
			}

			// live frontend preview in dashboard
			wp_register_script('animated-text-block-view', ANIMATED_TEXT_BLOCK_DIR_URL . 'build/view.js', ['react', 'react-dom'], ANIMATED_TEXT_BLOCK_VERSION, true);
			wp_register_style('animated-text-block-font-awesome', ANIMATED_TEXT_BLOCK_DIR_URL . 'assets/css/font-awesome.min.css', [], ANIMATED_TEXT_BLOCK_VERSION);
			wp_register_style('animated-text-block-view', ANIMATED_TEXT_BLOCK_DIR_URL . 'build/view.css', ['animated-text-block-font-awesome'], ANIMATED_TEXT_BLOCK_VERSION);

			if (isset($screen->base) && in_array($screen->base, ['animated-text-block_page_atb_demo_page'], true)) {
				wp_enqueue_style('animated-text-block-dashboard', ANIMATED_TEXT_BLOCK_DIR_URL . 'build/dashboard.css', ['animated-text-block-view'], ANIMATED_TEXT_BLOCK_VERSION);
				wp_enqueue_script('animated-text-block-dashboard', ANIMATED_TEXT_BLOCK_DIR_URL . 'build/dashboard.js', ['react', 'wp-api', 'react-dom', 'wp-components', 'wp-util'], ANIMATED_TEXT_BLOCK_VERSION, true);
				wp_set_script_translations('animated-text-block-dashboard', 'animated-text-block', ANIMATED_TEXT_BLOCK_DIR_PATH . 'languages');
			}
		}
	}
	new Animated_Text_Block_Plugin();
	function animated_text_block_plugin_action_links( $links, $file ) {
    if ( plugin_basename( __FILE__ ) === $file ) {
        $goProLink = 'https://bplugins.com/products/animated-text-block/pricing/?utm_source=admin&utm_medium=plugins';

        $linkText = __( 'Upgrade to Pro', 'animated-text-block' );

        $links['animated-text-block-go-pro'] = sprintf(
            '<a href="%s" target="_blank" rel="noopener noreferrer">%s</a>',
            esc_url( $goProLink ),
            esc_html( $linkText )
        );
    }

    return $links;
}

add_filter( 'plugin_action_links_' . plugin_basename( __FILE__ ), 'animated_text_block_plugin_action_links', 10, 2 );

	
}