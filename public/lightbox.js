/* lightbox.js — certificate full screen preview */

(function () {
    'use strict';

    var lightbox = document.getElementById('lightbox');
    var lightboxImg = document.getElementById('lightbox-img');
    var lightboxCaption = document.getElementById('lightbox-caption');
    var lightboxClose = document.getElementById('lightbox-close');

    if (!lightbox || !lightboxImg) return;

    function open(img) {
        lightboxImg.src = img.currentSrc || img.src;
        lightboxImg.alt = img.alt;
        if (lightboxCaption) lightboxCaption.textContent = img.dataset.cert || '';
        lightbox.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    function close() {
        lightbox.classList.add('hidden');
        lightboxImg.src = '';
        document.body.style.overflow = '';
    }

    document.querySelectorAll('.cert-card img').forEach(function (img) {
        img.addEventListener('click', function (event) {
            event.stopPropagation();
            open(img);
        });

        var card = img.closest('.cert-card');
        if (card) {
            card.addEventListener('click', function () { open(img); });
        }
    });

    if (lightboxClose) lightboxClose.addEventListener('click', close);

    lightbox.addEventListener('click', function (event) {
        if (event.target === lightbox || event.target === lightboxImg) close();
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && !lightbox.classList.contains('hidden')) close();
    });
})();
