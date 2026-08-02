/* ═══════════════════════════════════════════════════════════════
   APP — Main Application Controller
   Orchestrates module initialization, music toggles, fullscreen
   ═══════════════════════════════════════════════════════════════ */
(function () {
    'use strict';

    function init() {
        // Initialize all modules in sequence
        Birthday.Utils.saveState('visited', true);

        Birthday.Loader.init();
        Birthday.Audio.init();
        Birthday.Effects.init();
        Birthday.ThreeScene.init();

        Birthday.Landing.init();
        Birthday.Slides.init();

        Birthday.SlideCake.init();
        Birthday.SlideTimeline.init();
        Birthday.SlideLetter.init();
        Birthday.SlideReasons.init();
        Birthday.SlideWishes.init();
        Birthday.SlideFinal.init();

        setupGlobalControls();

        // Simulate preloading progress then trigger landing sequence
        var progress = 0;
        var loadTimer = setInterval(function () {
            progress += 15 + Math.random() * 20;
            Birthday.Loader.setProgress(progress);

            if (progress >= 100) {
                clearInterval(loadTimer);
                Birthday.Loader.hide(function () {
                    Birthday.Landing.playSequence(function () {
                        Birthday.Slides.start();
                    });
                });
            }
        }, 120);
    }

    function setupGlobalControls() {
        // Floating music toggle button
        var musicToggle = document.getElementById('music-toggle');
        var musicIcon = document.getElementById('music-icon');

        if (musicToggle) {
            musicToggle.addEventListener('click', function () {
                var isPlaying = Birthday.Audio.toggleMute();
                if (isPlaying) {
                    musicToggle.classList.remove('muted');
                    if (musicIcon) musicIcon.textContent = '🎵';
                } else {
                    musicToggle.classList.add('muted');
                    if (musicIcon) musicIcon.textContent = '🔇';
                }
            });
        }

        // Fullscreen toggle
        var fsToggle = document.getElementById('fullscreen-toggle');
        if (fsToggle) {
            fsToggle.addEventListener('click', function () {
                if (!document.fullscreenElement) {
                    document.documentElement.requestFullscreen().catch(function () {});
                } else {
                    if (document.exitFullscreen) document.exitFullscreen();
                }
            });
        }
    }

    // Launch on DOM Ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
