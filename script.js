

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Player details
const player = {
    x: 100,
    y: 300,
    width: 40,
    height: 40,
    speed: 5
};

// Cloud details
let clouds = [
    { x: 150, y: 80, speed: 1 },
    { x: 450, y: 120, speed: 0.7 }
];

// Keyboard controls
const keys = {};

window.addEventListener("keydown", (e) => {
    keys[e.key] = true;
});

window.addEventListener("keyup", (e) => {
    keys[e.key] = false;
});

// Draw background
function drawBackground() {
    ctx.fillStyle = "#87CEEB";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Ground
    ctx.fillStyle = "#228B22";
    ctx.fillRect(0, 400, canvas.width, 50);
}


// Tree positions
let trees = [
    { x: 250, y: 350 },
    { x: 550, y: 350 },
    { x: 700, y: 350 }
];

// Draw trees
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

// Draw clouds
function drawCloud(x, y) {
    ctx.fillStyle = "white";

    ctx.beginPath();
    ctx.arc(x, y, 25, 0, Math.PI * 2);
    ctx.arc(x + 30, y, 30, 0, Math.PI * 2);
    ctx.arc(x + 60, y, 25, 0, Math.PI * 2);
    ctx.fill();
}

// Update clouds
function updateClouds() {
    clouds.forEach(cloud => {
        cloud.x += cloud.speed;

        if (cloud.x > canvas.width + 60) {
            cloud.x = -90;
        }

        drawCloud(cloud.x, cloud.y);
    });
}

// Draw player

    
function drawPlayer() {
    ctx.fillStyle = "orange";

    ctx.fillRect(
        player.x,
        player.y,
        player.width,
        player.height
    );

    // Player outline
    ctx.strokeStyle = "black";
    ctx.lineWidth = 2;
    ctx.strokeRect(
        player.x,
        player.y,
        player.width,
        player.height
    );
}


// Player movement
function update() {
    if (keys["ArrowRight"]) player.x += player.speed;
    if (keys["ArrowLeft"]) player.x -= player.speed;
    if (keys["ArrowUp"]) player.y -= player.speed;
    if (keys["ArrowDown"]) player.y += player.speed;

    // Keep player inside canvas
    player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));
    player.y = Math.max(0, Math.min(canvas.height - player.height, player.y));
}

// Game loop
function gameLoop() {
    drawBackground();
    updateClouds();
    drawTrees();
    update();
    checkCollision();
    drawPlayer();

    requestAnimationFrame(gameLoop);
}

gameLoop();
