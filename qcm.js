/* EDN — QCM trainer. All-or-nothing scoring, explained distractors. */
(() => {
  "use strict";

  const root = document.querySelector("[data-quiz]");
  const dataEl = document.getElementById("qcm-data");
  if (!root || !dataEl) return;

  const QUESTIONS = JSON.parse(dataEl.textContent);
  const body = root.querySelector("[data-quiz-body]");
  const filters = [...root.querySelectorAll("[data-specialty]")];
  const posEl = root.querySelector("[data-quiz-pos]");
  const scoreEl = root.querySelector("[data-quiz-score]");

  const state = {
    specialty: "all",
    list: QUESTIONS.slice(),
    index: 0,
    selected: new Set(),
    answered: false,
    correct: 0,
    answeredCount: 0,
    lastCorrect: false,
    scored: new Set(),
    requeued: new Set(),
    times: [],
    questionStartedAt: 0,
  };

  const escapeHtml = (value) =>
    String(value).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

  const inline = (text) =>
    escapeHtml(text).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

  function formatExplanation(text) {
    const blocks = text.split(/\n{2,}/);
    return blocks
      .map((block) => {
        const lines = block.split("\n").filter((line) => line.trim());
        if (!lines.length) return "";
        if (lines.every((line) => line.startsWith("- "))) {
          return `<ul>${lines
            .map((line) => `<li>${inline(line.slice(2))}</li>`)
            .join("")}</ul>`;
        }
        return `<p>${lines.map((line) => inline(line)).join("<br>")}</p>`;
      })
      .join("");
  }

  function current() {
    return state.list[state.index];
  }

  function updateHeader() {
    if (posEl) posEl.textContent = `${state.index + 1} / ${state.list.length}`;
    if (scoreEl) scoreEl.textContent = String(state.correct);
  }

  function formatDuration(ms) {
    const seconds = Math.round(ms / 1000);
    if (seconds < 60) return `${seconds} s`;
    const minutes = Math.floor(seconds / 60);
    const rest = seconds % 60;
    return rest ? `${minutes} min ${String(rest).padStart(2, "0")} s` : `${minutes} min`;
  }

  function render() {
    const q = current();
    if (!q) {
      renderSummary();
      return;
    }
    state.questionStartedAt = Date.now();

    const options = q.choices
      .map(
        (choice) => `<button class="choice" type="button" data-choice="${choice.id}" aria-pressed="false">
          <span class="choice__letter">${choice.id}</span>
          <span class="choice__text">${escapeHtml(choice.text)}</span>
        </button>`
      )
      .join("");

    body.innerHTML = `
      <div class="quiz__meta">
        <span class="tag">${escapeHtml(q.specialty)}</span>
        <span class="quiz__num">Question ${String(state.index + 1).padStart(2, "0")} / ${String(state.list.length).padStart(2, "0")}</span>
      </div>
      <h2 class="quiz__question${q.question.length > 90 ? " is-long" : ""}">${escapeHtml(q.question)}</h2>
      <p class="quiz__hint">Plusieurs réponses possibles. Cochez toutes les propositions justes.</p>
      <div class="choices" role="group" aria-label="Propositions">${options}</div>
      <div class="quiz__actions">
        <button class="btn" type="button" data-validate disabled>Valider</button>
        <span class="caption" data-selection-count>0 proposition sélectionnée</span>
      </div>
      <div data-answer></div>`;

    body.querySelectorAll("[data-choice]").forEach((btn) => {
      btn.addEventListener("click", () => toggle(btn.dataset.choice));
    });

    body.querySelector("[data-validate]").addEventListener("click", () => {
      if (state.answered) next();
      else validate();
    });

    updateHeader();
    updateAction();
  }

  function toggle(id) {
    if (state.answered) return;
    if (state.selected.has(id)) state.selected.delete(id);
    else state.selected.add(id);

    const btn = body.querySelector(`[data-choice="${id}"]`);
    btn?.classList.toggle("is-selected", state.selected.has(id));
    btn?.setAttribute("aria-pressed", String(state.selected.has(id)));
    updateAction();
  }

  function updateAction() {
    const validate = body.querySelector("[data-validate]");
    const count = body.querySelector("[data-selection-count]");
    if (validate) validate.disabled = state.selected.size === 0 && !state.answered;
    if (count) {
      if (state.answered) {
        count.textContent = "";
      } else {
        const n = state.selected.size;
        count.textContent = `${n} proposition${n > 1 ? "s" : ""} sélectionnée${n > 1 ? "s" : ""}`;
      }
    }
  }

  function validate() {
    if (state.answered || !state.selected.size) return;
    const q = current();
    const expected = new Set(q.correct_answers);
    const exact =
      expected.size === state.selected.size && [...expected].every((id) => state.selected.has(id));

    state.answered = true;
    state.lastCorrect = exact;
    /* Rejeu après « Revoir » : ni score ni temps ne sont comptés une seconde fois. */
    if (!state.scored.has(q)) {
      state.scored.add(q);
      state.answeredCount += 1;
      if (exact) state.correct += 1;
      if (state.questionStartedAt) {
        state.times.push(Math.max(0, Date.now() - state.questionStartedAt));
      }
    }

    body.querySelectorAll("[data-choice]").forEach((btn) => {
      const id = btn.dataset.choice;
      const isCorrect = expected.has(id);
      const isPicked = state.selected.has(id);
      btn.disabled = true;
      btn.classList.remove("is-selected");
      if (isCorrect) btn.classList.add("is-correct");
      else if (isPicked) btn.classList.add("is-wrong");
    });

    const validate = body.querySelector("[data-validate]");
    if (validate) {
      validate.disabled = false;
      validate.textContent = state.index + 1 >= state.list.length ? "Voir le bilan" : "Question suivante";
    }

    const answer = body.querySelector("[data-answer]");
    if (answer) {
      const key = [...expected].sort().join(", ");
      answer.innerHTML = `
        <div class="quiz__result">
          <div class="quiz__result-head">
            <span class="quiz__result-key ${exact ? "is-good" : "is-bad"}">${exact ? "Réponse juste" : "À revoir"}</span>
            <span class="caption">Réponse${expected.size > 1 ? "s" : ""} : <b>${key}</b></span>
          </div>
          <div class="quiz__result-text">${formatExplanation(q.explanation)}</div>
        </div>`;
      /* The button that moves on belongs under the correction: the reader
         finishes the explanation, then advances — not the other way round. */
      const actions = body.querySelector(".quiz__actions");
      if (actions) answer.appendChild(actions);
      if (actions && validate && !state.requeued.has(q)) {
        const review = document.createElement("button");
        review.type = "button";
        review.className = "btn btn--ghost";
        review.dataset.review = "";
        review.textContent = "Revoir cette question";
        review.addEventListener("click", requeueCurrent);
        actions.insertBefore(review, validate);
      }
      answer.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }

    updateAction();
    updateHeader();
  }

  function next() {
    if (state.index + 1 >= state.list.length) {
      renderSummary();
      return;
    }
    state.index += 1;
    state.selected = new Set();
    state.answered = false;
    render();
    body.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  function requeueCurrent() {
    const q = current();
    if (!q || state.requeued.has(q)) {
      next();
      return;
    }
    state.requeued.add(q);
    if (state.index < state.list.length - 1) {
      state.list.splice(state.index, 1);
      state.list.push(q);
    }
    state.selected = new Set();
    state.answered = false;
    state.lastCorrect = false;
    render();
    body.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  function renderSummary() {
    const answered = state.answeredCount;
    const pct = answered ? Math.round((state.correct / answered) * 100) : 0;
    const averageMs = state.times.length
      ? state.times.reduce((sum, ms) => sum + ms, 0) / state.times.length
      : null;
    body.innerHTML = `
      <div class="quiz__summary">
        <p class="eyebrow">Bilan de la série</p>
        <p class="quiz__summary-score"><b>${state.correct}</b><span>/ ${answered}</span></p>
        <p class="quiz__summary-text">${answered} question${answered > 1 ? "s" : ""} traitée${answered > 1 ? "s" : ""}, ${pct} % de réponses justes. Temps moyen par question : ${averageMs === null ? "—" : formatDuration(averageMs)}. ${
          pct >= 80
            ? "La série est solide. Changez de spécialité pour vérifier que la mémoire tient."
            : pct >= 50
              ? "Les bases sont là. Reprenez les corrections des questions ratées avant de passer à une autre spécialité."
              : "La série mérite d'être refaite : lisez chaque correction, puis recommencez sans regarder les réponses."
        }</p>
        <div class="quiz__summary-cta">
          <div>
            <p class="quiz__summary-cta-title">La banque complète est dans le pack.</p>
            <p class="quiz__summary-cta-text">100 QCM corrigés, les 28 tomes, le carnet d'erreurs et le guide des 15 stations ECOS — 79 €, une fois.</p>
          </div>
          <div class="quiz__summary-cta-actions">
            <a class="btn btn--sm" href="pack.html" data-track="cta_pack">Voir le pack — 79 €</a>
            <a class="link-arrow" href="catalogue.html">Les 28 tomes</a>
          </div>
        </div>
        <div class="quiz__actions">
          <button class="btn" type="button" data-restart>Recommencer la série</button>
          <button class="link-arrow" type="button" data-all>Revenir à toutes les questions</button>
        </div>
      </div>`;

    body.querySelector("[data-restart]")?.addEventListener("click", () => {
      reset(state.specialty);
    });

    body.querySelector("[data-all]")?.addEventListener("click", () => {
      reset("all");
    });

    updateHeader();
    scoreEl.textContent = String(state.correct);
  }

  function reset(specialty) {
    state.specialty = specialty;
    state.list =
      specialty === "all" ? QUESTIONS.slice() : QUESTIONS.filter((q) => q.specialty === specialty);
    state.index = 0;
    state.selected = new Set();
    state.answered = false;
    state.correct = 0;
    state.answeredCount = 0;
    state.lastCorrect = false;
    state.scored = new Set();
    state.requeued = new Set();
    state.times = [];
    state.questionStartedAt = 0;

    filters.forEach((btn) =>
      btn.classList.toggle("is-active", btn.dataset.specialty === specialty)
    );

    render();
  }

  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.specialty === state.specialty && state.index === 0 && !state.answered) return;
      reset(btn.dataset.specialty);
    });
  });

  document.addEventListener("keydown", (e) => {
    const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(e.target?.tagName);
    if (typing) return;

    if (!state.answered && /^[a-eA-E]$/.test(e.key)) {
      const id = e.key.toUpperCase();
      if (current()?.choices.some((c) => c.id === id)) {
        e.preventDefault();
        toggle(id);
      }
      return;
    }

    if (e.key === "Enter") {
      if (e.target?.closest?.("[data-review]")) return;
      const validate = body.querySelector("[data-validate]");
      if (validate && !validate.disabled) {
        e.preventDefault();
        validate.click();
      }
    }
  });

  render();
})();
