// Evening Reset — MVP logic (with fade transitions)

// ---------- Element references ----------
const checkinContainer = document.getElementById("checkin");
const resetButton = document.getElementById("resetBtn");
const clearButton = document.getElementById("clearBtn");

const resultSection = document.getElementById("result");
const resultTitle = document.getElementById("resultTitle");

const focusText = document.getElementById("focusText");
const foodText = document.getElementById("foodText");
const messageText = document.getElementById("messageText");

const FADE_MS = 220;

// ---------- Rules (edit these, not the engine) ----------

// Focus rules: first match wins
// Put specific rules first, general rules later.
// First match wins.
const FOCUS_RULES = [
    {
      when: { energy: "Low", workout: "Yes" },
      focus: "Rest & recovery",
      message: "Recovery counts. You don’t need to earn rest.",
    },
    {
      when: { energy: "Low", workout: "No" },
      focus: "Rest & reset",
      message: "Rest is allowed. You don’t need a reason.",
    },
    {
      when: { energy: "Medium", time: "15 min" },
      focus: "Light care task",
      message: "Keep it light. Small wins still count.",
    },
    {
      when: { energy: "Medium" },
      focus: "Light creation or connection",
      message: "Gentle progress is still progress.",
    },
    {
        when: { energy: "High", workout: "Yes", time: "60+ min" },
        focus: "Social or creative night",
        message: "You’ve got extra fuel — spend it kindly.",
      },
    {
      when: { energy: "High", time: "15 min" },
      focus: "Quick progress burst",
      message: "Use the energy gently. No need to overdo it.",
    },
    {
      when: { energy: "High" },
      focus: "Create, learn, or connect",
      message: "You can do a little — and still end early.",
    },
  
    // Default fallback (always matches)
    {
      when: {},
      focus: "A gentle landing",
      message: "Enough is enough for tonight.",
    },
  ];


  // Food rules: first match wins
const FOOD_RULES = [
    // Strong override first
    {
      when: { energy: "Low", workout: "Yes" },
      food: "Zero-cook or easy takeaway",
    },
  
    {
      when: { time: "15 min" },
      food: "Zero-cook or grab-and-go",
    },
    {
      when: { time: "30 min", workout: "Yes" },
      food: "Simple protein + carbs",
    },
    {
      when: { time: "30 min" },
      food: "Simple balanced meal",
    },
    {
      when: { time: "60+ min", energy: "Low" },
      food: "Easy comfort meal",
    },
    {
      when: { time: "60+ min" },
      food: "Full cook (only if it feels good)",
    },
  
    // Default fallback
    {
      when: {},
      food: "Simple and nourishing",
    },
  ];
  
  function matches(when, state) {
    // "when" is a partial object. It matches if every key equals state.
    return Object.keys(when).every((key) => state[key] === when[key]);
  }
  
  function pickFirst(rules, state) {
    return rules.find((rule) => matches(rule.when, state));
  }

// Hide with fade, then remove layout space
function hidePanel(el) {
  el.classList.add("is-hidden");
  setTimeout(() => el.classList.add("gone"), FADE_MS);
}

// Show by restoring layout space, then fade in
function showPanel(el) {
  el.classList.remove("gone");           // put it back into layout
  requestAnimationFrame(() => {          // next frame so the browser "sees" it
    el.classList.remove("is-hidden");    // fade in
  });
}

// ---------- 1) Pill selection (one selected per section) ----------
document.querySelectorAll(".section").forEach((section) => {
  section.querySelectorAll(".pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      section.querySelectorAll(".pill").forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      updateResetButtonState();
    });
  });
});

// ---------- 2) Disable Reset until all 3 sections have a selection ----------
function updateResetButtonState() {
  const sections = document.querySelectorAll(".section");
  const allChosen = Array.from(sections).every((section) => section.querySelector(".pill.selected"));
  resetButton.disabled = !allChosen;
}
updateResetButtonState();

// ---------- 3) Read selected text from each section ----------
function getSelectedText(sectionTitle) {
  const sections = document.querySelectorAll(".section");
  for (const s of sections) {
    const h2 = s.querySelector("h2");
    if (h2 && h2.textContent.trim() === sectionTitle) {
      const selected = s.querySelector(".pill.selected");
      return selected ? selected.textContent.trim() : null;
    }
  }
  return null;
}

// ---------- 4) Suggestion engine (simple, deterministic) ----------
function getSuggestion(state) {
    const focusRule = pickFirst(FOCUS_RULES, state);
    const foodRule = pickFirst(FOOD_RULES, state);
  
    return {
      focus: focusRule.focus,
      food: foodRule.food,
      message: focusRule.message,
    };
  }


// ---------- 5) Fade swap helper functions ----------
function showResultView() {
    hidePanel(checkinContainer);
  
    // Wait for fade-out, then show result
    setTimeout(() => {
      showPanel(resultSection);
      showPanel(clearButton);
  
      resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
      if (resultTitle) resultTitle.focus();
    }, FADE_MS);
  }

  function showCheckinView() {
    hidePanel(resultSection);
    hidePanel(clearButton);
  
    setTimeout(() => {
      showPanel(checkinContainer);
      checkinContainer.scrollIntoView({ behavior: "smooth", block: "start" });
    }, FADE_MS);
  }

// ---------- 6) Reset button click ----------
resetButton.addEventListener("click", () => {
  const energy = getSelectedText("Energy");
  const workout = getSelectedText("Worked out today?");
  const time = getSelectedText("Time available");

  if (!energy || !workout || !time) return;

  const suggestion = getSuggestion({ energy, workout, time });

  focusText.textContent = suggestion.focus;
  foodText.textContent = suggestion.food;
  messageText.textContent = suggestion.message;

  showResultView();
});

// ---------- 7) Reset choices click ----------
clearButton.addEventListener("click", () => {
  // Clear selected pills
  document.querySelectorAll(".pill.selected").forEach((pill) => pill.classList.remove("selected"));

  // Disable Reset again
  updateResetButtonState();

  showCheckinView();
});