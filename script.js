
const board = document.getElementById("board");
const sequence = document.getElementById("sequence");
const message = document.getElementById("message");

const SIZE = 7;

const start = { x: 1, y: 4 };
const finish = { x: 5, y: 1 };

const walls = [
    [0,0],[1,0],[2,0],[4,0],[5,0],[6,0],
    [0,1],[2,1],[4,1],[6,1],
    [0,2],[4,2],[6,2],
    [0,3],[2,3],[3,3],[4,3],[6,3],
    [0,4],[6,4],
    [0,5],[1,5],[2,5],[4,5],[5,5],[6,5],
    [0,6],[1,6],[2,6],[3,6],[4,6],[5,6],[6,6]
];

const wallSet = new Set(
    walls.map(([x, y]) => `${x},${y}`)
);

const directions = {
    up:    [0, -1, "⬆️"],
    right: [1, 0, "➡️"],
    down:  [0, 1, "⬇️"],
    left:  [-1, 0, "⬅️"]
};

let commands = [];
let robot = { ...start };
let busy = false;
let won = false;

// Рисуем лабиринт

function drawBoard() {
    board.innerHTML = "";

    for (let y = 0; y < SIZE; y++) {
        for (let x = 0; x < SIZE; x++) {

            const cell = document.createElement("div");
            cell.className = "cell";

            if (wallSet.has(`${x},${y}`)) {
                cell.classList.add("wall");
            }

            if (x === finish.x && y === finish.y) {
                cell.className = "cell goal";
            }

            if (x === robot.x && y === robot.y) {
                cell.className = "cell robot";
            }

            if (x === robot.x && y === robot.y) {
                cell.textContent = "🤖";
            } else if (x === finish.x && y === finish.y) {
                cell.textContent = "🏁";
            }

            board.appendChild(cell);
        }
    }
}

// Обновляем программу на экране

function renderCommands() {
    sequence.innerHTML = "";

    if (commands.length === 0) {
        sequence.textContent = "Здесь появятся команды...";
    }

    commands.forEach((command, index) => {
        const step = document.createElement("span");

        step.className = "step";
        step.textContent =
            `${index + 1}. ${directions[command][2]}`;

        sequence.appendChild(step);
    });

    document.getElementById("count").textContent =
        `Команд: ${commands.length}`;

    document.getElementById("undo").disabled =
        busy || commands.length === 0;

    document.getElementById("clear").disabled =
        busy || commands.length === 0;

    document.getElementById("run").disabled =
        busy || won || commands.length === 0;

    document.querySelectorAll("[data-dir]").forEach(button => {
        button.disabled =
            busy || won || commands.length >= 30;
    });
}

// Добавление команды

document.querySelectorAll("[data-dir]").forEach(button => {

    button.addEventListener("click", () => {

        if (busy || won || commands.length >= 30) return;

        commands.push(button.dataset.dir);

        renderCommands();

        message.textContent =
            "Команда добавлена! Продолжай составлять программу.";
    });

});

// Удаление последней команды

document.getElementById("undo").onclick = () => {

    if (busy) return;

    commands.pop();

    renderCommands();

    message.textContent = "Последняя команда удалена.";
};

// Очистка программы

document.getElementById("clear").onclick = () => {

    if (busy) return;

    commands = [];
    robot = { ...start };

    drawBoard();
    renderCommands();

    message.textContent = "Программа очищена!";
};

// Задержка для анимации

function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Запуск программы

async function runProgram() {

    if (busy || won || commands.length === 0) return;

    busy = true;

    robot = { ...start };

    drawBoard();
    renderCommands();

    message.textContent =
        "🤖 Робот получил программу. Выполняю команды...";

    await wait(400);

    for (let i = 0; i < commands.length; i++) {

        const [dx, dy] = directions[commands[i]];

        const nextX = robot.x + dx;
        const nextY = robot.y + dy;

        const steps = sequence.children;

        if (steps[i]) {
            steps[i].classList.add("current");
        }

        await wait(450);

        // Проверка столкновения

        if (
            nextX < 0 ||
            nextX >= SIZE ||
            nextY < 0 ||
            nextY >= SIZE ||
            wallSet.has(`${nextX},${nextY}`)
        ) {

            busy = false;

            drawBoard();
            renderCommands();

            message.textContent =
                `💥 Ой! Робот врезался в стену на команде №${i + 1}. Исправь программу!`;

            return;
        }

        // Двигаем робота

        robot.x = nextX;
        robot.y = nextY;

        drawBoard();

        // Проверка победы

        if (
            robot.x === finish.x &&
            robot.y === finish.y
        ) {

            busy = false;
            won = true;

            renderCommands();

            message.textContent =
                "🎉 ПОБЕДА! Робот добрался до выхода! Ты настоящий программист!";

            return;
        }
    }

    busy = false;

    renderCommands();

    message.textContent =
        "🤔 Робот не столкнулся со стеной, но до выхода не дошёл. Добавь команды!";
}

// Кнопка запуска

document.getElementById("run").onclick = runProgram;

// Перезапуск

document.getElementById("reset").onclick = () => {

    if (busy) return;

    commands = [];
    robot = { ...start };
    won = false;

    drawBoard();
    renderCommands();

    message.textContent =
        "🔄 Новый старт! Составь правильную программу.";
};

// Первый запуск

drawBoard();
renderCommands();
