/* ═══════════════════════════════════════════════════════════════
   LANDING — Landing animation sequence
   Black screen -> Heartbeat pulse -> Typing animation -> CTA
   ═══════════════════════════════════════════════════════════════ */
window.Birthday = window.Birthday || {};

Birthday.Landing = (function () {
    'use strict';

    var section, heart, heartPulse, heartGlow, heroContent, heroText, heroSubtitle, ctaBtn, beginBtn;
    var easterEggCount = 0;

    function init() {
        section = document.getElementById('landing');
        heart = document.getElementById('landing-heart');
        heartPulse = document.querySelector('.landing-heart-pulse');
        heartGlow = document.querySelector('.landing-heart-glow');
        heroContent = document.getElementById('hero-content');
        heroText = document.getElementById('hero-text');
        heroSubtitle = document.getElementById('hero-subtitle');
        ctaBtn = document.getElementById('landing-cta');
        beginBtn = document.getElementById('begin-btn');

        setupEasterEgg();
    }

    function playSequence(onComplete) {
        section.classList.remove('hidden');

        // Timeline sequence with GSAP
        var tl = gsap.timeline();

        // 1. Heart appears and scales up
        tl.to(heart, {
            opacity: 1,
            scale: 1.2,
            duration: 1.2,
            ease: 'back.out(1.7)',
            onStart: function () {
                Birthday.Audio.playSFX('heartbeat');
            }
        });

        // 2. Pulse effect & glow
        tl.to(heartGlow, { opacity: 1, duration: 0.8 }, '-=0.5');
        tl.add(function () {
            if (heartPulse) heartPulse.classList.add('active');
        });

        // 3. Heart realistic pulse beats
        tl.to(heart, {
            scale: 1.35,
            duration: 0.2,
            yoyo: true,
            repeat: 3,
            ease: 'power1.inOut',
            onRepeat: function () {
                Birthday.Audio.playSFX('heartbeat');
            }
        });

        // 4. Explosion of sparkles from heart
        tl.add(function () {
            var rect = heart.getBoundingClientRect();
            Birthday.Effects.sparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 35);
        });

        // 5. Fade in hero content
        tl.to(heroContent, {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power2.out'
        }, '+=0.2');

        // 6. Type hero title
        tl.add(function () {
            typeText(heroText, 'Happy Birthday Shanjida', 70, function () {
                // Type subtitle after title finishes
                typeText(
                    heroSubtitle,
                    'Today is all about celebrating the most amazing person who has made my life brighter.',
                    35,
                    function () {
                        // Show CTA
                        gsap.to(ctaBtn, {
                            opacity: 1,
                            y: 0,
                            duration: 0.6,
                            ease: 'back.out(1.5)'
                        });
                        Birthday.Effects.spawnButterflies(4);
                    }
                );
            });
        });

        // Event listener for Begin button
        if (beginBtn) {
            beginBtn.addEventListener('click', function () {
                Birthday.Audio.startMusic();
                Birthday.Audio.playSFX('whoosh');

                // Transition out landing page
                gsap.to(section, {
                    opacity: 0,
                    scale: 1.05,
                    duration: 0.8,
                    ease: 'power2.inOut',
                    onComplete: function () {
                        section.classList.add('hidden');
                        if (onComplete) onComplete();
                    }
                });
            });
        }
    }

    function typeText(element, text, speed, callback) {
        element.textContent = '';
        var cursor = document.createElement('span');
        cursor.className = 'typing-cursor';
        element.appendChild(cursor);

        var index = 0;
        var timer = setInterval(function () {
            if (index < text.length) {
                element.insertBefore(document.createTextNode(text.charAt(index)), cursor);
                index++;
                if (index % 4 === 0) Birthday.Audio.playSFX('click');
            } else {
                clearInterval(timer);
                cursor.remove();
                if (callback) callback();
            }
        }, speed);
    }

    /* Easter Egg: Tapping heart 5 times */
    function setupEasterEgg() {
        if (!heart) return;
        heart.style.cursor = 'pointer';
        heart.addEventListener('click', function () {
            easterEggCount++;
            Birthday.Audio.playSFX('sparkle');
            Birthday.Effects.sparkles(
                heart.getBoundingClientRect().left + 40,
                heart.getBoundingClientRect().top + 40,
                15
            );

            if (easterEggCount === 5) {
                triggerEasterEgg();
                easterEggCount = 0;
            }
        });
    }

    function triggerEasterEgg() {
        var burst = document.createElement('div');
        burst.className = 'easter-egg-burst';
        document.body.appendChild(burst);

        Birthday.Effects.celebrationBurst();
        Birthday.Audio.playSFX('chime');

        setTimeout(function () { burst.remove(); }, 1000);
    }

    return {
        init: init,
        playSequence: playSequence
    };
})();
