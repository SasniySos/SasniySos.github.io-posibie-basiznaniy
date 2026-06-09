// ========== ДОПОЛНИТЕЛЬНЫЕ ИНТЕРАКТИВНЫЕ ЭЛЕМЕНТЫ ==========

// ========== Анимированные частицы для фона ==========
class ParticleBackground {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.connections = [];
        this.mouseX = 0;
        this.mouseY = 0;

        this.resize();
        window.addEventListener('resize', () => this.resize());
        this.canvas.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
        });

        this.init();
        this.animate();
    }

    resize() {
        this.width = this.canvas.width = window.innerWidth;
        this.height = this.canvas.height = 400;
    }

    init() {
        const particleCount = 50;
        for (let i = 0; i < particleCount; i++) {
            this.particles.push({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 2,
                radius: Math.random() * 3 + 1
            });
        }
    }

    animate() {
        this.ctx.clearRect(0, 0, this.width, this.height);

        // Обновление и отрисовка частиц
        this.particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;

            if (p.x < 0 || p.x > this.width) p.vx *= -1;
            if (p.y < 0 || p.y > this.height) p.vy *= -1;

            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = 'rgba(52, 152, 219, 0.6)';
            this.ctx.fill();
        });

        // Соединения между близкими частицами
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const dx = this.particles[i].x - this.particles[j].x;
                const dy = this.particles[i].y - this.particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 100) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
                    this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
                    this.ctx.strokeStyle = `rgba(52, 152, 219, ${1 - dist / 100})`;
                    this.ctx.stroke();
                }
            }
        }

        requestAnimationFrame(() => this.animate());
    }
}

// ========== Визуализация дерева решений ==========
class DecisionTreeVisualization {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;
    }

    render(tree, x = 400, y = 50, level = 0) {
        const nodeWidth = 120;
        const nodeHeight = 40;
        const verticalGap = 80;
        const horizontalGap = 150 / (level + 1);

        let html = `
            <div class="decision-node" style="left: ${x - nodeWidth/2}px; top: ${y}px;
                 width: ${nodeWidth}px; height: ${nodeHeight}px;">
                ${tree.label}
            </div>
        `;

        if (tree.children) {
            tree.children.forEach((child, i) => {
                const childX = x + (i - (tree.children.length - 1) / 2) * horizontalGap * 2;
                const childY = y + verticalGap;

                // Линия к ребёнку
                html += `
                    <svg class="decision-edge" style="position: absolute; left: 0; top: 0; width: 100%; height: 100%; pointer-events: none;">
                        <line x1="${x}" y1="${y + nodeHeight}" x2="${childX}" y2="${childY}"
                              stroke="#3498db" stroke-width="2"/>
                    </svg>
                `;

                html += this.render(child, childX, childY, level + 1);
            });
        }

        return html;
    }
}

// ========== Интерактивный редактор правил ==========
class RuleEditor {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;

        this.rules = [];
        this.render();
    }

    addRule() {
        this.rules.push({
            id: Date.now(),
            conditions: [{ variable: '', operator: '=', value: '' }],
            action: ''
        });
        this.render();
    }

    removeRule(id) {
        this.rules = this.rules.filter(r => r.id !== id);
        this.render();
    }

    addCondition(ruleId) {
        const rule = this.rules.find(r => r.id === ruleId);
        if (rule) {
            rule.conditions.push({ variable: '', operator: '=', value: '' });
            this.render();
        }
    }

    render() {
        let html = '<div class="rule-editor">';

        this.rules.forEach((rule, index) => {
            html += `
                <div class="rule-card">
                    <div class="rule-header">
                        <span>Правило ${index + 1}</span>
                        <button onclick="ruleEditor.removeRule(${rule.id})">✕</button>
                    </div>
                    <div class="rule-body">
                        <div class="rule-if">
                            <span class="keyword">ЕСЛИ</span>
                            ${rule.conditions.map((cond, i) => `
                                <div class="condition">
                                    ${i > 0 ? '<span class="keyword">И</span>' : ''}
                                    <input type="text" placeholder="переменная" value="${cond.variable}">
                                    <select>
                                        <option value="=">=</option>
                                        <option value=">">&gt;</option>
                                        <option value="<">&lt;</option>
                                    </select>
                                    <input type="text" placeholder="значение" value="${cond.value}">
                                </div>
                            `).join('')}
                            <button class="btn-small" onclick="ruleEditor.addCondition(${rule.id})">+ условие</button>
                        </div>
                        <div class="rule-then">
                            <span class="keyword">ТО</span>
                            <input type="text" placeholder="действие" value="${rule.action}">
                        </div>
                    </div>
                </div>
            `;
        });

        html += `
            <button class="btn-primary" onclick="ruleEditor.addRule()">+ Добавить правило</button>
        </div>`;

        this.container.innerHTML = html;
    }

    exportRules() {
        return this.rules.map(rule => ({
            if: rule.conditions.map(c => `${c.variable} ${c.operator} ${c.value}`).join(' И '),
            then: rule.action
        }));
    }
}

// ========== Симулятор экспертной системы ==========
class ExpertSystemSimulator {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.facts = new Map();
        this.rules = [];
        this.log = [];
    }

    addFact(name, value) {
        this.facts.set(name, value);
        this.log.push(`+ Факт: ${name} = ${value}`);
        this.render();
    }

    addRule(conditions, action) {
        this.rules.push({ conditions, action, fired: false });
        this.render();
    }

    run() {
        let changed = true;
        let iterations = 0;
        const maxIterations = 100;

        while (changed && iterations < maxIterations) {
            changed = false;
            iterations++;

            for (const rule of this.rules) {
                if (rule.fired) continue;

                const conditionsMet = rule.conditions.every(cond => {
                    const factValue = this.facts.get(cond.variable);
                    switch (cond.operator) {
                        case '=': return factValue === cond.value;
                        case '>': return parseFloat(factValue) > parseFloat(cond.value);
                        case '<': return parseFloat(factValue) < parseFloat(cond.value);
                        default: return false;
                    }
                });

                if (conditionsMet) {
                    rule.fired = true;
                    changed = true;

                    const [variable, value] = rule.action.split('=').map(s => s.trim());
                    this.facts.set(variable, value);

                    this.log.push(`→ Правило сработало: ${variable} = ${value}`);
                }
            }
        }

        this.log.push(`✓ Вывод завершён за ${iterations} итераций`);
        this.render();
    }

    reset() {
        this.facts.clear();
        this.rules.forEach(r => r.fired = false);
        this.log = [];
        this.render();
    }

    render() {
        if (!this.container) return;

        this.container.innerHTML = `
            <div class="es-simulator">
                <div class="es-panel">
                    <h4>Факты</h4>
                    <div class="es-facts">
                        ${Array.from(this.facts.entries()).map(([k, v]) =>
                            `<div class="es-fact">${k} = ${v}</div>`
                        ).join('')}
                    </div>
                </div>
                <div class="es-panel">
                    <h4>Правила</h4>
                    <div class="es-rules">
                        ${this.rules.map((r, i) => `
                            <div class="es-rule ${r.fired ? 'fired' : ''}">
                                ${i + 1}. ЕСЛИ ${r.conditions.map(c =>
                                    `${c.variable} ${c.operator} ${c.value}`
                                ).join(' И ')} ТО ${r.action}
                            </div>
                        `).join('')}
                    </div>
                </div>
                <div class="es-panel">
                    <h4>Журнал</h4>
                    <div class="es-log">
                        ${this.log.map(l => `<div>${l}</div>`).join('')}
                    </div>
                </div>
            </div>
        `;
    }
}

// Экспорт
window.ParticleBackground = ParticleBackground;
window.DecisionTreeVisualization = DecisionTreeVisualization;
window.RuleEditor = RuleEditor;
window.ExpertSystemSimulator = ExpertSystemSimulator;