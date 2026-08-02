/* ═══════════════════════════════════════════════════════════════
   LOADER — Loading screen with glowing heart animation
   ═══════════════════════════════════════════════════════════════ */
window.Birthday = window.Birthday || {};

Birthday.Loader = (function () {
    'use strict';

    var screen, bar;

    function init() {
        screen = document.getElementById('loading-screen');
        bar = document.getElementById('loader-bar');
    }

    function setProgress(pct) {
        if (bar) {
            bar.style.width = Math.min(100, Math.max(0, pct)) + '%';
        }
    }

    function hide(callback) {
        if (!screen) return;
        setProgress(100);

        setTimeout(function () {
            screen.classList.add('fade-out');
            setTimeout(function () {
                screen.classList.add('hidden');
                if (callback) callback();
            }, 800);
        }, 300);
    }

    return {
        init: init,
        setProgress: setProgress,
        hide: hide
    };
})();
