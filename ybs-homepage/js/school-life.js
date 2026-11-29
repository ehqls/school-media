
document.addEventListener("DOMContentLoaded", () => {
  const schoolSection = document.getElementById("school");

  if (!schoolSection) return;

  const cards = Array.from(
    schoolSection.querySelectorAll(".info-card")
  ).slice(0, 3);

  if (cards.length !== 3) {
    console.error("학교생활 카드 3개를 찾을 수 없습니다.");
    return;
  }

  const [mealCard, scheduleCard, timetableCard] = cards;
  const originalParent = mealCard.parentElement;

  const oldLayout = schoolSection.querySelector(
    ".school-life-layout"
  );

  if (oldLayout) oldLayout.remove();

  const layout = document.createElement("div");
  layout.className = "school-life-layout";

  const grid = document.createElement("div");
  grid.className = "school-life-card-grid";

  originalParent.insertBefore(layout, mealCard);
  layout.appendChild(grid);

  cards.forEach(card => grid.appendChild(card));

  const panel = document.createElement("section");
  panel.id = "schoolDetailPanel";
  panel.setAttribute("aria-live", "polite");
  panel.setAttribute("aria-label", "학교생활 상세 정보");

  const panelHeading = document.createElement("div");
  panelHeading.className = "school-panel-heading";

  const panelTitle = document.createElement("h3");
  panelTitle.textContent = "학교생활";

  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.className = "school-panel-close";
  closeButton.textContent = "닫기";

  panelHeading.append(panelTitle, closeButton);
  panel.appendChild(panelHeading);

  const titles = [
    "오늘의 급식",
    "학사일정",
    "나의 시간표"
  ];

  cards.forEach((card, index) => {
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-expanded", "false");

    const oldIndicator = card.querySelector(
      ".school-card-indicator"
    );

    if (oldIndicator) oldIndicator.remove();

    const indicator = document.createElement("div");
    indicator.className = "school-card-indicator";

    const label = document.createElement("span");
    label.textContent = "자세히 보기";

    const arrow = document.createElement("span");
    arrow.textContent = "→";

    indicator.append(label, arrow);
    card.appendChild(indicator);

    const content = document.createElement("div");
    content.className = "school-card-content";
    content.dataset.index = String(index);

    if (index === 0) {
      [
        card.querySelector(".meal-controls"),
        card.querySelector(".meal-status"),
        card.querySelector(".meal-list")
      ].filter(Boolean).forEach(element => {
        content.appendChild(element);
      });

    } else if (index === 1) {
      const calendar = card.querySelector(
        ".schedule-calendar"
      );

      if (calendar) {
        content.appendChild(calendar);
      }

    } else {
      const notice = card.querySelector(".coming-soon");

      if (notice) notice.remove();
    }

    panel.appendChild(content);
  });

  layout.appendChild(panel);

  let selectedIndex = null;

  function resetCards() {
    cards.forEach(card => {
      card.classList.remove("school-card-active");
      card.setAttribute("aria-expanded", "false");

      const label = card.querySelector(
        ".school-card-indicator span:first-child"
      );

      if (label) {
        label.textContent = "자세히 보기";
      }
    });
  }

  function closePanel(restoreFocus = false) {
    panel.classList.remove("school-panel-visible");

    panel.querySelectorAll(
      ".school-card-content"
    ).forEach(content => {
      content.classList.remove("school-content-visible");
    });

    resetCards();

    if (restoreFocus && selectedIndex !== null) {
      cards[selectedIndex].scrollIntoView({
        behavior: "smooth",
        block: "center"
      });

      cards[selectedIndex].focus({
        preventScroll: true
      });
    }

    selectedIndex = null;
  }

  function showPanel(index) {
    const selectedContent = panel.querySelector(
      `.school-card-content[data-index="${index}"]`
    );

    if (!selectedContent) return;

    if (
      selectedIndex === index &&
      panel.classList.contains("school-panel-visible")
    ) {
      closePanel();
      return;
    }

    resetCards();

    panel.querySelectorAll(
      ".school-card-content"
    ).forEach(content => {
      content.classList.remove("school-content-visible");
    });

    selectedIndex = index;

    cards[index].classList.add("school-card-active");
    cards[index].setAttribute("aria-expanded", "true");

    const label = cards[index].querySelector(
      ".school-card-indicator span:first-child"
    );

    if (label) label.textContent = "선택됨";

    selectedContent.classList.add("school-content-visible");
    panelTitle.textContent = titles[index];

    panel.classList.add("school-panel-visible");

    requestAnimationFrame(() => {
      panel.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
      });
    });
  }

  cards.forEach((card, index) => {
    card.addEventListener("click", event => {
      if (
        event.target.closest(
          "button, input, select, textarea, a"
        )
      ) {
        return;
      }

      showPanel(index);
    });

    card.addEventListener("keydown", event => {
      if (event.target !== card) return;

      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        showPanel(index);
      }
    });
  });

  closeButton.addEventListener("click", () => {
    closePanel(true);
  });

  const style = document.createElement("style");

  style.textContent = `
    #school .school-life-layout {
      display: block;
      width: 100%;
      max-width: 100%;
      min-width: 0;
      grid-column: 1 / -1;
      box-sizing: border-box;
    }

    #school .school-life-card-grid {
      display: grid;
      width: 100%;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 20px;
      align-items: stretch;
      box-sizing: border-box;
    }

    #school .school-life-card-grid > .info-card {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      width: 100%;
      min-width: 0;
      min-height: 160px;
      height: 100%;
      margin: 0;
      box-sizing: border-box;
      cursor: pointer;
      transition:
        transform .2s ease,
        border-color .2s ease,
        box-shadow .2s ease;
    }

    #school .school-life-card-grid > .info-card:hover {
      transform: translateY(-3px);
    }

    #school .school-life-card-grid > .info-card:focus-visible {
      outline: 3px solid rgba(53, 104, 212, .45);
      outline-offset: 4px;
    }

    #school .info-card.school-card-active {
      border-color: rgba(37, 99, 235, .65);
      box-shadow: 0 12px 30px rgba(37, 99, 235, .12);
    }

    #school .school-card-indicator {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 18px;
      color: #64748b;
      font-size: 13px;
    }

    #school .school-card-active .school-card-indicator {
      color: #2563eb;
      font-weight: 600;
    }

    #schoolDetailPanel {
      display: none;
      width: 100%;
      max-width: 100%;
      min-width: 0;
      min-height: 280px;
      margin-top: 24px;
      padding: 32px;
      border: 1px solid rgba(148, 163, 184, .3);
      border-radius: 20px;
      background: rgba(255, 255, 255, .82);
      box-shadow: 0 12px 35px rgba(15, 23, 42, .07);
      box-sizing: border-box;
      overflow: hidden;
    }

    #schoolDetailPanel.school-panel-visible {
      display: block;
      animation: schoolPanelIn .25s ease;
    }

    #schoolDetailPanel .school-panel-heading {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      margin-bottom: 26px;
    }

    #schoolDetailPanel .school-panel-heading h3 {
      margin: 0;
      font-size: 22px;
      color: #17243b;
    }

    #schoolDetailPanel .school-panel-close {
      flex-shrink: 0;
      border: 0;
      border-radius: 9px;
      padding: 9px 15px;
      background: #f1f5f9;
      color: #475569;
      cursor: pointer;
      font: inherit;
    }

    #schoolDetailPanel .school-panel-close:hover {
      background: #e2e8f0;
    }

    #schoolDetailPanel .school-card-content {
      display: none;
      width: 100%;
      min-width: 0;
      box-sizing: border-box;
    }

    #schoolDetailPanel .school-card-content.school-content-visible {
      display: block;
    }

    #schoolDetailPanel .meal-list {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
      width: 100%;
    }

    #schoolDetailPanel .meal-item {
      width: 100%;
      min-width: 0;
      box-sizing: border-box;
    }

    #schoolDetailPanel .meal-menu p {
      line-height: 1.75;
      word-break: keep-all;
      overflow-wrap: break-word;
      margin-bottom: 8px;
    }

    #schoolDetailPanel .schedule-calendar {
      width: 100%;
      max-width: 100%;
      min-width: 0;
    }

    @keyframes schoolPanelIn {
      from {
        opacity: 0;
        transform: translateY(8px);
      }

      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @media (max-width: 900px) {
      #school .school-life-card-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 600px) {
      #school .school-life-card-grid {
        grid-template-columns: 1fr;
        gap: 14px;
      }

      #school .school-life-card-grid > .info-card {
        min-height: 135px;
        padding: 22px;
      }

      #schoolDetailPanel {
        min-height: 220px;
        padding: 20px;
        margin-top: 18px;
        border-radius: 16px;
      }

      #schoolDetailPanel .meal-list {
        grid-template-columns: 1fr;
      }

      #schoolDetailPanel .school-panel-heading {
        margin-bottom: 20px;
      }

      #schoolDetailPanel .school-panel-heading h3 {
        font-size: 19px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      #school .school-life-card-grid > .info-card,
      #schoolDetailPanel.school-panel-visible {
        animation: none;
        transition: none;
      }
    }
  `;

  document.head.appendChild(style);
});
