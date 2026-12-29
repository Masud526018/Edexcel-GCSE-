// flashcards.js - Active recall flashcard module
window.FlashcardModule = (function () {
  let cards = [];
  let index = 0;

  function getFilteredCards(data, subject, topic) {
    const list = data[subject]?.flashcards || [];
    if (!topic || topic === "ALL") return list;
    return list.filter((c) => c.topic === topic);
  }

  function populateTopicFilter(data, subject) {
    const select = document.getElementById("flashcardTopicFilter");
    if (!select) return;
    const topics = [...new Set((data[subject]?.flashcards || []).map((c) => c.topic))];
    select.innerHTML = `<option value="ALL">All Topics (${(data[subject]?.flashcards || []).length})</option>` +
      topics.map((t) => `<option value="${t}">${t}</option>`).join("");
  }

  function renderCard() {
    const cardEl = document.getElementById("flashcardEl");
    const frontEl = document.getElementById("flashcardFrontText");
    const backEl = document.getElementById("flashcardBackText");
    const counterEl = document.getElementById("flashcardCounter");
    const badgeEl = document.getElementById("flashcardTopicBadge");

    if (!cardEl || !frontEl || !backEl) return;
    cardEl.classList.remove("flipped");

    if (!cards.length) {
      frontEl.textContent = "No flashcards found for this topic.";
      backEl.textContent = "Add new flashcards in the Teacher Portal.";
      counterEl.textContent = "Card 0 of 0";
      badgeEl.textContent = "Empty";
      return;
    }

    const current = cards[index];
    frontEl.textContent = current.front;
    backEl.textContent = current.back;
    counterEl.textContent = `Card ${index + 1} of ${cards.length}`;
    badgeEl.textContent = current.topic;
  }

  function load(data, subject, topic = "ALL") {
    cards = getFilteredCards(data, subject, topic);
    index = 0;
    renderCard();
  }

  function bindEvents(getState) {
    const cardEl = document.getElementById("flashcardEl");
    const flipBtn = document.getElementById("flipCardBtn");
    const prevBtn = document.getElementById("prevCardBtn");
    const nextBtn = document.getElementById("nextCardBtn");
    const filterEl = document.getElementById("flashcardTopicFilter");

    const toggleFlip = () => {
      if (cards.length) cardEl.classList.toggle("flipped");
    };

    cardEl?.addEventListener("click", toggleFlip);
    cardEl?.addEventListener("keydown", (e) => {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        toggleFlip();
      }
    });
    flipBtn?.addEventListener("click", toggleFlip);

    prevBtn?.addEventListener("click", () => {
      if (!cards.length) return;
      index = (index - 1 + cards.length) % cards.length;
      renderCard();
    });

    nextBtn?.addEventListener("click", () => {
      if (!cards.length) return;
      index = (index + 1) % cards.length;
      renderCard();
    });

    filterEl?.addEventListener("change", () => {
      const { data, subject } = getState();
      load(data, subject, filterEl.value);
    });
  }

  return { populateTopicFilter, load, bindEvents };
})();
