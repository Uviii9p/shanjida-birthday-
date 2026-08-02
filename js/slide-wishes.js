/* ═══════════════════════════════════════════════════════════════
   SLIDE 6 — BIRTHDAY WISHES
   Firefly canvas particles, line-by-line typography fade in
   ═══════════════════════════════════════════════════════════════ */
window.Birthday = window.Birthday || {};

Birthday.SlideWishes = (function () {
    'use strict';

    var wishLines = [], firefliesCanvas, ffCtx;
    var fireflies = [], animatingFF = false;

    function init() {
        wishLines = Birthday.Utils.$$('.wish-line');
        firefliesCanvas = document.getElementById('fireflies-canvas');
        if (firefliesCanvas) {
            ffCtx = firefliesCanvas.getContext('2d');
            resize();
            window.addEventListener('resize', resize);
        }
    }

    function resize() {
        if (!firefliesCanvas) return;
        firefliesCanvas.width = window.innerWidth;
        firefliesCanvas.height = window.innerHeight;
    }

    function createFireflies() {
        var count = Birthday.Utils.particleCount(35, 20, 10);
        fireflies = [];

        for (var i = 0; i < count; i++) {
            fireflies.push({
                x: Birthday.Utils.random(0, firefliesCanvas.width),
                y: Birthday.Utils.random(0, firefliesCanvas.height),
                radius: Birthday.Utils.random(1.5, 3.5),
                color: 'hsla(' + Birthday.Utils.random(40, 60) + ', 100%, 75%, ',
                alpha: Birthday.Utils.random(0.2, 0.8),
                speedX: Birthday.Utils.random(-0.5, 0.5),
                speedY: Birthday.Utils.random(-0.5, 0.5),
                pulseSpeed: Birthday.Utils.random(0.02, 0.05),
                pulsePhase: Birthday.Utils.random(0, Math.PI * 2)
            });
        }
    }

    function animateFireflies() {
        if (!animatingFF || !ffCtx) return;
        requestAnimationFrame(animateFireflies);

        ffCtx.clearRect(0, 0, firefliesCanvas.width, firefliesCanvas.height);

        fireflies.forEach(function (f) {
            f.x += f.speedX;
            f.y += f.speedY;
            f.pulsePhase += f.pulseSpeed;

            if (f.x < 0) f.x = firefliesCanvas.width;
            if (f.x > firefliesCanvas.width) f.x = 0;
            if (f.y < 0) f.y = firefliesCanvas.height;
            if (f.y > firefliesCanvas.height) f.y = 0;

            var alpha = f.alpha * (0.5 + 0.5 * Math.sin(f.pulsePhase));

            ffCtx.beginPath();
            ffCtx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
            ffCtx.fillStyle = f.color + alpha + ')';
            ffCtx.shadowBlur = 10;
            ffCtx.shadowColor = 'rgba(255, 220, 100, 0.8)';
            ffCtx.fill();
        });
    }

    function onEnter() {
        // Start fireflies
        if (firefliesCanvas) {
            createFireflies();
            animatingFF = true;
            animateFireflies();
        }

        // Fade in wish lines line by line
        gsap.fromTo(wishLines,
            { opacity: 0, y: 25 },
            {
                opacity: 1,
                y: 0,
                duration: 1.0,
                stagger: 0.6,
                ease: 'power2.out',
                onStart: function () {
                    Birthday.Audio.playSFX('sparkle');
                }
            }
        );
    }

    function onExit() {
        animatingFF = false;
    }

    return {
        init: init,
        onEnter: onEnter,
        onExit: onExit
    };
})();
