/* ═══════════════════════════════════════════════════════════════
   UTILS — Shared helper functions
   ═══════════════════════════════════════════════════════════════ */
window.Birthday = window.Birthday || {};

Birthday.Utils = (function () {
    'use strict';

    /* ── Performance tier detection ── */
    function getPerformanceTier() {
        try {
            var canvas = document.createElement('canvas');
            var gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
            if (!gl) return 'low';
            var dbg = gl.getExtension('WEBGL_debug_renderer_info');
            var renderer = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '';
            if (/nvidia|radeon|geforce|rtx|gtx|rx\s?\d/i.test(renderer)) return 'high';
            if (/apple|m[12345]/i.test(renderer)) return 'high';
            return 'medium';
        } catch (_) { return 'medium'; }
    }

    /* ── Device helpers ── */
    function isMobile() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
            || window.innerWidth < 768
            || ('ontouchstart' in window && navigator.maxTouchPoints > 0);
    }

    function isTouchDevice() {
        return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    }

    /* ── Math helpers ── */
    function random(min, max) { return Math.random() * (max - min) + min; }
    function randomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
    function lerp(a, b, t) { return a + (b - a) * t; }
    function clamp(val, min, max) { return Math.max(min, Math.min(max, val)); }

    /* ── State persistence ── */
    var STORAGE_PREFIX = 'bday_';

    function saveState(key, value) {
        try { localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value)); } catch (_) {}
    }

    function loadState(key, fallback) {
        try {
            var v = localStorage.getItem(STORAGE_PREFIX + key);
            return v !== null ? JSON.parse(v) : fallback;
        } catch (_) { return fallback; }
    }

    /* ── Timing helpers ── */
    function debounce(fn, ms) {
        var timer;
        return function () {
            var ctx = this, args = arguments;
            clearTimeout(timer);
            timer = setTimeout(function () { fn.apply(ctx, args); }, ms);
        };
    }

    function throttle(fn, ms) {
        var last = 0;
        return function () {
            var now = Date.now();
            if (now - last >= ms) {
                last = now;
                fn.apply(this, arguments);
            }
        };
    }

    /* ── Vibration ── */
    function vibrate(pattern) {
        if (navigator.vibrate) {
            navigator.vibrate(pattern);
        }
    }

    /* ── Particle counts based on tier ── */
    function particleCount(high, medium, low) {
        var tier = getPerformanceTier();
        if (tier === 'high') return high;
        if (tier === 'medium') return medium;
        return low;
    }

    /* ── DOM helper ── */
    function $(sel) { return document.querySelector(sel); }
    function $$(sel) { return Array.from(document.querySelectorAll(sel)); }

    /* ── Public API ── */
    return {
        getPerformanceTier: getPerformanceTier,
        isMobile: isMobile,
        isTouchDevice: isTouchDevice,
        random: random,
        randomInt: randomInt,
        lerp: lerp,
        clamp: clamp,
        saveState: saveState,
        loadState: loadState,
        debounce: debounce,
        throttle: throttle,
        vibrate: vibrate,
        particleCount: particleCount,
        $: $,
        $$: $$
    };
})();
