/* three-galaxy.js — interactive spiral galaxy */

(function () {
    'use strict';

    var PR = window.PR || {};
    if (typeof THREE === 'undefined' || !PR.createScene) return;

    var container = document.getElementById('stage-galaxy');
    if (!container) return;

    var COUNT = 2200;
    var ARMS = 4;

    PR.createScene(container, function (ctx) {
        var group = ctx.content;

        var pos = new Float32Array(COUNT * 3);
        var col = new Float32Array(COUNT * 3);

        var cA = new THREE.Color(0xE0A9B0);
        var cB = new THREE.Color(0x6C9A8B);

        for (var i = 0; i < COUNT; i++) {
            var arm = i % ARMS;
            var t = Math.pow(Math.random(), 0.6);
            var radius = 0.25 + t * 2.0;
            var angle = (arm / ARMS) * Math.PI * 2 + t * 4.2 + (Math.random() - 0.5) * 0.45;
            var spread = 0.16 * (1 - t * 0.4);

            pos[i * 3] = Math.cos(angle) * radius + (Math.random() - 0.5) * spread;
            pos[i * 3 + 1] = (Math.random() - 0.5) * 0.28 * (1 - t * 0.6);
            pos[i * 3 + 2] = Math.sin(angle) * radius + (Math.random() - 0.5) * spread;

            var c = cA.clone().lerp(cB, Math.random() * 0.9);
            col[i * 3] = c.r;
            col[i * 3 + 1] = c.g;
            col[i * 3 + 2] = c.b;
        }

        var geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));

        group.add(new THREE.Points(geo, new THREE.PointsMaterial({
            size: 0.055,
            map: PR.dotTexture,
            vertexColors: true,
            transparent: true,
            opacity: 0.95,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        })));

        group.add(new THREE.Mesh(
            new THREE.SphereGeometry(0.16, 24, 24),
            new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.9 })
        ));

        group.rotation.x = -0.35;

        return {
            update: function (state) {
                group.rotation.z = state.rotY * 0.6;
                group.rotation.x = -0.35 + state.rotX * 0.5;

                if (!state.userActive && !PR.reduceMotion) {
                    group.rotation.z += 0.0016;
                }
            }
        };
    }, {
        distance: 6.5,
        autoRotate: 0,
        startRotX: 0,
        interactive: true,
        minZoom: 3.5,
        maxZoom: 10.0
    });
})();
