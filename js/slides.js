/* ═══════════════════════════════════════════════════════════════
   SLIDES — Slide navigation system
   Swipe gestures, keyboard arrows, progress bar, GSAP transitions
   ═══════════════════════════════════════════════════════════════ */
window.Birthday = window.Birthday || {};

Birthday.Slides = (function () {
    'use strict';

    var U = Birthday.Utils;
    var container, slides = [], currentSlide = 0, isAnimating = false;
    var progressFill, progressGlow, navPrev, navNext;
    var touchStartX = 0, touchStartY = 0;

    var slideControllers = [];

    function init() {
        container = document.getElementById('slides-container');
        slides = U.$$('.slide');
        progressFill = document.getElementById('progress-fill');
        progressGlow = document.getElementById('progress-glow');
        navPrev = document.getElementById('nav-prev');
        navNext = document.getElementById('nav-next');

        // Controllers for each slide
        slideControllers = [
            Birthday.SlideCake,
            Birthday.SlideTimeline,
            Birthday.SlideLetter,
            Birthday.SlideReasons,
            Birthday.SlideWishes,
            Birthday.SlideFinal
        ];

        setupEvents();
    }

    function start() {
        container.classList.remove('hidden');
        document.getElementById('controls').classList.remove('hidden');

        // Load saved slide if available
        var saved = U.loadState('current_slide', 0);
        goToSlide(saved, true);
    }

    function goToSlide(index, immediate) {
        if (index < 0 || index >= slides.length || (isAnimating && !immediate)) return;
        isAnimating = true;

        var prevIndex = currentSlide;
        currentSlide = index;
        U.saveState('current_slide', currentSlide);

        updateProgress();
        updateNavButtons();

        var prevSlideEl = slides[prevIndex];
        var nextSlideEl = slides[currentSlide];

        // Trigger exit on current slide controller
        if (slideControllers[prevIndex] && slideControllers[prevIndex].onExit && prevIndex !== currentSlide) {
            slideControllers[prevIndex].onExit();
        }

        if (immediate) {
            slides.forEach(function (s, i) {
                if (i === currentSlide) {
                    s.classList.add('active');
                    gsap.set(s, { opacity: 1, scale: 1 });
                } else {
                    s.classList.remove('active');
                    gsap.set(s, { opacity: 0, scale: 0.95 });
                }
            });
            if (slideControllers[currentSlide] && slideControllers[currentSlide].onEnter) {
                slideControllers[currentSlide].onEnter();
            }
            isAnimating = false;
            return;
        }

        Birthday.Audio.playSFX('whoosh');

        // Cinematic GSAP transition
        var dir = currentSlide > prevIndex ? 1 : -1;

        gsap.timeline({
            onComplete: function () {
                prevSlideEl.classList.remove('active');
                nextSlideEl.classList.add('active');
                isAnimating = false;

                if (slideControllers[currentSlide] && slideControllers[currentSlide].onEnter) {
                    slideControllers[currentSlide].onEnter();
                }
            }
        })
        .to(prevSlideEl, {
            opacity: 0,
            x: -dir * 60,
            scale: 0.92,
            duration: 0.5,
            ease: 'power2.in'
        })
        .fromTo(nextSlideEl,
            { opacity: 0, x: dir * 60, scale: 0.95, display: 'flex' },
            { opacity: 1, x: 0, scale: 1, duration: 0.6, ease: 'power2.out' },
            '-=0.2'
        );
    }

    function next() { goToSlide(currentSlide + 1); }
    function prev() { goToSlide(currentSlide - 1); }

    function updateProgress() {
        var pct = ((currentSlide + 1) / slides.length) * 100;
        if (progressFill) progressFill.style.width = pct + '%';
        if (progressGlow) progressGlow.style.left = 'calc(' + pct + '% - 10px)';
    }

    function updateNavButtons() {
        if (navPrev) navPrev.style.opacity = currentSlide === 0 ? '0.3' : '0.8';
        if (navNext) navNext.style.opacity = currentSlide === slides.length - 1 ? '0.3' : '0.8';
    }

    function setupEvents() {
        if (navNext) navNext.addEventListener('click', next);
        if (navPrev) navPrev.addEventListener('click', prev);

        // Keyboard navigation
        document.addEventListener('keydown', function (e) {
            if (container.classList.contains('hidden')) return;
            if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') next();
            if (e.key === 'ArrowLeft' || e.key === 'PageUp') prev();
        });

        // Touch swipe detection
        document.addEventListener('touchstart', function (e) {
            if (container.classList.contains('hidden')) return;
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        }, { passive: true });

        document.addEventListener('touchend', function (e) {
            if (container.classList.contains('hidden')) return;
            var touchEndX = e.changedTouches[0].clientX;
            var touchEndY = e.changedTouches[0].clientY;
            var dx = touchEndX - touchStartX;
            var dy = touchEndY - touchStartY;

            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
                if (dx < 0) next();
                else prev();
            }
        }, { passive: true });
    }

    return {
        init: init,
        start: start,
        goToSlide: goToSlide,
        next: next,
        prev: prev,
        get currentSlide() { return currentSlide; }
    };
})();
