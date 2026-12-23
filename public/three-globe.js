/* three-globe.js — hero background globe */

(function () {
    'use strict';

    var PR = window.PR || {};
    if (typeof THREE === 'undefined' || !PR.createScene) return;

    var container = document.getElementById('hero-globe');
    if (!container) return;

    var RADIUS = 1.7;
    var DOTS = 2200;

    PR.createScene(container, function (ctx) {
        var root = ctx.content;

        var positions = new Float32Array(DOTS * 3);
        var golden = Math.PI * (3 - Math.sqrt(5));

        for (var i = 0; i < DOTS; i++) {
            var y = 1 - (i / (DOTS - 1)) * 2;
            var r = Math.sqrt(Math.max(0, 1 - y * y));
            var theta = golden * i;

            positions[i * 3] = Math.cos(theta) * r * RADIUS;
            positions[i * 3 + 1] = y * RADIUS;
            positions[i * 3 + 2] = Math.sin(theta) * r * RADIUS;
        }

        var geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        root.add(new THREE.Points(geo, new THREE.PointsMaterial({
            size: 0.028,
            map: PR.dotTexture,
            color: new THREE.Color(0xA57D8A),
            transparent: true,
            opacity: 0.75,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        })));

        root.add(new THREE.Mesh(
            new THREE.SphereGeometry(RADIUS * 1.02, 48, 48),
            new THREE.ShaderMaterial({
                uniforms: {
                    glowColor: { value: new THREE.Color(0x6C9A8B) },
                    intensity: { value: 0.8 }
                },
                vertexShader: [
                    'varying vec3 vN; varying vec3 vV;',
                    'void main(){',
                    '  vec4 mv = modelViewMatrix * vec4(position,1.0);',
                    '  vN = normalize(normalMatrix * normal);',
                    '  vV = normalize(-mv.xyz);',
                    '  gl_Position = projectionMatrix * mv;',
                    '}'
                ].join('\n'),
                fragmentShader: [
                    'uniform vec3 glowColor; uniform float intensity;',
                    'varying vec3 vN; varying vec3 vV;',
                    'void main(){',
                    '  float rim = 1.0 - abs(dot(vN, vV));',
                    '  rim = pow(rim, 2.6) * intensity;',
                    '  gl_FragColor = vec4(glowColor * rim, rim);',
                    '}'
                ].join('\n'),
                transparent: true,
                blending: THREE.AdditiveBlending,
                side: THREE.BackSide,
                depthWrite: false
            })
        ));

        return null;
    }, {
        distance: 4.6,
        autoRotate: 0.0014,
        startRotX: 0.28,
        interactive: false
    });
})();
