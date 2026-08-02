/* ═══════════════════════════════════════════════════════════════
   THREE SCENE — Three.js 3D background
   Floating hearts, sparkle particles, parallax camera
   ═══════════════════════════════════════════════════════════════ */
window.Birthday = window.Birthday || {};

Birthday.ThreeScene = (function () {
    'use strict';

    var U = Birthday.Utils;
    var scene, camera, renderer;
    var hearts = [];
    var particleSystem;
    var clock;
    var mouseX = 0, mouseY = 0;
    var isRunning = false;

    /* ── Initialize ── */
    function init() {
        var canvas = document.getElementById('three-canvas');

        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(
            60,
            window.innerWidth / window.innerHeight,
            0.1,
            200
        );
        camera.position.z = 35;

        renderer = new THREE.WebGLRenderer({
            canvas: canvas,
            alpha: true,
            antialias: !U.isMobile() // Save perf on mobile
        });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setClearColor(0x000000, 0); // transparent

        clock = new THREE.Clock();

        createLights();
        createHearts();
        createParticles();
        setupEvents();
        start();
    }

    /* ── Lights ── */
    function createLights() {
        var ambient = new THREE.AmbientLight(0xffc0cb, 0.4);
        scene.add(ambient);

        var pointLight1 = new THREE.PointLight(0xff69b4, 0.8, 60);
        pointLight1.position.set(5, 8, 15);
        scene.add(pointLight1);

        var pointLight2 = new THREE.PointLight(0xa855f7, 0.5, 60);
        pointLight2.position.set(-10, -5, 10);
        scene.add(pointLight2);

        var pointLight3 = new THREE.PointLight(0xfbbf24, 0.3, 50);
        pointLight3.position.set(8, -8, 5);
        scene.add(pointLight3);
    }

    /* ── Heart geometry ── */
    function createHeartShape() {
        var shape = new THREE.Shape();
        shape.moveTo(0, 0);
        shape.bezierCurveTo(0, -0.3, -0.6, -0.8, -1.2, -0.8);
        shape.bezierCurveTo(-1.8, -0.8, -2, -0.1, -2, 0.2);
        shape.bezierCurveTo(-2, 0.8, -1.2, 1.4, 0, 2.2);
        shape.bezierCurveTo(1.2, 1.4, 2, 0.8, 2, 0.2);
        shape.bezierCurveTo(2, -0.1, 1.8, -0.8, 1.2, -0.8);
        shape.bezierCurveTo(0.6, -0.8, 0, -0.3, 0, 0);
        return shape;
    }

    function createHearts() {
        var count = U.particleCount(12, 7, 3);
        var heartShape = createHeartShape();
        var geometry = new THREE.ExtrudeGeometry(heartShape, {
            depth: 0.4,
            bevelEnabled: true,
            bevelThickness: 0.12,
            bevelSize: 0.1,
            bevelSegments: 3
        });

        for (var i = 0; i < count; i++) {
            var hue = U.random(310, 345);
            var lightness = U.random(55, 75);
            var material = new THREE.MeshPhongMaterial({
                color: new THREE.Color('hsl(' + hue + ', 80%, ' + lightness + '%)'),
                transparent: true,
                opacity: U.random(0.2, 0.55),
                shininess: 80,
                side: THREE.DoubleSide
            });

            var heart = new THREE.Mesh(geometry, material);
            heart.position.set(
                U.random(-25, 25),
                U.random(-18, 18),
                U.random(-15, 5)
            );
            var s = U.random(0.2, 0.9);
            heart.scale.set(s, s, s);
            heart.rotation.set(
                U.random(0, Math.PI * 2),
                U.random(0, Math.PI * 2),
                Math.PI // flip right-side up
            );

            heart.userData = {
                rotSpeedX: U.random(0.001, 0.008),
                rotSpeedY: U.random(0.001, 0.006),
                floatSpeed: U.random(0.3, 0.8),
                floatAmp: U.random(1, 3),
                baseY: heart.position.y,
                baseX: heart.position.x,
                driftSpeed: U.random(0.1, 0.3)
            };

            hearts.push(heart);
            scene.add(heart);
        }
    }

    /* ── Sparkle particles ── */
    function createParticles() {
        var count = U.particleCount(400, 180, 80);
        var positions = new Float32Array(count * 3);
        var colors = new Float32Array(count * 3);
        var sizes = new Float32Array(count);

        var palette = [
            new THREE.Color('#ff6b9d'),
            new THREE.Color('#a855f7'),
            new THREE.Color('#fbbf24'),
            new THREE.Color('#f0abfc'),
            new THREE.Color('#e6e6fa'),
            new THREE.Color('#ffffff')
        ];

        for (var i = 0; i < count; i++) {
            positions[i * 3] = U.random(-35, 35);
            positions[i * 3 + 1] = U.random(-25, 25);
            positions[i * 3 + 2] = U.random(-20, 15);

            var color = palette[U.randomInt(0, palette.length - 1)];
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;

            sizes[i] = U.random(0.08, 0.25);
        }

        var geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        var material = new THREE.PointsMaterial({
            size: 0.18,
            vertexColors: true,
            transparent: true,
            opacity: 0.7,
            blending: THREE.AdditiveBlending,
            sizeAttenuation: true
        });

        particleSystem = new THREE.Points(geometry, material);
        scene.add(particleSystem);
    }

    /* ── Events ── */
    function setupEvents() {
        window.addEventListener('resize', function () {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });

        document.addEventListener('mousemove', function (e) {
            mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
            mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
        });

        document.addEventListener('touchmove', function (e) {
            var t = e.touches[0];
            mouseX = (t.clientX / window.innerWidth - 0.5) * 2;
            mouseY = (t.clientY / window.innerHeight - 0.5) * 2;
        }, { passive: true });
    }

    /* ── Animation loop ── */
    function animate() {
        if (!isRunning) return;
        requestAnimationFrame(animate);

        var elapsed = clock.getElapsedTime();

        // Parallax camera movement
        camera.position.x += (mouseX * 4 - camera.position.x) * 0.015;
        camera.position.y += (-mouseY * 3 - camera.position.y) * 0.015;
        camera.lookAt(0, 0, 0);

        // Animate hearts
        for (var i = 0; i < hearts.length; i++) {
            var h = hearts[i];
            var d = h.userData;
            h.rotation.x += d.rotSpeedX;
            h.rotation.y += d.rotSpeedY;
            h.position.y = d.baseY + Math.sin(elapsed * d.floatSpeed) * d.floatAmp;
            h.position.x = d.baseX + Math.sin(elapsed * d.driftSpeed + i) * 1.5;
        }

        // Animate particles
        if (particleSystem) {
            particleSystem.rotation.y = elapsed * 0.02;
            var pos = particleSystem.geometry.attributes.position.array;
            for (var j = 0; j < pos.length; j += 3) {
                pos[j + 1] += Math.sin(elapsed * 0.5 + pos[j] * 0.5) * 0.003;
            }
            particleSystem.geometry.attributes.position.needsUpdate = true;
        }

        renderer.render(scene, camera);
    }

    function start() {
        if (isRunning) return;
        isRunning = true;
        animate();
    }

    function stop() {
        isRunning = false;
    }

    /* ── Public API ── */
    return {
        init: init,
        start: start,
        stop: stop
    };
})();
