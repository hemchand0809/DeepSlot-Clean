import { useState } from "react";
import "./DeepSlotAI.css";

export default function DeepSlotAI() {
  const [open, setOpen] = useState(false);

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
            <p>👋 Hello!</p>

            <p>
              I can help you with:
            </p>

            <button>📅 Book Appointment</button>

            <button>📄 Required Documents</button>

            <button>📍 Track Appointment</button>

            <button>💳 Payment Help</button>

            <button>📞 Contact Support</button>
          </div>
        </div>
      )}
    </>
  );
}