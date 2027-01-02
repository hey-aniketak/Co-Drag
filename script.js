const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreE1 = document.getElementById("score");
const bestE1 = document.getElementById("best");
const speedE1 = document.getElementById("speed");
const startScreen = document.getElementById("startScreen");
const gameOverScreen = document.getElementById("gameOverScreen");
const finalScoreE1 = document.getElementById("finalScore");
const bestMessageE1 = document.getElementById("bestMessage");
const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const leftBtn = document.getElementById("leftBtn");
const rightBtn = document.getElementById("rightBtn");

const W = canvas.clientWidth;
const H = canvas.clientHeight;


const ROAD_LEFT = 50;
const ROAD_RIGHT = 350;
const LANES = [100, 200, 300];
const CAR_W = 44;
const CAR_H = 78;
const PLAYER_Y = H - 104;

const START_SPEED = 240;
const MAX_SPEED = 480;
const TRAFFIC_SPEED_PART = 0.56;


const PLAYER_COLORS = {
    body: "#f2f2f2",
    window: "#2b2b2b",
    stripe: "#2f2f2f",
    light: "#6e6e6e",
    rear: "#444444"
};


const TRAFFIC_COLORS = [
    {
        body: "#9b9b9b", window: "#2c2c2c", stripe: null, light: "#f0f0f0", rear: "#f0f0f0"

    },
    {
        body: "#c4c4c4", window: "#333333", stripe: "#7a7a7a", light: "#f0f0f0", rear: "#444444"


    },
    {
        body: "#5c5c5c", window: "#bdbdbd", stripe: null, light: "#f0f0f0", rear: "#f0f0f0"

    },
    {
        body: "#7e7e7e", window: "#262626", stripe: "#d6d6d6", light: "#f0f0f0", rear: "#f0f0f0"
    },
    {
        body: "#a9a9a9", window: "#3d3d3d", stripe: null, light: "#f0f0f0", rear: "#333333"
    }
];

const SCENERY_SPAN = 720;
const SCENERY = [
    { side: "left", type: "tree", at: 20, size: 1.0 },
    { side: "right", type: "sign", at: 70, size: 1.0 },
    { side: "left", type: "sign", at: 205, size: 1.0 },
    { side: "right", type: "tree", at: 190, size: 1.1 },
    { side: "left", type: "rock", at: 345, size: 1.0 },
    { side: "right", type: "tree", at: 330, size: 0.9 },
    { side: "left", type: "bush", at: 495, size: 1.0 },
    { side: "right", type: "rock", at: 470, size: 1.0 },
    { side: "left", type: "tree", at: 625, size: 0.95 },
    { side: "right", type: "bush", at: 610, size: 1.0 }
];


let state = "ready";
let score = 0;
let best = loadBest();
let worldSpeed = START_SPEED;
let roadOffset = 0;
let traffic = [];
let distanceSinceSpawn = 0;
let nextRowGap = 280;
let lastRowWasDouble = false;
let lastSingleBlockedLane = 1;
let keys = { left: false, right: false };
let player = { x: W / 2, vx: 0 };
let lastTime = 0;

bestE1.textcontent = best;


function loadBest() {
    try {
        return Number(localStorage.getItem("carRaceBest")) || 0;

    } catch (error) {
        return 0;
    }
}


function saveBest(value) {
    try {
        localStorage.setItem("carRaceBest", String(value));

    } catch (error) {

    }
}


function roundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w , y , x + w , y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();

}

function drawCar(cx, cy, colors, tilt, isPlayer) {
    const w = CAR_W;
    const h = CAR_H;


    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);


    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    roundedRect(-w / 2 + 4, -h / 2 + 6, w, h, 10);
    ctx.fill();


    ctx.fillStyle = "#161616";
    ctx.fillRect(-w / 2 - 3, -h / 2 + 12, 6, 18);
    ctx.fillRect(w / 2 - 3, -h / 2 + 12, 6, 18);
    ctx.fillRect(-w / 2 - 3, h / 2 - 30, 6, 18);
    ctx.fillRect(w / 2 - 3, h / 2 - 30, 6, 18);


    ctx.fillStyle = colors.body;
    roundedRect(-w / 2, -h / 2, w, h, 10);
    ctx.fill();
    ctx.strokeStyle = "#161616";
    ctx.lineWidth = 2;
    ctx.stroke();


    if (colors.stripe) {
        ctx.fillstyle = colors.stripe;
        if (isPlayer) {
            ctx.fillRect(-7, -h / 2 + 4, 4, h - 8);
            ctx.fillRect(3, -h / 2 + 4, 4, h - 8);
        } else {
            ctx.fillRect(-2, -h / 2 + 4, 4, h - 8);
        }
    }



    ctx.fillStyle = colors.window
    ctx.beginPath();
    ctx.moveTo(-w * 0.30, -h * 0.16);
    ctx.lineTo(w * 0.30, -h * 0.16);
    ctx.lineTo(w * 0.23, -h * 0.34);
    ctx.lineTo(-w * 0.23, -h * 0.34);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-w * 0.28, h * 0.20);
    ctx.lineTo(w * 0.28, h * 0.20);
    ctx.lineTo(w * 0.22, h * 0.36);
    ctx.lineTo(-w * 0.22, h * 0.36);
    ctx.closePath();
    ctx.fill();


    ctx.fillStyle = "#1d1d1d";
    ctx.fillRect(-w / 2 - 4, -h * 0.19, 5, 6);
    ctx.fillRect(w / 2 - 1, -h * 0.19, 5, 6);


    ctx.fillStyle = colors.light;
    roundedRect(-w / 2 + 5, -h / 2 + 4, 9, 4, 2);
    ctx.fill();
    roundedRect(w / 2 - 14, -h / 2 + 4, 9, 4, 2);
    ctx.fill();


    ctx.fillStyle = colors.rear;
    roundedRect(-w / 2 + 5, h / 2 - 8, 9, 4, 2);
    ctx.fill();
    roundedRect(w / 2 - 14, h / 2 - 8, 9, 4, 2);
    ctx.fill();

    ctx.restore();

}

function drawTree(x, y, size) {
    const r = 13 * size;

    ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
    ctx.beginPath();
    ctx.ellipse(x + 5, y + 6, r, r * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#666666";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#474747";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#858585";
    ctx.beginPath();
    ctx.arc(x - 3 * size, y - 3 * size, r * 0.55, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#555555";
    ctx.beginPath();
    ctx.arc(x + 4 * size, y + 4 * size, r * 0.3, 0, Math.PI * 2);
    ctx.fill();

}

function drawSign(x, y) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
    ctx.beginPath();
    ctx.ellipse(x + 4, y + 2, 10, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#5a5a5a";
    ctx.fillRect(x - 2, y - 16, 4, 22);

    ctx.fillStyle = "#ededed";
    ctx.fillRect(x - 9, y - 24, 18, 11);
    ctx.strokeStyle = "#3d3d3d";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x - 9, y - 24, 18, 11);

    ctx.fillStyle = "#444444";
    ctx.fillRect(x - 4, y - 20, 8, 3);

}


function drawRock(x, y, size) {
    const r = 9 * size;

    ctx.fillStyle = "rgba(0, 0, 0, 0.18)";
    ctx.beginPath();
    ctx.ellipse(x + 4, y + 4, r, r * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#939393";
    ctx.beginPath();
    ctx.moveTo(x - r, y + 2);
    ctx.lineTo(x - r * 0.5, y - r * 0.7);
    ctx.lineTo(x + r * 0.3, y - r * 0.9);
    ctx.lineTo(x + r, y - r * 0.2);
    ctx.lineTo(x + r * 0.7, y + r * 0.7);
    ctx.lineTo(x - r * 0.4, y + r * 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = ":#5e5e5e";
    ctx.lineWidth = 1.5;
    ctx.stroke();
}

function drawBush(x, y, size) {
    const r = 7 * size;

    ctx.fillStyle = "rgba(0, 0, 0, 0.18)";
    ctx.beginPath();
    ctx.ellipse(x + 3, y + 4, r * 1.6, r, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#777777";
    ctx.beginPath();
    ctx.arc(x - r * 0.7, y, r, 0, Math.PI * 2);
    ctx.arc(x + r * 0.8, y + 2, r * 0.9, 0, Math.PI * 2);
    ctx.arc(x, y - r * 0.5, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#565656";
    ctx.lineWidth = 1.5;
    ctx.stroke();

}

function drawScenery() {
    for (const item of SCENERY) {
        const y = ((item.at + roadOffset) % SCENERY_SPAN) - 100;
        if (y < -45 || y > H + 45) {
            continue;
        }

        const x = item.side === "left" ? 25 : W - 25;
        if (item.type === "tree") {
            drawTree(x, y, item.size);

        } else if (item.type === "sign") {
            drawSign(x, y);

        } else if (item.type === "rock") {
            drawRock(x, y, item.size);


        } else {
            drawBush(x, y, item.size);
        }
    }
}


function drawBackground() {

    ctx.fillStyle = "#c8c8c8";
    ctx.fillRect(0, 0, W, H);

    const stripH = 70;
    const stripOffset = roadOffset % (stripH * 2);
    ctx.fillStyle = "#c0c0c0";
    for (let y = stripOffset - stripH * 2; y < H + stripH; y += stripH * 2) {
        ctx.fillRect(0, y, ROAD_LEFT, stripH);
        ctx.fillRect(ROAD_RIGHT, y, W - ROAD_RIGHT, stripH);
    }

    ctx.fillStyle = "#444444";
    ctx.fillRect(ROAD_LEFT, 0, ROAD_RIGHT - ROAD_LEFT, H);


    const tileH = 110;
    const tileOffset = roadOffset % (tileH * 2);
    ctx.fillStyle = "#3f3f3f";
    for (let y = tileOffset - tileH * 2; y < H + tileH * 2; y += tileH * 2) {
        ctx.fillRect(ROAD_LEFT, y, ROAD_RIGHT - ROAD_LEFT, tileH);

    }

    ctx.fillStyle = "#eeeeee";
    ctx.fillRect(ROAD_LEFT + 8, 0, 4, H);
    ctx.fillRect(ROAD_RIGHT - 12, 0, 4, H);


    const dashH = 32;
    const dashGap = 30;
    const dashPeriod = dashH + dashGap;
    const dashOffset = roadOffset % dashPeriod;
    ctx.fillStyle = "#ebebeb";
    for (let i = 0; i < 2; i++) {
        const x = 150 + i * 100;
        for (let y = dashOffset - dashPeriod; y < H + dashPeriod; y += dashPeriod) {
            ctx.fillRect(x - 2.5, y, 5, dashH);

        }
    }
}

function drawPreviewCars() {
    drawCar(LANES[0], 60, TRAFFIC_COLORS[0], 0, false);
    drawCar(LANES[2], 98, TRAFFIC_COLORS[2], 0, false);
    drawCar(LANES[2], 456, TRAFFIC_COLORS[1], 0, false);
}

function draw() {
    drawBackground();
    drawScenery();


    if (state === "ready") {
        drawPreviewCars();
        drawCar(W / 2, PLAYER_Y, PLAYER_COLORS, 0, true);
        return;
    }

    for (const car of traffic) {
        drawCar(car.x, car.y, car.colors, 0, false);

    }
    const tilt = Math.max(-1, Math.min(1, player.vx / 220)) * 0.06;
    drawCar(player.x, PLAYER_Y, PLAYER_COLORS, tilt, true);

}

function resetGame() {
    score = 0;
    worldSpeed = START_SPEED;
    roadOffset = 0;
    traffic = [];
    distanceSinceSpawn = 0;
    nextRowGap = 260 + Math.random() * 45;
    lastRowWasDouble = false;
    lastSingleBlockedLane = 1;
    keys.left = false;
    keys.right = false;
    player.x = W / 2;
    player.vx = 0;
    scoreE1.textContent = "0";
    speedE1.textContent = Math.round(START_SPEED * 0.3);

}

function startGame() {
    if (state === "playing") {
        return;

    }

    resetGame();
    state = "playing";
    startScreen.classList.add("hidden");
    gameOverScreen.classList.add("hidden");
    spawnRow();

    if (document.activeElement && document.activeElement.blur) {
        document.activeElement.blur();
    }


}
function endGame() {
    state = "gameover";
    keys.left = false;
    keys.right = false;


    const finalScore = Math.floor(score);
    scoreE1.textContent = finalScore;
    finalScoreE1.textContent = finalScore;

    if (finalScore > best) {
        best = finalScore;
        saveBest(best);
        bestE1.textContent = best;
        bestMessageE1.textContent = "New best score!";

    } else {
        bestMessageE1.textContent = "Best score:" + best;
    }

    gameOverScreen.classList.remove("hidden");
}

function spawnRow() {
    let lanes = [];
    const doubleChance = Math.max(0, Math.min(0.35, (score - 70) / 1500));

    if (!lastRowWasDouble && Math.random() < doubleChance) {

        let freeLane;
        if (lastSingleBlockedLane === 1) {
            freeLane = 1;
        } else if (lastSingleBlockedLane === 0) {
            freeLane = Math.random() < 0.5 ? 1 : 2;

        } else {
            freeLane = Math.random() < 0.5 ? 0 : 1;

        }
        for (let i = 0; i < 3; i++) {
            if (i !== freeLane) {
                lanes.push(i);

            }
        }
        lastRowWasDouble = true;

    } else {
        const lane = Math.floor(Math.random() * 3);
        lanes.push(lane);
        lastSingleBlockedLane = lane;
        lastRowWasDouble = false;

    }

    for (const lane of lanes) {
        const colors = TRAFFIC_COLORS[Math.floor(Math.random() * TRAFFIC_COLORS.length)];
        traffic.push({
            x: LANES[lane],
            y: -CAR_H / 2 - 10,
            colors: colors
        });
    }
}

function update(dt) {
    worldSpeed = Math.min(MAX_SPEED, START_SPEED + score * 0.45);
    score += worldSpeed * 0.055 * dt;
    roadOffset += worldSpeed * dt;

    let direction = 0;
    if (keys.left) {
        direction -= 1;
    }
    if (keys.right) {
        direction += 1;
    }

    const targetVx = direction * 260;
    player.vx += (targetVx - player.vx) * Math.min(1, dt * 12);
    player.x += player.vx * dt;

    const minX = ROAD_LEFT + 34;
    const maxX = ROAD_RIGHT - 34;
    if (player.x < minX) {
        player.x = minX;
        player.vx = 0;

    }
    if (player.x > maxX) {
        player.x = maxX;
        player.vx = 0;

    }
    const trafficStep = worldSpeed * TRAFFIC_SPEED_PART * dt;
    distanceSinceSpawn += trafficStep;

    if (distanceSinceSpawn >= nextRowGap) {
        spawnRow();
        distanceSinceSpawn = 0;
        nextRowGap = 260 + Math.random() * 45;
    }

    for (let i = traffic.length - 1; i >= 0; i--) {
        const car = traffic[i];
        car.y += trafficStep;

        if (Math.abs(car.x - player.x) < CAR_W - 8 && Math.abs(car.y - PLAYER_Y) < CAR_H - 10) {
            endGame();
            return;
        }
        if (car.y - CAR_H / 2 > H) {
            traffic.splice(i, 1);

        }
    }

    scoreE1.textContent = Math.floor(score);
    speedE1.textContent = Math.round(worldSpeed * 0.3);
}

function gameLoop(now){
    let dt = (now - lastTime) / 1000;
    lastTime = now;

    if (dt < 0) {
        dt = 0;
    }
    if (dt > 0.05) {
        dt = 0.05;
    }
    if (state === "playing") {
        update(dt);
    }

    draw();
    requestAnimationFrame(gameLoop);
}


window.addEventListener("keydown", function ( event){
    if (event.code === "ArrowLeft" || event.code === "KeyA"){
        keys.left = true;
        event.preventDefault();

    }
    else if (event.code === "ArrowRight" || event.code === "KeyD"){
        keys.right = true;
        event.preventDefault();
    } else if (event.code === "Space" || event.code === "Enter"){
        event.preventDefault();
        if(state !== "playing"){
            startGame();
        }
    }
});

window.addEventListener("keyup", function (event){
    if (event.code === "ArrowLeft" || event.code === "KeyA"){
        keys.left = false;
    }
    if(event.code === "ArrowRight" || event.code === "KeyD"){
        keys.right = false;
    }
});

window.addEventListener("blur", function () {
    keys.left = false;
    keys.right = false;
});

function bindHoldButton(button, key) {
    function press(event){
        event.preventDefault();
        keys[key] = true;
        button.classList.add("pressed");
    }

    function release(){
        keys[key] = false;
        button.classList.remove("pressed");
    }

    button.addEventListener("pointerdown",press);
    button.addEventListener("pointerup",release);
    button.addEventListener("pointercancel",release);
    button.addEventListener("pointerleave",release);

}

bindHoldButton(leftBtn,"left");
bindHoldButton(rightBtn, "right");
startBtn.addEventListener("click",startGame);
restartBtn.addEventListener("click",startGame);

resetGame();
requestAnimationFrame(gameLoop);
