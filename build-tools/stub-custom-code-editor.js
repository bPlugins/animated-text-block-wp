/**
 * Build-time stand-in for bpl-tools `Components/CustomCodeEditor`.
 *
 * The bpl-tools Components barrel exports the Ace-based code editor, so importing any
 * component from the barrel bundled Ace, its HTML snippets and htmlhint (which contain
 * remote URL strings such as a cdnjs html5shiv link) into the editor script. This plugin
 * never renders the code editor, so webpack.config.js swaps the module for this empty component.
 */
const CustomCodeEditor = () => null;

export default CustomCodeEditor;
