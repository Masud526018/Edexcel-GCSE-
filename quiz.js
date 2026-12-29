// quiz.js - Practice quiz module with instant feedback & score tracking
window.QuizModule = (function () {
  let questions = [];
  let current = 0;
  let score = 0;
  let answered = false;
  let onCompleteCallback = null;

  function populateTopicFilter(data, subject) {
    const select = document.getElementById("quizTopicFilter");
    if (!select) return;
    const topics = [...new Set((data[subject]?.questions || []).map((q) => q.topic))];
    select.innerHTML = `<option value="ALL">All Topics (${(data[subject]?.questions || []).length})</option>` +
      topics.map((t) => `<option value="${t}">${t}</option>`).join("");
  }

  function render() {
    const container = document.getElementById("quizContainer");
    if (!container) return;

    if (!questions.length) {
      container.innerHTML = `<p class="muted">No quiz questions available for this filter. Add questions in the Teacher Portal.</p>`;
      return;
    }

    if (current >= questions.length) {
      const pct = Math.round((score / questions.length) * 100);
      container.innerHTML = `
        <h3>Quiz Complete!</h3>
        <p style="font-size:1.4rem;font-weight:800;margin:0.5rem 0;">Score: ${score} / ${questions.length} (${pct}%)</p>
        <p class="muted">${pct >= 75 ? "Excellent work! Ready for exam-style practice." : "Keep revising the notes and try again."}</p>
        <button id="quizRetryInlineBtn" class="primary-btn" style="margin-top:1rem;">Try Again</button>
      `;
      document.getElementById("quizRetryInlineBtn")?.addEventListener("click", () => {
        current = 0;
        score = 0;
        answered = false;
        render();
      });
      return;
    }

    const q = questions[current];
    container.innerHTML = `
      <div class="panel-header">
        <span class="badge">${q.topic}</span>
        <span class="muted">Question ${current + 1} of ${questions.length}</span>
      </div>
      <h3 style="margin:0.5rem 0;">${q.question}</h3>
      <div class="quiz-options">
        ${q.options.map((opt, idx) => `
          <button class="quiz-option" data-idx="${idx}">${String.fromCharCode(65 + idx)}. ${opt}</button>
        `).join("")}
      </div>
      <div id="quizFeedbackArea"></div>
    `;

    container.querySelectorAll(".quiz-option").forEach((btn) => {
      btn.addEventListener("click", () => handleAnswer(Number(btn.dataset.idx)));
    });
  }

  function handleAnswer(selectedIdx) {
    if (answered) return;
    answered = true;
    const q = questions[current];
    const buttons = document.querySelectorAll("#quizContainer .quiz-option");
    buttons.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === q.correctIndex) btn.classList.add("correct");
      if (idx === selectedIdx && idx !== q.correctIndex) btn.classList.add("wrong");
    });

    const isCorrect = selectedIdx === q.correctIndex;
    if (isCorrect) score++;

    const feedback = document.getElementById("quizFeedbackArea");
    feedback.innerHTML = `
      <div class="quiz-feedback">
        <strong>${isCorrect ? "Correct!" : "Not quite."}</strong> ${q.explanation}
      </div>
      <button id="nextQuizQuestionBtn" class="primary-btn" style="margin-top:0.85rem;">
        ${current + 1 < questions.length ? "Next Question &rarr;" : "Finish Quiz"}
      </button>
    `;

    document.getElementById("nextQuizQuestionBtn")?.addEventListener("click", () => {
      current++;
      answered = false;
      if (current >= questions.length && onCompleteCallback) {
        onCompleteCallback({ score, total: questions.length });
      }
      render();
    });
  }

  function start(data, subject, topic = "ALL", onComplete = null) {
    const list = data[subject]?.questions || [];
    questions = topic === "ALL" ? [...list] : list.filter((q) => q.topic === topic);
    current = 0;
    score = 0;
    answered = false;
    onCompleteCallback = onComplete;
    render();
  }

  function bindEvents(getState, onComplete) {
    document.getElementById("quizTopicFilter")?.addEventListener("change", (e) => {
      const { data, subject } = getState();
      start(data, subject, e.target.value, onComplete);
    });
    document.getElementById("restartQuizBtn")?.addEventListener("click", () => {
      const { data, subject } = getState();
      const topic = document.getElementById("quizTopicFilter")?.value || "ALL";
      start(data, subject, topic, onComplete);
    });
  }

  return { populateTopicFilter, start, bindEvents };
})();
