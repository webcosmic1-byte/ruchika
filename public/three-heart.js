/* three-heart.js — interactive 3D heart */

(function () {
    'use strict';

    var PR = window.PR || {};
    if (typeof THREE === 'undefined' || !PR.createScene) return;

    var container = document.getElementById('stage-heart');
    if (!container) return;

    PR.createScene(container, function (ctx) {
        PR.addLights(ctx.scene, 0x6C9A8B);

        var shape = new THREE.Shape();
        var s = 0.055;
        var steps = 120;

        for (var i = 0; i <= steps; i++) {
            var t = (i / steps) * Math.PI * 2;
            var x = 16 * Math.pow(Math.sin(t), 3);
            var y = 13 * Math.cos(t) - 5 * Math.cos(2 * t)
                    - 2 * Math.cos(3 * t) - Math.cos(4 * t);

            if (i === 0) shape.moveTo(x * s, y * s);
            else shape.lineTo(x * s, y * s);
        }

        var geo = new THREE.ExtrudeGeometry(shape, {
            depth: 0.62,
            bevelEnabled: true,
            bevelThickness: 0.22,
            bevelSize: 0.18,
            bevelSegments: 16,
            curveSegments: 64
        });

        geo.center();
        geo.computeVertexNormals();

        ctx.content.add(new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({
            color: new THREE.Color(0xA57D8A),
            metalness: 0.45,
            roughness: 0.22,
            clearcoat: 1.0,
            clearcoatRoughness: 0.15,
            emissive: new THREE.Color(0x2A1C22)
        })));

        return null;
    }, {
        distance: 5.2,
        autoRotate: 0.004,
        camY: 0.35,
        startRotX: 0.1,
        interactive: true,
        minZoom: 3.0,
        maxZoom: 8.5
    });
})();
