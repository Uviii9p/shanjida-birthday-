/* ═══════════════════════════════════════════════════════════════
   SLIDE 1 — BIRTHDAY CAKE
   Interactive candles, blowout sound, confetti, balloons, fireworks
   ═══════════════════════════════════════════════════════════════ */
window.Birthday = window.Birthday || {};

Birthday.SlideCake = (function () {
    'use strict';

    var candles = [];
    var blownCount = 0;
    var hintEl;

    function init() {
        candles = Birthday.Utils.$$('.candle');
        hintEl = document.getElementById('cake-hint');

        candles.forEach(function (candle) {
            candle.addEventListener('click', function () {
                blowOutCandle(candle);
            });
        });
    }

    function blowOutCandle(candle) {
        if (candle.classList.contains('blown')) return;

        candle.classList.add('blown');
        blownCount++;

        Birthday.Audio.playSFX('blowout');
        Birthday.Audio.playSFX('sparkle');

        // Sparkles around candle
        var rect = candle.getBoundingClientRect();
        Birthday.Effects.sparkles(rect.left + rect.width / 2, rect.top, 15);

        // All candles blown!
        if (blownCount === candles.length) {
            onAllCandlesBlown();
        }
    }

    function onAllCandlesBlown() {
        if (hintEl) {
            hintEl.textContent = '🎉 Yay! Wishes made!';
            hintEl.style.borderColor = 'var(--gold)';
        }

        Birthday.Audio.playSFX('chime');
        Birthday.Audio.setPhase('emotional');

        // Celebration explosion
        setTimeout(function () {
            Birthday.Effects.spawnConfetti(window.innerWidth / 2, window.innerHeight * 0.4, 150);
            Birthday.Effects.spawnBalloons(12);
            Birthday.Effects.spawnFireworks(5);
            Birthday.Effects.screenShake(5, 0.4);
        }, 300);
    }

    function onEnter() {
        if (hintEl) gsap.to(hintEl, { opacity: 1, duration: 0.6, delay: 0.5 });
    }

    function onExit() {}

    return {
        init: init,
        onEnter: onEnter,
        onExit: onExit
    };
})();
