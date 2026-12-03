const API = "https://english-fixer.onrender.com/check";
const MAX_CHARS = 5000;

const box = document.getElementById("text");
const clearBtn = document.getElementById("clearBtn");
const charCount = document.getElementById("charCount");
const toneBtns = document.querySelectorAll(".tone-btn");
const goBtn = document.getElementById("go");
const btnLabel = goBtn.querySelector(".btn-label");
const resultCard = document.getElementById("resultCard");
const resultText = document.getElementById("resultText");
const statusBadge = document.getElementById("statusBadge");
const diffToggle = document.getElementById("diffToggle");
const copyBtn = document.getElementById("copy");
const copyLabel = document.getElementById("copyLabel");
const errorBox = document.getElementById("errorBox");
const errorText = document.getElementById("errorText");
const noteBox = document.getElementById("noteBox");
const noteText = document.getElementById("noteText");
const themeToggle = document.getElementById("themeToggle");
const shortcutBadge = document.getElementById("shortcutBadge");

let selectedTone = localStorage.getItem("tone") || "fix";
let corrected = "";
let lastCheckedText = "";
let isLoading = false;

// Platform-aware shortcut label
if (/Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent)) {
  shortcutBadge.textContent = "⌥⇧E";
} else {
  shortcutBadge.textContent = "Alt+Shift+E";
}

// Theme
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);
}

const savedTheme =
  localStorage.getItem("theme") ||
  (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
applyTheme(savedTheme);

themeToggle.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
});

// set up Tone
function setTone(tone) {
  selectedTone = tone;
  localStorage.setItem("tone", tone);
  toneBtns.forEach((btn) => btn.classList.toggle("active", btn.dataset.tone === tone));
}
setTone(selectedTone);

toneBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const nextTone = btn.dataset.tone;
    if (nextTone === selectedTone) return;
    setTone(nextTone);
    // Auto-refresh if a result is already displayed for the current input
    if (!resultCard.hidden && box.value.trim() && box.value.trim() === lastCheckedText) {
      correct();
    }
  });
});

// Input counter & clear button
function updateInputMeta() {
  const len = box.value.length;
  charCount.textContent = `${len} / ${MAX_CHARS}`;
  charCount.classList.toggle("warn", len > 4500 && len <= MAX_CHARS);
  charCount.classList.toggle("over", len > MAX_CHARS);
  clearBtn.hidden = len === 0;
  goBtn.disabled = isLoading || len > MAX_CHARS;
}

box.addEventListener("input", updateInputMeta);

clearBtn.addEventListener("click", () => {
  box.value = "";
  corrected = "";
  lastCheckedText = "";
  resultCard.hidden = true;
  errorBox.hidden = true;
  noteBox.hidden = true;
  updateInputMeta();
  box.focus();
});

// Auto-fill with text selected on the active tab
(async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;
    const [r] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => window.getSelection().toString(),
    });
    if (r && r.result && r.result.trim()) {
      box.value = r.result.trim();
      updateInputMeta();
    }
  } catch (e) {}
})();

// Word diff that preserves line breaks and spacing
function renderDiff(original, fixed) {
  const a = original.trim().split(/\s+/);
  const bWords = fixed.trim().split(/\s+/);
  const dp = Array.from({ length: a.length + 1 }, () => Array(bWords.length + 1).fill(0));

  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = bWords.length - 1; j >= 0; j--) {
      dp[i][j] =
        a[i] === bWords[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const keep = new Set();
  let i = 0, j = 0;
  while (i < a.length && j < bWords.length) {
    if (a[i] === bWords[j]) {
      keep.add(j);
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      i++;
    } else {
      j++;
    }
  }

  resultText.innerHTML = "";
  const tokens = fixed.match(/\S+|\s+/g) || [];
  let wordIdx = 0;

  tokens.forEach((token) => {
    if (/^\s+$/.test(token)) {
      resultText.appendChild(document.createTextNode(token));
    } else {
      const node = keep.has(wordIdx)
        ? document.createTextNode(token)
        : Object.assign(document.createElement("mark"), { textContent: token });
      resultText.appendChild(node);
      wordIdx++;
    }
  });
}

function setLoading(loading) {
  isLoading = loading;
  goBtn.classList.toggle("loading", loading);
  goBtn.disabled = loading || box.value.length > MAX_CHARS;
  btnLabel.textContent = loading ? "Checking..." : "Correct Text";
}

async function correct() {
  const text = box.value.trim();
  if (!text || isLoading || text.length > MAX_CHARS) return;

  errorBox.hidden = true;
  noteBox.hidden = true;
  setLoading(true);

  try {
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, tone: selectedTone }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Something went wrong");

    corrected = data.corrected;
    lastCheckedText = text;

    const unchanged = corrected.trim() === text;
    statusBadge.textContent = unchanged ? "Looks good!" : "Corrected";
    statusBadge.classList.toggle("unchanged", unchanged);
    diffToggle.hidden = unchanged;

    renderDiff(text, corrected);
    resultCard.hidden = false;

    if (data.note) {
      noteText.textContent = data.note;
      noteBox.hidden = false;
    }
  } catch (e) {
    errorText.textContent = "Server is waking up or busy. Please try again in a few seconds.";
    errorBox.hidden = false;
  } finally {
    setLoading(false);
  }
}

diffToggle.addEventListener("click", () => {
  const active = diffToggle.classList.toggle("active");
  resultText.classList.toggle("no-diff", !active);
});

goBtn.addEventListener("click", correct);

box.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    correct();
  }
});

copyBtn.addEventListener("click", async () => {
  if (!corrected) return;
  await navigator.clipboard.writeText(corrected);
  copyBtn.classList.add("copied");
  copyLabel.textContent = "Copied!";
  setTimeout(() => {
    copyBtn.classList.remove("copied");
    copyLabel.textContent = "Copy";
  }, 1400);
});

updateInputMeta();