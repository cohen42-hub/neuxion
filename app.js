const form = document.getElementById("chatForm");
const input = document.getElementById("messageInput");
const messagesEl = document.getElementById("messages");
const welcome = document.getElementById("welcome");
const sendBtn = document.getElementById("sendBtn");
const statusDot = document.getElementById("statusDot");
const statusText = document.getElementById("statusText");
const topContext = document.getElementById("topContext");
const toast = document.getElementById("toast");
let conversation = [];
let busy = false;

function notify(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => toast.classList.remove("show"), 3500);
}

async function checkStatus() {
  try {
    const response = await fetch("/api/status");
    const data = await response.json();
    if (data.configured) {
      statusDot.classList.add("online");
      statusText.textContent = "AI connection ready";
    } else {
      statusText.textContent = "AI connection needs setup";
    }
  } catch {
    statusText.textContent = "Server connection unavailable";
  }
}

function addMessage(role, content, typing = false) {
  const row = document.createElement("div");
  row.className = `message ${role}`;
  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = role === "assistant" ? "N" : "Y";
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  if (typing) {
    bubble.innerHTML = '<div class="typing"><i></i><i></i><i></i></div>';
  } else {
    bubble.textContent = content;
  }
  row.append(avatar, bubble);
  messagesEl.appendChild(row);
  row.scrollIntoView({ behavior: "smooth", block: "end" });
  return { row, bubble };
}

async function sendMessage(text) {
  const clean = text.trim();
  if (!clean || busy) return;
  busy = true;
  welcome.style.display = "none";
  topContext.textContent = "Conversation";
  input.value = "";
  resizeInput();
  addMessage("user", clean);
  conversation.push({ role: "user", content: clean });
  const pending = addMessage("assistant", "", true);
  sendBtn.disabled = true;

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: conversation })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "The request failed.");
    pending.bubble.textContent = data.reply;
    conversation.push({ role: "assistant", content: data.reply });
  } catch (error) {
    pending.row.remove();
    addMessage("assistant", `I couldn't answer just now. ${error.message}`);
    conversation.pop();
    notify("Check your AI connection settings.");
  } finally {
    busy = false;
    sendBtn.disabled = false;
    input.focus();
  }
}

function resizeInput() {
  input.style.height = "auto";
  input.style.height = Math.min(input.scrollHeight, 160) + "px";
}

form.addEventListener("submit", event => {
  event.preventDefault();
  sendMessage(input.value);
});
input.addEventListener("input", resizeInput);
input.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});
document.querySelectorAll("[data-prompt]").forEach(button => {
  button.addEventListener("click", () => sendMessage(button.dataset.prompt));
});
document.getElementById("newChat").addEventListener("click", () => {
  conversation = [];
  messagesEl.innerHTML = "";
  welcome.style.display = "";
  topContext.textContent = "New conversation";
  document.getElementById("sidebar").classList.remove("open");
  input.focus();
});
document.getElementById("mobileMenu").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});
checkStatus();