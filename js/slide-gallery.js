/* ═══════════════════════════════════════════════════════════════
   SLIDE 3 — PHOTO GALLERY
   Polaroid floating cards, hover rotation, popup modal with blur
   ═══════════════════════════════════════════════════════════════ */
window.Birthday = window.Birthday || {};

Birthday.SlideGallery = (function () {
    'use strict';

    var polaroids = [], popup, popupImg, popupClose, popupBackdrop;

    function init() {
        polaroids = Birthday.Utils.$$('.polaroid');
        popup = document.getElementById('photo-popup');
        popupImg = document.querySelector('.popup-img');
        popupClose = document.querySelector('.popup-close');
        popupBackdrop = document.querySelector('.popup-backdrop');

        polaroids.forEach(function (p) {
            p.addEventListener('click', function () {
                openPopup(p);
            });
        });

        if (popupClose) popupClose.addEventListener('click', closePopup);
        if (popupBackdrop) popupBackdrop.addEventListener('click', closePopup);
    }

    function openPopup(polaroid) {
        if (!popup || !popupImg) return;

        var imgDiv = polaroid.querySelector('.polaroid-img');
        var clone = imgDiv.cloneNode(true);

        popupImg.innerHTML = '';
        popupImg.appendChild(clone);
        popup.classList.remove('hidden');

        Birthday.Audio.playSFX('whoosh');
        Birthday.Effects.spawnPetals(6);

        gsap.fromTo('.popup-frame',
            { scale: 0.7, opacity: 0 },
            { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.7)' }
        );
    }

    function closePopup() {
        if (!popup) return;
        gsap.to('.popup-frame', {
            scale: 0.8,
            opacity: 0,
            duration: 0.3,
            ease: 'power2.in',
            onComplete: function () {
                popup.classList.add('hidden');
            }
        });
    }

    function onEnter() {
        // Floating entrance animation
        gsap.fromTo(polaroids,
            { opacity: 0, y: 40, scale: 0.8 },
            {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.8,
                stagger: 0.15,
                ease: 'back.out(1.5)',
                onComplete: function () {
                    Birthday.Effects.spawnPetals(10);
                }
            }
        );
    }

    function onExit() {
        closePopup();
    }

    return {
        init: init,
        onEnter: onEnter,
        onExit: onExit
    };
})();
