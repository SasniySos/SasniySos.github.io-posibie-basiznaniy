// ========== АНИМАЦИИ И ВИЗУАЛИЗАЦИИ ДЛЯ БАЗ ЗНАНИЙ ==========

// ========== 1. ВИЗУАЛИЗАЦИЯ ЦЕПОЧКИ ВЫВОДА ==========
class InferenceChainAnimation {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;

        this.nodes = [];
        this.edges = [];
        this.currentStep = -1;
        this.animationSpeed = 1000;
        this.isRunning = false;
    }

    // Инициализация цепочки вывода
    init(rules) {
        this.rules = rules;
        this.nodes = [];
        this.edges = [];

        const nodeWidth = 150;
        const nodeHeight = 50;
        const startX = 50;
        const gapX = 200;
        const gapY = 80;

        rules.forEach((rule, index) => {
            // Узел условия
            this.nodes.push({
                id: `cond_${index}`,
                x: startX,
                y: 50 + index * gapY,
                width: nodeWidth,
                height: nodeHeight,
                text: rule.condition,
                type: 'condition',
                active: false,
                fired: false
            });

            // Узел правила
            this.nodes.push({
                id: `rule_${index}`,
                x: startX + gapX,
                y: 50 + index * gapY,
                width: nodeWidth,
                height: nodeHeight,
                text: `Правило ${index + 1}`,
                type: 'rule',
                active: false,
                fired: false
            });

            // Узел вывода
            this.nodes.push({
                id: `result_${index}`,
                x: startX + gapX * 2,
                y: 50 + index * gapY,
                width: nodeWidth,
                height: nodeHeight,
                text: rule.result,
                type: 'result',
                active: false,
                fired: false
            });

            // Рёбра
            this.edges.push({
                from: `cond_${index}`,
                to: `rule_${index}`,
                active: false
            });
            this.edges.push({
                from: `rule_${index}`,
                to: `result_${index}`,
                active: false
            });
        });

        this.draw();
    }

    // Отрисовка
    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);

        // Отрисовка рёбер
        this.edges.forEach(edge => {
            const fromNode = this.nodes.find(n => n.id === edge.from);
            const toNode = this.nodes.find(n => n.id === edge.to);

            this.ctx.beginPath();
            this.ctx.moveTo(fromNode.x + fromNode.width, fromNode.y + fromNode.height / 2);
            this.ctx.lineTo(toNode.x, toNode.y + toNode.height / 2);

            if (edge.active) {
                this.ctx.strokeStyle = '#27ae60';
                this.ctx.lineWidth = 3;

                // Анимированная стрелка
                this.drawAnimatedArrow(
                    fromNode.x + fromNode.width,
                    fromNode.y + fromNode.height / 2,
                    toNode.x,
                    toNode.y + toNode.height / 2
                );
            } else {
                this.ctx.strokeStyle = '#bdc3c7';
                this.ctx.lineWidth = 2;
            }
            this.ctx.stroke();

            // Стрелка
            this.drawArrowHead(
                toNode.x,
                toNode.y + toNode.height / 2,
                edge.active ? '#27ae60' : '#bdc3c7'
            );
        });

        // Отрисовка узлов
        this.nodes.forEach(node => {
            this.drawNode(node);
        });
    }

    drawNode(node) {
        const ctx = this.ctx;

        // Определение цвета
        let fillColor = '#ecf0f1';
        let strokeColor = '#bdc3c7';
        let textColor = '#2c3e50';

        if (node.fired) {
            fillColor = '#27ae60';
            strokeColor = '#1e8449';
            textColor = '#ffffff';
        } else if (node.active) {
            fillColor = '#3498db';
            strokeColor = '#2980b9';
            textColor = '#ffffff';
        }

        // Тень при активации
        if (node.active || node.fired) {
            ctx.shadowColor = node.fired ? '#27ae60' : '#3498db';
            ctx.shadowBlur = 15;
        }

        // Прямоугольник с закруглёнными углами
        ctx.beginPath();
        ctx.roundRect(node.x, node.y, node.width, node.height, 8);
        ctx.fillStyle = fillColor;
        ctx.fill();
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.shadowBlur = 0;

        // Текст
        ctx.fillStyle = textColor;
        ctx.font = '12px Segoe UI';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Перенос текста
        this.wrapText(node.text, node.x + node.width / 2, node.y + node.height / 2, node.width - 10, 14);
    }

    wrapText(text, x, y, maxWidth, lineHeight) {
        const words = text.split(' ');
        let line = '';
        let lines = [];

        words.forEach(word => {
            const testLine = line + word + ' ';
            const metrics = this.ctx.measureText(testLine);

            if (metrics.width > maxWidth && line !== '') {
                lines.push(line);
                line = word + ' ';
            } else {
                line = testLine;
            }
        });
        lines.push(line);

        const startY = y - (lines.length - 1) * lineHeight / 2;
        lines.forEach((line, i) => {
            this.ctx.fillText(line.trim(), x, startY + i * lineHeight);
        });
    }

    drawArrowHead(x, y, color) {
        const ctx = this.ctx;
        const size = 10;

        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - size, y - size / 2);
        ctx.lineTo(x - size, y + size / 2);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
    }

    drawAnimatedArrow(x1, y1, x2, y2) {
        // Пульсирующая линия
        const gradient = this.ctx.createLinearGradient(x1, y1, x2, y2);
        const time = Date.now() / 500;
        const pulse = (Math.sin(time) + 1) / 2;

        gradient.addColorStop(0, '#27ae60');
        gradient.addColorStop(pulse, '#2ecc71');
        gradient.addColorStop(1, '#27ae60');

        this.ctx.strokeStyle = gradient;
    }

    // Пошаговое выполнение
    async runStep() {
        if (this.currentStep >= this.rules.length * 3 - 1) {
            this.isRunning = false;
            return;
        }

        this.currentStep++;
        const ruleIndex = Math.floor(this.currentStep / 3);
        const phase = this.currentStep % 3;

        // Сброс активных состояний
        this.nodes.forEach(n => n.active = false);
        this.edges.forEach(e => e.active = false);

        if (phase === 0) {
            // Активация условия
            const condNode = this.nodes.find(n => n.id === `cond_${ruleIndex}`);
            condNode.active = true;
        } else if (phase === 1) {
            // Проверка правила
            const condNode = this.nodes.find(n => n.id === `cond_${ruleIndex}`);
            const ruleNode = this.nodes.find(n => n.id === `rule_${ruleIndex}`);
            const edge = this.edges.find(e => e.from === `cond_${ruleIndex}`);

            condNode.fired = true;
            ruleNode.active = true;
            edge.active = true;
        } else if (phase === 2) {
            // Вывод результата
            const ruleNode = this.nodes.find(n => n.id === `rule_${ruleIndex}`);
            const resultNode = this.nodes.find(n => n.id === `result_${ruleIndex}`);
            const edge = this.edges.find(e => e.from === `rule_${ruleIndex}`);

            ruleNode.fired = true;
            resultNode.active = true;
            resultNode.fired = true;
            edge.active = true;
        }

        this.draw();
    }

    async run() {
        this.isRunning = true;
        this.currentStep = -1;

        // Сброс всех состояний
        this.nodes.forEach(n => {
            n.active = false;
            n.fired = false;
        });
        this.edges.forEach(e => e.active = false);

        while (this.isRunning && this.currentStep < this.rules.length * 3 - 1) {
            await this.runStep();
            await this.sleep(this.animationSpeed);
        }
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    reset() {
        this.isRunning = false;
        this.currentStep = -1;
        this.nodes.forEach(n => {
            n.active = false;
            n.fired = false;
        });
        this.edges.forEach(e => e.active = false);
        this.draw();
    }
}

// ========== 2. ВИЗУАЛИЗАЦИЯ НЕЙРОННОЙ СЕТИ ==========
class NeuralNetworkAnimation {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;

        this.layers = [];
        this.connections = [];
        this.signals = [];
        this.isRunning = false;
    }

    init(structure) {
        // structure = [3, 4, 2] - 3 входа, 4 скрытых, 2 выхода
        this.structure = structure;
        this.layers = [];
        this.connections = [];

        const layerGap = this.width / (structure.length + 1);

        structure.forEach((neuronCount, layerIndex) => {
            const layer = [];
            const neuronGap = this.height / (neuronCount + 1);

            for (let i = 0; i < neuronCount; i++) {
                layer.push({
                    x: layerGap * (layerIndex + 1),
                    y: neuronGap * (i + 1),
                    radius: 20,
                    activation: 0,
                    layer: layerIndex
                });
            }
            this.layers.push(layer);
        });

        // Создание связей
        for (let l = 0; l < this.layers.length - 1; l++) {
            this.layers[l].forEach((fromNeuron, i) => {
                this.layers[l + 1].forEach((toNeuron, j) => {
                    this.connections.push({
                        from: fromNeuron,
                        to: toNeuron,
                        weight: Math.random() * 2 - 1,
                        signal: 0
                    });
                });
            });
        }

        this.draw();
    }

    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);

        // Заголовки слоёв
        this.ctx.fillStyle = '#7f8c8d';
        this.ctx.font = '14px Segoe UI';
        this.ctx.textAlign = 'center';

        const labels = ['Входной слой', 'Скрытый слой', 'Выходной слой'];
        this.layers.forEach((layer, i) => {
            if (layer.length > 0) {
                const label = i === 0 ? labels[0] : (i === this.layers.length - 1 ? labels[2] : labels[1]);
                this.ctx.fillText(label, layer[0].x, 25);
            }
        });

        // Отрисовка связей
        this.connections.forEach(conn => {
            this.ctx.beginPath();
            this.ctx.moveTo(conn.from.x + conn.from.radius, conn.from.y);
            this.ctx.lineTo(conn.to.x - conn.to.radius, conn.to.y);

            // Цвет зависит от веса
            const intensity = Math.abs(conn.weight);
            const hue = conn.weight > 0 ? 120 : 0; // Зелёный или красный

            if (conn.signal > 0) {
                this.ctx.strokeStyle = `hsla(${hue}, 70%, 50%, ${0.3 + conn.signal * 0.7})`;
                this.ctx.lineWidth = 1 + conn.signal * 3;
            } else {
                this.ctx.strokeStyle = `hsla(${hue}, 30%, 50%, ${0.1 + intensity * 0.3})`;
                this.ctx.lineWidth = 1;
            }

            this.ctx.stroke();
        });

        // Отрисовка нейронов
        this.layers.forEach(layer => {
            layer.forEach(neuron => {
                this.drawNeuron(neuron);
            });
        });

        // Отрисовка сигналов
        this.signals.forEach(signal => {
            this.drawSignal(signal);
        });
    }

    drawNeuron(neuron) {
        const ctx = this.ctx;

        // Тень при активации
        if (neuron.activation > 0.1) {
            ctx.shadowColor = '#3498db';
            ctx.shadowBlur = 10 + neuron.activation * 10;
        }

        // Градиент заливки
        const gradient = ctx.createRadialGradient(
            neuron.x - 5, neuron.y - 5, 0,
            neuron.x, neuron.y, neuron.radius
        );

        const activation = neuron.activation;
        gradient.addColorStop(0, `rgba(52, 152, 219, ${0.3 + activation * 0.7})`);
        gradient.addColorStop(1, `rgba(41, 128, 185, ${0.5 + activation * 0.5})`);

        ctx.beginPath();
        ctx.arc(neuron.x, neuron.y, neuron.radius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.strokeStyle = '#2980b9';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.shadowBlur = 0;

        // Значение активации
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px Segoe UI';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(activation.toFixed(2), neuron.x, neuron.y);
    }

    drawSignal(signal) {
        const ctx = this.ctx;
        const x = signal.from.x + (signal.to.x - signal.from.x) * signal.progress;
        const y = signal.from.y + (signal.to.y - signal.from.y) * signal.progress;

        // Светящаяся частица
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, 8);
        gradient.addColorStop(0, 'rgba(46, 204, 113, 1)');
        gradient.addColorStop(0.5, 'rgba(46, 204, 113, 0.5)');
        gradient.addColorStop(1, 'rgba(46, 204, 113, 0)');

        ctx.beginPath();
        ctx.arc(x, y, 8, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
    }

    // Прямое распространение с анимацией
    async forward(inputs) {
        this.isRunning = true;

        // Установка входов
        inputs.forEach((val, i) => {
            if (this.layers[0][i]) {
                this.layers[0][i].activation = val;
            }
        });

        this.draw();
        await this.sleep(500);

        // Проход по слоям
        for (let l = 1; l < this.layers.length; l++) {
            // Анимация сигналов
            const signalPromises = [];

            this.layers[l - 1].forEach(fromNeuron => {
                this.layers[l].forEach(toNeuron => {
                    signalPromises.push(this.animateSignal(fromNeuron, toNeuron));
                });
            });

            await Promise.all(signalPromises);

            // Вычисление активаций
            this.layers[l].forEach(neuron => {
                let sum = 0;
                this.connections.forEach(conn => {
                    if (conn.to === neuron) {
                        sum += conn.from.activation * conn.weight;
                    }
                });
                // Сигмоида
                neuron.activation = 1 / (1 + Math.exp(-sum));
            });

            this.draw();
            await this.sleep(300);
        }

        this.isRunning = false;
    }

    async animateSignal(from, to) {
        const signal = { from, to, progress: 0 };
        this.signals.push(signal);

        const conn = this.connections.find(c => c.from === from && c.to === to);
        if (conn) conn.signal = from.activation;

        const duration = 300;
        const startTime = Date.now();

        while (signal.progress < 1) {
            signal.progress = Math.min(1, (Date.now() - startTime) / duration);
            this.draw();
            await this.sleep(16);
        }

        // Удаление сигнала
        const index = this.signals.indexOf(signal);
        if (index > -1) this.signals.splice(index, 1);
        if (conn) conn.signal = 0;
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    reset() {
        this.isRunning = false;
        this.signals = [];
        this.layers.forEach(layer => {
            layer.forEach(neuron => {
                neuron.activation = 0;
            });
        });
        this.connections.forEach(conn => {
            conn.signal = 0;
        });
        this.draw();
    }
}

// ========== 3. ВИЗУАЛИЗАЦИЯ НЕЧЁТКИХ МНОЖЕСТВ ==========
class FuzzySetVisualization {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;

        this.sets = [];
        this.currentValue = null;
        this.padding = { top: 40, right: 30, bottom: 50, left: 50 };
    }

    // Добавление нечёткого множества
    addSet(name, color, membershipFn) {
        this.sets.push({ name, color, membershipFn });
    }

    // Треугольная функция принадлежности
    static triangular(a, b, c) {
        return (x) => {
            if (x <= a || x >= c) return 0;
            if (x <= b) return (x - a) / (b - a);
            return (c - x) / (c - b);
        };
    }

    // Трапециевидная функция принадлежности
    static trapezoidal(a, b, c, d) {
        return (x) => {
            if (x <= a || x >= d) return 0;
            if (x >= b && x <= c) return 1;
            if (x < b) return (x - a) / (b - a);
            return (d - x) / (d - c);
        };
    }

    // Гауссова функция принадлежности
    static gaussian(mean, sigma) {
        return (x) => Math.exp(-0.5 * Math.pow((x - mean) / sigma, 2));
    }

    draw(minX = 0, maxX = 100) {
        const ctx = this.ctx;
        const p = this.padding;
        const plotWidth = this.width - p.left - p.right;
        const plotHeight = this.height - p.top - p.bottom;

        ctx.clearRect(0, 0, this.width, this.height);

        // Фон графика
        ctx.fillStyle = '#f8f9fa';
        ctx.fillRect(p.left, p.top, plotWidth, plotHeight);

        // Сетка
        ctx.strokeStyle = '#dee2e6';
        ctx.lineWidth = 1;

        // Горизонтальные линии
        for (let i = 0; i <= 10; i++) {
            const y = p.top + plotHeight * (1 - i / 10);
            ctx.beginPath();
            ctx.moveTo(p.left, y);
            ctx.lineTo(p.left + plotWidth, y);
            ctx.stroke();

            // Подписи
            ctx.fillStyle = '#6c757d';
            ctx.font = '12px Segoe UI';
            ctx.textAlign = 'right';
            ctx.fillText((i / 10).toFixed(1), p.left - 5, y + 4);
        }

        // Вертикальные линии
        for (let i = 0; i <= 10; i++) {
            const x = p.left + plotWidth * i / 10;
            ctx.beginPath();
            ctx.moveTo(x, p.top);
            ctx.lineTo(x, p.top + plotHeight);
            ctx.stroke();

            // Подписи
            const value = minX + (maxX - minX) * i / 10;
            ctx.textAlign = 'center';
            ctx.fillText(value.toFixed(0), x, p.top + plotHeight + 20);
        }

        // Оси
        ctx.strokeStyle = '#2c3e50';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p.left, p.top);
        ctx.lineTo(p.left, p.top + plotHeight);
        ctx.lineTo(p.left + plotWidth, p.top + plotHeight);
        ctx.stroke();

        // Подписи осей
        ctx.fillStyle = '#2c3e50';
        ctx.font = '14px Segoe UI';
        ctx.textAlign = 'center';
        ctx.fillText('x', p.left + plotWidth / 2, this.height - 10);

        ctx.save();
        ctx.translate(15, p.top + plotHeight / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText('μ(x)', 0, 0);
        ctx.restore();

        // Заголовок
        ctx.font = 'bold 16px Segoe UI';
        ctx.fillText('Функции принадлежности', this.width / 2, 25);

        // Отрисовка множеств
        this.sets.forEach((set, index) => {
            this.drawSet(set, minX, maxX, plotWidth, plotHeight);
        });

        // Текущее значение
        if (this.currentValue !== null) {
            this.drawCurrentValue(minX, maxX, plotWidth, plotHeight);
        }

        // Легенда
        this.drawLegend();
    }

    drawSet(set, minX, maxX, plotWidth, plotHeight) {
        const ctx = this.ctx;
        const p = this.padding;
        const steps = 200;

        ctx.beginPath();
        ctx.strokeStyle = set.color;
        ctx.lineWidth = 3;

        for (let i = 0; i <= steps; i++) {
            const x = minX + (maxX - minX) * i / steps;
            const y = set.membershipFn(x);

            const canvasX = p.left + plotWidth * i / steps;
            const canvasY = p.top + plotHeight * (1 - y);

            if (i === 0) {
                ctx.moveTo(canvasX, canvasY);
            } else {
                ctx.lineTo(canvasX, canvasY);
            }
        }
        ctx.stroke();

        // Заливка под кривой
        ctx.globalAlpha = 0.2;
        ctx.lineTo(p.left + plotWidth, p.top + plotHeight);
        ctx.lineTo(p.left, p.top + plotHeight);
        ctx.closePath();
        ctx.fillStyle = set.color;
        ctx.fill();
        ctx.globalAlpha = 1;
    }

    drawCurrentValue(minX, maxX, plotWidth, plotHeight) {
        const ctx = this.ctx;
        const p = this.padding;
        const x = this.currentValue;

        const canvasX = p.left + plotWidth * (x - minX) / (maxX - minX);

        // Вертикальная линия
        ctx.beginPath();
        ctx.strokeStyle = '#e74c3c';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.moveTo(canvasX, p.top);
        ctx.lineTo(canvasX, p.top + plotHeight);
        ctx.stroke();
        ctx.setLineDash([]);

        // Точки пересечения с множествами
        this.sets.forEach(set => {
            const y = set.membershipFn(x);
            const canvasY = p.top + plotHeight * (1 - y);

            ctx.beginPath();
            ctx.arc(canvasX, canvasY, 6, 0, Math.PI * 2);
            ctx.fillStyle = set.color;
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Значение
            ctx.fillStyle = '#2c3e50';
            ctx.font = 'bold 12px Segoe UI';
            ctx.textAlign = 'left';
            ctx.fillText(`${set.name}: ${y.toFixed(2)}`, canvasX + 10, canvasY);
        });

        // Подпись значения
        ctx.fillStyle = '#e74c3c';
        ctx.font = 'bold 14px Segoe UI';
        ctx.textAlign = 'center';
        ctx.fillText(`x = ${x}`, canvasX, p.top - 10);
    }

    drawLegend() {
        const ctx = this.ctx;
        const startX = this.width - 150;
        const startY = 50;

        this.sets.forEach((set, i) => {
            const y = startY + i * 25;

            ctx.beginPath();
            ctx.strokeStyle = set.color;
            ctx.lineWidth = 3;
            ctx.moveTo(startX, y);
            ctx.lineTo(startX + 30, y);
            ctx.stroke();

            ctx.fillStyle = '#2c3e50';
            ctx.font = '12px Segoe UI';
            ctx.textAlign = 'left';
            ctx.fillText(set.name, startX + 40, y + 4);
        });
    }

    setValue(value) {
        this.currentValue = value;
        this.draw(0, 100);
    }
}

// ========== 4. ИНТЕРАКТИВНАЯ СЕМАНТИЧЕСКАЯ СЕТЬ ==========
// ========== 4. ИНТЕРАКТИВНАЯ СЕМАНТИЧЕСКАЯ СЕТЬ (ИСПРАВЛЕННАЯ) ==========
class SemanticNetworkVisualization {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;

        this.nodes = [];
        this.edges = [];
        this.selectedNode = null;
        this.draggingNode = null;
        this.hoveredNode = null;

        // Режим создания связи
        this.isCreatingEdge = false;
        this.edgeStartNode = null;
        this.mousePos = { x: 0, y: 0 };

        this.setupEventListeners();
        this.draw();
    }

    setupEventListeners() {
        // Используем bound методы для корректного this
        this.canvas.addEventListener('mousedown', (e) => this.onMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.onMouseUp(e));
        this.canvas.addEventListener('dblclick', (e) => this.onDoubleClick(e));
        this.canvas.addEventListener('contextmenu', (e) => this.onRightClick(e));

        // Предотвращаем выделение текста при перетаскивании
        this.canvas.addEventListener('selectstart', (e) => e.preventDefault());
    }

    addNode(id, label, x, y, type = 'concept') {
        // Проверяем, что узел с таким id не существует
        if (this.nodes.find(n => n.id === id)) {
            console.warn(`Узел с id "${id}" уже существует`);
            return;
        }

        this.nodes.push({
            id,
            label,
            x: x || Math.random() * (this.width - 100) + 50,
            y: y || Math.random() * (this.height - 100) + 50,
            radius: 45,
            type,
            highlighted: false
        });
        this.draw();
    }

    addEdge(fromId, toId, label) {
        // Проверяем существование узлов
        const fromNode = this.nodes.find(n => n.id === fromId);
        const toNode = this.nodes.find(n => n.id === toId);

        if (!fromNode || !toNode) {
            console.warn(`Не удалось создать связь: узел не найден`);
            return;
        }

        // Проверяем, что такой связи ещё нет
        if (this.edges.find(e => e.from === fromId && e.to === toId)) {
            console.warn(`Связь уже существует`);
            return;
        }

        this.edges.push({
            from: fromId,
            to: toId,
            label: label || '',
            highlighted: false
        });
        this.draw();
    }

    removeNode(nodeId) {
        // Удаляем узел и все связанные рёбра
        this.nodes = this.nodes.filter(n => n.id !== nodeId);
        this.edges = this.edges.filter(e => e.from !== nodeId && e.to !== nodeId);
        this.draw();
    }

    removeEdge(fromId, toId) {
        this.edges = this.edges.filter(e => !(e.from === fromId && e.to === toId));
        this.draw();
    }

    getMousePos(e) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;

        return {
            x: (e.clientX - rect.left) * scaleX,
            y: (e.clientY - rect.top) * scaleY
        };
    }

    findNodeAt(x, y) {
        // Ищем с конца, чтобы верхние узлы имели приоритет
        for (let i = this.nodes.length - 1; i >= 0; i--) {
            const node = this.nodes[i];
            const dx = node.x - x;
            const dy = node.y - y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance <= node.radius) {
                return node;
            }
        }
        return null;
    }

    onMouseDown(e) {
        const pos = this.getMousePos(e);
        const node = this.findNodeAt(pos.x, pos.y);

        if (e.shiftKey && node) {
            // Shift + клик - начало создания связи
            this.isCreatingEdge = true;
            this.edgeStartNode = node;
            this.canvas.style.cursor = 'crosshair';
        } else if (node) {
            // Обычный клик - начало перетаскивания
            this.draggingNode = node;
            this.selectedNode = node;
            this.highlightConnected(node);
            this.canvas.style.cursor = 'grabbing';

            // Поднимаем узел наверх (перемещаем в конец массива)
            const index = this.nodes.indexOf(node);
            if (index > -1) {
                this.nodes.splice(index, 1);
                this.nodes.push(node);
            }
        } else {
            // Клик по пустому месту - снимаем выделение
            this.selectedNode = null;
            this.clearHighlights();
        }

        this.draw();
    }

    onMouseMove(e) {
        const pos = this.getMousePos(e);
        this.mousePos = pos;

        if (this.draggingNode) {
            // Перетаскивание узла
            this.draggingNode.x = Math.max(this.draggingNode.radius,
                                   Math.min(this.width - this.draggingNode.radius, pos.x));
            this.draggingNode.y = Math.max(this.draggingNode.radius + 40,
                                   Math.min(this.height - this.draggingNode.radius, pos.y));
            this.draw();
        } else if (this.isCreatingEdge) {
            // Рисуем линию при создании связи
            this.draw();
            this.drawTempEdge(pos);
        } else {
            // Проверяем наведение
            const hoveredNode = this.findNodeAt(pos.x, pos.y);

            if (hoveredNode !== this.hoveredNode) {
                this.hoveredNode = hoveredNode;
                this.canvas.style.cursor = hoveredNode ? 'grab' : 'default';
                this.draw();
            }
        }
    }

    onMouseUp(e) {
        const pos = this.getMousePos(e);

        if (this.isCreatingEdge) {
            const endNode = this.findNodeAt(pos.x, pos.y);

            if (endNode && endNode !== this.edgeStartNode) {
                // Запрашиваем название связи
                const label = prompt('Введите тип связи (например: "является", "имеет", "содержит"):');
                if (label !== null) {
                    this.addEdge(this.edgeStartNode.id, endNode.id, label);
                }
            }

            this.isCreatingEdge = false;
            this.edgeStartNode = null;
        }

        this.draggingNode = null;
        this.canvas.style.cursor = this.findNodeAt(pos.x, pos.y) ? 'grab' : 'default';
        this.draw();
    }

    onDoubleClick(e) {
        const pos = this.getMousePos(e);
        const node = this.findNodeAt(pos.x, pos.y);

        if (node) {
            // Двойной клик по узлу - редактирование
            const newLabel = prompt('Редактировать название узла:', node.label);
            if (newLabel !== null && newLabel.trim() !== '') {
                node.label = newLabel.trim();
                this.draw();
            }
        } else {
            // Двойной клик по пустому месту - создание узла
            const label = prompt('Введите название нового узла:');
            if (label && label.trim() !== '') {
                const type = this.selectNodeType();
                this.addNode(`node_${Date.now()}`, label.trim(), pos.x, pos.y, type);
            }
        }
    }

    onRightClick(e) {
        e.preventDefault();
        const pos = this.getMousePos(e);
        const node = this.findNodeAt(pos.x, pos.y);

        if (node) {
            // Правый клик по узлу - удаление
            if (confirm(`Удалить узел "${node.label}" и все его связи?`)) {
                this.removeNode(node.id);
            }
        }
    }

    selectNodeType() {
        const types = ['concept', 'property', 'instance'];
        const labels = ['Концепт (синий)', 'Свойство (зелёный)', 'Экземпляр (фиолетовый)'];

        let message = 'Выберите тип узла:\n';
        types.forEach((t, i) => {
            message += `${i + 1}. ${labels[i]}\n`;
        });

        const choice = prompt(message, '1');
        const index = parseInt(choice) - 1;

        return types[index] || 'concept';
    }

    highlightConnected(node) {
        this.clearHighlights();
        node.highlighted = true;

        this.edges.forEach(edge => {
            if (edge.from === node.id || edge.to === node.id) {
                edge.highlighted = true;
                const connectedNode = this.nodes.find(n =>
                    n.id === (edge.from === node.id ? edge.to : edge.from)
                );
                if (connectedNode) connectedNode.highlighted = true;
            }
        });
    }

    clearHighlights() {
        this.nodes.forEach(n => n.highlighted = false);
        this.edges.forEach(e => e.highlighted = false);
    }

    draw() {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.width, this.height);

        // Фон
        ctx.fillStyle = '#f8f9fa';
        ctx.fillRect(0, 0, this.width, this.height);

        // Инструкция
        ctx.fillStyle = '#6c757d';
        ctx.font = '12px Segoe UI';
        ctx.textAlign = 'center';
        ctx.fillText('Перетаскивание: левая кнопка | Связь: Shift+клик→перетащить | Добавить: двойной клик | Удалить: правый клик',
                     this.width / 2, 20);

        // Отрисовка рёбер
        this.edges.forEach(edge => {
            const fromNode = this.nodes.find(n => n.id === edge.from);
            const toNode = this.nodes.find(n => n.id === edge.to);

            if (fromNode && toNode) {
                this.drawEdge(fromNode, toNode, edge.label, edge.highlighted);
            }
        });

        // Отрисовка узлов
        this.nodes.forEach(node => {
            this.drawNode(node);
        });

        // Подсветка при наведении
        if (this.hoveredNode && !this.draggingNode && !this.isCreatingEdge) {
            this.drawNodeHighlight(this.hoveredNode);
        }
    }

    drawTempEdge(mousePos) {
        if (!this.edgeStartNode) return;

        const ctx = this.ctx;
        const startNode = this.edgeStartNode;

        // Вычисляем угол к курсору
        const angle = Math.atan2(mousePos.y - startNode.y, mousePos.x - startNode.x);
        const startX = startNode.x + startNode.radius * Math.cos(angle);
        const startY = startNode.y + startNode.radius * Math.sin(angle);

        // Пунктирная линия
        ctx.beginPath();
        ctx.setLineDash([5, 5]);
        ctx.moveTo(startX, startY);
        ctx.lineTo(mousePos.x, mousePos.y);
        ctx.strokeStyle = '#e74c3c';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.setLineDash([]);

        // Стрелка
        const arrowSize = 10;
        ctx.beginPath();
        ctx.moveTo(mousePos.x, mousePos.y);
        ctx.lineTo(
            mousePos.x - arrowSize * Math.cos(angle - Math.PI / 6),
            mousePos.y - arrowSize * Math.sin(angle - Math.PI / 6)
        );
        ctx.lineTo(
            mousePos.x - arrowSize * Math.cos(angle + Math.PI / 6),
            mousePos.y - arrowSize * Math.sin(angle + Math.PI / 6)
        );
        ctx.closePath();
        ctx.fillStyle = '#e74c3c';
        ctx.fill();

        // Подсказка
        ctx.fillStyle = '#e74c3c';
        ctx.font = '12px Segoe UI';
        ctx.textAlign = 'center';
        ctx.fillText('Отпустите на другом узле', mousePos.x, mousePos.y - 15);
    }

    drawNodeHighlight(node) {
        const ctx = this.ctx;

        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius + 5, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(52, 152, 219, 0.5)';
        ctx.lineWidth = 3;
        ctx.stroke();
    }

    drawNode(node) {
        const ctx = this.ctx;

        // Тень
        ctx.save();
        if (node.highlighted || node === this.selectedNode) {
            ctx.shadowColor = node === this.selectedNode ? '#e74c3c' : '#3498db';
            ctx.shadowBlur = 20;
            ctx.shadowOffsetX = 0;
            ctx.shadowOffsetY = 0;
        } else {
            ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
            ctx.shadowBlur = 5;
            ctx.shadowOffsetX = 2;
            ctx.shadowOffsetY = 2;
        }

        // Цвет в зависимости от типа
        const colors = {
            concept: { fill: '#3498db', stroke: '#2980b9', gradient: '#5dade2' },
            property: { fill: '#27ae60', stroke: '#1e8449', gradient: '#58d68d' },
            instance: { fill: '#9b59b6', stroke: '#8e44ad', gradient: '#bb8fce' }
        };

        const color = colors[node.type] || colors.concept;

        // Градиент
        const gradient = ctx.createRadialGradient(
            node.x - node.radius * 0.3, node.y - node.radius * 0.3, 0,
            node.x, node.y, node.radius
        );
        gradient.addColorStop(0, node.highlighted ? '#f39c12' : color.gradient);
        gradient.addColorStop(1, node.highlighted ? '#d35400' : color.fill);

        // Круг
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.strokeStyle = node.highlighted ? '#c0392b' : color.stroke;
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.restore();

        // Текст
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px Segoe UI';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Перенос текста на несколько строк
        const maxWidth = node.radius * 1.6;
        const words = node.label.split(' ');
        const lines = [];
        let currentLine = '';

        words.forEach(word => {
            const testLine = currentLine + (currentLine ? ' ' : '') + word;
            const metrics = ctx.measureText(testLine);

            if (metrics.width > maxWidth && currentLine) {
                lines.push(currentLine);
                currentLine = word;
            } else {
                currentLine = testLine;
            }
        });
        lines.push(currentLine);

        const lineHeight = 13;
        const startY = node.y - (lines.length - 1) * lineHeight / 2;

        lines.forEach((line, i) => {
            ctx.fillText(line, node.x, startY + i * lineHeight);
        });

        // Иконка типа
        const typeIcons = {
            concept: '💡',
            property: '⚙️',
            instance: '📌'
        };
        ctx.font = '14px Arial';
        ctx.fillText(typeIcons[node.type] || '💡', node.x, node.y - node.radius + 12);
    }

    drawEdge(fromNode, toNode, label, highlighted) {
        const ctx = this.ctx;

        // Вычисление точек на границе кругов
        const angle = Math.atan2(toNode.y - fromNode.y, toNode.x - fromNode.x);
        const startX = fromNode.x + fromNode.radius * Math.cos(angle);
        const startY = fromNode.y + fromNode.radius * Math.sin(angle);
        const endX = toNode.x - toNode.radius * Math.cos(angle);
        const endY = toNode.y - toNode.radius * Math.sin(angle);

        // Кривая Безье для более красивых связей
        const midX = (startX + endX) / 2;
        const midY = (startY + endY) / 2;
        const offset = 0; // Можно добавить изгиб

        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo(midX + offset, midY + offset, endX, endY);

        if (highlighted) {
            ctx.strokeStyle = '#f39c12';
            ctx.lineWidth = 4;
            ctx.shadowColor = '#f39c12';
            ctx.shadowBlur = 10;
        } else {
            ctx.strokeStyle = '#7f8c8d';
            ctx.lineWidth = 2;
            ctx.shadowBlur = 0;
        }
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Стрелка
        const arrowSize = 12;
        const arrowAngle = Math.atan2(endY - (midY + offset), endX - (midX + offset));

        ctx.beginPath();
        ctx.moveTo(endX, endY);
        ctx.lineTo(
            endX - arrowSize * Math.cos(arrowAngle - Math.PI / 6),
            endY - arrowSize * Math.sin(arrowAngle - Math.PI / 6)
        );
        ctx.lineTo(
            endX - arrowSize * Math.cos(arrowAngle + Math.PI / 6),
            endY - arrowSize * Math.sin(arrowAngle + Math.PI / 6)
        );
        ctx.closePath();
        ctx.fillStyle = highlighted ? '#f39c12' : '#7f8c8d';
        ctx.fill();

        // Подпись ребра
        if (label) {
            const labelX = midX;
            const labelY = midY;

            // Фон для текста
            ctx.font = '11px Segoe UI';
            const textWidth = ctx.measureText(label).width;

            ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
            ctx.strokeStyle = highlighted ? '#f39c12' : '#bdc3c7';
            ctx.lineWidth = 1;

            const padding = 4;
            ctx.beginPath();
            ctx.roundRect(labelX - textWidth/2 - padding, labelY - 8 - padding,
                         textWidth + padding*2, 16 + padding, 4);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = highlighted ? '#d35400' : '#2c3e50';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, labelX, labelY);
        }
    }

    // Метод для программного добавления примера
    loadExample() {
        this.nodes = [];
        this.edges = [];

        // Добавляем узлы
        this.addNode('equipment', 'Оборудование', 350, 80, 'concept');
        this.addNode('reactor', 'Реактор', 180, 200, 'concept');
        this.addNode('tank', 'Ёмкость', 520, 200, 'concept');
        this.addNode('material', 'Материал', 350, 320, 'property');
        this.addNode('steel', 'Нерж. сталь', 200, 380, 'instance');
        this.addNode('titanium', 'Титан', 500, 380, 'instance');

        // Добавляем связи
        this.addEdge('reactor', 'equipment', 'является');
        this.addEdge('tank', 'equipment', 'является');
        this.addEdge('reactor', 'material', 'имеет');
        this.addEdge('tank', 'material', 'имеет');
        this.addEdge('material', 'steel', 'значение');
        this.addEdge('material', 'titanium', 'значение');
    }

    // Очистка сети
    clear() {
        this.nodes = [];
        this.edges = [];
        this.selectedNode = null;
        this.draggingNode = null;
        this.hoveredNode = null;
        this.isCreatingEdge = false;
        this.edgeStartNode = null;
        this.draw();
    }
}

// ========== 5. ВИЗУАЛИЗАЦИЯ ФРЕЙМОВ ==========
class FrameVisualization {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;

        this.frames = [];
    }

    addFrame(frameData) {
        this.frames.push(frameData);
        this.render();
    }

    render() {
        let html = '<div class="frames-container">';

        this.frames.forEach((frame, index) => {
            html += this.renderFrame(frame, index);
        });

        html += '</div>';
        this.container.innerHTML = html;

        // Добавление обработчиков
        this.container.querySelectorAll('.frame-slot').forEach(slot => {
            slot.addEventListener('click', () => this.onSlotClick(slot));
        });
    }

    renderFrame(frame, index) {
        let html = `
            <div class="frame-card animate-frame" style="animation-delay: ${index * 0.1}s">
                <div class="frame-header">
                    <span class="frame-icon">📦</span>
                    <span class="frame-name">${frame.name}</span>
                    ${frame.parent ? `<span class="frame-parent">↑ ${frame.parent}</span>` : ''}
                </div>
                <div class="frame-slots">
        `;

        frame.slots.forEach(slot => {
            const inherited = slot.inherited ? 'inherited' : '';
            const procedural = slot.procedure ? 'procedural' : '';

            html += `
                <div class="frame-slot ${inherited} ${procedural}" data-slot="${slot.name}">
                    <span class="slot-name">${slot.name}</span>
                    <span class="slot-value">${this.formatValue(slot)}</span>
                    ${slot.procedure ? `<span class="slot-procedure" title="${slot.procedure}">⚙️</span>` : ''}
                    ${slot.inherited ? '<span class="slot-inherited" title="Унаследовано">↓</span>' : ''}
                </div>
            `;
        });

        html += '</div></div>';
        return html;
    }

    formatValue(slot) {
        if (slot.value === null || slot.value === undefined) {
            return '<span class="empty-value">не определено</span>';
        }
        if (typeof slot.value === 'object') {
            return JSON.stringify(slot.value);
        }
        return slot.value;
    }

    onSlotClick(slotElement) {
        // Подсветка связанных слотов
        const slotName = slotElement.dataset.slot;

        this.container.querySelectorAll('.frame-slot').forEach(s => {
            s.classList.remove('highlighted');
            if (s.dataset.slot === slotName) {
                s.classList.add('highlighted');
            }
        });
    }
}

// ========== ЭКСПОРТ ==========
window.InferenceChainAnimation = InferenceChainAnimation;
window.NeuralNetworkAnimation = NeuralNetworkAnimation;
window.FuzzySetVisualization = FuzzySetVisualization;
window.SemanticNetworkVisualization = SemanticNetworkVisualization;
window.FrameVisualization = FrameVisualization;