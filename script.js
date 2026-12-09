

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startScreen = document.getElementById("start-screen");
const startButton = document.getElementById("startButton");

// Game state
let gameStarted = false;
let gameOver = false;
let score = 0;

// Sound effects using Web Audio
let audioContext;

function playSound(frequency, duration = 0.15) {
    if (!audioContext) return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.15, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + duration
    );

    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
}

// Background music
let musicTimer;

function startMusic() {
    if (musicTimer) return;

    const notes = [261, 329, 392, 329, 293, 349, 440, 349];
    let index = 0;

    musicTimer = setInterval(() => {
        if (gameStarted && !gameOver) {
            playSound(notes[index], 0.3);
            index = (index + 1) % notes.length;
        }
    }, 450);
}

// Player
const player = {
    x: 100,
    y: 300,
    width: 40,
    height: 40,
    speed: 5
};

// Keyboard
const keys = {};

window.addEventListener("keydown", (e) => {
    keys[e.key] = true;

    if (e.key.startsWith("Arrow")) {
        e.preventDefault();
    }
});

window.addEventListener("keyup", (e) => {
    keys[e.key] = false;
});

// Clouds
let clouds = [
    { x: 150, y: 80, speed: 1 },
    { x: 450, y: 120, speed: 0.7 }
];

// Trees
let trees = [
    { x: 250, y: 350 },
    { x: 550, y: 350 },
    { x: 700, y: 350 }
];

// Coins
let coins = [];

// Reset game
function resetGame() {
    player.x = 100;
    player.y = 300;

    score = 0;
    gameOver = false;

    coins = [
        { x: 200, y: 320, collected: false },
        { x: 400, y: 320, collected: false },
        { x: 650, y: 320, collected: false }
    ];
}

// Start button
startButton.addEventListener("click", () => {
    audioContext = new (window.AudioContext ||
        window.webkitAudioContext)();

    audioContext.resume();

    resetGame();

    gameStarted = true;
    startScreen.style.display = "none";
    canvas.style.display = "block";

    startMusic();
});

// Background
function drawBackground() {
    ctx.fillStyle = "#87CEEB";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#228B22";
    ctx.fillRect(0, 400, canvas.width, 50);
}

// Clouds
function drawCloud(x, y) {
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(x, y, 25, 0, Math.PI * 2);
    ctx.arc(x + 30, y, 30, 0, Math.PI * 2);
    ctx.arc(x + 60, y, 25, 0, Math.PI * 2);
    ctx.fill();
}

function updateClouds() {
    clouds.forEach(cloud => {
        cloud.x += cloud.speed;

        if (cloud.x > canvas.width + 60) {
            cloud.x = -90;
        }

        drawCloud(cloud.x, cloud.y);
    });
}

// Trees
function drawTrees() {
    trees.forEach(tree => {
        ctx.fillStyle = "#8B4513";
        ctx.fillRect(tree.x + 15, tree.y + 30, 15, 40);

        ctx.fillStyle = "#006400";
        ctx.beginPath();
        ctx.arc(tree.x + 22, tree.y + 20, 30, 0, Math.PI * 2);
        ctx.fill();
    });
}

// Collision detection
function checkCollision() {
    trees.forEach(tree => {
        const treeBox = {
            x: tree.x + 5,
            y: tree.y + 30,
            width: 35,
            height: 40
        };

        if (
            player.x < treeBox.x + treeBox.width &&
            player.x + player.width > treeBox.x &&
            player.y < treeBox.y + treeBox.height &&
            player.y + player.height > treeBox.y
        ) {
            gameOver = true;
            playSound(120, 0.5);
        }
    });
}

// Coins
function drawCoins() {
    coins.forEach(coin => {
        if (!coin.collected) {
            ctx.fillStyle = "gold";
            ctx.beginPath();
            ctx.arc(coin.x, coin.y, 12, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = "orange";
            ctx.lineWidth = 3;
            ctx.stroke();
        }
    });
}

// Collect coins
function collectCoins() {
    coins.forEach(coin => {
        if (!coin.collected) {
            const centerX = player.x + player.width / 2;
            const centerY = player.y + player.height / 2;

            const distance = Math.hypot(
                centerX - coin.x,
                centerY - coin.y
            );

            if (distance < 28) {
                coin.collected = true;
                score += 10;
                playSound(700, 0.15);
            }
        }
    });
}

// Score
function drawScore() {
    ctx.fillStyle = "black";
    ctx.font = "bold 22px Arial";
    ctx.fillText("Score: " + score, 20, 35);
}

// Improved player design
function drawPlayer() {
    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.beginPath();
    ctx.ellipse(
        player.x + 20,
        player.y + 42,
        20,
        5,
        0,
        0,
        Math.PI * 2
    );
    ctx.fill();

    // Orange body
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.roundRect(
        player.x,
        player.y,
        player.width,
        player.height,
        10
    );
    ctx.fill();

    // Eyes
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(player.x + 12, player.y + 14, 5, 0, Math.PI * 2);
    ctx.arc(player.x + 28, player.y + 14, 5, 0, Math.PI * 2);
    ctx.fill();

    // Pupils
    ctx.fillStyle = "black";
    ctx.beginPath();
    ctx.arc(player.x + 13, player.y + 14, 2, 0, Math.PI * 2);
    ctx.arc(player.x + 29, player.y + 14, 2, 0, Math.PI * 2);
    ctx.fill();

    // Smile
    ctx.strokeStyle = "black";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(
        player.x + 20,
        player.y + 23,
        8,
        0.2,
        Math.PI - 0.2
    );
    ctx.stroke();
}

// Movement
function update() {
    if (keys["ArrowRight"]) player.x += player.speed;
    if (keys["ArrowLeft"]) player.x -= player.speed;
    if (keys["ArrowUp"]) player.y -= player.speed;
    if (keys["ArrowDown"]) player.y += player.speed;

    player.x = Math.max(
        0,
        Math.min(canvas.width - player.width, player.x)
    );

    player.y = Math.max(
        0,
        Math.min(canvas.height - player.height, player.y)
    );
}

// Game over screen
function drawGameOver() {
    ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "white";
    ctx.font = "bold 48px Arial";
    ctx.textAlign = "center";
    ctx.fillText("GAME OVER", canvas.width / 2, 190);

    ctx.font = "24px Arial";
    ctx.fillText("Final Score: " + score, canvas.width / 2, 235);

    ctx.fillStyle = "#FFD700";
    ctx.fillRect(325, 270, 150, 50);

    ctx.fillStyle = "black";
    ctx.font = "bold 20px Arial";
    ctx.fillText("RESTART", 400, 303);

    ctx.textAlign = "left";
}

// Restart button
canvas.addEventListener("click", (e) => {
    if (!gameOver) return;

    const rect = canvas.getBoundingClientRect();

    const mouseX = (e.clientX - rect.left) * canvas.width / rect.width;
    const mouseY = (e.clientY - rect.top) * canvas.height / rect.height;

    if (
        mouseX >= 325 && mouseX <= 475 &&
        mouseY >= 270 && mouseY <= 320
    ) {
        resetGame();
        playSound(500);
    }
});

// Game loop
function gameLoop() {
    if (gameStarted) {
        drawBackground();
        updateClouds();
        drawTrees();

        if (!gameOver) {
            update();
            checkCollision();

            if (!gameOver) {
                collectCoins();
            }
        }

        drawCoins();
        drawScore();
        drawPlayer();

        if (gameOver) {
            drawGameOver();
        }
    }

    requestAnimationFrame(gameLoop);
}

gameLoop();
