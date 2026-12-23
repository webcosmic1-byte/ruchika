/* three-core.js — shared 3D helpers (dot texture, controls, scene factory) */

(function () {
    'use strict';

    window.PR = window.PR || {};

    if (typeof THREE === 'undefined') return;

    var REDUCE_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ---------- round dot texture ----------
    var dotTexture = (function () {
        var size = 64;
        var canvas = document.createElement('canvas');
        canvas.width = canvas.height = size;

        var ctx = canvas.getContext('2d');
        var g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
        g.addColorStop(0, 'rgba(255,255,255,1)');
        g.addColorStop(0.55, 'rgba(255,255,255,0.85)');
        g.addColorStop(1, 'rgba(255,255,255,0)');

        ctx.fillStyle = g;
        ctx.fillRect(0, 0, size, size);

        var tex = new THREE.CanvasTexture(canvas);
        tex.needsUpdate = true;
        return tex;
    })();

    // ---------- drag + zoom ----------
    function attachControls(state, dom, opts) {
        var dragging = false;
        var lastX = 0, lastY = 0;
        var idleTimer = null;
        var pinchStart = 0;

        function markActive() {
            state.userActive = true;
            clearTimeout(idleTimer);
            idleTimer = setTimeout(function () { state.userActive = false; }, 2200);
        }

        dom.addEventListener('pointerdown', function (e) {
            dragging = true;
            lastX = e.clientX;
            lastY = e.clientY;
            if (dom.setPointerCapture) dom.setPointerCapture(e.pointerId);
            markActive();
        });

        dom.addEventListener('pointermove', function (e) {
            if (!dragging) return;

            state.rotY += (e.clientX - lastX) * 0.006;
            state.rotX += (e.clientY - lastY) * 0.006;
            lastX = e.clientX;
            lastY = e.clientY;

            var limit = Math.PI / 2 - 0.05;
            state.rotX = Math.max(-limit, Math.min(limit, state.rotX));
            markActive();
        });

        function endDrag(e) {
            dragging = false;
            if (e && e.pointerId !== undefined && dom.releasePointerCapture &&
                dom.hasPointerCapture && dom.hasPointerCapture(e.pointerId)) {
                dom.releasePointerCapture(e.pointerId);
            }
        }

        dom.addEventListener('pointerup', endDrag);
        dom.addEventListener('pointercancel', endDrag);
        dom.addEventListener('pointerleave', endDrag);

        dom.addEventListener('wheel', function (e) {
            e.preventDefault();
            state.distance += e.deltaY * 0.0022;
            state.distance = Math.max(opts.minZoom, Math.min(opts.maxZoom, state.distance));
            markActive();
        }, { passive: false });

        dom.addEventListener('touchmove', function (e) {
            if (e.touches.length !== 2) return;

            var dx = e.touches[0].clientX - e.touches[1].clientX;
            var dy = e.touches[0].clientY - e.touches[1].clientY;
            var dist = Math.sqrt(dx * dx + dy * dy);

            if (!pinchStart) { pinchStart = dist; return; }

            state.distance += (pinchStart - dist) * 0.008;
            state.distance = Math.max(opts.minZoom, Math.min(opts.maxZoom, state.distance));
            pinchStart = dist;
            markActive();
        }, { passive: true });

        dom.addEventListener('touchend', function () { pinchStart = 0; });
    }

    // ---------- scene factory ----------
    function createScene(container, setup, opts) {
        if (!container) return null;

        var renderer;
        try {
            renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        } catch (err) {
            return null;
        }

        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(container.clientWidth, container.clientHeight);
        if ('outputEncoding' in renderer) renderer.outputEncoding = THREE.sRGBEncoding;
        container.appendChild(renderer.domElement);

        var scene = new THREE.Scene();
        var camera = new THREE.PerspectiveCamera(
            45, container.clientWidth / container.clientHeight, 0.1, 100
        );
        var content = new THREE.Group();
        scene.add(content);

        var state = {
            rotX: opts.startRotX !== undefined ? opts.startRotX : 0.2,
            rotY: 0,
            distance: opts.distance,
            userActive: false
        };

        var api = setup({ scene: scene, content: content, camera: camera });

        if (opts.interactive) {
            attachControls(state, container, {
                minZoom: opts.minZoom || 3.0,
                maxZoom: opts.maxZoom || 9.0
            });
        }

        var visible = true;
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) { visible = entry.isIntersecting; });
            }, { threshold: 0.01 }).observe(container);
        }

        function resize() {
            var w = container.clientWidth;
            var h = container.clientHeight;
            if (!w || !h) return;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
        }

        window.addEventListener('resize', resize);
        setTimeout(resize, 80);

        function animate() {
            requestAnimationFrame(animate);
            if (!visible) return;

            if (!state.userActive && !REDUCE_MOTION) {
                state.rotY += opts.autoRotate;
            }

            if (api && api.update) {
                api.update(state);
            } else {
                content.rotation.x = state.rotX;
                content.rotation.y = state.rotY;
            }

            camera.position.set(0, opts.camY || 0, state.distance);
            camera.lookAt(0, 0, 0);
            renderer.render(scene, camera);
        }

        animate();
        return api;
    }

    function addLights(scene, accent) {
        scene.add(new THREE.AmbientLight(0xffffff, 0.55));

        var key = new THREE.DirectionalLight(0xffffff, 1.1);
        key.position.set(4, 6, 6);
        scene.add(key);

        var rim = new THREE.PointLight(accent, 2.0, 24);
        rim.position.set(-5, -2, 4);
        scene.add(rim);

        var warm = new THREE.PointLight(0xE0A9B0, 1.4, 24);
        warm.position.set(3, -4, -4);
        scene.add(warm);
    }

    PR.dotTexture = dotTexture;
    PR.createScene = createScene;
    PR.addLights = addLights;
    PR.reduceMotion = REDUCE_MOTION;
})();
