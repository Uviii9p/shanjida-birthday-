/* ═══════════════════════════════════════════════════════════════
   SLIDE 7 — FINAL CELEBRATION
   Glowing heartbeat, grand fireworks & confetti explosion climax
   ═══════════════════════════════════════════════════════════════ */
window.Birthday = window.Birthday || {};

Birthday.SlideFinal = (function () {
    'use strict';

    var heartEl, heartGlow, messageEl;

    function init() {
        heartEl = document.getElementById('final-heart');
        heartGlow = document.querySelector('.final-heart-glow');
        messageEl = document.getElementById('final-message');
    }

    function onEnter() {
        Birthday.Audio.setPhase('climax');

        // Heart beat animation sequence
        var tl = gsap.timeline();

        tl.to(heartEl, {
            opacity: 1,
            scale: 1,
            duration: 1.2,
            ease: 'back.out(1.8)',
            onStart: function () {
                Birthday.Audio.playSFX('heartbeat');
            }
        });

        tl.to(heartGlow, { opacity: 1, duration: 0.8 }, '-=0.5');

        tl.add(function () {
            if (heartEl) heartEl.classList.add('beating');
        });

        tl.to(messageEl, {
            opacity: 1,
            y: 0,
            duration: 1.0,
            ease: 'power2.out'
        }, '+=0.2');

        // Massive celebration burst climax!
        tl.add(function () {
            Birthday.Effects.celebrationBurst();
        }, '+=0.3');

        // Continuous ambient celebration fireworks
        this.interval = setInterval(function () {
            if (document.getElementById('slide-final').classList.contains('active')) {
                Birthday.Effects.spawnFireworks(2);
                if (Math.random() > 0.6) Birthday.Effects.spawnBalloons(3);
            }
        }, 4000);
    }

    function onExit() {
        if (this.interval) clearInterval(this.interval);
        if (heartEl) heartEl.classList.remove('beating');
    }

    return {
        init: init,
        onEnter: onEnter,
        onExit: onExit
    };
})();
