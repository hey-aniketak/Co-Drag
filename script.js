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
    ctx.quadraticCurveTo(x + W, y, x + W, y + r);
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