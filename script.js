const chatForm = document.getElementById("chat-form");
const messageInput = document.getElementById("message-input");
const messageArea = document.getElementById("message-area");
const sendButton = document.getElementById("send-button");

const API_URL = "http://localhost:3000/chat";

function addMessage(text, type) {
  const messageDiv = document.createElement("div");
  messageDiv.classList.add("message", `${type}-message`);
  messageDiv.dataset.state = "enter";

  const label = document.createElement("span");
  label.classList.add("message-label");
  label.textContent = type === "user" ? "You" : "Maverick AI";

  const paragraph = document.createElement("p");
  paragraph.textContent = text;

  messageDiv.appendChild(label);
  messageDiv.appendChild(paragraph);
  messageArea.appendChild(messageDiv);

  requestAnimationFrame(() => {
    messageDiv.dataset.state = "ready";
  });

  messageArea.scrollTop = messageArea.scrollHeight;

  return messageDiv;
}

function setChatBusy(isBusy) {
  messageInput.disabled = isBusy;
  sendButton.disabled = isBusy;
  sendButton.textContent = isBusy ? "Sending..." : "Send";
}

function createThinkingMessage() {
  const messageDiv = document.createElement("div");
  messageDiv.classList.add("message", "ai-message");

  const label = document.createElement("span");
  label.classList.add("message-label");
  label.textContent = "Maverick AI";

  const paragraph = document.createElement("p");
  const dots = document.createElement("span");
  dots.classList.add("thinking-dots");
  dots.innerHTML = "<span></span><span></span><span></span>";

  paragraph.appendChild(dots);
  messageDiv.appendChild(label);
  messageDiv.appendChild(paragraph);
  messageArea.appendChild(messageDiv);
  messageArea.scrollTop = messageArea.scrollHeight;

  return messageDiv;
}

async function handleSend(event) {
  event.preventDefault();

  const text = messageInput.value.trim();
  if (!text) return;

  addMessage(text, "user");
  messageInput.value = "";
  setChatBusy(true);
  const thinkingMessage = createThinkingMessage();

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message: text }),
    });

    if (!response.ok) {
      throw new Error("Server returned an error.");
    }

    const data = await response.json();
    thinkingMessage.querySelector("p").textContent = data.reply;
  } catch (error) {
    thinkingMessage.querySelector("p").textContent =
      "Could not reach the server. Make sure it is running on port 3000.";
  } finally {
    setChatBusy(false);
    messageInput.focus();
  }
}

chatForm.addEventListener("submit", handleSend);
