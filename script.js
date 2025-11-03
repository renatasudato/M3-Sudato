// Emojis disponibles
const symbols = ['❤️', '⭐', '🦋', '🌸'];

// Contador de jugadas para controlar que gane 1 de cada 3
let playCounter = 0;

// Funciones de control de pantallas
function startGame() {
    document.getElementById('welcome-screen').classList.remove('active');
    document.getElementById('game-screen').classList.add('active');
    resetGame();
}

function backToWelcome() {
    document.getElementById('game-screen').classList.remove('active');
    document.getElementById('welcome-screen').classList.add('active');
    resetGame();
}

function resetGame() {
    document.getElementById('result').classList.add('hidden');
    document.getElementById('back-btn').classList.add('hidden');
    document.getElementById('play-btn').disabled = false;
    
    // Reset reels
    ['reel1', 'reel2', 'reel3'].forEach(reelId => {
        document.getElementById(reelId).classList.remove('spinning');
    });
    
    // Reset contador al volver al inicio
    playCounter = 0;
}

// Función principal del juego
function playSlot() {
    const playBtn = document.getElementById('play-btn');
    const resultDiv = document.getElementById('result');
    const backBtn = document.getElementById('back-btn');
    
    // Deshabilitar botón durante el juego
    playBtn.disabled = true;
    resultDiv.classList.add('hidden');
    backBtn.classList.add('hidden');
    
    // Incrementar contador
    playCounter++;
    
    // Generar resultados: gana en cada 3ra jugada
    const shouldWin = playCounter % 3 === 0;
    const results = shouldWin 
        ? [symbols[0], symbols[0], symbols[0]] // Garantizar victoria
        : [
            symbols[Math.floor(Math.random() * symbols.length)],
            symbols[Math.floor(Math.random() * symbols.length)],
            symbols[Math.floor(Math.random() * symbols.length)]
          ];
    
    // Animar cada reel individualmente
    const reels = ['reel1', 'reel2', 'reel3'];
    let completedReels = 0;
    
    reels.forEach((reelId, index) => {
        const reel = document.getElementById(reelId);
        const symbolElement = reel.querySelector('.symbol');
        
        // Detener este reel específico después de un tiempo
        // Primer reel: 3s, segundo: 4s, tercero: 5s
        const spinDuration = 3000 + (index * 1000);
        
        // Iniciar animación
        setTimeout(() => {
            reel.classList.add('spinning');
            
            const randomInterval = setInterval(() => {
                const randomSymbol = symbols[Math.floor(Math.random() * symbols.length)];
                symbolElement.textContent = randomSymbol;
            }, 100); // Cambiar cada 100ms para efecto rápido
            
            setTimeout(() => {
                clearInterval(randomInterval);
                reel.classList.remove('spinning');
                symbolElement.textContent = results[index];
                
                completedReels++;
                
                // Cuando todos los reels se detengan, verificar resultado
                if (completedReels === 3) {
                    checkResult(results);
                    playBtn.disabled = false;
                    backBtn.classList.remove('hidden');
                }
            }, spinDuration);
            
        }, index * 100); // Iniciar cada reel con un pequeño delay
    });
}

// Verificar si ganó
function checkResult(results) {
    const resultDiv = document.getElementById('result');
    const isWin = results[0] === results[1] && results[1] === results[2];
    
    if (isWin) {
        // Mensaje de victoria aleatorio
        const winMessages = [
            `¡Felicitaciones! Ganaste un cupón de 20% OFF para cualquier charm de nuestra página. CUPÓN: SLOTCHARM`,
            `¡Felicitaciones! Ganaste un charm a elección. CUPÓN: CHARMGRATIS`
        ];
        const randomWinMessage = winMessages[Math.floor(Math.random() * winMessages.length)];
        
        resultDiv.textContent = randomWinMessage;
        resultDiv.className = 'result win';
        resultDiv.classList.remove('hidden');
        
        // Animación de confeti
        createConfetti();
    } else {
        resultDiv.textContent = 'Seguí participando 😞 ¡Mucha suerte en la próxima!';
        resultDiv.className = 'result lose';
        resultDiv.classList.remove('hidden');
    }
}

// Función para crear confeti
function createConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');
    
    // Ajustar tamaño del canvas
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    // Configuración del confeti
    const confettiCount = 150;
    const particles = [];
    
    // Colores del confeti
    const colors = ['#ff6b6b', '#4ecdc4', '#ffe66d', '#a8e6cf', '#ff8b94', '#c7ceea', '#95b8d1', '#ffd93d'];
    
    // Crear partículas
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = -10;
            this.velocityX = (Math.random() - 0.5) * 6;
            this.velocityY = Math.random() * 3 + 2;
            this.size = Math.random() * 8 + 4;
            this.color = colors[Math.floor(Math.random() * colors.length)];
            this.rotation = Math.random() * 360;
            this.rotationSpeed = (Math.random() - 0.5) * 10;
            this.shape = Math.random() > 0.5 ? 'square' : 'circle';
        }
        
        update() {
            this.x += this.velocityX;
            this.y += this.velocityY;
            this.rotation += this.rotationSpeed;
            this.velocityY += 0.1; // Gravedad
        }
        
        draw() {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation * Math.PI / 180);
            ctx.fillStyle = this.color;
            
            if (this.shape === 'square') {
                ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
            } else {
                ctx.beginPath();
                ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
                ctx.fill();
            }
            
            ctx.restore();
        }
        
        isOffScreen() {
            return this.y > canvas.height || this.x < -10 || this.x > canvas.width + 10;
        }
    }
    
    // Inicializar partículas
    for (let i = 0; i < confettiCount; i++) {
        particles.push(new Particle());
    }
    
    // Función de animación
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach((particle, index) => {
            particle.update();
            particle.draw();
            
            if (particle.isOffScreen()) {
                particles.splice(index, 1);
            }
        });
        
        if (particles.length > 0) {
            requestAnimationFrame(animate);
        } else {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }
    
    // Iniciar animación
    animate();
}

