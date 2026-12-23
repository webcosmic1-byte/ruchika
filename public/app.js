/* app.js — loading screen, nav, back to top, scroll reveal */

(function () {
    'use strict';

    // ---------- loading screen + music ----------
    var loadingScreen = document.getElementById('loading-screen');
    var bgmPlayer = document.getElementById('bgm-player');

    if (loadingScreen) {
        loadingScreen.addEventListener('click', function () {
            if (bgmPlayer) {
                bgmPlayer.volume = 0.55;
                bgmPlayer.play().catch(function () {});
            }
            loadingScreen.classList.add('hidden');
            setTimeout(function () {
                loadingScreen.style.display = 'none';
            }, 900);
        });
    }

    // ---------- mobile nav ----------
    var navToggle = document.getElementById('nav-toggle');
    var navLinks = document.getElementById('nav-links');

    if (navToggle && navLinks) {
        navToggle.addEventListener('click', function () {
            navLinks.classList.toggle('open');
        });

        navLinks.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () {
                navLinks.classList.remove('open');
            });
        });
    }

    // ---------- back to top ----------
    var backToTop = document.getElementById('back-to-top');

    if (backToTop) {
        window.addEventListener('scroll', function () {
            var scrolled = window.scrollY || document.documentElement.scrollTop;
            backToTop.classList.toggle('show', scrolled > 400);
        }, { passive: true });

        backToTop.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // ---------- scroll reveal ----------
    var revealItems = document.querySelectorAll('.reveal');

    if ('IntersectionObserver' in window) {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });

        revealItems.forEach(function (item) { observer.observe(item); });
    } else {
        revealItems.forEach(function (item) { item.classList.add('visible'); });
    }
})();
