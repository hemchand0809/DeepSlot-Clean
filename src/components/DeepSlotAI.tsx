import { useState } from "react";
import axios from "axios";
import "./DeepSlotAI.css";

export default function DeepSlotAI() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState("");

  const askAI = async () => {
    if (!message.trim()) return;

    try {
      const res = await axios.post(
        "https://deepslot-clean.onrender.com/api/ai",
        {
          message,
        }
      );

      setReply(res.data.reply);
    } catch (err) {
      setReply("Unable to contact AI.");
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
            />

            <button onClick={askAI}>
              Ask AI
            </button>

            {reply && (
              <div className="reply">
                {reply}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}