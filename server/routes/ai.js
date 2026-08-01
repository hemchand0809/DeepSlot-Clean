const express = require("express");
const router = express.Router();

router.post("/", async (req, res) => {
  const { message } = req.body;

  const text = message.toLowerCase();

  let reply = "";

  if (text.includes("book")) {
    reply =
      "To book an appointment:\n1. Login\n2. Click Book Appointment\n3. Select Office\n4. Choose Date & Time\n5. Pay the fee\n6. Download your QR code.";
  } else if (text.includes("payment")) {
    reply =
      "After selecting your slot, proceed to the payment page and complete the payment. Your appointment will be confirmed automatically.";
  } else if (text.includes("document")) {
    reply =
      "Carry your Aadhaar Card, Property Documents, Passport Size Photo and Payment Receipt.";
  } else if (text.includes("cancel")) {
    reply =
      "Go to My Appointments, open your booking and click Cancel Appointment if cancellation is allowed.";
  } else {
    reply =
      "Hello! 👋 I'm DeepSlot AI Assistant. Ask me about booking, payments, documents, slot timings or appointments.";
  }

  res.json({ reply });
});

module.exports = router;