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
    { body: "#5c5c5c", window: "#bdbdbd", stripe: null, light: "#f0f0f0", rear: "#f0f0f0"

    },
    {
        body: "#7e7e7e", window: "#262626", stripe: "#d6d6d6", light: "#f0f0f0", rear: "#f0f0f0"
    },
    {
        body: "#a9a9a9", window: "#3d3d3d", stripe: null, light: "#f0f0f0", rear: "#333333"
    }
];