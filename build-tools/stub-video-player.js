/**
 * Build-time stand-in for bpl-tools `Admin/Overview/VideoPlayer`.
 *
 * The dashboard's Welcome page renders that player only when the plugin sets a video in
 * `media.video`, and this plugin sets none. The real component includes a YouTube embed
 * iframe, so webpack.config.js swaps the module for this empty component and no YouTube
 * code ships in build/.
 */
const VideoPlayer = () => null;

export default VideoPlayer;
