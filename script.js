
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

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
    if (e.key.startsWith("Arrow")) e.preventDefault();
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
let score = 0;
let gameOver = false;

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

// Player
function drawPlayer() {
    ctx.fillStyle = "orange";
    ctx.fillRect(
        player.x,
        player.y,
        player.width,
        player.height
    );

    ctx.strokeStyle = "black";
    ctx.lineWidth = 2;
    ctx.strokeRect(
        player.x,
        player.y,
        player.width,
        player.height
    );
}

// Movement
function update() {
    if (keys["ArrowRight"]) player.x += player.speed;
    if (keys["ArrowLeft"]) player.x -= player.speed;
    if (keys["ArrowUp"]) player.y -= player.speed;
    if (keys["ArrowDown"]) player.y += player.speed;

    player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));
    player.y = Math.max(0, Math.min(canvas.height - player.height, player.y));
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

// Restart button click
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
    }
});

// Game loop
function gameLoop() {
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

    requestAnimationFrame(gameLoop);
}

resetGame();
gameLoop();
