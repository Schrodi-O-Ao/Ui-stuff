// ==UserScript==
// @name         system24 - Reddit (JS)
// @namespace    system24-blackout-blue
// @version      2.2.0
// @description  Tampermonkey companion for system24-reddit.user.css. Injects matching color tokens and paint rules into Shreddit Shadow DOM roots and checks inline badge contrast.
// @author       blackout-blue
// @match        *://*.reddit.com/*
// @match        *://reddit.com/*
// @exclude      *://chat.reddit.com/*
// @run-at       document-start
// @grant        none
// @noframes
// ==/UserScript==

(function () {
    'use strict';

    var FONT = "'DM Mono', 'Cascadia Mono', 'JetBrains Mono', Menlo, Consolas, ui-monospace, monospace";

    var SHADOW_CSS = `
*, *::before, *::after {
    font-family: ${FONT} !important;
    border-radius: 0 !important;
}

:host {
    color-scheme: dark;
    --font-sans: ${FONT} !important;
    --font-mono: ${FONT} !important;
    --font-body: ${FONT} !important;
    --font-heading: ${FONT} !important;
    --font-button: ${FONT} !important;
    --radius-xs: 0px !important;
    --radius-sm: 0px !important;
    --radius-md: 0px !important;
    --radius-lg: 0px !important;
    --radius-xl: 0px !important;
    --radius-xxl: 0px !important;
    --radius-full: 0px !important;
    --button-border-radius: 0px !important;

    --color-neutral-background: #000000 !important;
    --color-neutral-background-weak: #000000 !important;
    --color-neutral-background-medium: #000000 !important;
    --color-neutral-background-strong: #000000 !important;
    --color-neutral-background-elevated: #000000 !important;
    --color-neutral-background-container: #000000 !important;
    --color-neutral-background-container-hover: rgba(255, 255, 255, 0.10) !important;
    --color-neutral-background-container-selected: rgba(35, 72, 204, 0.36) !important;
    --color-neutral-background-hover: rgba(255, 255, 255, 0.10) !important;
    --color-neutral-background-selected: rgba(35, 72, 204, 0.36) !important;
    --color-secondary-background: #0c1a47 !important;
    --color-secondary-background-hover: #132a6e !important;
    --color-secondary-background-selected: #2348cc !important;
    --color-secondary-plain: #c6cada !important;
    --color-secondary-plain-hover: #ffffff !important;
    --color-neutral-border: #5e6275 !important;
    --color-neutral-border-weak: #26262e !important;
    --color-neutral-border-medium: #5e6275 !important;
    --color-neutral-border-strong: #ffffff !important;
    --color-neutral-content: #d2d5e0 !important;
    --color-neutral-content-strong: #ffffff !important;
    --color-neutral-content-weak: #9499ad !important;
    --color-neutral-content-disabled: #686e82 !important;
    --color-tone-1: #ffffff !important;
    --color-tone-2: #d2d5e0 !important;
    --color-tone-3: #9499ad !important;
    --color-tone-4: #5e6275 !important;
    --color-tone-5: #26262e !important;
    --color-tone-6: #0e0e14 !important;
    --color-tone-7: #000000 !important;
    --color-ui-canvas: #000000 !important;
    --color-ui-canvas-primary: #000000 !important;
    --color-ui-canvas-secondary: #07070a !important;
    --color-ui-border: #5e6275 !important;
    --color-ui-border-weak: #26262e !important;
    --color-ui-border-strong: #ffffff !important;
    --color-ui-focus: #64c8ff !important;
    --color-ui-icon: #9499ad !important;
    --color-menu-background: #000000 !important;
    --color-popover-background: #000000 !important;
    --color-tooltip-background: #060b1d !important;
    --color-tooltip-content: #ffffff !important;
    --color-scrim: rgba(0, 0, 0, 0.85) !important;
    --color-scrim-background: rgba(0, 0, 0, 0.85) !important;
    --elevation-xs: none !important;
    --elevation-sm: none !important;
    --elevation-md: none !important;
    --elevation-lg: none !important;
    --elevation-xl: none !important;

    --color-global-orangered: #64c8ff !important;
    --color-global-brand-orangered: #2f56e8 !important;
    --color-orangered-400: #64c8ff !important;
    --color-orangered-500: #64c8ff !important;
    --color-orangered-600: #2f56e8 !important;
    --color-periwinkle-400: #a799ff !important;
    --color-periwinkle-500: #a799ff !important;
    --color-pizzaRed: #ffffff !important;
    --color-primary: #2348cc !important;
    --color-primary-hover: #64c8ff !important;
    --color-primary-visited: #a799ff !important;
    --color-primary-background: #2348cc !important;
    --color-primary-background-hover: #2f56e8 !important;
    --color-primary-background-selected: #ffffff !important;
    --color-primary-onBackground: #ffffff !important;
    --color-primary-onBackground-selected: #000000 !important;
    --color-brand-background: #2348cc !important;
    --color-brand-background-hover: #2f56e8 !important;
    --color-brand-onBackground: #ffffff !important;
    --color-a-default: #82b1ff !important;
    --color-a-visited: #a799ff !important;
    --color-online: #64c8ff !important;
    --color-favorite: #64c8ff !important;
    --color-avatar-gradient: #2348cc !important;
    --color-identity-moderator: #64c8ff !important;
    --color-identity-admin: #ffffff !important;
    --color-identity-op: #82b1ff !important;
    --color-identity-coins: #c8bfff !important;
    --color-kiwiGreen-300: #64c8ff !important;
    --color-kiwiGreen-400: #64c8ff !important;
    --color-kiwiGreen-500: #64c8ff !important;
    --color-kiwiGreen-600: #2f56e8 !important;
    --color-green-300: #64c8ff !important;
    --color-green-400: #64c8ff !important;
    --color-green-500: #64c8ff !important;
    --color-green-600: #2f56e8 !important;
    --color-yellow-400: #c2d6ff !important;
    --color-yellow-500: #c2d6ff !important;
    --color-yellow-600: #82b1ff !important;
    --color-orange-400: #64c8ff !important;
    --color-orange-500: #2f56e8 !important;
    --color-orange-600: #2348cc !important;
    --color-red-400: #ffffff !important;
    --color-red-500: #ffffff !important;
    --color-red-600: #c2d6ff !important;
    --color-pink-400: #c8bfff !important;
    --color-pink-500: #5b46c4 !important;
    --color-purple-400: #a799ff !important;
    --color-purple-500: #5b46c4 !important;
    --color-action-upvote: #64c8ff !important;
    --color-action-downvote: #a799ff !important;
    --color-upvote-background: #2348cc !important;
    --color-upvote-background-hover: #2f56e8 !important;
    --color-upvote-content: #64c8ff !important;
    --color-upvote-active: #64c8ff !important;
    --color-upvote-onBackground: #ffffff !important;
    --color-downvote-background: #1c1442 !important;
    --color-downvote-background-hover: #5b46c4 !important;
    --color-downvote-content: #a799ff !important;
    --color-downvote-onBackground: #ffffff !important;
    --color-danger-background: #ffffff !important;
    --color-danger-background-hover: #c2d6ff !important;
    --color-danger-onBackground: #000000 !important;
    --color-danger-content: #ffffff !important;
    --color-success-background: #64c8ff !important;
    --color-success-background-hover: #2f56e8 !important;
    --color-success-content: #64c8ff !important;
    --color-success-onBackground: #000000 !important;
    --color-warning-background: #c2d6ff !important;
    --color-warning-content: #c2d6ff !important;
    --color-warning-onBackground: #000000 !important;
    --color-nsfw-background: #ffffff !important;
    --color-nsfw-content: #000000 !important;
    --color-spoiler-background: #1c1442 !important;
    --color-spoiler-content: #c8bfff !important;
    --color-button-background: #0c1a47 !important;
    --color-button-background-hover: #132a6e !important;
    --color-button-background-active: #2348cc !important;
    --color-button-content: #e6e8f0 !important;
    --color-button-border: #5e6275 !important;
    --color-button-primary-background-hover: #2f56e8 !important;
    --color-global-focus: #64c8ff !important;
    --color-interactive-pressed: rgba(35, 72, 204, 0.45) !important;
    --color-interactive-content-disabled: #686e82 !important;
    --color-interactive-background-disabled: #07070a !important;
}

button,
a.button,
[role="button"] {
    transition: background-color 0.12s ease, color 0.12s ease, outline-color 0.12s ease;
}

button.button-primary,
a.button-primary {
    background-color: #2348cc !important;
    border-color: transparent !important;
    outline: 1px solid #648cff !important;
    outline-offset: -1px !important;
    color: #ffffff !important;
}
button.button-primary:hover,
a.button-primary:hover {
    background-color: #2f56e8 !important;
    outline-color: #ffffff !important;
    color: #ffffff !important;
}

button.button-secondary,
a.button-secondary,
button.button-bordered,
a.button-bordered {
    background-color: #0c1a47 !important;
    border-color: transparent !important;
    outline: 1px solid #5e6275 !important;
    outline-offset: -1px !important;
    color: #e6e8f0 !important;
}
button.button-secondary:hover,
a.button-secondary:hover,
button.button-bordered:hover,
a.button-bordered:hover {
    background-color: #132a6e !important;
    outline-color: #ffffff !important;
    color: #ffffff !important;
}

button.button-danger,
a.button-danger {
    background-color: #ffffff !important;
    color: #000000 !important;
    outline: 1px solid #ffffff !important;
    outline-offset: -1px !important;
}
button.button-danger:hover,
a.button-danger:hover {
    background-color: #c2d6ff !important;
    color: #000000 !important;
}

button.button-plain,
a.button-plain {
    background-color: transparent !important;
    border-color: transparent !important;
}
button.button-plain:hover,
a.button-plain:hover {
    background-color: rgba(255, 255, 255, 0.10) !important;
    color: #ffffff !important;
}

:host(shreddit-post-vote-button) button,
:host(shreddit-post-vote-button) [role="button"],
[data-post-click-location="vote"] {
    background-color: transparent !important;
    border-color: transparent !important;
    box-shadow: none !important;
}
:host(shreddit-post-vote-button) button:hover,
[data-post-click-location="vote"]:hover {
    background-color: rgba(255, 255, 255, 0.10) !important;
}

button[aria-pressed="true"][aria-label*="upvote" i],
button[aria-pressed="true"][data-post-click-location="vote"],
[data-click-id="upvote"][aria-pressed="true"],
[icon-name="upvote-fill"] {
    color: #64c8ff !important;
    fill: #64c8ff !important;
}
button[aria-pressed="true"][aria-label*="downvote" i],
[icon-name="downvote-fill"] {
    color: #a799ff !important;
    fill: #a799ff !important;
}

circle[fill="#FF4500" i],
circle[fill="#D93900" i],
circle[fill="#FF585B" i] {
    fill: #2f56e8 !important;
}
path[fill="#FF4500" i],
path[fill="#D93900" i],
path[fill="#FF8717" i],
path[fill="#FF585B" i],
[fill="#FF4500" i]:not(circle),
[fill="#D93900" i]:not(circle) {
    fill: #64c8ff !important;
}
[stroke="#FF4500" i],
[stroke="#D93900" i] {
    stroke: #64c8ff !important;
}
[fill="#46D160" i],
[fill="#01A800" i],
[fill="#0079D3" i] {
    fill: #64c8ff !important;
}
[fill="#FFD635" i],
[fill="#FFB000" i],
[fill="#DDBD37" i] {
    fill: #c2d6ff !important;
}

nav a,
li > a,
li > div[role="link"],
[class*="nav-item"] a {
    border-color: transparent !important;
    transition: background-color 0.12s ease, color 0.12s ease, box-shadow 0.12s ease;
}
nav a:hover,
li > a:hover,
li > div[role="link"]:hover {
    background-color: rgba(255, 255, 255, 0.10) !important;
    color: #ffffff !important;
    box-shadow: inset 2px 0 0 #82b1ff !important;
}
nav a[aria-current="page"],
li > a[aria-current="page"],
a.selected:not([role="tab"]),
a.active:not([role="tab"]) {
    background-color: rgba(35, 72, 204, 0.36) !important;
    color: #ffffff !important;
    box-shadow: inset 3px 0 0 #ffffff !important;
}

[class*="thread-line"] {
    border-color: #3a3d4d !important;
}
[slot="comment"] .md,
[slot="comment"] p {
    color: #d2d5e0 !important;
}
[slot="commentAuthor"] a,
a[slot="commentAuthor"],
[slot*="author"] a {
    color: #82b1ff !important;
}

[class*="input-container"],
.input-wrapper {
    background-color: #000000 !important;
    border-color: #5e6275 !important;
}
[class*="input-container"] input,
.input-wrapper input {
    background-color: transparent !important;
    border-color: transparent !important;
}
input, textarea, select {
    background-color: #000000 !important;
    border-color: #5e6275 !important;
    color: #d2d5e0 !important;
    caret-color: #64c8ff !important;
}
input::placeholder, textarea::placeholder {
    color: #7a8096 !important;
}

:host(faceplate-alert),
:host(shreddit-composer) {
    background-color: #000000 !important;
    border-color: #5e6275 !important;
    color: #d2d5e0 !important;
}
[role="menu"],
[role="listbox"],
[role="dialog"],
.menu,
ul[role="menu"] {
    background-color: #000000 !important;
    border-color: #5e6275 !important;
    box-shadow: none !important;
}
[role="menuitem"]:not([aria-disabled="true"]):hover,
[role="option"]:hover,
[role="option"][aria-selected="true"] {
    background-color: #ffffff !important;
    color: #000000 !important;
}
[role="menuitem"]:not([aria-disabled="true"]):hover *,
[role="option"]:hover *,
[role="option"][aria-selected="true"] * {
    color: #000000 !important;
}
[role="menuitem"]:not([aria-disabled="true"]):hover svg path[fill]:not([fill="none"]),
[role="menuitem"]:not([aria-disabled="true"]):hover svg circle[fill]:not([fill="none"]),
[role="menuitem"]:not([aria-disabled="true"]):hover svg rect[fill]:not([fill="none"]),
[role="option"]:hover svg path[fill]:not([fill="none"]),
[role="option"][aria-selected="true"] svg path[fill]:not([fill="none"]) {
    fill: #000000 !important;
}

[class*="playButton"] { color: #ffffff !important; }
[class*="volume"],
[class*="seek"],
[class*="progress"] {
    accent-color: #2f56e8 !important;
}

[data-testid="online-indicator"],
[class*="online-indicator" i],
[class*="OnlineIndicator" i] {
    background-color: #64c8ff !important;
}
:host(shreddit-status-pill) {
    background-color: #64c8ff !important;
    color: #000000 !important;
}

@supports not selector(::-webkit-scrollbar) {
    * {
        scrollbar-width: thin !important;
        scrollbar-color: #2f56e8 #07070a !important;
    }
}
@supports selector(::-webkit-scrollbar) {
    ::-webkit-scrollbar {
        width: 8px !important;
        height: 8px !important;
    }
    ::-webkit-scrollbar-track {
        background: #07070a !important;
    }
    ::-webkit-scrollbar-thumb {
        background: #2f56e8 !important;
        border: 1px solid #82b1ff !important;
    }
    ::-webkit-scrollbar-thumb:hover {
        background: #64c8ff !important;
        border-color: #ffffff !important;
    }
}

@media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
        animation-duration: 0.001ms !important;
        transition-duration: 0.001ms !important;
    }
}
`;

    var RGB_RE = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)/i;

    function parseColor(val) {
        if (!val) return null;
        var v = val.trim().toLowerCase();
        if (v.charAt(0) === '#') {
            var h = v.slice(1);
            if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
            if (h.length !== 6) return null;
            return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 1];
        }
        var m = v.match(RGB_RE);
        if (!m) return null;
        return [parseInt(m[1], 10), parseInt(m[2], 10), parseInt(m[3], 10), m[4] === undefined ? 1 : parseFloat(m[4])];
    }

    function luminance(c) {
        var ch = [c[0] / 255, c[1] / 255, c[2] / 255].map(function (v) {
            return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
    }

    function guardInlineContrast(root) {
        if (!root || !root.querySelectorAll) return;
        var els = root.querySelectorAll('[style*="background"][style*="color"], button[style*="background"], shreddit-status-pill');
        for (var i = 0; i < els.length; i++) {
            var el = els[i];
            try {
                var cs = window.getComputedStyle(el);
                var bg = parseColor(cs.backgroundColor);
                var fg = parseColor(cs.color);
                if (!bg || !fg || bg[3] < 0.7) continue;
                var lb = luminance(bg);
                var lf = luminance(fg);
                var cr = (Math.max(lb, lf) + 0.05) / (Math.min(lb, lf) + 0.05);
                if (cr < 4.5) {
                    var target = lb > 0.35 ? '#000000' : '#e6e8f0';
                    if (el.style.getPropertyValue('color') !== target) {
                        el.style.setProperty('color', target, 'important');
                    }
                }
            } catch (e) {}
        }
    }

    var sharedSheet = null;
    try {
        sharedSheet = new CSSStyleSheet();
        sharedSheet.replaceSync(SHADOW_CSS);
    } catch (_) {
        sharedSheet = null;
    }

    function applyToShadow(shadow) {
        if (!shadow) return;
        // Prefer adoptedStyleSheets to avoid injecting duplicate <style> elements into every shadow root.
        if (sharedSheet && shadow.adoptedStyleSheets) {
            try {
                if (shadow.adoptedStyleSheets.indexOf(sharedSheet) === -1) {
                    shadow.adoptedStyleSheets = shadow.adoptedStyleSheets.concat(sharedSheet);
                }
                return;
            } catch (_) {}
        }
        if (!shadow.querySelector('style[data-s24-tui="1"]')) {
            var style = document.createElement('style');
            style.setAttribute('data-s24-tui', '1');
            style.textContent = SHADOW_CSS;
            shadow.appendChild(style);
        }
    }

    function ensureShadow(shadow) {
        applyToShadow(shadow);
        queueMicrotask(function () {
            applyToShadow(shadow);
            guardInlineContrast(shadow);
        });
    }

    if (!Element.prototype.attachShadow.__s24Patched) {
        var origAttachShadow = Element.prototype.attachShadow;
        var patched = function (init) {
            var shadow = origAttachShadow.call(this, init);
            ensureShadow(shadow);
            return shadow;
        };
        patched.__s24Patched = true;
        Element.prototype.attachShadow = patched;
    }

    var scanQueue = [];
    var scannedRoots = new WeakSet();
    var scanScheduled = false;

    function scheduleScan(root) {
        if (!root || scannedRoots.has(root)) return;
        scannedRoots.add(root);
        scanQueue.push(root);
        if (scanScheduled) return;
        scanScheduled = true;
        requestAnimationFrame(runScan);
    }

    function runScan() {
        scanScheduled = false;
        var roots = scanQueue;
        scanQueue = [];
        for (var i = 0; i < roots.length; i++) {
            scannedRoots.delete(roots[i]);
            scanTree(roots[i]);
        }
    }

    function scanTree(root) {
        if (!root || (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11)) return;
        guardInlineContrast(root);
        if (root.shadowRoot) {
            ensureShadow(root.shadowRoot);
            scheduleScan(root.shadowRoot);
        }
        var walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
        var node = walker.nextNode();
        while (node) {
            if (node.shadowRoot) {
                ensureShadow(node.shadowRoot);
                scheduleScan(node.shadowRoot);
            }
            node = walker.nextNode();
        }
    }

    var observer = new MutationObserver(function (mutations) {
        for (var i = 0; i < mutations.length; i++) {
            var added = mutations[i].addedNodes;
            for (var j = 0; j < added.length; j++) {
                if (added[j].nodeType === 1) {
                    scheduleScan(added[j]);
                }
            }
        }
    });

    function initObserver() {
        var target = document.documentElement || document;
        scheduleScan(target);
        observer.observe(target, { childList: true, subtree: true });
    }

    if (document.documentElement) {
        initObserver();
    } else {
        document.addEventListener('DOMContentLoaded', initObserver, { once: true });
    }

    function enforceDark() {
        var html = document.documentElement;
        if (!html) return;
        if (!html.classList.contains('theme-dark')) {
            try { html.classList.add('theme-dark'); } catch (e) {}
        }
        if (html.style.getPropertyValue('color-scheme') !== 'dark') {
            html.style.setProperty('color-scheme', 'dark', 'important');
        }
        var meta = document.querySelector('meta[name="theme-color"]');
        if (!meta) {
            meta = document.createElement('meta');
            meta.name = 'theme-color';
            (document.head || html).appendChild(meta);
        }
        if (meta.content !== '#000000') meta.content = '#000000';
    }

    enforceDark();
    document.addEventListener('DOMContentLoaded', function () {
        enforceDark();
        setTimeout(enforceDark, 500);
        setTimeout(enforceDark, 2000);
    });
})();
