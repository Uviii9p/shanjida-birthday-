/* ═══════════════════════════════════════════════════════════════
   EFFECTS — Visual effects system
   Confetti, fireworks, cursor trail, screen shake, balloons, petals
   ═══════════════════════════════════════════════════════════════ */
window.Birthday = window.Birthday || {};

Birthday.Effects = (function () {
    'use strict';

    var U = Birthday.Utils;
    var canvas, ctx2d;
    var particles = [];
    var animating = false;
    var bokehsCreated = false;

    /* ── Initialize ── */
    function init() {
        canvas = document.getElementById('effects-canvas');
        ctx2d = canvas.getContext('2d');
        resize();
        window.addEventListener('resize', resize);
        initCursorTrail();
        initRipple();
        createBokehLights();
    }

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    /* ═══════ PARTICLE ENGINE ═══════ */
    function addParticle(p) {
        particles.push(p);
        if (!animating) animateParticles();
    }

    function animateParticles() {
        animating = true;
        ctx2d.clearRect(0, 0, canvas.width, canvas.height);

        particles = particles.filter(function (p) {
            // Physics
            p.x += p.vx;
            p.y += p.vy;
            p.vy += (p.gravity || 0);
            p.vx *= (p.friction || 1);
            p.rotation += (p.rotSpeed || 0);
            p.life -= (p.decay || 0.01);

            if (p.life <= 0) return false;

            // Draw
            ctx2d.save();
            ctx2d.translate(p.x, p.y);
            ctx2d.rotate(p.rotation * Math.PI / 180);
            ctx2d.globalAlpha = Math.max(0, p.life);

            if (p.shape === 'circle') {
                ctx2d.beginPath();
                ctx2d.arc(0, 0, p.size, 0, Math.PI * 2);
                ctx2d.fillStyle = p.color;
                ctx2d.fill();
            } else if (p.shape === 'star') {
                drawStar(ctx2d, 0, 0, p.size, p.color);
            } else {
                // Rectangle (confetti)
                ctx2d.fillStyle = p.color;
                ctx2d.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
            }

            ctx2d.restore();
            return true;
        });

        if (particles.length > 0) {
            requestAnimationFrame(animateParticles);
        } else {
            animating = false;
            ctx2d.clearRect(0, 0, canvas.width, canvas.height);
        }
    }

    function drawStar(ctx, cx, cy, r, color) {
        ctx.beginPath();
        for (var i = 0; i < 5; i++) {
            var angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
            var method = i === 0 ? 'moveTo' : 'lineTo';
            ctx[method](cx + r * Math.cos(angle), cy + r * Math.sin(angle));
        }
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
    }

    /* ═══════ CONFETTI ═══════ */
    function spawnConfetti(originX, originY, count) {
        count = count || 120;
        var cx = originX != null ? originX : canvas.width / 2;
        var cy = originY != null ? originY : canvas.height / 2;
        var hues = [0, 30, 50, 180, 270, 320, 340]; // colorful

        for (var i = 0; i < count; i++) {
            addParticle({
                x: cx,
                y: cy,
                vx: (Math.random() - 0.5) * 18,
                vy: Math.random() * -18 - 4,
                size: U.random(4, 10),
                color: 'hsl(' + hues[U.randomInt(0, hues.length - 1)] + ', 85%, ' + U.random(55, 75) + '%)',
                rotation: Math.random() * 360,
                rotSpeed: (Math.random() - 0.5) * 12,
                gravity: 0.25,
                friction: 0.99,
                life: 1,
                decay: 0.006 + Math.random() * 0.008,
                shape: 'rect'
            });
        }
    }

    /* ═══════ FIREWORKS ═══════ */
    function spawnFireworks(count) {
        count = count || 5;
        for (var i = 0; i < count; i++) {
            (function (delay) {
                setTimeout(function () {
                    var fx = U.random(canvas.width * 0.15, canvas.width * 0.85);
                    var fy = U.random(canvas.height * 0.1, canvas.height * 0.5);
                    fireworkBurst(fx, fy);
                    Birthday.Audio.playSFX('firework');
                }, delay);
            })(i * 350);
        }
    }

    function fireworkBurst(x, y) {
        var hue = U.random(0, 360);
        var numParticles = U.particleCount(60, 35, 20);

        for (var i = 0; i < numParticles; i++) {
            var angle = (i / numParticles) * Math.PI * 2;
            var speed = U.random(2, 9);
            addParticle({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: U.random(2, 5),
                color: 'hsl(' + (hue + U.random(-20, 20)) + ', 100%, ' + U.random(55, 80) + '%)',
                rotation: 0,
                rotSpeed: 0,
                gravity: 0.04,
                life: 1,
                decay: 0.012 + Math.random() * 0.018,
                shape: 'circle'
            });
        }
    }

    /* ═══════ SPARKLE BURST ═══════ */
    function sparkles(x, y, count) {
        count = count || 15;
        for (var i = 0; i < count; i++) {
            var angle = Math.random() * Math.PI * 2;
            var speed = U.random(1, 5);
            addParticle({
                x: x, y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: U.random(2, 4),
                color: 'hsl(' + U.random(30, 60) + ', 100%, 70%)',
                rotation: 0, rotSpeed: 0,
                gravity: -0.02,
                life: 1,
                decay: 0.02 + Math.random() * 0.02,
                shape: 'star'
            });
        }
    }

    /* ═══════ CURSOR HEART TRAIL ═══════ */
    function initCursorTrail() {
        var glow = document.getElementById('cursor-glow');
        if (U.isMobile()) return; // No cursor trail on mobile

        var throttled = U.throttle(function (x, y) {
            glow.style.left = x + 'px';
            glow.style.top = y + 'px';
            glow.style.opacity = '1';

            if (Math.random() > 0.65) {
                spawnCursorHeart(x, y);
            }
        }, 30);

        document.addEventListener('mousemove', function (e) {
            throttled(e.clientX, e.clientY);
        });

        document.addEventListener('mouseleave', function () {
            glow.style.opacity = '0';
        });

        // Touch trail (less frequent)
        document.addEventListener('touchmove', function (e) {
            var t = e.touches[0];
            if (Math.random() > 0.5) {
                spawnCursorHeart(t.clientX, t.clientY);
            }
        }, { passive: true });
    }

    function spawnCursorHeart(x, y) {
        var heart = document.createElement('div');
        heart.className = 'cursor-heart';
        heart.textContent = '♥';
        heart.style.left = x + 'px';
        heart.style.top = y + 'px';
        heart.style.color = 'hsl(' + U.random(300, 355) + ', 100%, 70%)';
        heart.style.fontSize = U.random(10, 20) + 'px';
        document.body.appendChild(heart);

        gsap.to(heart, {
            y: -60 - Math.random() * 40,
            x: U.random(-30, 30),
            opacity: 0,
            scale: 0.3,
            duration: 1.2,
            ease: 'power2.out',
            onComplete: function () { heart.remove(); }
        });
    }

    /* ═══════ CLICK RIPPLE ═══════ */
    function initRipple() {
        document.addEventListener('click', function (e) {
            createRipple(e.clientX, e.clientY);
        });

        document.addEventListener('touchstart', function (e) {
            var t = e.touches[0];
            createRipple(t.clientX, t.clientY);
        }, { passive: true });
    }

    function createRipple(x, y) {
        var ripple = document.createElement('div');
        ripple.className = 'click-ripple';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        document.body.appendChild(ripple);

        gsap.fromTo(ripple,
            { scale: 0, opacity: 0.6 },
            {
                scale: 3,
                opacity: 0,
                duration: 0.7,
                ease: 'power2.out',
                onComplete: function () { ripple.remove(); }
            }
        );
    }

    /* ═══════ SCREEN SHAKE ═══════ */
    function screenShake(intensity, duration) {
        intensity = intensity || 5;
        duration = duration || 0.4;
        var repeats = Math.floor(duration / 0.04);

        gsap.to(document.body, {
            x: function () { return U.random(-intensity, intensity); },
            y: function () { return U.random(-intensity, intensity); },
            duration: 0.04,
            repeat: repeats,
            yoyo: true,
            ease: 'none',
            onComplete: function () {
                gsap.set(document.body, { x: 0, y: 0 });
            }
        });

        U.vibrate([50, 30, 50]);
    }

    /* ═══════ BALLOONS ═══════ */
    function spawnBalloons(count) {
        count = count || 10;
        var colors = ['#ff6b9d', '#a855f7', '#fbbf24', '#f472b6', '#c084fc', '#fb923c', '#38bdf8', '#34d399'];

        for (var i = 0; i < count; i++) {
            (function (delay) {
                setTimeout(function () {
                    var balloon = document.createElement('div');
                    balloon.className = 'balloon';
                    balloon.style.left = U.random(5, 90) + 'vw';
                    balloon.style.backgroundColor = colors[U.randomInt(0, colors.length - 1)];
                    document.body.appendChild(balloon);

                    gsap.fromTo(balloon,
                        { y: window.innerHeight + 80, scale: 0.3, opacity: 0 },
                        {
                            y: -150,
                            scale: 1,
                            opacity: 0.85,
                            x: '+=' + U.random(-80, 80),
                            duration: U.random(4, 7),
                            ease: 'power1.out',
                            onComplete: function () { balloon.remove(); }
                        }
                    );

                    Birthday.Audio.playSFX('pop');
                }, delay);
            })(i * 180);
        }
    }

    /* ═══════ PETALS ═══════ */
    function spawnPetals(count) {
        count = count || 15;
        var petalColors = ['#ff6b9d', '#ffb3d0', '#d4b8e5', '#fde68a'];

        for (var i = 0; i < count; i++) {
            var petal = document.createElement('div');
            petal.className = 'petal';
            petal.style.left = U.random(0, 100) + 'vw';
            petal.style.background = petalColors[U.randomInt(0, petalColors.length - 1)];
            petal.style.width = U.random(8, 16) + 'px';
            petal.style.height = petal.style.width;
            petal.style.setProperty('--petal-duration', U.random(5, 12) + 's');
            petal.style.animationDelay = U.random(0, 5) + 's';
            document.body.appendChild(petal);

            // Remove after animation
            setTimeout(function (el) { el.remove(); }.bind(null, petal), 15000);
        }
    }

    /* ═══════ BOKEH LIGHTS ═══════ */
    function createBokehLights() {
        if (bokehsCreated) return;
        bokehsCreated = true;
        var count = U.particleCount(8, 5, 3);
        var colors = ['rgba(255,107,157,0.12)', 'rgba(168,85,247,0.10)', 'rgba(251,191,36,0.08)', 'rgba(244,114,182,0.10)'];

        for (var i = 0; i < count; i++) {
            var bokeh = document.createElement('div');
            bokeh.className = 'bokeh-light';
            var size = U.random(100, 300);
            bokeh.style.width = size + 'px';
            bokeh.style.height = size + 'px';
            bokeh.style.left = U.random(-5, 95) + 'vw';
            bokeh.style.top = U.random(-5, 95) + 'vh';
            bokeh.style.background = colors[U.randomInt(0, colors.length - 1)];
            bokeh.style.setProperty('--bokeh-duration', U.random(8, 18) + 's');
            bokeh.style.animationDelay = U.random(0, 5) + 's';
            document.body.appendChild(bokeh);
        }
    }

    /* ═══════ BUTTERFLIES ═══════ */
    function spawnButterflies(count) {
        count = count || 5;
        var container = document.getElementById('butterfly-container');
        if (!container) return;

        var emojis = ['🦋', '🦋', '✨', '💫'];

        for (var i = 0; i < count; i++) {
            var b = document.createElement('div');
            b.className = 'butterfly';
            b.textContent = emojis[U.randomInt(0, emojis.length - 1)];
            b.style.left = U.random(5, 85) + 'vw';
            b.style.top = U.random(10, 80) + 'vh';
            b.style.setProperty('--fly-duration', U.random(10, 20) + 's');
            b.style.animationDelay = U.random(0, 5) + 's';
            b.style.opacity = U.random(0.4, 0.8);
            container.appendChild(b);
        }
    }

    /* ═══════ MASSIVE CELEBRATION ═══════ */
    function celebrationBurst() {
        spawnConfetti(canvas.width / 2, canvas.height / 2, 200);
        spawnFireworks(7);
        spawnBalloons(12);
        spawnPetals(25);
        screenShake(6, 0.5);

        // Delayed waves
        setTimeout(function () { spawnConfetti(canvas.width * 0.3, canvas.height * 0.3, 80); }, 800);
        setTimeout(function () { spawnConfetti(canvas.width * 0.7, canvas.height * 0.3, 80); }, 1200);
        setTimeout(function () { spawnFireworks(5); }, 2000);
    }

    /* ── Public API ── */
    return {
        init: init,
        spawnConfetti: spawnConfetti,
        spawnFireworks: spawnFireworks,
        sparkles: sparkles,
        screenShake: screenShake,
        spawnBalloons: spawnBalloons,
        spawnPetals: spawnPetals,
        spawnButterflies: spawnButterflies,
        celebrationBurst: celebrationBurst,
        createRipple: createRipple
    };
})();
