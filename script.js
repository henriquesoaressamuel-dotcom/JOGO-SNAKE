// ===== CONFIGURAÇÕES DO JOGO =====
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const gridSize = 20; // tamanho de cada quadradinho
const tileCount = canvas.width / gridSize; // quantos quadrados cabem (20x20)

// Elementos da interface
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const finalScoreElement = document.getElementById('finalScore');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const gameOverScreen = document.getElementById('gameOver');

// Variáveis do jogo
let snake = [];
let food = {};
let direction = { x: 0, y: 0 };
let nextDirection = { x: 0, y: 0 };
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameRunning = false;
let gameLoop;

// Mostra o recorde salvo
highScoreElement.textContent = highScore;
// ===== INICIALIZA O JOGO =====
function initGame() {
    // Cobra começa no centro com 3 segmentos
    snake = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 }
    ];
    
    direction = { x: 1, y: 0 }; // começa andando para a direita
    nextDirection = { x: 1, y: 0 };
    score = 0;
    scoreElement.textContent = score;
    
    placeFood();
    gameOverScreen.classList.add('hidden');
    restartBtn.classList.add('hidden');
    startBtn.classList.add('hidden');
  }
  
  // ===== COLOCA A COMIDA EM LUGAR ALEATÓRIO =====
  function placeFood() {
    food = {
      x: Math.floor(Math.random() * tileCount),
      y: Math.floor(Math.random() * tileCount)
    };
  
    // Garante que a comida não nasça em cima da cobra
    for (let segment of snake) {
      if (segment.x === food.x && segment.y === food.y) {
        placeFood(); // tenta de novo
        return;
      }
    }
  }
  
  // ===== DESENHA TUDO NA TELA =====
  function draw() {
    // Limpa o canvas
    ctx.fillStyle = '#0f0f23';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  
    // Desenha a cobra
    snake.forEach((segment, index) => {
      if (index === 0) {
        // Cabeça com cor diferente
        ctx.fillStyle = '#00ff88';
      } else {
        ctx.fillStyle = '#00cc6a';
      }
      ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize - 2, gridSize - 2);
    });
  
    // Desenha a comida
    ctx.fillStyle = '#ff4444';
    ctx.beginPath();
    ctx.arc(
      food.x * gridSize + gridSize / 2,
      food.y * gridSize + gridSize / 2,
      gridSize / 2 - 2,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  
  // ===== MOVE A COBRA =====
  function moveSnake() {
    // Atualiza a direção
    direction = { ...nextDirection };
  
    // Nova cabeça
    const head = {
      x: snake[0].x + direction.x,
      y: snake[0].y + direction.y
    };
  
    snake.unshift(head); // adiciona a nova cabeça no início
  
    // Verifica se comeu a comida
    if (head.x === food.x && head.y === food.y) {
      score += 10;
      scoreElement.textContent = score;
      placeFood();
    } else {
      snake.pop(); // remove o último segmento (não cresceu)
    }
  }
  
  // ===== VERIFICA COLISÕES =====
  function checkCollision() {
    const head = snake[0];
  
    // Bateu na parede
    if (
      head.x < 0 || head.x >= tileCount ||
      head.y < 0 || head.y >= tileCount
    ) {
      return true;
    }
  
    // Bateu no próprio corpo
    for (let i = 1; i < snake.length; i++) {
      if (head.x === snake[i].x && head.y === snake[i].y) {
        return true;
      }
    }
  
    return false;
  }
  // ===== LOOP PRINCIPAL DO JOGO =====
function gameUpdate() {
    if (!gameRunning) return;
  
    moveSnake();
  
    if (checkCollision()) {
      endGame();
      return;
    }
  
    draw();
  }
  
  // ===== TERMINA O JOGO =====
  function endGame() {
    gameRunning = false;
    clearInterval(gameLoop);
  
    // Atualiza recorde
    if (score > highScore) {
      highScore = score;
      localStorage.setItem('snakeHighScore', highScore);
      highScoreElement.textContent = highScore;
    }
  
    finalScoreElement.textContent = score;
    gameOverScreen.classList.remove('hidden');
    restartBtn.classList.remove('hidden');
  }
  
  // ===== CONTROLE PELO TECLADO =====
  document.addEventListener('keydown', (e) => {
    if (!gameRunning) return;
  
    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        if (direction.y === 0) nextDirection = { x: 0, y: -1 };
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        if (direction.y === 0) nextDirection = { x: 0, y: 1 };
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        if (direction.x === 0) nextDirection = { x: -1, y: 0 };
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        if (direction.x === 0) nextDirection = { x: 1, y: 0 };
        break;
    }
  });
  
  // ===== BOTÕES =====
  startBtn.addEventListener('click', () => {
    initGame();
    gameRunning = true;
    gameLoop = setInterval(gameUpdate, 120); // velocidade do jogo (quanto menor, mais rápido)
  });
  
  restartBtn.addEventListener('click', () => {
    initGame();
    gameRunning = true;
    gameLoop = setInterval(gameUpdate, 120);
  });
  