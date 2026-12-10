import product from './product-17879.json';

const slug = "animated-text-block";

// Pro-only features: the Pro plan rows the free plan does not have, the same rule the Feature Comparison page uses
const planFeatures = (name) => (product.plans.find((plan) => name === plan.name)?.features || []).map((feature) => feature.title);
const proOnlyFeatures = planFeatures('pro').filter((title) => !planFeatures('free').includes(title));


export const dashboardInfo = (info) => {
    const { version, adminUrl, pluginUrl = '', googleFonts = false, googleFontsNonce = '' } = info;

 

    return {
        name: `Animated Text Block`,
        displayName: `Animated Text Block - Add Typing and Looping Text Effects`,
        description:
            "Animated Text Block is a dynamic and customizable plugin that brings to your website content to life with stunning text animations. Easily create eye-catching headlines, catchy slogans, or dynamic messages with powerful animation controls, multiple themes, and unique effects. Perfect for grabbing attention and enhancing user engagement on your WordPress site.",
        slug,
        version,
  
        media: {
            // Bundled with the plugin, so the dashboard loads no remote media: logo.png is the same animated icon browsers got from
            // ps.w.org/animated-text-block/assets/icon-128x128.png, the thumbnail is the bplugins.com product image.
            // (The remote "banner" entry was dropped: no dashboard component displays it.)
            logo: `${pluginUrl}assets/images/logo.png`,
            thumbnail: `${pluginUrl}assets/images/${slug}.png`,
            // proThumbnail: `https://bplugins.com/wp-content/themes/b-technologies/assets/images/products/${slug}-pro.png`,
            // video: 'https://youtu.be/n3B4SpbDS30',
            // isYoutube: true
        },
        pages: {
            org: `https://wordpress.org/plugins/${slug}/`,
            landing: `https://bplugins.com/products/${slug}/`,
            docs: `https://bplugins.com/docs/${slug}/`,
            pricing: `https://bplugins.com/products/${slug}/pricing`,
        },
        freemius: {
            product_id: 17879,
            plan_id: 29699,
            public_key: 'pk_64045f2c4e13c86dc40f805c6062b'
        },
        
        adminUrl,
        pluginUrl,
        googleFonts,
        googleFontsNonce,
        startButton: {
			label: 'Start Now',
			// adminUrl comes from admin_url() (ends with "/"), so the link works on subfolder installs too
			url: `${adminUrl}post-new.php?post_type=animated-text-block`
		}
    }
}

export const welcomeInfo = (adminUrl = '') => ({
    // Hero card keyword chips
    keywords: ['Wave Reveal', 'Zoom', 'Swaying', 'Looping'],
    keywordsLabel: 'Effects',

    // Getting Started tabbed steps
    gettingStarted: {
        tabs: [
            {
                key: 'gutenberg',
                label: 'Gutenberg',
                steps: [
                    {
                        num: 1,
                        title: 'Add the Block',
                        body: 'Open the block editor. Click <strong>+</strong> or type <strong>/Animated Text</strong>.',
                        link: { url: `${adminUrl}post-new.php`, label: 'Open Editor' },
                    },
                    {
                        num: 2,
                        title: 'Enter Your Text',
                        body: 'Add one or more sentences to animate one by one, with optional prefix/suffix.',
                    },
                    {
                        num: 3,
                        title: 'Pick a Theme',
                        body: 'Choose from <strong>4 animation styles</strong> (10 more in Pro) and pick the effects.',
                    },
                    {
                        num: 4,
                        title: 'Style & Publish',
                        body: 'Adjust fonts, colors, and styling, then publish.',
                    },
                ],
            },
            {
                key: 'shortcode',
                label: 'Shortcode',
                steps: [
                    {
                        num: 1,
                        title: 'Create an Animated Text',
                        body: 'Go to <strong>Animated Text</strong> in your admin menu and click <strong>Add New</strong>.',
                        link: { url: `${adminUrl}post-new.php?post_type=animated-text-block`, label: 'Add New' },
                    },
                    {
                        num: 2,
                        title: 'Build & Publish',
                        body: 'Configure your animation and <strong>Publish</strong> the post.',
                    },
                    {
                        num: 3,
                        title: 'Copy the Shortcode',
                        body: 'Go to <strong>Animated Text -> All Items</strong> to find and copy the shortcode (e.g. <code>[animated-text id="123"]</code>).',
                        link: { url: `${adminUrl}edit.php?post_type=animated-text-block`, label: 'All Items' },
                    },
                    {
                        num: 4,
                        title: 'Paste & Display',
                        body: 'Paste the shortcode into any post, page, widget, or page builder layout.',
                    },
                ],
            },
            {
                key: 'elementor',
                label: 'Elementor',
                steps: [
                    {
                        num: 1,
                        title: 'Create an Animated Text',
                        body: 'Go to <strong>Animated Text -> Add New</strong> to build and publish, then copy its shortcode.',
                        link: { url: `${adminUrl}post-new.php?post_type=animated-text-block`, label: 'Add New' },
                    },
                    {
                        num: 2,
                        title: 'Edit with Elementor',
                        body: 'Open any post or page in the <strong>Elementor</strong> editor.',
                    },
                    {
                        num: 3,
                        title: 'Add Shortcode Widget',
                        body: 'Search for the <strong>Shortcode</strong> widget in the Elementor elements panel and drag it into your layout.',
                    },
                    {
                        num: 4,
                        title: 'Paste Shortcode',
                        body: 'Paste your shortcode (e.g., <code>[animated-text id="123"]</code>) into the widget input field and save your changes.',
                    },
                ],
            },
            {
                key: 'php',
                label: 'PHP',
                steps: [
                    {
                        num: 1,
                        title: 'Get the ID',
                        body: 'Go to <strong>Animated Text -> All Items</strong> and note the <strong>ID</strong> you want to embed.',
                        link: { url: `${adminUrl}edit.php?post_type=animated-text-block`, label: 'All Items' },
                    },
                    {
                        num: 2,
                        title: 'Copy PHP Function',
                        body: "Copy the WordPress <code>do_shortcode</code> function: <pre><code>&lt;?php echo do_shortcode('[animated-text id=\"YOUR_ID\"]'); ?&gt;</code></pre>",
                    },
                    {
                        num: 3,
                        title: 'Insert in Template',
                        body: 'Open your theme or template files (e.g., <code>single.php</code>, <code>page.php</code>) in an editor.',
                    },
                    {
                        num: 4,
                        title: 'Replace ID & Save',
                        body: 'Paste the code into your PHP file and replace <code>YOUR_ID</code> with the actual ID.',
                    },
                ],
            },
        ],
    },

    // Changelogs — each list item starts with <strong>Type:</strong> for badges
    changelogs: [
        {
  version: "1.3.1 - 10 Dec, 2026",
  type: "update",
  list: [
    "<strong>Changed:</strong> Google Fonts load only after an administrator turns on \"Load Google Fonts\" in Settings (off by default; sites that already showed a Google font start with it on).",
    "<strong>Improved:</strong> Wave Reveal, Zoom and Swaying run on new animation code written for this plugin (same look, smaller front-end script).",
    "<strong>Improved:</strong> Pricing and Feature Comparison use plan data bundled with the plugin (no request to the bPlugins server).",
    "<strong>Removed:</strong> Font Awesome (no screen used it) and other unused files and packages.",
    "<strong>Updated:</strong> Animate.css 4.1.1 (some Default-style In/Out effects move a little differently; Shake keeps working) and React Router 7.18.7.",
    "<strong>Improved:</strong> The Default style runs on new animation code written for this plugin instead of Textillate.js and Lettering.js (same look, no jQuery on the front end).",
    "<strong>Fixed:</strong> The free and Pro feature lists of the readme, Feature Comparison, Pricing and Welcome pages are the same and describe the free plugin correctly.",
    "<strong>Fixed:</strong> Pro styles are marked \"(Pro)\" on the Demos tab.",
    "<strong>Removed:</strong> The \"Delete plugin data on uninstall\" setting; deleting the plugin keeps its shortcodes and settings.",
    "<strong>Removed:</strong> The \"Our Plugins\" page.",
    "<strong>Improved:</strong> WordPress.org code cleanup (prefixed names, no Pro-edition code in the free dashboard).",
  ],
},
        {
  version: "1.3.0 - 07 Dec, 2026",
  type: "update",
  list: [
    "<strong>Removed:</strong> The Black Friday deal page, the promotional banner and the bundled Freemius SDK.",
    "<strong>Improved:</strong> Demos open on the demo site in a new tab, and buy buttons open the Freemius hosted checkout in a new tab.",
    "<strong>Improved:</strong> WordPress.org guideline fixes (prefixed asset handles, direct access protection, local dashboard images and fonts).",
    "<strong>Improved:</strong> Plugin code uses the animated_text_block prefix, and all admin and editor strings can be translated.",
    "<strong>Changed:</strong> No upgrade cards in the block settings; the Plugins screen link uses the normal WordPress colour.",
  ],
},
        {
  version: "1.2.9 - 02 Dec, 2026",
  type: "new",
  list: [
    "<strong>New:</strong> Added a Black Friday deal page with live sale prices; the promotional banner and plugin action link now open it.",
  ],
},
        {
  version: "1.2.8",
  type: "update",
  list: [
    "<strong>Update:</strong> Added Black Friday & Cyber Monday (BFCM) promotional banner.",
  ],
},


          {
            version: '1.2.7 - 27 Oct, 2026',
            type: 'fix',
            list: [
                '<strong>Security:</strong> Fixed missing authorization in [animated-text] shortcode that could expose content of other post types.'
            ]
        },

          {
            version: '1.2.6 - 25 Oct, 2026',
            type: 'new',
            list: [
                '<strong>New:</strong> Highlight style (Pro): 20 hand-drawn SVG shapes that draw themselves around your text, with solid or gradient colours, loop and position options.',
                '<strong>New:</strong> Text Scroll style (Pro): text lights up or unmasks line by line as you scroll, with 4 effects (vertical/horizontal highlight and mask).',
                '<strong>New:</strong> Modern Effects style (Pro): 7 effects (Blur In, Scramble, Shiny Sweep, Line Mask, Glitch, Rotating Words, Number Count-Up).',
                '<strong>New:</strong> Trigger & Playback panel (Pro): start on page load, scroll into view, hover, click or scroll scrub. Adds viewport offset, start delay, play once or every time, letter/word stagger, and pause when off-screen or when the tab is hidden.',
                '<strong>New:</strong> Replay animation button in the block toolbar and sidebar, plus live preview that replays the animation when a setting changes.',
                '<strong>Improved:</strong> GSAP updated to 3.15. Effect scripts load only on pages that use them.',
                '<strong>Improved:</strong> Replay now works in the editor for all 14 animation styles. Swaying, Axis Wave and Stretch Wave now animate only their own block.',
                '<strong>Improved:</strong> Equal 10px spacing between fields in the Animated Text Settings panel.'
            ]
        },

                  {
            version: '1.2.5 - 21 July, 2026',
            type: 'update',
            list: [
                '<strong>Update:</strong>Added a modern  dashboard layout.'
            ]
        },

                   {
            version: '1.2.4 - 21 Feb, 2026',
            type: 'update',
            list: [
                '<strong>Update:</strong>ProModal alert import from bpl-tools.',
                '<strong>Fix:</strong> Admin dashboard data set error issue fixed.'
            ]
        },
        {
            version: '1.2.3 - 14 Feb, 2026',
            type: 'update',
            list: [
                '<strong>Update:</strong> Dashboard menu item name set the rename.'
            ]
        },
        {
            version: '1.2.2 - 14 Feb, 2026',
            type: 'new',
            list: [
                '<strong>New:</strong> Instantly switch between predefined appearances.'
            ]
        },
        {
            version: '1.2.1 - 8 Feb, 2026',
            type: 'update',
            list: [
                '<strong>Update:</strong> Some style customization.',
                '<strong>Update:</strong> Pro modal, Pro selector, and Pro selector layout renamed and upgraded.',
                '<strong>New:</strong> Added prefix/suffix content and multiple sentences to animate one by one.'
            ]
        },
        {
            version: '1.1.9 - 15 Nov, 2025',
            type: 'update',
            list: [
                '<strong>New:</strong> Demo created for this plugin.'
            ]
        },
        {
            version: '1.1.8 - 10 Nov, 2025',
            type: 'fix',
            list: [
                '<strong>Fix:</strong> Support translator issue fixed.'
            ]
        },
    ],
    changelogsLimit: 6,
    changelogsReadMoreLabel: 'View More Changelogs',

    // The Pro-only rows of the Feature Comparison (dashboard/utils/product-17879.json), also listed in readme.txt "Pro Features"
    proFeatures: proOnlyFeatures,
});

export const demoInfo = {
    allInOneLabel: 'See All Demos',
    allInOneLink: 'https://bblockswp.com/demo/animated-text/',
    // Free plugin: the first four styles. The others are Pro styles and are marked "(Pro)" (no Pro badge component in bpl-tools Demos).
    // Each card opens its demo page in a new tab; the dashboard never loads the demo site itself.
    demos: [
        {
            "title": "Default Style",
            "description": "Letters animate in and out with the In and Out effects you pick.",
            "url": "https://bblockswp.com/demo/animated-text-default/",
            "icon": (<svg stroke='#000' fill='#000' strokeWidth='0' viewBox='0 0 24 24' height='1em' width='1em' xmlns='http://www.w3.org/2000/svg'><path d='M5 9V7H7V9H5Z' fill='currentColor'></path><path d='M9 9H19V7H9V9Z' fill='currentColor'></path><path d='M5 15V17H7V15H5Z' fill='currentColor'></path><path d='M19 17H9V15H19V17Z' fill='currentColor'></path><path fillRule='evenodd' clipRule='evenodd' d='M1 6C1 4.34315 2.34315 3 4 3H20C21.6569 3 23 4.34315 23 6V18C23 19.6569 21.6569 21 20 21H4C2.34315 21 1 19.6569 1 18V6ZM4 5H20C20.5523 5 21 5.44772 21 6V11H3V6C3 5.44772 3.44772 5 4 5ZM3 13V18C3 18.5523 3.44772 19 4 19H20C20.5523 19 21 18.5523 21 18V13H3Z' fill='currentColor'></path></svg>)
        },
        {
            "title": "Wave Reveal",
            "description": "Letters rise into place in a wave.",
            "url": "https://bblockswp.com/demo/animated-text-theme-2/",
            "icon": (<svg stroke='#000' fill='#000' strokeWidth='0' viewBox='0 0 24 24' height='1em' width='1em' xmlns='http://www.w3.org/2000/svg'><path d='M5 9V7H7V9H5Z' fill='currentColor'></path><path d='M9 9H19V7H9V9Z' fill='currentColor'></path><path d='M5 15V17H7V15H5Z' fill='currentColor'></path><path d='M19 17H9V15H19V17Z' fill='currentColor'></path><path fillRule='evenodd' clipRule='evenodd' d='M1 6C1 4.34315 2.34315 3 4 3H20C21.6569 3 23 4.34315 23 6V18C23 19.6569 21.6569 21 20 21H4C2.34315 21 1 19.6569 1 18V6ZM4 5H20C20.5523 5 21 5.44772 21 6V11H3V6C3 5.44772 3.44772 5 4 5ZM3 13V18C3 18.5523 3.44772 19 4 19H20C20.5523 19 21 18.5523 21 18V13H3Z' fill='currentColor'></path></svg>)
        },
        {
            "title": "Zoom",
            "description": "Words zoom in and out one at a time.",
            "url": "https://bblockswp.com/demo/animated-text-theme-3/",
            "icon": (<svg stroke='#000' fill='#000' strokeWidth='0' viewBox='0 0 24 24' height='1em' width='1em' xmlns='http://www.w3.org/2000/svg'><path d='M5 9V7H7V9H5Z' fill='currentColor'></path><path d='M9 9H19V7H9V9Z' fill='currentColor'></path><path d='M5 15V17H7V15H5Z' fill='currentColor'></path><path d='M19 17H9V15H19V17Z' fill='currentColor'></path><path fillRule='evenodd' clipRule='evenodd' d='M1 6C1 4.34315 2.34315 3 4 3H20C21.6569 3 23 4.34315 23 6V18C23 19.6569 21.6569 21 20 21H4C2.34315 21 1 19.6569 1 18V6ZM4 5H20C20.5523 5 21 5.44772 21 6V11H3V6C3 5.44772 3.44772 5 4 5ZM3 13V18C3 18.5523 3.44772 19 4 19H20C20.5523 19 21 18.5523 21 18V13H3Z' fill='currentColor'></path></svg>)
        },
        {
            "title": "Swaying",
            "description": "Letters sway in a wave as the text appears.",
            "url": "https://bblockswp.com/demo/animated-text-theme-4/",
            "icon": (<svg stroke='#000' fill='#000' strokeWidth='0' viewBox='0 0 24 24' height='1em' width='1em' xmlns='http://www.w3.org/2000/svg'><path d='M5 9V7H7V9H5Z' fill='currentColor'></path><path d='M9 9H19V7H9V9Z' fill='currentColor'></path><path d='M5 15V17H7V15H5Z' fill='currentColor'></path><path d='M19 17H9V15H19V17Z' fill='currentColor'></path><path fillRule='evenodd' clipRule='evenodd' d='M1 6C1 4.34315 2.34315 3 4 3H20C21.6569 3 23 4.34315 23 6V18C23 19.6569 21.6569 21 20 21H4C2.34315 21 1 19.6569 1 18V6ZM4 5H20C20.5523 5 21 5.44772 21 6V11H3V6C3 5.44772 3.44772 5 4 5ZM3 13V18C3 18.5523 3.44772 19 4 19H20C20.5523 19 21 18.5523 21 18V13H3Z' fill='currentColor'></path></svg>)
        },
        {
            "title": "3D Orbit (Pro)",
            "description": "Letters turn into view in 3D.",
            "url": "https://bblockswp.com/demo/animated-text-theme-1/",
            "icon": (<svg stroke='#000' fill='#000' strokeWidth='0' viewBox='0 0 24 24' height='1em' width='1em' xmlns='http://www.w3.org/2000/svg'><path d='M5 9V7H7V9H5Z' fill='currentColor'></path><path d='M9 9H19V7H9V9Z' fill='currentColor'></path><path d='M5 15V17H7V15H5Z' fill='currentColor'></path><path d='M19 17H9V15H19V17Z' fill='currentColor'></path><path fillRule='evenodd' clipRule='evenodd' d='M1 6C1 4.34315 2.34315 3 4 3H20C21.6569 3 23 4.34315 23 6V18C23 19.6569 21.6569 21 20 21H4C2.34315 21 1 19.6569 1 18V6ZM4 5H20C20.5523 5 21 5.44772 21 6V11H3V6C3 5.44772 3.44772 5 4 5ZM3 13V18C3 18.5523 3.44772 19 4 19H20C20.5523 19 21 18.5523 21 18V13H3Z' fill='currentColor'></path></svg>)
        },
        {
            "title": "Axis Wave (Pro)",
            "description": "A wave runs through the letters along an axis.",
            "url": "https://bblockswp.com/demo/animated-text-theme-5/",
            "icon": (<svg stroke='#000' fill='#000' strokeWidth='0' viewBox='0 0 24 24' height='1em' width='1em' xmlns='http://www.w3.org/2000/svg'><path d='M5 9V7H7V9H5Z' fill='currentColor'></path><path d='M9 9H19V7H9V9Z' fill='currentColor'></path><path d='M5 15V17H7V15H5Z' fill='currentColor'></path><path d='M19 17H9V15H19V17Z' fill='currentColor'></path><path fillRule='evenodd' clipRule='evenodd' d='M1 6C1 4.34315 2.34315 3 4 3H20C21.6569 3 23 4.34315 23 6V18C23 19.6569 21.6569 21 20 21H4C2.34315 21 1 19.6569 1 18V6ZM4 5H20C20.5523 5 21 5.44772 21 6V11H3V6C3 5.44772 3.44772 5 4 5ZM3 13V18C3 18.5523 3.44772 19 4 19H20C20.5523 19 21 18.5523 21 18V13H3Z' fill='currentColor'></path></svg>)
        },
        {
            "title": "Elastic Drop (Pro)",
            "description": "Letters drop in with an elastic bounce.",
            "url": "https://bblockswp.com/demo/animated-text-theme-6/",
            "icon": (<svg stroke='#000' fill='#000' strokeWidth='0' viewBox='0 0 24 24' height='1em' width='1em' xmlns='http://www.w3.org/2000/svg'><path d='M5 9V7H7V9H5Z' fill='currentColor'></path><path d='M9 9H19V7H9V9Z' fill='currentColor'></path><path d='M5 15V17H7V15H5Z' fill='currentColor'></path><path d='M19 17H9V15H19V17Z' fill='currentColor'></path><path fillRule='evenodd' clipRule='evenodd' d='M1 6C1 4.34315 2.34315 3 4 3H20C21.6569 3 23 4.34315 23 6V18C23 19.6569 21.6569 21 20 21H4C2.34315 21 1 19.6569 1 18V6ZM4 5H20C20.5523 5 21 5.44772 21 6V11H3V6C3 5.44772 3.44772 5 4 5ZM3 13V18C3 18.5523 3.44772 19 4 19H20C20.5523 19 21 18.5523 21 18V13H3Z' fill='currentColor'></path></svg>)
        },
        {
            "title": "Stretch Wave (Pro)",
            "description": "Letters stretch in a wave.",
            "url": "https://bblockswp.com/demo/animated-text-theme-8/",
            "icon": (<svg stroke='#000' fill='#000' strokeWidth='0' viewBox='0 0 24 24' height='1em' width='1em' xmlns='http://www.w3.org/2000/svg'><path d='M5 9V7H7V9H5Z' fill='currentColor'></path><path d='M9 9H19V7H9V9Z' fill='currentColor'></path><path d='M5 15V17H7V15H5Z' fill='currentColor'></path><path d='M19 17H9V15H19V17Z' fill='currentColor'></path><path fillRule='evenodd' clipRule='evenodd' d='M1 6C1 4.34315 2.34315 3 4 3H20C21.6569 3 23 4.34315 23 6V18C23 19.6569 21.6569 21 20 21H4C2.34315 21 1 19.6569 1 18V6ZM4 5H20C20.5523 5 21 5.44772 21 6V11H3V6C3 5.44772 3.44772 5 4 5ZM3 13V18C3 18.5523 3.44772 19 4 19H20C20.5523 19 21 18.5523 21 18V13H3Z' fill='currentColor'></path></svg>)
        },
        {
            "title": "Typewriter (Pro)",
            "description": "Text is typed out letter by letter.",
            "url": "https://bblockswp.com/demo/animated-text-theme-7/",
            "icon": (<svg stroke='#000' fill='#000' strokeWidth='0' viewBox='0 0 24 24' height='1em' width='1em' xmlns='http://www.w3.org/2000/svg'><path d='M5 9V7H7V9H5Z' fill='currentColor'></path><path d='M9 9H19V7H9V9Z' fill='currentColor'></path><path d='M5 15V17H7V15H5Z' fill='currentColor'></path><path d='M19 17H9V15H19V17Z' fill='currentColor'></path><path fillRule='evenodd' clipRule='evenodd' d='M1 6C1 4.34315 2.34315 3 4 3H20C21.6569 3 23 4.34315 23 6V18C23 19.6569 21.6569 21 20 21H4C2.34315 21 1 19.6569 1 18V6ZM4 5H20C20.5523 5 21 5.44772 21 6V11H3V6C3 5.44772 3.44772 5 4 5ZM3 13V18C3 18.5523 3.44772 19 4 19H20C20.5523 19 21 18.5523 21 18V13H3Z' fill='currentColor'></path></svg>)
        },
        {
            "title": "Flourish (Pro)",
            "description": "Letters appear with a decorative flourish.",
            "url": "https://bblockswp.com/demo/animated-text-theme-9/",
            "icon": (<svg stroke='#000' fill='#000' strokeWidth='0' viewBox='0 0 24 24' height='1em' width='1em' xmlns='http://www.w3.org/2000/svg'><path d='M5 9V7H7V9H5Z' fill='currentColor'></path><path d='M9 9H19V7H9V9Z' fill='currentColor'></path><path d='M5 15V17H7V15H5Z' fill='currentColor'></path><path d='M19 17H9V15H19V17Z' fill='currentColor'></path><path fillRule='evenodd' clipRule='evenodd' d='M1 6C1 4.34315 2.34315 3 4 3H20C21.6569 3 23 4.34315 23 6V18C23 19.6569 21.6569 21 20 21H4C2.34315 21 1 19.6569 1 18V6ZM4 5H20C20.5523 5 21 5.44772 21 6V11H3V6C3 5.44772 3.44772 5 4 5ZM3 13V18C3 18.5523 3.44772 19 4 19H20C20.5523 19 21 18.5523 21 18V13H3Z' fill='currentColor'></path></svg>)
        },
        {
            "title": "Shaky TV (Pro)",
            "description": "Text flickers and shakes like an old TV.",
            "url": "https://bblockswp.com/demo/animated-text-theme-10/",
            "icon": (<svg stroke='#000' fill='#000' strokeWidth='0' viewBox='0 0 24 24' height='1em' width='1em' xmlns='http://www.w3.org/2000/svg'><path d='M5 9V7H7V9H5Z' fill='currentColor'></path><path d='M9 9H19V7H9V9Z' fill='currentColor'></path><path d='M5 15V17H7V15H5Z' fill='currentColor'></path><path d='M19 17H9V15H19V17Z' fill='currentColor'></path><path fillRule='evenodd' clipRule='evenodd' d='M1 6C1 4.34315 2.34315 3 4 3H20C21.6569 3 23 4.34315 23 6V18C23 19.6569 21.6569 21 20 21H4C2.34315 21 1 19.6569 1 18V6ZM4 5H20C20.5523 5 21 5.44772 21 6V11H3V6C3 5.44772 3.44772 5 4 5ZM3 13V18C3 18.5523 3.44772 19 4 19H20C20.5523 19 21 18.5523 21 18V13H3Z' fill='currentColor'></path></svg>)
        },
        {
            "title": "Text Scroll (Pro)",
            "description": "Text lights up line by line as you scroll.",
            "url": "https://bblockswp.com/demo/animated-text-text-scroll/",
            "icon": (<svg stroke='#000' fill='#000' strokeWidth='0' viewBox='0 0 24 24' height='1em' width='1em' xmlns='http://www.w3.org/2000/svg'><path d='M5 9V7H7V9H5Z' fill='currentColor'></path><path d='M9 9H19V7H9V9Z' fill='currentColor'></path><path d='M5 15V17H7V15H5Z' fill='currentColor'></path><path d='M19 17H9V15H19V17Z' fill='currentColor'></path><path fillRule='evenodd' clipRule='evenodd' d='M1 6C1 4.34315 2.34315 3 4 3H20C21.6569 3 23 4.34315 23 6V18C23 19.6569 21.6569 21 20 21H4C2.34315 21 1 19.6569 1 18V6ZM4 5H20C20.5523 5 21 5.44772 21 6V11H3V6C3 5.44772 3.44772 5 4 5ZM3 13V18C3 18.5523 3.44772 19 4 19H20C20.5523 19 21 18.5523 21 18V13H3Z' fill='currentColor'></path></svg>)
        },
        {
            "title": "Hover Trigger (Pro)",
            "description": "Animation starts when you hover over the text.",
            "url": "https://bblockswp.com/demo/animated-text-hover-trigger/",
            "icon": (<svg stroke='#000' fill='#000' strokeWidth='0' viewBox='0 0 24 24' height='1em' width='1em' xmlns='http://www.w3.org/2000/svg'><path d='M5 9V7H7V9H5Z' fill='currentColor'></path><path d='M9 9H19V7H9V9Z' fill='currentColor'></path><path d='M5 15V17H7V15H5Z' fill='currentColor'></path><path d='M19 17H9V15H19V17Z' fill='currentColor'></path><path fillRule='evenodd' clipRule='evenodd' d='M1 6C1 4.34315 2.34315 3 4 3H20C21.6569 3 23 4.34315 23 6V18C23 19.6569 21.6569 21 20 21H4C2.34315 21 1 19.6569 1 18V6ZM4 5H20C20.5523 5 21 5.44772 21 6V11H3V6C3 5.44772 3.44772 5 4 5ZM3 13V18C3 18.5523 3.44772 19 4 19H20C20.5523 19 21 18.5523 21 18V13H3Z' fill='currentColor'></path></svg>)
        },
        {
            "title": "Highlight (Pro)",
            "description": "Hand-drawn SVG shapes draw around your text.",
            "url": "https://bblockswp.com/demo/animated-text-highlight/",
            "icon": (<svg stroke='#000' fill='#000' strokeWidth='0' viewBox='0 0 24 24' height='1em' width='1em' xmlns='http://www.w3.org/2000/svg'><path d='M5 9V7H7V9H5Z' fill='currentColor'></path><path d='M9 9H19V7H9V9Z' fill='currentColor'></path><path d='M5 15V17H7V15H5Z' fill='currentColor'></path><path d='M19 17H9V15H19V17Z' fill='currentColor'></path><path fillRule='evenodd' clipRule='evenodd' d='M1 6C1 4.34315 2.34315 3 4 3H20C21.6569 3 23 4.34315 23 6V18C23 19.6569 21.6569 21 20 21H4C2.34315 21 1 19.6569 1 18V6ZM4 5H20C20.5523 5 21 5.44772 21 6V11H3V6C3 5.44772 3.44772 5 4 5ZM3 13V18C3 18.5523 3.44772 19 4 19H20C20.5523 19 21 18.5523 21 18V13H3Z' fill='currentColor'></path></svg>)
        },
        {
            "title": "Modern Effect (Pro)",
            "description": "Blur In, Scramble, Glitch, Count-Up and more.",
            "url": "https://bblockswp.com/demo/animated-text-modern-effects/",
            "icon": (<svg stroke='#000' fill='#000' strokeWidth='0' viewBox='0 0 24 24' height='1em' width='1em' xmlns='http://www.w3.org/2000/svg'><path d='M5 9V7H7V9H5Z' fill='currentColor'></path><path d='M9 9H19V7H9V9Z' fill='currentColor'></path><path d='M5 15V17H7V15H5Z' fill='currentColor'></path><path d='M19 17H9V15H19V17Z' fill='currentColor'></path><path fillRule='evenodd' clipRule='evenodd' d='M1 6C1 4.34315 2.34315 3 4 3H20C21.6569 3 23 4.34315 23 6V18C23 19.6569 21.6569 21 20 21H4C2.34315 21 1 19.6569 1 18V6ZM4 5H20C20.5523 5 21 5.44772 21 6V11H3V6C3 5.44772 3.44772 5 4 5ZM3 13V18C3 18.5523 3.44772 19 4 19H20C20.5523 19 21 18.5523 21 18V13H3Z' fill='currentColor'></path></svg>)
        }
    ]
}

export const pricingInfo = (pluginUrl = '') => ({
    logo: `${pluginUrl}assets/images/logo.png`, // Optional (bundled copy of the plugin icon, no remote image)
    pluginId: 17879,
    planId: 29699,
    licenses: [
        1,
        3,
        null
    ],
    button: {
        label: 'Buy Now ➜'
    },
    featured: {
        selected: 3, // choose from licenses item
    }
})