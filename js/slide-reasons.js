/* ═══════════════════════════════════════════════════════════════
   SLIDE 5 — REASONS WHY YOU'RE AMAZING
   3D flip cards with messages, staggered entrance
   ═══════════════════════════════════════════════════════════════ */
window.Birthday = window.Birthday || {};

Birthday.SlideReasons = (function () {
    'use strict';

    var cards = [];

    function init() {
        cards = Birthday.Utils.$$('.flip-card');

        cards.forEach(function (card) {
            card.addEventListener('click', function () {
                card.classList.toggle('flipped');
                Birthday.Audio.playSFX('pop');

                var rect = card.getBoundingClientRect();
                Birthday.Effects.sparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 12);
            });
        });
    }

    function onEnter() {
        gsap.fromTo(cards,
            { opacity: 0, scale: 0.7, rotateY: -30 },
            {
                opacity: 1,
                scale: 1,
                rotateY: 0,
                duration: 0.7,
                stagger: 0.12,
                ease: 'back.out(1.6)',
                onStart: function () {
                    Birthday.Audio.playSFX('chime');
                }
            }
        );
    }

    function onExit() {
        cards.forEach(function (c) { c.classList.remove('flipped'); });
    }

    return {
        init: init,
        onEnter: onEnter,
        onExit: onExit
    };
})();
