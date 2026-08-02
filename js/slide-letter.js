/* ═══════════════════════════════════════════════════════════════
   SLIDE 4 — BIRTHDAY LETTER
   Envelope flap unfolding, paper reveal, line-by-line ink writing
   ═══════════════════════════════════════════════════════════════ */
window.Birthday = window.Birthday || {};

Birthday.SlideLetter = (function () {
    'use strict';

    var envelope, paper, lines = [], hintEl;
    var isOpen = false;

    function init() {
        envelope = document.getElementById('envelope');
        paper = document.getElementById('letter-paper');
        lines = Birthday.Utils.$$('.letter-line');
        hintEl = document.getElementById('letter-hint');

        if (envelope) {
            envelope.addEventListener('click', openLetter);
        }
    }

    function openLetter() {
        if (isOpen) return;
        isOpen = true;

        envelope.classList.add('opened');
        if (hintEl) hintEl.style.opacity = '0';

        Birthday.Audio.playSFX('paper');
        Birthday.Audio.setPhase('emotional');

        setTimeout(function () {
            paper.classList.add('visible');

            // Line-by-line reveal animation
            gsap.fromTo(lines,
                { opacity: 0, y: 15 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.8,
                    stagger: 0.5,
                    ease: 'power2.out',
                    onStart: function () {
                        Birthday.Audio.playSFX('chime');
                    }
                }
            );

            // Sparkles on golden border
            var rect = paper.getBoundingClientRect();
            Birthday.Effects.sparkles(rect.left + rect.width / 2, rect.top + 20, 20);
        }, 500);
    }

    function onEnter() {
        if (hintEl && !isOpen) {
            gsap.to(hintEl, { opacity: 1, duration: 0.6, delay: 0.5 });
        }
    }

    function onExit() {}

    return {
        init: init,
        onEnter: onEnter,
        onExit: onExit
    };
})();
