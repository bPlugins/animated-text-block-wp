import './post.scss';

// Shortcode column of the Animated Text list (plugin.php animatedTextManageCustomColumns): clicking the shortcode copies it.
// Bound here (no inline onclick, no global function); ids use this plugin's prefix: animated-text-block-shortcode-{post id}.
const animatedTextBlockCopyShortcode = (id) => {
  const wrap = document.getElementById('animated-text-block-shortcode-' + id);
  const input = wrap && wrap.querySelector('input');
  const tooltip = wrap && wrap.querySelector('.tooltip');
  if (!input || !tooltip) {
    return;
  }

  // Select the text field and copy it
  input.select();
  input.setSelectionRange(0, 99999); // For mobile devices
  document.execCommand('copy');

  tooltip.textContent = 'Copied Successfully!';
};

document.addEventListener('click', (event) => {
  const input = event.target.closest && event.target.closest('.bPlAdminShortcode input[data-animated-text-block-id]');
  if (input) {
    animatedTextBlockCopyShortcode(input.dataset.animatedTextBlockId);
  }
});
