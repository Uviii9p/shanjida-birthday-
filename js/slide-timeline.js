/* ═══════════════════════════════════════════════════════════════
   SLIDE 2 — FRIENDSHIP TIMELINE
   Animated timeline progression, staggered card entrances
   ═══════════════════════════════════════════════════════════════ */
window.Birthday = window.Birthday || {};

Birthday.SlideTimeline = (function () {
    'use strict';

    var items = [], lineFill;

    function init() {
        items = Birthday.Utils.$$('.timeline-item');
        lineFill = document.querySelector('.timeline-line-fill');

        items.forEach(function (item) {
            item.addEventListener('click', function () {
                Birthday.Audio.playSFX('sparkle');
                var rect = item.getBoundingClientRect();
                Birthday.Effects.sparkles(rect.left + 25, rect.top + 25, 10);
            });
        });
    }

    function onEnter() {
        // Animate vertical connecting line
        if (lineFill) {
            gsap.fromTo(lineFill,
                { height: '0%' },
                { height: '100%', duration: 1.5, ease: 'power2.out' }
            );
        }

        // Staggered card entrance
        gsap.fromTo(items,
            { opacity: 0, x: -30 },
            {
                opacity: 1,
                x: 0,
                duration: 0.7,
                stagger: 0.2,
                ease: 'back.out(1.4)',
                onStart: function () {
                    items.forEach(function (el, i) {
                        setTimeout(function () {
                            el.classList.add('active');
                            Birthday.Audio.playSFX('pop');
                        }, i * 200);
                    });
                }
            }
        );
    }

    function onExit() {
        items.forEach(function (el) { el.classList.remove('active'); });
    }

    return {
        init: init,
        onEnter: onEnter,
        onExit: onExit
    };
})();
