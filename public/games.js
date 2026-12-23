/* =========================================
   games.js — ported from Prem's C++ programs
   Number Guess  <- number_guess.cpp
   Rock Paper Scissors <- rock_paper_scissors.cpp
   Logic wahi hai, sirf browser ke liye likha hai.
   ========================================= */

// ---------- Tabs ----------
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.game-panel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById('game-' + btn.dataset.game).classList.add('active');
    });
});

// =========================================
// 1. Number Guess  (C++: while(true), koi try limit nahi)
// =========================================
let secretNumber = 0;
let attempts = 0;
let guesses = [];
let guessOver = true;

const guessInput = document.getElementById('guess-input');
const guessBtn = document.getElementById('guess-btn');
const guessFeedback = document.getElementById('guess-feedback');
const guessHistory = document.getElementById('guess-history');
const guessRestart = document.getElementById('guess-restart');

function setGuessFeedback(text, type) {
    guessFeedback.textContent = text;
    guessFeedback.className = 'game-feedback' + (type ? ' ' + type : '');
}

function newGuessGame() {
    secretNumber = Math.floor(Math.random() * 100) + 1;
    attempts = 0;
    guesses = [];
    guessOver = false;

    guessInput.value = '';
    guessInput.disabled = false;
    guessBtn.disabled = false;
    guessHistory.textContent = '';
    setGuessFeedback('Maine 1 se 100 ke beech ek number socha hai. Guess karo.', '');
    guessInput.focus();
}

function playGuess() {
    if (guessOver) return;

    const raw = guessInput.value.trim();
    const value = Number(raw);

    if (raw === '' || !Number.isInteger(value) || value < 1 || value > 100) {
        setGuessFeedback('1 se 100 ke beech ka poora number daalo.', 'bad');
        guessInput.value = '';
        return;
    }

    if (guesses.includes(value)) {
        setGuessFeedback(`${value} pehle try kar chuke ho. Doosra number try karo.`, 'bad');
        guessInput.value = '';
        return;
    }

    guesses.push(value);
    attempts++;

    if (value === secretNumber) {
        guessOver = true;
        setGuessFeedback(
            `Sahi jawab! Number ${secretNumber} hi tha, aur tumne ${attempts} ${attempts === 1 ? 'try' : 'tries'} me nikaal liya.`,
            'good'
        );
        guessInput.disabled = true;
        guessBtn.disabled = true;
        guessHistory.textContent = 'Tumhare guesses: ' + guesses.join(', ');
        return;
    }

    const hint = value < secretNumber
        ? `Up jao — ${value} se bada number hai.`
        : `Down jao — ${value} se chhota number hai.`;

    setGuessFeedback(`${hint} (Try ${attempts})`, '');
    guessHistory.textContent = 'Tumhare guesses: ' + guesses.join(', ');
    guessInput.value = '';
    guessInput.focus();
}

guessBtn.addEventListener('click', playGuess);

guessInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        event.preventDefault();
        playGuess();
    }
});

guessRestart.addEventListener('click', newGuessGame);

newGuessGame();

// =========================================
// 2. Rock Paper Scissors  (C++: bot tumhe harane wala)
// =========================================
const MOVES = { 1: 'Rock', 2: 'Paper', 3: 'Scissors' };
const BEATS = { 1: 3, 2: 1, 3: 2 };          // 1 beats 3, 2 beats 1, 3 beats 2
const COUNTER = { 1: 2, 2: 3, 3: 1 };        // jo tumne chuna, usko harane wali chal
const CHEAT_CHANCE = 70;                     // 70% baar bot tumhe padh leta hai

let userScore = 0;
let botScore = 0;
let lastUser = -1;

const rpsYou = document.getElementById('rps-you');
const rpsMe = document.getElementById('rps-me');
const rpsFeedback = document.getElementById('rps-feedback');
const rpsRestart = document.getElementById('rps-restart');

function botMove() {
    if (lastUser === -1) {
        return Math.floor(Math.random() * 3) + 1;   // pehli baar random
    }
    const chance = Math.floor(Math.random() * 100);
    if (chance < CHEAT_CHANCE) {
        return COUNTER[lastUser];                   // tumhari pichhli chal ka jawab
    }
    return Math.floor(Math.random() * 3) + 1;       // 30% random, taaki tum jeet sako
}

function resetRps() {
    userScore = 0;
    botScore = 0;
    lastUser = -1;
    rpsYou.textContent = '0';
    rpsMe.textContent = '0';
    rpsFeedback.textContent = 'Apna move chuno. Bot tumhe harane aaya hai!';
    rpsFeedback.className = 'game-feedback';
}

function playRps(userMove) {
    const bot = botMove();

    let result;
    if (userMove === bot) {
        result = `Draw — dono ne ${MOVES[userMove]} chuna.`;
    } else if (BEATS[userMove] === bot) {
        userScore++;
        result = `${MOVES[userMove]} ne ${MOVES[bot]} ko haraya. Tum jeete!`;
    } else {
        botScore++;
        result = `${MOVES[bot]} ne ${MOVES[userMove]} ko haraya. Bot jeeta!`;
    }

    rpsYou.textContent = userScore;
    rpsMe.textContent = botScore;
    rpsFeedback.textContent = `Tum: ${MOVES[userMove]} | Bot: ${MOVES[bot]} — ${result}`;
    rpsFeedback.className = 'game-feedback ' + (userScore > botScore ? 'good' : botScore > userScore ? 'bad' : '');

    lastUser = userMove;
}

document.querySelectorAll('.rps-btn').forEach(btn => {
    btn.addEventListener('click', () => playRps(Number(btn.dataset.move)));
});

rpsRestart.addEventListener('click', resetRps);
