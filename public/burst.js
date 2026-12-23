/* burst.js — particle burst on every .cta-button click */

(function () {
    'use strict';

    var canvas = document.getElementById('burst-canvas');
    if (!canvas) return;

    var REDUCE_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (REDUCE_MOTION) return;

    var ctx = canvas.getContext('2d');
    var particles = [];
    var COLORS = ['#E0A9B0', '#6C9A8B', '#FFFFFF', '#A57D8A'];

    function resize() {
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = window.innerWidth * dpr;
        canvas.height = window.innerHeight * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawn(x, y) {
        for (var i = 0; i < 26; i++) {
            var angle = (Math.PI * 2 * i) / 26 + Math.random() * 0.4;
            var speed = 2 + Math.random() * 5;
            particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 1.5,
                life: 1,
                size: 2 + Math.random() * 3.5,
                color: COLORS[Math.floor(Math.random() * COLORS.length)]
            });
        }
    }

    function loop() {
        requestAnimationFrame(loop);
        if (particles.length === 0) return;

        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        for (var i = particles.length - 1; i >= 0; i--) {
            var p = particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.12;
            p.vx *= 0.99;
            p.life -= 0.018;

            if (p.life <= 0) {
                particles.splice(i, 1);
                continue;
            }

            ctx.globalAlpha = Math.max(0, p.life);
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    }

    resize();
    window.addEventListener('resize', resize);
    loop();

    document.addEventListener('click', function (event) {
        var btn = event.target.closest ? event.target.closest('.cta-button') : null;
        if (!btn) return;

        var rect = btn.getBoundingClientRect();
        spawn(rect.left + rect.width / 2, rect.top + rect.height / 2);
    });

    // baaki modules bhi burst maang sakein
    window.PR = window.PR || {};
    window.PR.burstAt = spawn;
})();
