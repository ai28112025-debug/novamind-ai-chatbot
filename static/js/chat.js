/* ═══════════════════════════════════════════
   NovaMind Chatbot · chat.js
   Handles all UI logic + API communication
═══════════════════════════════════════════ */

// ── DOM references ───────────────────────────
const messagesWindow = document.getElementById("messagesWindow");
const messagesList   = document.getElementById("messagesList");
const welcomeScreen  = document.getElementById("welcomeScreen");
const userInput      = document.getElementById("userInput");
const sendBtn        = document.getElementById("sendBtn");
const themeToggle    = document.getElementById("themeToggle");
const themeIcon      = document.getElementById("themeIcon");
const menuToggle     = document.getElementById("menuToggle");
const sidebar        = document.querySelector(".sidebar");
const newChatBtn     = document.getElementById("newChatBtn");
const chatHistory    = document.getElementById("chatHistory");
const chips          = document.querySelectorAll(".chip");

// ── State ────────────────────────────────────
let isLoading = false;
let chatSessions = JSON.parse(localStorage.getItem("novaMindSessions") || "[]");
let currentSessionId = null;

// ── Theme ────────────────────────────────────
const savedTheme = localStorage.getItem("novaMindTheme") || "dark";
applyTheme(savedTheme);

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  themeIcon.textContent = theme === "dark" ? "☀️" : "🌙";
  localStorage.setItem("novaMindTheme", theme);
}

themeToggle.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
});

// ── Mobile sidebar ───────────────────────────
menuToggle.addEventListener("click", () => sidebar.classList.toggle("open"));
document.addEventListener("click", (e) => {
  if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
    sidebar.classList.remove("open");
  }
});

// ── Suggestion chips ─────────────────────────
chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    const msg = chip.dataset.msg;
    if (msg) sendMessage(msg);
  });
});

// ── New chat ─────────────────────────────────
newChatBtn.addEventListener("click", resetChat);

function resetChat() {
  messagesList.innerHTML = "";
  welcomeScreen.style.display = "flex";
  currentSessionId = null;
  sidebar.classList.remove("open");
}

// ── Auto-resize textarea ─────────────────────
userInput.addEventListener("input", () => {
  userInput.style.height = "auto";
  userInput.style.height = Math.min(userInput.scrollHeight, 160) + "px";
});

// ── Send on Enter (not Shift+Enter) ──────────
userInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    if (!isLoading) triggerSend();
  }
});

sendBtn.addEventListener("click", () => {
  if (!isLoading) triggerSend();
});

function triggerSend() {
  const text = userInput.value.trim();
  if (!text) return;
  sendMessage(text);
}

// ── Core send function ────────────────────────
async function sendMessage(text) {
  if (isLoading) return;

  // Hide welcome screen, show messages list
  welcomeScreen.style.display  = "none";

  // Append user bubble
  appendMessage("user", text);
  userInput.value = "";
  userInput.style.height = "auto";

  // Show typing indicator
  const typingEl = showTyping();
  setLoading(true);

  try {
    const response = await fetch("/chat", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ message: text }),
    });

    const data = await response.json();
    removeTyping(typingEl);

    if (!response.ok || data.error) {
      showError(data.error || "Something went wrong. Please try again.");
    } else {
      appendMessage("bot", data.reply);
      saveToHistory(text);
    }
  } catch (err) {
    removeTyping(typingEl);
    showError("Network error — is your server running? Check the terminal.");
  } finally {
    setLoading(false);
    scrollToBottom();
  }
}

// ── Append a chat message bubble ─────────────
function appendMessage(role, text) {
  const msgEl  = document.createElement("div");
  msgEl.classList.add("message", role);

  const avatar = document.createElement("div");
  avatar.classList.add("avatar");
  avatar.textContent = role === "user" ? "U" : "✦";

  const bubble = document.createElement("div");
  bubble.classList.add("bubble");
  bubble.innerHTML = formatText(text);

  const meta = document.createElement("div");
  meta.classList.add("message-meta");
  meta.textContent = getTime();

  const textCol = document.createElement("div");
  textCol.style.display = "flex";
  textCol.style.flexDirection = "column";
  textCol.style.gap = "4px";
  textCol.style.maxWidth = "75%";
  textCol.appendChild(bubble);
  textCol.appendChild(meta);

  if (role === "user") {
    msgEl.appendChild(textCol);
    msgEl.appendChild(avatar);
  } else {
    msgEl.appendChild(avatar);
    msgEl.appendChild(textCol);
  }

  messagesList.appendChild(msgEl);
  scrollToBottom();
}

// ── Basic markdown-ish formatter ─────────────
function formatText(text) {
  return text
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/```([\s\S]*?)```/g, "<pre><code>$1</code></pre>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/\n/g, "<br>");
}

// ── Typing indicator ─────────────────────────
function showTyping() {
  const el = document.createElement("div");
  el.classList.add("typing-indicator");

  const avatar = document.createElement("div");
  avatar.classList.add("avatar", "bot-avatar");
  avatar.style.cssText = "width:34px;height:34px;border-radius:10px;flex-shrink:0;background:var(--surface-2);border:1px solid var(--border);display:flex;align-items:center;justify-content:center;font-size:16px;color:var(--accent);";
  avatar.textContent = "✦";

  const bubble = document.createElement("div");
  bubble.classList.add("typing-bubble");
  for (let i = 0; i < 3; i++) {
    const dot = document.createElement("div");
    dot.classList.add("typing-dot");
    bubble.appendChild(dot);
  }

  el.appendChild(avatar);
  el.appendChild(bubble);
  messagesList.appendChild(el);
  scrollToBottom();
  return el;
}

function removeTyping(el) {
  if (el && el.parentNode) el.parentNode.removeChild(el);
}

// ── Error display ─────────────────────────────
function showError(msg) {
  const el = document.createElement("div");
  el.classList.add("error-msg");
  el.textContent = "⚠️ " + msg;
  messagesList.appendChild(el);
  scrollToBottom();
}

// ── Utility helpers ───────────────────────────
function setLoading(state) {
  isLoading = state;
  sendBtn.disabled = state;
  userInput.disabled = state;
  sendBtn.innerHTML = state
    ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2" stroke-linecap="round"/></svg>`
    : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`;
}

function scrollToBottom() {
  setTimeout(() => {
    messagesWindow.scrollTo({ top: messagesWindow.scrollHeight, behavior: "smooth" });
  }, 40);
}

function getTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

// ── History (sidebar) ─────────────────────────
function saveToHistory(text) {
  if (!currentSessionId) {
    currentSessionId = Date.now();
    const label = text.length > 40 ? text.slice(0, 40) + "…" : text;
    chatSessions.unshift({ id: currentSessionId, label });
    if (chatSessions.length > 20) chatSessions.pop();
    localStorage.setItem("novaMindSessions", JSON.stringify(chatSessions));
    renderHistory();
  }
}

function renderHistory() {
  chatHistory.innerHTML = `<p class="history-label">RECENT</p>`;
  chatSessions.forEach((session) => {
    const item = document.createElement("div");
    item.classList.add("history-item");
    item.innerHTML = `
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
      ${session.label}`;
    item.title = session.label;
    chatHistory.appendChild(item);
  });
}

// Render saved history on load
renderHistory();
