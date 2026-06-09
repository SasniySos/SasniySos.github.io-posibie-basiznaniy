// ========== ОСНОВНАЯ ЛОГИКА ПРИЛОЖЕНИЯ ==========

document.addEventListener('DOMContentLoaded', function() {
    initNavigation();
    initExpertSystem();
    initAccordions();
    initTooltips();
    initProgressTracking();
});

// ========== НАВИГАЦИЯ ==========
function initNavigation() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-list a');

    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage || (currentPage === 'index.html' && href === '#')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// ========== ПРОСТАЯ ЭКСПЕРТНАЯ СИСТЕМА ==========
function initExpertSystem() {
    const runButton = document.getElementById('runInference');
    if (!runButton) return;

    runButton.addEventListener('click', runExpertSystem);
}

function runExpertSystem() {
    const environment = document.getElementById('environment').value;
    const concentration = document.getElementById('concentration').value;
    const temperature = document.getElementById('temperature').value;

    const resultDiv = document.getElementById('inferenceResult');
    const chainDiv = document.getElementById('inferenceChain');
    const chainList = document.getElementById('chainList');

    // Очищаем предыдущие результаты
    chainList.innerHTML = '';

    if (!environment || !concentration || !temperature) {
        resultDiv.innerHTML = '<p class="warning">Пожалуйста, заполните все поля</p>';
        chainDiv.classList.remove('active');
        return;
    }

    // База знаний - правила
    const rules = {
        materialVan: '',
        hasLining: false,
        liningMaterial: '',
        heatingType: ''
    };

    const chain = [];

    // Правило 1 & 2: Определение типа кислоты
    if (environment === 'acid') {
        chain.push('Факт: Среда = кислота');

        if (concentration === 'high') {
            chain.push('Правило 1: Концентрация > 70% → Среда = концентрированная кислота');
            chain.push('Правило 3: Концентрированная кислота → Материал ванны = хромоникелевая сталь');
            rules.materialVan = 'хромоникелевая сталь';
        } else {
            chain.push('Правило 2: Концентрация < 70% → Среда = разбавленная кислота');
            chain.push('Правило 4: Разбавленная кислота → Материал ванны = углеродистая сталь');
            rules.materialVan = 'углеродистая сталь';
        }

        // Правило 5: Футеровка
        chain.push('Факт: Кислота = агрессивная жидкость');
        chain.push('Правило 5: Агрессивная жидкость → Футеровка = есть');
        rules.hasLining = true;
        rules.liningMaterial = 'свинец'; // Упрощение
    }

    // Правила 8 & 9: Тип обогрева
    if (temperature === 'low') {
        chain.push('Правило 8: Температура < 100°C → Тип обогрева = пароводяная рубашка');
        rules.heatingType = 'пароводяная рубашка';
    } else {
        chain.push('Правило 9: Температура > 100°C → Тип обогрева = электронагреватель');
        rules.heatingType = 'электронагреватель';
    }

    // Формируем результат
    let resultHTML = '<h4>Рекомендации:</h4><ul>';

    if (rules.materialVan) {
        resultHTML += `<li><strong>Материал ванны:</strong> ${rules.materialVan}</li>`;
    }
    if (rules.hasLining) {
        resultHTML += `<li><strong>Футеровка:</strong> требуется (${rules.liningMaterial})</li>`;
    }
    if (rules.heatingType) {
        resultHTML += `<li><strong>Тип обогрева:</strong> ${rules.heatingType}</li>`;
    }

    resultHTML += '</ul>';
    resultDiv.innerHTML = resultHTML;

    // Показываем цепочку рассуждений
    chain.forEach((step, index) => {
        const li = document.createElement('li');
        li.textContent = step;
        li.style.animationDelay = `${index * 0.1}s`;
        li.classList.add('fade-in');
        chainList.appendChild(li);
    });

    chainDiv.classList.add('active');
}

// ========== АККОРДЕОНЫ ==========
function initAccordions() {
    const accordionHeaders = document.querySelectorAll('.accordion-header');

    accordionHeaders.forEach(header => {
        header.addEventListener('click', function() {
            const item = this.parentElement;
            const isActive = item.classList.contains('active');

            // Закрываем все аккордеоны
            document.querySelectorAll('.accordion-item').forEach(acc => {
                acc.classList.remove('active');
            });

            // Открываем текущий, если он был закрыт
            if (!isActive) {
                item.classList.add('active');
            }
        });
    });
}

// ========== ПОДСКАЗКИ ==========
function initTooltips() {
    const tooltips = document.querySelectorAll('[data-tooltip]');

    tooltips.forEach(tooltip => {
        tooltip.classList.add('tooltip');
    });
}

// ========== ОТСЛЕЖИВАНИЕ ПРОГРЕССА ==========
function initProgressTracking() {
    const progress = getProgress();
    updateProgressUI(progress);
}

function getProgress() {
    const visited = JSON.parse(localStorage.getItem('visitedPages') || '[]');
    const totalPages = 6; // Количество глав
    return {
        visited: visited,
        percentage: Math.round((visited.length / totalPages) * 100)
    };
}

function markPageVisited(pageName) {
    const visited = JSON.parse(localStorage.getItem('visitedPages') || '[]');
    if (!visited.includes(pageName)) {
        visited.push(pageName);
        localStorage.setItem('visitedPages', JSON.stringify(visited));
    }
}

function updateProgressUI(progress) {
    const progressBar = document.querySelector('.progress-fill');
    if (progressBar) {
        progressBar.style.width = progress.percentage + '%';
    }
}

// ========== УТИЛИТЫ ==========
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Плавная прокрутка к элементу
function scrollToElement(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
    }
}

// Анимация появления элементов при скролле
function initScrollAnimations() {
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.animate-on-scroll').forEach(el => {
        observer.observe(el);
    });
}