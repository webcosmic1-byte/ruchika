/* like.js - "Do you like me?" game
   Yes  -> khush message
   No   -> naya sawaal (5 tak)
   5 No -> No button cursor se bhaagta hai
*/

(function () {
    'use strict';

    var card = document.getElementById('like-card');
    var questionEl = document.getElementById('like-question');
    var stepEl = document.getElementById('like-step');
    var yesBtn = document.getElementById('like-yes');
    var noBtn = document.getElementById('like-no');
    var hintEl = document.getElementById('like-hint');
    var resultEl = document.getElementById('like-result');
    var actionsEl = document.getElementById('like-actions');

    if (!card || !questionEl || !yesBtn || !noBtn) return;

    var QUESTIONS = [
        'Kya tum mujhe pasand karti ho?',
        'Sach me? Ek baar phir soch lo...',
        'Agar mai tumhe roz yaad karta hoon to?',
        'Itna pyaara page bana diya, phir bhi nahi?',
        'Aakhri baar poochh raha hoon - pakka nahi?'
    ];

    var NO_LABELS = ['Nahi', 'Sach me nahi?', 'Nahi?', 'Phir bhi nahi?', 'Pakka nahi?'];

    var step = 0;
    var running = false;
    var escapeCount = 0;

    function setQuestion(index) {
        questionEl.classList.add('fade');

        setTimeout(function () {
            questionEl.textContent = QUESTIONS[index];
            noBtn.textContent = NO_LABELS[index] || 'Nahi';
            if (stepEl) stepEl.textContent = 'Sawaal ' + (index + 1) + ' of ' + QUESTIONS.length;
            questionEl.classList.remove('fade');
        }, 220);
    }

    // ---------- No button bhaagta hai ----------
    function runAway() {
        escapeCount++;

        if (!running) {
            running = true;
            noBtn.classList.add('running');
            if (hintEl) hintEl.textContent = 'Lagta hai button ko bhi sharam aa gayi hai.';
        }

        var btnW = noBtn.offsetWidth;
        var btnH = noBtn.offsetHeight;
        var maxX = Math.max(10, window.innerWidth - btnW - 20);
        var maxY = Math.max(10, window.innerHeight - btnH - 20);

        var x = Math.random() * maxX;
        var y = Math.random() * maxY;

        noBtn.style.left = x + 'px';
        noBtn.style.top = y + 'px';

        // har baar thoda chhota
        var scale = Math.max(0.62, 1 - escapeCount * 0.04);
        noBtn.style.transform = 'scale(' + scale + ')';
    }

    noBtn.addEventListener('pointerenter', function () {
        if (running) runAway();
    });

    // touch par pointerenter kabhi kabhi nahi chalta
    noBtn.addEventListener('pointerdown', function (event) {
        if (!running) return;
        event.preventDefault();
        runAway();
    });

    // ---------- No click ----------
    noBtn.addEventListener('click', function (event) {
        if (running) {
            event.preventDefault();
            runAway();
            return;
        }

        if (step < QUESTIONS.length - 1) {
            step++;
            setQuestion(step);
            return;
        }

        // aakhri sawaal ke baad bhi No -> bhaago
        runAway();
    });

    // ---------- Yes click ----------
    yesBtn.addEventListener('click', function () {
        actionsEl.classList.add('hidden');
        questionEl.classList.add('hidden');
        if (hintEl) hintEl.textContent = '';
        if (stepEl) stepEl.classList.add('hidden');

        resultEl.classList.remove('hidden');
        resultEl.innerHTML =
            '<h3>Mujhe pata tha.</h3>' +
            '<p>Ye page tumhare liye hi banaya tha. Neeche ki taraf ' +
            'ek chhota sa note bhi hai - padh lena.</p>' +
            '<a href="#message" class="cta-button" style="margin-top:20px">A Note &rarr;</a>';

        // jawab Google Sheet me bhi chala jaye
        fetch('/api/quiz', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                answers: [{
                    question: 'Kya tum mujhe pasand karti ho?',
                    answer: 'Yes'
                }]
            })
        }).catch(function () {});

        if (window.PR && window.PR.burstAt) {
            var rect = card.getBoundingClientRect();
            window.PR.burstAt(rect.left + rect.width / 2, rect.top + 60);
            setTimeout(function () {
                window.PR.burstAt(rect.left + rect.width / 2, rect.top + 60);
            }, 220);
        }
    });

    // ---------- reset on resize (button screen me rahe) ----------
    window.addEventListener('resize', function () {
        if (!running) return;
        var btnW = noBtn.offsetWidth;
        var btnH = noBtn.offsetHeight;
        var left = parseFloat(noBtn.style.left) || 0;
        var top = parseFloat(noBtn.style.top) || 0;

        if (left > window.innerWidth - btnW) noBtn.style.left = Math.max(10, window.innerWidth - btnW - 20) + 'px';
        if (top > window.innerHeight - btnH) noBtn.style.top = Math.max(10, window.innerHeight - btnH - 20) + 'px';
    });

    setQuestion(0);
})();
