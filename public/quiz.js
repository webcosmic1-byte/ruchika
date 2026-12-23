/* quiz.js — questions + submit */

(function () {
    'use strict';

    var QUIZ_QUESTIONS = [
        { question: "If we ever talk for the first time, what would you want to ask me?", name: "first_question" },
        { question: "What's your favourite subject, and why?", name: "favourite_subject" },
        { question: "If you got a completely free weekend, what would you do with it?", name: "free_weekend" },
        { question: "One song you can listen to on repeat?", name: "favourite_song" },
        { question: "Chai or coffee - and how do you like it?", name: "chai_or_coffee" },
        { question: "One habit of yours that you actually like?", name: "favourite_habit" },
        { question: "One place you really want to visit someday?", name: "dream_place" },
        { question: "One thing about Prem that you think is absolutely true?", name: "about_prem" }
    ];

    var quizContainer = document.getElementById('quiz-container');
    var startButton = document.getElementById('start-quiz-btn');
    var quizResults = document.getElementById('quiz-results');

    if (!quizContainer || !startButton) return;

    function buildQuizForm() {
        var formHTML = '<form id="answer-form" novalidate>';

        QUIZ_QUESTIONS.forEach(function (q, index) {
            formHTML +=
                '<div class="question-card fade-in">' +
                    '<p class="q-number">Question ' + (index + 1) + ' of ' + QUIZ_QUESTIONS.length + '</p>' +
                    '<h3>' + q.question + '</h3>' +
                    '<input type="text" name="' + q.name + '" maxlength="300" ' +
                    'placeholder="Type your answer..." autocomplete="off">' +
                '</div>';
        });

        formHTML += '<button type="submit" id="quiz-submit-btn">Send My Answers &rarr;</button>';
        formHTML += '<p class="form-error hidden" id="quiz-error"></p>';
        formHTML += '</form>';

        quizContainer.innerHTML = formHTML;
        document.getElementById('answer-form').addEventListener('submit', handleFormSubmit);
    }

    function handleFormSubmit(event) {
        event.preventDefault();

        var form = event.target;
        var formData = new FormData(form);
        var errorBox = document.getElementById('quiz-error');
        var submitBtn = document.getElementById('quiz-submit-btn');
        var answers = [];
        var firstEmpty = null;

        QUIZ_QUESTIONS.forEach(function (q) {
            var value = (formData.get(q.name) || '').trim();
            if (!value && !firstEmpty) firstEmpty = q.name;
            answers.push({ question: q.question, answer: value });
        });

        if (firstEmpty) {
            errorBox.textContent = 'Please fill every answer - even a one-word answer is fine.';
            errorBox.classList.remove('hidden');
            var field = form.querySelector('input[name="' + firstEmpty + '"]');
            if (field) field.focus();
            return;
        }

        errorBox.classList.add('hidden');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';

        fetch('/api/quiz', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ answers: answers })
        })
        .then(function (res) {
            return res.json().then(function (body) {
                return { ok: res.ok, body: body };
            });
        })
        .then(function (result) {
            if (!result.ok || !result.body.success) {
                throw new Error(result.body && result.body.message ? result.body.message : 'Server error');
            }
            quizContainer.innerHTML = '';
            quizResults.classList.remove('hidden');
            document.getElementById('score-text').textContent =
                'Your answers reached me safely. Thank you for taking the time.';
            quizResults.scrollIntoView({ behavior: 'smooth', block: 'center' });
        })
        .catch(function (err) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Send My Answers →';
            errorBox.textContent = 'Could not send right now. Please try again in a moment.';
            errorBox.classList.remove('hidden');
            console.error('Submit failed:', err);
        });
    }

    startButton.addEventListener('click', function () {
        quizResults.classList.add('hidden');
        buildQuizForm();
    });
})();
