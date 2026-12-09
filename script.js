
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// PLAYER DETAILS
const player = {
    x: 100,
    y: 300,
    width: 40,
    height: 40,
    speed: 5
};

// KEYBOARD CONTROLS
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

// CLOUD DETAILS
let clouds = [
    { x: 150, y: 80, speed: 1 },
    { x: 450, y: 120, speed: 0.7 }
];

// TREE DETAILS
let trees = [
    { x: 250, y: 350 },
    { x: 550, y: 350 },
    { x: 700, y: 350 }
];

// COIN DETAILS
let coins = [
    { x: 200, y: 320, collected: false },
    { x: 400, y: 320, collected: false },
    { x: 650, y: 320, collected: false }
];

// SCORE
let score = 0;

// DRAW BACKGROUND
function drawBackground() {
    ctx.fillStyle = "#87CEEB";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Ground
    ctx.fillStyle = "#228B22";
    ctx.fillRect(0, 400, canvas.width, 50);
}

// DRAW CLOUDS
function drawCloud(x, y) {
    ctx.fillStyle = "white";

    ctx.beginPath();
    ctx.arc(x, y, 25, 0, Math.PI * 2);
    ctx.arc(x + 30, y, 30, 0, Math.PI * 2);
    ctx.arc(x + 60, y, 25, 0, Math.PI * 2);
    ctx.fill();
}

// UPDATE CLOUDS
function updateClouds() {
    clouds.forEach(cloud => {
        cloud.x += cloud.speed;

        if (cloud.x > canvas.width + 60) {
            cloud.x = -90;
        }

        drawCloud(cloud.x, cloud.y);
    });
}

// DRAW TREES
function drawTrees() {
    trees.forEach(tree => {
        // Tree trunk
        ctx.fillStyle = "#8B4513";
        ctx.fillRect(tree.x + 15, tree.y + 30, 15, 40);

        // Tree leaves
        ctx.fillStyle = "#006400";
        ctx.beginPath();
        ctx.arc(tree.x + 22, tree.y + 20, 30, 0, Math.PI * 2);
        ctx.fill();
    });
}

// TREE COLLISION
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
            player.x = 100;
            player.y = 300;
        }
    });
}

// DRAW COINS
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

// COLLECT COINS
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

// DRAW SCORE
function drawScore() {
    ctx.fillStyle = "black";
    ctx.font = "bold 22px Arial";
    ctx.fillText("Score: " + score, 20, 35);
}

// DRAW PLAYER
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

// PLAYER MOVEMENT
function update() {
    if (keys["ArrowRight"]) player.x += player.speed;
    if (keys["ArrowLeft"]) player.x -= player.speed;
    if (keys["ArrowUp"]) player.y -= player.speed;
    if (keys["ArrowDown"]) player.y += player.speed;

    // Keep player inside canvas
    player.x = Math.max(
        0,
        Math.min(canvas.width - player.width, player.x)
    );

    player.y = Math.max(
        0,
        Math.min(canvas.height - player.height, player.y)
    );
}

// GAME LOOP
function gameLoop() {
    drawBackground();
    updateClouds();
    drawTrees();
    update();
    checkCollision();
    collectCoins();
    drawCoins();
    drawScore();
    drawPlayer();

    requestAnimationFrame(gameLoop);
}

// START GAME
gameLoop();
