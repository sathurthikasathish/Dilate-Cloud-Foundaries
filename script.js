
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startScreen = document.getElementById("start-screen");
const startButton = document.getElementById("startButton");

// Game state
let gameStarted = false;
let gameOver = false;
let levelComplete = false;
let gameWon = false;

let score = 0;
let level = 1;

// Audio
let audioContext;
let musicTimer;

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

// Five level settings
const levelSettings = {
    1: { speed: 5, cloudSpeed: 1, coinCount: 3 },
    2: { speed: 5.5, cloudSpeed: 1.3, coinCount: 4 },
    3: { speed: 6, cloudSpeed: 1.6, coinCount: 5 },
    4: { speed: 6.5, cloudSpeed: 2, coinCount: 6 },
    5: { speed: 7, cloudSpeed: 2.4, coinCount: 7 }
};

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

// Create coins
function createCoins() {
    const positions = [
        120, 220, 320, 420, 520, 620, 720
    ];

    coins = [];

    for (let i = 0; i < levelSettings[level].coinCount; i++) {
        coins.push({
            x: positions[i],
            y: 320,
            collected: false
        });
    }
}

// Reset game
function resetGame() {
    level = 1;
    score = 0;

    player.x = 100;
    player.y = 300;

    gameOver = false;
    levelComplete = false;
    gameWon = false;

    player.speed = levelSettings[level].speed;

    createCoins();
}

// Start game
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
        cloud.x += cloud.speed * levelSettings[level].cloudSpeed;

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

// Collision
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

// Draw coins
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

    if (
        coins.length > 0 &&
        coins.every(coin => coin.collected)
    ) {
        levelComplete = true;

        playSound(850, 0.4);

        if (level === 5) {
            gameWon = true;
        }
    }
}

// Score and level
function drawScore() {
    ctx.fillStyle = "black";
    ctx.font = "bold 22px Arial";

    ctx.textAlign = "left";
    ctx.fillText("Score: " + score, 20, 35);

    ctx.textAlign = "right";
    ctx.fillText("Level: " + level + "/5", 780, 35);

    ctx.textAlign = "left";
}

// Improved player
function drawPlayer() {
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
    player.speed = levelSettings[level].speed;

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

// Level complete screen
function drawLevelComplete() {
    ctx.fillStyle = "rgba(0,0,0,0.75)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.textAlign = "center";

    if (gameWon) {
        ctx.fillStyle = "#FFD700";
        ctx.font = "bold 48px Arial";
        ctx.fillText("YOU WON!", 400, 160);

        ctx.fillStyle = "white";
        ctx.font = "24px Arial";
        ctx.fillText("All 5 Levels Completed!", 400, 215);
        ctx.fillText("Final Score: " + score, 400, 255);

        ctx.fillStyle = "#22c55e";
        ctx.fillRect(300, 290, 200, 55);

        ctx.fillStyle = "white";
        ctx.font = "bold 20px Arial";
        ctx.fillText("PLAY AGAIN", 400, 325);

    } else {
        ctx.fillStyle = "#FFD700";
        ctx.font = "bold 40px Arial";
        ctx.fillText("LEVEL " + level + " COMPLETED!", 400, 180);

        ctx.fillStyle = "white";
        ctx.font = "24px Arial";
        ctx.fillText("Great Job! Score: " + score, 400, 230);

        ctx.fillStyle = "#22c55e";
        ctx.fillRect(300, 280, 200, 55);

        ctx.fillStyle = "white";
        ctx.font = "bold 20px Arial";
        ctx.fillText("NEXT LEVEL", 400, 315);
    }

    ctx.textAlign = "left";
}

// Game over screen
function drawGameOver() {
    ctx.fillStyle = "rgba(0,0,0,0.75)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.textAlign = "center";

    ctx.fillStyle = "white";
    ctx.font = "bold 48px Arial";
    ctx.fillText("GAME OVER", 400, 190);

    ctx.font = "24px Arial";
    ctx.fillText("Final Score: " + score, 400, 235);

    ctx.fillStyle = "#FFD700";
    ctx.fillRect(325, 270, 150, 50);

    ctx.fillStyle = "black";
    ctx.font = "bold 20px Arial";
    ctx.fillText("RESTART", 400, 303);

    ctx.textAlign = "left";
}

// Next level
function nextLevel() {
    level++;

    player.x = 100;
    player.y = 300;

    levelComplete = false;

    player.speed = levelSettings[level].speed;

    createCoins();

    playSound(600, 0.3);
}

// Mouse controls
canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();

    const mouseX =
        (e.clientX - rect.left) * canvas.width / rect.width;

    const mouseY =
        (e.clientY - rect.top) * canvas.height / rect.height;

    if (levelComplete) {
        if (
            mouseX >= 300 && mouseX <= 500 &&
            mouseY >= 280 && mouseY <= 345
        ) {
            if (gameWon) {
                resetGame();
            } else {
                nextLevel();
            }
        }

        return;
    }

    if (gameOver) {
        if (
            mouseX >= 325 && mouseX <= 475 &&
            mouseY >= 270 && mouseY <= 320
        ) {
            resetGame();
            playSound(500);
        }
    }
});

// Game loop
function gameLoop() {
    if (gameStarted) {
        drawBackground();
        updateClouds();
        drawTrees();

        if (!gameOver && !levelComplete) {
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

        if (levelComplete) {
            drawLevelComplete();
        }
    }

    requestAnimationFrame(gameLoop);
}

gameLoop();
