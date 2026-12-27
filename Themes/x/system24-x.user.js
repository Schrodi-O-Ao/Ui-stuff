// ==UserScript==
// @name         system24 - X / Twitter (JS)
// @namespace    system24-blackout-blue
// @version      2.2.0
// @description  Tampermonkey companion for system24-x.user.css. Forces LightsOut dark mode, loads DM Mono, remaps inline rgb/rgba colors, and guards foreground contrast.
// @author       blackout-blue
// @match        https://x.com/*
// @match        https://twitter.com/*
// @run-at       document-start
// @grant        none
// @noframes
// ==/UserScript==

(function () {
    'use strict';

    var BLACK = '#000000';
    var WHITE = '#ffffff';
    var COBALT = '#2348cc';
    var VIOLET = '#5b46c4';
    var VIOLET_DEEP = '#1c1442';
    var VIOLET_BRIGHT = '#a799ff';
    var SKY = '#64c8ff';
    var LINK = '#82b1ff';
    var ICE = '#c2d6ff';
    var TEXT = '#e6e8f0';
    var TEXT_2 = '#d2d5e0';
    var MUTED = '#9499ad';
    var SUBTLE = '#7a8096';
    var WASH = 'rgba(255, 255, 255, 0.08)';
    var ELEVATED = '#0e0e14';
    var BORDER = '#5e6275';
    var BORDER_LIGHT = '#26262e';

    var HAS_RGB_RE = /rgba?\(/i;
    var RGB_RE = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)/i;
    var RGB_RE_GLOBAL = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)/gi;

    function parseColor(str) {
        if (!str) return null;
        var val = str.trim().toLowerCase();
        if (val.charAt(0) === '#') {
            var h = val.slice(1);
            if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
            if (h.length !== 6) return null;
            return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 1];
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

    function L3(r, g, b) { return (r + g + b) / 3; }

    function isSwitchPart(el) {
        return Boolean(el && el.closest && el.closest('[role="switch"]'));
    }

    function isWhiteCtaButton(el) {
        if (!el || !el.tagName) return false;
        var tag = el.tagName.toUpperCase();
        var role = el.getAttribute ? el.getAttribute('role') : null;
        return tag === 'BUTTON' || role === 'button' || (tag === 'A' && role === 'link');
    }

    function bgMap(r, g, b, a, el) {
        if (r === 0 && g === 0 && b === 0) return null;
        if (isSwitchPart(el)) return null;
        if (r >= 200 && g >= 200 && b >= 200 && a < 1) return null;

        if (r === 29 && g === 155 && b === 240) return COBALT;
        if ((r === 21 && g === 32 && b === 43) ||
            (r === 25 && g === 39 && b === 52) ||
            (r === 22 && g === 24 && b === 28) ||
            (r === 24 && g === 28 && b === 32) ||
            (r === 28 && g === 32 && b === 36) ||
            (r === 32 && g === 35 && b === 39) ||
            (r === 30 && g === 39 && b === 50) ||
            (r === 24 && g === 24 && b === 27)) return BLACK;
        if ((r === 62 && g === 65 && b === 68) ||
            (r === 66 && g === 70 && b === 74) ||
            (r === 56 && g === 68 && b === 77) ||
            (r === 47 && g === 51 && b === 54) ||
            (r === 39 && g === 51 && b === 64)) return WASH;
        if (b > g + 16 && r > g + 10 && Math.abs(b - r) < 95) {
            return L3(r, g, b) < 65 ? VIOLET_DEEP : VIOLET;
        }
        if (g > r && g > b) return 'rgba(100, 200, 255, 0.16)';
        if (r === 249 && g === 24 && b === 128) return 'rgba(255, 255, 255, 0.12)';
        if (r > g + 40 && r > b + 40) return 'rgba(255, 255, 255, 0.12)';
        if (b > r && b > g) return 'rgba(130, 177, 255, 0.16)';
        if (r > g && g >= b && r > 150) return 'rgba(194, 214, 255, 0.16)';

        if (a < 0.5) return (r >= 180) ? null : WASH;

        var L = L3(r, g, b);
        if (L <= 45) return BLACK;
        if (L <= 75) return WASH;
        if (L <= 115) return ELEVATED;
        if (L >= 230) return isWhiteCtaButton(el) ? WHITE : BLACK;
        return ELEVATED;
    }

    function textMap(r, g, b, a) {
        if (r >= 230 && g >= 230 && b >= 230) return null;
        // Leave dark text alone so white CTA pills keep black labels; contrast guard catches dark-on-dark.
        if (L3(r, g, b) <= 45) return null;
        if (r === 29 && g === 155 && b === 240) return LINK;
        if (b > g + 16 && r > g + 10 && Math.abs(b - r) < 95) return VIOLET_BRIGHT;
        if (g > r && g > b) return SKY;
        if (r === 249 && g === 24 && b === 128) return WHITE;
        if (r > g + 40 && r > b + 40) return WHITE;
        if (b > r && b > g) return LINK;
        if (r > g && g >= b && r > 150) return ICE;
        if (a < 0.5) return null;
        var L = L3(r, g, b);
        if (L >= 200) return TEXT_2;
        if (L >= 140) return MUTED;
        return SUBTLE;
    }

    function borderMap(r, g, b, a) {
        if (a < 0.5) return null;
        if (r === 29 && g === 155 && b === 240) return LINK;
        if (b > g + 16 && r > g + 10 && Math.abs(b - r) < 95) return VIOLET_BRIGHT;
        var L = L3(r, g, b);
        if (L >= 235) return WHITE;
        if (L <= 60) return BORDER_LIGHT;
        return BORDER;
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
            if (c && c[3] >= 0.6) return relativeLuminance(c[0], c[1], c[2]);
            cur = cur.parentElement;
            depth++;
        }
        return 0;
    }

    function ensureContrast(el, forceChildren) {
        if (!el || el.nodeType !== 1 || isSwitchPart(el)) return;
        var lb = effectiveBgLuminance(el);
        var fg = null;
        try {
            fg = window.getComputedStyle(el).color;
        } catch (e) {
            fg = el.style ? el.style.color : null;
        }
        var fc = parseColor(fg);
        var target = lb > 0.35 ? '#000000' : TEXT;
        if (fc && contrastRatio(relativeLuminance(fc[0], fc[1], fc[2]), lb) < 4.5) {
            if (el.style.getPropertyValue('color') !== target) {
                el.style.setProperty('color', target, 'important');
            }
        }
        if (forceChildren) {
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
                    if (k.style.getPropertyValue('color') !== target) {
                        k.style.setProperty('color', target, 'important');
                    }
                }
            }
        }
    }

    function remapElement(el) {
        if (!el || !el.getAttribute) return;
        var styleAttr = el.getAttribute('style');
        if (!styleAttr || !HAS_RGB_RE.test(styleAttr)) return;

        var st = el.style;
        var bgChanged = false;

        for (var i = 0; i < st.length; i++) {
            var prop = st.item(i);
            if (prop === 'background-image' || prop === 'background-position' || prop === 'background-size') continue;
            var value = st.getPropertyValue(prop);
            if (!HAS_RGB_RE.test(value)) continue;
            if (prop === 'background' && (value.indexOf('url(') !== -1 || value.indexOf('gradient(') !== -1)) continue;

            var mapper = null;
            var isBg = prop === 'background-color' || prop === 'background';
            if (isBg) mapper = bgMap;
            else if (prop.indexOf('border') !== -1 || prop.indexOf('outline') !== -1) mapper = borderMap;
            else if (prop === 'color' || prop === 'fill' || prop === 'stroke' || prop.indexOf('-color') !== -1) mapper = textMap;
            else continue;

            // Replace only the color function so shorthand properties keep their width/style.
            var next = value.replace(RGB_RE_GLOBAL, function (match, r, g, b, a) {
                var alpha = a === undefined ? 1 : parseFloat(a);
                var mapped = mapper(parseInt(r, 10), parseInt(g, 10), parseInt(b, 10), alpha, el);
                return mapped || match;
            });

            if (next !== value) {
                st.setProperty(prop, next, st.getPropertyPriority(prop));
                if (isBg) bgChanged = true;
            }
        }
        ensureContrast(el, bgChanged);
    }

    function enforceDark() {
        var html = document.documentElement;
        if (!html) return;
        if (html.style.getPropertyValue('color-scheme') !== 'dark') {
            html.style.setProperty('color-scheme', 'dark', 'important');
        }
        if (document.body && !document.body.classList.contains('LightsOut')) {
            try { document.body.classList.add('LightsOut'); } catch (e) {}
        }
    }

    function pinThemeColor() {
        var m = document.querySelector('meta[name="theme-color"]');
        if (!m) {
            m = document.createElement('meta');
            m.name = 'theme-color';
            (document.head || document.documentElement).appendChild(m);
        }
        if (m.content !== '#000000') m.content = '#000000';
    }

    function injectFont() {
        if (document.getElementById('s24-dm-mono')) return;
        var l = document.createElement('link');
        l.id = 's24-dm-mono';
        l.rel = 'stylesheet';
        l.href = 'https://fonts.googleapis.com/css2?family=DM+Mono:ital,wght@0,300;0,400;0,500;1,300;1,400;1,500&display=swap';
        (document.head || document.documentElement).appendChild(l);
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
        var styled = root.querySelectorAll('[style*="rgb"]');
        for (var i = 0; i < styled.length; i++) enqueue(styled[i]);
    }

    function flush() {
        var batch = queue;
        queue = [];
        ticking = false;
        for (var i = 0; i < batch.length; i++) {
            var el = batch[i];
            queued.delete(el);
            try { remapElement(el); } catch (e) {}
        }
    }

    function startObserver() {
        var body = document.body;
        if (!body) return false;

        new MutationObserver(enforceDark).observe(body, { attributes: true, attributeFilter: ['class'] });

        new MutationObserver(function (muts) {
            for (var i = 0; i < muts.length; i++) {
                var m = muts[i];
                if (m.type === 'attributes') {
                    enqueue(m.target);
                } else {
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
        return true;
    }

    function boot() {
        enforceDark();
        pinThemeColor();
        injectFont();
        enqueueTree(document.body || document.documentElement);
    }

    if (document.documentElement) {
        boot();
    } else {
        document.addEventListener('readystatechange', boot, { once: true });
    }

    var bodyPoll = setInterval(function () {
        if (startObserver()) {
            clearInterval(bodyPoll);
            boot();
        }
    }, 100);
    setTimeout(function () { clearInterval(bodyPoll); }, 10000);

    document.addEventListener('DOMContentLoaded', function () {
        boot();
        setTimeout(boot, 800);
        setTimeout(boot, 2000);
    });
})();
