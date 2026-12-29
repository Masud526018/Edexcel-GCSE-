// manager.js - Integrated Teacher Portal & Resource Manager
window.ManagerModule = (function () {
  function uid(prefix) {
    return prefix + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function renderResourceList(data, subject, onDelete) {
    const listEl = document.getElementById("managerResourceList");
    if (!listEl) return;

    const bucket = data[subject];
    if (!bucket) return;

    const items = [
      ...bucket.topics.map((t) => ({ type: "topics", id: t.id, label: `[Note] ${t.code} - ${t.title}` })),
      ...bucket.flashcards.map((c) => ({ type: "flashcards", id: c.id, label: `[Card] ${c.topic}: ${c.front}` })),
      ...bucket.questions.map((q) => ({ type: "questions", id: q.id, label: `[Quiz] ${q.topic}: ${q.question}` }))
    ];

    if (!items.length) {
      listEl.innerHTML = `<p class="muted">No resources found for ${subject}.</p>`;
      return;
    }

    listEl.innerHTML = items.map((item) => `
      <div class="resource-item">
        <span>${item.label}</span>
        <button class="danger-btn small" data-type="${item.type}" data-id="${item.id}">Delete</button>
      </div>
    `).join("");

    listEl.querySelectorAll("button[data-id]").forEach((btn) => {
      btn.addEventListener("click", () => onDelete(subject, btn.dataset.type, btn.dataset.id));
    });
  }

  function bindEvents(getData, onMutate, onReset, showToast) {
    const filterEl = document.getElementById("managerFilterSubject");

    const refreshList = () => {
      const subj = filterEl?.value || "biology";
      renderResourceList(getData(), subj, (s, type, id) => {
        const d = getData();
        d[s][type] = d[s][type].filter((x) => x.id !== id);
        onMutate(d);
        refreshList();
        showToast("Resource deleted.");
      });
    };

    filterEl?.addEventListener("change", refreshList);

    document.getElementById("addTopicForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const subj = fd.get("subject");
      const d = getData();
      d[subj].topics.push({
        id: uid("t"),
        code: fd.get("code").trim(),
        title: fd.get("title").trim(),
        summary: fd.get("summary").trim(),
        examTip: (fd.get("examTip") || "").trim()
      });
      onMutate(d);
      e.target.reset();
      if (filterEl) filterEl.value = subj;
      refreshList();
      showToast("Revision topic added!");
    });

    document.getElementById("addFlashcardForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const subj = fd.get("subject");
      const d = getData();
      d[subj].flashcards.push({
        id: uid("f"),
        topic: fd.get("topic").trim(),
        front: fd.get("front").trim(),
        back: fd.get("back").trim()
      });
      onMutate(d);
      e.target.reset();
      if (filterEl) filterEl.value = subj;
      refreshList();
      showToast("Flashcard added!");
    });

    document.getElementById("addQuestionForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const subj = fd.get("subject");
      const d = getData();
      d[subj].questions.push({
        id: uid("q"),
        topic: fd.get("topic").trim(),
        question: fd.get("question").trim(),
        options: [fd.get("opt0"), fd.get("opt1"), fd.get("opt2"), fd.get("opt3")].map((x) => x.trim()),
        correctIndex: Number(fd.get("correctIndex")),
        explanation: fd.get("explanation").trim()
      });
      onMutate(d);
      e.target.reset();
      if (filterEl) filterEl.value = subj;
      refreshList();
      showToast("Quiz question added!");
    });

    document.getElementById("exportDataBtn")?.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(getData(), null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "edexcel-gcse-science-resources.json";
      a.click();
      URL.revokeObjectURL(url);
      showToast("Exported JSON backup.");
    });

    document.getElementById("resetDataBtn")?.addEventListener("click", () => {
      if (confirm("Reset all resources back to the default Biology & Chemistry dataset?")) {
        onReset();
        refreshList();
        showToast("Defaults restored.");
      }
    });

    refreshList();
  }

  return { renderResourceList, bindEvents };
})();
