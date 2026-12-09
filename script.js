
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Draw sky background
function drawBackground() {
    const sky = ctx.createLinearGradient(
        0, 0, 0, canvas.height
    );

    sky.addColorStop(0, "#70c5ff");
    sky.addColorStop(1, "#e0f6ff");

    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw clouds
    ctx.fillStyle = "white";

    ctx.beginPath();
    ctx.arc(150, 100, 30, 0, Math.PI * 2);
    ctx.arc(185, 90, 40, 0, Math.PI * 2);
    ctx.arc(220, 100, 30, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(500, 180, 30, 0, Math.PI * 2);
    ctx.arc(535, 165, 40, 0, Math.PI * 2);
    ctx.arc(570, 180, 30, 0, Math.PI * 2);
    ctx.fill();
}

// Start drawing
drawBackground();
