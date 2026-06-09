// ========== СИСТЕМА ТЕСТИРОВАНИЯ ==========

class Quiz {
    constructor(containerId, questions) {
        this.container = document.getElementById(containerId);
        this.questions = questions;
        this.currentQuestion = 0;
        this.score = 0;
        this.answers = [];

        if (this.container) {
            this.render();
        }
    }

    render() {
        if (this.currentQuestion < this.questions.length) {
            this.renderQuestion();
        } else {
            this.renderResults();
        }
    }

    renderQuestion() {
        const q = this.questions[this.currentQuestion];

        let html = `
            <div class="quiz-progress">
                <span>Вопрос ${this.currentQuestion + 1} из ${this.questions.length}</span>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${((this.currentQuestion) / this.questions.length) * 100}%"></div>
                </div>
            </div>

            <div class="quiz-question">${q.question}</div>

            <ul class="quiz-options">
        `;

        q.options.forEach((option, index) => {
            html += `
                <li>
                    <label>
                        <input type="radio" name="answer" value="${index}">
                        ${option}
                    </label>
                </li>
            `;
        });

        html += `
            </ul>
            <button class="btn-primary" onclick="quiz.checkAnswer()">Ответить</button>
            <div id="quizFeedback" class="quiz-feedback"></div>
        `;

        this.container.innerHTML = html;
    }

    checkAnswer() {
        const selected = document.querySelector('input[name="answer"]:checked');
        const feedback = document.getElementById('quizFeedback');

        if (!selected) {
            feedback.innerHTML = 'Выберите ответ';
            feedback.className = 'quiz-feedback incorrect';
            return;
        }

        const answer = parseInt(selected.value);
        const q = this.questions[this.currentQuestion];
        this.answers.push(answer);

        if (answer === q.correct) {
            this.score++;
            feedback.innerHTML = `<strong>Правильно!</strong> ${q.explanation || ''}`;
            feedback.className = 'quiz-feedback correct';
        } else {
            feedback.innerHTML = `<strong>Неправильно.</strong> Правильный ответ: ${q.options[q.correct]}. ${q.explanation || ''}`;
            feedback.className = 'quiz-feedback incorrect';
        }

        // Переход к следующему вопросу через 2 секунды
        setTimeout(() => {
            this.currentQuestion++;
            this.render();
        }, 2000);
    }

    renderResults() {
        const percentage = Math.round((this.score / this.questions.length) * 100);
        let grade = '';
        let gradeClass = '';

        if (percentage >= 90) {
            grade = 'Отлично!';
            gradeClass = 'excellent';
        } else if (percentage >= 70) {
            grade = 'Хорошо';
            gradeClass = 'good';
        } else if (percentage >= 50) {
            grade = 'Удовлетворительно';
            gradeClass = 'satisfactory';
        } else {
            grade = 'Нужно повторить материал';
            gradeClass = 'needs-improvement';
        }

        this.container.innerHTML = `
            <div class="quiz-results">
                <h3>Результаты теста</h3>
                <div class="score-circle ${gradeClass}">
                    <span class="score-number">${this.score}</span>
                    <span class="score-total">из ${this.questions.length}</span>
                </div>
                <p class="grade">${grade}</p>
                <p>Правильных ответов: ${percentage}%</p>
                <button class="btn-primary" onclick="quiz.restart()">Пройти ещё раз</button>
            </div>
        `;
    }

    restart() {
        this.currentQuestion = 0;
        this.score = 0;
        this.answers = [];
        this.render();
    }
}

// Пример данных для теста по главе 1
const chapter1Questions = [
    {
        question: "Что является основой для хранения знаний в экспертной системе?",
        options: [
            "База данных",
            "База знаний",
            "Файловая система",
            "Оперативная память"
        ],
        correct: 1,
        explanation: "База знаний содержит факты и правила, по которым принимаются решения."
    },
    {
        question: "Какой компонент ЭС отвечает за формирование новых выводов?",
        options: [
            "Модуль извлечения знаний",
            "Система объяснений",
            "Механизм логического вывода",
            "Пользовательский интерфейс"
        ],
        correct: 2,
        explanation: "Механизм логического вывода использует правила для получения новых фактов."
    },
    {
        question: "Что характерно для прямой цепочки рассуждений?",
        options: [
            "Движение от гипотезы к фактам",
            "Движение от фактов к выводам",
            "Случайный перебор правил",
            "Использование только одного правила"
        ],
        correct: 1,
        explanation: "Прямая цепочка начинается с известных фактов и применяет правила для получения выводов."
    },
    {
        question: "Какая структура правила используется в продукционных системах?",
        options: [
            "ПОКА ... ДЕЛАТЬ",
            "ЕСЛИ ... ТО",
            "ВЫБОР ... ИЗ",
            "ОТ ... ДО"
        ],
        correct: 1,
        explanation: "Правила вида ЕСЛИ...ТО являются основой продукционных экспертных систем."
    },
    {
        question: "Чем база знаний отличается от базы данных?",
        options: [
            "База знаний меньше по объёму",
            "База знаний активно пытается пополнить информацию",
            "База знаний не хранит факты",
            "База знаний работает медленнее"
        ],
        correct: 1,
        explanation: "В отличие от пассивной БД, база знаний активно использует правила для вывода новой информации."
    }
];

// Инициализация теста при загрузке страницы
let quiz;
document.addEventListener('DOMContentLoaded', function() {
    const quizContainer = document.getElementById('quizContainer');
    if (quizContainer) {
        quiz = new Quiz('quizContainer', chapter1Questions);
    }
});