import { useState, useEffect, useRef } from "react";
import axios from "axios";
import "./DeepSlotAI.css";

export default function DeepSlotAI() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");

  const [messages, setMessages] = useState<
    { sender: "user" | "bot"; text: string }[]
  >([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
  messagesEndRef.current?.scrollIntoView({
    behavior: "smooth",
  });
}, [messages]);

  const askAI = async () => {
  if (!message.trim()) return;

  const userMessage = message;

  setMessages((prev) => [
    ...prev,
    { sender: "user", text: userMessage },
  ]);

  setMessage("");

  try {
    const res = await axios.post(
      "https://deepslot-clean.onrender.com/api/ai",
      {
        message: userMessage,
      }
    );

    setMessages((prev) => [
      ...prev,
      { sender: "bot", text: res.data.reply },
    ]);
  } catch {
    setMessages((prev) => [
      ...prev,
      { sender: "bot", text: "Unable to contact AI." },
    ]);
  }
};

  return (
    <>
      <div className="ai-button" onClick={() => setOpen(!open)}>
        🤖
      </div>

      {open && (
        <div className="ai-chat">
          <div className="ai-header">
            🤖 DeepSlot AI
          </div>

          <div className="ai-body">

            <input
  type="text"
  placeholder="Ask anything..."
  value={message}
  onChange={(e) => setMessage(e.target.value)}
  onKeyDown={(e) => {
    if (e.key === "Enter") {
      askAI();
    }
  }}
/>

            <button onClick={askAI}>
              Ask AI
            </button>

      <div className="messages">
  {messages.map((msg, index) => (
    <div
      key={index}
      className={msg.sender === "user" ? "user-msg" : "bot-msg"}
    >
      {msg.text}
    </div>
  ))}

  <div ref={messagesEndRef}></div>
</div>
          </div>
        </div>
      )}
    </>
  );
}