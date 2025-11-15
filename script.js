const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Game variables
let score = 0, level = 1, powerup = 'None';
const keys = {}, bullets = [], enemies = [], particles = [], stars = [];
const MAX_PARTICLES = 150;
const MAX_BULLETS = 30;
let gameOver = false;

// Load images
const playerImg = new Image();
playerImg.src = 'plane.png'; // player image path

const rockImg = new Image();
rockImg.src = 'rock.png'; // enemy rock image path

// Generate stars
for (let i = 0; i < 200; i++) {
    stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2,
        speed: 0.5 + Math.random()
    });
}

// Player
const player = { x: canvas.width / 2 - 25, y: canvas.height - 120, width: 80, height: 100, speed: 6 };

// Event listeners
document.addEventListener('keydown', e => keys[e.key.toLowerCase()] = true);
document.addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);

// Restart key
document.addEventListener('keydown', e => {
    if (gameOver && e.key.toLowerCase() === 'r') restartGame();
});

// Spawn enemy
function spawnEnemy() {
    enemies.push({
        x: Math.random() * (canvas.width - 50),
        y: -100,
        width: 50,
        height: 50,
        speed: 2 + Math.random() * level
    });
}

// Shoot bullet
function shootBullet() {
    if (bullets.length < MAX_BULLETS && !gameOver) {
        bullets.push({ x: player.x + player.width / 2 - 5, y: player.y, width: 10, height: 20, speed: 12 });
    }
}

// Particle explosion
function createExplosion(x, y, color) {
    for (let i = 0; i < 15; i++) {
        if (particles.length >= MAX_PARTICLES) break;
        particles.push({
            x, y,
            vx: (Math.random() - 0.5) * 5,
            vy: (Math.random() - 0.5) * 5,
            life: 20 + Math.random() * 15,
            color
        });
    }
}

// Collision detection
function isColliding(a, b) {
    return !(a.x > b.x + b.width || a.x + a.width < b.x || a.y > b.y + b.height || a.y + a.height < b.y);
}

// Restart game
function restartGame() {
    score = 0;
    level = 1;
    powerup = 'None';
    bullets.length = 0;
    enemies.length = 0;
    particles.length = 0;
    player.x = canvas.width / 2 - 25;
    player.y = canvas.height - 120;
    gameOver = false;
}

// Show Game Over overlay
function showGameOver() {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#fff';
    ctx.font = '50px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`Game Over! Score: ${score}`, canvas.width / 2, canvas.height / 2 - 50);

    ctx.font = '30px Arial';
    ctx.fillText(`Press 'R' to Restart`, canvas.width / 2, canvas.height / 2 + 20);
}

// Update game
function update() {
    if (gameOver) return; // Pause updates when game over

    // Player movement
    if (keys['arrowleft'] || keys['a']) player.x -= player.speed;
    if (keys['arrowright'] || keys['d']) player.x += player.speed;
    if (keys['arrowup'] || keys['w']) player.y -= player.speed;
    if (keys['arrowdown'] || keys['s']) player.y += player.speed;

    // Boundaries
    player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));
    player.y = Math.max(0, Math.min(canvas.height - player.height, player.y));

    // Shooting
    if (keys[' ']) shootBullet();

    // Update bullets
    for (let i = bullets.length - 1; i >= 0; i--) {
        bullets[i].y -= bullets[i].speed;
        if (bullets[i].y + bullets[i].height < 0) bullets.splice(i, 1);
    }

    // Update enemies
    for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        e.y += e.speed;

        if (e.y > canvas.height) {
            enemies.splice(i, 1);
            continue;
        }

        // Player collision
        if (isColliding(player, e)) {
            createExplosion(player.x + player.width / 2, player.y + player.height / 2, '#0ff');
            gameOver = true;
        }

        // Bullet collision
        for (let j = bullets.length - 1; j >= 0; j--) {
            if (isColliding(bullets[j], e)) {
                createExplosion(e.x + e.width / 2, e.y + e.height / 2, '#f0f');
                enemies.splice(i, 1);
                bullets.splice(j, 1);
                score += 10;
                break;
            }
        }
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
        if (p.life <= 0) particles.splice(i, 1);
    }

    // Update stars
    stars.forEach(s => {
        s.y += s.speed;
        if (s.y > canvas.height) {
            s.y = 0;
            s.x = Math.random() * canvas.width;
        }
    });

    // Spawn enemies
    if (Math.random() < 0.02 + level * 0.004) spawnEnemy();

    // Update level
    level = Math.floor(score / 50) + 1;

    // Update HUD
    document.getElementById('score').textContent = `Score: ${score}`;
    document.getElementById('level').textContent = `Level: ${level}`;
    document.getElementById('powerup').textContent = `Power: ${powerup}`;
}

// Draw game
function draw() {
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Stars
    stars.forEach(s => {
        ctx.fillStyle = '#0ff';
        ctx.fillRect(s.x, s.y, s.size, s.size);
    });

    // Player image
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#0ff';
    ctx.drawImage(playerImg, player.x, player.y, player.width, player.height);
    ctx.shadowBlur = 0;

    // Bullets
    bullets.forEach(b => {
        ctx.fillStyle = '#0ff';
        ctx.shadowColor = '#0ff';
        ctx.shadowBlur = 10;
        ctx.fillRect(b.x, b.y, b.width, b.height);
        ctx.shadowBlur = 0;
    });

    // Enemy image (rocks)
    enemies.forEach(e => {
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#f0f';
        ctx.drawImage(rockImg, e.x, e.y, e.width, e.height);
        ctx.shadowBlur = 0;
    });

    // Particles
    particles.forEach(p => {
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, 3, 3);
    });

    // Show Game Over overlay
    if (gameOver) showGameOver();
}

// Game loop
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

gameLoop();
