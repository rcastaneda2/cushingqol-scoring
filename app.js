(function () {
  "use strict";

  const questions = [
    "I have trouble sleeping",
    "I have pain that keeps me from leading a normal life",
    "My wounds take a long time to heal",
    "I bruise easily",
    "I am more irritable, I have sudden mood swings and angry outbursts",
    "I have less self-confidence, I feel more insecure",
    "I'm worried about the changes in my physical appearance due to my illness",
    "I feel less like going out or seeing relatives or friends",
    "I have had to give up my social or leisure activities due to my illness",
    "My illness affects my everyday activities such as working or studying",
    "It's difficult for me to remember things",
    "I'm worried about my health in the future"
  ];
  const usualChoices = ["Always", "Often", "Sometimes", "Rarely", "Never"];
  const painChoices = ["Very much", "Quite a bit", "Somewhat", "A little", "Not at all"];
  const form = document.getElementById("questionnaire");
  const questionList = document.getElementById("question-list");
  const progress = document.getElementById("progress");
  const formStatus = document.getElementById("form-status");
  const app = document.getElementById("cushingqol-app");
  const resultsPanel = document.getElementById("results-panel");
  const resultsContent = document.getElementById("results-content");

  function renderQuestions() {
    questions.forEach((question, index) => {
      const card = document.createElement("div");
      card.className = "question-card";
      card.dataset.question = String(index + 1);

      const fieldset = document.createElement("fieldset");
      fieldset.className = "question-fieldset";
      const legend = document.createElement("legend");
      legend.textContent = `${index + 1}. ${question}`;

      const options = document.createElement("div");
      options.className = "options";
      const choices = index === 1 ? painChoices : usualChoices;
      choices.forEach((choice, choiceIndex) => {
        const label = document.createElement("label");
        label.className = "option";
        const input = document.createElement("input");
        input.type = "radio";
        input.name = `v${index + 1}`;
        input.value = String(choiceIndex + 1);
        input.addEventListener("change", () => {
          card.classList.toggle("answered", input.checked);
          updateProgress();
          formStatus.textContent = "";
        });
        const text = document.createElement("span");
        text.textContent = choice;
        label.append(input, text);
        options.append(label);
      });

      fieldset.append(legend, options);
      card.append(fieldset);
      questionList.append(card);
    });
  }

  function getResponses() {
    return questions.map((_, index) => {
      const selected = form.querySelector(`input[name="v${index + 1}"]:checked`);
      return selected ? Number(selected.value) : null;
    });
  }

  function updateProgress() {
    const answered = getResponses().filter((value) => value !== null).length;
    progress.textContent = `${answered} of 12 answered`;
    document.getElementById("score-button").disabled = answered !== 12;
  }

  function description(factor, range) {
    const descriptions = {
      psychosocial: {
        green: "This score is in the higher psychosocial quality-of-life range compared with the study reference group.",
        yellow: "This score is in the moderate psychosocial quality-of-life range. Consider asking about cognitive concerns, anxiety, mood, and social relationships.",
        red: "This score is in the low psychosocial quality-of-life range. Consider further assessment of cognitive concerns, anxiety, mood, and social relationships."
      },
      physical: {
        green: "This score is in the higher physical quality-of-life range compared with the study reference group.",
        yellow: "This score is in the moderate physical quality-of-life range. Consider asking about sleep, wound healing, and bruising.",
        red: "This score is in the low physical quality-of-life range. Consider further assessment of sleep, wound healing, and bruising."
      }
    };
    return descriptions[factor][range];
  }

  function renderDistribution(title, score, greenCutoff, redCutoff) {
    const svgNamespace = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNamespace, "svg");
    const left = 28;
    const right = 342;
    const top = 14;
    const bottom = 116;
    const x = (value) => left + ((value + 3) / 6) * (right - left);
    const y = (value) => bottom - (value / 0.45) * (bottom - top);
    const add = (name, attributes) => {
      const element = document.createElementNS(svgNamespace, name);
      Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
      svg.append(element);
      return element;
    };
    const axisText = (content, xValue, yValue) => {
      const text = add("text", { x: xValue, y: yValue, "text-anchor": "middle" });
      text.textContent = content;
    };

    svg.setAttribute("class", "distribution-chart");
    svg.setAttribute("viewBox", "0 0 360 146");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", `${title} score ${score.toFixed(2)} on a standard normal reference distribution`);
    add("rect", {
      x: x(-3), y: top, width: x(redCutoff) - x(-3), height: bottom - top, fill: "#fce8e6"
    });
    add("rect", {
      x: x(redCutoff), y: top, width: x(greenCutoff) - x(redCutoff), height: bottom - top, fill: "#fff2cc"
    });
    add("rect", {
      x: x(greenCutoff), y: top, width: x(3) - x(greenCutoff), height: bottom - top, fill: "#e6f4ea"
    });

    const points = [];
    for (let index = 0; index <= 120; index += 1) {
      const value = -3 + (index / 20);
      const density = Math.exp(-0.5 * value * value) / Math.sqrt(2 * Math.PI);
      points.push(`${index === 0 ? "M" : "L"}${x(value).toFixed(2)},${y(density).toFixed(2)}`);
    }
    add("path", {
      d: points.join(" "),
      fill: "none",
      stroke: "#35485a",
      "stroke-width": "2"
    });
    add("line", {
      x1: x(Math.max(-3, Math.min(3, score))),
      x2: x(Math.max(-3, Math.min(3, score))),
      y1: top,
      y2: bottom,
      stroke: "#172b3a",
      "stroke-width": "2",
      "stroke-dasharray": "4 4"
    });
    add("line", { x1: left, x2: right, y1: bottom, y2: bottom, stroke: "#667788" });
    for (let tick = -3; tick <= 3; tick += 1) {
      add("line", {
        x1: x(tick), x2: x(tick), y1: bottom, y2: bottom + 4, stroke: "#667788"
      });
      axisText(String(tick), x(tick), bottom + 18);
    }
    return svg;
  }

  function renderFactor(title, factor, values) {
    const card = document.createElement("section");
    card.className = `subscale-card range-${values.range}`;

    const heading = document.createElement("h3");
    heading.textContent = title;
    const range = document.createElement("span");
    range.className = "range-label";
    range.textContent = `${values.range.toUpperCase()} RANGE`;
    const score = document.createElement("p");
    score.className = "score-number";
    score.textContent = `${values.score.toFixed(2)} z`;
    const error = document.createElement("p");
    error.className = "score-se";
    error.textContent = `Standard error: ${values.standardError.toFixed(2)}`;
    const percentile = document.createElement("p");
    percentile.className = "score-percentile";
    percentile.textContent = `${values.percentile.toFixed(1)}th percentile`;
    const note = document.createElement("p");
    note.className = "score-description";
    note.textContent = description(factor, values.range);

    const chart = renderDistribution(
      title,
      values.score,
      factor === "psychosocial" ? -1 : -0.5,
      factor === "psychosocial" ? -2 : -1
    );
    card.append(heading, range, score, error, percentile, note, chart);
    return card;
  }

  function renderResults(result) {
    resultsContent.replaceChildren();

    const total = document.createElement("section");
    total.className = "result-total";
    const label = document.createElement("p");
    label.className = "result-total-label";
    label.textContent = "CushingQoL total score";
    const value = document.createElement("p");
    value.className = "result-total-value";
    value.textContent = `${result.total.toFixed(1)} / 100`;
    const caption = document.createElement("p");
    caption.className = "result-total-caption";
    caption.textContent = "Higher scores indicate better overall quality of life.";
    total.append(label, value, caption);

    const subscales = document.createElement("div");
    subscales.className = "subscale-grid";
    subscales.append(
      renderFactor("Psychosocial Issues", "psychosocial", result.psychosocial),
      renderFactor("Physical Problems", "physical", result.physical)
    );
    const percentileNote = document.createElement("p");
    percentileNote.className = "percentile-note";
    percentileNote.textContent = "Subscale percentiles are model-based estimates from the standard-normal reference, not direct study-sample ranks. The total remains 0-100 because no validated total-score percentile reference is available.";
    resultsContent.append(total, subscales, percentileNote);
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const responses = getResponses();
    if (responses.some((value) => value === null)) {
      formStatus.textContent = "Answer all 12 items before scoring.";
      return;
    }

    try {
      renderResults(window.CushingQoLScoring.score(responses));
    } catch (error) {
      formStatus.textContent = error.message;
      return;
    }

    formStatus.textContent = "Results reflect the responses you selected.";
    resultsPanel.hidden = false;
    app.classList.add("is-scored");
    app.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  document.getElementById("edit-button").addEventListener("click", () => {
    app.classList.remove("is-scored");
    resultsPanel.hidden = true;
    formStatus.textContent = "Edit responses, then score again to refresh the results.";
    app.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  renderQuestions();
  updateProgress();
}());
