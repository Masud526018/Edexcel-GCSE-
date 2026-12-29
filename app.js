// app.js - Main controller for navigation, subject toggles, dashboard, and modules
(function () {
  let scienceData = loadScienceData();
  let progress = loadProgress();
  let currentSubject = "biology";
  let currentView = "dashboard";

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function updateHeroAndStats() {
    const bucket = scienceData[currentSubject];
    const completedCount = bucket.topics.filter((t) => progress.completedTopics.includes(t.id)).length;
    const masteryPct = bucket.topics.length ? Math.round((completedCount / bucket.topics.length) * 100) : 0;

    document.body.dataset.subject = currentSubject;
    document.getElementById("heroBadge").textContent = currentSubject === "biology" ? "Edexcel Biology (1BI0)" : "Edexcel Chemistry (1CH0)";
    document.getElementById("heroTitle").textContent = currentSubject === "biology"
      ? "Master GCSE Biology with focused revision"
      : "Master GCSE Chemistry with clear concepts";
    document.getElementById("topicsHeading").textContent = currentSubject === "biology"
      ? "Biology Revision Notes"
      : "Chemistry Revision Notes";

    document.getElementById("statTopics").textContent = bucket.topics.length;
    document.getElementById("statCards").textContent = bucket.flashcards.length;
    document.getElementById("statQuestions").textContent = bucket.questions.length;
    document.getElementById("statMastery").textContent = masteryPct + "%";
    document.getElementById("progressSummaryText").textContent = `${completedCount} of ${bucket.topics.length} topics completed`;
    document.getElementById("overallProgressBar").style.width = masteryPct + "%";
  }

  function renderTopics(searchQuery = "") {
    const grid = document.getElementById("topicsGrid");
    if (!grid) return;
    const q = searchQuery.toLowerCase().trim();
    const list = scienceData[currentSubject].topics.filter((t) =>
      !q || t.title.toLowerCase().includes(q) || t.summary.toLowerCase().includes(q) || t.code.toLowerCase().includes(q)
    );

    if (!list.length) {
      grid.innerHTML = `<p class="muted">No revision topics match your search.</p>`;
      return;
    }

    grid.innerHTML = list.map((t) => {
      const done = progress.completedTopics.includes(t.id);
      return `
        <article class="card topic-card ${done ? "completed" : ""}">
          <div class="panel-header" style="margin-bottom:0;">
            <span class="badge">${t.code}</span>
            <button class="ghost-btn small" data-toggle-topic="${t.id}">
              ${done ? "Completed" : "Mark Complete"}
            </button>
          </div>
          <h3 style="margin:0.2rem 0;">${t.title}</h3>
          <p class="muted" style="color:var(--text);">${t.summary}</p>
          ${t.examTip ? `<div class="topic-tip"><strong>Exam Tip:</strong> ${t.examTip}</div>` : ""}
        </article>
      `;
    }).join("");

    grid.querySelectorAll("button[data-toggle-topic]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.toggleTopic;
        if (progress.completedTopics.includes(id)) {
          progress.completedTopics = progress.completedTopics.filter((x) => x !== id);
        } else {
          progress.completedTopics.push(id);
        }
        saveProgress(progress);
        renderTopics(document.getElementById("topicSearchInput")?.value || "");
        updateHeroAndStats();
      });
    });
  }

  function renderRecentActivity() {
    const list = document.getElementById("recentActivityList");
    if (!list) return;
    if (!progress.quizHistory.length) {
      list.innerHTML = `<p class="muted">No quiz attempts yet. Take a quiz to track your scores!</p>`;
      return;
    }
    list.innerHTML = progress.quizHistory.slice(0, 6).map((item) => `
      <div class="activity-item">
        <span><strong>${item.subject.toUpperCase()}</strong> &middot; ${item.date}</span>
        <span class="badge">${item.score}/${item.total} (${item.pct}%)</span>
      </div>
    `).join("");
  }

  function switchView(view) {
    currentView = view;
    document.querySelectorAll(".view").forEach((el) => el.classList.remove("active"));
    document.getElementById("view-" + view)?.classList.add("active");
    document.querySelectorAll(".nav-tab").forEach((tab) => {
      tab.classList.toggle("active", tab.dataset.view === view);
    });
    if (view === "manager") {
      const filterEl = document.getElementById("managerFilterSubject");
      if (filterEl) filterEl.value = currentSubject;
      ManagerModule.renderResourceList(scienceData, currentSubject, (s, type, id) => {
        scienceData[s][type] = scienceData[s][type].filter((x) => x.id !== id);
        saveScienceData(scienceData);
        refreshAll();
        showToast("Resource deleted.");
      });
    }
  }

  function refreshAll() {
    updateHeroAndStats();
    renderTopics(document.getElementById("topicSearchInput")?.value || "");
    renderRecentActivity();
    FlashcardModule.populateTopicFilter(scienceData, currentSubject);
    FlashcardModule.load(scienceData, currentSubject, "ALL");
    QuizModule.populateTopicFilter(scienceData, currentSubject);
    QuizModule.start(scienceData, currentSubject, "ALL", onQuizComplete);
  }

  function onQuizComplete({ score, total }) {
    const pct = Math.round((score / total) * 100);
    progress.quizHistory.unshift({
      subject: currentSubject,
      score,
      total,
      pct,
      date: new Date().toLocaleDateString()
    });
    saveProgress(progress);
    renderRecentActivity();
    showToast(`Saved quiz score: ${score}/${total} (${pct}%)`);
  }

  function bindGlobalEvents() {
    document.querySelectorAll(".subject-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentSubject = btn.dataset.subject;
        document.querySelectorAll(".subject-btn").forEach((b) => {
          b.classList.toggle("active", b === btn);
          b.setAttribute("aria-selected", String(b === btn));
        });
        refreshAll();
      });
    });

    document.querySelectorAll(".nav-tab").forEach((tab) => {
      tab.addEventListener("click", () => switchView(tab.dataset.view));
    });

    document.querySelectorAll("[data-jump]").forEach((card) => {
      card.addEventListener("click", () => switchView(card.dataset.jump));
    });

    document.getElementById("portalToggleBtn")?.addEventListener("click", () => {
      switchView(currentView === "manager" ? "dashboard" : "manager");
    });

    document.getElementById("themeToggleBtn")?.addEventListener("click", () => {
      document.body.classList.toggle("dark");
    });

    document.getElementById("topicSearchInput")?.addEventListener("input", (e) => {
      renderTopics(e.target.value);
    });

    document.getElementById("clearHistoryBtn")?.addEventListener("click", () => {
      progress.quizHistory = [];
      saveProgress(progress);
      renderRecentActivity();
      showToast("Quiz history cleared.");
    });
  }

  // Initialize app
  bindGlobalEvents();
  FlashcardModule.bindEvents(() => ({ data: scienceData, subject: currentSubject }));
  QuizModule.bindEvents(() => ({ data: scienceData, subject: currentSubject }), onQuizComplete);
  ManagerModule.bindEvents(
    () => scienceData,
    (updated) => {
      scienceData = updated;
      saveScienceData(scienceData);
      refreshAll();
    },
    () => {
      scienceData = structuredClone(DEFAULT_DATA);
      saveScienceData(scienceData);
      refreshAll();
    },
    showToast
  );
  refreshAll();
})();
