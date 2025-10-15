document.addEventListener('DOMContentLoaded', () => {
    const fortuneWheel = document.getElementById('fortune-wheel');
    const spinButton = document.getElementById('spin-button');
    const resultDisplay = document.getElementById('result');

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
            const radius = 50; // en %

            // Calcular los puntos del polígono para el clip-path
            let clipPathPoints = [`${centerX}% ${centerY}%`]; // Empezar desde el centro
            // Añadir los puntos del arco
            // Siempre se calcula en sentido horario desde la parte superior (0 grados en CSS es arriba)
            // Agrega puntos intermedios si el ángulo es grande para una mejor interpolación
            const numArcPoints = Math.max(2, Math.ceil(segmentAngle / 10)); // Al menos 2 puntos, uno por cada 10 grados
            for (let i = 0; i <= numArcPoints; i++) {
                const currentAngle = startAngle + (segmentAngle / numArcPoints) * i;
                clipPathPoints.push(getPointInCircle(currentAngle, radius, centerX, centerY));
            }
            
            segment.style.clipPath = `polygon(${clipPathPoints.join(',')})`;
            
            // Añadir el texto
            const segmentText = document.createElement('div');
            segmentText.classList.add('segment-text');
            segmentText.textContent = item.text;

            // Calcular la rotación y posición del texto
            const textCenterAngle = startAngle + (segmentAngle / 2);
            
            // Posicionar el texto a aproximadamente 60-70% del radio desde el centro
            const textRadiusOffset = 35; // % del radio, ajusta este valor para mover el texto
            
            // Coordenadas del punto donde se colocará el centro del texto
            const textX = centerX + textRadiusOffset * Math.cos((textCenterAngle - 90) * Math.PI / 180);
            const textY = centerY + textRadiusOffset * Math.sin((textCenterAngle - 90) * Math.PI / 180);

            // Rotar el texto. Queremos que el texto esté horizontal respecto al segmento.
            // Para que el texto quede legible y "derecho" dentro de su segmento.
            // La rotación para el texto debe ser `textCenterAngle`.
            // Luego, ajustamos con -90 grados para que la base del texto esté hacia el centro de la ruleta
            // o 0 grados para que quede horizontal si el segmento estuviera arriba.
            // La rotación final es el ángulo del centro del segmento - 90 grados.
            const textRotationAdjusted = textCenterAngle + 90; 
            // Para que quede en el sentido de la lectura de la ruleta (horizontal), en lugar de rotado "radial"
            // Por ejemplo, si el segmento está en 90 grados (derecha), el texto debería girar +90 grados para estar horizontal.
            // Si el segmento está en 180 (abajo), el texto debería girar +180 grados para estar horizontal.
            // Esto se logra directamente usando el ángulo central +90.

            segmentText.style.left = `${textX}%`;
            segmentText.style.top = `${textY}%`;
            segmentText.style.transform = `translate(-50%, -50%) rotate(${textRotationAdjusted}deg)`;

            segment.appendChild(segmentText);
            fortuneWheel.appendChild(segment);
        });
    };

    let isSpinning = false;

    const spinWheel = () => {
        if (isSpinning) return;
        isSpinning = true;

        resultDisplay.textContent = '¡Girando...!';

        const fullRotations = Math.floor(Math.random() * 5) + 5;
        const winningSegmentIndex = Math.floor(Math.random() * numSegments);
        const randomOffset = Math.random() * (segmentAngle - 10) + 5;
        const targetAngle = winningSegmentIndex * segmentAngle + randomOffset;
        
        const totalRotation = fullRotations * 360 + (360 - targetAngle);

        fortuneWheel.style.transition = 'transform 6s cubic-bezier(0.2, 0.8, 0.4, 1)';
        fortuneWheel.style.transform = `rotate(${totalRotation}deg)`;

        fortuneWheel.addEventListener('transitionend', () => {
            isSpinning = false;
            fortuneWheel.style.transition = 'none';
            fortuneWheel.style.transform = `rotate(${totalRotation % 360}deg)`;

            const wonItem = allItems[winningSegmentIndex];
            resultDisplay.textContent = `¡Has ganado: ${wonItem.text} (${wonItem.type.toUpperCase()})!`;

            if (wonItem.type === 'prize') {
                console.log(`¡Felicidades por tu premio: ${wonItem.text}!`);
            } else if (wonItem.type === 'penalty') {
                console.log(`¡Oh no! Una penalización: ${wonItem.text}`);
            } else if (wonItem.type === 'bonus') {
                console.log(`¡Genial! Un bono: ${wonItem.text}`);
            } else if (wonItem.type === 'wildcard') {
                console.log(`¡Sorpresa con el comodín: ${wonItem.text}!`);
            }

        }, { once: true });
    };

    spinButton.addEventListener('click', spinWheel);
    createWheelSegments();
});