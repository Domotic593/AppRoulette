// rulet.js - Versión Mejorada
document.addEventListener('DOMContentLoaded', () => {
    const fortuneWheel = document.getElementById('fortune-wheel');
    const spinButton = document.getElementById('spin-button');
    const resultDisplay = document.getElementById('result');
    const wheelContainer = document.getElementById('wheel-container');

    // Configuración de premios
    const prizes = [
        "Premio Mayor", "Viaje a la Playa", "Tarjeta Regalo ($50)", "Descuento del 20%",
        "Entradas al Cine", "Café Gratis", "Libro a Elegir", "Acceso VIP"
    ];
    const penalties = [
        "Pierdes Turno", "Siguiente Doble Costo", "Reto Imposible", "Devuelve un Premio"
    ];
    const bonuses = [
        "Giro Extra", "Duplica Puntos", "Protección Total"
    ];
    const wildcards = [
        "Elige tu Premio", "Comodín Sorpresa"
    ];

    const allItems = [
        ...prizes.map(item => ({ text: item, type: 'prize' })),
        ...penalties.map(item => ({ text: item, type: 'penalty' })),
        ...bonuses.map(item => ({ text: item, type: 'bonus' })),
        ...wildcards.map(item => ({ text: item, type: 'wildcard' }))
    ];

    const numSegments = allItems.length;
    const segmentAngle = 360 / numSegments;
    
    let isSpinning = false;
    let currentRotation = 0;

    // Colores para los segmentos
    const segmentColors = {
        'prize': ['#4CAF50', '#45a049'],
        'penalty': ['#F44336', '#d32f2f'],
        'bonus': ['#2196F3', '#1976D2'],
        'wildcard': ['#FFC107', '#FFA000']
    };

    // Colores para resultados
    const resultColors = {
        'prize': '#27ae60',
        'penalty': '#e74c3c',
        'bonus': '#3498db',
        'wildcard': '#f39c12'
    };

    const createWheelSegments = () => {
        fortuneWheel.innerHTML = '';

        const getPointInCircle = (angle, radiusPercent, centerX, centerY) => {
            const x = centerX + radiusPercent * Math.cos((angle - 90) * Math.PI / 180);
            const y = centerY + radiusPercent * Math.sin((angle - 90) * Math.PI / 180);
            return `${x}% ${y}%`;
        };

        allItems.forEach((item, index) => {
            const segment = document.createElement('div');
            segment.classList.add('segment');
            segment.classList.add(item.type);

            const startAngle = index * segmentAngle;
            const endAngle = startAngle + segmentAngle;

            const centerX = 50;
            const centerY = 50;
            const radius = 50;

            // Calcular los puntos del polígono para el clip-path
            let clipPathPoints = [`${centerX}% ${centerY}%`];
            const numArcPoints = Math.max(2, Math.ceil(segmentAngle / 10));
            
            for (let i = 0; i <= numArcPoints; i++) {
                const currentAngle = startAngle + (segmentAngle / numArcPoints) * i;
                clipPathPoints.push(getPointInCircle(currentAngle, radius, centerX, centerY));
            }
            
            segment.style.clipPath = `polygon(${clipPathPoints.join(',')})`;
            
            // Aplicar gradiente de color
            const colors = segmentColors[item.type];
            segment.style.background = `linear-gradient(45deg, ${colors[0]}, ${colors[1]})`;

            // Añadir el texto
            const segmentText = document.createElement('div');
            segmentText.classList.add('segment-text');
            segmentText.textContent = item.text;

            // Calcular la rotación y posición del texto
            const textCenterAngle = startAngle + (segmentAngle / 2);
            const textRadiusOffset = 35;
            
            const textX = centerX + textRadiusOffset * Math.cos((textCenterAngle - 90) * Math.PI / 180);
            const textY = centerY + textRadiusOffset * Math.sin((textCenterAngle - 90) * Math.PI / 180);
            const textRotationAdjusted = textCenterAngle + 90;

            segmentText.style.left = `${textX}%`;
            segmentText.style.top = `${textY}%`;
            segmentText.style.transform = `translate(-50%, -50%) rotate(${textRotationAdjusted}deg)`;

            segment.appendChild(segmentText);
            fortuneWheel.appendChild(segment);
        });
    };

    const spinWheel = () => {
        if (isSpinning) return;
        
        isSpinning = true;
        spinButton.disabled = true;
        spinButton.style.opacity = '0.7';
        
        // Efecto visual de giro
        wheelContainer.classList.add('wheel-spinning');
        resultDisplay.textContent = '¡Girando...!';
        resultDisplay.className = '';
        resultDisplay.style.color = '#FF9800';

        // Calcular resultado
        const fullRotations = Math.floor(Math.random() * 5) + 5;
        const winningSegmentIndex = Math.floor(Math.random() * numSegments);
        const randomOffset = Math.random() * (segmentAngle - 10) + 5;
        const targetAngle = winningSegmentIndex * segmentAngle + randomOffset;
        
        const totalRotation = fullRotations * 360 + (360 - targetAngle);
        currentRotation += totalRotation;

        // Resetear transición para animación suave
        fortuneWheel.style.transition = 'none';
        fortuneWheel.style.transform = `rotate(${currentRotation - totalRotation}deg)`;
        
        // Forzar reflow del navegador
        void fortuneWheel.offsetWidth;
        
        // Aplicar nueva animación
        fortuneWheel.style.transition = 'transform 4s cubic-bezier(0.1, 0.8, 0.2, 1)';
        fortuneWheel.style.transform = `rotate(${currentRotation}deg)`;

        // Sonido de giro (opcional)
        playSpinSound();

        // Timer para mostrar resultado progresivo
        setTimeout(() => {
            const wonItem = allItems[winningSegmentIndex];
            showResult(wonItem);
        }, 3500);
    };

    const showResult = (wonItem) => {
        resultDisplay.textContent = `¡${wonItem.text}!`;
        resultDisplay.style.color = resultColors[wonItem.type];
        resultDisplay.classList.add(wonItem.type);

        // Efectos especiales según tipo
        switch(wonItem.type) {
            case 'prize':
                console.log(`🎉 ¡Felicidades! Premio: ${wonItem.text}`);
                playWinSound();
                break;
            case 'penalty':
                console.log(`⚠️ Penalización: ${wonItem.text}`);
                playLoseSound();
                break;
            case 'bonus':
                console.log(`✨ Bono activado: ${wonItem.text}`);
                playBonusSound();
                break;
            case 'wildcard':
                console.log(`🎴 Comodín: ${wonItem.text}`);
                playWildcardSound();
                break;
        }

        // Resetear estado
        setTimeout(() => {
            isSpinning = false;
            spinButton.disabled = false;
            spinButton.style.opacity = '1';
            wheelContainer.classList.remove('wheel-spinning');
        }, 1000);
    };

    // Sistema de sonidos (opcional)
    const playSpinSound = () => {
        // Simular sonido de giro
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(50, audioContext.currentTime + 4);
            
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 4);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 4);
        } catch (e) {
            console.log('Audio no soportado');
        }
    };

    const playWinSound = () => {
        // Efecto de sonido para ganar
        console.log('🔊 Sonido de victoria');
    };

    const playLoseSound = () => {
        // Efecto de sonido para perder
        console.log('🔊 Sonido de penalización');
    };

    const playBonusSound = () => {
        // Efecto de sonido para bonus
        console.log('🔊 Sonido de bono');
    };

    const playWildcardSound = () => {
        // Efecto de sonido para comodín
        console.log('🔊 Sonido de comodín');
    };

    // Soporte para gestos táctiles
    let touchStartY = 0;
    let touchStartTime = 0;

    fortuneWheel.addEventListener('touchstart', (e) => {
        if (isSpinning) return;
        
        touchStartY = e.touches[0].clientY;
        touchStartTime = Date.now();
        e.preventDefault();
    });

    fortuneWheel.addEventListener('touchend', (e) => {
        if (isSpinning) return;
        
        const touchEndY = e.changedTouches[0].clientY;
        const touchDuration = Date.now() - touchStartTime;
        const swipeDistance = touchStartY - touchEndY;
        
        // Girar si el deslizamiento es suficientemente rápido y largo
        if (swipeDistance > 80 && touchDuration < 300) {
            spinWheel();
        }
        e.preventDefault();
    });

    // Soporte para clic en la ruleta (alternativa al botón)
    fortuneWheel.addEventListener('click', (e) => {
        if (!isSpinning && e.target === fortuneWheel) {
            spinWheel();
        }
    });

    // Event listener para el botón
    spinButton.addEventListener('click', spinWheel);

    // Soporte para teclado (accesibilidad)
    document.addEventListener('keydown', (e) => {
        if (e.code === 'Space' && !isSpinning) {
            e.preventDefault();
            spinWheel();
        }
    });

    // Efecto de carga inicial
    const initializeWheel = () => {
        fortuneWheel.style.opacity = '0';
        createWheelSegments();
        
        // Animación de entrada
        setTimeout(() => {
            fortuneWheel.style.transition = 'opacity 1s ease';
            fortuneWheel.style.opacity = '1';
        }, 100);
    };

    // Inicializar
    initializeWheel();

    // Exportar funciones para uso global (opcional)
    window.ruleta = {
        spin: spinWheel,
        reset: () => {
            fortuneWheel.style.transition = 'none';
            fortuneWheel.style.transform = 'rotate(0deg)';
            currentRotation = 0;
            resultDisplay.textContent = '';
            resultDisplay.className = '';
        },
        getStatus: () => ({
            isSpinning,
            currentRotation,
            segments: allItems.length
        })
    };
});

// Polyfill para AudioContext en navegadores antiguos
if (!window.AudioContext && !window.webkitAudioContext) {
    window.AudioContext = window.webkitAudioContext = class {
        createOscillator() { return { connect: () => {}, start: () => {}, stop: () => {} }; }
        createGain() { return { connect: () => {}, gain: { setValueAtTime: () => {} } }; }
    };
}
