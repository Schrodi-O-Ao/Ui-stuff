// ==UserScript==
// @name         system24 - Notion (JS)
// @namespace    system24-blackout-blue
// @version      2.2.0
// @description  Tampermonkey companion for system24-notion.user.css. Forces dark mode, tracks sidebar collapse state, remaps inline rgb/rgba colors, and guards foreground contrast.
// @author       blackout-blue
// @match        https://www.notion.so/*
// @match        https://notion.so/*
// @match        https://*.notion.site/*
// @run-at       document-start
// @grant        none
// @noframes
// ==/UserScript==

(function () {
    'use strict';

    var WELL = '#060b1d';
    var SURFACE = '#000000';
    var PANEL = '#07070a';
    var ELEVATED = '#0e0e14';
    var RAISED = '#14141c';
    var WHITE = '#ffffff';
    var TEXT_1 = '#e6e8f0';
    var TEXT_2 = '#d2d5e0';
    var MUTED = '#9499ad';
    var SUBTLE = '#7a8096';
    var LINK = '#82b1ff';
    var SKY = '#64c8ff';
    var ICE = '#c2d6ff';
    var COBALT = '#2348cc';
    var VIOLET_DEEP = '#1c1442';
    var VIOLET = '#5b46c4';
    var VIOLET_BRIGHT = '#a799ff';
    var BORDER = '#5e6275';
    var BORDER_LIGHT = '#26262e';

    var WASH_SKY = 'rgba(100, 200, 255, 0.16)';
    var WASH_WHITE = 'rgba(255, 255, 255, 0.10)';
    var WASH_ICE = 'rgba(194, 214, 255, 0.16)';
    var WASH_LINK = 'rgba(130, 177, 255, 0.16)';
    var WASH_VIOLET = 'rgba(91, 70, 196, 0.24)';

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

    function isToggleThumb(el) {
        return Boolean(el && el.closest && el.closest('[role="switch"]'));
    }

    function isInteractiveLightButton(el) {
        if (!el || !el.tagName) return false;
        var tag = el.tagName.toUpperCase();
        var role = el.getAttribute ? el.getAttribute('role') : null;
        return tag === 'BUTTON' || role === 'button';
    }

    function classify(r, g, b) {
        var max = Math.max(r, g, b);
        var min = Math.min(r, g, b);
        if (max - min <= 14) return 'grey';
        // Separate Notion's purples/violets from plain blue.
        if (b > g + 16 && r > g + 10 && Math.abs(b - r) < 95) return 'purple';
        if (b > r && b >= g) return 'blue';
        if (g > r && g >= b) return 'green';
        if (r > b && b > g) return 'purple';
        if (r > g && g >= b && r - g < 60 && r > 150) return 'yellow';
        if (r > g + 40 && r > b + 40) return r > 200 && g > 120 ? 'orange' : 'red';
        return 'blue';
    }

    function bgMap(r, g, b, a, el) {
        if (r === 0 && g === 0 && b === 0) return null;
        if (isToggleThumb(el)) return null;

        var L = (r + g + b) / 3;
        var kind = classify(r, g, b);

        if (a < 0.5) {
            if (kind === 'grey') return (r >= 180) ? null : 'rgba(255, 255, 255, 0.08)';
            if (kind === 'purple') return WASH_VIOLET;
            if (kind === 'blue') return WASH_LINK;
            if (kind === 'green') return WASH_SKY;
            if (kind === 'yellow') return WASH_ICE;
            return WASH_WHITE;
        }

        if (kind !== 'grey') {
            // Keep dark tinted callouts/blocks dark instead of flattening them to bright cobalt.
            if (L < 65) return kind === 'purple' ? VIOLET_DEEP : WELL;
            if (L > 195) return kind === 'purple' ? WASH_VIOLET : WASH_LINK;
            if (kind === 'purple') return VIOLET;
            if (kind === 'blue') return COBALT;
            if (kind === 'green') return WASH_SKY;
            if (kind === 'yellow') return WASH_ICE;
            return WASH_WHITE;
        }

        if (L <= 12) return WELL;
        if (L <= 47) return SURFACE;
        if (L <= 70) return PANEL;
        if (L <= 95) return ELEVATED;
        if (L <= 130) return RAISED;
        if (L <= 200) return ELEVATED;
        // Preserve white button pills; turn light-mode page surfaces black.
        return isInteractiveLightButton(el) ? WHITE : SURFACE;
    }

    function textMap(r, g, b, a) {
        if (a < 0.5) return null;
        var kind = classify(r, g, b);
        if (kind === 'grey') {
            var L = (r + g + b) / 3;
            if (L >= 235) return null;
            if (L <= 45) return TEXT_1;
            if (L >= 200) return TEXT_1;
            if (L >= 150) return TEXT_2;
            if (L >= 100) return MUTED;
            return SUBTLE;
        }
        if (kind === 'purple') return VIOLET_BRIGHT;
        if (kind === 'blue') return LINK;
        if (kind === 'green') return SKY;
        if (kind === 'yellow' || kind === 'orange') return ICE;
        if (kind === 'red') return WHITE;
        return LINK;
    }

    function borderMap(r, g, b, a) {
        if (a < 0.5) return null;
        var kind = classify(r, g, b);
        if (kind === 'purple') return VIOLET_BRIGHT;
        if (kind === 'blue') return LINK;
        if (kind !== 'grey') return BORDER;
        var L = (r + g + b) / 3;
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

    function ensureContrast(el) {
        if (!el || el.nodeType !== 1 || isToggleThumb(el)) return;
        var fg = null;
        try {
            fg = window.getComputedStyle(el).color;
        } catch (e) {
            fg = el.style ? el.style.color : null;
        }
        var fc = parseColor(fg);
        if (!fc) return;
        var lb = effectiveBgLuminance(el);
        if (contrastRatio(relativeLuminance(fc[0], fc[1], fc[2]), lb) < 4.5) {
            var target = lb > 0.35 ? '#000000' : TEXT_1;
            if (el.style.getPropertyValue('color') !== target) {
                el.style.setProperty('color', target, 'important');
            }
        }
    }

    function remapElement(el) {
        if (!el || !el.getAttribute) return;
        var styleAttr = el.getAttribute('style');
        if (!styleAttr || !HAS_RGB_RE.test(styleAttr)) return;

        var st = el.style;
        for (var i = 0; i < st.length; i++) {
            var prop = st.item(i);
            if (prop === 'background-image' || prop === 'background-position' || prop === 'background-size') continue;
            var value = st.getPropertyValue(prop);
            if (!HAS_RGB_RE.test(value)) continue;
            if (prop === 'background' && (value.indexOf('url(') !== -1 || value.indexOf('gradient(') !== -1)) continue;

            var mapper = null;
            if (prop === 'background-color' || prop === 'background') mapper = bgMap;
            else if (prop.indexOf('border') !== -1 || prop.indexOf('outline') !== -1) mapper = borderMap;
            else if (prop === 'color' || prop === 'fill' || prop === 'stroke' || prop.indexOf('-color') !== -1) mapper = textMap;
            else continue;

            // Replace only the rgb()/rgba() substring so shorthand borders keep width and style.
            var next = value.replace(RGB_RE_GLOBAL, function (match, r, g, b, a) {
                var alpha = a === undefined ? 1 : parseFloat(a);
                var mapped = mapper(parseInt(r, 10), parseInt(g, 10), parseInt(b, 10), alpha, el);
                return mapped || match;
            });

            if (next !== value) {
                st.setProperty(prop, next, st.getPropertyPriority(prop));
            }
        }
        ensureContrast(el);
    }

    var sidebarObserved = null;
    function updateSidebarState() {
        var html = document.documentElement;
        if (!html) return;
        var sb = document.querySelector('.notion-sidebar-container');
        var collapsed = !sb || sb.getBoundingClientRect().width < 40;
        var want = collapsed ? 'collapsed' : 'open';
        if (html.getAttribute('data-bb-sidebar') !== want) {
            html.setAttribute('data-bb-sidebar', want);
        }
        // Watch sidebar width directly instead of measuring layout on every mutation flush.
        if (sb && sb !== sidebarObserved && typeof ResizeObserver !== 'undefined') {
            sidebarObserved = sb;
            try {
                new ResizeObserver(updateSidebarState).observe(sb);
            } catch (e) {}
        }
    }

    function forceDark() {
        var html = document.documentElement;
        if (!html) return;
        if (!html.classList.contains('dark')) {
            try { html.classList.add('dark'); } catch (e) {}
        }
        if (html.style.getPropertyValue('color-scheme') !== 'dark') {
            html.style.setProperty('color-scheme', 'dark', 'important');
        }
        if (document.body && !document.body.classList.contains('dark')) {
            try { document.body.classList.add('dark'); } catch (e) {}
        }
        try {
            if (localStorage.getItem('theme') !== 'dark') localStorage.setItem('theme', 'dark');
        } catch (e) {}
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

        new MutationObserver(forceDark).observe(body, { attributes: true, attributeFilter: ['class'] });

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

        window.addEventListener('resize', updateSidebarState, { passive: true });
        return true;
    }

    function boot() {
        forceDark();
        pinThemeColor();
        injectFont();
        updateSidebarState();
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
