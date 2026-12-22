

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
let highScore = Number(localStorage.getItem("cloudHighScore")) || 0;
let level = 1;
let lives = 3;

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
    gain.gain.setValueAtTime(0.12, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);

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
    1: { speed: 5, cloudSpeed: 1, coinCount: 3, obstacleSpeed: 2 },
    2: { speed: 5.5, cloudSpeed: 1.3, coinCount: 4, obstacleSpeed: 2.5 },
    3: { speed: 6, cloudSpeed: 1.6, coinCount: 5, obstacleSpeed: 3 },
    4: { speed: 6.5, cloudSpeed: 2, coinCount: 6, obstacleSpeed: 3.5 },
    5: { speed: 7, cloudSpeed: 2.4, coinCount: 7, obstacleSpeed: 4 }
};

// Different level backgrounds
const backgrounds = {
    1: { sky: "#87CEEB", ground: "#228B22", name: "GREEN LAND" },
    2: { sky: "#FFB76B", ground: "#C27B36", name: "DESERT" },
    3: { sky: "#263859", ground: "#34495E", name: "NIGHT WORLD" },
    4: { sky: "#D6F0FF", ground: "#A8D8EA", name: "ICE WORLD" },
    5: { sky: "#301934", ground: "#6A287E", name: "MAGIC WORLD" }
};

// Player
const player = {
    x: 100,
    y: 360,
    width: 40,
    height: 40,
    speed: 5,
    velocityY: 0,
    jumping: false
};

const gravity = 0.65;
const jumpPower = -13;
const groundY = 360;

// Player animation
let animationFrame = 0;
let animationTimer = 0;

// Keyboard
const keys = {};

window.addEventListener("keydown", (e) => {
    keys[e.key] = true;

    if (["ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
    }

    if (
        e.code === "Space" &&
        gameStarted &&
        !gameOver &&
        !levelComplete &&
        !player.jumping
    ) {
        player.velocityY = jumpPower;
        player.jumping = true;
        playSound(450, 0.1);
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

function createCoins() {
    const positions = [150, 250, 350, 450, 550, 650, 750];

    coins = [];

    for (let i = 0; i < levelSettings[level].coinCount; i++) {
        coins.push({
            x: positions[i],
            y: 350,
            collected: false
        });
    }
}

// Moving obstacles
let obstacles = [];

function createObstacles() {
    obstacles = [
        {
            x: 450,
            y: 372,
            width: 35,
            height: 28,
            speed: levelSettings[level].obstacleSpeed
        },
        {
            x: 750,
            y: 372,
            width: 35,
            height: 28,
            speed: levelSettings[level].obstacleSpeed * 0.8
        }
    ];
}

// Reset game
function resetGame() {
    level = 1;
    score = 0;
    lives = 3;

    player.x = 100;
    player.y = groundY;
    player.velocityY = 0;
    player.jumping = false;

    animationFrame = 0;
    animationTimer = 0;

    gameOver = false;
    levelComplete = false;
    gameWon = false;

    player.speed = levelSettings[level].speed;

    createCoins();
    createObstacles();
}

// Start game
startButton.addEventListener("click", () => {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }

    audioContext.resume();

    resetGame();

    gameStarted = true;

    startScreen.style.display = "none";
    canvas.style.display = "block";

    startMusic();
});

// Background
function drawBackground() {
    const bg = backgrounds[level];

    ctx.fillStyle = bg.sky;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#FFD700";
    ctx.beginPath();
    ctx.arc(700, 80, 35, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = bg.ground;
    ctx.fillRect(0, 400, canvas.width, 50);

    ctx.fillStyle = "rgba(255,255,255,0.25)";
    ctx.fillRect(0, 400, canvas.width, 5);
}

// Clouds
function drawCloud(x, y) {
    ctx.fillStyle = "rgba(255,255,255,0.9)";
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

// Obstacles
function updateObstacles() {
    obstacles.forEach(obstacle => {
        obstacle.x -= obstacle.speed;

        if (obstacle.x < -obstacle.width) {
            obstacle.x = canvas.width + Math.random() * 250;
        }

        ctx.fillStyle = "#6B4423";
        ctx.beginPath();
        ctx.roundRect(
            obstacle.x,
            obstacle.y,
            obstacle.width,
            obstacle.height,
            8
        );
        ctx.fill();

        ctx.fillStyle = "#A07850";
        ctx.beginPath();
        ctx.arc(obstacle.x + 10, obstacle.y + 8, 5, 0, Math.PI * 2);
        ctx.fill();
    });
}

// Collision with obstacles
let invulnerable = 0;

function checkObstacleCollision() {
    if (invulnerable > 0) {
        invulnerable--;
        return;
    }

    obstacles.forEach(obstacle => {
        if (
            player.x + 5 < obstacle.x + obstacle.width &&
            player.x + player.width - 5 > obstacle.x &&
            player.y + 5 < obstacle.y + obstacle.height &&
            player.y + player.height > obstacle.y
        ) {
            lives--;
            invulnerable = 90;

            obstacle.x = canvas.width + 150;

            playSound(150, 0.4);

            if (lives <= 0) {
                gameOver = true;
            }
        }
    });
}

// Draw coins
function drawCoins() {
    coins.forEach(coin => {
        if (!coin.collected) {
            ctx.fillStyle = "#FFD700";
            ctx.beginPath();
            ctx.arc(coin.x, coin.y, 12, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = "#FF8C00";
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

            if (distance < 32) {
                coin.collected = true;
                score += 10;

                // Save high score
                if (score > highScore) {
                    highScore = score;
                    localStorage.setItem("cloudHighScore", highScore);
                }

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

// Score, level and lives
function drawScore() {
    ctx.fillStyle = "black";
    ctx.font = "bold 21px Arial";

    ctx.textAlign = "left";
    ctx.fillText("Score: " + score, 20, 35);
    ctx.fillText("High Score: " + highScore, 20, 60);
    ctx.fillText("Lives: " + "❤️".repeat(lives), 20, 85);

    ctx.textAlign = "right";
    ctx.fillText("Level: " + level + "/5", 780, 35);
    ctx.font = "bold 15px Arial";
    ctx.fillText(backgrounds[level].name, 780, 60);

    ctx.textAlign = "left";
}

// Animated Player
function drawPlayer() {
    animationTimer++;

    if (animationTimer % 8 === 0) {
        animationFrame++;
    }

    const moving = keys["ArrowRight"] || keys["ArrowLeft"];

    const bounce = player.jumping
        ? 0
        : moving
            ? Math.sin(animationFrame * 0.3) * 3
            : Math.sin(animationFrame * 0.08) * 1;

    const drawY = player.y + bounce;

    if (invulnerable > 0 && Math.floor(invulnerable / 6) % 2 === 0) {
        return;
    }

    // Player shadow
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.beginPath();
    ctx.ellipse(
        player.x + 20,
        405,
        20,
        5,
        0,
        0,
        Math.PI * 2
    );
    ctx.fill();

    // Player body
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.roundRect(
        player.x,
        drawY,
        player.width,
        player.height,
        10
    );
    ctx.fill();

    // Eyes
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(player.x + 12, drawY + 14, 5, 0, Math.PI * 2);
    ctx.arc(player.x + 28, drawY + 14, 5, 0, Math.PI * 2);
    ctx.fill();

    // Pupils
    ctx.fillStyle = "black";
    ctx.beginPath();
    ctx.arc(player.x + 13, drawY + 14, 2, 0, Math.PI * 2);
    ctx.arc(player.x + 29, drawY + 14, 2, 0, Math.PI * 2);
    ctx.fill();

    // Smile
    ctx.strokeStyle = "black";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(
        player.x + 20,
        drawY + 23,
        8,
        0.2,
        Math.PI - 0.2
    );
    ctx.stroke();
}

// Movement and jumping physics
function update() {
    player.speed = levelSettings[level].speed;

    if (keys["ArrowRight"]) player.x += player.speed;
    if (keys["ArrowLeft"]) player.x -= player.speed;

    player.y += player.velocityY;
    player.velocityY += gravity;

    if (player.y >= groundY) {
        player.y = groundY;
        player.velocityY = 0;
        player.jumping = false;
    }

    player.x = Math.max(
        0,
        Math.min(canvas.width - player.width, player.x)
    );
}

// Level complete screen
function drawLevelComplete() {
    ctx.fillStyle = "rgba(0,0,0,0.8)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.textAlign = "center";

    if (gameWon) {
        ctx.fillStyle = "#FFD700";
        ctx.font = "bold 52px Arial";
        ctx.fillText("YOU WON!", 400, 130);

        ctx.fillStyle = "white";
        ctx.font = "25px Arial";
        ctx.fillText("🏆 All 5 Levels Completed!", 400, 190);
        ctx.fillText("Final Score: " + score, 400, 235);

        ctx.font = "35px Arial";
        ctx.fillText("🎉 ⭐ 🎊 ⭐ 🎉", 400, 275);

        ctx.fillStyle = "#22c55e";
        ctx.fillRect(300, 310, 200, 55);

        ctx.fillStyle = "white";
        ctx.font = "bold 20px Arial";
        ctx.fillText("PLAY AGAIN", 400, 345);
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
    ctx.fillStyle = "rgba(0,0,0,0.8)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.textAlign = "center";

    ctx.fillStyle = "#FF4444";
    ctx.font = "bold 48px Arial";
    ctx.fillText("GAME OVER", 400, 190);

    ctx.fillStyle = "white";
    ctx.font = "24px Arial";
    ctx.fillText("Final Score: " + score, 400, 235);
    ctx.fillText("You used all your lives!", 400, 260);

    ctx.fillStyle = "#FFD700";
    ctx.fillRect(325, 290, 150, 50);

    ctx.fillStyle = "black";
    ctx.font = "bold 20px Arial";
    ctx.fillText("RESTART", 400, 323);

    ctx.textAlign = "left";
}

// Next level
function nextLevel() {
    if (level >= 5) return;

    level++;

    player.x = 100;
    player.y = groundY;
    player.velocityY = 0;
    player.jumping = false;

    levelComplete = false;
    invulnerable = 0;

    player.speed = levelSettings[level].speed;

    createCoins();
    createObstacles();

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
            mouseY >= 280 && mouseY <= 365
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
            mouseY >= 290 && mouseY <= 340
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
            updateObstacles();
            checkObstacleCollision();

            if (!gameOver) {
                collectCoins();
            }
        } else {
            obstacles.forEach(obstacle => {
                ctx.fillStyle = "#6B4423";
                ctx.fillRect(
                    obstacle.x,
                    obstacle.y,
                    obstacle.width,
                    obstacle.height
                );
            });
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
