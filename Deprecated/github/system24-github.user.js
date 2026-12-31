// ==UserScript==
// @name         system24 - GitHub (JS)
// @namespace    system24-blackout-blue
// @version      2.2.0
// @description  Tampermonkey companion for system24-github.user.css. Locks dark color-mode, loads DM Mono, remaps inline hex/rgb colors, and guards foreground contrast.
// @author       blackout-blue
// @match        https://github.com/*
// @match        https://gist.github.com/*
// @run-at       document-start
// @grant        none
// @noframes
// ==/UserScript==

(function () {
    'use strict';

    var FONT_URL = 'https://fonts.googleapis.com/css2?family=DM+Mono:ital,wght@0,300;0,400;0,500;1,300;1,400;1,500&display=swap';

    // Separate bg and fg maps so red backgrounds don't flip to white under white text.
    var BG_HEX_MAP = {
        '#0d1117': '#000000',
        '#161b22': '#000000',
        '#21262d': '#07070a',
        '#010409': '#000000',
        '#0969da': '#2348cc',
        '#79c0ff': '#2348cc',
        '#3fb950': '#2348cc',
        '#2ea043': '#2348cc',
        '#238636': '#2348cc',
        '#8957e5': '#5b46c4',
        '#dbab0a': '#c2d6ff',
        '#ff7b72': '#ffffff',
        '#f85149': '#ffffff',
        '#cf222e': '#ffffff'
    };

    var FG_HEX_MAP = {
        '#0969da': '#82b1ff',
        '#79c0ff': '#82b1ff',
        '#3fb950': '#64c8ff',
        '#2ea043': '#64c8ff',
        '#238636': '#64c8ff',
        '#8957e5': '#a799ff',
        '#dbab0a': '#c2d6ff',
        '#ff7b72': '#ffffff',
        '#f85149': '#ffffff',
        '#cf222e': '#ffffff'
    };

    var RGB_RE_GLOBAL = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)/gi;
    var RGB_RE = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)/i;
    var HEX_RE_GLOBAL = /#([0-9a-f]{3}|[0-9a-f]{6})\b/gi;
    var HAS_COLOR_RE = /(?:rgba?\(|#[0-9a-f]{3,6}\b)/i;

    function toHex(r, g, b) {
        return '#' +
            ('0' + Math.max(0, Math.min(255, r)).toString(16)).slice(-2) +
            ('0' + Math.max(0, Math.min(255, g)).toString(16)).slice(-2) +
            ('0' + Math.max(0, Math.min(255, b)).toString(16)).slice(-2);
    }

    function expandHex(h) {
        h = h.toLowerCase();
        if (h.length === 4) {
            return '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3];
        }
        return h.length === 7 ? h : null;
    }

    function parseColor(val) {
        if (!val) return null;
        val = val.trim().toLowerCase();
        if (val.charAt(0) === '#') {
            var h = expandHex(val);
            if (!h) return null;
            return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16), 1];
        }
        var m = val.match(RGB_RE);
        if (!m) return null;
        return [
            parseInt(m[1], 10),
            parseInt(m[2], 10),
            parseInt(m[3], 10),
            m[4] === undefined ? 1 : parseFloat(m[4])
        ];
    }

    function relativeLuminance(r, g, b) {
        var ch = [r / 255, g / 255, b / 255].map(function (v) {
            return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
    }

    function contrastRatio(l1, l2) {
        return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    }

    function effectiveBgLuminance(el) {
        var cur = el;
        var depth = 0;
        while (cur && cur.nodeType === 1 && depth < 16) {
            var bg = null;
            try {
                bg = window.getComputedStyle(cur).backgroundColor;
            } catch (e) {
                bg = cur.style ? cur.style.backgroundColor : null;
            }
            var c = parseColor(bg);
            if (c && c[3] >= 0.6) {
                return relativeLuminance(c[0], c[1], c[2]);
            }
            cur = cur.parentElement;
            depth++;
        }
        return 0;
    }

    function ensureContrast(el, forceChildren) {
        if (!el || el.nodeType !== 1) return;
        var lb = effectiveBgLuminance(el);
        var fg = null;
        try {
            fg = window.getComputedStyle(el).color;
        } catch (e) {
            fg = el.style ? el.style.color : null;
        }
        var fc = parseColor(fg);
        var target = lb > 0.35 ? '#000000' : '#e6e8f0';
        if (fc && contrastRatio(relativeLuminance(fc[0], fc[1], fc[2]), lb) < 4.5) {
            if (el.style.getPropertyValue('color') !== target) {
                el.style.setProperty('color', target, 'important');
            }
        }
        // When a badge/button background flips light, check direct descendants too.
        if (forceChildren && lb > 0.35) {
            var kids = el.querySelectorAll('span, a, svg, path');
            for (var i = 0; i < kids.length; i++) {
                var k = kids[i];
                var kc = null;
                try {
                    kc = parseColor(window.getComputedStyle(k).color);
                } catch (e) {
                    kc = null;
                }
                if (kc && contrastRatio(relativeLuminance(kc[0], kc[1], kc[2]), lb) < 4.5) {
                    if (k.style.getPropertyValue('color') !== '#000000') {
                        k.style.setProperty('color', '#000000', 'important');
                    }
                }
            }
        }
    }

    function enforceDarkMode() {
        var el = document.documentElement;
        if (!el) return;
        if (el.getAttribute('data-color-mode') !== 'dark') {
            el.setAttribute('data-color-mode', 'dark');
        }
        if (el.getAttribute('data-dark-theme') !== 'dark') {
            el.setAttribute('data-dark-theme', 'dark');
        }
        if (el.style.getPropertyValue('color-scheme') !== 'dark') {
            el.style.setProperty('color-scheme', 'dark', 'important');
        }
    }

    function pinThemeColor() {
        var meta = document.querySelector('meta[name="theme-color"]');
        if (!meta) {
            meta = document.createElement('meta');
            meta.name = 'theme-color';
            (document.head || document.documentElement).appendChild(meta);
        }
        if (meta.content !== '#000000') {
            meta.content = '#000000';
        }
    }

    function injectFont() {
        if (document.getElementById('s24-dm-mono')) return;
        var link = document.createElement('link');
        link.id = 's24-dm-mono';
        link.rel = 'stylesheet';
        link.href = FONT_URL;
        (document.head || document.documentElement).appendChild(link);
    }

    function remapValueTokens(val, map) {
        var next = val.replace(HEX_RE_GLOBAL, function (match) {
            var key = expandHex(match);
            return (key && map[key]) ? map[key] : match;
        });
        next = next.replace(RGB_RE_GLOBAL, function (match, r, g, b, a) {
            if (a !== undefined && parseFloat(a) < 0.85) return match;
            var hex = toHex(parseInt(r, 10), parseInt(g, 10), parseInt(b, 10));
            return map[hex] ? map[hex] : match;
        });
        return next;
    }

    function remapInlineColors(el) {
        if (!el || el.nodeType !== 1 || !el.getAttribute) return;
        var styleAttr = el.getAttribute('style');
        if (!styleAttr || !HAS_COLOR_RE.test(styleAttr)) return;

        var st = el.style;
        var bgFlipped = false;
        var changed = false;

        for (var i = 0; i < st.length; i++) {
            var prop = st.item(i);
            if (prop === 'background-image' || prop === 'background-position' || prop === 'background-size') continue;
            var val = st.getPropertyValue(prop);
            if (!val) continue;
            if (prop === 'background' && (val.indexOf('url(') !== -1 || val.indexOf('gradient(') !== -1)) continue;

            var isBg = prop === 'background-color' || prop === 'background';
            var next = remapValueTokens(val, isBg ? BG_HEX_MAP : FG_HEX_MAP);
            if (next !== val) {
                st.setProperty(prop, next, st.getPropertyPriority(prop));
                changed = true;
                if (isBg) bgFlipped = true;
            }
        }

        if (changed || (st.backgroundColor && st.color)) {
            ensureContrast(el, bgFlipped);
        }
    }

    var queue = [];
    var queued = new WeakSet();
    var ticking = false;

    function enqueue(el) {
        if (!el || el.nodeType !== 1 || queued.has(el)) return;
        queued.add(el);
        queue.push(el);
        if (!ticking) {
            ticking = true;
            requestAnimationFrame(flush);
        }
    }

    function enqueueTree(root) {
        if (!root || root.nodeType !== 1) return;
        enqueue(root);
        var nodes = root.querySelectorAll('[style*="rgb"], [style*="#"]');
        for (var i = 0; i < nodes.length; i++) {
            enqueue(nodes[i]);
        }
    }

    function flush() {
        var batch = queue;
        queue = [];
        ticking = false;
        for (var i = 0; i < batch.length; i++) {
            var el = batch[i];
            queued.delete(el);
            try { remapInlineColors(el); } catch (e) {}
        }
    }

    function boot() {
        enforceDarkMode();
        pinThemeColor();
        injectFont();
        enqueueTree(document.body || document.documentElement);
    }

    if (document.documentElement) {
        boot();
    } else {
        document.addEventListener('readystatechange', boot, { once: true });
    }

    new MutationObserver(function () {
        enforceDarkMode();
    }).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-color-mode', 'data-dark-theme']
    });

    document.addEventListener('turbo:load', boot);
    document.addEventListener('pjax:end', boot);

    document.addEventListener('DOMContentLoaded', function () {
        var body = document.body;
        if (!body) return;

        new MutationObserver(function (muts) {
            for (var i = 0; i < muts.length; i++) {
                var m = muts[i];
                if (m.type === 'attributes') {
                    enqueue(m.target);
                } else if (m.type === 'childList') {
                    for (var j = 0; j < m.addedNodes.length; j++) {
                        enqueueTree(m.addedNodes[j]);
                    }
                }
            }
        }).observe(body, {
            subtree: true,
            childList: true,
            attributes: true,
            attributeFilter: ['style']
        });

        setTimeout(function () { enqueueTree(document.body); }, 1000);
    });
})();
