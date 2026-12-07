const SYMBOLS = ["🦊", "🐙", "🌵", "🚀", "🎸", "🍕", "🧭", "💎"];

const deckEl = document.querySelector(".deck");
const movesEl = document.querySelector(".moves");
const timerEl = document.querySelector(".timer");
const starEls = document.querySelectorAll(".star");
const restartBtn = document.querySelector(".restart");
const modalEl = document.getElementById("endGameModal");
const finalMovesEl = document.querySelector(".final-moves");
const finalStarsEl = document.querySelector(".final-stars");
const finalTimeEl = document.querySelector(".final-time");
const exitBtn = document.querySelector(".exit");
const playAgainBtn = document.querySelector(".play-again");

let openCards = [];
let matchedPairs = 0;
let moves = 0;
let stars = 3;
let lockBoard = false;
let elapsedSeconds = 0;
let timerInterval = null;

function shuffle(items) {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function formatTime(totalSeconds) {
    const mins = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
    const secs = String(totalSeconds % 60).padStart(2, "0");
    return `${mins}:${secs}`;
}

function startTimer() {
    stopTimer();
    elapsedSeconds = 0;
    timerEl.textContent = "00:00";
    timerInterval = setInterval(() => {
        elapsedSeconds += 1;
        timerEl.textContent = formatTime(elapsedSeconds);
    }, 1000);
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function updateStars() {
    if (moves >= 22) {
        stars = 1;
    } else if (moves > 15) {
        stars = 2;
    } else {
        stars = 3;
    }
    starEls.forEach((el, index) => {
        el.classList.toggle("active", index < stars);
    });
}

function checkWin() {
    if (matchedPairs === 8) {
        stopTimer();
        finalMovesEl.textContent = String(moves);
        finalStarsEl.textContent = String(stars);
        finalTimeEl.textContent = formatTime(elapsedSeconds);
        modalEl.hidden = false;
    }
}

function handleCardClick(event) {
    const card = event.currentTarget;
    if (
        lockBoard ||
        card.classList.contains("open") ||
        card.classList.contains("matched")
    ) {
        return;
    }

    card.classList.add("open");
    openCards.push(card);

    if (openCards.length < 2) return;

    moves += 1;
    const currentMoves = moves;
    setTimeout(() => {
        movesEl.textContent = String(currentMoves);
        updateStars();
    }, 200);

    const [first, second] = openCards;
    const isMatch = first.dataset.symbol === second.dataset.symbol;

    if (isMatch) {
        first.classList.remove("open");
        second.classList.remove("open");
        first.classList.add("matched");
        second.classList.add("matched");
        openCards = [];
        matchedPairs += 1;
        checkWin();
    } else {
        lockBoard = true;
        setTimeout(() => {
            first.classList.remove("open");
            second.classList.remove("open");
            openCards = [];
            lockBoard = false;
        }, 750);
    }
}

function restartGame() {
    openCards = [];
    matchedPairs = 0;
    moves = 0;
    stars = 3;
    lockBoard = false;

    movesEl.textContent = "0";
    modalEl.hidden = true;
    updateStars();

    const deckSymbols = shuffle([...SYMBOLS, ...SYMBOLS]);
    deckEl.innerHTML = "";

    deckSymbols.forEach((symbol) => {
        const li = document.createElement("li");
        li.className = "card";
        li.dataset.symbol = symbol;
        li.innerHTML = `<span class="symbol">${symbol}</span>`;
        li.addEventListener("click", handleCardClick);
        deckEl.appendChild(li);
    });

    startTimer();
}

restartBtn.addEventListener("click", restartGame);
playAgainBtn.addEventListener("click", restartGame);
exitBtn.addEventListener("click", () => {
    modalEl.hidden = true;
});

document.addEventListener("DOMContentLoaded", restartGame);